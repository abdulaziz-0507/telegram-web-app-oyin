import { describe, expect, it } from 'vitest'
import { motionTokens, shouldReduceMotion } from './motion'

describe('motion contract',()=>{
 it('respects either the OS or app motion preference',()=>{
  expect(shouldReduceMotion(false,false)).toBe(false)
  expect(shouldReduceMotion(null,false)).toBe(false)
  expect(shouldReduceMotion(true,false)).toBe(true)
  expect(shouldReduceMotion(false,true)).toBe(true)
 })
 it('bounds decorative response times without delaying navigation',()=>{
  expect(motionTokens.route).toBeLessThanOrEqual(0.2)
  expect(motionTokens.tab).toBeLessThanOrEqual(0.2)
  expect(motionTokens.sheet).toBeLessThanOrEqual(0.25)
  expect(motionTokens.pressMs).toBeLessThanOrEqual(120)
 })
})
