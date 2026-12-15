{
 const dialog=document.querySelector('#resumeGate')
 const form=dialog.querySelector('form'),input=form.querySelector('input')
 const status=dialog.querySelector('#resumeStatus'),view=dialog.querySelector('#resumeView')
 const pages=dialog.querySelector('#resumePages'),submit=form.querySelector('button')
 const initial=status.textContent
 let generation=0,payload
 const urls=[]
 function ciphertext(){
  if(!payload)payload=new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='resume-data.js'
   script.onload=()=>resolve(window.encryptedResume)
   script.onerror=()=>{payload=null;reject(new Error('load'))}
   document.head.append(script)
  })
  return payload
 }
 function fileUrl(bytes,type){
  const url=URL.createObjectURL(new Blob([bytes],{type}))
  urls.push(url)
  return url
 }
 function lock(){
  generation++
  form.reset()
  form.hidden=false
  submit.disabled=false
  view.hidden=true
  status.textContent=initial
  pages.replaceChildren()
  for(const a of view.querySelectorAll('a'))a.removeAttribute('href')
  for(const url of urls.splice(0))URL.revokeObjectURL(url)
 }
 dialog.querySelector('#cancelResume').onclick=dialog.querySelector('#lockResume').onclick=()=>dialog.close()
 dialog.addEventListener('close',lock)
 window.addEventListener('pagehide',()=>{if(dialog.open){lock();dialog.close()}})
 form.onsubmit=async event=>{
  event.preventDefault()
  if(submit.disabled)return
  if(!window.crypto?.subtle){status.textContent='请使用支持加密的浏览器，通过 HTTPS 打开主页。';return}
  const id=++generation
  submit.disabled=true
  status.textContent='正在解锁简历…'
  try{
   const password=new TextEncoder().encode(input.value)
   input.value=''
   const base=await crypto.subtle.importKey('raw',password,'PBKDF2',false,['deriveKey'])
   password.fill(0)
   const data=Uint8Array.from(atob(await ciphertext()),c=>c.charCodeAt(0))
   const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:data.slice(0,16),iterations:1000000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt'])
   const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(16,28)},key,data.subarray(28))
   if(id!==generation||!dialog.open)return
   const bytes=new Uint8Array(plain),sizes=new DataView(plain)
   let pos=0
   function nextFile(type){
    const length=sizes.getUint32(pos)
    pos+=4
    const url=fileUrl(bytes.subarray(pos,pos+length),type)
    pos+=length
    return url
   }
   const pdf=nextFile('application/pdf')
   for(const a of view.querySelectorAll('a'))a.href=pdf
   while(pos<bytes.length){
    const image=new Image()
    image.alt='简历第 '+(pages.childElementCount+1)+' 页'
    image.src=nextFile('image/jpeg')
    pages.append(image)
   }
   bytes.fill(0)
   form.hidden=true
   view.hidden=false
   status.textContent='共 '+pages.childElementCount+' 页 · 可滚动阅读或打开 PDF 放大查看'
   dialog.querySelector('#lockResume').focus()
   pages.scrollTop=0
  }catch(error){
   if(id!==generation)return
   status.textContent=error.name==='OperationError'?'密码不正确或文件已损坏，请重试。':'简历加载失败，请刷新后重试。'
   input.focus()
  }finally{if(id===generation)submit.disabled=false}
 }
}
