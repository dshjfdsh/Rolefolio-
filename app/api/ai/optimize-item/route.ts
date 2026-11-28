import { z } from 'zod'
import { configSchema, versionContext } from '@/lib/ai/contracts'
import { completion, decode, endpoint } from '@/lib/ai/server'
import { prompts, polishPrompt } from '@/lib/ai/prompts'
import { checkRewrite } from '@/lib/ai/polish'
import { kinds, levels } from '@/types'
import { sectionPrompts } from '@/lib/ai/section-prompts'

const input=versionContext.extend({
  config:configSchema, polishLevel:z.enum(levels), title:z.string(), kind:z.enum(kinds).optional(),
  body:z.string().trim().min(1), sourceBody:z.string().trim().min(1)
})
export const POST=endpoint(async(body,request)=>{
  const {config,...item}=input.parse(body)
  const instruction=item.kind?prompts.optimize+' 栏目要求：'+sectionPrompts[item.kind]:prompts.optimize
  const output=await completion(config,polishPrompt(instruction,item.polishLevel),item,request)
  const result=decode(z.object({body:z.string().trim().min(1)}),output)
  checkRewrite(result.body,[item.title,item.sourceBody,item.body].join('\n'))
  return result
})
