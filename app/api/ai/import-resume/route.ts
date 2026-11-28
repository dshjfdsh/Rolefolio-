import {z} from 'zod'
import {configSchema} from '@/lib/ai/contracts'
import {endpoint,completion,describeError,RequestIssue} from '@/lib/ai/server'
import {prompts} from '@/lib/ai/prompts'
import {kinds} from '@/types'
import type {ImportEvent} from '@/lib/import/schema'

const input=z.object({config:configSchema,text:z.string().trim().min(1)})
const record=z.object({title:z.string().trim().min(1),kind:z.enum(kinds),tags:z.array(z.string()),lines:z.array(z.number().int().positive()).min(1)})
export const POST=endpoint(async(body,req)=>{
  const {config,text}=input.parse(body)
  const lines=text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
  const stream=new ReadableStream<Uint8Array>({
    async start(controller){
      const encoder=new TextEncoder()
      function send(event:ImportEvent){controller.enqueue(encoder.encode(JSON.stringify(event)+'\n'))}
      let buffer='',count=0
      function consume(line:string){
        if(!line.trim()||/^\s*\x60\x60\x60/.test(line))return
        let item:z.infer<typeof record>
        try{item=record.parse(JSON.parse(line))}catch{throw new RequestIssue('模型输出格式不完整，请重试或更换模型。')}
        if(item.lines.some(n=>n>lines.length))throw new RequestIssue('模型引用了不存在的原文行，请重试。')
        const indices=Array.from(new Set(item.lines)).sort((a,b)=>a-b)
        send({type:'item',item:{title:item.title,kind:item.kind,tags:item.tags,body:indices.map(n=>lines[n-1]).join('\n')}})
        count++
      }
      try{
        await completion(config,prompts.importResume,{categories:kinds,lines:lines.map((text,i)=>({n:i+1,text}))},req,delta=>{
          const chunks=(buffer+delta).split('\n')
          buffer=chunks.pop()||''
          chunks.forEach(consume)
        })
        consume(buffer)
        if(!count)throw new RequestIssue('没有识别出可导入的经历，请调整原文后重试。')
        send({type:'done'})
      }catch(error){if(!req.signal.aborted)send({type:'error',message:describeError(error).message})}
      finally{if(!req.signal.aborted)controller.close()}
    }
  })
  return new Response(stream,{headers:{'Content-Type':'application/x-ndjson; charset=utf-8','Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no'}})
})
