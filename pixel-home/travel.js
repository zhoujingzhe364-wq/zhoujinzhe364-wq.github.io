function cityDetails(parent,city,expand){
 parent.replaceChildren()
 const hero=city.cover||city.art
 if(hero){
  const cover=put(parent,'img',null,'cityHero')
  cover.src=hero;cover.alt=city.title+'封面'
 }
 const content=put(parent,'div',null,'cityText')
 put(content,'small',city.year+'　'+(city.en||''))
 put(content,'h1',city.title)
 if(city.rating)put(content,'b','★'.repeat(Number(city.rating))+'☆'.repeat(5-Number(city.rating)))
 if(city.impression)put(content,'blockquote',city.impression)
 if(city.story){put(content,'h2','旅行故事');put(content,'p',city.story)}
 if(city.sights){put(content,'h2','去过的景点');put(content,'p',city.sights)}
 for(const [key,label] of [['album','旅行相册'],['food','当地美食']]){
  if(!city[key]?.length)continue
  put(content,'h2',label)
  const gallery=put(content,'div',null,'cityPhotos')
  for(const item of city[key]){
   const box=put(gallery,'figure')
   if(item.src){
    const target=expand?control(box,'',()=>expand(item.src)):box
    const img=put(target,'img')
    img.src=item.src;img.alt=item.title||label
   }
   if(item.title)put(box,'figcaption',item.title)
  }
 }
}
