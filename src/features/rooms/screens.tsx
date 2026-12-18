import { Button, ActionLink, Field } from '../../components/controls'
import { useState } from 'react'
import { Link,useLocation,useNavigate,useParams,useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { PageHeader, EmptyState, Section, GameArt } from '../../components/ui'
import { gameById,modeLabels,parseMode } from '../../domain/games'
import { useAppStore } from '../../data/store'
import { readNavigationState } from '../../app/navigation'
import { canStartRoom,demoUser } from '../../domain/model'
export function RoomSettings(){
 const location=useLocation(),navigation=readNavigationState(location.state)
 const {id}=useParams(),game=gameById(id),[limit,setLimit]=useState(game?.minPlayers??2),open=useAppStore(s=>s.openRoom),navigate=useNavigate(),[error,setError]=useState('')
 if(!game)return <PageHeader title="O‘yin topilmadi" back="/games"/>
 return <><PageHeader title="Xona sozlamalari" back={`/game/${game.id}?mode=friends`} backState={navigation}/><div className="single-row list-row"><GameArt id={game.id} className="thumb"/><div className="row-main"><strong>{game.title}</strong><span>Do‘stlar bilan</span></div></div><form className="section" onSubmit={e=>{e.preventDefault();const roomId=open(game.id,limit);if(roomId)navigate(`/room/${roomId}`);else setError('Xona yaratilmadi. Limitni tekshiring.')}}><Field label="O‘yinchilar limiti"><select name="limit" value={limit} onChange={e=>setLimit(Number(e.target.value))}>{Array.from({length:game.maxPlayers-game.minPlayers+1},(_,i)=>i+game.minPlayers).map(n=><option key={n} value={n}>{n} o‘yinchi</option>)}</select></Field>{error?<p role="alert">{error}</p>:null}<div className="room-actions"><Button variant="primary" type="submit">Xona yaratish</Button></div></form></>
}
export function Lobby(){
 const {id}=useParams(),room=useAppStore(s=>s.rooms.find(r=>r.id===id)),add=useAppStore(s=>s.addDemoPlayer),toggle=useAppStore(s=>s.toggleReady)
 if(!room)return <><PageHeader title="Xona topilmadi" back="/"/><EmptyState title="Xona mavjud emas"><ActionLink variant="secondary" to="/games?mode=friends">Yangi xona tanlash</ActionLink></EmptyState></>
 const game=gameById(room.gameId),ready=canStartRoom(room,demoUser.id),full=room.participants.length>=room.playerLimit
 return <><PageHeader title="O‘yin xonasi" back="/"/><div className="list-row single-row"><GameArt id={room.gameId} className="thumb"/><div className="row-main"><strong>{game?.title}</strong><span>{room.participants.length}/{room.playerLimit} o‘yinchi · Lokal demo</span></div></div><Section title="Ishtirokchilar" action={<Button type="button" variant="text" disabled={full} onClick={()=>add(room.id)}><Plus size={16} aria-hidden="true"/>Demo qo‘shish</Button>}><div className="list">{room.participants.map(p=><div className="list-row" key={p.id}><div className="avatar" aria-hidden="true">{p.name[0]}</div><div className="row-main"><strong>{p.name}{p.id===room.hostId?' · Xona egasi':''}</strong><span>{!p.connected?'Uzilgan':p.ready?'Tayyor':'Kutilmoqda'}</span></div>{p.id===demoUser.id?<Button variant="compact" type="button" aria-pressed={p.ready} onClick={()=>toggle(room.id)}>{p.ready?'Tayyor':'Tayyorman'}</Button>:null}</div>)}</div></Section><div className="empty-state"><strong>{ready?'Xona o‘yinga tayyor':full?'Ishtirokchilar tayyorligini kuting':'O‘yinchilarni kuting'}</strong><p>Gameplay va Telegram taklif havolasi keyingi integratsiya bosqichida ulanadi. Bu lokal xona.</p></div></>
}
export function MatchPreview(){
 const location=useLocation(),navigation=readNavigationState(location.state)
 const {id}=useParams(),[params]=useSearchParams(),mode=parseMode(params.get('mode')),game=gameById(id)
 return <><PageHeader title={mode?modeLabels[mode]:'O‘yin'} back={game?`/game/${game.id}${mode?`?mode=${mode}`:''}`:'/games'} backState={navigation}/><EmptyState title={game?.title??'O‘yin topilmadi'}><p>Matchmaking simulyatsiyasi keyingi change request’da ko‘chiriladi.</p><ActionLink variant="secondary" to={mode?`/games?mode=${mode}`:'/games'} state={{catalogFrom:navigation.catalogFrom}}>O‘yin tanlash</ActionLink></EmptyState></>
}
