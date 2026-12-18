import {z} from 'zod'
const version=z.number().int().nonnegative()
const timestamp=z.number().int().nonnegative()
const count=z.number().int().nonnegative()
const choice=z.enum(['A','B'])
export const roomSnapshotSchema=z.strictObject({id:z.uuid(),gameId:z.string(),capacity:z.number().int().min(2).max(10),status:z.enum(['waiting','started','cancelled','expired']),version,expiresAt:timestamp,sessionId:z.uuid().nullable(),members:z.array(z.strictObject({slot:z.number().int().positive(),ready:z.boolean(),self:z.boolean(),host:z.boolean()})).max(10)})
const aggregate=z.strictObject({A:count,B:count,unanswered:count,percentA:z.number().int().min(0).max(100).nullable(),percentB:z.number().int().min(0).max(100).nullable()})
const active=z.strictObject({sessionId:z.uuid(),version,status:z.literal('active'),phase:z.enum(['awaiting_choice','reveal']),roundIndex:count,totalRounds:count,question:z.strictObject({prompt:z.string(),A:z.string(),B:z.string()}),deadlineAt:timestamp,ownChoice:choice.nullable(),submittedCount:count,participants:count,results:aggregate.nullable()})
const ended=z.strictObject({sessionId:z.uuid(),version,status:z.enum(['completed','abandoned']),summary:z.strictObject({roundsAnswered:count,ownAnswered:count,consensusRounds:count,participants:count})})
export const sessionSnapshotSchema=z.union([active,ended])
export const envelopeSchema=z.discriminatedUnion('kind',[
 z.strictObject({kind:z.literal('room'),id:z.uuid(),serverNow:timestamp,snapshot:roomSnapshotSchema}),
 z.strictObject({kind:z.literal('session'),id:z.uuid(),serverNow:timestamp,snapshot:sessionSnapshotSchema})
])
export type WireEnvelope=z.infer<typeof envelopeSchema>
export type WatchKind=WireEnvelope['kind']
export type WatchTarget={kind:WatchKind;id:string}
export function sameTarget(a:WatchTarget,b:WatchTarget){return a.kind===b.kind&&a.id===b.id}
export function keyOf(t:WatchTarget){return t.kind+':'+t.id}
