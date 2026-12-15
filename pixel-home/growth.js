const desktop=document.querySelector('#desktop')
const branches=['AI 应用能力','产品能力','数据分析','技术能力','综合能力']
function jobHeading(parent,job){
 put(parent,'small',job.period)
 put(parent,'strong',job.title)
 put(parent,'div',job.role)
 const tags=put(parent,'div',null,'tags')
 for(const t of (job.tags||'').split(/[、，,]/).map(t=>t.trim()).filter(Boolean))put(tags,'b',t)
}
function jobPage(job){
 detail.replaceChildren()
 const head=put(detail,'div',null,'jobHead')
 jobHeading(head,job)
 put(detail,'h2','工作内容')
 const duties=put(detail,'ul')
 for(const line of job.duties.split('\n').filter(t=>t.trim()))put(duties,'li',line)
 if(job.reflection){
  put(detail,'h2','实习收获')
  put(detail,'p',job.reflection)
 }
}
function skillInfo(parent,skill,items,visit){
 parent.replaceChildren()
 put(parent,'h2',skill.title)
 if(skill.description)put(parent,'p',skill.description)
 for(const ref of items.filter(item=>skill.links.includes(item.id)&&!item.hidden)){
  if(visit)control(parent,ref.title+' →',()=>visit(ref))
  else put(parent,'p',ref.title)
 }
}
if(desktop){
 const latest=projects.find(p=>!p.hidden&&/^https?:\/\//i.test(p.url||''))
 if(latest)experience(desktop,latest)
 const dock=put(desktop,'div',null,'deskDock')
 const recent=put(journal,'div',null,'growthPage')
 put(recent,'h1','近期动态')
 const updates=put(recent,'div',null,'track')
 for(const [key,label] of [['doing','正在做的事'],['learning','正在学习'],['thought','最近的想法']]){
  const value=growthData.person?.[key]
  if(!value)continue
  const note=put(updates,'article')
  put(note,'small',label)
  put(note,'strong',value)
 }
 if(updates.childElementCount)control(dock,'近期动态 →',()=>enter(recent,'电脑桌面'))
 const {email}=growthData.person||{}
 const mail=put(journal,'div',null,'growthPage')
 if(email){
  control(dock,'✉ 联系我',()=>enter(mail,'电脑桌面'))
  put(mail,'h1','联系信箱')
  put(mail,'p',email)
  put(mail,'a','写邮件 ↗','launch').href='mailto:'+email
 }
 const {jobs,skills}=growthData
 const all=[...projects,...jobs]
 const timeline=put(journal,'div',null,'growthPage')
 put(timeline,'h1','工作经历')
 const track=put(timeline,'div',null,'track')
 const treePage=put(journal,'div',null,'growthPage')
 put(treePage,'h1','个人技能树')
 const canopy=put(treePage,'div',null,'canopy')
 const info=put(treePage,'div',null,'evidence')
 info.ariaLive='polite'
 const stack=[]
 let page=desktop
 function display(next,scroll=0,focus=up){
  page=next
  for(const el of [desktop,shelf,timeline,treePage,detail,recent,mail])el.hidden=el!==page
  up.textContent=stack.at(-1)?.label||'← 返回小屋'
  journal.scrollTop=scroll
  if(journal.open)focus.focus({preventScroll:true})
 }
 function enter(next,label){
  stack.push({page,label:'← '+label,scroll:journal.scrollTop,focus:document.activeElement})
  display(next)
 }
 function visit(item){
  const source=document.activeElement
  enter(detail,page===timeline?'工作经历':'技能树')
  if(jobs.includes(item))jobPage(item)
  else {openProject(item,source);up.textContent='← 技能树'}
 }
 for(const job of jobs){
  const row=put(track,'article')
  jobHeading(row,job)
  control(row,'查看经历详情 →',()=>visit(job))
 }
 put(track,'small','更多故事，正在发生……')
 for(const [i,branch] of branches.entries()){
  const items=skills.filter(s=>s.branch===branch&&!s.hidden)
  if(!items.length)continue
  const group=put(canopy,'div')
  group.style.setProperty('--branch',['#478571','#c07636','#527496','#975d79','#877439'][i])
  put(group,'h3',branch)
  for(const skill of items){
   const linked=all.some(x=>skill.links.includes(x.id))
   if(!linked&&!skill.description){put(group,'div',skill.title,'plain');continue}
   const btn=control(group,skill.title,()=>{
    showSkill()
    if(info.getBoundingClientRect().bottom>journal.getBoundingClientRect().bottom)info.scrollIntoView({block:'nearest'})
   })
   function showSkill(){
    for(const node of canopy.querySelectorAll('button'))node.ariaPressed=String(node===btn)
    skillInfo(info,skill,all,visit)
   }
   btn.onmouseenter=btn.onfocus=showSkill
  }
 }
 canopy.querySelector('button')?.onfocus()
 display(desktop)
 for(const [id,target] of [['portfolio',shelf],['jobs',timeline],['abilities',treePage]]){
  document.getElementById(id).onclick=()=>enter(target,'电脑桌面')
 }
 function previous(){
  if(page===shelf&&!detail.hidden){returnShelf();up.textContent='← 电脑桌面';return}
  const prev=stack.pop()
  if(prev)display(prev.page,prev.scroll,prev.focus)
  else journal.close()
 }
 up.onclick=previous
 journal.oncancel=e=>{e.preventDefault();previous()}
 journal.onclose=()=>{stack.length=0;display(desktop);resetView()}
}
