const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
function clock(){for(const t of all('time'))t.textContent=new Date().toLocaleTimeString('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})}
clock();setInterval(clock,15000)
document.querySelector('nav').hidden=false
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},get=k=>{try{return localStorage.getItem(k)}catch{}}
function theme(on){document.documentElement.classList.toggle('dark',on);$('#theme').setAttribute('aria-pressed',on)}
theme(get('mode')?get('mode')==='night':matchMedia('(prefers-color-scheme:dark)').matches)
$('#theme').onclick=()=>{const dark=!document.documentElement.classList.contains('dark');theme(dark);draw();save('mode',dark?'night':'day')}
let sound=false,ctx
function tone(freq,volume=.043,duration=.1,delay=0){
 if(!sound||!window.AudioContext)return
 ctx??=new AudioContext()
 if(ctx.state==='suspended')ctx.resume()
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain()
 o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.79,t+duration);g.gain.setValueAtTime(.0001,t)
 g.gain.exponentialRampToValueAtTime(volume,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+duration)
}
$('#sound').onclick=e=>{sound=!sound;e.currentTarget.setAttribute('aria-pressed',sound);e.currentTarget.title=sound?'Mute sound effects':'Enable sound effects';tone(800,.04,.16,.06)}
document.addEventListener('click',e=>{if(e.target.closest('summary,a,button')&&!e.target.closest('#play'))tone(e.target.closest('summary')?550:425)})
let timeout
function notice(msg){$('#notice').textContent=msg;clearTimeout(timeout);timeout=setTimeout(()=>$('#notice').textContent='',1800)}
const email=$('footer a').href.slice(7)
async function copy(value,message){try{await navigator.clipboard.writeText(value);notice(message);tone(832,.035,.14,.06)}catch{window.prompt('Copy this text',value)}}
$('#copy').onclick=()=>copy(email,'Email address copied')
$('#copyAll').onclick=()=>copy($('#text pre').textContent,'Profile copied')
const calendar=$('#calendar')
function renderGraph(data){
 if(!/^[0-4]{364,371}$/.test(data.levels)||!Number.isInteger(data.total))return
 const date=new Date(data.through+'T00:00:00Z')
 if(!Number.isFinite(date.getTime()))return
 const start=(date.getUTCDay()+1+7-data.levels.length%7)%7
 const cols=Math.ceil((data.levels.length+start)/7)
 calendar.style.gridTemplateColumns='repeat('+cols+',1fr)'
 calendar.replaceChildren(...Array.from(data.levels,(v,i)=>{
  const square=document.createElement('i')
  square.dataset.level=v;square.style.gridRow=1+(i+start)%7;square.style.gridColumn=1+Math.floor((i+start)/7)
  square.style.setProperty('--delay',Math.floor((i+start)/7)*9+'ms')
  return square
 }))
 $('#caption').textContent=data.total.toLocaleString('en-US')+' contributions · year to '+date.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
}
const snapshot={"total": 473, "through": "2026-12-13", "levels": "01000110211320221100001111110011000011110000123110000201114324212111111110111100011011110000000010211321030213200100100141100000002100000011113200112100011101121102100000000100110020020001010010110011110011101001100010000111211111221111103110111110100011121021110111000020000011010110000000100100000032010001000000000000001000000000100000000000000000000000000000141"}
renderGraph(snapshot)
if(location.protocol.startsWith('http'))fetch('/activity').then(r=>r.json()).then(d=>{if(d.through>=snapshot.through)renderGraph(d)}).catch(()=>{})
let tapped
for(const a of all('.hint')){
 const tip=a.querySelector('.tip')
 function position(){
 if(a.closest('.identity'))return
 a.classList.add('measuring');tip.classList.remove('below')
 const b=a.getBoundingClientRect(),x=b.left+b.width/2,w=tip.offsetWidth/2
 tip.style.setProperty('--shift',Math.max(10+w-x,Math.min(innerWidth-10-w-x,0))+'px')
 tip.classList.toggle('below',b.top<tip.offsetHeight+18);a.classList.remove('measuring')
 }
 function show(){
  for(const other of all('.hint.active'))if(other!==a)other.classList.remove('active')
  position();a.classList.add('active')
 }
 a.onpointerenter=e=>{if(e.pointerType==='mouse'){show();tone(750+all('.hint').indexOf(a)*42,.015,.06)}}
 a.onpointerleave=e=>{if(e.pointerType==='mouse'&&!a.matches(':focus-visible'))a.classList.remove('active')}
 a.onfocus=()=>{if(a.matches(':focus-visible'))show()}
 a.onblur=()=>{if(!a.closest('.identity')||!matchMedia('(pointer:coarse)').matches)a.classList.remove('active')}
 a.onpointerdown=e=>{if(a.closest('.identity')&&e.pointerType==='touch'&&a.classList.contains('active'))a.dataset.dismiss='yes';tapped=e.pointerType==='touch'&&a.tagName==='A'&&!a.classList.contains('active')?a:null}
 a.addEventListener('click',e=>{
  if(a.dataset.dismiss){delete a.dataset.dismiss;a.classList.remove('active');return}
  if(tapped===a&&e.detail!==0){tapped=null;e.preventDefault();e.stopImmediatePropagation();show();return}
  if(a.matches('.west')){
   const punched=a.classList.contains('active')&&a.getAttribute('aria-pressed')==='true'
   a.setAttribute('aria-pressed',String(!punched))
   a.setAttribute('aria-label',punched?'West Bengal, punch a Kolkata tram ticket':'West Bengal. Nomoshkar! Hello from Kolkata. Reset ticket')
   if(!punched){tone(245,.04,.05);tone(920,.025,.13,.075)}
  }
  if(a.tagName==='BUTTON'&&a.id!=='copy')show()
  if(a.id==='copy'){show();a.classList.add('sent');setTimeout(()=>a.classList.remove('sent'),800)}
 })
}
// Closing the mobile header on pointerdown moves the intended tap target before click.
document.addEventListener('click',e=>{for(const a of all('.hint.active'))if(!a.contains(e.target))a.classList.remove('active')},true)
document.addEventListener('keydown',e=>{if(e.key==='Escape'){for(let a of all('.active'))a.classList.remove('active');if(!$('#text').hidden)mode(false)}})

