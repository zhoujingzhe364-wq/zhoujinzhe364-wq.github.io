const style=document.createElement('style')
style.textContent=`
canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#room{transition:transform .68s cubic-bezier(.2,.75,.3,1)}
#room button span{display:none}
#sound,#tip{position:fixed;background:#fff6da;color:#492808;border:2px solid #6b411e;box-shadow:0 3px #af783e;z-index:3}
#sound{right:10px;top:10px;border-radius:6px;padding:8px 10px;font-size:14px}
#tip{width:min(238px,68vw);padding:12px;line-height:1.55;pointer-events:none;font-size:15px}
#tip:after{content:"";position:absolute;bottom:-10px;left:var(--tail);width:14px;height:14px;background:#fff6da;border:solid #6b411e;border-width:0 2px 2px 0;transform:rotate(45deg)}
#enter:hover{transform:translateY(-2%);filter:brightness(1.08) drop-shadow(0 3px 3px #b6753155)}
#enter:active{transform:translateY(3%) scale(.99)}
#veil svg{width:69%}
@media(prefers-reduced-motion:reduce){#room,#enter{transition:none}}
`
document.head.append(style)
document.body.insertAdjacentHTML('beforeend','<button id="sound" aria-pressed="false">♪ 音效关</button><aside id="tip" hidden><b></b><div></div></aside>')
const sound=document.querySelector('#sound'),tip=document.querySelector('#tip'),reduced=matchMedia('(prefers-reduced-motion:reduce)')
let audio,current,zoom,timer
function tone(hz){
 if(sound.ariaPressed!=='true')return
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.frequency.value=hz
 g.gain.setValueAtTime(0,t)
 g.gain.linearRampToValueAtTime(.045,t+.015)
 g.gain.exponentialRampToValueAtTime(.0001,t+.26)
 o.connect(g).connect(audio.destination)
 o.start();o.stop(t+.28)
}
sound.onclick=()=>{
 audio??=new AudioContext()
 audio.resume()
 sound.ariaPressed=String(sound.ariaPressed!=='true')
 sound.textContent=sound.ariaPressed==='true'?'♪ 音效开':'♪ 音效关'
 tone(660)
}
const spots=[...room.querySelectorAll('button')]
const paths=[
[261,468,272,431,304,404,348,404,378,420,392,450,392,500,378,525,414,552,448,612,490,648,514,709,517,790,551,827,552,856,503,870,486,891,441,891,406,853,406,817,375,751,302,716,276,654,269,584,291,534,270,505],
[705,237,879,253,874,374,806,367,806,397,752,389,752,361,702,347],
[1159,520,1167,481,1196,444,1249,426,1284,429,1325,451,1350,493,1351,548,1320,596,1262,617,1215,609,1172,566],
[640,76,697,72,800,97,810,122,918,141,919,201,638,170],
[611,392,638,353,741,362,713,403,611,395]]
function positionTip(){
 if(!current)return
 const r=current.getBoundingClientRect(),x=r.left+r.width/2
 const left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,x-tip.offsetWidth/2))
 tip.style.left=left+'px'
 const below=r.top-tip.offsetHeight<68
 tip.classList.toggle('below',below)
 tip.style.top=(below?r.bottom+10:r.top-tip.offsetHeight-12)+'px'
 tip.style.setProperty('--tail',Math.max(9,Math.min(tip.offsetWidth-25,x-left-8))+'px')
}
function show(s){
 if(current===s)return
 current=s
 clearInterval(timer)
 tip.hidden=!s
 if(!s)return
 tone(440+spots.indexOf(s)*110)
 tip.firstChild.textContent=s.ariaLabel
 const line=tip.lastChild,msg=s.querySelector('span').lastChild.textContent
 line.textContent=msg
 line.style.height='auto'
 line.style.height=line.offsetHeight+'px'
 positionTip()
 if(reduced.matches)return
 let i=0
 line.textContent=''
 timer=setInterval(()=>{line.textContent=msg.slice(0,++i);if(i>=msg.length)clearInterval(timer)},48)
}
function resetView(){
 zoom=null;room.style.transform='';show(null)
 back.textContent='← 返回首页'
}
for(const s of spots){
 s.onpointerenter=e=>{if(!zoom&&e.pointerType==='mouse')show(s)}
 s.onpointerleave=()=>{if(!zoom)show(null)}
 s.onfocus=()=>{if(s.matches(':focus-visible')&&!zoom)show(s)}
 s.onblur=()=>{if(!zoom)show(null)}
 s.onclick=()=>{
 if(zoom===s){resetView();return}
 show(s);zoom=s;tone(784)
 {
  const panel=s.id==='me'?profile:s.id==='work'?journal:s.id==='life'?atlas:leisure
  show(null)
  setTimeout(()=>{
   if(zoom!==s||panel.open)return
   if(panel===leisure)openLeisure(s.id)
   panel.showModal()
  },reduced.matches?0:570)
 }
 const x=(s.offsetLeft+s.offsetWidth/2)/room.offsetWidth
 const y=(s.offsetTop+s.offsetHeight/2)/room.offsetHeight
 room.style.transform='translate('+((.5-x)*155)+'%, '+(84.5-y*155)+'%) scale(1.55)'
 back.textContent='← 返回小屋'
 const until=performance.now()+760
 requestAnimationFrame(function track(t){positionTip();if(t<until)requestAnimationFrame(track)})
 }
}
back.onclick=()=>{tone(392);if(zoom)resetView();else{show(null);travel(false)}}
document.querySelector('#enter').onclick=()=>{tone(523);travel(true)}
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')){if(e.key==='Escape')e.stopImmediatePropagation();return}
 if(e.key==='Escape'&&!room.hidden){e.stopImmediatePropagation();back.click()}
},true)
window.addEventListener('resize',positionTip)
room.onpointerdown=e=>{if(e.target===room&&zoom)resetView()}
function layer(el,w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h;el.prepend(c)
 const ctx=c.getContext('2d')
 ctx.imageSmoothingEnabled=false
 return ctx
}
const a=layer(home,1672,941),b=layer(room,1536,1024)
const hero=new Image(),scene=new Image()
hero.src='home.png';scene.src='room.png'
const dust=Array.from({length:42},()=>[Math.random()*550,Math.random()*480,Math.random()*6])
function blink(c,x,y,w){
 c.fillStyle='#f2aa75';c.fillRect(x,y,w,9)
 c.fillStyle='#482617';c.fillRect(x,y+4,w,3)
}
let last=0,angle=0
function frame(t){
 requestAnimationFrame(frame)
 if(t-last<40)return
 const dt=Math.min(80,t-last);last=t
 const u=reduced.matches?0:t/1000
 if(!home.hidden){
 a.clearRect(0,0,1672,941)
 if(!u)return
 for(const [x,y,w,h] of [[0,108,548,190],[1360,80,312,165],[0,404,246,110],[1420,398,252,120]]){
 const dx=Math.round(32*Math.sin(u*.32+y))
 a.drawImage(hero,x,y,w,h,x===0?-40+dx:x-35+dx,y,w+75,h)
 }
 if(u%4.6>4.43){blink(a,813,103,13);blink(a,851,103,13)}
 const wave=Math.max(0,Math.sin(u*1.28))*Math.sin(u*8)*.18
 a.drawImage(hero,645,102,60,68,701,102,82,68)
 a.save();a.translate(745,163);a.rotate(wave)
 a.drawImage(hero,716,102,61,68,-29,-61,61,68);a.restore()
 return
 }
 b.clearRect(0,0,1536,1024)
 if(u){
 if(u%5.2>5.04){blink(b,326,490,10);blink(b,368,480,9)}
 for(let y=366;y<536;y+=2){
 const shift=Math.round(5*Math.sin(u*1.65)*(y-366)/170)
 b.drawImage(scene,96,y,75,2,96+shift,y,75,2)
 }
 b.fillStyle='rgba(145,231,255,'+(.1+.06*Math.sin(u*2)+(current===spots[1]?.16:0))+')'
 b.fill(new Path2D('M715 249L867 264L863 360L711 344Z'))
 for(const [x,y,p] of dust){
 b.fillStyle='rgba(255,255,202,'+(.42+.36*Math.sin(u+p))+')'
 b.fillRect(156+x+12*Math.sin(u*.4+p),270+(y+480-u*7%480)%480,3,3)
 }
 if(current!==spots[2])angle+=dt*.00015
 // Map each latitude strip around the sphere, leaving the brass stand fixed.
 for(let y=-84;y<85;y+=2){
 const radius=Math.sqrt(85*85-y*y)
 for(let x=-Math.floor(radius);x<radius;x+=3){
 const sx=radius*Math.sin(Math.asin(x/radius)+angle)
 b.drawImage(scene,1252+Math.floor(sx),522+y,1,2,1252+x,522+y,Math.min(3,radius-x),2)
 }
 }
 }
 if(current){
 const pts=paths[spots.indexOf(current)]
 b.save();b.beginPath()
 for(let i=0;i<pts.length;i+=2)b.lineTo(pts[i],pts[i+1])
 b.closePath();b.lineWidth=4;b.strokeStyle='#fff6ad';b.shadowColor='#ffb62a';b.shadowBlur=13;b.stroke();b.restore()
 }
}
Promise.all([hero.decode(),scene.decode()]).then(()=>requestAnimationFrame(frame))

