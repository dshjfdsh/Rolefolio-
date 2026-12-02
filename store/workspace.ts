import {isSample} from './samples'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { type Experience, type MasterPool, type Profile, type ResumeVersion } from '@/types'

const pool:MasterPool={profile:{name:'',contact:''},items:[]}
const defaultPattern='{姓名}-{目标公司}-{岗位}'
export const splitList=(input:string)=>Array.from(new Set(input.split(/[，,、\n]/).map(s=>s.trim()).filter(Boolean)))
export function snapshot(pool:MasterPool, role:string, companies:string[], groupName:string):ResumeVersion {
  return {id:crypto.randomUUID(),createdAt:new Date().toISOString(),profile:{...pool.profile},role,targetCompanies:companies,groupName,jd:'',brief:'',polishLevel:'标准专业',applicationStatus:'草稿',notes:'',interviewQuestions:[],
    entries:pool.items.map(item=>({...item,sourceBody:item.body,tags:[...item.tags],selected:true,reason:'手动选材'})),
    layout:{template:'经典单栏',size:10,spacing:1.5,margin:16,color:'#195c50'}}
}
export function copyVersion(version:ResumeVersion,role:string,companies:string[],groupName:string):ResumeVersion {
  const copy=structuredClone(version)
  const sameTarget=role===version.role&&companies.length===version.targetCompanies.length&&companies.every(name=>version.targetCompanies.includes(name))
  if(!sameTarget){
    copy.jd=''
    copy.brief=''
    for(const entry of copy.entries){
      delete entry.aiSelected
      entry.reason='沿用原版本的选材'
    }
  }
  return {...copy,id:crypto.randomUUID(),createdAt:new Date().toISOString(),
    role,targetCompanies:[...companies],groupName,applicationStatus:'草稿',notes:'',interviewQuestions:[]}
}
interface Workspace {
  pool:MasterPool; versions:ResumeVersion[]; pattern:string
  setProfile:(profile:Profile)=>void; saveItem:(item:Experience)=>void; removeItem:(id:string)=>void
  importItems:(items:Experience[])=>void
  addSamples:(items:Experience[])=>void
  clearSamples:()=>void
  restore:(data:{pool:MasterPool;versions:ResumeVersion[];pattern:string})=>void
  addVersions:(versions:ResumeVersion[])=>void
  addVersion:(v:ResumeVersion)=>void; updateVersion:(id:string,patch:Partial<ResumeVersion>)=>void; setPattern:(pattern:string)=>void
  removeVersion:(id:string)=>void
}
export const useWorkspace=create<Workspace>()(persist(set=>({
  pool,versions:[],pattern:defaultPattern,
  setProfile:profile=>set(s=>({pool:{...s.pool,profile}})),
  saveItem:item=>set(s=>({pool:{...s.pool,items:s.pool.items.some(x=>x.id===item.id)?s.pool.items.map(x=>x.id===item.id?item:x):[item,...s.pool.items]}})),
  removeItem:id=>set(s=>({pool:{...s.pool,items:s.pool.items.filter(x=>x.id!==id)}})),
  addSamples:items=>set(s=>({pool:{...s.pool,items:[...s.pool.items,...items.filter(item=>!s.pool.items.some(existing=>existing.id===item.id))]}})),
  clearSamples:()=>set(s=>({pool:{...s.pool,items:s.pool.items.filter(item=>!isSample(item))}})),
  importItems:items=>set(s=>({pool:{...s.pool,items:[...items,...s.pool.items]}})),
  restore:({pool,versions,pattern})=>set({pool,versions,pattern}),
  addVersions:versions=>set(s=>({versions:[...versions,...s.versions]})),
  addVersion:v=>set(s=>({versions:[v,...s.versions]})),
  updateVersion:(id,patch)=>set(s=>({versions:s.versions.map(v=>v.id===id?{...v,...patch}:v)})),
  removeVersion:id=>set(s=>({versions:s.versions.filter(v=>v.id!==id)})),
  setPattern:pattern=>set({pattern})
}),{name:'rolefolio-workspace',version:1,skipHydration:true,
  partialize:({pool,versions,pattern})=>({pool,versions,pattern}),
  merge:(persisted,current)=>{
    const saved=persisted as Partial<Pick<Workspace,'pool'|'versions'|'pattern'>>|undefined
    return {...current,pool:saved?.pool??pool,versions:saved?.versions??[],pattern:saved?.pattern??defaultPattern}
  }}))
export function company(v:ResumeVersion){return v.groupName||v.targetCompanies.slice(0,2).join('、')||'通用'}
export function filename(v:ResumeVersion,pattern:string){
  const parts:Record<string,string>={'姓名':v.profile.name,'目标公司':company(v),'岗位':v.role}
  return (pattern.trim()||defaultPattern).replace(/\{(姓名|目标公司|岗位)\}/g,(_,k:string)=>parts[k]).replace(/[<>:"/\\|?*\x00-\x1f]/g,'-').replace(/\.pdf$/i,'').trim()||'简历'
}
