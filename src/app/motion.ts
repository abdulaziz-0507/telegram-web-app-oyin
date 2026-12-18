import { useReducedMotion } from 'motion/react'
import { useAppStore } from '../data/store'

export const motionTokens = {
  route: 0.14,
  tab: 0.18,
  sheet: 0.22,
  pressMs: 100,
  sheetOffset: 26,
  dismissDistance: 72,
  dismissVelocity: 650,
  ease: [0.2, 0.9, 0.3, 1] as [number, number, number, number],
} as const

export function shouldReduceMotion(device: boolean | null, preference: boolean) {
  return Boolean(device || preference)
}

export function useMotionPreference() {
  const system = useReducedMotion()
  const app = useAppStore(state => state.preferences.reducedMotion)
  return shouldReduceMotion(system, app)
}