const profile=document.querySelector('#profile')
const bioData=growthData.person
const replies=bioData.chat||[]
const owner=bioData.nickname||'我'
document.querySelector('#desktop h1').textContent=owner+'的电脑'
document.querySelector('#atlas header strong').textContent=owner+'的旅行足迹'
const identity=profile.querySelector('.identity div:last-child')
const heading=put(identity,'h1',owner+' ')
if(bioData.age!=null)put(heading,'small',bioData.age+' 岁').id='age'
for(const line of [bioData.hometown,[bioData.school,bioData.education].filter(Boolean).join(' · '),bioData.major]){
 if(line)put(identity,'div',line)
}
if(bioData.tags)put(identity,'strong',bioData.tags)
const copy=profile.querySelector('#bioCopy')
if(bioData.about){
 put(copy,'h2','关于我')
 for(const line of bioData.about.split('\n'))if(line)put(copy,'p',line)
}
const updates=[['正在学习','learning'],['正在做的事','doing'],['近期目标','goal'],['最近的想法','thought']].filter(([,k])=>bioData[k])
if(updates.length){
 put(copy,'h2','最近动态')
 const dl=put(copy,'dl')
 for(const [label,k] of updates){put(dl,'dt',label);put(dl,'dd',bioData[k])}
}
profile.querySelector('#talk').hidden=!replies.length
const answer=profile.querySelector('#answer'),questions=profile.querySelector('#questions')
let typing
function switchPanel(chatting){
 clearInterval(typing)
 profile.querySelector('#bio').hidden=chatting
 profile.querySelector('#chat').hidden=!chatting
 profile.querySelector('#heading').textContent=chatting?'和'+owner+'聊聊':'角色档案'
 answer.textContent='你好呀，想了解我些什么？'
 for(const item of questions.children)item.ariaPressed='false'
 if(profile.open)(chatting?questions.firstChild:profile.querySelector('#closeCard')).focus({preventScroll:true})
 profile.scrollTop=0
}
for(const [question,reply] of replies){
 const button=document.createElement('button')
 button.textContent=question
 questions.append(button)
 button.onclick=()=>{
  clearInterval(typing)
  tone(587)
  for(const item of questions.children)item.ariaPressed=String(item===button)
  profile.scrollTop=0
  answer.textContent=reduced.matches?reply:''
  if(reduced.matches)return
  answer.ariaBusy='true'
  let n=0
  typing=setInterval(()=>{
   answer.textContent=reply.slice(0,++n)
   if(n===reply.length){clearInterval(typing);answer.ariaBusy='false'}
  },36)
 }
}
profile.querySelector('#talk').onclick=()=>switchPanel(true)
profile.querySelector('#leave').onclick=()=>switchPanel(false)
profile.querySelector('#closeCard').onclick=()=>profile.close()
profile.oncancel=e=>{
 if(!profile.querySelector('#chat').hidden){e.preventDefault();switchPanel(false)}
}
profile.onclose=()=>{switchPanel(false);resetView()}
