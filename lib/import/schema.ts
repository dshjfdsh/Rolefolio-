import {z} from 'zod'
import {kinds,levels,statuses,resumeTemplates} from '@/types'

const text=z.string()
const fields=z.object({title:text,body:text,tags:z.array(text),kind:z.enum(kinds)})
const id=text.min(1)
const profile=z.object({name:text,contact:text,photo:text.regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/).max(200000).optional()})
const experience=fields.extend({id})
const idsUnique=(items:{id:string}[])=>new Set(items.map(i=>i.id)).size===items.length
const entry=experience.extend({selected:z.boolean(),sourceBody:text.optional(),aiSelected:z.boolean().optional(),reason:text})
const version=z.object({
  id,profile,targetCompanies:z.array(text),groupName:text,role:text,jd:text,brief:text,
  polishLevel:z.enum(levels),applicationStatus:z.enum(statuses),notes:text,entries:z.array(entry).refine(idsUnique),
  interviewQuestions:z.array(z.object({quote:text,question:text,intent:text,hint:text})),
  layout:z.object({template:z.enum(resumeTemplates),size:z.number().min(8).max(16),spacing:z.number().min(1).max(2),margin:z.number().min(8).max(25),color:text.regex(/^#[\da-f]{6}$/i)}),
  createdAt:text
})
export const backupSchema=z.object({
  format:z.literal('rolefolio'),schemaVersion:z.literal(1),pool:z.object({profile,items:z.array(experience).refine(idsUnique)}),
  versions:z.array(version).refine(idsUnique),pattern:text
})
export type Backup=z.infer<typeof backupSchema>
export const importedItem=fields.extend({title:text.trim().min(1),body:text.trim().min(1)})
export type ImportedItem=z.infer<typeof importedItem>
export const resumeJson=z.union([z.array(importedItem),z.object({items:z.array(importedItem)}).transform(p=>p.items)])
export const eventSchema=z.discriminatedUnion('type',[
  z.object({type:z.literal('item'),item:importedItem}),
  z.object({type:z.literal('done')}),z.object({type:z.literal('error'),message:text})
])
export type ImportEvent=z.infer<typeof eventSchema>
