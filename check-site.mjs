const root='https://sameerbharti.pages.dev'
for(const path of ['/api/journal','/api/journal?owner=1','/api/activity?source=github']){
 try{
  const r=await fetch(root+path,{headers:{Accept:'application/json','Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000)})
  const json=r.headers.get('content-type')?.includes('application/json')
  const data=json?await r.json():null
  const ok=path.includes('owner=1')?r.status===401&&json:r.ok&&json&&(path.includes('activity')||Array.isArray(data))
  console.log(path,r.status,json?'JSON':'non-JSON',ok?'OK':'CHECK')
  if(!ok)process.exitCode=1
 }catch(e){console.error(path,e.message);process.exitCode=1}
}
