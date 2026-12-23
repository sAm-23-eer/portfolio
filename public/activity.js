const select=document.querySelector('select'),grid=document.querySelector('#grid')
const output=document.querySelector('output'),profile=document.querySelector('#profile')
const stats=document.getElementById('lcStats')
const info=document.getElementById('dayInfo')
const streak=document.getElementById('streak')
const solved=document.getElementById('solved')
function stat(label,value){
 const item=document.createElement('div')
 const number=document.createElement('strong')
 number.textContent=value
 const name=document.createElement('small')
 name.textContent=label
 item.append(number,name)
 return item
}
async function showSolved(id){
 solved.textContent='Loading difficulty totals…'
 try{
  const res=await fetch('/api/solved',{signal:AbortSignal.timeout(13000)})
  if(!res.ok)throw Error()
  const {Easy,Medium,Hard}=await res.json()
  if(id!==version)return
  solved.replaceChildren(stat('Solved · all time',Easy+Medium+Hard),stat('Easy',Easy),stat('Medium',Medium),stat('Hard',Hard))
 }catch{if(id===version)solved.textContent='Difficulty totals unavailable'}
}
function inspectDay(cell,index){
 cell.tabIndex=index===364?0:-1
 cell.setAttribute('aria-label',cell.title)
 const show=()=>{
  info.textContent=cell.title
  info.hidden=false
  const rect=cell.getBoundingClientRect()
  info.style.left=Math.max(8,Math.min(innerWidth-info.offsetWidth-8,rect.left-info.offsetWidth/2))+'px'
  info.style.top=(rect.top>55?rect.top-info.offsetHeight-6:rect.bottom+6)+'px'
 }
 cell.onfocus=cell.onpointerenter=cell.onclick=show
 cell.onblur=cell.onpointerleave=()=>{info.hidden=true}
 cell.onkeydown=e=>{
  const step={ArrowRight:7,ArrowLeft:-7,ArrowUp:-1,ArrowDown:1}[e.key]
  if(e.key==='Escape')info.hidden=true
  if(!step)return
  e.preventDefault()
  const next=grid.querySelectorAll('i')[index+step]
  if(next){cell.tabIndex=-1;next.tabIndex=0;next.focus()}
 }
}
if(typeof window!=='undefined'){
 const hide=()=>{info.hidden=true}
 window.addEventListener('scroll',hide,true)
 document.addEventListener('pointerdown',hide)
}
let version=0
async function refresh(){
 const current=++version,source=select.value,lc=source==='leetcode'
 profile.href=lc?'https://leetcode.com/u/sA_mer/':'https://github.com/sAm-23-eer'
 profile.textContent=(lc?'sA_mer':'sAm-23-eer')+' ↗'
 output.textContent='Loading…'
 grid.replaceChildren()
 info.hidden=true
 stats.hidden=!lc
 streak.replaceChildren()
 if(lc)showSolved(current)
 try{
  let data,asOf,missing=[]
  try{
   const res=await fetch('/api/activity?source='+source,{signal:AbortSignal.timeout(6000)})
   if(!res.ok)throw Error()
   data=await res.json()
  }catch(error){
   if(!lc)throw error
   const saved=await fetch('/leetcode-calendar.json')
   if(!saved.ok)throw error
   const snapshot=await saved.json()
   data=snapshot.days
   asOf=snapshot.asOf
   missing=snapshot.missingYears||[]
  }
  if(current!==version)return
  let sum=0,lastMonth=-1,run=0,best=0,active=0
  const today=asOf?Date.parse(asOf):Date.now(),start=new Date(today-364*86400000).getUTCDay()
  for(let i=0;i<365;i++){
   const date=new Date(today-(364-i)*86400000),key=date.toISOString().slice(0,10)
   const count=Number(data[key]||0),col=1+Math.floor((start+i)/7)
   sum+=count
   if(date.getUTCMonth()!==lastMonth && col<=51 && (date.getUTCDate()<12)){
    lastMonth=date.getUTCMonth()
    const label=document.createElement('small')
    label.textContent=date.toLocaleString('en',{month:'short',timeZone:'UTC'})
    label.style.gridArea='1 / '+col
    grid.append(label)
   }
   const cell=document.createElement('i')
   cell.style.gridArea=(date.getUTCDay()+2)+' / '+col
   cell.style.background=['#302e2b','#595550','#88847d','#bbb6ac','#f1ebdf'][count>9?4:count>5?3:count>2?2:count?1:0]
   cell.title=key+' · '+count+(lc?' submissions':' contributions')
   if(missing.includes(date.getUTCFullYear())){
    cell.title=key+' · data unavailable'
    cell.style.background='repeating-linear-gradient(45deg,#242321 0 2px,#686560 2px 3px)'
   }
   if(lc){
    if(count>0){active++;run++;best=Math.max(run,best)}
    else if(i!==364)run=0
    inspectDay(cell,i)
   }
   grid.append(cell)
  }
  if(lc&&!missing.length)streak.replaceChildren(stat('Active days · 365d',active),stat('Current streak',run+'d'),stat('Longest · 365d',best+'d'))
  output.textContent=(missing.length?'Partial · '+missing.join(', ')+' unavailable · ':'')+sum.toLocaleString()+(lc?' submissions':' contributions')+(asOf?' · as of '+asOf:'')
  grid.parentElement.scrollLeft=grid.scrollWidth
 }catch{
  if(current===version)output.textContent='Activity unavailable · see profile below'
 }
}
select.onchange=refresh
refresh()

