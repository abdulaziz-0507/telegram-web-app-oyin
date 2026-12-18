import { Button, IconButton, ToggleChip, ActionLink, Field } from '../../components/controls'
import { useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, Play, Shuffle, Users, ChevronRight, Search, SlidersHorizontal, Clock3, Brain } from 'lucide-react'
import { GameArt, GameCard, GameRow, EmptyState, PageHeader, Section, Sheet, ModeLabel } from '../../components/ui'
import { eligibleGames, gameById, gameMeta, parseMode, recommendGames, type GameId } from '../../domain/games'
import { useAppStore } from '../../data/store'
import { catalogBack, detailBack, readNavigationState } from '../../app/navigation'
export type OpenModes=(gameId?:GameId)=>void
const categories=['Barchasi','Jamoaviy','So‘z o‘yinlari','Mantiqiy','Strategik']
export function Home({openModes}:{openModes:OpenModes}) {
 const rooms=useAppStore(s=>s.rooms), results=useAppStore(s=>s.results)
 const active=rooms.find(r=>r.status==='waiting'||r.status==='started')
 const rec=recommendGames({},results.map(r=>r.gameId))
 return <><PageHeader title="Bosh sahifa"><Link className="avatar" to="/profile" aria-label="Profil">D</Link></PageHeader>
 <Button type="button" variant="primary" onClick={()=>openModes()}><Play size={19} fill="currentColor" aria-hidden="true"/>O‘yinni boshlash<ChevronRight className="primary-trail" size={18} aria-hidden="true"/></Button>
 <div className="quick-modes"><Link className="quick-mode" to="/games?mode=friends"><Users aria-hidden="true"/><div><strong>Do‘stlar bilan</strong><span>Xona ochish</span></div></Link><Link className="quick-mode" to="/games?mode=random"><Shuffle aria-hidden="true"/><div><strong>Tasodifiy o‘yin</strong><span>Tezkor qidiruv</span></div></Link></div>
 {active?<Section title="Davom etayotgan o‘yin"><Link to={`/room/${active.id}`} className="list-row single-row"><GameArt id={active.gameId} className="thumb"/><div className="row-main"><strong>{gameById(active.gameId)?.title}</strong><span>{active.participants.length}/{active.playerLimit} o‘yinchi · {active.status==='waiting'?'Kutilmoqda':'Jarayonda'}</span></div><span className="row-action">Kirish</span></Link></Section>:null}
 <Section title={results.length?'Tavsiya etilgan o‘yinlar':'Boshlash uchun o‘yinlar'} action={<ActionLink variant="text" to="/games">Barchasi <ArrowRight size={15} aria-hidden="true"/></ActionLink>}><div className="game-grid">{rec.map(g=><GameCard key={g.id} game={g}/>)}</div></Section>
 {results.length?<Section title="Oxirgi natijalar" action={<ActionLink variant="text" to="/rank">Reyting <ArrowRight size={15} aria-hidden="true"/></ActionLink>}><div className="list">{results.slice(0,2).map(r=><Link key={r.id} className="list-row" to={`/result/${r.id}`}><GameArt id={r.gameId} className="thumb"/><div className="row-main"><strong>{gameById(r.gameId)?.title}</strong><span>{r.demo?'Demo natija':'Yakunlandi'}</span></div><ChevronRight aria-hidden="true"/></Link>)}</div></Section>:null}
 </>
}
export function Catalog() {
 const location=useLocation()
 const [params,setParams]=useSearchParams(), mode=parseMode(params.get('mode')),q=params.get('q')??'', category=params.get('category')??'Barchasi',groupSize=Number(params.get('players'))||undefined,maxMinutes=Number(params.get('duration'))||undefined
 const [filters,setFilters]=useState(false), results=useAppStore(s=>s.results)
 const ctx={mode,groupSize,maxMinutes}
 const candidates=eligibleGames(ctx).filter(g=>(category==='Barchasi'||g.category===category)&&(!q||`${g.title} ${g.description}`.toLocaleLowerCase('uz').includes(q.trim().toLocaleLowerCase('uz'))))
 const rec=recommendGames(ctx,results.map(r=>r.gameId),2)
 function update(key:string,value:string){const next=new URLSearchParams(params);if(value)next.set(key,value);else next.delete(key);setParams(next,{replace:true,state:readNavigationState(location.state)})}
 return <><PageHeader title={mode?'O‘yin tanlang':'O‘yinlar'} back={mode?catalogBack(location.state):undefined}><IconButton type="button"  label="Filtrlar" onClick={()=>setFilters(true)}><SlidersHorizontal aria-hidden="true"/></IconButton></PageHeader>{mode?<ModeLabel mode={mode}/>:null}
 <div className="search-wrap"><Search size={20} aria-hidden="true"/><input aria-label="O‘yinlarni qidirish" name="search" autoComplete="off" type="search" placeholder="O‘yinlarni qidirish…" value={q} onChange={e=>update('q',e.target.value)}/></div>
 <div className="chips" aria-label="Kategoriyalar">{categories.map(c=><ToggleChip type="button" key={c}  pressed={category===c} onClick={()=>update('category',c==='Barchasi'?'':c)}>{c}</ToggleChip>)}</div>
 {!q&&category==='Barchasi'&&rec.length?<Section title={results.length?'Siz uchun':'Boshlash uchun'}><div className="game-grid">{rec.map(g=><GameCard key={g.id} game={g} mode={mode}/>)}</div></Section>:null}
 <Section title="Barcha o‘yinlar"><p className="catalog-note">Parametrlar dastlabki.</p>{candidates.length?<div className="list">{candidates.map(g=><GameRow key={g.id} game={g} mode={mode}/>)}</div>:<EmptyState title="Mos o‘yin topilmadi"><Button type="button" variant="secondary" onClick={()=>{const next=new URLSearchParams();if(mode)next.set('mode',mode);setParams(next,{replace:true,state:readNavigationState(location.state)})}}>Filtrlarni tozalash</Button></EmptyState>}</Section>
 {filters?<Sheet title="Filtrlar" onClose={()=>setFilters(false)}><Field label="O‘yinchilar soni"><select value={groupSize??''} name="players" onChange={e=>update('players',e.target.value)}><option value="">Barchasi</option>{Array.from({length:11},(_,i)=>i+2).map(n=><option key={n} value={n}>{n} o‘yinchi</option>)}</select></Field><Field label="Maksimal davomiylik"><select value={maxMinutes??''} name="duration" onChange={e=>update('duration',e.target.value)}><option value="">Cheklovsiz</option>{[10,15,30].map(n=><option key={n} value={n}>{n} daqiqa</option>)}</select></Field><Button type="button" variant="primary" onClick={()=>setFilters(false)}>Natijalarni ko‘rish</Button></Sheet>:null}</>
}
export function GameDetails({openModes}:{openModes:OpenModes}) {
 const location=useLocation(), navigation=readNavigationState(location.state)
 const {id}=useParams(), [params]=useSearchParams(), mode=parseMode(params.get('mode')),game=gameById(id);const [rules,setRules]=useState(false)
 if(!game)return <><PageHeader title="O‘yin topilmadi" back="/games"/><EmptyState title="Bu o‘yin katalogda mavjud emas"><ActionLink variant="secondary" to="/games">O‘yinlar</ActionLink></EmptyState></>
 return <><PageHeader title="O‘yin haqida" back={detailBack(navigation,mode)} backState={{catalogFrom:navigation.catalogFrom}}/>{mode?<ModeLabel mode={mode}/>:null}<GameArt id={game.id} className="hero-art"/><h2 className="game-title">{game.title}</h2><p className="muted">{game.description}</p><div className="detail-meta"><span><Users size={14} aria-hidden="true"/>{game.minPlayers===game.maxPlayers?game.minPlayers:`${game.minPlayers}–${game.maxPlayers}`} o‘yinchi</span><span><Clock3 size={14} aria-hidden="true"/>{game.minMinutes}–{game.maxMinutes} daq</span><span><Brain size={14} aria-hidden="true"/>{game.category}</span></div><Section title="Qanday o‘ynaladi?"><ol className="rules">{game.rules.map(r=><li key={r}>{r}</li>)}</ol></Section><p className="small-note">Qoidalar va parametrlar dastlabki loyiha uchun.</p><div className="action-stack detail-actions">{mode&&game.modes.includes(mode)?<ActionLink variant="primary" to={mode==='friends'?`/room/new/${game.id}`:`/match/${game.id}?mode=${mode}`} state={navigation}><Play fill="currentColor" size={18} aria-hidden="true"/>O‘yinni boshlash</ActionLink>:<Button type="button" variant="primary" onClick={()=>openModes(game.id)}><Play fill="currentColor" size={18} aria-hidden="true"/>O‘yinni boshlash</Button>}<Button type="button" variant="secondary" onClick={()=>setRules(true)}>Batafsil qoidalar</Button></div>{rules?<Sheet title="Batafsil qoidalar" onClose={()=>setRules(false)}><ol className="rules">{game.rules.map(r=><li key={r}>{r}</li>)}</ol><p className="muted">Yakuniy qoidalar o‘yin sinovidan so‘ng tasdiqlanadi.</p><Button variant="primary" type="button" onClick={()=>setRules(false)}>Tushunarli</Button></Sheet>:null}</>
}
