const $ = id => document.getElementById(id);
function day(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
function shift(s,n){const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return day(d);}
const today=day(new Date());
$('date').value=$('anchor').value=today;
const storage=new Promise((resolve,reject)=>{
  const req=indexedDB.open('personal-work-journal-v1',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('entries',{keyPath:'id'});
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
});
storage.catch(()=>{$('status').textContent='本地存储无法打开，请检查浏览器设置。';});
async function allEntries(){
  const db=await storage;
  const rows=await new Promise((resolve,reject)=>{
    const req=db.transaction('entries').objectStore('entries').getAll();
    req.onsuccess=()=>resolve(req.result.sort((a,b)=>b.date.localeCompare(a.date)||b.created-a.created));
    req.onerror=()=>reject(req.error);
  });
  // 旧记录保留着原文件，只替换由程序生成且仍与旧节选完全相同的部分。
  for(const row of rows){
    for(const item of row.files){
      if(!item.text.includes('\uFFFD') || !/\.(?:csv|tsv|txt|md|sql)$/i.test(item.name))continue;
      const repaired=await readAttachment(item.file);
      if(!repaired.text || repaired.text.includes('\uFFFD'))continue;
      const before=materialExcerpt(item), after=materialExcerpt(repaired);
      row.done=row.done.split('\n').map(line=>line===before?after:line).join('\n');
      Object.assign(item,repaired);
    }
  }
  return rows;
}
function element(tag,text){const node=document.createElement(tag);node.textContent=text;return node;}
let attachments=[], loading=0;
function invalidate(){
  $('preview').hidden=true;$('placeholder').hidden=false;$('status').textContent='';
}
function fileView(item, draft=false){
  const box=element('div','');box.className='attachment';
  box.append(element('strong',item.name),element('small',item.status));
  if(item.text){
    const details=element('details','');details.append(element('summary','查看读取内容'),element('pre',item.text));box.append(details);
  }
  if(item.file.type.startsWith('image/')){
    const img=document.createElement('img');img.alt=item.name;
    const url=URL.createObjectURL(item.file);
    img.onload=img.onerror=()=>URL.revokeObjectURL(url);img.src=url;box.append(img);
  }
  if(draft){
    const remove=element('button','移除附件');remove.onclick=()=>{attachments=attachments.filter(a=>a!==item);box.remove();invalidate();};box.append(remove);
  } else {
    const link=element('a','取回原件');link.href='#';link.download=item.name;
    link.onclick=e=>{e.preventDefault();const url=URL.createObjectURL(item.file);const a=document.createElement('a');a.href=url;a.download=item.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);};box.append(link);
  }
  return box;
}
async function addFiles(files){
  loading++;$('generate').disabled=true;invalidate();
  try{for(const file of files){const item=await readAttachment(file,msg=>{$('status').textContent=file.name+' · '+msg;});attachments.push(item);$('attachments').append(fileView(item,true));}}
  finally{loading--;$('generate').disabled=loading>0;if(!loading)$('status').textContent='附件已就绪，可展开查看读取内容。';}
}
$('files').onchange=()=>{const files=Array.from($('files').files);$('files').value='';addFiles(files);};
$('drop').ondragover=e=>e.preventDefault();
$('drop').ondrop=e=>{e.preventDefault();addFiles(Array.from(e.dataTransfer.files));};
$('date').oninput=$('note').oninput=invalidate;
function materialExcerpt(file){
  const excerpt=file.text.split(/\r?\n/).filter(Boolean).slice(0,3).join(' / ').slice(0,160);
  return '材料《'+file.name+'》节选：'+excerpt;
}
function summarizeWork(work,files){
  const action=work.replace(/^(?:今天|今日|上午|下午)[，,\s]*(?:我)?/,'').trim();
  if(!action)return '';
  const materials=files.filter(file=>file.text);
  const note=action.toLowerCase();
  const fields=[
    ['笔记标题',/\btitle\b|笔记标题/],
    ['内容类型',/\bcontent_type\b|内容类型/],
    ['发布时间',/\bpublish_(?:date|hour)\b|发布时间|发布日期/],
    ['点赞数',/\blikes\b|点赞|获赞/],
    ['收藏数',/\bcollects?\b|收藏/],
    ['评论数',/\bcomments?\b|评论/]
  ];
  const relevant=materials.filter(file=>{
    const source=(file.name+' '+file.text).toLowerCase();
    return /小红书|笔记|excel|表格|分组|csv/.test(note) &&
      (/\.(csv|xlsx|tsv)$/i.test(file.name)||fields.filter(([,pattern])=>pattern.test(source)).length>=2);
  });
  const source=relevant.map(file=>file.text.toLowerCase()).join('\n');
  const topics=fields.filter(([,pattern])=>pattern.test(source)).map(([label])=>label);
  if(!topics.length)return action;
  const detail='相关材料包含'+topics.slice(0,6).join('、')+'等字段';
  return action+'。'+detail+'。';
}
function makeDraft(note,files){
  const done=[], todo=[];
  for(const sentence of note.split(/[。！？；;\n]+/)){
    const parts=sentence.trim().split(/(?=(?:明天|明日|次日|下一步)(?!的|前|之前))/);
    for(const part of parts){
      const clean=part.replace(/^[，,\s]+|[，,\s]+$/g,'');
      if(!clean)continue;
      if(/^(明天|明日|次日|下一步)/.test(clean) && !/^(明天|明日|次日)(的|前|之前)/.test(clean)) todo.push(clean.replace(/^(?:明天|明日|次日|下一步)[：:\s]*(?:打算|准备|计划|想要|想)?/,'')||clean);
      else done.push(summarizeWork(clean,files));
    }
  }
  return {done:done.filter(Boolean).join('\n'),todo:todo.join('\n')};
}
$('generate').onclick=()=>{
  if(!$('date').reportValidity())return;
  if(!$('note').value.trim()&&!attachments.length){$('status').textContent='请写一句工作描述，或添加附件。';return;}
  const draft=makeDraft($('note').value,attachments);
  $('done').value=draft.done;$('todo').value=draft.todo;
  $('preview').hidden=false;$('placeholder').hidden=true;
  $('status').textContent=draft.done?'请核对今日工作和明日待办，再确认保存。':'请补充你实际完成的工作，再保存日报。';
};
$('save').onclick=async()=>{
  if(!($('done').value.trim()||$('todo').value.trim())){$('status').textContent='请填写今日工作或明日待办。';return;}
  $('save').disabled=true;
  const record={id:crypto.randomUUID(),created:Date.now(),date:$('date').value,note:$('note').value.trim(),done:$('done').value.trim(),todo:$('todo').value.trim(),files:[...attachments]};
  try{
    const db=await storage;
    await new Promise((resolve,reject)=>{const tx=db.transaction('entries','readwrite');tx.objectStore('entries').add(record);tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});
    attachments=[];$('attachments').replaceChildren();$('note').value='';invalidate();
    $('status').textContent='已保存 '+record.date+' 的手记，可在「查找记录」中查看。';
  }catch{$('status').textContent='未能保存，草稿已保留。请检查浏览器存储权限或剩余空间。';}
  finally{$('save').disabled=false;}
};
function showEntry(record,focusPlan=false){
  const box=element('details','');box.className='record';
  box.append(element('summary',(focusPlan?'待办 · '+shift(record.date,1):record.date)+' · '+((focusPlan?record.todo:record.done)||record.todo).split('\n')[0].slice(0,70)));
  for(const [label,value] of [['当日原话',record.note],['日报',record.done],['次日待办 · '+shift(record.date,1),record.todo]]){
    if(value)box.append(element('h3',label),element('pre',value));
  }
  for(const f of record.files)box.append(fileView(f));
  return box;
}
function bounds(anchor,kind){
  const d=new Date(anchor+'T12:00:00');
  if(kind==='month')return [day(new Date(d.getFullYear(),d.getMonth(),1)),day(new Date(d.getFullYear(),d.getMonth()+1,0))];
  const start=shift(anchor,-((d.getDay()+6)%7));return [start,shift(start,6)];
}
function searchEntries(rows,query){
  let q=query.trim().toLowerCase(), range;
  const plan=/待办|要做什么|原本.*做|计划|准备做什么/.test(q);
  const date=q.match(/(\d{4})[-年/](\d{1,2})[-月/](\d{1,2})日?/);
  const relative=q.match(/今天|昨天|明天|本周|这周|上周|本月|这个月|上个月|上月/);
  if(date){const key=[date[1],date[2].padStart(2,'0'),date[3].padStart(2,'0')].join('-');range=[key,key];q=q.replace(date[0],'');}
  else if(relative){
    const key=relative[0];q=q.replace(key,'');
    if(key.includes('周'))range=bounds(shift(today,key==='上周'?-7:0),'week');
    else if(key.includes('月'))range=bounds(key.startsWith('上')?shift(bounds(today,'month')[0],-1):today,'month');
    else {const dateKey=shift(today,key==='昨天'?-1:key==='明天'?1:0);range=[dateKey,dateKey];}
  }
  q=q.replace(/上次|那个|这个|项目|做到哪一步了|做到哪一步|相关|有哪些|有什么|做了哪些事|做了什么|准备做什么|原本|打算|需要|查找|帮我|找一下|找回|请问|记录|手记|文件|列出|待办|要做什么|是什么|什么|工作|计划|我|的|了|[？?，。]/g,' ').trim();
  const tokens=q.match(/[a-z0-9_]+|[\u3400-\u9fff]+/g)||[];
  return rows.map(r=>{
    const when=plan?shift(r.date,1):r.date;
    if((plan&&!r.todo)||(range&&(when<range[0]||when>range[1])))return null;
    const hay=[r.note,r.done,r.todo,...r.files.map(f=>f.name+' '+f.text)].join(' ').toLowerCase();
    let score=0;
    for(const token of tokens){
      if(hay.includes(token))score+=token.length+1;
      else if(/[\u3400-\u9fff]/.test(token))for(let i=1;i<token.length;i++)if(hay.includes(token.slice(i-1,i+1)))score++;
    }
    return tokens.length&&!score?null:{r,score};
  }).filter(Boolean).sort((a,b)=>b.score-a.score).map(v=>v.r);
}
async function find(){
  try{const q=$('query').value;const rows=searchEntries(await allEntries(),q);const plans=/待办|要做什么|原本.*做|计划|准备做什么/.test(q);$('hits').replaceChildren(element('p',rows.length?'找到 '+rows.length+' 条记录':'没有匹配的记录。可以试试项目名、文件名或日期。'),...rows.map(r=>showEntry(r,plans)));}
  catch{$('hits').textContent='读取记录失败，请检查本地存储权限。';}
}
$('searchform').onsubmit=e=>{e.preventDefault();find();};
function clearReport(){$('reportOutput').hidden=true;$('range').textContent='';}
$('period').onchange=$('anchor').oninput=clearReport;
$('summarize').onclick=async()=>{
  clearReport();if(!$('anchor').value)return;
  const [start,end]=bounds($('anchor').value,$('period').value);
  try{
    const rows=(await allEntries()).filter(r=>r.date>=start&&r.date<=end).reverse();
    $('range').textContent=start+' 至 '+end+' · '+rows.length+' 条记录';
    if(!rows.length){$('range').textContent+='。这个周期还没有工作记录。';return;}
    const lines=[$('period').value==='week'?'工作周报':'工作月报',start+' 至 '+end,'','工作进展'];
    for(const r of rows.filter(r=>r.done))lines.push(r.date+'　'+r.done);
    const plans=rows.filter(r=>r.todo);
    if(plans.length){lines.push('','当时记录的计划');for(const r of plans)lines.push(shift(r.date,1)+'　'+r.todo);}
    $('report').value=lines.join('\n');$('sources').replaceChildren(...rows.map(r=>showEntry(r)));$('reportOutput').hidden=false;
  }catch{$('range').textContent='读取记录失败。';}
};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('report').value);$('status').textContent='报告已复制。';}catch{$('report').select();$('status').textContent='已选中报告，请按 Ctrl+C 复制。';}};
for(const tab of document.querySelectorAll('[data-tab]'))tab.onclick=()=>{
  for(const other of document.querySelectorAll('[data-tab]')){
    const active=other===tab;other.setAttribute('aria-pressed',String(active));$(other.dataset.tab).hidden=!active;
  }
  $('status').textContent='';
  if(tab.dataset.tab==='find')find();
  if(tab.dataset.tab==='reports')clearReport();
};
