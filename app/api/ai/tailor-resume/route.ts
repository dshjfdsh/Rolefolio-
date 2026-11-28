import {configSchema,tailorSchema,decisionSchema} from '@/lib/ai/contracts'
import {completion,decode,endpoint,exact,RequestIssue} from '@/lib/ai/server'
import {checkRewrite} from '@/lib/ai/polish'
import {prompts,polishPrompt} from '@/lib/ai/prompts'
export const POST=endpoint(async(body,req)=>{
  const {config,...target}=tailorSchema.extend({config:configSchema}).parse(body)
  const result=decode(decisionSchema,await completion(config,polishPrompt(prompts.tailor,target.polishLevel),target,req))
  exact(target.items.map(i=>i.id),result.entries.map(e=>e.id))
  if(!result.entries.some(e=>e.selected))throw new RequestIssue('模型未选中任何经历，请重新生成。')
  const sources=new Map(target.items.map(i=>[i.id,[i.title,...i.tags,i.body].join(' ')]))
  for(const entry of result.entries)if(entry.selected)checkRewrite(entry.body,sources.get(entry.id)!)
  return result
})

