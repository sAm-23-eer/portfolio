const select=document.querySelector('select'),grid=document.querySelector('#grid')
const output=document.querySelector('output'),profile=document.querySelector('#profile')
let version=0
async function refresh(){
 const current=++version,source=select.value,lc=source==='leetcode'
 profile.href=lc?'https://leetcode.com/u/sAm_1223/':'https://github.com/sAm-23-eer'
 profile.textContent=(lc?'sAm_1223':'sAm-23-eer')+' ↗'
 output.textContent='Loading…'
 grid.replaceChildren()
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
  let sum=0,lastMonth=-1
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
   grid.append(cell)
  }
  output.textContent=(missing.length?'Partial · '+missing.join(', ')+' unavailable · ':'')+sum.toLocaleString()+(lc?' submissions':' contributions')+(asOf?' · as of '+asOf:'')
  grid.parentElement.scrollLeft=grid.scrollWidth
 }catch{
  if(current===version)output.textContent='Activity unavailable · see profile below'
 }
}
select.onchange=refresh
refresh()
