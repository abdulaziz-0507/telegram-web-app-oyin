import type { RoundQuestion } from './choice-content'
import type { CoreRoom, RoomPolicy } from './room-core'
export const choicePolicy = { rounds:5, chooseMs:30_000, revealMs:10_000, min:2, max:10 } as const
export const choiceRoomPolicy: RoomPolicy={min:choicePolicy.min,max:choicePolicy.max,ttlMs:86_400_000}
export type Choice = 'A'|'B'
export interface Vote { readonly userId:string; readonly choice:Choice; readonly submittedAt:number }
export interface ChoiceRound {
 readonly question:RoundQuestion; readonly phase:'awaiting_choice'|'reveal'|'closed'
 readonly deadlineAt:number; readonly revealUntil?:number; readonly votes:readonly Vote[]
}
/** Internal server state. NEVER serialize directly to a client. */
export interface ChoiceSession {
 readonly id:string; readonly roomId:string; readonly roster:readonly string[]
 readonly questions:readonly RoundQuestion[]; readonly rounds:readonly ChoiceRound[]
 readonly status:'active'|'completed'|'abandoned'; readonly version:number
 readonly updatedAt:number; readonly endedAt?:number
}
export interface Aggregate { readonly A:number; readonly B:number; readonly unanswered:number; readonly percentA:number|null; readonly percentB:number|null }
export function aggregate(round:ChoiceRound,rosterSize:number):Aggregate {
 const A=round.votes.filter(v=>v.choice==='A').length, B=round.votes.length-A, total=A+B
 const percentA=total===0?null:Math.floor(100*A/total+0.5)
 return {A,B,unanswered:rosterSize-total,percentA,percentB:percentA===null?null:100-percentA}
}
function makeRound(q:RoundQuestion,now:number):ChoiceRound {return {question:q,phase:'awaiting_choice',deadlineAt:now+choicePolicy.chooseMs,votes:[]}}
function validateClock(now:number,previous=0) {
 if(!Number.isSafeInteger(now) || now<previous || now>Number.MAX_SAFE_INTEGER-200_000) throw new RangeError('Invalid server clock')
}
export function createChoiceSession(room:CoreRoom, id:string, questions:readonly RoundQuestion[],now:number):ChoiceSession {
 validateClock(now)
 if(room.gameId!=='would_you_rather' || room.status!=='started' || !id || room.members.length<choicePolicy.min || room.members.length>choicePolicy.max || room.members.length>room.capacity || room.members.some(m=>!m.id || !m.ready) || new Set(room.members.map(m=>m.id)).size!==room.members.length) throw new Error('Invalid started room')
 if(questions.length!==choicePolicy.rounds || new Set(questions.map(q=>q.id)).size!==choicePolicy.rounds || questions.some(q=>!q.id || !q.prompt.trim() || !q.A.trim() || !q.B.trim() || q.A.trim()===q.B.trim() || !Number.isSafeInteger(q.version) || q.version<1)) throw new Error('Invalid question set')
 const fixed=questions.map(q=>({...q}))
 return {id,roomId:room.id,roster:room.members.map(m=>m.id),questions:fixed,rounds:[makeRound(fixed[0],now)],status:'active',version:0,updatedAt:now}
}
function replaceRound(s:ChoiceSession,round:ChoiceRound,at:number):ChoiceSession {
 return {...s,rounds:[...s.rounds.slice(0,-1),round],updatedAt:at,version:s.version+1}
}
function reveal(s:ChoiceSession,at:number):ChoiceSession {
 const round=s.rounds[s.rounds.length-1]
 return replaceRound(s,{...round,phase:'reveal',revealUntil:at+choicePolicy.revealMs},at)
}
/** Reconcile multiple elapsed phases using original deadlines, not the reconnect time. */
export function reconcileChoice(input:ChoiceSession,now:number):ChoiceSession {
 validateClock(now,input.updatedAt)
 let s=input
 while(s.status==='active'){
  const r=s.rounds[s.rounds.length-1]
  if(r.phase==='awaiting_choice'){
   if(now<r.deadlineAt) break
   s=reveal(s,r.deadlineAt)
  }else if(r.phase==='reveal'){
   const at=r.revealUntil!
   if(now<at) break
   s=replaceRound(s,{...r,phase:'closed'},at)
   if(s.rounds.length===choicePolicy.rounds){
    s={...s,status:s.rounds.some(x=>x.votes.length>0)?'completed':'abandoned',endedAt:at}
   } else {
    s={...s,rounds:[...s.rounds,makeRound(s.questions[s.rounds.length],at)]}
   }
  }else throw new Error('Invalid active phase')
 }
 return s
}
export type VoteError='NOT_MEMBER'|'INVALID_CHOICE'|'INVALID_ROUND'|'DEADLINE_PASSED'|'ALREADY_ANSWERED'
export type VoteResult={ok:true;session:ChoiceSession;ack:Vote} | {ok:false;session:ChoiceSession;code:VoteError}
export function submitChoice(input:ChoiceSession,actorId:string,roundIndex:number,choice:Choice,now:number):VoteResult {
 const s=reconcileChoice(input,now)
 const fail=(code:VoteError):VoteResult=>({ok:false,session:s,code})
 if(!s.roster.includes(actorId)) return fail('NOT_MEMBER')
 if(choice!=='A'&&choice!=='B') return fail('INVALID_CHOICE')
 if(!Number.isSafeInteger(roundIndex)||roundIndex<0||roundIndex>=s.rounds.length) return fail('INVALID_ROUND')
 const r=s.rounds[roundIndex], existing=r.votes.find(v=>v.userId===actorId)
 if(existing) return existing.choice===choice?{ok:true,session:s,ack:{...existing}}:fail('ALREADY_ANSWERED')
 if(s.status!=='active'||roundIndex!==s.rounds.length-1||r.phase!=='awaiting_choice') return fail('DEADLINE_PASSED')
 const ack:Vote={userId:actorId,choice,submittedAt:now}
 let next=replaceRound(s,{...r,votes:[...r.votes,ack]},now)
 if(next.rounds[roundIndex].votes.length===next.roster.length) next=reveal(next,now)
 return {ok:true,session:next,ack:{...ack}}
}
export interface ChoiceSummary {readonly roundsAnswered:number;readonly ownAnswered:number;readonly consensusRounds:number;readonly participants:number}
function summary(s:ChoiceSession,actorId:string):ChoiceSummary{
 return {roundsAnswered:s.rounds.filter(r=>r.votes.length>0).length,ownAnswered:s.rounds.filter(r=>r.votes.some(v=>v.userId===actorId)).length,consensusRounds:s.rounds.filter(r=>r.votes.length>=2&&r.votes.every(v=>v.choice===r.votes[0].choice)).length,participants:s.roster.length}
}
export type ChoiceSnapshot =
 | {readonly sessionId:string;readonly version:number;readonly status:'active';readonly phase:'awaiting_choice'|'reveal';readonly roundIndex:number;readonly totalRounds:number;readonly question:{prompt:string;A:string;B:string};readonly deadlineAt:number;readonly ownChoice:Choice|null;readonly submittedCount:number;readonly participants:number;readonly results:Aggregate|null}
 | {readonly sessionId:string;readonly version:number;readonly status:'completed'|'abandoned';readonly summary:ChoiceSummary}
