import {useState} from 'react'

async function photoData(file:File){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024)throw new Error('请选择 10 MB 以内的 JPG、PNG 或 WebP。')
  const image=await createImageBitmap(file)
  try{
    const canvas=document.createElement('canvas')
    canvas.width=240;canvas.height=320
    const context=canvas.getContext('2d')
    if(!context)throw new Error('无法处理照片。')
    const width=Math.min(image.width,image.height*3/4),height=width*4/3
    context.fillStyle='white';context.fillRect(0,0,240,320)
    context.drawImage(image,(image.width-width)/2,(image.height-height)/2,width,height,0,0,240,320)
    return canvas.toDataURL('image/jpeg',.8)
  }finally{image.close()}
}

export function ResumePhoto({photo,onChange}:{photo?:string;onChange:(photo?:string)=>void}){
  const [busy,setBusy]=useState(false),[error,setError]=useState('')
  return <div className="grid gap-2">
    {photo&&<img src={photo} alt="证件照预览" width={60} height={80}/>}
    <label>证件照（可选）<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={async event=>{
      const file=event.currentTarget.files?.[0]
      event.currentTarget.value=''
      if(!file)return
      setBusy(true);setError('')
      try{onChange(await photoData(file))}
      catch(e){setError(e instanceof Error&&e.message.startsWith('请选择')?e.message:'照片无法读取，请换一张图片。')}
      finally{setBusy(false)}
    }}/></label>
    <small>照片保存在本地，按 3:4 居中裁切，打印时显示在右上角。</small>
    {photo&&<button type="button" disabled={busy} onClick={()=>onChange(undefined)}>移除照片</button>}
    {error&&<p role="alert">{error}</p>}
  </div>
}
