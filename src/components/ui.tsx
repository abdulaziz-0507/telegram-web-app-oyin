import { type ReactNode, useEffect, useId, useRef } from 'react'
import { motion, useDragControls, useReducedMotion } from 'motion/react'
import { ChevronLeft, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import type { Game, GameId, PlayMode } from '../domain/games'
import { gameMeta, modeLabels } from '../domain/games'
import { useAppStore } from '../data/store'
import { detailsEntry, type NavigationState } from '../app/navigation'
export function PageHeader({title,children,back,backState}:{title:string;children?:ReactNode;back?:string;backState?:NavigationState}) {
 return <header className={back?"page-head sub-page-head":"page-head"}>{back?<Link className="icon-btn" to={back} state={backState} aria-label="Orqaga"><ChevronLeft aria-hidden="true"/></Link>:null}<h1>{title}</h1>{children}</header>
}
export function Section({title,action,children}:{title:string;action?:ReactNode;children:ReactNode}) {return <section className="section"><div className="section-head"><h2>{title}</h2>{action}</div>{children}</section>}
export function GameArt({id,className=''}:{id:GameId;className?:string}) {return <img className={`game-art ${className}`} src={`/games/${id}.svg`} alt="" width={320} height={180} decoding="async"/>}
export function gamePath(id:GameId,mode?:PlayMode){return `/game/${id}${mode?`?mode=${mode}`:''}`}
export function GameCard({game,mode}:{game:Game;mode?:PlayMode}) {const location=useLocation();return <Link to={gamePath(game.id,mode)} state={detailsEntry(location.pathname,location.search,location.state)} className="game-card"><GameArt id={game.id}/><div className="game-card-copy"><strong>{game.title}</strong><span>{gameMeta(game)}</span></div></Link>}
export function GameRow({game,mode}:{game:Game;mode?:PlayMode}) {const location=useLocation();return <Link to={gamePath(game.id,mode)} state={detailsEntry(location.pathname,location.search,location.state)} className="list-row"><GameArt id={game.id} className="thumb"/><div className="row-main"><strong>{game.title}</strong><span>{gameMeta(game)}</span></div><span aria-hidden="true">›</span></Link>}
export function EmptyState({title,children}:{title:string;children?:ReactNode}) {return <div className="empty-state"><strong>{title}</strong>{children}</div>}
export function Sheet({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}) {
 const ref=useRef<HTMLDialogElement>(null);const titleId=useId();const controls=useDragControls();const systemReduced=useReducedMotion();const appReduced=useAppStore(s=>s.preferences.reducedMotion);const reduced=systemReduced||appReduced
 useEffect(()=>{const el=ref.current;if(el&&!el.open)el.showModal();return()=>{if(el?.open)el.close()}},[])
 return <dialog ref={ref} className="sheet-dialog" aria-labelledby={titleId} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
  <motion.div className="sheet-panel" drag="y" dragControls={controls} dragListener={false} dragConstraints={{top:0,bottom:0}} dragElastic={{top:0,bottom:0.8}} dragMomentum={false} onDragEnd={(_,info)=>{if(info.offset.y>72||info.velocity.y>650)onClose()}} initial={reduced?false:{y:26,opacity:0}} animate={{y:0,opacity:1}} transition={{duration:reduced?0:0.22,ease:[0.2,0.9,0.3,1]}}><div className="sheet-grab-area" aria-hidden="true" onPointerDown={e=>controls.start(e)}><div className="grabber"/></div><div className="sheet-head"><h2 id={titleId}>{title}</h2><button type="button" className="icon-btn" aria-label="Yopish" onClick={onClose}><X aria-hidden="true"/></button></div>{children}</motion.div>
 </dialog>
}
export function ModeLabel({mode}:{mode:PlayMode}){return <p className="context-label">{modeLabels[mode]}</p>}
