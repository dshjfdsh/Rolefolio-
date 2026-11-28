import { z } from 'zod'
import { kinds, levels } from '@/types'
const name=z.string().trim().min(1)
export const configSchema=z.object({baseURL:z.url(),apiKey:z.string(),model:name})
export const targetSchema=z.object({companies:z.array(name).min(1),role:name,jd:z.string()})
export const groupsSchema=z.object({groups:z.array(z.object({name,companies:z.array(name).min(1).max(8)})).min(1)})
export const researchSchema=z.object({brief:name})
export const decisionSchema=z.object({entries:z.array(z.object({id:name,selected:z.boolean(),reason:name,body:name}))})
export const tailorSchema=targetSchema.extend({brief:name,polishLevel:z.enum(levels),items:z.array(z.object({id:name,title:name,kind:z.enum(kinds),tags:z.array(z.string()),body:name})).min(1)})
export type Group=z.infer<typeof groupsSchema>['groups'][number]
export type Research={brief:string;notice:string;sources:{title:string;url:string}[]}
export type Decisions=z.infer<typeof decisionSchema>
export const presets=[
  {name:'DeepSeek',baseURL:'https://api.deepseek.com',model:'deepseek-flash'},
  {name:'硅基流动',baseURL:'https://api.siliconflow.cn/v1',model:'Qwen/Qwen3.6-27B'},
  {name:'通义千问',baseURL:'https://dashscope.aliyuncs.com/compatible-mode/v1',model:'qwen-plus'},
  {name:'OpenAI',baseURL:'https://api.openai.com/v1',model:'gpt-4o-mini'},
  {name:'Ollama',baseURL:'http://127.0.0.1:11434/v1',model:'qwen3:8b'}
]
export const versionContext=z.object({companies:z.array(name),role:z.string(),jd:z.string(),brief:z.string()})
