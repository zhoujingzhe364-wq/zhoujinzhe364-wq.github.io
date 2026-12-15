function openGuide(){
 const panel=document.querySelector('#guide')
 const log=panel.querySelector('[role=log]'),nav=panel.querySelector('nav')
 const form=panel.querySelector('form'),input=form.querySelector('input')
 const {person,jobs,skills,trips,interests}=growthData
 const visible=items=>(items||[]).filter(item=>!item.hidden)
 const normalize=s=>s.toLowerCase().replace(/[\s，。！？、,.!?]/g,'')
 const topics=[]
 function topic(label,words,answer,source,url){
  if(answer)topics.push({label,words:[label,...words].map(normalize).filter(Boolean),answer,source,url})
 }
 topic('介绍一下自己',['自我介绍','你是谁','小飞是谁','介绍小飞','认识小飞','介绍一下小飞'],person.about,'个人档案')
 for(const p of visible(projects)){
  topic(p.title,[p.title.replace(/^AI\s*/i,'')],p.summary,'我的项目 · '+p.title,p.url)
 }
 const work=visible(jobs)
 topic('实习经历',['实习','工作经历','工作内容','在哪家公司'],work.map(j=>[j.title,j.role,j.period,j.duties].filter(Boolean).join('\n')).join('\n\n'),'工作经历')
 const known=visible(skills)
 topic('擅长什么',['技能','会什么','掌握','技术栈','能力有哪些'],known.map(s=>s.title).join('、'),'个人技能树')
 topic('做过哪些项目',['做过什么项目','项目','作品','体验产品'],visible(projects).map(p=>p.title+' · '+p.summary).join('\n'),'我的项目',visible(projects).length===1?visible(projects)[0].url:null)
 for(const s of known)topic(s.title,[],s.description||s.title,'个人技能树 · '+s.title)
 topic('最近在做什么',['最近在忙','近况','近期动态','正在做','最近在学'],[person.doing&&'正在做的事：'+person.doing,person.learning&&'正在学习：'+person.learning].filter(Boolean).join('\n'),'近期动态')
 topic('在哪里上学',['学校','专业','学历','大学','读什么'],[person.school,person.major,person.education].filter(Boolean).join(' · '),'个人档案')
 topic('家乡',['哪里人','来自哪里'],person.hometown,'个人档案')
 topic('旅行足迹',['去过','旅行','城市','旅游'],visible(trips).map(t=>t.title).join('、'),'旅行足迹')
 for(const item of visible(interests))topic(item.title,item.items,item.items.join('、'),'兴趣收藏馆 · '+item.title)
 for(const [question,answer,hidden] of person.chat||[]){
  if(hidden)continue
  const keys=[]
  if(/规划/.test(question))keys.push('未来','职业规划')
  if(/爱好/.test(question))keys.push('爱好','兴趣爱好','喜欢做什么')
  if(/为什么.*产品/.test(question))keys.push('为什么想做产品','为什么想成为产品','为什么对ai','为什么喜欢ai')
  if(/怎样的人/.test(question))keys.push('性格','怎样的人')
  topic(question,keys,answer,'人物问答')
 }
 if(person.email)topic('联系小飞',['联系','邮箱','邮件'],person.email,'联系信箱','mailto:'+person.email)
 function bubble(text,cls){
  const el=put(log,'article',text,cls)
  el.setAttribute('aria-label',cls?'访客':'小智')
  return el
 }
 function ask(question){
  if(!question)return
  bubble(question,'mine')
  const q=normalize(question)
  let match,score=0
  if(!/密码|电话|手机号|生日|出生|住址|身份证|微信|私密|薪资|工资|简历/.test(q)){
   for(const t of topics)for(const word of t.words){
    if(q.includes(word)&&word.length>score){match=t;score=word.length}
   }
  }
  const response=bubble(match?.answer||'公开资料里没有找到对应答案。可以试试下面的问题。')
  if(match){
   put(response,'small','来自 · '+match.source)
   if(match.source==='联系信箱')put(response,'a','写邮件 ↗').href=match.url
   else if(/^https?:\/\//i.test(match.url||'')){
    const a=put(response,'a','体验项目 ↗')
    a.href=match.url;a.target='_blank';a.rel='noopener noreferrer'
   }
  }
  input.value=''
  response.scrollIntoView({block:'nearest'})
 }
 if(!panel.querySelector('svg'))panel.querySelector('header').prepend(document.querySelector('#botPet svg').cloneNode(true))
 bubble('你好，我是小智！你可以问我关于'+(person.nickname||'屋主')+'的问题。下面的回答摘自公开资料。')
 for(const t of topics.slice(0,5))control(nav,t.label,()=>ask(t.label))
 form.onsubmit=e=>{e.preventDefault();ask(input.value.trim())}
 panel.querySelector('header button').onclick=()=>panel.close()
 panel.onclose=()=>{
  form.reset()
  log.replaceChildren()
  nav.replaceChildren()
 }
 panel.showModal()
}
