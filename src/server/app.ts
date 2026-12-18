import Fastify,{type FastifyRequest,type FastifyReply} from 'fastify'
import rateLimit from '@fastify/rate-limit'
import {z} from 'zod'
import {AuthError,verifyTelegramInitData} from './telegram-auth'
import {GameService,type Outcome} from './game-service'
import type {Pool} from 'pg'
import type {Clock} from './db'
import {RealtimeHub} from './realtime-hub'
import {PgNotifier} from './pg-notifier'
import type {WatchKind,WireEnvelope} from '../realtime/protocol'
export interface AppOptions{pool:Pool;botToken:string;clock?:Clock;authNow?:()=>number;rateMax?:number;realtime?:{fallbackMs?:number;maxStreamMs?:number}}
class BadInput extends Error{}
const idSchema=z.object({id:z.uuid()})
const createSchema=z.strictObject({requestId:z.uuid(),capacity:z.number().int().min(2).max(10)})
const joinSchema=z.strictObject({token:z.string().regex(/^[a-zA-Z0-9_-]{43}$/)})
const readySchema=z.strictObject({ready:z.boolean()})
const voteSchema=z.strictObject({roundIndex:z.number().int().min(0).max(4),choice:z.enum(['A','B'])})
function parse<T>(schema:z.ZodType<T>,value:unknown):T{
 const result=schema.safeParse(value)
 if(!result.success)throw new BadInput('Invalid request')
 return result.data
}
function replyOutcome<T>(reply:FastifyReply,result:Outcome<T>){
 if(result.ok)return reply.send(result.data)
 const status=result.code==='NOT_FOUND'||result.code==='INVITE_INVALID'?404:result.code==='NOT_MEMBER'||result.code==='NOT_HOST'?403:result.code==='INVALID_CAPACITY'||result.code==='INVALID_ROUND'||result.code==='INVALID_CHOICE'?400:result.code==='CONTENT_UNAVAILABLE'?503:409
 return reply.code(status).send({error:result.code})
}
export function buildApp(options:AppOptions){
 if(!options.botToken)throw new Error('BOT_TOKEN is required')
 const app=Fastify({logger:false,bodyLimit:16_384,trustProxy:false,requestTimeout:15_000})
 const service=new GameService(options.pool,options.clock)
 const hub=new RealtimeHub((target,actors)=>service.watch(target,actors),options.realtime?.fallbackMs)
 const notifier=new PgNotifier(options.pool,target=>hub.invalidate(target))
 app.addHook('onReady',async()=>{await notifier.start()})
 app.addHook('preClose',async()=>{hub.close();notifier.close()})
 const actor=(req:FastifyRequest)=>{
  const auth=req.headers.authorization
  if(!auth?.startsWith('tma '))throw new AuthError('Missing Telegram authorization')
  return verifyTelegramInitData(auth.slice(4),options.botToken,(options.authNow??Date.now)()).id
 }
 const id=(req:FastifyRequest)=>parse(idSchema,req.params).id
 app.register(rateLimit,{max:options.rateMax??120,timeWindow:'1 minute'})
 app.addHook('onRequest',async(_req,reply)=>{reply.header('Cache-Control','no-store')})
 app.setErrorHandler((err,_req,reply)=>{
  if(err instanceof AuthError)return reply.code(401).send({error:'UNAUTHORIZED'})
  if(err instanceof BadInput)return reply.code(400).send({error:'INVALID_REQUEST'})
  const status=(err as {statusCode?:number}).statusCode
  if(status===429)return reply.code(429).send({error:'RATE_LIMITED'})
  if(status===413)return reply.code(413).send({error:'PAYLOAD_TOO_LARGE'})
  if(status===400||status===415)return reply.code(status).send({error:'INVALID_REQUEST'})
  return reply.code(500).send({error:'INTERNAL_ERROR'})
 })
 // Browser fetch streaming can use the existing Authorization header; no token in query strings.
 async function events(kind:WatchKind,req:FastifyRequest,reply:FastifyReply){
  const a=actor(req),target={kind,id:id(req)}
  if(!hub.canSubscribe(a))return reply.code(429).send({error:'STREAM_LIMIT'})
  const first=await service.watch(target,[a]),initial=first.views.get(a)
  if(!initial)return reply.code(404).send({error:'NOT_FOUND'})
  if(!hub.canSubscribe(a))return reply.code(429).send({error:'STREAM_LIMIT'})
  const authDate=Number(new URLSearchParams(req.headers.authorization!.slice(4)).get('auth_date'))*1000
  const lifetime=Math.min(options.realtime?.maxStreamMs??300000,authDate+3600000-(options.authNow??Date.now)())
  if(lifetime<=0)return reply.code(401).send({error:'UNAUTHORIZED'})
  reply.hijack()
  const raw=reply.raw
  raw.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8','Cache-Control':'no-store, no-cache, no-transform','X-Accel-Buffering':'no','Connection':'keep-alive'})
  let unsubscribe=()=>{},timer:ReturnType<typeof setTimeout>|undefined,closed=false
  const cleanup=()=>{if(closed)return;closed=true;if(timer)clearTimeout(timer);unsubscribe()}
  const close=()=>{cleanup();if(!raw.destroyed)raw.destroy()}
  raw.once('close',cleanup);raw.once('error',cleanup)
  const send=(view:WireEnvelope)=>{
   if(closed||raw.destroyed)return false
   // Do not buffer slow consumers. A reconnect reads a full authoritative snapshot.
   try{return raw.write('event: snapshot\ndata: '+JSON.stringify(view)+'\n\n')}catch{return false}
  }
  if(!send(initial)){close();return}
  unsubscribe=hub.subscribe(target,a,initial,send,close)
  timer=setTimeout(close,lifetime)
 }
 app.get('/v1/rooms/:id/events',(req,reply)=>events('room',req,reply))
 app.get('/v1/sessions/:id/events',(req,reply)=>events('session',req,reply))
 app.get('/health',async()=>{await options.pool.query('SELECT 1');return {ok:true}})
 app.post('/v1/rooms',async(req,reply)=>{
  const a=actor(req),b=parse(createSchema,req.body)
  return replyOutcome(reply,await service.create(a,b.requestId,b.capacity))
 })
 app.get('/v1/rooms/:id',async(req,reply)=>replyOutcome(reply,await service.getRoom(actor(req),id(req))))
 app.post('/v1/rooms/:id/invite',async(req,reply)=>replyOutcome(reply,await service.issueInvite(actor(req),id(req))))
 app.post('/v1/rooms/join',async(req,reply)=>{
  const a=actor(req),b=parse(joinSchema,req.body)
  return replyOutcome(reply,await service.join(a,b.token))
 })
 app.post('/v1/rooms/:id/ready',async(req,reply)=>{
  const a=actor(req),b=parse(readySchema,req.body)
  return replyOutcome(reply,await service.ready(a,id(req),b.ready))
 })
 app.post('/v1/rooms/:id/start',async(req,reply)=>replyOutcome(reply,await service.start(actor(req),id(req))))
 app.post('/v1/rooms/:id/cancel',async(req,reply)=>replyOutcome(reply,await service.cancel(actor(req),id(req))))
 app.get('/v1/sessions/:id',async(req,reply)=>replyOutcome(reply,await service.getSession(actor(req),id(req))))
 app.post('/v1/sessions/:id/votes',async(req,reply)=>{
  const a=actor(req),b=parse(voteSchema,req.body)
  return replyOutcome(reply,await service.submit(a,id(req),b.roundIndex,b.choice))
 })
 return app
}
