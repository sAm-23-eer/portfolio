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
  const res=await fetch('/api/activity?source='+source)
  if(!res.ok)throw Error()
  const data=await res.json()
  if(current!==version)return
  let sum=0,lastMonth=-1
  const today=Date.now(),start=new Date(today-364*86400000).getUTCDay()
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
   grid.append(cell)
  }
  output.textContent=sum.toLocaleString()+(lc?' submissions':' contributions')
  grid.parentElement.scrollLeft=grid.scrollWidth
 }catch{
  if(current===version)output.textContent='Activity unavailable · see profile below'
 }
}
select.onchange=refresh
refresh()
