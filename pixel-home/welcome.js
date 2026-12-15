const welcome=document.querySelector('#welcome')
let tourDone=false
try{tourDone=localStorage.getItem('roomTour.v1')==='done'}catch{}
function welcomeTour(){
 if(tourDone||room.hidden||document.querySelector('dialog[open]'))return
 const steps=[
  ['me','人物','认识我，看看我最近在学什么。'],
  ['work','电脑','查看项目、实习和技能，还能直接体验作品。'],
  ['life','地球','转动地球，看看我走过的城市。'],
  ['books','书架','翻看运动、阅读和 AI 收藏。'],
  ['diary','笔记本','翻开随笔，读读我的想法。']
 ]
 const next=welcome.querySelector('#nextTour')
 const ring=put(document.body,'div',null,'tourRing')
 let step=-1
 function place(){
  if(step<0)return
  const target=document.getElementById(steps[step][0]).getBoundingClientRect()
  const gap=6
  Object.assign(ring.style,{left:target.left-gap+'px',top:target.top-gap+'px',width:target.width+gap*2+'px',height:target.height+gap*2+'px'})
  const w=welcome.offsetWidth,h=welcome.offsetHeight
  let x=(innerWidth-w)/2,y=target.bottom+18
  if(y+h>innerHeight-8){
   y=target.top-h-18
   if(y<8){
    x=target.left>innerWidth/2?8:innerWidth-w-8
    y=(innerHeight-h)/2
   }
  }
  welcome.style.inset=y+'px auto auto '+x+'px'
  welcome.style.margin='0'
 }
 function finish(){welcome.close()}
 welcome.querySelector('#skipTour').onclick=finish
 next.onclick=()=>{
  if(step===steps.length-1)return finish()
  const [,name,text]=steps[++step]
  welcome.querySelector('strong').textContent=(step+1)+' / '+steps.length+'　'+name
  welcome.querySelector('p').textContent=text
  next.textContent=step===steps.length-1?'自由探索':'下一步 →'
  place()
 }
 welcome.onclose=()=>{
  tourDone=true
  try{localStorage.setItem('roomTour.v1','done')}catch{}
  window.removeEventListener('resize',place)
  ring.remove()
 }
 welcome.querySelector('strong').textContent='你好，我是小智！'
 welcome.querySelector('p').textContent='欢迎来到我的像素小屋。跟我逛一圈，看看哪里藏着作品和故事。'
 if(!document.querySelector('#petsToggle').hidden&&!document.querySelector('#botPet').hidden){
  welcome.querySelector('strong').prepend(document.querySelector('#botPet svg').cloneNode(true))
 }
 window.addEventListener('resize',place)
 welcome.showModal()
}
