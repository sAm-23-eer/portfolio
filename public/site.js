import {projects,clearProject,renderProject} from './projects.js'
import {openJournal, leaveJournal} from './journal.js'

const titles={home:'Sameer Bharti',projects:'Projects',activity:'Activity',now:'Now',blogs:'Blogs',dashboard:'Dashboard',pictures:'Pictures'}
const main=document.querySelector('main')
const heading=document.querySelector('.pagehead')
const cat=document.querySelector('.cat')
let petTimer
cat.onclick=()=>{
 clearTimeout(petTimer)
 cat.classList.remove('purring')
 void cat.offsetWidth
 cat.classList.add('purring')
 petTimer=setTimeout(()=>cat.classList.remove('purring'),1400)
}
let sequence=0
function show(){
 const id=++sequence
 const parts=location.pathname.split('/').filter(Boolean)
 if(parts[0]==='todo'){history.replaceState(null,'','/dashboard/tasks');parts.splice(0,2,'dashboard','tasks')}
 const page=Object.hasOwn(titles,parts[0])?parts[0]:'home'
 const project=page==='projects'&&Object.hasOwn(projects,parts[1])?projects[parts[1]]:null
 clearProject()
 const title=project?.name||titles[page]
 const home=page==='home'
 leaveJournal()
 document.title=home?'Sameer Bharti — Backend developer':title+' — Sameer Bharti'
 document.body.classList.toggle('home',home)
 for(const block of main.querySelectorAll('[data-page]')){
  block.hidden=!block.dataset.page.split(' ').includes(project?'case':page)
 }
 heading.hidden=home
 heading.querySelector('h1').textContent=title+'.'
 const back=heading.querySelector('a')
 back.href=project?'/projects':'/'
 back.textContent=project?'← projects':'← home'
 if(project)renderProject(project)
 for(const a of document.querySelectorAll('nav a')){
  if(a.pathname===(home?'/':'/'+page))a.setAttribute('aria-current','page')
  else a.removeAttribute('aria-current')
 }
 if(['blogs','pictures','dashboard'].includes(page))openJournal(page,parts[1])
 if(home){
  const latest=document.querySelector('#latest')
  latest.href='/projects/goqueue'
  latest.textContent='GoQueue ↗'
  document.querySelector('#latest-label').textContent='Currently building'
  fetch('/api/journal').then(r=>r.json()).then(data=>{
   const post=data.find(item=>item.kind==='post')
   if(!post||id!==sequence)return
   document.querySelector('#latest-label').textContent='Latest writing'
   latest.href='/blogs/'+post.id
   latest.textContent=post.title+' ↗'
  }).catch(()=>{})
 }
 if(page==='activity'||home){
  const scroller=document.querySelector('.scroll')
  scroller.scrollLeft=scroller.scrollWidth
 }
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  main.animate([{opacity:0,transform:'translateX(14px)'},{opacity:1,transform:'translateX(0)'}],{duration:330,easing:'cubic-bezier(.2,.7,.2,1)'})
 window.scrollTo(0,0)
 if(id>1)main.focus({preventScroll:true})
}
document.addEventListener('click',event=>{
 const a=event.target.closest('a')
 if(!a||a.origin!==location.origin||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||a.target||a.hasAttribute('download'))return
 if(!/^\/(projects(\/[a-z-]+)?|activity|now|blogs(\/[\w-]+)?|pictures|todo|dashboard(\/[a-z]+)?)?\/?$/.test(a.pathname))return
 event.preventDefault()
 history.pushState(null,'',a.href)
 show()
})
history.scrollRestoration='manual'
window.addEventListener('popstate',show)
show()
