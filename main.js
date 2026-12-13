const $=s=>document.querySelector(s),root=document.documentElement
const motion=matchMedia('(prefers-reduced-motion:reduce)')
function clock(){$('time').textContent=new Date().toLocaleTimeString('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})}
clock();setInterval(clock,10000)
let sound=false,audio
function tone(hz,d=0){
 if(!sound||!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
 const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+d
 osc.type='triangle';osc.frequency.value=hz;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.08,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+.13);osc.connect(g).connect(audio.destination);osc.start(t);osc.stop(t+.14)
}
$('#sound').onclick=()=>{sound=!sound;$('#sound').setAttribute('aria-pressed',sound);$('#sound span').textContent=sound?'Sound on':'Sound off';tone(660,.06)}
document.addEventListener('click',e=>{if(e.target.closest('summary,a,button'))tone(e.target.closest('summary')?540:420)})
const tabs=[...document.querySelectorAll('.tabs button')]
function select(i){tabs.forEach((el,j)=>{el.setAttribute('aria-pressed',i===j);$('#group'+j).hidden=i!==j})}
tabs.forEach((el,i)=>el.onclick=()=>select(i));select(0);$('.tabs').hidden=false
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('footer a').textContent);$('#copy span').textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents($('footer a'));getSelection().removeAllRanges();getSelection().addRange(r);$('#copy span').textContent='Selected'}setTimeout(()=>$('#copy span').textContent='',1800)}

const palette={k:'#251f20',o:'#ff8135',r:'#cf481f',w:'#fff9e9',p:'#ff9293',y:'#ffc535',b:'#579dfa',u:'#9280ff',v:'#594abc',g:'#60bd69',d:'#277148',a:'#aaa6a8',s:'#514f58',t:'#ff5834'}
function art(c){
 const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height)
 return (x,y,w,h,color)=>{ctx.fillStyle=palette[color]||color;ctx.fillRect(x,y,w,h)}
}
const tiles={
 bike:['.............kk....','..............kk...','.........kkkk.ktk..','kkkkkk..kttttkkyk..','.kttttkkttrrrk.kk..','..kkkkskksskk..kk..','.kkkkkkasssk..kkkk.','kkwwkksaaak..kkwwkk','kwakkkkkkk...kwkawk','kkwwkk.......kkwwkk','.kkkk.........kkkk.'],
 invader:['..o.....o..','...o...o...','..ooooooo..','.ooooooooo.','ooo.ooo.ooo','ooooooooooo','o.ooooooo.o','o.o.....o.o','...oo.oo...'],
 rocket:['............kkkk','.........kkkwwwk','.......kkwwwwssk','......kwwwkkwssk','.....kwwwkbbkwsk','..kkkkwwwkbbkssk','.koorwwwwwkkwsk','koorwwwwwwwssk','kkkksswwwwssk','...kssswsskk','..kkksssskork','.kyyokkkkoork','kyoook..kork','koykk...krk','kkk.....kk'],
 chat:['..kkkkkkkkkkkk..','.kuuuuuuuuuuuvk.','kuwwuuuuuuuuuuvk','kuwuuuuuuuuuuuvk','kuuuuuuuuuuuuuvk','kuukkuukk uukkuvk'.replace(' ',''),'kuukkuukkuukkuvk','kuuuuuuuuuuuuuvk','kuuuuuuuuuuuuuvk','.kvvuuuuuuuuvvk.','..kkkuuvkkkkkk..','....kuvk........','....kvk.........','....kk..........'],
 photo:['....kkkkkkkkkk..','...kyyyyyyyyyyk.','..kykkkkkkkkkyk.','.kykwwwwwwwwwkyk','kykwbbbbbbbbbwkk','kykwbbbbbyybbwk.','kykwbbgbbyybbwk.','kykwbgggbbbgbwk.','kykwgggggbgggwk.','kykwgddgggggdwk.','.kkwdddddddddwk.','..kwwwwwwwwwwwk.','..kwwwwwwwwwwwk.','...kkkkkkkkkkk..'],
 pin:['....kkkkk....','..kktttttkk..','.ktwwttttttk.','ktwttkkkttttk','ktwtkwwwktttk','ktttkwwwktttk','ktttkwwwktttk','kttttkkkttttk','.kttttttttrk.','..kttttttrk..','...kttttrk...','....kttrk....','.....krk.....','......k......'],
 plant:['.........kkkk','........kgggk','kkkk...kggdgk','kgggk..kgddk.','kggdgkkdkkk..','.kdddkdk.....','..kkkdk......','.....dk......','.kkkkkkkkkk..','.koooooooork.','..krrrrrrk...','..koooorrk...','...koorrk....','....kkkk.....'],
 bot:['......kk......','......kk......','..kkkkkkkkkk..','.kbbbbbbbbbbk.','.kbkkkkkkkkbk.','kkbkyyttyykbkk','kkbkwwkkwwkbkk','kkbkkkkkkkkbkk','.kbbbbbbbbbbk.','..kkkkkkkkkk..','....kssss k....'.replace(' ',''),'...kkbbbbkk...','...kkkkkkkk...']}
