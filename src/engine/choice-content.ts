export interface ChoiceQuestion {
 readonly id: string
 readonly version: number
 readonly locale: 'uz-Latn'
 readonly category: string
 readonly prompt: string
 readonly optionA: string
 readonly optionB: string
 readonly status: 'draft' | 'approved' | 'retired'
}
export interface RoundQuestion {
 readonly id: string
 readonly version: number
 readonly prompt: string
 readonly A: string
 readonly B: string
}
export type Random = () => number
function randomIndex(size: number, random: Random): number {
 const n = random()
 if (!Number.isFinite(n) || n < 0 || n >= 1) throw new RangeError('RNG must return [0,1)')
 return Math.floor(n * size)
}
/** Prior history is supplied oldest-first, with one entry per encounter. */
export function selectRoundQuestions(pool: readonly ChoiceQuestion[], previous: readonly string[], count: number, random: Random): RoundQuestion[] | null {
 if (!Number.isSafeInteger(count) || count < 1) throw new RangeError('Invalid count')
 const approved = pool.filter(q => q.status === 'approved' && q.locale === 'uz-Latn')
 if (new Set(approved.map(q => q.id)).size !== approved.length) throw new Error('Duplicate approved question ID')
 if (approved.some(q => !q.id.trim() || !Number.isSafeInteger(q.version) || q.version < 1 || !q.prompt.trim() || !q.optionA.trim() || !q.optionB.trim() || q.optionA.trim() === q.optionB.trim())) throw new Error('Invalid approved question')
 if (approved.length < count) return null
 const seen = new Map(previous.map((id, index) => [id, index]))
 const fresh = approved.filter(q => !seen.has(q.id))
 for (let i = fresh.length - 1; i > 0; i--) {
  const j = randomIndex(i + 1, random)
  ;[fresh[i], fresh[j]] = [fresh[j], fresh[i]]
 }
 const old = approved.filter(q => seen.has(q.id)).sort((a,b) => seen.get(a.id)! - seen.get(b.id)!)
 return [...fresh, ...old].slice(0, count).map(q => {
  const swap = randomIndex(2, random) === 1
  return {id:q.id, version:q.version, prompt:q.prompt, A:swap?q.optionB:q.optionA, B:swap?q.optionA:q.optionB}
 })
}
