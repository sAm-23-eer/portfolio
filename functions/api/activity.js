async function get(url,options={}){
 const response=await fetch(url,{...options,signal:AbortSignal.timeout(7000)})
 if(!response.ok) throw Error('Provider unavailable')
 return response.json()
}
function calendar(raw){
 const days=typeof raw==='string'?JSON.parse(raw):raw
 if(!days || typeof days!=='object'||Array.isArray(days))throw Error()
 return Object.fromEntries(Object.entries(days).map(([stamp,n])=>{
  if(!/^\d+$/.test(stamp)||!Number.isSafeInteger(n)||n<0)throw Error()
  return [new Date(Number(stamp)*1000).toISOString().slice(0,10),n]
 }))
}
async function leetcode(){
 try{
 const result=await get('https://leetcode.com/graphql/',{
  method:'POST',headers:{'Content-Type':'application/json',Referer:'https://leetcode.com/u/sAm_1223/'},
  body:JSON.stringify({query:'{ matchedUser(username:"sAm_1223"){ userCalendar { submissionCalendar } } }'})
 })
 return calendar(result.data.matchedUser.userCalendar.submissionCalendar)
 }catch{
  try{
   const rolling=await get('https://leetcode.com/graphql/',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({query:'{ matchedUser(username:"sAm_1223"){ submissionCalendar } }'})
   })
   return calendar(rolling.data.matchedUser.submissionCalendar)
  }catch{}
  const backup=await get('https://alfa-leetcode-api.onrender.com/sAm_1223/calendar')
  return calendar(backup.submissionCalendar ?? backup.userCalendar?.submissionCalendar ?? backup.data?.matchedUser?.userCalendar?.submissionCalendar)
 }
}
async function github(){
 const data=await get('https://github-contributions-api.jogruber.de/v4/sAm-23-eer?y=last')
 if(!data.contributions.length) throw Error()
 return Object.fromEntries(data.contributions.map(d=>[d.date,d.count]))
}
export async function onRequestGet({request,waitUntil}){
 const source=new URL(request.url).searchParams.get('source')
 if(!['leetcode','github'].includes(source)) return new Response(null,{status:400})
 const cache=caches.default
 const hit=await cache.match(request)
 if(hit)return hit
 try{
  const days=await (source==='leetcode'?leetcode():github())
  const response=Response.json(days,{headers:{'Cache-Control':'public,max-age=3600'}})
  waitUntil(cache.put(request,response.clone()))
  return response
 }catch{return Response.json(null,{status:502})}
}
