import {configSchema,targetSchema,groupsSchema} from '@/lib/ai/contracts'
import {completion,decode,endpoint,exact} from '@/lib/ai/server'
import {prompts} from '@/lib/ai/prompts'
export const POST=endpoint(async(body,req)=>{
  const {config,...target}=targetSchema.extend({config:configSchema}).parse(body)
  const result=decode(groupsSchema,await completion(config,prompts.cluster,target,req))
  exact(target.companies,result.groups.flatMap(g=>g.companies))
  return result
})
