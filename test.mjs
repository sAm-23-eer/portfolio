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
global.document={getElementById:id=>document.querySelector('#'+id),querySelector:key=>nodes[key]??={value:'leetcode',replaceChildren(...args){this.cells=args},append(n){if(n.tag==='i')this.cells.push(n)},parentElement:{}},createElement:tag=>({tag,style:{},setAttribute(){},append(...children){this.children=children}})}
global.fetch=async()=>Response.json({})
await import('./public/activity.js')
await new Promise(resolve=>setImmediate(resolve))
assert.equal(nodes['#grid'].cells.length,365)
assert.match(nodes['#profile'].href,/sA_mer/)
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


import {onRequestGet as solvedStats} from './functions/api/solved.js'
const counts={Easy:20,Medium:30,Hard:10}
const statsRequest=()=>solvedStats({request:new Request('https://example.com/api/solved'),waitUntil(){}})
global.fetch=async()=>Response.json({data:{matchedUser:{submitStatsGlobal:{acSubmissionNum:Object.entries(counts).map(([difficulty,count])=>({difficulty,count}))}}}})
assert.deepEqual(await (await statsRequest()).json(),counts)
global.fetch=async()=>Response.json({easySolved:20,mediumSolved:30,hardSolved:10})
assert.deepEqual(await (await statsRequest()).json(),counts)
const sample=Object.fromEntries([1,2,4,5,6].map(i=>[new Date(Date.now()-i*86400000).toISOString().slice(0,10),1]))
global.fetch=async url=>Response.json(url==='/api/solved'?counts:sample)
nodes.select.value='leetcode'
await nodes.select.onchange()
assert.deepEqual(nodes['#streak'].cells.map(c=>c.children[0].textContent),[5,'2d','3d'])
assert.equal(nodes['#solved'].cells[0].children[0].textContent,60)
nodes.select.value='github'
await nodes.select.onchange()
assert(nodes['#lcStats'].hidden)
console.log('LeetCode breakdown, streaks and platform switching passed')