function mode(on){$('#human').hidden=on;$('#text').hidden=!on;$('#machine').setAttribute('aria-pressed',on);$('#person').setAttribute('aria-pressed',!on);if(on)pause()}
$('#machine').onclick=()=>mode(true);$('#person').onclick=()=>mode(false)
const tabs=all('.tabs > button')
function select(i){tabs.forEach((b,j)=>{b.setAttribute('aria-pressed',i===j);$('#group'+j).hidden=i!==j})}
tabs.forEach((b,i)=>b.onclick=()=>select(i));select(0);$('.tabs').hidden=false

// Both layouts share the same native details and project links.
const layoutButtons=all('.layouts button')
function setLayout(view){
 document.documentElement.classList.toggle('gallery',view==='grid')
 layoutButtons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view))
}
layoutButtons.forEach(b=>b.onclick=()=>{
 hidePrint()
 setLayout(b.dataset.view)
 save('project-view',b.dataset.view)
})
setLayout(get('project-view')==='list'?'list':'grid')

const replays={
 deplozen:'<span class="bar"><i></i> Deplozen <em>main</em></span><span class="build"><span>$ git push origin main</span><span>Missing dependency · fastapi</span></span><span class="fix">AI Doctor → Add fastapi to requirements.txt</span><span class="running">● Workspace running</span>',
 localmind:'<span class="bar"><i></i> LocalMind <em>Offline</em></span><span class="ask">Can you work in airplane mode?</span><span class="answer">Yes. I run on your phone.</span>'
}
for(const row of all('article')){
 const mascot=row.querySelector('.mascot')
 const tile=document.createElement('span')
 tile.className='tile'
 tile.setAttribute('aria-hidden','true')
 mascot.replaceWith(tile)
 tile.append(mascot)
 const preview=document.createElement('span')
 preview.className='cover'
 if(row.dataset.shot){
  const shot=row.querySelector('.story img').cloneNode()
  shot.alt=''
  preview.append(shot)
 }else{
  preview.classList.add('simulation')
  preview.innerHTML=replays[row.id]
 }
 tile.append(preview)
}

if(location.hash==='#deplozen')$('#deplozen details').open=true

