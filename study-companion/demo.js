// 演示沙盒独立于个人错题本；样例与讲解不调用模型。
const localStudy = location.origin === 'http://127.0.0.1:41831';
el('liveForm').hidden = !localStudy;
el('liveInfo').textContent = localStudy ? '输入学习内容，由已配置的模型生成简答题。' : '公开版暂未开通模型 API。上方示例可直接体验，无需登录。';
const questions = [
  {day:'今天', text:'周末可以免费听讲座，也可以做兼职赚 120 元。两者只能选一个，兼职是最佳备选。参加讲座的机会成本是多少？', answers:['0 元，因为讲座免费','120 元，来自放弃的兼职'], correct:1, why:'票价是现金支出；机会成本看的是所放弃的最佳选择。'},
  {day:'模拟次日', text:'你把空闲房间用作工作室。若不用作工作室，最佳选择是每月出租获得净收益 800 元。自用一个月的机会成本是什么？', answers:['放弃的 800 元净租金','0 元，因为房子已经买下'], correct:0, why:'房屋是否已经买下不影响这次选择。自用意味着放弃 800 元净租金。'},
  {day:'再练一题', text:'同一个晚上，你可以学习、做翻译赚 200 元，或做录入赚 90 元。只考虑收入，选择学习放弃的最佳备选是什么？', answers:['两份收入之和 290 元','翻译收入 200 元'], correct:1, why:'两份工作不能同时做，机会成本取最佳备选的价值，而非所有备选之和。'}
];
let sampleErrors=[];
function demoScreen(stage,title,text,actions){
  el('demoStage').textContent=stage;el('demoTitle').textContent=title;el('demoText').textContent=text;
  el('demoActions').replaceChildren(...actions.map(([label,fn])=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;return b;}));
}
function demoQuestion(i){
  const q=questions[i];
  demoScreen(q.day,'知识点 · 机会成本',q.text,q.answers.map((answer,n)=>[answer,()=>{
    const correct=n===q.correct;
    if(!correct)sampleErrors.push({q,answer});
    const actions=i===0?[['模拟次日 · 换题检验',()=>demoQuestion(1)]]:!correct&&i===1?[['带着错因再练一次',()=>demoQuestion(2)]]:[];
    actions.push(['查看本次练习记录',demoSummary]);
    demoScreen(q.day,correct?'回答正确':'已记入本次示例错题本','你的选择：'+answer+'。'+q.why,actions);
  }]));
}
function demoSummary(){
  demoScreen('本次体验','示例错题本',sampleErrors.length?sampleErrors.map(({q,answer})=>q.day+'：'+q.text+' 你的答案：'+answer+'。解析：'+q.why).join('\n\n'):'本次作答均正确，没有新增错题。',[['重新体验',beginDemo],['返回首页',()=>el('home').click()]]);
  el('demoText').style.whiteSpace='pre-wrap';
}
function beginDemo(){
  sampleErrors=[];el('today').hidden=true;el('demo').hidden=false;el('heading').textContent='一分钟体验';el('status').textContent='预设练习 · 仅模拟次日，不改变真实学习记录。';demoQuestion(0);
}
el('demoStart').onclick=beginDemo;
for(const id of ['home','book'])el(id).addEventListener('click',()=>{el('demo').hidden=true;});
