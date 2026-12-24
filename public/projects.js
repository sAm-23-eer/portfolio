export const projects={
 sentinelai:{
  name:'SentinelAI',stack:'Go · Python · Prometheus · LangGraph · Docker',
  intro:'A local incident response lab. Break a payment API, follow the investigation and check the evidence behind a proposed fix.',
  problem:'A database timeout and a bad release can both push payment errors above 10%. The alert tells you customers are affected, but the next check depends on what failed.',
  flow:['Go payments','Prometheus','LangGraph','Incident report'],
  decision:'Prometheus waits for a sustained failure. A Python worker records each alert once and runs a graph that selects read-only checks. With an API key, a model chooses the next tool. Offline, explicit rules choose it. Both paths keep the raw evidence.',
  challenge:'A full pool explains why requests are waiting. It cannot tell us whether a connection leaked or a query is slow. The report recommends checks and leaves remediation to an engineer.',
  next:'Compare model and rule-based diagnoses on repeated trials. Add distributed traces to distinguish time spent waiting for a connection from time spent running a query.'
 },
 goqueue:{
  name:'GoQueue',stack:'Go · net/http · goroutines',
  intro:'An HTTP job queue that lets a client submit work and check its status while three workers process jobs in the background.',
  problem:'A five-second task would keep an ordinary synchronous HTTP request open for five seconds. GoQueue hands off the work and returns the new job ID once it has entered the queue.',
  flow:['POST /jobs','100-slot channel','3 workers','Job status'],
  decision:'The channel carries IDs. A mutex protects the job list. GET /jobs copies the list under the lock, then releases it before encoding JSON so a slow reader won’t hold up a worker.',
  challenge:'A full channel blocks new submissions. Job state lives in memory, so restarting the process clears the queue. The five-second delay simulates work.',
  next:'Add persistent storage, bounded retries and an explicit response for a full queue. Measure wait time separately from processing time.'
 },
 kenvy:{
  name:'kenvy',stack:'TypeScript · Hono · Cloudflare D1',
  intro:'An early prototype for keeping development, staging and production configuration in one place.',
  problem:'Copying environment files between machines makes it easy to run a local app with the wrong settings.',
  flow:['Client (planned)','Worker','Hono','D1 schema'],
  decision:'The repository starts with a Worker skeleton and database schema. The planned command-line client and web dashboard would use the same API.',
  challenge:'A staging key should never grant production access. Authentication, encryption and configuration endpoints are still planned. This prototype is not ready for real secrets.',
  next:'Build environment-scoped access controls and isolation tests before adding the pull command.'
 },
 fyrer:{
  name:'fyrer',stack:'Rust · Tokio · YAML',
  intro:'A command-line tool that starts several development servers with one command.',
  problem:'Working on a frontend, an API and a separate worker usually means keeping several terminal tabs in sync.',
  flow:['fyrer.yml','Install steps','Child processes','Prefixed logs'],
  decision:'Each service declares its own directory, startup command and environment variables. Concurrent processes share one log stream with a service name on each line.',
  challenge:'Watching generated files can trigger a restart loop. Ignore rules let the watcher skip build output and dependency directories.',
  next:'Add readiness checks so services can wait for a dependency to become available.'
 },
 batua:{
  name:'Batua',repo:'batua',stack:'React · Express · MongoDB · Chart.js',demo:'https://www.batua.site/',
  intro:'A personal finance dashboard for recording expenses and comparing spending across categories.',
  problem:'A long list of transactions makes it hard to see which category is eating into a monthly budget.',
  flow:['Expense form','Express API','MongoDB','Category charts'],
  decision:'The API stores individual expenses. Category filters and charts turn those records into a breakdown that can be traced back to purchases.',
  challenge:'An edit to a single transaction can affect several summaries at once. The chart and the list need to use the same filters.',
  next:'Add recurring expenses and month-by-month comparisons.'
 },
 jeelore:{
  name:'JeeLore',stack:'React · Tailwind CSS · Express · MongoDB',demo:'https://jeelore.hs.vc/',
  intro:'A JEE and NEET practice platform that pairs topic-based questions with a place to ask for help.',
  problem:'A student stuck on a concept needs both an explanation and a way to practise similar questions.',
  flow:['Topic selection','Express API','Question bank','Practice view'],
  decision:'Topic and difficulty filters narrow down practice sets. The doubt section gives students a separate route to ask questions.',
  challenge:'A usable practice session needs to stay focused even when students switch between browsing topics and asking for help.',
  next:'Link resolved questions to relevant practice sets and add a revision list.'
 },
 'retro-snake':{
  name:'Retro Snake',repo:'Retro-Snake',stack:'C++ · raylib',
  intro:'A desktop take on Snake, with keyboard controls, scoring and sound effects.',
  problem:'Smooth keyboard input has to work with a snake that moves one grid square at a time.',
  flow:['Arrow keys','Movement tick','Collision check','Frame & audio'],
  decision:'Grid positions make food and body collisions straightforward to compare. Raylib handles input, drawing and sound.',
  challenge:'The head, tail and food need a consistent update order, especially on a turn that also grows the snake.',
  next:'Add repeatable collision tests and a local high-score table.'
 }
}
let timer
export function clearProject(){
 clearInterval(timer)
 document.getElementById('case').replaceChildren()
}
export function renderProject(p){
 const root=document.getElementById('case')
 function add(tag,text,parent=root){
  const item=document.createElement(tag)
  item.textContent=text
  parent.append(item)
  return item
 }
 add('small',p.stack)
 add('p',p.intro).className='lead'
 const actions=add('div','')
 actions.className='links'
 add('a','GitHub ↗',actions).href='https://github.com/sAm-23-eer/'+(p.repo||p.name)
 if(p.demo)add('a','Project website ↗',actions).href=p.demo
 add('h2','01 / The problem')
 add('p',p.problem)
 add('h2','02 / Architecture')
 const flow=add('ol','')
 flow.className='flow'
 p.flow.forEach(step=>add('li',step,flow))
 add('p',p.decision)
 if(p.name==='SentinelAI'){
  const demo=add('div','')
  demo.className='simulation'
  add('small','Example investigation · illustrative data',demo)
  const traces=[
   ['Exhaust pool','503 responses · Database connection timeout','4 of 4 connections busy. Check long transactions and missing Close calls.'],
   ['Break release','500 responses · Currency encoding failed','Pool available. Compare the currency schema in v1.1 with the previous build.'],
   ['Delay provider','Requests succeed but take 2.3 seconds','Authorisation exceeds two seconds. Trace the provider call and check its timeout.']
  ]
  const buttons=add('div','',demo)
  const log=add('p','',demo),finding=add('p','',demo)
  finding.setAttribute('aria-live','polite')
  for(const [title,event,action] of traces){
   const b=add('button',title,buttons)
   b.onclick=()=>{log.textContent=event;finding.textContent=action}
  }
  log.textContent=traces[0][1]
  finding.textContent=traces[0][2]
 }
 if(p.name==='GoQueue'){
  const demo=add('div','')
  demo.className='simulation'
  add('small','Queue simulation · 5 seconds per job',demo)
  const workers=add('div','',demo)
  const slots=Array.from({length:3},()=>add('span','',workers))
  const status=add('p','',demo)
  status.setAttribute('aria-live','polite')
  const enqueue=add('button','+ Submit job',demo)
  const reset=add('button','Reset',demo)
  let count=0,done=0,waiting=[],running=[null,null,null]
  function tick(){
   const now=Date.now()
   slots.forEach((slot,i)=>{
    if(running[i]?.until<=now){done++;running[i]=null}
    if(!running[i]&&waiting.length)running[i]={id:waiting.shift(),until:now+5000}
    const job=running[i]
    slot.textContent='Worker '+(i+1)+' · '+(job?'#'+job.id+' ('+Math.ceil((job.until-now)/1000)+'s)':'idle')
    slot.classList.toggle('busy',!!job)
   })
   const msg=waiting.length+' waiting · '+done+' completed'
   if(status.textContent!==msg)status.textContent=msg
   enqueue.disabled=waiting.length>=100
  }
  enqueue.onclick=()=>{waiting.push(++count);tick()}
  reset.onclick=()=>{waiting=[];running.fill(null);count=done=0;tick()}
  tick()
  timer=setInterval(tick,250)
 }
 add('h2','03 / The challenge')
 add('p',p.challenge)
 add('h2','04 / Next steps')
 add('p',p.next)
 add('a','← All projects').href='/projects'
}
