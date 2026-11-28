import type {Config} from '@/types'
export async function callAI<T>(action:string,config:Config,payload:object={}):Promise<T>{
  const {searchKey,...model}=config
  let response:Response
  try{response=await fetch('/api/ai/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,config:model,...(action==='research-company'?{searchKey}:{})})})}
  catch{throw new Error('无法连接工作台服务，请检查网络后重试。')}
  const result=await response.json().catch(()=>null)
  if(!response.ok||!result)throw new Error(result?.error||'服务返回异常，请稍后重试。')
  return result
}
