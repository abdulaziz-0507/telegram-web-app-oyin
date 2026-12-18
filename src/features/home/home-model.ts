import { recommendGames, type Game } from '../../domain/games'
import type { GameResult, Room } from '../../domain/model'

export interface HomeView {
  activeRoom?: Room
  recommendations: Game[]
  recommendationTitle: 'Boshlash uchun o‘yinlar' | 'Tavsiya etilgan o‘yinlar'
  recentResults: GameResult[]
}

// Rooms are appended in creation order. Prioritize an ongoing session, then the newest waiting room.
// Demo results remain visible in history but cannot imply personalization.
export function buildHomeView(rooms:readonly Room[], results:readonly GameResult[]):HomeView {
  const newestFirst=[...rooms].reverse()
  const activeRoom=newestFirst.find(room=>room.status==='started')??newestFirst.find(room=>room.status==='waiting')
  const recentResults=[...results].sort((a,b)=>{
    const timestamp=(value:string)=>{const n=Date.parse(value);return Number.isFinite(n)?n:-Infinity}
    const aTime=timestamp(a.completedAt),bTime=timestamp(b.completedAt)
    return aTime===bTime?0:bTime>aTime?1:-1
  }).slice(0,2)
  const history=results.filter(result=>!result.demo).map(result=>result.gameId)
  return {activeRoom,recommendations:recommendGames({},history,4),
    recommendationTitle:history.length?'Tavsiya etilgan o‘yinlar':'Boshlash uchun o‘yinlar',
    recentResults}
}
export const outcomeLabel:Record<GameResult['outcome'],string>={
  win:'G‘alaba',loss:'Mag‘lubiyat',draw:'Durang',completed:'Yakunlandi'
}
