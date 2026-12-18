import { z } from 'zod'
import { gameById, gameIds, modes, type Game, type PlayMode } from './games'
const participantSchema = z.object({id:z.string(),name:z.string().min(1).max(80),ready:z.boolean(),connected:z.boolean()})
export const roomSchema = z.object({id:z.string(),gameId:z.enum(gameIds),hostId:z.string(),playerLimit:z.number().int().positive(),status:z.enum(['waiting','started','completed','cancelled']),participants:z.array(participantSchema),groupId:z.string().optional()})
export const resultSchema = z.object({id:z.string(),sessionId:z.string(),gameId:z.enum(gameIds),mode:z.enum(modes),outcome:z.enum(['win','loss','draw','completed']),completedAt:z.string(),demo:z.boolean()})
export const sessionSchema = z.object({id:z.string(),roomId:z.string(),gameId:z.enum(gameIds),mode:z.enum(modes),status:z.enum(['active','completed','cancelled'])})
export const dataSchema = z.object({rooms:z.array(roomSchema),sessions:z.array(sessionSchema),results:z.array(resultSchema),preferences:z.object({reducedMotion:z.boolean(),sound:z.boolean()})})
export type Room = z.infer<typeof roomSchema>
export type Participant = z.infer<typeof participantSchema>
export type GameResult = z.infer<typeof resultSchema>
export type GameSession = z.infer<typeof sessionSchema>
export type AppData = z.infer<typeof dataSchema>
export const demoUser: Participant = {id:'demo-user',name:'Demo o‘yinchi',ready:true,connected:true}
export function createRoom(id:string, game:Game, limit:number, host:Participant):Room {
 if (!Number.isInteger(limit) || limit < game.minPlayers || limit > game.maxPlayers) throw new Error('Invalid room capacity')
 return { id, gameId:game.id, hostId:host.id, playerLimit:limit, status:'waiting',participants:[{...host}] }
}
export function joinRoom(room:Room, participant:Participant):Room {
 if(room.status !== 'waiting' || room.participants.length >= room.playerLimit || room.participants.some(p=>p.id===participant.id)) return room
 return {...room,participants:[...room.participants,{...participant}]}
}
export function canStartRoom(room:Room, userId:string):boolean {
 const game=gameById(room.gameId)
 return Boolean(game && room.status==='waiting' && room.hostId===userId && room.participants.length>=game.minPlayers && room.participants.length<=Math.min(game.maxPlayers,room.playerLimit) && room.participants.every(p=>p.ready && p.connected))
}
export function beginSession(room:Room,userId:string,id:string,mode:PlayMode='friends'):GameSession|null {
 if(!canStartRoom(room,userId)) return null
 return {id,roomId:room.id,gameId:room.gameId,mode,status:'active'}
}
export function saveResult(results:readonly GameResult[], result:GameResult):GameResult[] {
 if(results.some(r=>r.id===result.id || r.sessionId===result.sessionId)) return [...results]
 return [result,...results]
}
export function initialData():AppData { return {rooms:[],sessions:[],results:[],preferences:{reducedMotion:false,sound:true}} }
