import { describe, expect, it } from 'vitest'
import { primaryTabs, routePresentation, detailsEntry, detailBack, catalogBack, readNavigationState } from './navigation'
describe('approved primary navigation contract', () => {
  it('preserves exactly five unique primary tabs in order; play is an action', () => {
    expect(primaryTabs.map(tab => tab.id)).toEqual(['home', 'games', 'play', 'rank', 'profile'])
    expect(new Set(primaryTabs.map(tab => tab.id)).size).toBe(5)
    expect(primaryTabs.find(tab=>tab.id==='play')?.path).toBeNull()
  })
  it('distinguishes root tabs from contextual and task routes', () => {
    expect(routePresentation('/games','?q=Alias')).toMatchObject({kind:'root',activeTab:'games',screenKey:'/games'})
    expect(routePresentation('/games','?mode=friends&q=Alias')).toMatchObject({kind:'task',activeTab:null,screenKey:'/games?mode=friends'})
    expect(routePresentation('/game/alias','?mode=friends').kind).toBe('task')
    expect(routePresentation('/games','?mode=invalid').kind).toBe('root')
  })
  it('preserves origin and active filters across detail navigation',()=>{
    const state=detailsEntry('/games','?mode=friends&q=Alias&players=4',{catalogFrom:'/profile'})
    expect(detailBack(state,'friends')).toBe('/games?mode=friends&q=Alias&players=4')
    expect(catalogBack(state)).toBe('/profile')
    expect(detailBack(detailsEntry('/','',null))).toBe('/')
  })
  it('rejects non-internal or invalid back destinations and handles direct links',()=>{
    expect(readNavigationState({returnTo:'https://example.org',catalogFrom:'//example.org'})).toEqual({})
    expect(detailBack({returnTo:'/room/new/alias'},'friends')).toBe('/games?mode=friends')
    expect(detailBack(null)).toBe('/games')
    expect(catalogBack(null)).toBe('/')
  })
})
