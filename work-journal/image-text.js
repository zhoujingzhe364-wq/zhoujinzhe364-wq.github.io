let ocrAssets;
async function recognizeImage(file, progress) {
  if(!ocrAssets){
    // 普通本地 HTML 无法 fetch 同目录模型；从本地脚本载入打包的引擎和语言数据。
    ocrAssets=Promise.all(['ocr/tesseract.min.js','ocr/offline-data.js'].map(src=>new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=src;script.onload=resolve;script.onerror=reject;document.head.append(script);
    }))).catch(error=>{ocrAssets=null;throw error;});
  }
  await ocrAssets;
  const assets=window.journalOCRData;
  const workerPath=URL.createObjectURL(new Blob([assets.worker],{type:'text/javascript'}));
  const languages=['chi_sim','eng'].map(code=>({code,data:Uint8Array.from(atob(assets[code]),c=>c.charCodeAt(0))}));
  let worker;
  try{
    worker=await new Promise((resolve,reject)=>{
      Tesseract.createWorker(languages,1,{
        workerPath,workerBlobURL:false,cacheMethod:'none',errorHandler:reject,
        logger:event=>{if(event.status==='recognizing text')progress('正在识别文字 '+Math.round(event.progress*100)+'%');}
      }).then(resolve,reject);
    });
    const result=await worker.recognize(file);
    // 中英文混排时保留词间空格，连续汉字之间去掉 OCR 分词空格。
    return result.data.text.replace(/(?<=\p{Script=Han})[ \t]+(?=\p{Script=Han})/gu,'');
  } finally {
    if(worker)await worker.terminate();
    URL.revokeObjectURL(workerPath);
  }
}
