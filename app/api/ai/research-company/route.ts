import {z} from 'zod'
import {configSchema,targetSchema,researchSchema} from '@/lib/ai/contracts'
import {completion,decode,endpoint} from '@/lib/ai/server'
import {prompts} from '@/lib/ai/prompts'
import {evidence} from '@/lib/search/company'
export const POST=endpoint(async(body,req)=>{
  const {config,searchKey,...target}=targetSchema.extend({config:configSchema,searchKey:z.string().default('')}).parse(body)
  const {sources,notice}=await evidence(target.companies,target.role,searchKey,req.signal)
  const result=decode(researchSchema,await completion(config,prompts.research,{...target,sources},req))
  return {...result,notice,sources:sources.map(({title,url})=>({title,url}))}
})
