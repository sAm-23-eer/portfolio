import {writeFile} from 'node:fs/promises'
const username='sAm_1223'
async function load(year){
 const fields=year?'userCalendar(year:'+year+'){ submissionCalendar }':'submissionCalendar'
 const query='query userCalendar($username: String!){ matchedUser(username:$username){ '+fields+' } }'
 const res=await fetch('https://leetcode.com/graphql/',{
  method:'POST',headers:{'Content-Type':'application/json',Referer:'https://leetcode.com/u/'+username+'/'},
  body:JSON.stringify({query,variables:{username}}),signal:AbortSignal.timeout(15000)})
 if(!res.ok)throw Error('LeetCode HTTP '+res.status)
 const body=await res.json()
 const user=body.data?.matchedUser
 const calendar=user?.submissionCalendar??user?.userCalendar?.submissionCalendar
 if(!calendar)throw Error(body.errors?.[0]?.message || (user?'Missing calendar':'Profile not returned for '+username))
 const parsed=typeof calendar==='string'?JSON.parse(calendar):calendar
 if(!parsed||Array.isArray(parsed)||typeof parsed!=='object')throw Error('Invalid response')
 return parsed
}
const now=new Date(), days={}
try{
 const first=new Date(now.getTime()-364*86400000)
 const missingYears=[]
 let full
 try{
  full=await load()
  if(!Object.keys(full).length)throw Error('Empty rolling calendar')
 }catch(e){console.warn('Rolling calendar:',e.message);full=null}
 for(let year=now.getUTCFullYear();year>=first.getUTCFullYear();year--){
  let raw=full
  if(!raw){
   try{raw=await load(year)}
   catch(e){console.warn(year+':',e.message);missingYears.push(year);continue}
  }
  for(const [time,n] of Object.entries(raw)){
   if(!/^\d+$/.test(time)||!Number.isSafeInteger(n)||n<0)throw Error('Invalid calendar')
   const date=new Date(Number(time)*1000).toISOString().slice(0,10)
   if(date>=first.toISOString().slice(0,10)&&date<=now.toISOString().slice(0,10))days[date]=n
  }
  if(full)break
 }
 const total=Object.values(days).reduce((a,b)=>a+b,0)
 if(!total)throw Error('No submissions returned')
 await writeFile(new URL('./public/leetcode-calendar.json',import.meta.url),JSON.stringify({days,missingYears,asOf:now.toISOString().slice(0,10)}))
 console.log('Calendar saved:',total,'submissions. Ready to deploy.')
}catch(e){
 console.error('Calendar not updated:',e.message)
 process.exitCode=1
}
