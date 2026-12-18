import {createHmac,timingSafeEqual} from 'node:crypto'
export interface TelegramActor {readonly id:string}
export class AuthError extends Error {}
const invalid=()=>new AuthError('Invalid or expired Telegram authorization')
/** Verify first-party Mini App initData; never accept initDataUnsafe or client user IDs. */
export function verifyTelegramInitData(raw:string,botToken:string,nowMs:number,maxAgeSeconds=3600):TelegramActor{
 if(!raw||raw.length>8192||!botToken||!Number.isFinite(nowMs))throw invalid()
 const params=new URLSearchParams(raw),seen=new Set<string>(),fields:string[]=[]
 for(const [key,value] of params){
  if(seen.has(key)||!/^[a-zA-Z0-9_]+$/.test(key)||/[\r\n]/.test(value))throw invalid()
  seen.add(key)
  if(key!=='hash')fields.push(key+'='+value)
 }
 const hash=params.get('hash')
 if(!hash||!(/^[0-9a-f]{64}$/i.test(hash)))throw invalid()
 const secret=createHmac('sha256','WebAppData').update(botToken).digest()
 const expected=createHmac('sha256',secret).update(fields.sort().join('\n')).digest()
 if(!timingSafeEqual(expected,Buffer.from(hash,'hex')))throw invalid()
 const authDate=params.get('auth_date')??''
 if(!/^\d{1,12}$/.test(authDate))throw invalid()
 const age=Math.floor(nowMs/1000)-Number(authDate)
 if(age>maxAgeSeconds||age< -30)throw invalid()
 let user:unknown
 try{user=JSON.parse(params.get('user')??'null')}catch{throw invalid()}
 if(!user||typeof user!=='object'||!('id' in user)||typeof user.id!=='number'||!Number.isSafeInteger(user.id)||user.id<=0)throw invalid()
 return {id:String(user.id)}
}
