const username='sA_mer'
async function read(url,options={}){
 const res=await fetch(url,{...options,signal:AbortSignal.timeout(5500)})
 if(!res.ok)throw Error()
 return res.json()
}
function validate(counts){
 const result={}
 for(const level of ['Easy','Medium','Hard']){
  const n=counts[level]
  if(!Number.isSafeInteger(n)||n<0)throw Error()
  result[level]=n
 }
 return result
}
async function totals(){
 try{
  const res=await read('https://leetcode.com/graphql/',{
   method:'POST',headers:{'Content-Type':'application/json',Referer:'https://leetcode.com/u/'+username+'/'},
   body:JSON.stringify({query:'query solved($username:String!){matchedUser(username:$username){submitStatsGlobal{acSubmissionNum{difficulty count}}}}',variables:{username}})
  })
  const rows=res.data.matchedUser.submitStatsGlobal.acSubmissionNum
  return validate(Object.fromEntries(rows.map(r=>[r.difficulty,r.count])))
 }catch{
  const data=await read('https://alfa-leetcode-api.onrender.com/'+username+'/solved')
  return validate({Easy:data.easySolved,Medium:data.mediumSolved,Hard:data.hardSolved})
 }
}
export async function onRequestGet({request,waitUntil}){
 const cache=caches.default
 const hit=await cache.match(request)
 if(hit)return hit
 try{
  const response=Response.json(await totals(),{headers:{'Cache-Control':'public,max-age=3600'}})
  waitUntil(cache.put(request,response.clone()))
  return response
 }catch{return Response.json(null,{status:502})}
}
