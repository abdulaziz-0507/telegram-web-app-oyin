import {describe,it,expect} from 'vitest'
import {SnapshotParser,SnapshotTracker,retryDelay,subscribeRealtime} from './client'
import type {WireEnvelope} from './protocol'
const id='12345678-1234-4234-9234-123456789abc'
const frame=(version=1,serverNow=1000):WireEnvelope=>({kind:'session',id,serverNow,snapshot:{sessionId:id,version,status:'active',phase:'awaiting_choice',roundIndex:0,totalRounds:5,question:{prompt:'O‘zbekcha savol',A:'Tog‘',B:'Shahar'},deadlineAt:2000,ownChoice:null,submittedCount:0,participants:2,results:null}})
const encode=(data:unknown)=>new TextEncoder().encode('event: snapshot\r\ndata: '+JSON.stringify(data)+'\r\n\r\n')
describe('realtime client',()=>{
 it('parses arbitrarily split UTF-8 and multiple frames',()=>{
  const bytes=encode(frame()),parser=new SnapshotParser()
  const result=[]
  for(const byte of bytes)result.push(...parser.push(Uint8Array.of(byte)))
  expect(result).toEqual([frame()])
  expect(parser.push(new Uint8Array([...encode(frame()),...encode(frame(2))]))).toEqual([frame(),frame(2)])
 })
 it('rejects malformed or oversize frames, unknown events are ignored',()=>{
  const p=new SnapshotParser()
  expect(p.push(new TextEncoder().encode(': ping\n\nevent: other\ndata: x\n\n'))).toEqual([])
  expect(()=>p.push(encode({invalid:true}))).toThrow()
  expect(()=>new SnapshotParser().push(new Uint8Array(65537).fill(65))).toThrow()
 })
 it('ignores stale versions, wrong targets and duplicate samples; preserves snapshot at same version',()=>{
  let t=0
  const tracker=new SnapshotTracker({kind:'session',id},()=>t)
  expect(tracker.accept(frame(2))).toEqual(frame(2))
  expect(tracker.accept(frame(1,1200))).toBeNull()
  expect(tracker.accept(frame(2))).toBeNull()
  expect(tracker.accept({...frame(3),id:'other'})).toBeNull()
  t=120
  expect(tracker.remainingMs()).toBe(880)
  expect(tracker.accept(frame(2,1300))?.serverNow).toBe(1300)
  t=1000
  expect(tracker.remainingMs()).toBe(0)
  expect(tracker.latest()?.snapshot.version).toBe(2)
 })
 it('bounds exponential retry jitter',()=>{
  expect(retryDelay(0,()=>0)).toBe(375)
  expect(retryDelay(100,()=>1)).toBe(10000)
 })
 it('sends credentials as a header and stops on unauthorized (not in URL)',async()=>{
  let called=0
  const states:string[]=[]
  const conn=subscribeRealtime({target:{kind:'session',id},initData:()=> 'secret-fixture',onSnapshot:()=>{},onStatus:s=>states.push(s),fetcher:async(input,init)=>{
   called++;expect(String(input)).not.toContain('secret-fixture')
   expect(new Headers(init?.headers).get('authorization')).toBe('tma secret-fixture')
   return new Response(null,{status:401})
  }})
  await conn.done
  expect(called).toBe(1)
  expect(states).toEqual(['connecting','unauthorized'])
 })
})
