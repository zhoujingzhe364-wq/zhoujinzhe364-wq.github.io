const travelPlaces=[
 ['天津','Tianjin',117.20,39.13],['衡水','Hengshui',115.67,37.74],['沧州','Cangzhou',116.84,38.30],
 ['德州','Dezhou',116.36,37.44],['沈阳','Shenyang',123.43,41.80],['大连','Dalian',121.61,38.91],
 ['唐山','Tangshan',118.18,39.63],['北京','Beijing',116.41,39.90],['淄博','Zibo',118.05,36.81],
 ['石家庄','Shijiazhuang',114.51,38.04],['济南','Jinan',117.12,36.65],['青岛','Qingdao',120.38,36.07],
 ['苏州','Suzhou',120.58,31.30],['徐州','Xuzhou',117.28,34.21],['秦皇岛','Qinhuangdao',119.60,39.94]
]
const initialTrips=travelPlaces.map(([title,en,lon,lat],i)=>({title,en,lon,lat,year:String(i<7?2026:i<14?2025:2024),art:'covers/'+i+'.png'}))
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
