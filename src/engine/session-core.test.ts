import {describe,expect,it} from 'vitest'
import {createCoreRoom,joinCoreRoom,setCoreReady,startCoreRoom,cancelCoreRoom,reconcileRoom} from './room-core'
import {selectRoundQuestions,type ChoiceQuestion,type RoundQuestion} from './choice-content'
import {choiceRoomPolicy,createChoiceSession,reconcileChoice,submitChoice,projectChoice,publicChoiceResult,aggregate,type ChoiceSession} from './choice-session'
const pool:ChoiceQuestion[]=Array.from({length:8},(_,i)=>({id:'q'+i,version:1,locale:'uz-Latn',category:'test',prompt:'Question '+i,optionA:'A'+i,optionB:'B'+i,status:'approved'}))
const questions=selectRoundQuestions(pool,[],5,()=>0)!
const make=(cap=2)=>createCoreRoom('r','would_you_rather','p0',cap,0,choiceRoomPolicy)
function started(count=2){
 let room=make(count)
 for(let i=1;i<count;i++){
  room=joinCoreRoom(room,'p'+i,0).room
  room=setCoreReady(room,'p'+i,true,0).room
 }
 return startCoreRoom(room,'p0',0).room
}
const session=(count=2)=>createChoiceSession(started(count),'s',questions,0)
function vote(s:ChoiceSession,p:string,i:number,c:'A'|'B',now:number){
 const r=submitChoice(s,p,i,c,now)
 if(!r.ok) throw new Error(r.code)
 return r.session
}
describe('room core',()=>{
 it('validates capacity boundaries',()=>{
  expect(()=>make(1)).toThrow()
  expect(()=>make(11)).toThrow()
  expect(()=>make(2.5)).toThrow()
  expect(make(10).capacity).toBe(10)
 })
 it('requires host and ready participants',()=>{
  const r=make()
  expect(startCoreRoom(r,'p0',0)).toMatchObject({ok:false,code:'NOT_READY'})
  const j=joinCoreRoom(r,'p1',0).room
  expect(startCoreRoom(j,'p1',0)).toMatchObject({ok:false,code:'NOT_HOST'})
  expect(startCoreRoom(j,'p0',0)).toMatchObject({ok:false,code:'NOT_READY'})
  expect(startCoreRoom(setCoreReady(j,'p1',true,0).room,'p0',0).room.status).toBe('started')
 })
 it('deduplicates membership before capacity and denies late joins',()=>{
  const r=joinCoreRoom(make(),'p1',0).room
  expect(joinCoreRoom(r,'p1',0)).toEqual({ok:true,room:r})
  expect(joinCoreRoom(r,'p2',0)).toMatchObject({ok:false,code:'ROOM_FULL'})
  expect(joinCoreRoom(started(),'p2',0)).toMatchObject({ok:false,code:'SESSION_STARTED'})
  expect(setCoreReady(r,'intruder',true,0)).toMatchObject({ok:false,code:'NOT_MEMBER'})
 })
 it('expires at exact boundary, allows only host cancellation',()=>{
  const r=make()
  expect(reconcileRoom(r,r.expiresAt-1)).toBe(r)
  expect(joinCoreRoom(r,'p1',r.expiresAt)).toMatchObject({ok:false,code:'INVITE_INVALID',room:{status:'expired'}})
  expect(cancelCoreRoom(r,'p1',0)).toMatchObject({ok:false,code:'NOT_HOST'})
  expect(joinCoreRoom(cancelCoreRoom(r,'p0',0).room,'p1',0)).toMatchObject({ok:false,code:'INVITE_INVALID'})
 })
})
describe('content selection',()=>{
 it('selects five distinct approved items and persists deterministic option order',()=>{
  expect(questions).toEqual(selectRoundQuestions(pool,[],5,()=>0))
  expect(new Set(questions.map(q=>q.id)).size).toBe(5)
  expect(questions.every(q=>q.A.startsWith('A'))).toBe(true)
  expect(selectRoundQuestions(pool,[],5,()=>0.99)?.every(q=>q.A.startsWith('B'))).toBe(true)
 })
 it('prefers unseen questions and oldest seen fallback',()=>{
  const list=selectRoundQuestions(pool,['q0','q1','q2','q3','q4','q5','q0'],5,()=>0)!
  expect(list.slice(0,2).map(q=>q.id).sort()).toEqual(['q6','q7'])
  expect(list.slice(2).map(q=>q.id)).toEqual(['q1','q2','q3'])
 })
 it('fails insufficient content and invalid approved records',()=>{
  expect(selectRoundQuestions(pool.slice(0,4),[],5,()=>0)).toBeNull()
  expect(selectRoundQuestions(pool.map(q=>({...q,status:'draft'})),[],5,()=>0)).toBeNull()
  expect(()=>selectRoundQuestions([...pool,pool[0]],[],5,()=>0)).toThrow()
  expect(()=>selectRoundQuestions(pool,[],5,()=>1)).toThrow()
 })
})
describe('choice session',()=>{
 it('requires frozen ready roster and exactly five unique questions',()=>{
  expect(()=>createChoiceSession(make(),'s',questions,0)).toThrow()
  expect(()=>createChoiceSession(started(),'s',[questions[0],...questions.slice(0,4)],0)).toThrow()
  expect(session(10).roster).toHaveLength(10)
 })
 it('seals votes and future questions, projects only own choice',()=>{
  const s=vote(session(),'p0',0,'A',500)
  const own=projectChoice(s,'p0'), other=projectChoice(s,'p1')
  expect(own).toMatchObject({phase:'awaiting_choice',ownChoice:'A',submittedCount:1,results:null})
  expect(other).toMatchObject({phase:'awaiting_choice',ownChoice:null,submittedCount:1,results:null})
  const json=JSON.stringify(other)
  expect(json).not.toContain('p0')
  expect(json).not.toContain('votes')
  expect(json).not.toContain(questions[1].prompt)
  expect(projectChoice(s,'intruder')).toBeNull()
 })
 it('reveals immediately after last vote and computes exact tie',()=>{
  const s=vote(vote(session(),'p0',0,'A',500),'p1',0,'B',1000)
  expect(projectChoice(s,'p1')).toMatchObject({phase:'reveal',deadlineAt:11000,results:{A:1,B:1,unanswered:0,percentA:50,percentB:50}})
  expect(reconcileChoice(s,11000).rounds[1]).toMatchObject({phase:'awaiting_choice',deadlineAt:41000})
 })
 it('rejects actor, invalid round and invalid runtime choice',()=>{
  const s=session()
  expect(submitChoice(s,'intruder',0,'A',0)).toMatchObject({ok:false,code:'NOT_MEMBER'})
  expect(submitChoice(s,'p0',1,'A',0)).toMatchObject({ok:false,code:'INVALID_ROUND'})
  expect(submitChoice(s,'p0',0,'C' as 'A',0)).toMatchObject({ok:false,code:'INVALID_CHOICE'})
 })
 it('idempotently acknowledges retries and rejects contradictory votes',()=>{
  const s=vote(session(),'p0',0,'A',500)
  expect(submitChoice(s,'p0',0,'A',1000)).toEqual({ok:true,session:s,ack:{userId:'p0',choice:'A',submittedAt:500}})
  expect(submitChoice(s,'p0',0,'B',1000)).toMatchObject({ok:false,code:'ALREADY_ANSWERED',session:s})
  expect(submitChoice(s,'p0',0,'A',40000)).toMatchObject({ok:true,ack:{submittedAt:500}})
 })
 it('does not accept votes at the deadline or count timeouts as votes',()=>{
  const s=vote(session(),'p0',0,'A',1000)
  const r=submitChoice(s,'p1',0,'B',30000)
  expect(r).toMatchObject({ok:false,code:'DEADLINE_PASSED'})
  expect(projectChoice(r.session,'p1')).toMatchObject({phase:'reveal',results:{A:1,B:0,unanswered:1,percentA:100,percentB:0}})
  expect(reconcileChoice(r.session,30000)).toBe(r.session)
 })
 it('handles no votes and rounding with sums exactly 100',()=>{
  const no=reconcileChoice(session(),30000)
  expect(projectChoice(no,'p0')).toMatchObject({results:{A:0,B:0,unanswered:2,percentA:null,percentB:null}})
  const s=vote(vote(vote(session(3),'p0',0,'A',1),'p1',0,'B',2),'p2',0,'B',3)
  expect(aggregate(s.rounds[0],3)).toEqual({A:1,B:2,unanswered:0,percentA:33,percentB:67})
 })
 it('reconciles disconnected clients over multiple rounds without restarting time',()=>{
  const s=vote(session(),'p0',0,'A',1)
  const later=reconcileChoice(s,95000)
  expect(later.rounds.length).toBe(3)
  expect(later.rounds[2].deadlineAt).toBe(110000)
  expect(reconcileChoice(later,95000)).toBe(later)
  expect(()=>reconcileChoice(later,70000)).toThrow()
 })
 it('finishes five rounds exactly once and reports private summary',()=>{
  let s=session()
  for(let i=0;i<5;i++){
   const now=i*10002
   s=vote(vote(s,'p0',i,'A',now+1),'p1',i,'A',now+2)
   s=reconcileChoice(s,now+10002)
  }
  expect(s.status).toBe('completed')
  expect(s.rounds).toHaveLength(5)
  expect(projectChoice(s,'p0')).toMatchObject({summary:{roundsAnswered:5,ownAnswered:5,consensusRounds:5,participants:2}})
  expect(reconcileChoice(s,100000)).toBe(s)
  expect(publicChoiceResult(s)).toEqual({roundsAnswered:5,participants:2})
  expect(createChoiceSession(started(),'fresh',questions,100000).id).toBe('fresh')
 })
 it('classifies all-timeout session as abandoned and offers no share payload',()=>{
  const s=reconcileChoice(session(),200000)
  expect(s.status).toBe('abandoned')
  expect(s.endedAt).toBe(200000)
  expect(publicChoiceResult(s)).toBeNull()
  expect(projectChoice(s,'p0')).toMatchObject({summary:{roundsAnswered:0,ownAnswered:0,consensusRounds:0,participants:2}})
 })
 it('keeps original state immutable when transitioning',()=>{
  const s=session(), before=JSON.stringify(s)
  const n=vote(s,'p0',0,'A',100)
  expect(JSON.stringify(s)).toBe(before)
  expect(n.version).toBe(s.version+1)
 })
})