// Kolkata Dash. All distances and speeds use the same logical canvas units.
const play=$('#play'),canvas=$('canvas'),c=canvas.getContext('2d')
let w,paint='#ffb51b',phase='ready',best=Number(get('taxi-best'))||0,score=0,travel=0,y=0,v=0,last=0,cone=430,passed=false,frame
function rect(x,y,width,height,tint){c.fillStyle=tint;c.fillRect(Math.round(x),Math.round(y),width,height)}
function disc(x,y,r,tint){c.fillStyle=tint;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function draw(){
 const night=document.documentElement.classList.contains('dark')
 const ink=night?'#080e1b':'#203458',light='#fafdff',building=night?'#32405c':'#dce8fa'
 rect(0,0,w,168,night?'#1c263c':'#eff5ff')
 if(night){
  for(let n=0;n<22;n++)rect((n*131)%w,9+(n*47)%85,1.5,1.5,'#8397bc')
  disc(w*.78,80,20,'#ffe1a4');disc(w*.78+8,74,18,'#1c263c')
 }else disc(w*.78,80,23,'#ffda86')
 for(let i=0;i<33;i++){
 const x=i*26-(travel*.12)%26,h=12+((i+Math.floor(travel*.12/26))*17)%31
 rect(x,129-h,23,h,building);rect(x+5,124-h,10,6,building)
 for(let j=0;j<3;j++)rect(x+4+j*6,134-h,3,5,night?((Math.floor(travel*.12/26)+i+j)%3?'#506180':'#ebc580'):'#f3f7ff')
 }
 rect(0,129,w,39,night?'#253047':'#d0def2');rect(0,129,w,2,night?'#697b99':'#829bbb')
 for(let x=-travel%36;x<w;x+=36)rect(x,148,19,3,night?'#7989a6':light)
 // striped traffic cone
 for(let j=0;j<23;j++){let r=2+Math.floor(j/3);rect(cone+10-r,110+j,2*r,1,j>7&&j<13?light:'#eb623a')}
 rect(cone,133,21,4,ink)
 c.save();c.globalAlpha=.18-y*.0016;c.fillStyle=ink;c.beginPath();c.ellipse(73,138,26-y*.13,3,0,0,Math.PI*2);c.fill();c.restore()
 if(flash>0){c.save();c.globalAlpha=Math.min(1,flash*5);c.font='bold 14px Arial';c.fillStyle=night?'#8bf2b7':'#136249';c.fillText('+1',113,45+flash*40);c.restore()}
 c.save();c.translate(73,Math.round(121-y));c.rotate(-v*.00024);c.translate(-25,16)
 rect(9,-28,30,16,ink);rect(12,-31,24,5,ink);rect(12,-28,24,13,paint)
 rect(13,-25,9,9,light);rect(25,-25,10,9,light);rect(0,-17,50,12,ink);rect(3,-20,41,14,ink);rect(2,-15,46,8,paint);rect(5,-18,37,10,paint);rect(45,-14,4,4,light);rect(18,-35,10,4,ink);rect(20,-34,6,2,paint)
 for(let x of [10,39]){disc(x,-6,6,ink);disc(x,-6,2,light)}
 c.restore()
}
function fit(){w=play.clientWidth<480?410:656;canvas.width=w*2;canvas.height=336;c.scale(2,2);if(phase==='ready')cone=w-64;draw()}
const baseSpeed=224,maxSpeed=322
let speed=baseSpeed,buffer=0,flash=0
function label(s){
 $('#play span').textContent=s
 $('#points').textContent='Best '+best+'  ·  Score '+score
 $('#pace').textContent='Level '+Math.min(6,1+Math.floor(score/5))
}
function pause(){if(phase==='run'){phase='paused';cancelAnimationFrame(frame);label('Paused · Tap to resume')}}
function lift(){
 // Advance the first few pixels synchronously so a press is visible before release.
 y=6;v=547;buffer=0;draw();tone(680,.047,.12)
}
function step(t){
 if(phase!=='run')return
 const dt=Math.max(0,Math.min(.06,(t-last)/1000));last=Math.max(t,last)
 // The first three cones stay at cruising speed. Each subsequent point
 // adds at most four units/s, eased in over time, capped at 1.44x.
 const target=Math.min(maxSpeed,baseSpeed+Math.max(0,score-3)*4)
 speed+=(target-speed)*(1-Math.exp(-dt*1.1))
 travel+=dt*speed;cone-=dt*speed
 buffer=Math.max(0,buffer-dt);flash=Math.max(0,flash-dt)
 if(y>0){
  const gravity=v>0?2240:1140; y=Math.max(0,y+v*dt-gravity*dt*dt/2);v-=gravity*dt
  if(!y){v=0;if(buffer>0)lift()}
 }
 draw()
 const dx=Math.abs(cone+10-73)
 if(dx<26&&y<Math.min(22,(26-dx)*3)){
  phase='over';tone(160,.06,.28);label('Score '+score+' · Play again');return
 }
 if(!passed&&cone+20<48){
  passed=true;score++;flash=.36
  if(score>best){best=score;save('taxi-best',best)}
  label('');tone(984);if(score%5===0&&score<=25)tone(1250,.04,.18,.09)
 }
 if(cone< -22){cone=w+Math.random()*45;passed=false}
 frame=requestAnimationFrame(step)
}
function jump(){
 play.focus({preventScroll:true})
 if(phase!=='run'){
  if(phase!=='paused'){score=travel=y=v=buffer=flash=0;speed=baseSpeed;cone=Math.min(w-48,422);passed=false}
  phase='run';last=performance.now();label('');frame=requestAnimationFrame(step)
 }
 if(!y)lift()
 else if(v<0)buffer=.105
}
play.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.preventDefault();jump()}}
play.onclick=e=>{if(e.detail===0)jump()}
play.onkeydown=e=>{if(['Space','ArrowUp','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)jump()}}

play.onblur=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
new IntersectionObserver(es=>{if(!es[0].isIntersecting)pause()}).observe(play)
for(let b of all('.colors button'))b.onclick=()=>{paint=b.style.getPropertyValue('--paint');for(let x of all('.colors button'))x.setAttribute('aria-pressed',x===b);draw()}
window.addEventListener('resize',()=>{pause();fit()});fit();label('Tap or press Space to start')
document.querySelector('#game').hidden=false;fit()

// Project prints sit outside the reading column on wider screens.
const peek=$('#peek')
let showing,previewTimer,lastNote=-Infinity
const pitches=[392,440,523,587,659,784]
function note(index,volume=.012){
 const t=performance.now()
 if(!sound||phase==='run'||t-lastNote<210)return
 lastNote=t
 tone(pitches[index%pitches.length],volume,.18)
}
function hidePrint(){
 clearTimeout(previewTimer)
 showing=null
 peek.hidden=true
}
function showPrint(row,keyboard=false){
 hidePrint()
 if(row.querySelector('details').open)return
 if(document.documentElement.classList.contains('gallery')){note(all('article').indexOf(row));return}
 const src=row.dataset.shot
 if(!src&&row.id!=='deplozen')return
 showing=row
 previewTimer=setTimeout(async()=>{
  if(src){
   const image=peek.querySelector('img')
   peek.className=''
   image.src=src
   try{await image.decode()}catch{return}
   if(showing!==row)return
   peek.querySelector('b').textContent=row.querySelector('strong').textContent
  }else{
   peek.className='replay'
   if(!peek.querySelector('.deplozen')){
    const replay=document.createElement('div')
    replay.className='deplozen active'
    replay.append($('#jump .tip').cloneNode(true))
    peek.append(replay)
   }
  }
  const r=row.querySelector('summary').getBoundingClientRect()
  if(r.bottom<0||r.top>innerHeight)return hidePrint()
  peek.hidden=false
  const w=peek.offsetWidth,h=peek.offsetHeight
  const side=innerWidth-r.right>w+35
  const x=side?r.right+19:Math.max(14,r.right-w-9)
  const y=side?r.top+(r.height-h)/2:r.top>h+24?r.top-h-14:r.bottom+15
  peek.style.left=x+'px'
  peek.style.top=Math.max(12,Math.min(y,innerHeight-h-13))+'px'
  note(all('article').indexOf(row))
 },keyboard?0:115)
}
for(const row of all('article')){
 const summary=row.querySelector('summary')
 summary.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')showPrint(row)})
 summary.addEventListener('pointerleave',()=>{if(showing===row)hidePrint()})
 summary.addEventListener('focus',()=>{if(summary.matches(':focus-visible'))showPrint(row,true)})
 summary.addEventListener('blur',hidePrint)
 summary.addEventListener('click',hidePrint)
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')hidePrint()})
document.addEventListener('scroll',hidePrint,{passive:true})
window.addEventListener('resize',hidePrint)
const passages=all('.tabs,#game,footer')
let previousScroll=scrollY
const chimes=new IntersectionObserver(entries=>{
 const distance=Math.abs(scrollY-previousScroll)
 if(distance>80&&$('#text').hidden){
  const item=entries.find(entry=>entry.isIntersecting)
  if(item)note(passages.indexOf(item)+1,.009)
 }
 previousScroll=scrollY
},{rootMargin:'0px 0px -15% 0px'})
passages.forEach(section=>chimes.observe(section))
