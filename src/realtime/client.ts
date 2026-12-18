import {envelopeSchema,sameTarget,type WatchTarget,type WireEnvelope} from './protocol'
export type ConnectionStatus='connecting'|'live'|'reconnecting'|'unauthorized'|'unavailable'|'stopped'
const maxFrame=65536
/** Incremental parser for the server's SSE subset; supports split UTF-8 and CRLF frames. */
export class SnapshotParser{
 private buffer=''
 private decoder=new TextDecoder()
 push(bytes:Uint8Array):WireEnvelope[]{
  this.buffer+=this.decoder.decode(bytes,{stream:true})
  const result:WireEnvelope[]=[]
  while(true){
   const split=/\r?\n\r?\n/.exec(this.buffer)
   if(!split)break
   if(split.index>maxFrame)throw new Error('Frame too large')
   const frame=this.buffer.slice(0,split.index)
   this.buffer=this.buffer.slice(split.index+split[0].length)
   const lines=frame.split(/\r?\n/),event=lines.find(l=>l.startsWith('event:'))?.slice(6).trim()
   if(event!=='snapshot')continue
   const data=lines.filter(l=>l.startsWith('data:')).map(l=>l.slice(5).replace(/^ /,'')).join('\n')
   result.push(envelopeSchema.parse(JSON.parse(data)))
  }
  if(this.buffer.length>maxFrame)throw new Error('Frame too large')
  return result
 }
}
/** Full snapshots supersede missed updates; monotonic versions prevent stale rollback. */
export class SnapshotTracker{
 private value?:WireEnvelope
 private anchor=0
 constructor(private readonly target:WatchTarget,private readonly monotonic:()=>number=()=>performance.now()){}
 accept(next:WireEnvelope):WireEnvelope|null{
  if(!sameTarget(next,this.target))return null
  const resource=next.kind==='room'?next.snapshot.id:next.snapshot.sessionId
  if(resource!==next.id)return null
  if(this.value&&next.snapshot.version<this.value.snapshot.version)return null
  if(this.value&&next.snapshot.version===this.value.snapshot.version){
   if(next.serverNow<=this.value.serverNow)return null
   this.value={...this.value,serverNow:next.serverNow}
  }else this.value={...next,serverNow:Math.max(next.serverNow,this.value?.serverNow??0)}
  this.anchor=this.monotonic()
  return this.value
 }
 latest(){return this.value}
 remainingMs():number|null{
  const v=this.value
  if(!v||v.kind!=='session'||v.snapshot.status!=='active')return null
  return Math.max(0,v.snapshot.deadlineAt-v.serverNow-Math.max(0,this.monotonic()-this.anchor))
 }
}
export function retryDelay(attempt:number,random:()=>number=Math.random){
 return Math.round(Math.min(10000,500*2**Math.min(Math.max(0,attempt),5))*(0.75+0.25*random()))
}
function pause(ms:number,signal:AbortSignal):Promise<void>{
 return new Promise(resolve=>{
  if(signal.aborted){resolve();return}
  const done=()=>{clearTimeout(timer);signal.removeEventListener('abort',done);resolve()}
  const timer=setTimeout(done,ms);signal.addEventListener('abort',done,{once:true})
 })
}
export interface StreamOptions{
 target:WatchTarget
 initData:()=>string
 onSnapshot:(view:WireEnvelope)=>void
 onStatus:(status:ConnectionStatus)=>void
 baseUrl?:string
 fetcher?:typeof fetch
 random?:()=>number
 idleMs?:number
}
export function subscribeRealtime(o:StreamOptions){
 const stopSignal=new AbortController(),tracker=new SnapshotTracker(o.target)
 let current:AbortController|undefined
 const endpoint=(o.baseUrl??'')+'/v1/'+(o.target.kind==='room'?'rooms':'sessions')+'/'+encodeURIComponent(o.target.id)+'/events'
 async function run(){
  let attempt=0
  while(!stopSignal.signal.aborted){
   o.onStatus(attempt===0?'connecting':'reconnecting')
   const controller=new AbortController();current=controller
   let idle:ReturnType<typeof setTimeout>|undefined
   const arm=()=>{if(idle)clearTimeout(idle);idle=setTimeout(()=>controller.abort(),o.idleMs??15000)}
   try{
    arm()
    const raw=o.initData()
    if(!raw){o.onStatus('unauthorized');return}
    const response=await (o.fetcher??fetch)(endpoint,{headers:{Authorization:'tma '+raw,Accept:'text/event-stream'},signal:controller.signal,cache:'no-store',redirect:'error'})
    if(response.status===401||response.status===403){o.onStatus('unauthorized');return}
    if(response.status===404){o.onStatus('unavailable');return}
    if(!response.ok||!response.body||!response.headers.get('content-type')?.startsWith('text/event-stream'))throw new Error('Stream unavailable')
    const reader=response.body.getReader(),parser=new SnapshotParser()
    try{
     while(!stopSignal.signal.aborted){
      const {value,done}=await reader.read()
      if(done||stopSignal.signal.aborted)break
      arm()
      for(const next of parser.push(value)){
       if(!sameTarget(next,o.target))throw new Error('Wrong resource')
       const accepted=tracker.accept(next)
       if(accepted){attempt=0;o.onStatus('live');o.onSnapshot(accepted)}
      }
     }
    }finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
   }catch{ /* reconnect from authoritative full snapshot */ }
   finally{if(idle)clearTimeout(idle);controller.abort();if(current===controller)current=undefined}
   if(stopSignal.signal.aborted)break
   o.onStatus('reconnecting')
   await pause(retryDelay(attempt++,o.random),stopSignal.signal)
  }
 }
 const done=run()
 return {tracker,done,stop(){if(!stopSignal.signal.aborted){stopSignal.abort();current?.abort();o.onStatus('stopped')}}}
}
