const el=id=>document.getElementById(id);
const store='study-companion-v1';
const state=JSON.parse(localStorage.getItem(store)||'{"errors":[],"session":null}');
let view='home',busy=false;
function date(offset=0){const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function save(){localStorage.setItem(store,JSON.stringify(state));}
function due(){return state.errors.filter(e=>!e.mastered&&e.due<=date());}
function render(){
  const session=state.session, practice=view==='home'&&session;
  el('today').hidden=view!=='home'||!!practice;el('exercise').hidden=!practice;el('mistakes').hidden=view!=='book';
  el('heading').textContent=view==='book'?'错题本':practice?'练习台':'今日学习';
  el('reviewCard').hidden=!due().length;el('due').textContent='有 '+due().length+' 条错题到了复测时间。';
  if(practice){
    const q=session.questions[session.index],g=session.grade;
    el('progress').textContent=(session.reviewId?'隔天复测':'今日练习')+' · '+(session.index+1)+' / '+session.questions.length;
    el('question').textContent=q.text;el('answer').value=session.answer||'';el('answer').disabled=!!g;
    el('submit').hidden=!!g;el('next').hidden=!g;el('next').textContent=session.index+1===session.questions.length?'完成练习':'下一题';
    el('feedback').textContent=g?({correct:'答对了',wrong:'已记入错题本，明天换题复测',uncertain:'判分不确定，本次不计对错'}[g.verdict]+'\n'+g.explanation+'\n参考答案：'+q.key):'';
  }
  if(view==='book'){
    const box=el('mistakes');box.replaceChildren();
    if(!state.errors.length)box.textContent='错题本还是空的。正式提交后，答错的题会收录在这里。';
    for(const e of [...state.errors].reverse()){
      const card=document.createElement('details'),title=document.createElement('summary'),body=document.createElement('pre');
      title.textContent=e.topic+' · '+(e.mastered?'初步掌握':'下次复测 '+e.due);
      body.textContent=e.history.map(h=>[h.date+' · '+({wrong:'答错',correct:'独立通过',uncertain:'待核实'}[h.verdict]),h.text,'你的答案：'+h.answer,'参考答案：'+h.key,h.explanation].join('\n')).join('\n\n');
      card.append(title,body);box.append(card);
    }
  }
}
async function request(action,input,apply){
  if(busy)return;busy=true;
  document.querySelectorAll('button,textarea').forEach(b=>b.disabled=true);
  el('status').textContent='正在请模型'+({quiz:'出题',grade:'核对答案',review:'生成变式题'}[action])+'…';
  try{
    const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,input})});
    const data=await res.json();if(!res.ok)throw Error(data.error);
    el('status').textContent='';apply(data);save();
  }catch(e){el('status').textContent=e.message||'请求失败，请重试。';}
  finally{busy=false;document.querySelectorAll('button,textarea').forEach(b=>b.disabled=false);render();}
}
function start(questions,reviewId=null){state.session={questions,reviewId,index:0,grade:null,answer:''};}
el('generate').onclick=()=>{
  if(!el('topic').value.trim()){el('status').textContent='先写一句今天学了什么。';return;}
  request('quiz',{topic:el('topic').value,notes:el('notes').value},data=>{
    if(data.clarify)el('status').textContent='请补充到学习描述中：'+data.clarify;
    else start(data.questions);
  });
};
el('review').onclick=()=>{
  const e=due()[0];if(!e)return;
  request('review',{topic:e.topic,original:e.history[0],latest:e.history.at(-1),previous:e.history.slice(-6).map(h=>h.text)},data=>{
    if(e.history.some(h=>h.text.trim()===data.questions[0].text.trim()))throw Error('模型重复了原题，请重新生成变式题。');
    start(data.questions,e.id);
  });
};
el('answer').oninput=()=>{state.session.answer=el('answer').value;save();};
el('submit').onclick=()=>{
  const s=state.session,q=s.questions[s.index],answer=el('answer').value.trim();
  if(!answer){el('status').textContent='请先填写答案。';return;}
  request('grade',{question:q,answer},grade=>{
    s.answer=answer;s.grade=grade;
    let e=state.errors.find(item=>item.id===s.reviewId);
    if(!e&&grade.verdict==='wrong'){
      e={id:crypto.randomUUID(),topic:q.topic,passes:0,history:[]};state.errors.push(e);
    }
    if(e){
      e.history.push({date:date(),text:q.text,key:q.key,answer,...grade});
      if(grade.verdict==='wrong')e.passes=0;
      if(grade.verdict==='correct')e.passes++;
      e.mastered=e.passes>=2;e.due=date(1);
    }
  });
};
el('next').onclick=()=>{const s=state.session;if(++s.index>=s.questions.length){state.session=null;el('status').textContent='本组练习已完成。';}else{s.grade=null;s.answer='';}save();render();};
for(const page of ['home','book'])el(page).onclick=()=>{view=page;el('status').textContent='';render();};
render();
