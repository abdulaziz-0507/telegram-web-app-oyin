import {createHash,randomBytes,randomInt,randomUUID} from 'node:crypto'
import type {Pool,PoolClient} from 'pg'
import {createCoreRoom,reconcileRoom,joinCoreRoom,setCoreReady,startCoreRoom,cancelCoreRoom,type CoreRoom,type RoomResult} from '../engine/room-core'
import {selectRoundQuestions,type ChoiceQuestion} from '../engine/choice-content'
import {choiceRoomPolicy,createChoiceSession,reconcileChoice,submitChoice,projectChoice,type ChoiceSession,type Choice} from '../engine/choice-session'
import {databaseClock,transaction,type Clock} from './db'
import type {WireEnvelope,WatchTarget} from '../realtime/protocol'
type RoomRow={state:CoreRoom;invite_hash:string|null}
type SessionRow={state:ChoiceSession}
type Fault='NOT_FOUND'|'NOT_MEMBER'|'NOT_HOST'|'NOT_READY'|'ROOM_FULL'|'INVITE_INVALID'|'SESSION_STARTED'|'INVALID_CAPACITY'|'CONTENT_UNAVAILABLE'|'INVALID_ROUND'|'INVALID_CHOICE'|'DEADLINE_PASSED'|'ALREADY_ANSWERED'|'CONFLICT'
export type Outcome<T>={ok:true;data:T}|{ok:false;code:Fault}
const success=<T>(data:T):Outcome<T>=>({ok:true,data})
const failure=(code:Fault):Outcome<never>=>({ok:false,code})
const hash=(token:string)=>createHash('sha256').update(token).digest('hex')
const secureRandom=()=>randomInt(0,2**32)/2**32
function roomView(room:CoreRoom,actor:string,sessionId:string|null=null){
 return {id:room.id,gameId:room.gameId,capacity:room.capacity,status:room.status,version:room.version,expiresAt:room.expiresAt,sessionId,
  members:room.members.map((m,index)=>({slot:index+1,ready:m.ready,self:m.id===actor,host:m.id===room.hostId}))}
}
async function lockedRoom(c:PoolClient,id:string){
 return (await c.query<RoomRow>('SELECT state,invite_hash FROM bizbir_private.rooms WHERE id=$1 FOR UPDATE',[id])).rows[0]
}
async function saveRoom(c:PoolClient,r:CoreRoom){
 // Cancellation, expiry and start atomically revoke the capability.
 await c.query('UPDATE bizbir_private.rooms SET state=$2, invite_hash=CASE WHEN $3 THEN invite_hash ELSE NULL END WHERE id=$1',[r.id,JSON.stringify(r),r.status==='waiting'])
}
async function lockedSession(c:PoolClient,id:string){
 return (await c.query<SessionRow>('SELECT state FROM bizbir_private.sessions WHERE id=$1 FOR UPDATE',[id])).rows[0]
}
async function saveSession(c:PoolClient,s:ChoiceSession){
 await c.query('UPDATE bizbir_private.sessions SET state=$2 WHERE id=$1',[s.id,JSON.stringify(s)])
}
async function sessionForRoom(c:PoolClient,id:string){
 return (await c.query<{id:string}>('SELECT id FROM bizbir_private.sessions WHERE room_id=$1',[id])).rows[0]?.id??null
}
export class GameService {
 constructor(private readonly pool:Pool,private readonly clock:Clock=databaseClock){}
 async create(actor:string,requestId:string,capacity:number){
  return transaction(this.pool,async c=>{
   const now=await this.clock(c),room=createCoreRoom(randomUUID(),'would_you_rather',actor,capacity,now,choiceRoomPolicy)
   const inserted=await c.query('INSERT INTO bizbir_private.rooms(id,host_id,request_id,state) VALUES($1,$2,$3,$4) ON CONFLICT(host_id,request_id) DO NOTHING RETURNING id',[room.id,actor,requestId,JSON.stringify(room)])
   if(inserted.rowCount===1)return success(roomView(room,actor))
   const existing=(await c.query<RoomRow>('SELECT state,invite_hash FROM bizbir_private.rooms WHERE host_id=$1 AND request_id=$2 FOR UPDATE',[actor,requestId])).rows[0]
   if(existing.state.capacity!==capacity)return failure('CONFLICT')
   const current=reconcileRoom(existing.state,await this.clock(c))
   if(current!==existing.state)await saveRoom(c,current)
   return success(roomView(current,actor,await sessionForRoom(c,current.id)))
  })
 }
 async getRoom(actor:string,id:string){
  return transaction(this.pool,async c=>{
   const row=await lockedRoom(c,id)
   if(!row||!row.state.members.some(m=>m.id===actor))return failure('NOT_FOUND')
   const r=reconcileRoom(row.state,await this.clock(c))
   if(r!==row.state)await saveRoom(c,r)
   return success(roomView(r,actor,await sessionForRoom(c,id)))
  })
 }
 async issueInvite(actor:string,id:string){
  return transaction(this.pool,async c=>{
   const row=await lockedRoom(c,id)
   if(!row||!row.state.members.some(m=>m.id===actor))return failure('NOT_FOUND')
   const r=reconcileRoom(row.state,await this.clock(c))
   if(r!==row.state)await saveRoom(c,r)
   if(r.hostId!==actor)return failure('NOT_HOST')
   if(r.status!=='waiting')return failure('INVITE_INVALID')
   const token=randomBytes(32).toString('base64url')
   await c.query('UPDATE bizbir_private.rooms SET invite_hash=$2 WHERE id=$1',[id,hash(token)])
   return success({token,expiresAt:r.expiresAt})
  })
 }
 async join(actor:string,token:string){
  return transaction(this.pool,async c=>{
   const row=(await c.query<RoomRow>('SELECT state,invite_hash FROM bizbir_private.rooms WHERE invite_hash=$1 FOR UPDATE',[hash(token)])).rows[0]
   if(!row)return failure('INVITE_INVALID')
   const result=joinCoreRoom(row.state,actor,await this.clock(c))
   if(result.room!==row.state)await saveRoom(c,result.room)
   if(!result.ok)return failure(result.code)
   return success(roomView(result.room,actor))
  })
 }
 private async changeRoom(actor:string,id:string,command:(r:CoreRoom,now:number)=>RoomResult){
  return transaction(this.pool,async c=>{
   const row=await lockedRoom(c,id)
   if(!row||!row.state.members.some(m=>m.id===actor))return failure('NOT_FOUND')
   const result=command(row.state,await this.clock(c))
   if(result.room!==row.state)await saveRoom(c,result.room)
   if(!result.ok)return failure(result.code)
   return success(roomView(result.room,actor))
  })
 }
 ready(actor:string,id:string,ready:boolean){return this.changeRoom(actor,id,(r,now)=>setCoreReady(r,actor,ready,now))}
 cancel(actor:string,id:string){return this.changeRoom(actor,id,(r,now)=>cancelCoreRoom(r,actor,now))}
 async start(actor:string,id:string){
  return transaction(this.pool,async c=>{
   const row=await lockedRoom(c,id)
   if(!row||!row.state.members.some(m=>m.id===actor))return failure('NOT_FOUND')
   const now=await this.clock(c),current=reconcileRoom(row.state,now)
   if(current!==row.state)await saveRoom(c,current)
   if(current.hostId!==actor)return failure('NOT_HOST')
   if(current.status==='started'){
    const sessionId=await sessionForRoom(c,id)
    return sessionId?success({sessionId}):failure('CONFLICT')
   }
   const result=startCoreRoom(current,actor,now)
   if(!result.ok)return failure(result.code)
   const q=await c.query<ChoiceQuestion>("SELECT id,version,locale,category,prompt,option_a AS \"optionA\",option_b AS \"optionB\",status FROM bizbir_private.choice_questions WHERE status='approved' ORDER BY id")
   const questions=selectRoundQuestions(q.rows,[],5,secureRandom)
   if(!questions)return failure('CONTENT_UNAVAILABLE')
   const session=createChoiceSession(result.room,randomUUID(),questions,await this.clock(c))
   await c.query('INSERT INTO bizbir_private.sessions(id,room_id,state) VALUES($1,$2,$3)',[session.id,id,JSON.stringify(session)])
   await saveRoom(c,result.room)
   return success({sessionId:session.id})
  })
 }
 async getSession(actor:string,id:string){
  return transaction(this.pool,async c=>{
   const row=await lockedSession(c,id)
   if(!row||!row.state.roster.includes(actor))return failure('NOT_FOUND')
   const s=reconcileChoice(row.state,await this.clock(c))
   if(s!==row.state)await saveSession(c,s)
   return success(projectChoice(s,actor))
  })
 }
 async submit(actor:string,id:string,round:number,choice:Choice){
  return transaction(this.pool,async c=>{
   const row=await lockedSession(c,id)
   if(!row||!row.state.roster.includes(actor))return failure('NOT_FOUND')
   const result=submitChoice(row.state,actor,round,choice,await this.clock(c))
   if(result.session!==row.state)await saveSession(c,result.session)
   if(!result.ok)return failure(result.code)
   return success({ack:{choice:result.ack.choice,submittedAt:result.ack.submittedAt},snapshot:projectChoice(result.session,actor)})
  })
 }
 /** Single locked read per watched resource; each member gets an independent projection. */
 async watch(target:WatchTarget,actors:readonly string[]):Promise<{views:Map<string,WireEnvelope>;serverNow:number;nextAt:number|null}>{
  return transaction(this.pool,async c=>{
   const views=new Map<string,WireEnvelope>()
   if(target.kind==='room'){
    const row=await lockedRoom(c,target.id),serverNow=await this.clock(c)
    if(!row)return {views,serverNow,nextAt:null}
    const allowed=actors.filter(a=>row.state.members.some(m=>m.id===a))
    if(!allowed.length)return {views,serverNow,nextAt:null}
    const room=reconcileRoom(row.state,serverNow)
    if(room!==row.state)await saveRoom(c,room)
    const sid=await sessionForRoom(c,room.id)
    for(const actor of allowed)views.set(actor,{kind:'room',id:room.id,serverNow,snapshot:roomView(room,actor,sid)})
    return {views,serverNow,nextAt:room.status==='waiting'?room.expiresAt:null}
   }
   const row=await lockedSession(c,target.id),serverNow=await this.clock(c)
   if(!row)return {views,serverNow,nextAt:null}
   const allowed=actors.filter(a=>row.state.roster.includes(a))
   if(!allowed.length)return {views,serverNow,nextAt:null}
   const session=reconcileChoice(row.state,serverNow)
   if(session!==row.state)await saveSession(c,session)
   for(const actor of allowed){
    const snapshot=projectChoice(session,actor)
    if(snapshot)views.set(actor,{kind:'session',id:session.id,serverNow,snapshot})
   }
   const current=session.rounds[session.rounds.length-1]
   return {views,serverNow,nextAt:session.status==='active'?(current.phase==='reveal'?current.revealUntil!:current.deadlineAt):null}
  })
 }
}
