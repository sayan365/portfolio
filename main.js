const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
function clock(){for(const t of all('time'))t.textContent=new Date().toLocaleTimeString('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})}
clock();setInterval(clock,15000)
document.querySelector('nav').hidden=false
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}},get=k=>{try{return localStorage.getItem(k)}catch{}}
function theme(on){document.documentElement.classList.toggle('dark',on);$('#theme').setAttribute('aria-pressed',on)}
theme(get('mode')?get('mode')==='night':matchMedia('(prefers-color-scheme:dark)').matches)
$('#theme').onclick=()=>{const dark=!document.documentElement.classList.contains('dark');theme(dark);save('mode',dark?'night':'day')}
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
for(const a of all('.hint')){
 const tip=a.querySelector('.tip')
 function position(){
 tip.classList.remove('below')
 const b=a.getBoundingClientRect(),x=b.left+b.width/2,w=tip.offsetWidth/2
 tip.style.setProperty('--shift',Math.max(10+w-x,Math.min(innerWidth-10-w-x,0))+'px')
 tip.classList.toggle('below',b.top<tip.offsetHeight+14)
 }
 a.onpointerenter=e=>{position();if(e.pointerType==='mouse')tone(940,.011,.045)}
 a.onfocus=position
 if(a.tagName==='BUTTON'&&a.id!=='copy')a.onclick=()=>{position();a.classList.toggle('pinned')}
}
document.addEventListener('pointerdown',e=>{for(let a of all('.pinned'))if(!a.contains(e.target))a.classList.remove('pinned')})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){for(let a of all('.pinned'))a.classList.remove('pinned');document.activeElement.blur();if(!$('#text').hidden)mode(false)}})
function mode(on){$('#human').hidden=on;$('#text').hidden=!on;$('#machine').setAttribute('aria-pressed',on);$('#person').setAttribute('aria-pressed',!on);if(on)pause()}
$('#machine').onclick=()=>mode(true);$('#person').onclick=()=>mode(false)
const tabs=all('.tabs button')
function select(i){tabs.forEach((b,j)=>{b.setAttribute('aria-pressed',i===j);$('#group'+j).hidden=i!==j})}
tabs.forEach((b,i)=>b.onclick=()=>select(i));select(0);$('.tabs').hidden=false
$('#jump').onclick=()=>{select(0);$('#deplozen details').open=true}
if(location.hash==='#deplozen')$('#deplozen details').open=true

