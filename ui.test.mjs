import assert from 'node:assert/strict'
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
 if(slug==='sentinelai'){
  const [,release,slow]=all.filter(e=>e.tag==='button')
  release.onclick()
  assert(all.some(e=>e.textContent.includes('currency schema')))
  slow.onclick()
  assert(all.some(e=>e.textContent.includes('Trace the provider')))
 }
 if(slug==='goqueue'){
  const [add,reset]=all.filter(e=>e.tag==='button')
  for(let i=0;i<4;i++)add.onclick()
  assert(all.some(e=>e.textContent==='1 waiting · 0 completed'))
  reset.onclick()
  assert(all.some(e=>e.textContent==='0 waiting · 0 completed'))
 }
 clearProject()
}
assert(!html.includes('/dashboard'))
assert(!html.includes('lcStats'))
assert(html.includes('/todo'))
console.log('Seven project views, queue simulation and restored navigation passed')
