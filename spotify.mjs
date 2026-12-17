import {createServer} from 'node:http'
import {randomBytes,createHash} from 'node:crypto'
import {createInterface} from 'node:readline/promises'
import {readFile,writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'

import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
if(!execFileSync('git',['check-ignore','.dev.vars'],{encoding:'utf8'}).trim()) throw Error('Check .gitignore first')
const prompt=createInterface({input:process.stdin,output:process.stdout})
const client_id=(await prompt.question('Paste your Spotify Client ID (not the secret): ')).trim()
prompt.close()
if(!/^[a-f0-9]{32}$/i.test(client_id)) throw Error('Expected a 32-character Client ID')
const redirect_uri='http://127.0.0.1:8888/callback'
const state=randomBytes(24).toString('hex')
const code_verifier=randomBytes(48).toString('base64url')
const params=new URLSearchParams({client_id,redirect_uri,state,response_type:'code',
 scope:'user-read-recently-played user-read-currently-playing',code_challenge_method:'S256',
 code_challenge:createHash('sha256').update(code_verifier).digest('base64url')})
let busy=false
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,redirect_uri)
 if(busy||req.headers.host!=='127.0.0.1:8888'||url.pathname!=='/callback'||url.searchParams.get('state')!==state){
  res.writeHead(400).end('Invalid callback');return
 }
 busy=true
 try{
  const code=url.searchParams.get('code')
  if(!code)throw Error()
  const reply=await fetch('https://accounts.spotify.com/api/token',{method:'POST',
    body:new URLSearchParams({grant_type:'authorization_code',client_id,code_verifier,redirect_uri,code})})
  const {refresh_token}=await reply.json()
  if(!reply.ok||!refresh_token)throw Error()
  const old=await readFile('.dev.vars','utf8').catch(e=>{if(e.code==='ENOENT')return '';throw e})
  const lines=old.split(/\r?\n/).filter(l=>!/^SPOTIFY_(CLIENT_ID|REFRESH_TOKEN)=/.test(l))
  await writeFile('.dev.vars',[...lines,'SPOTIFY_CLIENT_ID='+client_id,'SPOTIFY_REFRESH_TOKEN='+refresh_token,''].join('\n'),{mode:0o600})
  res.end('Connected. Close this tab and restart Wrangler.')
  console.log('Connected locally. Keep .dev.vars private. Restart Wrangler.')
 }catch{res.writeHead(400).end('Connection failed. Run node spotify.mjs again.')}
 finally{server.close();clearTimeout(timer)}
})
const timer=setTimeout(()=>server.close(),300000)
server.listen(8888,'127.0.0.1',()=>console.log('Open this link within five minutes and approve access:\nhttps://accounts.spotify.com/authorize?'+params))
