// 读取 XLSX 中的工作表和共享字符串。只展开预览所需的 XML 文件。
async function workbookPreview(file) {
  if (file.size > 24 * 1024 * 1024) throw Error();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const view = new DataView(bytes.buffer);
  const u16 = i => view.getUint16(i,true), u32 = i => view.getUint32(i,true);
  let end = bytes.length-22;
  while (end >= Math.max(0,bytes.length-65557) && u32(end)!==0x06054b50) end--;
  if (end < 0 || u32(end)!==0x06054b50) throw Error();
  let p = u32(end+16);
  const entries = new Map();
  const decoder = new TextDecoder();
  for(let i=0;i<u16(end+10);i++){
    if(u32(p)!==0x02014b50) throw Error();
    const n=u16(p+28);
    entries.set(decoder.decode(bytes.subarray(p+46,p+46+n)),{method:u16(p+10),length:u32(p+20),size:u32(p+24),offset:u32(p+42)});
    p+=46+n+u16(p+30)+u16(p+32);
  }
  async function xml(path) {
    const e=entries.get(path);
    if(!e || e.size>8*1024*1024) throw Error();
    const start=e.offset+30+u16(e.offset+26)+u16(e.offset+28);
    const part=file.slice(start,start+e.length);
    let data;
    if(e.method===0) data=await part.text();
    else if(e.method===8) data=await new Response(part.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    else throw Error();
    const doc=new DOMParser().parseFromString(data,'application/xml');
    if(doc.querySelector('parsererror')) throw Error();
    return doc;
  }
  const book=await xml('xl/workbook.xml'), rel=await xml('xl/_rels/workbook.xml.rels');
  const strings=entries.has('xl/sharedStrings.xml') ? [...(await xml('xl/sharedStrings.xml')).getElementsByTagNameNS('*','si')].map(s=>s.textContent) : [];
  const lines=[];
  for(const sheet of [...book.getElementsByTagNameNS('*','sheet')].slice(0,3)){
    const id=sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
    const target=[...rel.getElementsByTagNameNS('*','Relationship')].find(r=>r.getAttribute('Id')===id)?.getAttribute('Target');
    if(!target) continue;
    const path=new URL(target,'https://local.invalid/xl/').pathname.slice(1);
    const page=await xml(path);
    lines.push('工作表：'+sheet.getAttribute('name'));
    for(const row of [...page.getElementsByTagNameNS('*','row')].slice(0,12)){
      const values=[...row.getElementsByTagNameNS('*','c')].slice(0,12).map(c=>{
        const value=c.getElementsByTagNameNS('*','v')[0]?.textContent || '';
        const t=c.getAttribute('t');
        return (t==='s' ? strings[Number(value)] || '' : t==='inlineStr' ? c.textContent : value).slice(0,160);
      });
      lines.push(values.join(' ｜ '));
    }
  }
  return lines.join('\n').slice(0,5000);
}
async function textPreview(file) {
  const bytes=new Uint8Array(await file.slice(0,32000).arrayBuffer());
  let encoding='utf-8';
  if(bytes[0]===0xff && bytes[1]===0xfe) encoding='utf-16le';
  else if(bytes[0]===0xfe && bytes[1]===0xff) encoding='utf-16be';
  else if(bytes[0]!==0xef || bytes[1]!==0xbb || bytes[2]!==0xbf){
    // Excel 在中文 Windows 上导出的 CSV 常使用 GBK。流式解码避免截断字符造成误判。
    try {new TextDecoder('utf-8',{fatal:true}).decode(bytes,{stream:bytes.length<file.size});}
    catch {encoding='gb18030';}
  }
  const text=new TextDecoder(encoding,{fatal:true}).decode(bytes,{stream:bytes.length<file.size}).trim().slice(0,5000);
  return {text,encoding};
}
async function readAttachment(file,onProgress=()=>{}) {
  const ext=file.name.split('.').pop().toLowerCase();
  const item={file,name:file.name,text:'',status:'原件归档'};
  try {
    if(ext==='xlsx') {
      item.text=await workbookPreview(file);
      item.status='已读取表格节选';
    } else if(['csv','tsv','txt','md','sql'].includes(ext)) {
      const preview=await textPreview(file);
      item.text=preview.text;
      item.status='已读取文本节选 · '+preview.encoding.toUpperCase();
    } else if(file.type.startsWith('image/')) {
      onProgress('正在识别图片文字');
      item.text=(await recognizeImage(file,onProgress)).trim();
      item.status=item.text?'已识别图片文字':'未识别到文字 · 可查看原图';
    }
  } catch {item.status='内容未能解析 · 原件可归档';}
  return item;
}
