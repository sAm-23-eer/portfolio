import {randomBytes} from 'node:crypto'
import {spawnSync,execFileSync} from 'node:child_process'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const project='sameerbharti'
const name='sameerbharti-journal'
const owner='.owner-key.txt'
function run(args,stdin){
 // All arguments are fixed here. Secrets go via stdin only.
 const r=spawnSync('npx --yes wrangler@4 '+args,{shell:true,encoding:'utf8',input:stdin,stdio:['pipe','pipe','inherit']})
 if(r.status!==0)throw Error('Wrangler failed on '+args+'. Check login and Pages and D1 write access.')
 return r.stdout
}
function lookup(){
 const rows=JSON.parse(run('d1 list --json'))
 if(!Array.isArray(rows))throw Error('Unexpected D1 list response.')
 return rows.find(r=>r.name===name)?.uuid
}
try{
 execFileSync('git',['check-ignore',owner])
 if(existsSync('wrangler.toml')||existsSync('wrangler.jsonc'))throw Error('Existing Wrangler configuration found. Add DB manually.')
 let id=lookup()
 if(!id){
  run('d1 create '+name+' --location apac')
  id=lookup()
 }
 if(!id)throw Error('D1 database not listed yet. Retry setup.')
 const config=JSON.stringify({name:project,pages_build_output_dir:'./public',compatibility_date:'2025-09-01',
  d1_databases:[{binding:'DB',database_name:name,database_id:id}]},null,2)+'\n'
 if(existsSync('wrangler.json')&&readFileSync('wrangler.json','utf8')!==config)throw Error('Check your existing wrangler.json before changing accounts.')
 writeFileSync('wrangler.json',config)
 if(!existsSync(owner)){
  if(run('pages secret list --project-name '+project).includes('OWNER_KEY'))
   throw Error('An owner key already exists. Restore .owner-key.txt from your password manager.')
  writeFileSync(owner,randomBytes(32).toString('hex'),{flag:'wx',mode:0o600})
 }
 const key=readFileSync(owner,'utf8').trim()
 if(!/^[a-f0-9]{64}$/.test(key))throw Error('Invalid local owner key.')
 run('pages secret put OWNER_KEY --project-name '+project,key+'\n')
 console.log('Journal ready. Keep .owner-key.txt private. Deploy with npm run deploy.')
}catch(e){console.error(e.message);process.exitCode=1}
