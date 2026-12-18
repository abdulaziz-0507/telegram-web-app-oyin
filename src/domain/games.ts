export const modes = ['friends', 'random', 'competitive'] as const
export type PlayMode = typeof modes[number]
export const modeLabels: Record<PlayMode, string> = { friends: 'Do‘stlar bilan', random: 'Tasodifiy o‘yin', competitive: 'Raqobat' }
export const gameIds = ['imposter', 'alias', 'would_you_rather', 'most_likely', 'chess'] as const
export type GameId = typeof gameIds[number]
export interface Game { id: GameId; title: string; description: string; category: string; minPlayers: number; maxPlayers: number; minMinutes: number; maxMinutes: number; modes: readonly PlayMode[]; rules: readonly string[] }
export const games: readonly Game[] = [
 {id:'imposter',title:'Imposter',description:'Yashirin o‘yinchini aniqlang va jamoangiz bilan g‘alaba qozoning.',category:'Mantiqiy',minPlayers:4,maxPlayers:10,minMinutes:8,maxMinutes:12,modes:['friends','random'],rules:['Rollarni oling','Signallar orqali javob bering','Javoblarni muhokama qiling','Yashirin o‘yinchiga ovoz bering']},
 {id:'alias',title:'Alias',description:'Jamoangizga so‘zlarni tez va aniq tushuntiring.',category:'So‘z o‘yinlari',minPlayers:4,maxPlayers:12,minMinutes:10,maxMinutes:15,modes:['friends','random'],rules:['Jamoalarga bo‘lining','So‘zni tushuntiring','Navbatlarni yakunlang']},
 {id:'would_you_rather',title:'Qaysi birini tanlaysan?',description:'Ikki variantdan birini tanlang va davra fikrini ko‘ring.',category:'Jamoaviy',minPlayers:2,maxPlayers:10,minMinutes:5,maxMinutes:10,modes:['friends','random'],rules:['Savolni o‘qing','Variantni tanlang','Davra natijasini muhokama qiling']},
 {id:'most_likely',title:'Kim ko‘proq?',description:'Savolga mos ishtirokchini tanlang.',category:'Jamoaviy',minPlayers:3,maxPlayers:12,minMinutes:8,maxMinutes:12,modes:['friends','random'],rules:['Savolni o‘qing','Ishtirokchini tanlang','Ovozlar taqsimotini ko‘ring']},
 {id:'chess',title:'Shaxmat',description:'Strategik bellashuv.',category:'Strategik',minPlayers:2,maxPlayers:2,minMinutes:10,maxMinutes:30,modes:['friends','random','competitive'],rules:['Vaqt nazoratini tanlang','Navbat bilan yurish qiling','O‘yin natijasini ko‘ring']}
]
export function gameById(id: string | undefined) { return games.find(g => g.id === id) }
export function parseMode(value: string | null): PlayMode | undefined { return modes.find(mode => mode === value) }
export interface GameContext { mode?: PlayMode; groupSize?: number; maxMinutes?: number }
export function eligibleGames(ctx: GameContext = {}): Game[] {
 return games.filter(g => (!ctx.mode || g.modes.includes(ctx.mode)) && (!ctx.groupSize || (ctx.groupSize >= g.minPlayers && ctx.groupSize <= g.maxPlayers)) && (!ctx.maxMinutes || g.maxMinutes <= ctx.maxMinutes))
}
export function recommendGames(ctx: GameContext, history: readonly GameId[], limit = 4): Game[] {
 const counts = new Map<GameId, number>()
 for (const id of history) counts.set(id, (counts.get(id) ?? 0) + 1)
 const candidates = eligibleGames(ctx)
 // Editorial cold-start order; history signal only until event-based ranking is specified.
 return [...candidates].sort((a,b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0)).slice(0,limit)
}
export function gameMeta(game: Game) { return `${game.minPlayers === game.maxPlayers ? game.minPlayers : `${game.minPlayers}–${game.maxPlayers}`} o‘yinchi · ${game.minMinutes}–${game.maxMinutes} daq` }
