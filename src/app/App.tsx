import { Button } from '../components/controls'
import { useLayoutEffect, useRef, useState } from 'react'
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { Gamepad2, Home as HomeIcon, Play, Shuffle, Trophy, UserRound, Users, ChevronRight } from 'lucide-react'
import { LayoutGroup, motion, MotionConfig } from 'motion/react'
import { Catalog,GameDetails,Home } from '../features/discovery/screens'
import { Lobby,MatchPreview,RoomSettings } from '../features/rooms/screens'
import { Leaderboard,Profile,ResultDetail } from '../features/profile/screens'
import { Sheet } from '../components/ui'
import { gameById,modeLabels,modes,type PlayMode,type GameId } from '../domain/games'
import { motionTokens, useMotionPreference } from './motion'
import { primaryTabs, isRootPath, readNavigationState, routePresentation } from './navigation'
const descriptions:Record<PlayMode,string>={friends:'Xona yarating va do‘stlaringizni taklif qiling.',random:'Yangi o‘yinchilarni toping va birga o‘ynang.',competitive:'Reyting uchun boshqa o‘yinchilar bilan bellashing.'}
const modeIcon={friends:Users,random:Shuffle,competitive:Trophy}
const tabs=[{to:primaryTabs[0].path,label:primaryTabs[0].label,Icon:HomeIcon},{to:primaryTabs[1].path,label:primaryTabs[1].label,Icon:Gamepad2},{to:primaryTabs[3].path,label:primaryTabs[3].label,Icon:Trophy},{to:primaryTabs[4].path,label:primaryTabs[4].label,Icon:UserRound}]
export default function App(){
 const [picker,setPicker]=useState<{gameId?:GameId}|null>(null), navigate=useNavigate(),reduced=useMotionPreference()
 const location=useLocation()
 const presentation=routePresentation(location.pathname,location.search)
 const showTabs=presentation.kind==='root'
 const mainRef=useRef<HTMLElement>(null)
 const previousKey=useRef(presentation.screenKey)
 const detailPage=location.pathname.startsWith('/game/')
 useLayoutEffect(()=>{if(previousKey.current!==presentation.screenKey){window.scrollTo(0,0);mainRef.current?.focus({preventScroll:true});previousKey.current=presentation.screenKey}},[presentation.screenKey])
 const target=picker?.gameId?gameById(picker.gameId):undefined
 const available=target?modes.filter(m=>target.modes.includes(m)):modes
 const openModes=(gameId?:GameId)=>setPicker({gameId})
 function selectMode(mode:PlayMode){if(target){navigate(`/game/${target.id}?mode=${mode}`,{replace:true,state:readNavigationState(location.state)})}else{navigate(`/games?mode=${mode}`,{state:{catalogFrom:isRootPath(location.pathname)?location.pathname+(location.pathname==='/games'?location.search:''):'/'}})}setPicker(null)}
 return <MotionConfig reducedMotion={reduced?'always':'user'}><div data-motion={reduced?'reduced':'enabled'} className={`app-shell ${showTabs?'has-tabs':'task-shell'} ${detailPage?'detail-shell':''}`}><a className="skip-link" href="#main-content">Asosiy kontentga o‘tish</a><main ref={mainRef} id="main-content" className="app-content" tabIndex={-1}><motion.div key={presentation.screenKey} data-route-surface="" data-route-key={presentation.screenKey} initial={reduced?false:{opacity:0.84}} animate={{opacity:1}} transition={{duration:reduced?0:motionTokens.route,ease:motionTokens.ease}}><Routes>
 <Route path="/" element={<Home openModes={openModes}/>}/><Route path="/games" element={<Catalog/>}/><Route path="/game/:id" element={<GameDetails openModes={openModes}/>}/><Route path="/room/new/:id" element={<RoomSettings/>}/><Route path="/room/:id" element={<Lobby/>}/><Route path="/match/:id" element={<MatchPreview/>}/><Route path="/rank" element={<Leaderboard/>}/><Route path="/profile" element={<Profile/>}/><Route path="/result/:id" element={<ResultDetail/>}/><Route path="*" element={<Navigate to="/" replace/>}/>
 </Routes></motion.div></main>{showTabs?<LayoutGroup id="root-nav"><nav className="tab-bar" aria-label="Asosiy navigatsiya">{tabs.slice(0,2).map(({to,label,Icon})=><NavLink end={to==='/'} className={({isActive})=>`tab ${isActive?'active':''}`} to={to} key={to}>{({isActive})=><>{isActive?<motion.span aria-hidden="true" className="tab-indicator" layoutId="primary-tab-selection" initial={false} transition={{duration:reduced?0:motionTokens.tab,ease:motionTokens.ease}}/>:null}<Icon aria-hidden="true"/><span>{label}</span></>}</NavLink>)}<button type="button" className="tab" aria-haspopup="dialog" aria-expanded={Boolean(picker)} onClick={()=>openModes()}><Play aria-hidden="true"/><span>{primaryTabs[2].label}</span></button>{tabs.slice(2).map(({to,label,Icon})=><NavLink className={({isActive})=>`tab ${isActive?'active':''}`} to={to} key={to}>{({isActive})=><>{isActive?<motion.span aria-hidden="true" className="tab-indicator" layoutId="primary-tab-selection" initial={false} transition={{duration:reduced?0:motionTokens.tab,ease:motionTokens.ease}}/>:null}<Icon aria-hidden="true"/><span>{label}</span></>}</NavLink>)}</nav></LayoutGroup>:null}</div>
 {picker?<Sheet title="O‘yin rejimini tanlang" onClose={()=>setPicker(null)}>{available.map(mode=>{const Icon=modeIcon[mode];return <button type="button" key={mode} className="mode-option" onClick={()=>selectMode(mode)}><span className="mode-icon"><Icon aria-hidden="true"/></span><span className="row-main"><strong>{modeLabels[mode]}</strong><span>{descriptions[mode]}</span></span><ChevronRight aria-hidden="true"/></button>})}<Button type="button" variant="secondary" onClick={()=>setPicker(null)}>Bekor qilish</Button></Sheet>:null}
 </MotionConfig>
}
