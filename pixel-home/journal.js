const journal=document.querySelector('#journal')
const shelf=journal.querySelector('#shelf'), detail=journal.querySelector('#project')
const entries=journal.querySelector('#entries'), up=journal.querySelector('#up')
let selectedEntry, shelfTop
function put(parent,tag,text,cls){
 const el=document.createElement(tag)
 if(text)el.textContent=text
 if(cls)el.className=cls
 parent.append(el)
 return el
}
function control(parent,label,action){
 const el=put(parent,'button',label)
 el.onclick=action
 return el
}
const filters=journal.querySelector('nav')
function experience(parent,p){
 if(!/^https?:\/\//i.test(p.url||''))return
 const link=put(parent,'a','立即体验 '+p.title+' ↗','launch')
 link.href=p.url
 link.target='_blank'
 link.rel='noopener noreferrer'
}
for(const label of ['全部','进行中','已完成','已暂停']){
 if(label==='已暂停'&&!projects.some(p=>p.status===label))continue
 const group=projects.filter(p=>label==='全部'||p.status===label)
 const tab=control(filters,label+' '+group.length,()=>{
  for(const f of filters.children)f.ariaPressed=String(f===tab)
  entries.replaceChildren()
  if(!group.length)put(entries,'p','还没有'+label+'的项目。')
  for(const p of group){
   const card=control(entries,'',()=>openProject(p,card))
   card.ariaLabel='查看'+p.title+'详情'
   const cover=p.cover||p.shots?.[0]?.src
   if(cover){const img=put(card,'img');img.alt='';img.loading='lazy';img.src=cover}
   const info=put(card,'div')
   put(info,'small',[p.status,p.version].filter(Boolean).join('　/　'))
   put(info,'strong',p.title)
   put(info,'p',p.summary)
   put(info,'b','查看项目详情 →')
   experience(entries,p)
  }
 })
}
filters.firstChild.click()
function openProject(p,card){
 selectedEntry=card
 shelfTop=journal.scrollTop
 shelf.hidden=true
 detail.replaceChildren()
 detail.hidden=false
 up.textContent='← 项目体验中心'
 put(detail,'small',p.status+'　'+(p.version||''))
 put(detail,'h1',p.title)
 experience(detail,p)
 if(p.url&&p.demo)put(detail,'p',p.demo)
 let n=0
 function section(title){
  const box=put(detail,'section')
  put(box,'h2',String(++n).padStart(2,'0')+'　'+title)
  return box
 }
 const background=section('项目背景与用户痛点')
 for(const line of p.background?.length?p.background:[p.summary])put(background,'p',line)
 let path,explain
 if(p.route?.length){
  const block=section('核心功能')
  path=put(block,'div',null,'route')
  explain=put(block,'p',null,'explain')
  p.route.forEach(([name,desc],i)=>control(path,name,()=>{
   if(p.shots?.[i+1])return slide(i+1)
   for(const [j,item] of [...path.children].entries())item.ariaPressed=String(j===i)
   explain.textContent=desc
  }))
  if(p.extras)put(block,'p',p.extras)
 }
 let slide
 if(p.shots?.length){
  const block=section('产品实景')
  const strip=put(block,'div',null,'strip')
  control(strip,'‹',()=>slide(index-1)).ariaLabel='上一张'
  const caption=put(strip,'strong')
  caption.ariaLive='polite'
  control(strip,'›',()=>slide(index+1)).ariaLabel='下一张'
  const screen=put(block,'a',null,'screen')
  screen.target='_blank';screen.rel='noopener'
  const img=put(screen,'img')
  const note=put(block,'small')
  let index
  slide=i=>{
   index=(i+p.shots.length)%p.shots.length
   const shot=p.shots[index]
   img.src=screen.href=shot.src
   img.alt=shot.title+'，新标签页查看原图'
   caption.textContent=(index+1)+' / '+p.shots.length+'　'+shot.title
   note.textContent=shot.note||''
   if(path){
    for(const [j,item] of [...path.children].entries())item.ariaPressed=String(j===index-1)
    explain.textContent=p.route[index-1]?.[1]||'选择上方关卡，查看对应的操作界面。'
   }
  }
  slide(0)
 }
 if(path&&!slide)path.firstChild.click()
 if(p.tech?.length){
  const block=section('技术架构与工具')
  const tree=put(block,'div',null,'tree')
  for(const [name,...nodes] of p.tech){
   const row=put(tree,'div')
   put(row,'b',name)
   const hint=put(row,'p',nodes[0][1])
   hint.ariaLive='polite'
   for(const [key,description] of nodes){
    const item=control(row,key,()=>{
     for(const b of row.querySelectorAll('button'))b.ariaPressed=String(b===item)
     hint.textContent=description
    })
    item.onmouseenter=item.onfocus=item.onclick
   }
   row.append(hint)
   row.querySelector('button').ariaPressed='true'
  }
 }
 function timeline(title,rows){
  if(!rows?.length)return
  const roll=put(section(title),'div',null,'roll')
  for(const [name,text] of rows){
   put(roll,'h3',name)
   put(roll,'p',text)
  }
 }
 timeline('产品设计思路',p.design)
 timeline('项目复盘与个人收获',p.review)
 journal.scrollTop=0
 up.focus({preventScroll:true})
}
function returnShelf(){
 detail.hidden=true;shelf.hidden=false
 up.textContent='← 返回小屋'
 journal.scrollTop=shelfTop
 selectedEntry?.focus({preventScroll:true})
}
journal.querySelector('#exitJournal').onclick=()=>journal.close()
