import { create } from 'zustand'
import { dataSchema, initialData, createRoom, joinRoom, demoUser, type AppData } from '../domain/model'
import { gameById } from '../domain/games'
export const STORAGE_KEY='bizbir:prototype:v1'
function loadData():AppData {
 try { const value=localStorage.getItem(STORAGE_KEY); if(value){ const parsed=dataSchema.safeParse(JSON.parse(value)); if(parsed.success) return parsed.data } } catch { /* local storage may be unavailable */ }
 return initialData()
}
type Store=AppData & { openRoom:(gameId:string,limit:number)=>string|null; addDemoPlayer:(roomId:string)=>void; toggleReady:(roomId:string)=>void; reset:()=>void; setReducedMotion:(enabled:boolean)=>void }
function persist(data:AppData) { try{localStorage.setItem(STORAGE_KEY,JSON.stringify({rooms:data.rooms,sessions:data.sessions,results:data.results,preferences:data.preferences}))}catch{/* local-only storage failure is non-fatal */} }
export const useAppStore=create<Store>((set)=>({
 ...loadData(),
 openRoom(gameId,limit) {
  const game=gameById(gameId); if(!game || !game.modes.includes('friends')) return null
  const id=crypto.randomUUID()
  try{ const room=createRoom(id,game,limit,demoUser); set(s=>({rooms:[...s.rooms,room]})); return id }catch{return null}
 },
 addDemoPlayer(roomId){set(s=>({rooms:s.rooms.map(room=>room.id===roomId?joinRoom(room,{id:crypto.randomUUID(),name:`Demo ${room.participants.length+1}`,ready:true,connected:true}):room)}))},
 toggleReady(roomId){set(s=>({rooms:s.rooms.map(r=>r.id===roomId&&r.status==='waiting'?{...r,participants:r.participants.map(p=>p.id===demoUser.id?{...p,ready:!p.ready}:p)}:r)}))},
 reset(){set(initialData())},
 setReducedMotion(enabled){set(s=>({preferences:{...s.preferences,reducedMotion:enabled}}))}
}))
useAppStore.subscribe(state=>persist(state))