// Kolkata Dash. All distances and speeds use the same logical canvas units.
const play=$('#play'),canvas=$('canvas'),c=canvas.getContext('2d')
let w,paint='#ffb51b',phase='ready',best=Number(get('taxi-best'))||0,score=0,travel=0,y=0,v=0,last=0,cone=430,passed=false,frame
function rect(x,y,width,height,tint){c.fillStyle=tint;c.fillRect(Math.round(x),Math.round(y),width,height)}
function disc(x,y,r,tint){c.fillStyle=tint;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function draw(){
 const ink='#203458',light='#fafdff'
 rect(0,0,w,168,'#eff5ff')
 disc(w*.78,80,23,'#ffda86')
 for(let i=0;i<33;i++){
 const x=i*26-(travel*.12)%26,h=12+(i*17)%31
 rect(x,129-h,23,h,'#dce8fa');rect(x+5,124-h,10,6,'#dce8fa')
 for(let j=0;j<3;j++)rect(x+4+j*6,134-h,3,5,'#f3f7ff')
 }
 rect(0,129,w,39,'#d0def2');rect(0,129,w,2,'#829bbb')
 for(let x=-travel%36;x<w;x+=36)rect(x,148,19,3,light)
 // striped traffic cone
 for(let j=0;j<23;j++){let r=2+Math.floor(j/3);rect(cone+10-r,110+j,2*r,1,j>7&&j<13?light:'#eb623a')}
 rect(cone,133,21,4,ink)
 c.save();c.translate(48,Math.round(137-y))
 rect(9,-28,30,16,ink);rect(12,-31,24,5,ink);rect(12,-28,24,13,paint)
 rect(13,-25,9,9,light);rect(25,-25,10,9,light);rect(0,-17,50,12,ink);rect(3,-20,41,14,ink);rect(2,-15,46,8,paint);rect(5,-18,37,10,paint);rect(45,-14,4,4,light);rect(18,-35,10,4,ink);rect(20,-34,6,2,paint)
 for(let x of [10,39]){disc(x,-6,6,ink);disc(x,-6,2,light)}
 c.restore()
}
function fit(){w=play.clientWidth<480?410:656;canvas.width=w*2;canvas.height=336;c.scale(2,2);if(phase==='ready')cone=w-64;draw()}
function label(s){$('#play span').textContent=s;$('#points').textContent='Best '+best+'   /   '+score}
function pause(){if(phase==='run'){phase='paused';cancelAnimationFrame(frame);label('Paused · Tap to resume')}}
function step(t){
 if(phase!=='run')return
 let dt=Math.min(.032,(t-last)/1000);last=t
 let speed=Math.min(368,209+score*10)
 travel+=dt*speed;cone-=dt*speed;v-=870*dt;y=Math.max(0,y+dt*v)
 if(y===0)v=0
 draw()
 if(cone<94&&cone+18>52&&y<22){phase='over';tone(160,.06,.28);label('Score '+score+' · Play again');return}
 if(!passed&&cone+20<48){passed=true;score++;best=Math.max(score,best);save('taxi-best',best);label('');tone(984)}
 if(cone< -22){cone=w+Math.random()*78;passed=false}
 frame=requestAnimationFrame(step)
}
function jump(){
 play.focus({preventScroll:true});
 if(phase!=='run'){
 if(phase!=='paused'){score=travel=y=v=0;cone=w-64;passed=false}
 phase='run';last=performance.now();label('');frame=requestAnimationFrame(step);tone(380);return
 }
 if(y===0){v=355;tone(675,.053,.15)}
}
play.onclick=jump
play.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)jump()}}
play.onblur=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
new IntersectionObserver(es=>{if(!es[0].isIntersecting)pause()}).observe(play)
for(let b of all('.colors button'))b.onclick=()=>{paint=b.style.getPropertyValue('--paint');for(let x of all('.colors button'))x.setAttribute('aria-pressed',x===b);draw()}
window.addEventListener('resize',()=>{pause();fit()});fit();label('Tap or press Space to start')
document.querySelector('#game').hidden=false;fit()
const signature=$('h1 .tip')
const blocks=document.createElement('canvas')
blocks.width=360;blocks.height=84;signature.prepend(blocks)
function shuffle(){
 const g=blocks.getContext('2d'),colors=['#fd8c32','#ff629a','#538fff','#57be73','#8562ec','#ffcb28']
 g.clearRect(0,0,360,84)
 const letters=['01111/10000/01110/00001/11110','01110/10001/11111/10001/10001','10001/01010/00100/00100/00100','01110/10001/11111/10001/10001','10001/11001/10101/10011/10001']
 letters.forEach((letter,i)=>letter.split('/').forEach((row,j)=>[...row].forEach((bit,k)=>{
 if(bit==='0')return
 const x=4+i*72+k*12,y=10+j*12
 g.fillStyle=colors[Math.floor(Math.random()*colors.length)];g.fillRect(x,y,12,12)
 g.beginPath();g.moveTo(x,y);g.lineTo(x+5,y-5);g.lineTo(x+17,y-5);g.lineTo(x+12,y);g.fill();g.fillStyle='#ffffff50';g.fill()
 g.beginPath();g.moveTo(x+12,y);g.lineTo(x+17,y-5);g.lineTo(x+17,y+7);g.lineTo(x+12,y+12);g.fillStyle='#20305099';g.fill()
 })))
}
shuffle();$('h1 button').addEventListener('pointerenter',shuffle);$('h1 button').addEventListener('click',shuffle)
