import {describe,expect,it} from 'vitest'
import {buildHomeView} from './home-model'
import {demoUser,type Room,type GameResult} from '../../domain/model'
const room=(id:string,status:Room['status']):Room=>({id,status,gameId:'imposter',hostId:demoUser.id,playerLimit:4,participants:[demoUser]})
const result=(id:string,gameId:GameResult['gameId'],completedAt:string,demo:boolean):GameResult=>({id,sessionId:id,gameId,completedAt,demo,mode:'friends',outcome:'completed'})
describe('Home view contract',()=>{
 it('chooses latest waiting room and prioritizes active game',()=>{
  expect(buildHomeView([room('old','waiting'),room('new','waiting'),room('closed','cancelled')],[]).activeRoom?.id).toBe('new')
  expect(buildHomeView([room('started','started'),room('new','waiting')],[]).activeRoom?.id).toBe('started')
  expect(buildHomeView([room('closed','completed')],[]).activeRoom).toBeUndefined()
 })
 it('honest cold start excludes demo history from personalization',()=>{
  const view=buildHomeView([],[result('a','chess','2026-12-18T00:00:00Z',true)])
  expect(view.recommendationTitle).toBe('Boshlash uchun o‘yinlar')
  expect(view.recommendations[0].id).toBe('imposter')
  expect(view.recentResults[0].demo).toBe(true)
  const real=buildHomeView([],[result('b','chess','2026-12-18T00:00:00Z',false)])
  expect(real.recommendationTitle).toBe('Tavsiya etilgan o‘yinlar')
  expect(real.recommendations[0].id).toBe('chess')
 })
 it('sorts recent results without mutating storage order',()=>{
  const items=[result('old','alias','2026-12-17T00:00:00Z',true),result('new','imposter','2026-12-18T00:00:00Z',true),result('invalid','chess','invalid',true)]
  expect(buildHomeView([],items).recentResults.map(r=>r.id)).toEqual(['new','old'])
  expect(items.map(r=>r.id)).toEqual(['old','new','invalid'])
 })
})
