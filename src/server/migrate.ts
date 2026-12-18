import {createPool,migrate} from './db'
const pool=createPool(process.env.DATABASE_URL??'')
try{await migrate(pool);console.info('BIZBIR schema migration complete')}
catch{console.error('BIZBIR schema migration failed');process.exitCode=1}
finally{await pool.end()}
