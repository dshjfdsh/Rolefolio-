import {z} from 'zod'
import {configSchema} from '@/lib/ai/contracts'
import {completion,endpoint} from '@/lib/ai/server'
import {prompts} from '@/lib/ai/prompts'
export const POST=endpoint(async(body,req)=>{
  const {config}=z.object({config:configSchema}).parse(body)
  await completion(config,prompts.test,'OK',req)
  return {ok:true}
})
