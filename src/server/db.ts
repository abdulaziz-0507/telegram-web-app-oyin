import {readFile} from 'node:fs/promises'
import {Pool,type PoolClient} from 'pg'
export function createPool(connectionString:string):Pool {
 if(!connectionString)throw new Error('DATABASE_URL is required')
 return new Pool({connectionString,max:10,connectionTimeoutMillis:5000,statement_timeout:10000})
}
export async function transaction<T>(pool:Pool,fn:(client:PoolClient)=>Promise<T>):Promise<T>{
 const client=await pool.connect()
 try{
  await client.query('BEGIN')
  await client.query("SET LOCAL lock_timeout = '5s'")
  const result=await fn(client)
  await client.query('COMMIT')
  return result
 }catch(error){
  try{await client.query('ROLLBACK')}catch{ /* original error is primary */ }
  throw error
 }finally{client.release()}
}
export type Clock=(client:PoolClient)=>Promise<number>
export const databaseClock:Clock=async client=>{
 const r=await client.query<{now:string}>('SELECT floor(extract(epoch from clock_timestamp())*1000)::bigint AS now')
 return Number(r.rows[0].now)
}
export async function migrate(pool:Pool){
 const scripts=await Promise.all(['001_session_core.sql','002_realtime.sql'].map(name=>readFile(new URL('../../db/migrations/'+name,import.meta.url),'utf8')))
 await transaction(pool,async client=>{for(const sql of scripts)await client.query(sql)})
}
