import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, ChevronRight, Play, Shuffle, Users } from 'lucide-react'
import { Button, ActionLink } from '../../components/controls'
import { GameArt, PageHeader, Section, gamePath } from '../../components/ui'
import { detailsEntry } from '../../app/navigation'
import { gameById, type Game, type GameId } from '../../domain/games'
import type { GameResult, Room } from '../../domain/model'
import { demoUser } from '../../domain/model'
import { useAppStore } from '../../data/store'
import { buildHomeView, outcomeLabel } from './home-model'
import './home.css'

function HomeGameCard({game}:{game:Game}){
  const location=useLocation()
  return <Link className="home-game-card" to={gamePath(game.id)} state={detailsEntry(location.pathname,location.search,location.state)}>
    <GameArt id={game.id} className="home-game-art"/>
    <div className="home-game-copy"><strong>{game.title}</strong><span>{game.category}</span></div>
  </Link>
}
function ActiveRoomCard({room}:{room:Room}){
  const visibleParticipants=room.participants.slice(0,3)
  return <Link to={`/room/${room.id}`} className="home-room-card list-row single-row">
    <div className="home-participants" aria-hidden="true">
      {visibleParticipants.map(p=><span key={p.id} className="home-participant">{p.name.trim().slice(0,1).toLocaleUpperCase('uz')||'?'}</span>)}
    </div>
    <div className="row-main"><strong>{gameById(room.gameId)?.title}</strong><span>{room.participants.length}/{room.playerLimit} o‘yinchi · {room.status==='started'?'Jarayonda':'Kutilmoqda'}</span><span className="home-local-label">Lokal xona</span></div>
    <span className="home-resume">Kirish <ChevronRight size={15} aria-hidden="true"/></span>
  </Link>
}
function ResultRow({result}:{result:GameResult}){
  return <Link to={`/result/${result.id}`} className="list-row home-result-row">
    <GameArt id={result.gameId} className="thumb"/>
    <div className="row-main"><strong>{gameById(result.gameId)?.title}</strong><span>{result.demo?'Demo natija':outcomeLabel[result.outcome]}</span></div>
    {result.demo?<span className="home-result-status">{outcomeLabel[result.outcome]}</span>:null}
    <ChevronRight size={16} aria-hidden="true"/>
  </Link>
}

export function Home({openModes}:{openModes:(gameId?:GameId)=>void}){
  const rooms=useAppStore(s=>s.rooms)
  const results=useAppStore(s=>s.results)
  const view=buildHomeView(rooms,results)
  return <div className="home-screen">
    <PageHeader title="Bosh sahifa"><Link className="avatar" to="/profile" aria-label="Profil">{demoUser.name.slice(0,1)}</Link></PageHeader>
    <div className="home-start">
      <Button variant="primary" onClick={()=>openModes()}><Play size={19} fill="currentColor" aria-hidden="true"/>O‘yinni boshlash<ChevronRight className="primary-trail" size={18} aria-hidden="true"/></Button>
      <p className="home-mode-summary">Do‘stlar · Tasodifiy · Raqobat</p>
    </div>
    <div className="quick-modes home-quick-modes">
      <Link className="quick-mode" to="/games?mode=friends"><Users aria-hidden="true"/><div><strong>Do‘stlar bilan</strong><span>Xona ochish</span></div></Link>
      <Link className="quick-mode" to="/games?mode=random"><Shuffle aria-hidden="true"/><div><strong>Tasodifiy o‘yin</strong><span>Tezkor qidiruv</span></div></Link>
    </div>
    {view.activeRoom?<Section title="Davom etayotgan o‘yin"><ActiveRoomCard room={view.activeRoom}/></Section>:null}
    <Section title={view.recommendationTitle} action={<ActionLink variant="text" to="/games">Barchasi <ArrowRight size={15} aria-hidden="true"/></ActionLink>}>
      <div className="home-game-grid">{view.recommendations.map(game=><HomeGameCard key={game.id} game={game}/>)}</div>
    </Section>
    {view.recentResults.length?<Section title="Oxirgi natijalar" action={<ActionLink variant="text" to="/rank">Reyting <ArrowRight size={15} aria-hidden="true"/></ActionLink>}>
      <div className="list">{view.recentResults.map(result=><ResultRow key={result.id} result={result}/>)}</div>
    </Section>:null}
  </div>
}
