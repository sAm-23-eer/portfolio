// Only explicitly public records are visible without an owner key.
const schema = `CREATE TABLE IF NOT EXISTS entries (
 id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL,
 visible INTEGER NOT NULL DEFAULT 0, done INTEGER NOT NULL DEFAULT 0,
 created TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1
)`
const reply = (value, status=200) => Response.json(value, {status, headers:{
 'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff', 'Vary':'Authorization'
}})
const problem = (message,status) => reply({error:message},status)
async function authorized(request,key){
 const auth=request.headers.get('Authorization')||''
 if(!key || key.length<32 || !auth.startsWith('Bearer ') || auth.length>256)return false
 const digest=async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))
 const [a,b]=await Promise.all([digest(auth.slice(7)),digest(key)])
 let diff=0
 for(let i=0;i<a.length;i++)diff|=a[i]^b[i]
 return diff===0
}
export async function onRequest({request,env}){
 const db=env.DB
 const url=new URL(request.url),owner=url.searchParams.get('owner')==='1'
 if(!db)return problem('The journal database is not connected yet.',503)
 if(owner && !await authorized(request,env.OWNER_KEY))return problem('Check your owner password.',401)
 if(!owner && request.method!=='GET')return problem('Owner access required.',401)
 try{
  await db.prepare(schema).run()
  if(request.method==='GET'){
   const id=url.searchParams.get('id')
   if(id){
    const item=await db.prepare("SELECT body FROM entries WHERE kind='photo' AND visible=1 AND id=?").bind(id).first()
    if(!item)return problem('Picture not found.',404)
    const bytes=Uint8Array.from(atob(item.body),c=>c.charCodeAt(0))
    return new Response(bytes,{headers:{'Content-Type':'image/jpeg','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
   }
   const filter=owner?'':"WHERE visible=1 AND kind IN ('post','photo')"
   const {results}=await db.prepare(`SELECT id,kind,title,visible,done,created,revision,
     CASE WHEN kind='photo' THEN '' ELSE body END AS body
     FROM entries ${filter} ORDER BY created DESC`).all()
   return reply(results)
  }
  if(!['POST','DELETE'].includes(request.method))return problem('Unsupported method.',405)
  if(request.headers.get('Origin')!==url.origin || request.headers.get('Content-Type')!=='application/json')
   return problem('Use the portfolio editor.',403)
  if(Number(request.headers.get('Content-Length'))>1450000)return problem('File too large.',413)
  const input=await request.json().catch(()=>null)
  if(!input||typeof input!=='object')return problem('Invalid request.',400)
  const {id,revision,kind}=input
  const stale=()=>problem('Changed on another device. Refresh before editing.',409)
  if(request.method==='DELETE'){
   if(!id||!Number.isInteger(revision))return problem('Missing record.',400)
   const r=await db.prepare('DELETE FROM entries WHERE id=? AND revision=?').bind(id,revision).run()
   return r.meta.changes?reply({deleted:true}):stale()
  }
  const title=typeof input.title==='string'?input.title.trim():''
  const body=typeof input.body==='string'?input.body.trim():''
  if(!['post','todo','photo','diary','application','problem','bookmark','habit','note'].includes(kind)||!title||title.length>180)
   return problem('Use a title of 1–180 characters.',400)
  if(kind==='post'&&(!body||body.length>50000))return problem('Write 1–50,000 characters.',400)
  if(kind==='photo'&&(id||!body.startsWith('/9j/')||body.length>1400000||!/^[A-Za-z0-9+/]+=*$/.test(body)))
   return problem('Use a smaller JPEG.',400)
  const visible=Number(kind==='photo'||(kind==='post'&&input.visible===true))
  const done=Number(kind==='todo'&&input.done===true)
  if(kind!=='photo'&&body.length>50000)return problem('Entry too long.',400)
  const values=[title,body,visible,done]
  if(id){
   if(!Number.isInteger(revision))return problem('Missing revision.',400)
   const r=await db.prepare('UPDATE entries SET title=?,body=?,visible=?,done=?,revision=revision+1 WHERE id=? AND kind=? AND revision=?')
    .bind(...values,id,kind,revision).run()
   return r.meta.changes?reply({saved:true}):stale()
  }
  await db.prepare('INSERT INTO entries(id,kind,title,body,visible,done,created) VALUES(?,?,?,?,?,?,?)')
   .bind(crypto.randomUUID(),kind,...values,new Date().toISOString()).run()
  return reply({saved:true},201)
 }catch{return problem('Could not access the journal. Please try again.',503)}
}
