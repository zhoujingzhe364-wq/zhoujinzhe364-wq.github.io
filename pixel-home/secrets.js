{
 const board=document.querySelector('#badges'),box=document.querySelector('#secrets')
 const body=box.querySelector('#secretBody'),notice=document.querySelector('#notice')
 const available=projects.some(p=>!p.hidden&&/^https?:\/\//i.test(p.url||''))
 const reading=growthData.essays?.some(e=>!e.hidden&&e.access==='公开')
 const goals=[
  ['enter','初次见面','进入小屋'],
  ['profile','有点好奇','查看人物档案'],
  available?['launch','产品体验官','打开一个在线项目']:['work','创造之旅','打开电脑'],
  growthData.trips?.length?['atlas','同行旅人','打开旅行足迹']:['books','生活收藏家','打开兴趣收藏柜'],
  reading?['read','思想碰撞','阅读一篇随笔']:['diary','翻开新页','打开随笔目录'],
  ['night','深夜来客','在夜景中探索小屋'],
  ['talk','知己难寻','向小智提问']
 ]
 let earned=new Set(),timer
 try{earned=new Set(JSON.parse(localStorage.getItem('roomBadges.v1')||'[]'))}catch{}
 const count=()=>goals.filter(([id])=>earned.has(id)).length
 function message(text){
  notice.textContent=text
  clearTimeout(timer)
  timer=setTimeout(()=>notice.textContent='',3000)
 }
 function award(id){
  if(earned.has(id))return
  const goal=goals.find(g=>g[0]===id)
  if(!goal)return
  earned.add(id)
  try{localStorage.setItem('roomBadges.v1',JSON.stringify([...earned]))}catch{}
  board.textContent='★ 成就 '+count()+'/'+goals.length
  message(count()===goals.length?'✉ 真正的朋友 · 来信已解锁':'★ '+goal[1])
 }
 function sync(){
  board.hidden=room.hidden
  if(room.hidden)return
  award('enter')
  if(document.body.dataset.sky==='night')award('night')
  board.textContent='★ 成就 '+count()+'/'+goals.length
 }
 const observer=new MutationObserver(sync)
 observer.observe(room,{attributes:true,attributeFilter:['hidden']})
 observer.observe(document.body,{attributes:true,attributeFilter:['data-sky']})
 sync()
 for(const [id,goal] of [['profile','profile'],['atlas','atlas'],['journal','work']]){
  const panel=document.getElementById(id)
  new MutationObserver(()=>{if(panel.open)award(goal)}).observe(panel,{attributes:true,attributeFilter:['open']})
 }
 new MutationObserver(()=>{
  if(leisure.querySelector('.sheet'))award('read')
  if(leisure.querySelector('.book'))award('diary')
  if(leisure.querySelector('.cabinet'))award('books')
 }).observe(document.querySelector('#lifeBody'),{childList:true,subtree:true})
 new MutationObserver(()=>{
  if(document.querySelector('#guide .mine'))award('talk')
 }).observe(document.querySelector('#guide [role=log]'),{childList:true})
 document.addEventListener('click',e=>{
  const a=e.target.closest('a')
  if(a&&projects.some(p=>!p.hidden&&p.url===a.getAttribute('href')))award('launch')
 })
 function page(title){
  box.querySelector('strong').textContent=title
  body.replaceChildren()
  if(!box.open)box.showModal()
  box.scrollTop=0
  box.querySelector('button').focus({preventScroll:true})
 }
 box.querySelector('button').onclick=()=>box.close()
 box.onclose=()=>body.replaceChildren()
 function letter(){
  page('来自未来的信')
  put(body,'p','嗨，没想到你真的把这里都逛完了。')
  put(body,'p','谢谢你愿意花时间了解一个正在成长中的我。希望下次见面，今天写在笔记本上的想法，已经变成你能亲手体验的作品。')
  put(body,'p','也祝你一直对世界好奇。希望未来的某一天，我们能够相遇。')
  put(body,'p','—— '+(growthData.person.nickname||'屋主'))
  control(body,'← 返回成就',showBoard)
 }
 function showBoard(){
  page('探索成就 · '+count()+' / '+goals.length)
  for(const [id,name,hint] of goals){
   const row=put(body,'div',null,earned.has(id)?'won':'waiting')
   put(row,'strong',(earned.has(id)?'★ ':'☆ ')+name)
   put(row,'small',hint)
  }
  if(count()===goals.length)control(body,'✉ 真正的朋友 · 拆开来信',letter)
  else put(body,'p','集齐全部星星，解锁一封来自未来的信。')
 }
 board.onclick=showBoard
 const star=control(room,'✦',()=>{
  page('流星许愿')
  const form=put(body,'form')
  const wish=put(form,'textarea')
  wish.placeholder='写下此刻的愿望…'
  wish.ariaLabel='我的愿望'
  wish.maxLength=200
  wish.required=true
  put(form,'button','许下愿望')
  put(body,'small','愿望不上传、不保存，关闭后清空。')
  form.onsubmit=e=>{
   e.preventDefault()
   if(!wish.value.trim()){wish.focus();return}
   wish.value=''
   box.close()
   message('愿你所愿，慢慢实现。')
   if(reduced.matches)return
   for(let i=0;i<9;i++){
    const trail=put(room,'div',null,'meteor')
    trail.style.left=(22+i*10)+'%'
    trail.style.animationDelay=i*.16+'s'
    trail.onanimationend=()=>trail.remove()
   }
  }
 })
 star.id='wishStar'
 star.ariaLabel='向流星许愿'
 star.title='向流星许愿'
}
