import {writeFile} from 'node:fs/promises'
const username='sAm_1223'
async function load(year){
 const query='{ matchedUser(username:"'+username+'"){ userCalendar(year:'+year+'){ submissionCalendar } } }'
 const res=await fetch('https://leetcode.com/graphql/',{
  method:'POST',headers:{'Content-Type':'application/json',Referer:'https://leetcode.com/u/'+username+'/'},
  body:JSON.stringify({query}),signal:AbortSignal.timeout(15000)})
 if(!res.ok)throw Error('LeetCode HTTP '+res.status)
 const calendar=(await res.json()).data?.matchedUser?.userCalendar?.submissionCalendar
 if(!calendar)throw Error('Calendar unavailable for '+year)
 return JSON.parse(calendar)
}
const now=new Date(), days={}
try{
 const first=new Date(now.getTime()-364*86400000)
 for(let year=first.getUTCFullYear();year<=now.getUTCFullYear();year++){
  for(const [time,n] of Object.entries(await load(year))){
   if(!/^\d+$/.test(time)||!Number.isSafeInteger(n)||n<0)throw Error('Invalid calendar')
   const date=new Date(Number(time)*1000).toISOString().slice(0,10)
   if(date>=first.toISOString().slice(0,10)&&date<=now.toISOString().slice(0,10))days[date]=n
  }
 }
 const total=Object.values(days).reduce((a,b)=>a+b,0)
 if(!total)throw Error('No submissions returned')
 await writeFile(new URL('./public/leetcode-calendar.json',import.meta.url),JSON.stringify({days,asOf:now.toISOString().slice(0,10)}))
 console.log('Calendar saved:',total,'submissions. Ready to deploy.')
}catch(e){
 console.error('Calendar not updated:',e.message)
 process.exitCode=1
}
