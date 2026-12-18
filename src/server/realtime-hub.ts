import type {WireEnvelope,WatchTarget} from '../realtime/protocol'
import {keyOf} from '../realtime/protocol'
type Read=(target:WatchTarget,actors:readonly string[])=>Promise<{views:Map<string,WireEnvelope>;serverNow:number;nextAt:number|null}>
type Subscriber={actor:string;send:(view:WireEnvelope)=>boolean;close:()=>void;version:number}
type Group={target:WatchTarget;subs:Set<Subscriber>;timer?:ReturnType<typeof setTimeout>;running:boolean;dirty:boolean}
export class RealtimeHub {
 private groups=new Map<string,Group>()
 private perActor=new Map<string,number>()
 private size=0
 private stopped=false
 constructor(private readonly read:Read,private readonly fallbackMs=5000,private readonly max=200,private readonly actorMax=3){}
 canSubscribe(actor:string){return !this.stopped&&this.size<this.max&&(this.perActor.get(actor)??0)<this.actorMax}
 subscribe(target:WatchTarget,actor:string,initial:WireEnvelope,send:Subscriber['send'],close:Subscriber['close']):()=>void{
  if(!this.canSubscribe(actor))throw new Error('Stream capacity')
  const key=keyOf(target)
  let g=this.groups.get(key)
  if(!g){g={target,subs:new Set(),running:false,dirty:false};this.groups.set(key,g)}
  const sub={actor,send,close,version:initial.snapshot.version}
  g.subs.add(sub);this.size++;this.perActor.set(actor,(this.perActor.get(actor)??0)+1)
  this.refresh(g)
  return ()=>this.remove(g!,sub)
 }
 private remove(g:Group,s:Subscriber){
  if(!g.subs.delete(s))return
  this.size--
  const count=(this.perActor.get(s.actor)??1)-1
  if(count===0)this.perActor.delete(s.actor);else this.perActor.set(s.actor,count)
  if(g.subs.size===0){if(g.timer)clearTimeout(g.timer);if(this.groups.get(keyOf(g.target))===g)this.groups.delete(keyOf(g.target))}
 }
 invalidate(target:WatchTarget){const g=this.groups.get(keyOf(target));if(g)this.refresh(g)}
 private refresh(g:Group){
  if(this.stopped||!g.subs.size)return
  if(g.timer){clearTimeout(g.timer);g.timer=undefined}
  if(g.running){g.dirty=true;return}
  g.running=true;void this.readGroup(g)
 }
 private async readGroup(g:Group){
  let delay=this.fallbackMs
  try{
   const batch=[...g.subs],actors=[...new Set(batch.map(s=>s.actor))]
   const result=await this.read(g.target,actors)
   if(result.nextAt!==null)delay=Math.max(25,Math.min(delay,result.nextAt-result.serverNow))
   for(const s of batch){
    if(!g.subs.has(s))continue
    const view=result.views.get(s.actor)
    if(!view){this.remove(g,s);s.close();continue}
    // Same-version frames are useful clock/heartbeat samples; stale frames never reach the client.
    if(view.snapshot.version<s.version)continue
    s.version=view.snapshot.version
    if(!s.send(view)){this.remove(g,s);s.close()}
   }
  }catch{
   for(const s of [...g.subs]){this.remove(g,s);s.close()}
  }finally{
   g.running=false
   if(!this.stopped&&g.subs.size){
    if(g.dirty){g.dirty=false;this.refresh(g)}
    else g.timer=setTimeout(()=>this.refresh(g),delay)
   }
  }
 }
 close(){
  this.stopped=true
  for(const g of [...this.groups.values()])for(const s of [...g.subs]){this.remove(g,s);s.close()}
 }
}
