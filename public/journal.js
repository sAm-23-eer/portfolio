import {ownerToken} from './owner.js'
const $=id=>document.getElementById(id)
const login=$('login'),access=$('access'),notice=$('notice'),tools=$('tools'),list=$('entries')
let key='',page='',part='',epoch=0,timer
const el=(tag,text,cls)=>{
 const n=document.createElement(tag)
 if(text!==undefined)n.textContent=text
 if(cls)n.className=cls
 return n
}
function button(text,fn){
 const b=el('button',text)
 b.type='button'
 b.onclick=fn
 return b
}
function link(label,path){
 const a=el('a',label)
 a.href=path
 return a
}
function reset(){
 epoch++
 tools.replaceChildren()
 list.replaceChildren()
 list.className=''
 notice.textContent=''
 login.hidden=true
 login.reset()
}
export function leaveJournal(){
 reset()
 page=''
 if($('viewer').open)$('viewer').close()
}
function lock(){
 key=''
 clearTimeout(timer)
 if(page)openJournal(page,part)
}
function touch(){
 clearTimeout(timer)
 if(key)timer=setTimeout(lock,30*60*1000)
}
document.addEventListener('keydown',touch)
document.addEventListener('pointerdown',touch)
window.addEventListener('pagehide',()=>{key='';leaveJournal()})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
let endpoint='/api/journal'
async function api(method='GET',data){
 const headers={'Content-Type':'application/json',Accept:'application/json'}
 if(key)headers.Authorization='Bearer '+key
 const send=()=>fetch(endpoint+(key?'?owner=1':''),{
  method,headers,body:JSON.stringify(data),cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)
 })
 let res=await send()
 if(method==='GET'&&[200,404].includes(res.status)&&!res.headers.get('content-type')?.includes('application/json')){
  endpoint='/api/entries'
  res=await send()
 }
 if(!res.headers.get('content-type')?.includes('application/json')){
  const hint=res.status===200?'Open the deployed site or run Wrangler instead of Live Server.':'Check Cloudflare Functions.'
  throw Error('Journal API returned HTTP '+res.status+' without JSON. '+hint)
 }
 const result=await res.json()
 if(!res.ok)throw Error(result.error||'Could not save. Please try again.')
 return result
}
access.onclick=()=>{
 if(key)return lock()
 login.hidden=!login.hidden
 if(!login.hidden)$('key').focus()
}
login.onsubmit=async e=>{
 e.preventDefault()
 const current=++epoch
 const password=$('key').value
 login.reset()
 try{
  const token=await ownerToken(password)
  if(current!==epoch)return
  key=token
 }catch(error){if(current===epoch)report(error);return}
 touch()
 openJournal(page,part)
}
function report(error){notice.textContent=error.message}
async function save(data,method='POST'){
 const current=epoch
 try{
  await api(method,data)
  if(current===epoch)openJournal(page,part)
 }catch(e){if(current===epoch)report(e)}
}
function remove(item){
 return button('Delete',()=>{
  if(confirm('Delete “'+item.title+'” permanently?'))save({id:item.id,revision:item.revision},'DELETE')
 })
}
function editor(kind,item={}){
 const current=epoch
 const form=el('form')
 const title=el('input')
 title.required=true
 title.maxLength=180
 title.placeholder={post:'Title',todo:'Add a task',photo:'Caption'}[kind]
 title.setAttribute('aria-label',title.placeholder)
 title.value=item.title||''
 form.append(title)
 const body=el('textarea'),file=el('input')
 const visible=kind==='photo'||(kind==='post'&&part!=='private')
 if(kind==='post'){
  body.placeholder='Write in plain text…'
  body.setAttribute('aria-label','Post text')
  body.required=true
  body.maxLength=50000
  body.rows=10
  body.value=item.body||''
  form.append(body,el('small',visible?'Public · anyone can read this':'Private · only visible when unlocked'))
 }
 if(kind==='photo'){
  file.type='file'
  file.accept='image/jpeg,image/png,image/webp'
  file.required=true
  file.setAttribute('aria-label','Choose picture')
  form.append(file,el('small','Public · photos are resized before upload.'))
 }
 const submit=el('button',kind==='todo'?'Add task':visible?'Publish':'Save privately')
 form.append(submit)
 if(kind==='post')form.append(button('Cancel',()=>openJournal(page,part)))
 form.onsubmit=async e=>{
  e.preventDefault()
  submit.disabled=true
  try{
   const content=kind==='photo'?await jpeg(file.files[0]):body.value
   if(current!==epoch)return
   if(visible&&!confirm('Publish this '+kind+' for everyone to see?'))return
   await save({id:item.id,revision:item.revision,kind,title:title.value,body:content,visible})
  }catch(error){if(epoch===current)report(error)}
  finally{submit.disabled=false}
 }
 tools.replaceChildren(form)
 if(kind==='post'){title.focus();form.scrollIntoView({block:'center'})}
}
async function jpeg(file){
 if(!file||file.size>20000000||!['image/jpeg','image/png','image/webp'].includes(file.type))
  throw Error('Choose a JPEG, PNG or WebP under 20 MB.')
 const img=await createImageBitmap(file)
 const canvas=el('canvas')
 const ratio=Math.min(1,1500/Math.max(img.width,img.height))
 canvas.width=Math.max(1,Math.round(img.width*ratio))
 canvas.height=Math.max(1,Math.round(img.height*ratio))
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
 img.close()
 for(const q of [.86,.72,.56]){
  const data=canvas.toDataURL('image/jpeg',q).split(',')[1]
  if(data.length<1400000)return data
 }
 throw Error('Choose a smaller picture.')
}
function photo(item){
 const fig=el('figure'),img=el('img'),view=$('viewer')
 img.src=item.id?endpoint+'?id='+encodeURIComponent(item.id):'/cat.webp'
 img.alt=item.title
 img.loading='lazy'
 const open=button('',()=>{
  const full=view.querySelector('img')
  full.src=img.src
  full.alt=item.title
  view.querySelector('p').textContent=item.title
  view.showModal()
 })
 open.append(img)
 fig.append(open,el('figcaption',item.title))
 if(key&&item.id)fig.append(remove(item))
 list.append(fig)
}
$('viewer').querySelector('button').onclick=()=>$('viewer').close()
function task(item){
 const row=el('div',undefined,'task'),box=el('input'),label=el('label')
 box.type='checkbox'
 box.checked=!!item.done
 box.onchange=()=>{
  const done=box.checked
  box.checked=!done
  save({...item,done})
 }
 label.append(box,document.createTextNode(item.title))
 row.append(label,remove(item))
 list.append(row)
}
function post(item,full){
 const article=el('article')
 article.append(el('small',item.created.slice(0,10)+' · '+Math.ceil(item.body.split(/\s+/).length/220)+' min read'))
 const h=el('h3')
 if(full||!item.visible)h.textContent=item.title
 else h.append(link(item.title+' →','/blogs/'+item.id))
 article.append(h)
 if(full||!item.visible)article.append(el('p',item.body,'text'))
 if(key){
  article.append(button('Edit',()=>editor('post',item)),button(item.visible?'Make private':'Publish',()=>{
   if(item.visible||confirm('Make this private post public?'))save({...item,visible:!item.visible})
  }),remove(item))
 }
 list.append(article)
}
export async function openJournal(next,sub){
 reset()
 page=next
 part=sub
 const current=epoch
 const privateView=page==='todo'||part==='private'
 $('tabs').hidden=page!=='blogs'
 for(const a of $('tabs').children)a.classList.toggle('active',a.pathname===(privateView?'/blogs/private':'/blogs'))
 access.textContent=key?'Lock':'Owner login'
 if(privateView&&!key){
  notice.textContent='Private · sign in to continue.'
  login.hidden=false
  access.hidden=true
  return
 }
 access.hidden=false
 notice.textContent='Loading…'
 try{
  const data=await api()
  if(current!==epoch)return
  notice.textContent=''
  if(page==='pictures'){
   if(key)editor('photo')
   list.className='gallery'
   const photos=data.filter(x=>x.kind==='photo')
   if(!photos.length)photo({title:'The night shift · A portfolio illustration'})
   photos.forEach(photo)
  }else if(page==='todo'){
   editor('todo')
   data.filter(x=>x.kind==='todo').sort((a,b)=>a.done-b.done).forEach(task)
   if(!list.childElementCount)notice.textContent='No tasks yet.'
  }else{
   const full=!!part&&!privateView
   if(key&&!full)tools.append(button(privateView?'Write a private post':'Write a public post',()=>editor('post')))
   if(full)tools.append(link('← All public posts','/blogs'))
   const posts=data.filter(x=>x.kind==='post'&&!!x.visible===!privateView&&(!full||x.id===part))
   posts.forEach(item=>post(item,full))
   if(!posts.length)notice.textContent=full?'Post unavailable.':privateView?'No private posts yet.':'No public posts yet.'
  }
 }catch(e){
  if(current!==epoch)return
  if(key){key='';access.textContent='Owner login';login.hidden=false}
  report(e)
  if(page==='pictures')photo({title:'The night shift · A portfolio illustration'})
 }
}
