import OpenAI from 'openai'
import {z} from 'zod'
import {configSchema} from '@/lib/ai/contracts'
import {endpoint,modelClient,RequestIssue} from '@/lib/ai/server'

const input=z.object({config:configSchema.pick({baseURL:true,apiKey:true})})
export const POST=endpoint(async(body,request)=>{
  const {config}=input.parse(body)
  try{
    const page=await modelClient(config,request).models.list({signal:AbortSignal.any([request.signal,AbortSignal.timeout(15000)])})
    const ids=z.array(z.object({id:z.string().min(1)})).safeParse(page.data)
    if(!ids.success)throw new RequestIssue('模型列表格式不兼容，可手动填写模型名。')
    return {models:[...new Set(ids.data.map(model=>model.id))].sort()}
  }catch(error){
    if(error instanceof OpenAI.APIError && [404,405,501].includes(error.status??0))throw new RequestIssue('服务未提供模型列表，请检查 Base URL 或手动填写模型名。')
    throw error
  }
})
