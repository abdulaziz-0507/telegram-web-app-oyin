import {afterAll,beforeAll,describe,expect,it} from 'vitest'
import {createHmac,randomUUID} from 'node:crypto'
import {createPool,migrate,transaction} from './db'
import {buildApp} from './app'
import {subscribeRealtime} from '../realtime/client'
import type {WatchTarget,WireEnvelope} from '../realtime/protocol'
const connection=process.env.BIZBIR_TEST_DATABASE_URL
if(!connection||!new URL(connection).pathname.endsWith('_test'))throw new Error('Disposable database ending in _test is required')
const pool=createPool(connection),token='realtime-integration-fixture-not-real'
let now=1_800_000_000_000
const makeApp=()=>buildApp({pool,botToken:token,clock:async()=>now,authNow:()=>now,rateMax:500,realtime:{fallbackMs:10000}})
const appA=makeApp(),appB=makeApp()
let a='',b=''
const signed=(user:number)=>{
 const fields={auth_date:String(Math.floor(now/1000)),user:JSON.stringify({id:user,first_name:'Fixture'})}
 const check=Object.entries(fields).sort().map(([k,v])=>k+'='+v).join('\n')
 const secret=createHmac('sha256','WebAppData').update(token).digest()
 return new URLSearchParams({...fields,hash:createHmac('sha256',secret).update(check).digest('hex')}).toString()
}
async function call(base:string,method:string,path:string,user:number,body?:unknown){
 const r=await fetch(base+path,{method,headers:{Authorization:'tma '+signed(user),...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)})})
 return {status:r.status,json:await r.json()}
}
async function room(user:number){
 const r=await call(a,'POST','/v1/rooms',user,{requestId:randomUUID(),capacity:2})
 expect(r.status).toBe(200)
 const id=r.json.id as string
 const invite=await call(a,'POST','/v1/rooms/'+id+'/invite',user)
 expect(invite.status).toBe(200)
 return {id,token:invite.json.token as string}
}
async function start(host:number,guest:number){
 const r=await room(host)
 expect((await call(b,'POST','/v1/rooms/join',guest,{token:r.token})).status).toBe(200)
 expect((await call(a,'POST','/v1/rooms/'+r.id+'/ready',guest,{ready:true})).status).toBe(200)
 const s=await call(b,'POST','/v1/rooms/'+r.id+'/start',host)
 expect(s.status).toBe(200)
 return s.json.sessionId as string
}
const connections:ReturnType<typeof subscribeRealtime>[]=[]
function watch(base:string,target:WatchTarget,user:number){
 const states:string[]=[],frames:WireEnvelope[]=[]
 const conn=subscribeRealtime({baseUrl:base,target,initData:()=>signed(user),onSnapshot:v=>frames.push(v),onStatus:s=>states.push(s),random:()=>0})
 connections.push(conn)
 return {conn,states,frames}
}
const sleep=(ms:number)=>new Promise(r=>setTimeout(r,ms))
async function until<T>(getter:()=>T|undefined,timeout=3500):Promise<T>{
 const end=Date.now()+timeout
 while(Date.now()<end){const v=getter();if(v!==undefined)return v;await sleep(10)}
 throw new Error('Realtime observation timed out')
}
beforeAll(async()=>{
 await migrate(pool)
 for(let i=0;i<5;i++)await pool.query("INSERT INTO bizbir_private.choice_questions(id,version,locale,category,prompt,option_a,option_b,status) VALUES($1,1,'uz-Latn','fixture',$2,'A','B','approved')",['rt-'+randomUUID(),'Fixture '+i])
 a=await appA.listen({host:'127.0.0.1',port:0});b=await appB.listen({host:'127.0.0.1',port:0})
},20000)
afterAll(async()=>{
 for(const c of connections)c.stop()
 await Promise.all(connections.map(c=>c.done))
 await Promise.all([appA.close(),appB.close()]);await pool.end()
})
describe('E03 real subscriptions across two API instances',()=>{
 it('propagates lobby changes across instances, isolates rooms, and exposes only authorized resource',async()=>{
  const r=await room(501),other=await room(505)
  const host=watch(a,{kind:'room',id:r.id},501),isolated=watch(a,{kind:'room',id:other.id},505)
  await until(()=>host.frames[0]);await until(()=>isolated.frames[0])
  const outsider=await fetch(a+'/v1/rooms/'+r.id+'/events',{headers:{Authorization:'tma '+signed(999)}})
  expect(outsider.status).toBe(404)
  expect((await call(b,'POST','/v1/rooms/join',502,{token:r.token})).status).toBe(200)
  const joined=await until(()=>host.frames.find(v=>v.kind==='room'&&v.snapshot.members.length===2))
  expect(joined.snapshot.version).toBeGreaterThan(0)
  const guest=watch(b,{kind:'room',id:r.id},502)
  await until(()=>guest.frames[0])
  expect((await call(a,'POST','/v1/rooms/'+r.id+'/ready',502,{ready:true})).status).toBe(200)
  await until(()=>guest.frames.find(v=>v.kind==='room'&&v.snapshot.members.every(m=>m.ready)))
  const started=await call(b,'POST','/v1/rooms/'+r.id+'/start',501)
  expect(started.status).toBe(200)
  const ended=await until(()=>host.frames.find(v=>v.kind==='room'&&v.snapshot.status==='started'))
  expect(ended.kind==='room'&&ended.snapshot.sessionId).toBe(started.json.sessionId)
  expect(isolated.frames.every(v=>v.kind==='room'&&v.id===other.id&&v.snapshot.members.length===1)).toBe(true)
  host.conn.stop();guest.conn.stop();isolated.conn.stop()
 })
 it('streams private snapshots, drop/reconnect catch-up and aggregate reveal',async()=>{
  const id=await start(601,602),target:WatchTarget={kind:'session',id}
  const p1=watch(a,target,601),p2=watch(b,target,602)
  await until(()=>p1.frames[0]);await until(()=>p2.frames[0])
  now+=10
  expect((await call(b,'POST','/v1/sessions/'+id+'/votes',601,{roundIndex:0,choice:'A'})).status).toBe(200)
  const own=await until(()=>p1.frames.find(v=>v.kind==='session'&&v.snapshot.status==='active'&&v.snapshot.ownChoice==='A'))
  const sealed=await until(()=>p2.frames.find(v=>v.kind==='session'&&v.snapshot.status==='active'&&v.snapshot.submittedCount===1))
  expect(own.snapshot).toMatchObject({ownChoice:'A',results:null})
  expect(sealed.snapshot).toMatchObject({ownChoice:null,results:null})
  expect(sealed.snapshot).not.toHaveProperty('votes')
  p1.conn.stop();await p1.conn.done
  expect((await call(a,'POST','/v1/sessions/'+id+'/votes',602,{roundIndex:0,choice:'B'})).status).toBe(200)
  const reveal=await until(()=>p2.frames.find(v=>v.kind==='session'&&v.snapshot.status==='active'&&v.snapshot.phase==='reveal'))
  expect(reveal.snapshot).toMatchObject({results:{A:1,B:1,percentA:50,percentB:50}})
  const resumed=watch(b,target,601)
  const snapshot=await until(()=>resumed.frames[0])
  expect(snapshot.snapshot).toMatchObject({phase:'reveal',ownChoice:'A',results:{A:1,B:1}})
  expect(snapshot.snapshot.version).toBe(reveal.snapshot.version)
  p2.conn.stop();resumed.conn.stop()
 })
 it('advances elapsed deadline without a client command at the deadline',async()=>{
  const id=await start(701,702),target:WatchTarget={kind:'session',id},p=watch(a,target,701)
  const first=await until(()=>p.frames[0])
  if(first.kind!=='session'||first.snapshot.status!=='active')throw new Error('Expected active')
  const deadline=first.snapshot.deadlineAt
  now=deadline-150
  expect((await call(b,'POST','/v1/sessions/'+id+'/votes',701,{roundIndex:0,choice:'A'})).status).toBe(200)
  await until(()=>p.frames.find(v=>v.kind==='session'&&v.snapshot.status==='active'&&v.snapshot.submittedCount===1))
  now=deadline
  const next=await until(()=>p.frames.find(v=>v.kind==='session'&&v.snapshot.status==='active'&&v.snapshot.phase==='reveal'))
  expect(next.snapshot).toMatchObject({results:{A:1,B:0,unanswered:1}})
  p.conn.stop()
 })
 it('does not emit rolled-back writes, rejects unauthenticated stream and limits per-actor subscriptions',async()=>{
  const r=await room(801),target:WatchTarget={kind:'room',id:r.id},p=watch(a,target,801)
  const init=await until(()=>p.frames[0])
  await expect(transaction(pool,async c=>{
   await c.query("UPDATE bizbir_private.rooms SET state=jsonb_set(state,'{version}','99'::jsonb) WHERE id=$1",[r.id])
   throw new Error('rollback')
  })).rejects.toThrow('rollback')
  await sleep(200)
  expect(p.frames.every(v=>v.snapshot.version===init.snapshot.version)).toBe(true)
  const no=await fetch(a+'/v1/rooms/'+r.id+'/events')
  expect(no.status).toBe(401)
  const p2=watch(a,target,801),p3=watch(a,target,801)
  await until(()=>p2.frames[0]);await until(()=>p3.frames[0])
  const over=await fetch(a+'/v1/rooms/'+r.id+'/events',{headers:{Authorization:'tma '+signed(801)}})
  expect(over.status).toBe(429)
  p.conn.stop();p2.conn.stop();p3.conn.stop()
 })
})
