import assert from 'node:assert/strict'
import {dashboard} from './public/dashboard.js'
import {projects,renderProject,clearProject} from './public/projects.js'
import {readFileSync} from 'node:fs'
function el(tag,textContent='',className=''){
 return {tag,textContent,className,children:[],value:'',classList:{toggle(){}},focus(){},setAttribute(){},
 append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes}}
}
const root=el('section')
global.document={createElement:el,getElementById:()=>root}
global.Option=class{constructor(name){this.value=name}}
const html=readFileSync('./public/index.html','utf8')
function flatten(n){return [n,...n.children?.flatMap(flatten)??[]]}
for(const [slug,p] of Object.entries(projects)){
 assert(html.includes('href="/projects/'+slug+'"'))
 renderProject(p)
 const all=flatten(root)
 assert.equal(all.filter(e=>e.tag==='li').length,4)
 if(slug==='goqueue'){
  const [add,reset]=all.filter(e=>e.tag==='button')
  for(let i=0;i<4;i++)add.onclick()
  assert(all.some(e=>e.textContent==='1 waiting · 0 completed'))
  reset.onclick()
  assert(all.some(e=>e.textContent==='0 waiting · 0 completed'))
 }
 clearProject()
}
const button=(name,onclick)=>Object.assign(el('button',name),{onclick})
const link=(name,href)=>Object.assign(el('a',name),{href})
for(const [part,kind] of Object.entries({tasks:'todo',journal:'diary',internships:'application',dsa:'problem',bookmarks:'bookmark',habits:'habit',notes:'note'})){
 let saved
 const list=el('div'),tools=el('div')
 const data=[{kind,id:'a',created:'2026-12-24',title:'Test',body:kind==='todo'?'':'{"url":"javascript:alert(1)"}'}]
 dashboard({data,part,tools,list,el,link,button,save:r=>{saved=r},remove:()=>button('Delete')})
 assert.equal(list.children.length,1)
 assert(!flatten(list).some(x=>x.href?.startsWith('javascript:')))
 assert(flatten(tools).some(x=>x.href==='/blogs/private'))
 const box=flatten(list).find(e=>e.type==='checkbox')
 if(box){
  box.checked=true
  await box.onchange()
  if(kind==='todo')assert(saved.done)
  else assert.equal(JSON.parse(saved.body).days.length,1)
 }
 flatten(tools).find(x=>x.tag==='button').onclick()
 const form=flatten(tools).find(x=>x.tag==='form')
 for(const n of flatten(form)){
  if(n.tag==='input')n.value=n.type==='date'?'2026-12-24':n.type==='url'?'https://example.org':'Sample'
  if(n.tag==='textarea')n.value='Notes'
 }
 await form.onsubmit({preventDefault(){}})
 assert.equal(saved.kind,kind)
 assert.equal(saved.title,'Sample')
 assert(!saved.visible)
}
console.log('Six project views, queue simulation and seven dashboard editors passed')
