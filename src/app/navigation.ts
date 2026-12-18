import { parseMode, type PlayMode } from '../domain/games'

export const primaryTabs = [
  { id: 'home', label: 'Bosh sahifa', path: '/' },
  { id: 'games', label: 'O‘yinlar', path: '/games' },
  { id: 'play', label: 'O‘ynash', path: null },
  { id: 'rank', label: 'Reyting', path: '/rank' },
  { id: 'profile', label: 'Profil', path: '/profile' },
] as const
export type PrimaryTab = (typeof primaryTabs)[number]['id']
export type RootPath = '/' | '/games' | '/rank' | '/profile'
export type RootTab = Exclude<PrimaryTab,'play'>
export interface NavigationState { returnTo?: string; catalogFrom?: string }
export interface RoutePresentation { kind: 'root' | 'task'; activeTab: RootTab | null; screenKey: string; mode?: PlayMode }
const rootPaths: readonly RootPath[] = ['/', '/games', '/rank', '/profile']
export function isRootPath(value: unknown): value is RootPath {
  return typeof value === 'string' && rootPaths.some(path => path === value)
}
export function isCatalogOrigin(value: unknown): value is string {
  return typeof value === 'string' && (value === '/' || /^\/games(?:\?[^#]*)?$/.test(value))
}
export function readNavigationState(value: unknown): NavigationState {
  if (!value || typeof value !== 'object') return {}
  const state = value as Record<string, unknown>
  return {
    ...(isCatalogOrigin(state.returnTo) ? { returnTo: state.returnTo } : {}),
    ...((isRootPath(state.catalogFrom) || isCatalogOrigin(state.catalogFrom)) ? { catalogFrom: state.catalogFrom } : {}),
  }
}
export function routePresentation(pathname: string, search = ''): RoutePresentation {
  const mode = pathname === '/games' ? parseMode(new URLSearchParams(search).get('mode')) : undefined
  const tab = primaryTabs.find(item => item.path === pathname)
  const root = Boolean(tab && tab.id !== 'play' && !mode)
  return { kind: root ? 'root' : 'task', activeTab: root && tab ? tab.id as RootTab : null, screenKey: pathname + (mode ? '?mode=' + mode : ''), mode }
}
export function detailsEntry(pathname: string, search: string, state: unknown): NavigationState {
  const origin = pathname + search
  return { ...readNavigationState(state), returnTo: isCatalogOrigin(origin) ? origin : '/games' }
}
export function detailBack(state: unknown, mode?: PlayMode): string {
  return readNavigationState(state).returnTo ?? (mode ? '/games?mode=' + mode : '/games')
}
export function catalogBack(state: unknown): string { return readNavigationState(state).catalogFrom ?? '/' }
