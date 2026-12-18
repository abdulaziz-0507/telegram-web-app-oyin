import {afterAll,beforeAll,describe,expect,it} from 'vitest'
import {createHmac,randomUUID,createHash} from 'node:crypto'
import {createPool,migrate,transaction} from './db'
import {buildApp} from './app'
const connection=process.env.BIZBIR_TEST_DATABASE_URL
if(!connection||!new URL(connection).pathname.endsWith('_test'))throw new Error('BIZBIR_TEST_DATABASE_URL must point to a disposable database ending in _test')
const pool=createPool(connection),token='integration-test-token-not-real'
let now=1_800_000_000_000
let app=buildApp({pool,botToken:token,clock:async()=>now,authNow:()=>now,rateMax:500}),url=''
const signed=(user:number)=>{
 const fields={auth_date:String(Math.floor(now/1000)),user:JSON.stringify({id:user,first_name:'Fixture'})}
 const check=Object.entries(fields).sort().map(([k,v])=>k+'='+v).join('\n')
 const secret=createHmac('sha256','WebAppData').update(token).digest()
 return new URLSearchParams({...fields,hash:createHmac('sha256',secret).update(check).digest('hex')}).toString()
}
async function call(method:string,path:string,user:number|null,body?:unknown,auth?:string){
 const response=await fetch(url+path,{method,headers:{...(user===null?{}:{Authorization:'tma '+(auth??signed(user))}),...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)})})
 return {status:response.status,json:await response.json(),cache:response.headers.get('cache-control')}
}
async function create(user=101,capacity=2,requestId=randomUUID()){
 const r=await call('POST','/v1/rooms',user,{requestId,capacity})
 expect(r.status).toBe(200);return r.json.id as string
}
async function invite(room:string,user=101){
 const r=await call('POST','/v1/rooms/'+room+'/invite',user)
 expect(r.status).toBe(200);return r.json.token as string
}
async function joinReady(room:string,user=102,host=101){
 const link=await invite(room,host)
 expect((await call('POST','/v1/rooms/join',user,{token:link})).status).toBe(200)
 expect((await call('POST','/v1/rooms/'+room+'/ready',user,{ready:true})).status).toBe(200)
 return link
}
beforeAll(async()=>{
 await migrate(pool)
 for(let i=0;i<8;i++)await pool.query("INSERT INTO bizbir_private.choice_questions(id,version,locale,category,prompt,option_a,option_b,status) VALUES($1,1,'uz-Latn','fixture',$2,$3,$4,'approved') ON CONFLICT(id) DO NOTHING",['test-'+randomUUID(),'Test '+i,'Option A '+i,'Option B '+i])
 url=await app.listen({host:'127.0.0.1',port:0})
},20000)
afterAll(async()=>{await app.close();await pool.end()})
describe('E02 real HTTP + PostgreSQL',()=>{
 it('requires signed Telegram identity, rejects spoofed fields and returns no-store',async()=>{
  expect(await call('GET','/health',null)).toMatchObject({status:200,json:{ok:true}})
  expect(await call('POST','/v1/rooms',null,{requestId:randomUUID(),capacity:2})).toMatchObject({status:401})
  const altered=new URLSearchParams(signed(101));altered.set('user',JSON.stringify({id:102}))
  expect(await call('POST','/v1/rooms',101,{requestId:randomUUID(),capacity:2},altered.toString())).toMatchObject({status:401})
  expect(await call('POST','/v1/rooms',101,{requestId:randomUUID(),capacity:2,userId:'102'})).toMatchObject({status:400})
  expect(await call('GET','/v1/rooms/not-uuid',101)).toMatchObject({status:400})
  const r=await call('POST','/v1/rooms',101,{requestId:randomUUID(),capacity:2})
  expect(r.cache).toBe('no-store')
  expect(r.json.members).toEqual([{slot:1,ready:true,self:true,host:true}])
 })
 it('atomically deduplicates create, validates secret capability and prevents overcapacity',async()=>{
  const key=randomUUID(),roomPath='/v1/rooms'
  const [a,b]=await Promise.all([call('POST',roomPath,201,{requestId:key,capacity:2}),call('POST',roomPath,201,{requestId:key,capacity:2})])
  expect(a.status).toBe(200);expect(b.json.id).toBe(a.json.id)
  expect(await call('POST',roomPath,201,{requestId:key,capacity:3})).toMatchObject({status:409,json:{error:'CONFLICT'}})
  const r=a.json.id as string,old=await invite(r,201),link=await invite(r,201)
  expect(old).not.toBe(link)
  expect(await call('POST',roomPath+'/join',202,{token:old})).toMatchObject({status:404})
  const [j1,j2]=await Promise.all([call('POST',roomPath+'/join',202,{token:link}),call('POST',roomPath+'/join',203,{token:link})])
  expect([j1.status,j2.status].sort()).toEqual([200,409])
  const winner=j1.status===200?202:203,loser=winner===202?203:202
  expect(await call('POST',roomPath+'/join',winner,{token:link})).toMatchObject({status:200})
  expect(await call('GET',roomPath+'/'+r,loser)).toMatchObject({status:404})
  const db=await pool.query('SELECT invite_hash,state FROM bizbir_private.rooms WHERE id=$1',[r])
  expect(db.rows[0].invite_hash).toBe(createHash('sha256').update(link).digest('hex'))
  expect(JSON.stringify(db.rows[0])).not.toContain(link)
  expect(db.rows[0].state.members).toHaveLength(2)
 })
 it('atomically starts once, seals votes, handles race/timeout and survives API restart',async()=>{
  const r=await create(101,2),path='/v1/rooms/'+r
  const link=await invite(r)
  expect((await call('POST','/v1/rooms/join',102,{token:link})).status).toBe(200)
  expect(await call('POST',path+'/start',101)).toMatchObject({status:409,json:{error:'NOT_READY'}})
  expect(await call('POST',path+'/start',102)).toMatchObject({status:403})
  expect(await call('POST',path+'/ready',102,{ready:true})).toMatchObject({status:200})
  const [s1,s2]=await Promise.all([call('POST',path+'/start',101),call('POST',path+'/start',101)])
  expect(s1.status).toBe(200);expect(s2.json.sessionId).toBe(s1.json.sessionId)
  const sid=s1.json.sessionId as string,game='/v1/sessions/'+sid
  expect(await call('POST','/v1/rooms/join',103,{token:link})).toMatchObject({status:404})
  expect(await call('GET',game,103)).toMatchObject({status:404})
  expect(await call('GET',game,102)).toMatchObject({status:200,json:{phase:'awaiting_choice',ownChoice:null,results:null}})
  now+=10
  const [v1,v2]=await Promise.all([call('POST',game+'/votes',101,{roundIndex:0,choice:'A'}),call('POST',game+'/votes',101,{roundIndex:0,choice:'B'})])
  expect([v1.status,v2.status].sort()).toEqual([200,409])
  const accepted=v1.status===200?'A':'B'
  const other=await call('GET',game,102)
  expect(other.json).toMatchObject({phase:'awaiting_choice',ownChoice:null,submittedCount:1,results:null})
  for(const key of ['votes','roster','questions','userId'])expect(other.json).not.toHaveProperty(key)
  expect(await call('POST',game+'/votes',101,{roundIndex:0,choice:accepted})).toMatchObject({status:200,json:{ack:{choice:accepted,submittedAt:now}}})
  const next=await call('POST',game+'/votes',102,{roundIndex:0,choice:accepted==='A'?'B':'A'})
  expect(next.json.snapshot).toMatchObject({phase:'reveal',results:{A:1,B:1,unanswered:0,percentA:50,percentB:50}})
  now+=10000
  expect(await call('GET',game,101)).toMatchObject({status:200,json:{roundIndex:1,phase:'awaiting_choice'}})
  now+=30000
  expect(await call('POST',game+'/votes',102,{roundIndex:1,choice:'A'})).toMatchObject({status:409,json:{error:'DEADLINE_PASSED'}})
  expect(await call('GET',game,101)).toMatchObject({status:200,json:{phase:'reveal',results:{A:0,B:0,unanswered:2,percentA:null}}})
  // Stop and restart API; the DB, not process memory, owns the state.
  await app.close()
  app=buildApp({pool,botToken:token,clock:async()=>now,authNow:()=>now,rateMax:500});url=await app.listen({host:'127.0.0.1',port:0})
  now+=200000
  expect(await call('GET',game,102)).toMatchObject({status:200,json:{status:'completed',summary:{roundsAnswered:1,ownAnswered:1,participants:2}}})
  const db=await pool.query('SELECT count(*)::int AS n FROM bizbir_private.sessions WHERE room_id=$1',[r])
  expect(db.rows[0].n).toBe(1)
 })
 it('revokes invitations on cancellation and expiry',async()=>{
  const r=await create(301),link=await invite(r,301)
  expect(await call('POST','/v1/rooms/'+r+'/cancel',302)).toMatchObject({status:404})
  expect(await call('POST','/v1/rooms/'+r+'/cancel',301)).toMatchObject({status:200,json:{status:'cancelled'}})
  expect(await call('POST','/v1/rooms/join',302,{token:link})).toMatchObject({status:404})
  const r2=await create(301),link2=await invite(r2,301)
  now+=86_400_000
  expect(await call('POST','/v1/rooms/join',302,{token:link2})).toMatchObject({status:404})
  expect(await call('GET','/v1/rooms/'+r2,301)).toMatchObject({status:200,json:{status:'expired'}})
  expect((await pool.query('SELECT invite_hash FROM bizbir_private.rooms WHERE id=$1',[r2])).rows[0].invite_hash).toBeNull()
 })
 it('rolls back a failed transaction',async()=>{
  const id='rollback-'+randomUUID()
  await expect(transaction(pool,async c=>{
   await c.query("INSERT INTO bizbir_private.choice_questions(id,version,locale,category,prompt,option_a,option_b,status) VALUES($1,1,'uz-Latn','fixture','test','a','b','draft')",[id])
   throw new Error('fixture rollback')
  })).rejects.toThrow('fixture rollback')
  expect((await pool.query('SELECT id FROM bizbir_private.choice_questions WHERE id=$1',[id])).rowCount).toBe(0)
 })
})
