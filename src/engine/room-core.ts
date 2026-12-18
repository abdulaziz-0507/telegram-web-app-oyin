export interface RoomMember { readonly id: string; readonly ready: boolean }
export interface RoomPolicy { readonly min: number; readonly max: number; readonly ttlMs: number }
export interface CoreRoom {
 readonly id: string; readonly gameId: string; readonly hostId: string; readonly capacity: number
 readonly policy: RoomPolicy; readonly status: 'waiting' | 'started' | 'cancelled' | 'expired'
 readonly expiresAt: number; readonly members: readonly RoomMember[]; readonly version: number
}
export type RoomError = 'INVALID_CAPACITY' | 'ROOM_FULL' | 'INVITE_INVALID' | 'SESSION_STARTED' | 'NOT_MEMBER' | 'NOT_HOST' | 'NOT_READY' 
export type RoomResult = {ok:true;room:CoreRoom} | {ok:false;room:CoreRoom;code:RoomError}
export function createCoreRoom(id:string,gameId:string,hostId:string,capacity:number,now:number,policy:RoomPolicy):CoreRoom {
 if (!id || !gameId || !hostId || !Number.isSafeInteger(now) || now<0 || !Number.isSafeInteger(policy.min) || !Number.isSafeInteger(policy.max) || policy.min<2 || policy.max<policy.min || !Number.isSafeInteger(policy.ttlMs) || policy.ttlMs<=0 || !Number.isSafeInteger(now+policy.ttlMs) || !Number.isSafeInteger(capacity) || capacity<policy.min || capacity>policy.max) throw new RangeError('Invalid room input')
 return {id,gameId,hostId,capacity,policy:{...policy},status:'waiting',expiresAt:now+policy.ttlMs,members:[{id:hostId,ready:true}],version:0}
}
export function reconcileRoom(room:CoreRoom,now:number):CoreRoom {
 return room.status==='waiting' && now>=room.expiresAt ? {...room,status:'expired',version:room.version+1} : room
}
function fail(room:CoreRoom,code:RoomError):RoomResult { return {ok:false,room,code} }
function waitingFailure(room:CoreRoom):RoomResult|undefined {
 if(room.status==='started') return fail(room,'SESSION_STARTED')
 if(room.status!=='waiting') return fail(room,'INVITE_INVALID')
}
/** Actor identity and invite token validity must be checked by the server adapter. */
export function joinCoreRoom(input:CoreRoom,actorId:string,now:number):RoomResult {
 const room=reconcileRoom(input,now), error=waitingFailure(room)
 if(error) return error
 if(!actorId) return fail(room,'NOT_MEMBER')
 if(room.members.some(m=>m.id===actorId)) return {ok:true,room}
 if(room.members.length>=room.capacity) return fail(room,'ROOM_FULL')
 return {ok:true,room:{...room,members:[...room.members,{id:actorId,ready:false}],version:room.version+1}}
}
export function setCoreReady(input:CoreRoom,actorId:string,ready:boolean,now:number):RoomResult {
 const room=reconcileRoom(input,now), error=waitingFailure(room)
 if(error) return error
 const member=room.members.find(m=>m.id===actorId)
 if(!member) return fail(room,'NOT_MEMBER')
 if(member.ready===ready) return {ok:true,room}
 return {ok:true,room:{...room,members:room.members.map(m=>m.id===actorId?{...m,ready}:m),version:room.version+1}}
}
export function startCoreRoom(input:CoreRoom,actorId:string,now:number):RoomResult {
 const room=reconcileRoom(input,now), error=waitingFailure(room)
 if(error) return error
 if(room.hostId!==actorId) return fail(room,'NOT_HOST')
 if(room.members.length<room.policy.min || room.members.some(m=>!m.ready)) return fail(room,'NOT_READY')
 return {ok:true,room:{...room,status:'started',version:room.version+1}}
}
export function cancelCoreRoom(input:CoreRoom,actorId:string,now:number):RoomResult {
 const room=reconcileRoom(input,now), error=waitingFailure(room)
 if(error) return error
 if(room.hostId!==actorId) return fail(room,'NOT_HOST')
 return {ok:true,room:{...room,status:'cancelled',version:room.version+1}}
}
