import { describe, expect, it } from 'vitest'
import { gameById, eligibleGames, recommendGames } from './games'
import { beginSession, canStartRoom, createRoom, demoUser, joinRoom, saveResult, type GameResult } from './model'
describe('domain contracts',()=>{
 it('keeps cold-start and personalized ranking within eligibility',()=>{
  expect(recommendGames({mode:'competitive',groupSize:2},['imposter']).map(g=>g.id)).toEqual(['chess'])
  expect(eligibleGames({maxMinutes:10}).every(g=>g.maxMinutes<=10)).toBe(true)
 })
 it('creates a fresh room with one host, and never exceeds capacity',()=>{
  const game=gameById('chess')!
  let room=createRoom('room1',game,2,demoUser)
  expect(room.participants).toHaveLength(1)
  expect(canStartRoom(room,demoUser.id)).toBe(false)
  room=joinRoom(room,{id:'p2',name:'2',ready:true,connected:true})
  expect(joinRoom(room,{id:'p3',name:'3',ready:true,connected:true})).toEqual(room)
  expect(beginSession(room,demoUser.id,'s1')?.gameId).toBe('chess')
  expect(canStartRoom(room,'p2')).toBe(false)
 })
 it('requires connected and ready participants',()=>{
  const game=gameById('imposter')!
  let room=createRoom('room2',game,4,demoUser)
  for(let i=1;i<=3;i++) room=joinRoom(room,{id:'p'+i,name:'Demo '+i,ready:i!==3,connected:true})
  expect(canStartRoom(room,demoUser.id)).toBe(false)
 })
 it('deduplicates completion by session, including casual results',()=>{
  const result:GameResult={id:'r1',sessionId:'s1',gameId:'would_you_rather',mode:'friends',outcome:'completed',completedAt:'2026-12-18T00:00:00Z',demo:true}
  expect(saveResult(saveResult([],result),{...result,id:'r2'})).toEqual([result])
 })
})
