import { IconButton, IconLink } from './controls'
import { type ReactNode, useEffect, useId, useRef } from 'react'
import { motion, useDragControls } from 'motion/react'
import { ChevronLeft, X } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import type { Game, GameId, PlayMode } from '../domain/games'
import { gameMeta, modeLabels } from '../domain/games'
import { motionTokens, useMotionPreference } from '../app/motion'
import { detailsEntry, type NavigationState } from '../app/navigation'
export function PageHeader({title,children,back,backState}:{title:string;children?:ReactNode;back?:string;backState?:NavigationState}) {
 return <header className={back?"page-head sub-page-head":"page-head"}>{back?<IconLink  to={back} state={backState} label="Orqaga"><ChevronLeft aria-hidden="true"/></IconLink>:null}<h1>{title}</h1>{children}</header>
}
export function Section({title,action,children}:{title:string;action?:ReactNode;children:ReactNode}) {return <section className="section"><div className="section-head"><h2>{title}</h2>{action}</div>{children}</section>}
export function GameArt({id,className=''}:{id:GameId;className?:string}) {return <img className={`game-art ${className}`} src={`/games/${id}.svg`} alt="" width={320} height={180} decoding="async"/>}
export function gamePath(id:GameId,mode?:PlayMode){return `/game/${id}${mode?`?mode=${mode}`:''}`}
export function GameCard({game,mode}:{game:Game;mode?:PlayMode}) {const location=useLocation();return <Link to={gamePath(game.id,mode)} state={detailsEntry(location.pathname,location.search,location.state)} className="game-card"><GameArt id={game.id}/><div className="game-card-copy"><strong>{game.title}</strong><span>{gameMeta(game)}</span></div></Link>}
export function GameRow({game,mode}:{game:Game;mode?:PlayMode}) {const location=useLocation();return <Link to={gamePath(game.id,mode)} state={detailsEntry(location.pathname,location.search,location.state)} className="list-row"><GameArt id={game.id} className="thumb"/><div className="row-main"><strong>{game.title}</strong><span>{gameMeta(game)}</span></div><span aria-hidden="true">›</span></Link>}
export function EmptyState({title,children}:{title:string;children?:ReactNode}) {return <div className="empty-state"><strong>{title}</strong>{children}</div>}
export function Sheet({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}) {
 const ref=useRef<HTMLDialogElement>(null);const titleId=useId();const controls=useDragControls();const reduced=useMotionPreference()
 useEffect(()=>{const el=ref.current;if(el&&!el.open)el.showModal();return()=>{if(el?.open)el.close()}},[])
 return <dialog ref={ref} className="sheet-dialog" data-motion={reduced?'reduced':'enabled'} aria-labelledby={titleId} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
  <motion.div className="sheet-panel" drag="y" dragControls={controls} dragListener={false} dragConstraints={{top:0,bottom:0}} dragElastic={{top:0,bottom:0.8}} dragMomentum={false} onDragEnd={(_,info)=>{if(info.offset.y>motionTokens.dismissDistance||info.velocity.y>motionTokens.dismissVelocity)onClose()}} initial={reduced?false:{y:motionTokens.sheetOffset,opacity:0}} animate={{y:0,opacity:1}} transition={{duration:reduced?0:motionTokens.sheet,ease:motionTokens.ease}}><div className="sheet-grab-area" aria-hidden="true" onPointerDown={e=>controls.start(e)}><div className="grabber"/></div><div className="sheet-head"><h2 id={titleId}>{title}</h2><IconButton type="button"  label="Yopish" onClick={onClose}><X aria-hidden="true"/></IconButton></div>{children}</motion.div>
 </dialog>
}
export function ModeLabel({mode}:{mode:PlayMode}){return <p className="context-label">{modeLabels[mode]}</p>}
