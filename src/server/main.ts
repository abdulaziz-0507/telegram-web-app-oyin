import {createPool} from './db'
import {buildApp} from './app'
const url=process.env.DATABASE_URL,token=process.env.BOT_TOKEN
if(!url||!token)throw new Error('DATABASE_URL and BOT_TOKEN are required')
const port=Number(process.env.PORT??3001)
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid PORT')
const pool=createPool(url),app=buildApp({pool,botToken:token})
try{await pool.query('SELECT 1');await app.listen({host:'0.0.0.0',port});console.info('BIZBIR API started')}
catch{console.error('BIZBIR API startup failed');await pool.end();process.exitCode=1}
let closing=false
async function close(){if(closing)return;closing=true;await app.close();await pool.end()}
process.once('SIGTERM',()=>void close())
process.once('SIGINT',()=>void close())
