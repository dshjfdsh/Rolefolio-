import type {Config} from '@/types'
import {eventSchema,type ImportedItem} from './schema'
export async function parseResume(text:string,config:Config,onItem:(item:ImportedItem)=>void,signal:AbortSignal){
  const {baseURL,apiKey,model}=config
  let response:Response
  try{response=await fetch('/api/ai/import-resume',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text,config:{baseURL,apiKey,model}}),signal})}
  catch{throw new Error('连接已中断，请检查工作台服务后重试。')}
  if(!response.ok||!response.body)throw new Error((await response.json().catch(()=>null))?.error||'解析请求失败。')
  const reader=response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer='',done=false
  try{
    while(true){
      const chunk=await reader.read()
      if(chunk.done)break
      const records=(buffer+chunk.value).split('\n')
      buffer=records.pop()||''
      for(const record of records){
        if(!record)continue
        const event=eventSchema.parse(JSON.parse(record))
        if(event.type==='error')throw new Error(event.message)
        if(event.type==='item')onItem(event.item)
        if(event.type==='done')done=true
      }
    }
    if(!done||buffer.trim())throw new Error('解析流提前中断，请重新解析。')
  }finally{reader.releaseLock()}
}
