// All records here are owner-only. The existing private post editor stays on /blogs/private.
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date())
const sections={
 tasks:['todo','Tasks','Task',[['priority','Priority',['Normal','High','Low']],['due','Deadline','date']]],
 journal:['diary','Journal','Entry title',[['date','Entry date','date'],['text','Journal entry','textarea']]],
 internships:['application','Internships','Company',[['role','Role','text'],['stage','Stage',['Saved','Applied','Assessment','Interview','Offer','Rejected','Withdrawn']],['date','Next deadline','date'],['url','Job link','url'],['text','Notes','textarea']]],
 dsa:['problem','DSA','Problem',[['topic','Topic','text'],['level','Difficulty',['Easy','Medium','Hard']],['stage','Progress',['To solve','Practising','Revision','Solved']],['url','Problem link','url'],['text','Approach & complexity','textarea']]],
 bookmarks:['bookmark','Bookmarks','Label',[['url','URL','url'],['text','Notes','textarea']]],
 habits:['habit','Habits','Daily habit',[]],
 notes:['note','Quick notes','Title',[['text','Note','textarea']]]
}
function parse(record){
 try{
  const data=JSON.parse(record.body)
  if(data&&typeof data==='object')return data
 }catch{}
 return {}
}
function safeURL(s){
 try{const u=new URL(s);if(['http:','https:'].includes(u.protocol))return u.href}catch{}
 return ''
}
export function dashboard({data,part,tools,list,save,remove,el,link,button}){
 const tab=Object.hasOwn(sections,part)?part:'tasks'
 const [kind,label,placeholder,fields]=sections[tab]
 const nav=el('div',undefined,'desk-tabs')
 for(const [slug,[type,name]] of Object.entries(sections)){
  const a=link(name,'/dashboard/'+slug)
  if(tab===slug)a.setAttribute('aria-current','page')
  nav.append(a)
 }
 nav.append(link('Private blogs →','/blogs/private'))
 const rows=data.filter(r=>r.kind===kind)
 const count=fn=>rows.filter(fn).length
 const stamp=today()
 const history=r=>Array.isArray(parse(r).days)?parse(r).days:[]
 const isDone=r=>kind==='habit'?history(r).includes(stamp):!!r.done
 const late=r=>!isDone(r)&&parse(r).due&&parse(r).due<stamp
 const rank=r=>({High:0,Low:2}[parse(r).priority]??1)
 if(kind==='todo')rows.sort((a,b)=>a.done-b.done||rank(a)-rank(b)||(parse(a).due||'9999').localeCompare(parse(b).due||'9999'))
 if(kind==='diary')rows.sort((a,b)=>(parse(b).date||'').localeCompare(parse(a).date||''))
 const summary={
  todo:count(r=>!r.done)+' open · '+count(late)+' overdue',
  problem:count(r=>parse(r).stage==='Solved')+' solved · '+count(r=>parse(r).stage==='Revision')+' for revision',
  application:count(r=>parse(r).stage==='Interview')+' interviewing · '+count(r=>parse(r).stage==='Offer')+' offers',
  habit:count(isDone)+' of '+rows.length+' today · '+stamp
 }
 const head=el('div',undefined,'bar')
 head.append(el('strong',label),el('small',summary[kind]||rows.length+' saved'))
 const panel=el('div')
 tools.append(nav,head,panel)
 function compose(record){
  const details=record?parse(record):{}
  const form=el('form',undefined,'desk-form')
  const controls={}
  for(const [id,name,type] of [['title',placeholder,'text'],...fields]){
   const label=el('label',name)
   const control=el(Array.isArray(type)?'select':type==='textarea'?'textarea':'input')
   if(Array.isArray(type))for(const value of type)control.append(new Option(value,value))
   else if(type==='textarea'){control.rows=5;control.maxLength=40000}
   else {control.type=type;control.maxLength=type==='url'?2000:180}
   if(id==='title'||type==='textarea')label.className='wide'
   control.required=id==='title'||id==='url'&&kind==='bookmark'||kind==='diary'||kind==='note'
   control.value=id==='title'?(record?.title||''):(details[id]??(kind==='diary'&&id==='date'?stamp:control.value))
   label.append(control)
   form.append(label)
   controls[id]=control
  }
  const submit=el('button',record?'Save changes':'Add')
  const actions=el('div',undefined,'wide')
  actions.append(submit,button('Cancel',start))
  form.append(actions)
  form.onsubmit=async e=>{
   e.preventDefault()
   const values=Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v.value.trim()]))
   const {title,...info}=values
   if(info.url&&!safeURL(info.url)){controls.url.focus();return alert('Use an https:// or http:// address.')}
   if(!title)return controls.title.focus()
   if(kind==='habit')info.days=record?history(record):[]
   submit.disabled=true
   try{await save({kind,title,body:JSON.stringify(info),done:!!record?.done,id:record?.id,revision:record?.revision})}
   finally{submit.disabled=false}
  }
  panel.replaceChildren(form)
  controls.title.focus()
 }
 function start(){panel.replaceChildren(button('+ New '+placeholder.toLowerCase(),()=>compose()))}
 start()
 if(!rows.length)list.append(el('p','Nothing saved here yet.'))
 for(const r of rows){
  const d=parse(r)
  const entry=el('div',undefined,'desk-item')
  const line=el('div',undefined,'desk-title')
  if(kind==='todo'||kind==='habit'){
   const check=el('input')
   check.type='checkbox'
   check.checked=isDone(r)
   check.setAttribute('aria-label','Complete '+r.title)
   check.onchange=async()=>{
    const done=check.checked
    check.disabled=true
    check.checked=!done
    const body=kind==='habit'?JSON.stringify({days:done?[...history(r),stamp]:history(r).filter(t=>t!==stamp)}):r.body
    try{await save({...r,done,body})}finally{check.disabled=false}
   }
   line.append(check)
  }
  const title=safeURL(d.url)?link(r.title+' ↗',safeURL(d.url)):el('b',r.title)
  if(title.href){title.target='_blank';title.rel='noopener noreferrer'}
  if(r.done)title.className='completed'
  line.append(title)
  entry.append(line)
  const tags=[d.priority,d.due&&((late(r)?'Overdue · ':'Due ')+d.due),d.role,d.date,d.topic,d.level,d.stage].filter(Boolean)
  if(kind==='habit'){
   const strip=el('div',undefined,'habit-strip')
   for(let i=6;i>=0;i--){
    const day=new Date(Date.parse(stamp)-i*86400000).toISOString().slice(0,10)
    const dot=el('span',day.slice(-2),history(r).includes(day)?'filled':'')
    dot.title=day+(dot.className?' · completed':' · pending')
    strip.append(dot)
   }
   entry.append(strip)
   tags.push(history(r).length+' days completed')
  }
  entry.append(el('small',tags.join(' · ')||r.created.slice(0,10),late(r)?'late':''))
  if(d.text)entry.append(el('p',d.text,'text'))
  entry.append(button('Edit',()=>compose(r)),remove(r))
  list.append(entry)
 }
}
