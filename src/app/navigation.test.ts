import { describe, expect, it } from 'vitest'
import { primaryTabs } from './navigation'
describe('approved primary navigation contract', () => {
  it('preserves exactly five unique primary tabs in order', () => {
    expect(primaryTabs.map(tab => tab.id)).toEqual(['home', 'games', 'play', 'rank', 'profile'])
    expect(new Set(primaryTabs.map(tab => tab.id)).size).toBe(5)
  })
})
