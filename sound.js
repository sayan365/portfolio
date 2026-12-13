// Tiny Foley kit. Everything is synthesized locally, including the noise textures.
const audioKit = (() => {
 const toggle = document.querySelector('#sound')
 const Audio = window.AudioContext || window.webkitAudioContext
 let enabled = true, ctx, master, noise, lastHover = -Infinity, lastAction = -Infinity
 try { enabled = localStorage.getItem('sfx') !== 'off' } catch {}
 const audible = () => enabled && ctx?.state === 'running'
 let pending
 function status(){
  const live = !!audible()
  if(live && pending){
   const {name,at}=pending
   pending=null
   if(performance.now()-at<250)play(name)
  }
  toggle.setAttribute('aria-pressed',live)
  toggle.title = !Audio ? 'Audio unavailable' : live ? 'Mute sound effects' : 'Enable sound effects'
 }
 function prepare(){
  if(!enabled || !Audio || ctx)return
  try{
   ctx = new Audio({latencyHint:'interactive'})
   master = ctx.createGain()
   master.gain.value = .48
   master.connect(ctx.destination)
   noise = ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.55),ctx.sampleRate)
   const data = noise.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   ctx.onstatechange = status
  }catch{ctx=null}
  status()
 }
 function unlock(e){
  if(!enabled || e.target.closest?.('#sound') || e.repeat)return
  prepare()
  if(ctx && ctx.state !== 'running')ctx.resume().then(status,status)
 }
 // A browser may suspend the context until a trusted gesture.
 if(Audio && enabled)prepare()
 toggle.disabled = !Audio
 status()
 for(const event of ['pointerdown','pointerup','keydown','click'])document.addEventListener(event,unlock,true)
 toggle.onclick = () => {
  pending=null
  enabled = !audible()
  try{localStorage.setItem('sfx',enabled?'on':'off')}catch{}
  if(enabled)prepare()
  if(!ctx)return
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(enabled ? .48 : 0,ctx.currentTime,.005)
  if(enabled)ctx.resume().then(()=>{status();play('on')},status)
  status()
 }

 // A voice is a pitched oscillator or a swept band of filtered noise.
 function voice(type,from,to,length,level,delay=0,attack=.004){
  const start=ctx.currentTime+delay, end=start+length
  const env=ctx.createGain()
  let source, pitch
  if(type==='air'){
   source=ctx.createBufferSource()
   source.buffer=noise
   const filter=ctx.createBiquadFilter()
   filter.type='bandpass'
   filter.Q.value=1.2
   pitch=filter.frequency
   source.connect(filter).connect(env)
  }else{
   source=ctx.createOscillator()
   source.type=type
   pitch=source.frequency
   source.connect(env)
  }
  pitch.setValueAtTime(from,start)
  pitch.exponentialRampToValueAtTime(to,end)
  env.gain.setValueAtTime(0,start)
  env.gain.linearRampToValueAtTime(level,start+attack)
  env.gain.exponentialRampToValueAtTime(.00001,end)
  env.connect(master)
  source.start(start)
  source.stop(end)
 }
 const air=(...args)=>voice('air',...args)
 const glide=(...args)=>voice('sine',...args)
 function wood(f,d=0){
  voice('triangle',f,f*.67,.085,.078,d)
  air(2300,650,.042,.105,d)
 }
 function keys(count,gap=.042,base=430){
  for(let i=0;i<count;i++)wood(base*[1,.72,1.24,.88][i%4],i*gap)
 }
 function pluck(f,d=0,v=.06){
  glide(f,f,.34,v,d)
  glide(f*2.01,f*2,.12,v*.27,d)
 }
 function shutter(){
  air(3700,650,.075,.16)
  wood(255);wood(440,.064)
  air(1200,4400,.061,.11,.057)
 }
 function engine(){
  voice('triangle',96,265,.36,.085,0,.074)
  voice('triangle',99,269,.36,.06,0,.074)
  air(310,960,.31,.13,0,.066)
 }
 function leaf(){air(1400,4800,.16,.066,0,.034);air(4800,1100,.17,.048,.074,.021)}
 const effects={
  college:()=>{leaf();air(3600,2100,.14,.052,.12,.027)},
  office:()=>{wood(350);wood(540,.13)},
  frontend:()=>{keys(2,.047,605);wood(855,.15)},
  backend:()=>{glide(330,595,.18,.039);pluck(494,.14,.042)},
  who:()=>{air(500,3700,.22,.089,0,.06);wood(340,.09)},
  layers:()=>[330,495,660].forEach((f,i)=>wood(f,i*.055)),
  engineer:()=>keys(5,.029,310),
  west:()=>{leaf();pluck(907,.054,.038);pluck(1330,.064,.014)},
  punch:()=>{wood(185);air(3800,320,.067,.24);wood(465,.083)},
  pagesays:()=>{glide(280,650,.12,.07);glide(440,920,.14,.044,.093)},
  deplozen:()=>{keys(2);air(400,2600,.28,.085,.05,.08)},
  motorcycles:engine, motoalbum:engine,
  github:()=>[0,1,2,3,4,5].forEach(i=>voice('triangle',440+i*88,400+i*88,.049,.045,i*.032)),
  twitter:()=>{glide(1200,2200,.085,.027);glide(1800,1050,.118,.03,.076)},
  instagram:shutter, smartgallery:shutter,
  linkedin:()=>{wood(316);air(600,1800,.104,.085,.028,.035);wood(590,.085)},
  email:leaf,chatgpt:()=>keys(4,.052,540),
  mindscroll:()=>{air(800,3200,.18,.076,0,.043);pluck(660,.08,.036)},
  mentionish:()=>{glide(670,320,.096,.07);glide(510,900,.115,.06,.068)},
  dealflow:()=>{pluck(1050,0,.036);pluck(1390,.06,.028)},
  kahaan:()=>{glide(850,170,.14,.09);wood(310,.085)},
  repowiki:()=>{leaf();air(3000,600,.15,.07,.13,.02)},
  envlock:()=>{keys(3,.025,270);wood(165,.104)},
  plant:()=>{glide(345,750,.15,.056);air(1800,4600,.21,.054,.06,.047)},
  localmind:()=>{glide(395,328,.32,.05);glide(592,492,.3,.035)},
  on:()=>{pluck(523);pluck(784,.065)},
  copy:()=>{wood(560);pluck(880,.07,.04)},
  open:()=>{wood(282);air(560,2800,.22,.104,.01,.055)},
  close:()=>{air(2400,460,.14,.09);wood(216,.07)},
  grid:()=>keys(4,.032,610), list:()=>keys(3,.049,370),
  machine:()=>[330,495,660].forEach((f,i)=>voice('square',f,f,.057,.021,i*.044)),
  person:()=>{leaf();wood(220,.08)},
  night:()=>{pluck(494);pluck(370,.07,.045)},
  day:()=>{pluck(523);pluck(659,.045);pluck(784,.09,.045)},
  next:()=>air(550,3100,.23,.12,0,.06),
  back:()=>air(3100,550,.23,.105,0,.05),
  link:()=>{wood(440);air(1700,4300,.087,.062,.02)},
  jump:()=>voice('triangle',220,950,.192,.144,0,.014),
  crash:()=>{air(850,140,.29,.25);voice('triangle',290,55,.36,.15)},
  score:()=>pluck(988,0,.065),
  level:()=>[660,784,988,1318].forEach((f,i)=>pluck(f,i*.061)),
  paint:()=>glide(260,740,.13,.087)
 }
 function play(name,hover=false){
  if(!enabled||!ctx||document.hidden||!effects[name])return
  if(!audible()){
   if(!hover)pending={name,at:performance.now()}
   return
  }
  const now=performance.now()
  if(hover){
   if(now-lastHover<155||now-lastAction<240)return
   lastHover=now
  }else lastAction=now
  effects[name]()
 }
 return {play}
})()
