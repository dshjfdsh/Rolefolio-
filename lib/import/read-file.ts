export async function readResume(file:File,onProgress:(message:string)=>void){
  if(/\.(md|markdown)$/i.test(file.name))return file.text()
  if(!/\.pdf$/i.test(file.name))throw new Error('请选择 PDF、Markdown 或 JSON 文件。')
  const pdfjs=await import('pdfjs-dist')
  pdfjs.GlobalWorkerOptions.workerSrc='/pdfjs/pdf.worker.min.mjs'
  const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),cMapUrl:'/pdfjs/cmaps/',cMapPacked:true,useSystemFonts:true})
  try{
    const doc=await task.promise
    const pages:string[]=[]
    for(let i=1;i<=doc.numPages;i++){
      onProgress('正在提取第 '+i+' / '+doc.numPages+' 页')
      const page=await doc.getPage(i)
      const content=await page.getTextContent()
      pages.push(content.items.map(item=>'str' in item?item.str+(item.hasEOL?'\n':' '):'').join('').trim())
      page.cleanup()
    }
    return pages.join('\n\n')
  }catch(error){
    if(error instanceof Error&&error.name==='PasswordException')throw new Error('PDF 已加密，请先解锁后重新导入。')
    throw new Error('无法读取此 PDF，请检查文件或改用 Markdown。')
  }finally{await task.destroy()}
}

