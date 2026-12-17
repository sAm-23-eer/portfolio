import assert from 'node:assert/strict'
import {onRequestGet} from './functions/api/activity.js'
global.caches={default:{match:async()=>null,put:async()=>{}}}
const request=source=>onRequestGet({request:new Request('https://example.com/api/activity?source='+source),waitUntil(){}})
global.fetch=async url=>Response.json(url.includes('leetcode')?
 {data:{matchedUser:{userCalendar:{submissionCalendar:'{"0":4}'}}}}:
 {contributions:[{date:'1970-01-01',count:4}]})
for(const source of ['leetcode','github'])
 assert.deepEqual(await (await request(source)).json(),{'1970-01-01':4})
assert.equal((await request('other')).status,400)
global.fetch=async()=>new Response(null,{status:503})
assert.equal((await request('leetcode')).status,502)
const nodes={}
global.document={querySelector:key=>nodes[key]??={value:'leetcode',replaceChildren(){this.cells=[]},append(n){if(n.tag==='i')this.cells.push(n)},parentElement:{}},createElement:tag=>({tag,style:{}})}
global.fetch=async()=>Response.json({})
await import('./public/activity.js')
await new Promise(resolve=>setImmediate(resolve))
assert.equal(nodes['#grid'].cells.length,365)
assert.match(nodes['#profile'].href,/sAm_1223/)
nodes.select.value='github'
await nodes.select.onchange()
assert.match(nodes['#profile'].href,/sAm-23-eer/)
assert.equal(nodes.output.textContent,'0 contributions')
console.log('Calendar checks passed')

global.fetch=async url=>url.startsWith('https://leetcode.com/')?
 new Response(null,{status:502}):Response.json({submissionCalendar:'{"86400":7}'})
assert.deepEqual(await (await request('leetcode')).json(),{'1970-01-02':7})
global.fetch=async()=>Response.json({submissionCalendar:{error:'unavailable'}})
assert.equal((await request('leetcode')).status,502)
console.log('Backup checks passed')
