const essayTopics=['日常生活感悟','AI 行业思考','产品分析与拆解','个人成长记录','读书笔记','项目开发复盘','对未来的思考']
const leisure=document.querySelector('#leisure')
const sprites={
 travel:'<circle cx="24" cy="18" r="13" fill="#5bc2cc"/><path fill="#95bc51" d="M15 10h8v4h5v6h-4v6h-4v-7h-6zm15 3h5v8h-5z"/><path fill="none" d="M11 8Q-1 33 24 35Q39 35 40 20M24 35v5m-9 0h18"/><path fill="#d47a3d" d="M30 28h14v12H30zM34 28v-3h6v3"/>',
 sport:'<circle cx="22" cy="20" r="15" fill="#f08736"/><path fill="none" d="M7 20h30M22 5v30M12 9q15 11 0 22M32 9q-15 11 0 22"/><path fill="#8e9ba6" d="M19 32h26v4H19z"/><path fill="#425872" d="M20 28h6v12h-6zm18 0h6v12h-6z"/>',
 read:'<path fill="#5f9993" d="M5 29h35v10H5z"/><path fill="#d96338" d="M10 19h33v10H10z"/><path fill="#ffc656" d="M7 8h31v11H7z"/><path fill="#fff1bc" d="M12 11h26v6H12zm4 11h27v5H16zm-5 10h29v5H11z"/><path fill="#b53027" d="M26 13h6v12l-3-3-3 3z"/>',
 ai:'<path fill="#87c4be" d="M9 12h30v19H9zM5 17h4v9H5zm34 0h4v9h-4zM15 31h18v9H15z"/><path d="M24 12V6"/><circle fill="#ff974b" cx="24" cy="6" r="3"/><path fill="#26394b" d="M13 16h22v11H13z"/><path stroke="#a7ffe6" d="M19 19v5m10-5v5"/><path stroke="#ffee91" d="M21 35h6"/>',
 gym:'<path fill="#8fabbc" d="M3 20h42v5H3z"/><path fill="#456374" d="M5 14h6v17H5zm6-5h6v27h-6zm20 0h6v27h-6zm6 5h6v17h-6z"/>',
 swim:'<path fill="#ec9449" d="M14 22L26 8l11 8-3 4-8-4-4 8z"/><circle fill="#4da8b8" cx="34" cy="25" r="5"/><path fill="#63cadd" d="M3 28l7-3 7 3 7-3 7 3 7-3 7 3v9H3z"/><path stroke="white" fill="none" d="M5 33l6-2 7 2 7-2 7 2 7-2"/>'
}
function icon(parent,id){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 48 44')
 svg.setAttribute('aria-hidden','true')
 svg.innerHTML=sprites[id]
 parent.append(svg)
}
function interestPage(parent,item){
 const page=put(parent,'article',null,'interestPage')
 const header=put(page,'div',null,'featureTitle')
 icon(header,item.id);put(header,'h2',item.title)
 if(item.intro)put(page,'p',item.intro)
 const rack=put(page,'div',null,'rack '+item.id)
 for(const name of item.items){
  const token=put(rack,'div')
  const sport={'健身房力量训练':'gym','篮球':'sport','游泳':'swim'}[name]
  if(item.id==='sport'&&sport)icon(token,sport)
  put(token,'strong',name)
 }
 for(const note of item.notes){
  const card=put(page,'details',null,'memory')
  put(card,'summary',note.title)
  if(note.src){const img=put(card,'img');img.src=note.src;img.alt=note.title}
  put(card,'small',[note.author,note.status,note.rating?'★'.repeat(Number(note.rating)):''].filter(Boolean).join(' · '))
  if(note.text)put(card,'p',note.text)
 }
}
function essayPage(parent,item){
 const sheet=put(parent,'article',null,'sheet')
 put(sheet,'small',item.topic+'　'+item.date)
 put(sheet,'h2',item.title)
 put(sheet,'p',item.text)
}
function openLeisure(id){
 const body=leisure.querySelector('#lifeBody'),back=leisure.querySelector('#lifeBack')
 const essays=(growthData.essays||[]).filter(e=>e.access==='公开'&&!e.hidden)
 let topic='全部'
 function start(title,previous){
  body.replaceChildren()
  leisure.querySelector('#lifeTitle').textContent=title
  back.textContent=previous?'← 返回目录':'← 返回小屋'
  back.onclick=previous||(()=>leisure.close())
  leisure.scrollTop=0
  if(leisure.open)back.focus({preventScroll:true})
 }
 function cabinet(){
  start('我的热爱收藏馆')
  const rack=put(body,'div',null,'cabinet')
  const items=[...(growthData.interests||[])]
  if(growthData.trips.length)items.unshift({id:'travel',title:'旅行'})
  for(const item of items){
   const button=control(rack,'',()=>{
    if(item.id==='travel'){
     const atlasBack=atlas.querySelector('#atlasBack')
     atlasBack.textContent='← 收藏柜'
     atlas.addEventListener('close',()=>{atlasBack.textContent='← 返回小屋'},{once:true})
     atlas.showModal()
    }else{
     start(item.title,cabinet)
     interestPage(body,item)
    }
   })
   icon(button,item.id)
   put(button,'strong',item.title)
  }
  put(body,'p','热爱，是生活中闪闪发光的部分。','motto')
 }
 function contents(){
  start('思考随笔')
  const book=put(body,'div',null,'book')
  const nav=put(book,'nav')
  const panel=put(book,'div',null,'chapters')
  function filter(name){
   topic=name
   for(const el of nav.children)el.ariaPressed=String(el.textContent===name)
   const set=essays.filter(e=>name==='全部'||e.topic===name)
   panel.replaceChildren()
   put(panel,'h2',name==='全部'?'随笔目录':name)
   if(!set.length){
    const blank=put(panel,'div',null,'blankPage')
    put(blank,'strong','这一页，留给下次落笔。')
    if(essays.length)control(blank,'翻看其他随笔 →',()=>filter('全部'))
    else put(blank,'p','随笔还在整理中，先去书架看看我的收藏吧。')
   }
   function read(i){
    start('思考随笔',contents)
    essayPage(body,set[i])
    const pager=put(body,'div',null,'pager')
    control(pager,'← 上一篇',()=>read(i-1)).disabled=i===0
    put(pager,'small',(i+1)+' / '+set.length)
    control(pager,'下一篇 →',()=>read(i+1)).disabled=i===set.length-1
   }
   set.forEach((note,i)=>{
    const button=control(panel,'',()=>read(i))
    put(button,'small',note.date)
    put(button,'strong',note.title)
   })
  }
  for(const name of ['全部',...essayTopics])control(nav,name,()=>filter(name))
  filter(topic)
 }
 if(id==='books')cabinet()
 else contents()
 leisure.oncancel=e=>{e.preventDefault();back.click()}
 leisure.querySelector('#lifeClose').onclick=()=>leisure.close()
 leisure.onclose=resetView
}
