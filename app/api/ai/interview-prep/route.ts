import { z } from 'zod'
import { configSchema, versionContext } from '@/lib/ai/contracts'
import { completion, decode, endpoint, RequestIssue } from '@/lib/ai/server'
import { prompts } from '@/lib/ai/prompts'

const text=z.string().trim().min(1)
const input=versionContext.extend({config:configSchema,entries:z.array(z.object({title:z.string(),body:text})).min(1)})
const resultSchema=z.object({questions:z.array(z.object({quote:text,question:text,intent:text,hint:text})).min(3).max(5)})
export const POST=endpoint(async(body,request)=>{
  const {config,...current}=input.parse(body)
  const result=decode(resultSchema,await completion(config,prompts.interview,current,request))
  for(const q of result.questions){
    if(!current.entries.some(e=>e.body.includes(q.quote))){
      throw new RequestIssue('面试题引用与当前简历不符，请重新生成。')
    }
  }
  if(new Set(result.questions.map(q=>q.question)).size!==result.questions.length){
    throw new RequestIssue('面试题有重复，请重新生成。')
  }
  return result
})
