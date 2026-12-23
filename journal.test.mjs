import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {onRequest} from './functions/api/journal.js'
const db=new DatabaseSync(':memory:')
const env={OWNER_KEY:crypto.randomUUID(),DB:{prepare(sql){
 const stmt=db.prepare(sql)
 let values=[]
 return {bind(...args){values=args;return this},run:()=>({meta:stmt.run(...values)}),
 first:()=>stmt.get(...values),all:()=>({results:stmt.all(...values)})}
}}}
const origin='https://example.com'
async function call(owner=false,data,method=data?'POST':'GET',key=env.OWNER_KEY,path=''){
 const headers={Origin:origin,'Content-Type':'application/json'}
 if(owner)headers.Authorization='Bearer '+key
 const request=new Request(origin+'/api/journal?owner='+Number(owner)+path,{headers,method,body:JSON.stringify(data)})
 return onRequest({request,env})
}
assert.equal((await call(true,undefined,'GET','bad')).status,401)
assert.equal((await call(false,{})).status,401)
for(const [kind,visible,title,body] of [['post',false,'draft','private text'],['todo',true,'task',''],['post',true,'article','public'],['photo',true,'pic','/9j/AA==']]){
 assert.equal((await call(true,{kind,title,body,visible})).status,201)
}
const read=async owner=>(await call(owner)).json()
const all=await read(true)
assert.equal(all.length,4)
assert.deepEqual((await read(false)).map(x=>x.title).sort(),['article','pic'])
const draft=all.find(x=>x.title==='draft')
assert.equal((await call(false,undefined,'GET','', '&id='+draft.id)).status,404)
assert.equal((await call(true,{...draft,visible:true})).status,200)
assert.equal((await read(false)).length,3)
assert.equal((await call(true,draft,'DELETE')).status,409)
assert.equal((await call(true,{...draft,revision:2},'DELETE')).status,200)
assert.equal((await read(false)).length,2)
console.log('Journal privacy, publishing and revision checks passed')

import {ownerToken} from './public/owner.js'
const pass='sample only — example ! 2026'
env.OWNER_KEY=await ownerToken(pass+'\r\n')
assert.match(env.OWNER_KEY,/^[0-9a-f]{64}$/)
assert.equal((await call(true,undefined,'GET',await ownerToken(pass))).status,200)
assert.equal((await call(true,undefined,'GET',await ownerToken(pass+'x'))).status,401)
await assert.rejects(ownerToken('short'))
await assert.rejects(ownerToken(pass+'\nsecond line'))
assert.equal(await ownerToken('a'.repeat(64)),'a'.repeat(64))
console.log('Custom password and legacy login checks passed')

for(const n of [7,257])await assert.rejects(ownerToken('a'.repeat(n)))
for(const n of [8,256])assert.match(await ownerToken('🌿'.repeat(n)),/^[a-f0-9]{64}$/)
console.log('Password boundaries passed')


for(const kind of ['diary','application','problem','bookmark','habit','note','todo']){
 const data={kind,title:'private '+kind,body:'{"memo":"owner only"}',visible:true}
 assert.equal((await call(true,data)).status,201)
 const item=(await read(true)).find(x=>x.title===data.title)
 assert.equal(item.visible,0)
 assert.equal(item.body,data.body)
 assert.equal((await call(true,{...item,kind:'post',visible:true})).status,409)
 assert.equal((await call(false,undefined,'GET','', '&id='+item.id)).status,404)
 assert.equal((await call(true,{...item,title:'updated',visible:true})).status,200)
 assert.equal((await read(false)).length,2)
}
console.log('All dashboard kinds remain private')
