import OpenAI from 'openai'
import {z} from 'zod'
import {configSchema,presets} from './contracts'
import {prompts} from './prompts'
export class RequestIssue extends Error{}
export function endpoint(handler:(body:unknown,request:Request)=>Promise<unknown>){
  return async(request:Request)=>{
    try{
      const origin=request.headers.get('origin')
      if(origin&&new URL(origin).host!==request.headers.get('host'))return Response.json({error:'请求来源不匹配。'},{status:403})
      if(!request.headers.get('content-type')?.includes('application/json'))return Response.json({error:'请发送 JSON。'},{status:415})
      const result=await handler(await request.json(),request)
      if(result instanceof Response)return result
      return Response.json(result,{headers:{'Cache-Control':'no-store'}})
    }catch(e){
      const {message,status}=describeError(e)
      return Response.json({error:message},{status})
    }
  }
}
export function modelClient(config:{baseURL:string;apiKey:string},request:Request){
  const url=new URL(config.baseURL)
  const local=['127.0.0.1','localhost','[::1]']
  const allowed=[...presets.filter(p=>p.name!=='Ollama').map(p=>new URL(p.baseURL).origin),...(process.env.ROLEFOLIO_MODEL_ORIGINS||'').split(',').map(s=>s.trim())]
  const personal=process.env.ROLEFOLIO_RESTRICT_MODEL_ORIGINS!=='1'&&local.includes(new URL(request.url).hostname)&&local.some(h=>request.headers.get('host')?.split(/:(?=\d+$)/)[0]===h)
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.search||url.hash||(!personal&&!allowed.includes(url.origin)))throw new RequestIssue('请使用有效模型地址。远程部署的自定义服务需在 ROLEFOLIO_MODEL_ORIGINS 中允许该来源。')
  url.pathname=url.pathname.replace(/\/+$/,'').replace(/\/(?:chat\/completions|models)$/,'')
  return new OpenAI({baseURL:url.href.replace(/\/$/,''),apiKey:config.apiKey||'local',maxRetries:0,timeout:90000,fetchOptions:{redirect:'error'}})
 }
export async function completion(config:z.infer<typeof configSchema>,instruction:string,input:unknown,request:Request,onDelta?:(text:string)=>void){
  const client=modelClient(config,request)
  const deadline=AbortSignal.timeout(90000)
  const stream=await client.chat.completions.create({model:config.model,stream:true,messages:[{role:'system',content:instruction+' '+prompts.boundary},{role:'user',content:JSON.stringify(input)}]},{signal:AbortSignal.any([request.signal,deadline])})
  let text=''
  try{
    for await(const chunk of stream){const delta=chunk.choices[0]?.delta.content;if(delta){text+=delta;onDelta?.(delta)}}
  }catch(error){if(deadline.aborted)throw new RequestIssue('模型响应超时，请重试或缩短输入。');throw error}
  if(!text.trim())throw new RequestIssue('模型返回空内容，请更换模型后重试。')
  return text.trim()
}
export function decode<T>(schema:z.ZodType<T>,text:string):T{
  try{return schema.parse(JSON.parse(text.replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,'')))}
  catch{throw new RequestIssue('模型输出格式不完整，请重试或更换模型。')}
}
export function exact(expected:string[],actual:string[]){
  if(actual.length!==expected.length||new Set(actual).size!==actual.length||expected.some(k=>!actual.includes(k)))throw new RequestIssue('模型结果有重复或遗漏，请重新生成。')
}

export function describeError(e:unknown){
  if(e instanceof RequestIssue)return {status:422,message:e.message}
  if(e instanceof z.ZodError||e instanceof SyntaxError)return {status:400,message:'请求内容不完整，请检查输入与模型配置。'}
  if(e instanceof OpenAI.APIConnectionTimeoutError||e instanceof OpenAI.APIUserAbortError)return {status:504,message:'模型请求已超时或中止，请检查网络后重试。'}
  const upstream=e instanceof OpenAI.APIError?e.status:undefined
  const message=upstream===401||upstream===403?'模型认证失败，请检查 API Key。':upstream===429?'模型请求受限，请稍后重试。':upstream===404?'模型或接口不存在，请检查 Base URL 和 Model Name。':upstream===408||upstream===504?'模型响应超时，请重试或缩短输入。':'模型请求失败，请检查网络与模型服务状态。'
  return {status:502,message}
}


