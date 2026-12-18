import {describe,expect,it} from 'vitest'
import {createHmac} from 'node:crypto'
import {verifyTelegramInitData,AuthError} from './telegram-auth'
const token='test-bot-token-not-real',now=1_800_000_000_000
export function fixtureInitData(user:number,authSeconds=Math.floor(now/1000),extra:Record<string,string>={}){
 const fields={auth_date:String(authSeconds),user:JSON.stringify({id:user,first_name:'Test'}),...extra}
 const secret=createHmac('sha256','WebAppData').update(token).digest()
 const data=Object.entries(fields).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>k+'='+v).join('\n')
 const hash=createHmac('sha256',secret).update(data).digest('hex')
 return new URLSearchParams({...fields,hash}).toString()
}
describe('Telegram initData',()=>{
 it('accepts the canonical signed identity and extra signed fields',()=>{
  expect(verifyTelegramInitData(fixtureInitData(123,undefined,{query_id:'q',signature:'test-signature'}),token,now)).toEqual({id:'123'})
 })
 it('rejects a tampered identity or wrong bot token',()=>{
  const p=new URLSearchParams(fixtureInitData(123));p.set('user',JSON.stringify({id:999}))
  expect(()=>verifyTelegramInitData(p.toString(),token,now)).toThrow(AuthError)
  expect(()=>verifyTelegramInitData(fixtureInitData(123),'wrong',now)).toThrow(AuthError)
 })
 it('rejects stale and future credentials',()=>{
  expect(()=>verifyTelegramInitData(fixtureInitData(123,Math.floor(now/1000)-3601),token,now)).toThrow(AuthError)
  expect(()=>verifyTelegramInitData(fixtureInitData(123,Math.floor(now/1000)+31),token,now)).toThrow(AuthError)
 })
 it('rejects duplicate fields, malformed hash and invalid identity',()=>{
  const p=fixtureInitData(123)
  expect(()=>verifyTelegramInitData(p+'&user=%7B%7D',token,now)).toThrow(AuthError)
  expect(()=>verifyTelegramInitData('hash=bad&user=%7B%7D',token,now)).toThrow(AuthError)
  expect(()=>verifyTelegramInitData(fixtureInitData(-1),token,now)).toThrow(AuthError)
 })
})
