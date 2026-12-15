const atlas=document.querySelector('#atlas')
;(()=>{
 const home=atlas.querySelector('#travelHome'),page=atlas.querySelector('#cityPage'),back=atlas.querySelector('#atlasBack')
 const cards=atlas.querySelector('#postcards'),tip=atlas.querySelector('#mapTip'),viewer=document.querySelector('#viewer')
 const canvas=atlas.querySelector('#earth'),ctx=canvas.getContext('2d')
 const lights=put(atlas.querySelector('#sky'),'div',null,'pinLights')
 const cities=growthData.trips
 const rad=Math.PI/180, clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
 let lat=37,lon=118,scale=2.15,visible=cities,pixels,pins=[],drag,queued=false,lastTop=0,previous
 const texture=new Image()
 texture.onload=()=>{
  const buf=document.createElement('canvas')
  buf.width=texture.width;buf.height=texture.height
  const c=buf.getContext('2d')
  c.drawImage(texture,0,0)
  pixels=c.getImageData(0,0,buf.width,buf.height).data
  update()
 }
 const loader=new MutationObserver(()=>{
  if(!atlas.open)return
  loader.disconnect()
  const script=document.createElement('script')
  script.src='earth.js'
  script.onload=()=>{texture.src=earthSource}
  script.onerror=()=>{tip.textContent='地球加载失败，仍可浏览下方城市。';tip.hidden=false;loader.observe(atlas,{attributes:true,attributeFilter:['open']})}
  document.head.append(script)
 })
 loader.observe(atlas,{attributes:true,attributeFilter:['open']})
 function update(){
  if(!queued){queued=true;requestAnimationFrame(draw)}
 }
 function draw(){
  queued=false
  if(!pixels||!atlas.open||home.hidden||!canvas.clientWidth)return
  const d=drag?0.65:Math.min(devicePixelRatio,1.6)
  const w=canvas.width=Math.round(canvas.clientWidth*d),h=canvas.height=Math.round(canvas.clientHeight*d)
  const radius=Math.min(h,w)*scale,cos=Math.cos(lat*rad),sin=Math.sin(lat*rad)
  const image=ctx.createImageData(w,h),out=image.data
  // 逆正射投影：屏幕像素还原为球面经纬度，再采样等距圆柱地球纹理。
  for(let j=0;j<h;j++){
   const y=(h/2-j)/radius
   for(let i=0;i<w;i++){
    const x=(i-w/2)/radius,r=x*x+y*y,k=4*(j*w+i)
    if(r>1){
     if(r<1.26){out[k]=76;out[k+1]=167;out[k+2]=255;out[k+3]=160*Math.exp((1-r)*18)}
     continue
    }
    const z=Math.sqrt(1-r)
    const u=((lon+Math.atan2(x,z*cos-y*sin)/rad+540)%360+360)%360
    const v=Math.acos(clamp(y*cos+z*sin,-1,1))/Math.PI
    const pos=(Math.min(texture.height-1,Math.floor(v*texture.height))*texture.width+Math.floor(u*texture.width/360))*4
    const l=.44+.38*z-.22*x+.12*y,edge=105*(1-z)**3
    out[k]=pixels[pos]*l+edge*.45
    out[k+1]=pixels[pos+1]*l+edge+10
    out[k+2]=pixels[pos+2]*l+edge*1.8+25
    out[k+3]=255
   }
  }
  ctx.putImageData(image,0,0)
  pins=[]
  lights.replaceChildren()
  for(const city of visible){
   const a=city.lat*rad,b=(city.lon-lon)*rad,f=Math.cos(a)*Math.cos(b)
   if(Math.sin(a)*sin+f*cos<=0)continue
   const x=w/2+radius*Math.cos(a)*Math.sin(b),y=h/2-radius*(Math.sin(a)*cos-f*sin)
   if(x<0||x>w||y<0||y>h)continue
   pins.push({city,x:x/w*canvas.clientWidth,y:y/h*canvas.clientHeight})
   if(!drag){
    const glow=put(lights,'i')
    glow.style.left=x/w*100+'%'
    glow.style.top=y/h*100+'%'
   }
   ctx.beginPath();ctx.arc(x,y,(scale<1?2.2:3.7)*d,0,Math.PI*2)
   ctx.fillStyle='#ffe983';ctx.shadowColor='#ffba20';ctx.shadowBlur=9*d
   ctx.fill();ctx.lineWidth=d;ctx.strokeStyle='#88510a';ctx.stroke()
  }
 }
 function view(x,y,z){
  lon=x;lat=clamp(y,-89,89);scale=clamp(z,.44,26)
  tip.textContent='';update()
 }
 atlas.querySelector('#china').onclick=()=>view(118,37,2.15)
 atlas.querySelector('#world').onclick=()=>view(110,30,.44)
 const [plus,minus]=atlas.querySelectorAll('.magnify button')
 plus.onclick=()=>view(lon,lat,scale*1.65)
 minus.onclick=()=>view(lon,lat,scale/1.65)
 canvas.onwheel=e=>{e.preventDefault();view(lon,lat,scale*Math.exp(-e.deltaY*.0015))}
 canvas.onkeydown=e=>{
  const step=10/scale
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  view(lon+(e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0),lat+(e.key==='ArrowUp'?step:e.key==='ArrowDown'?-step:0),scale)
 }
 function nearby(e){
  return pins.map(pin=>({...pin,distance:Math.hypot(pin.x-e.offsetX,pin.y-e.offsetY)})).filter(p=>p.distance<13).sort((a,b)=>a.distance-b.distance)
 }
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,lon,lat,id:e.pointerId}
 }
 canvas.onpointermove=e=>{
  if(!drag){
   const hit=nearby(e)[0]
   tip.textContent=hit?.city.title||''
   canvas.style.cursor=hit?'pointer':'grab';return
  }
  if(e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)>4)drag.moved=true
  if(!drag.moved)return
  const s=1/(Math.min(canvas.clientHeight,canvas.clientWidth)*scale*rad)
  view(drag.lon-dx*s/Math.max(.25,Math.cos(drag.lat*rad)),drag.lat+dy*s,scale)
 }
 canvas.onpointercancel=()=>{drag=null;update()}
 canvas.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(!drag.moved){
   const hit=nearby(e)
   if(hit.length>1&&scale<18)view(hit[0].city.lon,hit[0].city.lat,scale*4)
   else if(hit.length)openCity(hit[0].city)
  }
  drag=null;update()
 }
 function openCity(city){
  lastTop=atlas.scrollTop;previous=document.activeElement
  view(Number(city.lon),Number(city.lat),9)
  cityDetails(page,city,src=>{viewer.querySelector('img').src=src;viewer.showModal()})
  home.hidden=true;page.hidden=false
  back.textContent='← 城市收藏册';atlas.scrollTop=0;back.focus()
 }
 function leave(){
  if(page.hidden){atlas.close();return}
  page.hidden=true;home.hidden=false;back.textContent='← 返回小屋'
  atlas.scrollTop=lastTop;previous?.focus({preventScroll:true});update()
 }
 viewer.querySelector('button').onclick=()=>viewer.close()
 back.onclick=leave
 atlas.querySelector('#atlasExit').onclick=()=>atlas.close()
 atlas.oncancel=e=>{e.preventDefault();leave()}
 atlas.onclose=()=>{
  if(!page.hidden)leave()
  atlas.scrollTop=0
  if(!document.querySelector('#leisure').open)resetView()
 }
 const nav=atlas.querySelector('nav')
 for(const year of ['全部',...new Set(cities.map(c=>c.year).sort().reverse())]){
  const button=control(nav,year,()=>{
   for(const item of nav.children)item.ariaPressed=String(item===button)
   visible=cities.filter(c=>year==='全部'||c.year===year)
   atlas.querySelector('#collection h2').textContent='城市收藏册 · '+visible.length
   cards.replaceChildren()
   for(const city of visible){
    const card=control(cards,'',()=>openCity(city))
    if(city.cover||city.art){
     const img=put(card,'img')
     img.alt='';img.loading='lazy';img.src=city.cover||city.art
    }
    put(card,'strong',city.title);put(card,'small',city.year)
   }
   view(118,37,2.15)
  })
 }
 nav.firstChild.click()
 new ResizeObserver(update).observe(canvas)
})()