/** Caller MUST persist reconciled state atomically before projecting this snapshot. */
export function projectChoice(s:ChoiceSession,actorId:string):ChoiceSnapshot|null {
 if(!s.roster.includes(actorId)) return null
 if(s.status!=='active') return {sessionId:s.id,version:s.version,status:s.status,summary:summary(s,actorId)}
 const r=s.rounds[s.rounds.length-1]
 if(r.phase==='closed') throw new Error('Invalid active phase')
 return {sessionId:s.id,version:s.version,status:'active',phase:r.phase,roundIndex:s.rounds.length-1,totalRounds:choicePolicy.rounds,
  question:{prompt:r.question.prompt,A:r.question.A,B:r.question.B},deadlineAt:r.phase==='reveal'?r.revealUntil!:r.deadlineAt,
  ownChoice:r.votes.find(v=>v.userId===actorId)?.choice??null,submittedCount:r.votes.length,participants:s.roster.length,
  results:r.phase==='reveal'?aggregate(r,s.roster.length):null}
}
/** Only neutral aggregate facts; no identity, answers, or referral token. */
export function publicChoiceResult(s:ChoiceSession):{roundsAnswered:number;participants:number}|null{
 if(s.status!=='completed') return null
 return {roundsAnswered:s.rounds.filter(r=>r.votes.length>0).length,participants:s.roster.length}
}
