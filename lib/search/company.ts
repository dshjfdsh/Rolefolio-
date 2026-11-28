import {z} from 'zod'
const results=z.object({results:z.array(z.object({title:z.string(),url:z.url().regex(/^https?:\/\//),content:z.string()}))})
export async function evidence(companies:string[],role:string,key:string,signal:AbortSignal){
  const sources:{title:string;url:string;content:string}[]=[]
  let missing=0
  if(key.trim()){
    for(let i=0;i<companies.length;i+=4){
      const batch=await Promise.all(companies.slice(i,i+4).map(async company=>{
        try{
          const response=await fetch('https://api.tavily.com/search',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify({query:company+' '+role+' 招聘 业务 技术栈 面试',max_results:2}),signal:AbortSignal.any([signal,AbortSignal.timeout(9000)]),cache:'no-store'})
          if(!response.ok)return []
          return results.parse(await response.json()).results.map(r=>({...r,content:r.content.slice(0,800)}))
        }catch{return []}
      }))
      signal.throwIfAborted()
      for(const list of batch){if(!list.length)missing++;sources.push(...list)}
    }
  }
  const notice=!key.trim()?'未配置搜索 Key，使用模型知识与岗位资料分析。':!sources.length?'联网搜索不可用，已使用模型知识与岗位资料。':missing?'部分公司缺少检索结果，已补充模型分析。':'已使用联网检索资料。'
  return {sources,notice}
}
