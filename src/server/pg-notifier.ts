import type {Pool,PoolClient,Notification} from 'pg'
import type {WatchTarget} from '../realtime/protocol'
const pattern=/^(rooms|sessions):([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i
/** One dedicated session per API instance. Notifications are hints, not durable events. */
export class PgNotifier{
 private client?:PoolClient
 private retry?:ReturnType<typeof setTimeout>
 private stopped=false
 private connecting=false
 constructor(private readonly pool:Pool,private readonly invalidate:(t:WatchTarget)=>void){}
 async start(){
  if(this.stopped||this.connecting||this.client)return
  this.connecting=true
  let c:PoolClient|undefined
  try{
   c=await this.pool.connect()
   if(this.stopped){c.release();return}
   this.client=c
   c.on('notification',this.onNotification)
   c.on('error',this.onError)
   c.on('end',this.onError)
   await c.query('LISTEN bizbir_state_v1')
  }catch{
   if(c&&this.client===c)this.drop()
   this.schedule()
  }finally{this.connecting=false}
 }
 private onNotification=(n:Notification)=>{
  if(n.channel!=='bizbir_state_v1')return
  const m=pattern.exec(n.payload??'')
  if(m)this.invalidate({kind:m[1]==='rooms'?'room':'session',id:m[2]})
 }
 private onError=()=>{this.drop();this.schedule()}
 private drop(){
  const c=this.client;this.client=undefined
  if(c){c.removeListener('notification',this.onNotification);c.removeListener('error',this.onError);c.removeListener('end',this.onError);c.release(true)}
 }
 private schedule(){if(!this.stopped&&!this.retry)this.retry=setTimeout(()=>{this.retry=undefined;void this.start()},1500)}
 close(){this.stopped=true;if(this.retry)clearTimeout(this.retry);this.drop()}
}