function drawTiles(){document.querySelectorAll('[data-art]').forEach(c=>{let f=art(c),a=tiles[c.dataset.art];a.forEach((row,y)=>[...row].forEach((z,x)=>{if(z!=='.')f(x+Math.floor((24-a[0].length)/2),y+Math.floor((24-a.length)/2),1,1,root.classList.contains('dark')&&z==='k'?'#ddd7c8':z)}))})}
let blink=false,pet=false,look=0,reset,step=0
function cat(){
 const f=art($('#cat canvas')),night=root.classList.contains('dark'),line=night?'#d1c7b6':'k'
 function box(x,y,w,h,color){f(x-1,y,w+2,h,'k');f(x,y-1,w,h+2,'k');f(x,y,w,h,color)}
 function star(x,y,s,color){f(x-s,y,s*2+1,1,color);f(x,y-s,1,s*2+1,color);if(s>2)f(x-1,y-1,3,3,color)}
 f(7,57,74,2,night?'#413a35':'#ebe5da');f(12,59,61,1,night?'#322f2a':'#f3efe7')
 f(3,56,80,1,line);f(0,56,2,1,line);f(85,56,3,1,line)
 star(11,30,2,'o');star(66,16,3,'o');star(73,24,1,line);star(20,10,1,line)
 // A striped tail curling up beside the screen.
 const tail=[[54,52],[61,52],[65,51],[68,49],[69,46],[69,43],[68,41],[66,40]]
 for(let pass=0;pass<2;pass++)tail.forEach(([x,y],i)=>{let h=pass?3:4;f(x-h,y-h,2*h+1,2*h+1,pass?(i===7?'w':'o'):'k')})
 f(65,44,7,2,'r');f(65,49,5,2,'r')
 // Rounded body and head with pointed ears.
 function shape(rows,start){rows.forEach(([l,r,c],i)=>f(l,start+i,r-l+1,1,c))}
 for(let i=0;i<20;i++){let a=Math.round(6*Math.sqrt(1-((i-10)/11)**2));f(31-a,i+36,24+2*a,1,'k');if(i>0&&i<18)f(33-a,i+36,20+2*a,1,'o')}
 for(let i=0;i<14;i++){
 let w=Math.floor(i*.95)+3,x=22-Math.floor(i/5)
 for(let j of [false,true]){let X=j?83-x-w:x;f(X,11+i,w,1,'k');if(i>1){f(X+2,11+i,w-4,1,'o');if(i>4)f(X+(j?2:4),11+i,w-6,1,'p')}}
 }
 for(let y=0;y<27;y++){
 let edge=[10,7,4,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,2,3,5,7,10,12,15][y]
 f(20+edge,17+y,43-2*edge,1,'k')
 if(y>1&&y<25)f(22+edge,17+y,39-2*edge,1,'o')
 }
 f(22,22,8,5,'o');f(53,22,8,5,'o')
 ;[34,40,46].forEach((x,i)=>{f(x,19,3,i===1?6:4,'r');f(x+1,i===1?25:23,1,1,'r')})
 f(22,29,5,2,'r');f(23,33,4,2,'r');f(56,29,5,2,'r');f(56,33,4,2,'r')
 f(28,36,25,4,'w');f(33,34,17,7,'w');f(37,32,9,7,'w')
 for(let x of [31,48]){
 if(blink||pet){f(x,30,4,1,'k');f(x-1,31,1,1,'k');f(x+4,31,1,1,'k')}
 else{f(x+look,28,4,6,'k');f(x+look,28,1,2,'w')}
 f(x-2,34,4,2,'p')}
 f(39,33,4,1,'k');f(40,34,2,2,'k');f(37,36,3,1,'k');f(42,36,3,1,'k')
 f(17,34,6,1,line);f(59,36,7,1,line)
 // Laptop, paw and tiny coffee mug.
 box(21,54,34,2,'a')
 for(let y=0;y<17;y++){let x=11+Math.floor(y/4);f(x,38+y,33,1,'k');if(y>0&&y<16){f(x+1,38+y,30,1,'s');f(x+1,38+y,1,1,'a')}}
 f(27,45,6,4,'w');f(28,44,1,1,'w');f(31,44,1,1,'w');f(28,46,1,1,'s');f(31,46,1,1,'s')
 box(48,50,8,5,'w');f(50,53,1,2,'r');f(53,53,1,2,'r')
 box(79,48,5,4,'w');f(81,49,3,2,'k');box(73,46,8,9,'w');f(73,46,8,2,'r');f(75,50,4,3,'o')
 for(let i=0;i<7;i++)f(76+Math.round(Math.sin((i+step)*1.2)),43-i,1,1,'a')
 const heart=['.tt..tt.','tttttttt','tttttttt','.tttttt.','..tttt..','...tt...']
 heart.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='t')f(37+x,5+y-(pet?3:0),1,1,c)}))
}
function theme(dark){root.classList.toggle('dark',dark);$('#theme').setAttribute('aria-pressed',dark);drawTiles();cat()}
let dark=matchMedia('(prefers-color-scheme:dark)').matches
try{dark=JSON.parse(localStorage.getItem('sayan-theme'))??dark}catch{}
theme(dark)
$('#theme').onclick=()=>{dark=!dark;theme(dark);try{localStorage.setItem('sayan-theme',dark)}catch{}}
setInterval(()=>{if(!motion.matches&&!document.hidden){step++;blink=step%6===0;cat();if(blink)setTimeout(()=>{blink=false;cat()},160)}},740)
$('#cat').onpointermove=e=>{if(!motion.matches){let r=e.currentTarget.getBoundingClientRect();look=Math.sign(e.clientX-r.left-r.width/2);cat()}}
$('#cat').onpointerleave=()=>{look=0;cat()}
let pats=0
$('#cat').onclick=()=>{clearTimeout(reset);pet=true;cat();tone(740,.07);tone(990,.15);$('#cat span').textContent=['meow!','git push?','purr...','one more pat?'][pats++%4];reset=setTimeout(()=>{pet=false;cat();$('#cat span').textContent=''},1800)}
