import {isSample} from './samples'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { type Entry, type Experience, type MasterPool, type Profile, type ResumeVersion } from '@/types'

const pool:MasterPool={profile:{name:'',contact:''},items:[]}
const defaultPattern='{姓名}-{目标公司}-{岗位}'
export const splitList=(input:string)=>Array.from(new Set(input.split(/[，,、\n]/).map(s=>s.trim()).filter(Boolean)))
function snapshotEntry(item:Experience,reason:string):Entry{
  return {...item,sourceBody:item.body,tags:[...item.tags],selected:true,reason}
}
export function snapshot(pool:MasterPool, role:string, companies:string[], groupName:string):ResumeVersion {
  return {id:crypto.randomUUID(),createdAt:new Date().toISOString(),profile:{...pool.profile},role,targetCompanies:companies,groupName,jd:'',brief:'',polishLevel:'标准专业',applicationStatus:'草稿',notes:'',interviewQuestions:[],
    entries:pool.items.map(item=>snapshotEntry(item,'手动选材')),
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
  addVersionEntries:(versionId:string,itemIds:ReadonlySet<string>)=>number
  replaceVersionEntry:(versionId:string,itemId:string)=>boolean
}
export const useWorkspace=create<Workspace>()(persist((set,get)=>({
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
  addVersionEntries:(versionId,itemIds)=>{
    const {pool,versions,updateVersion}=get()
    const version=versions.find(v=>v.id===versionId)
    if(!version)return 0
    const existing=new Set(version.entries.map(entry=>entry.id))
    const added=pool.items.filter(item=>itemIds.has(item.id)&&!existing.has(item.id))
      .map(item=>snapshotEntry(item,'从经历库手动加入'))
    if(added.length)updateVersion(versionId,{entries:[...version.entries,...added],interviewQuestions:[]})
    return added.length
  },
  replaceVersionEntry:(versionId,itemId)=>{
    const {pool,versions,updateVersion}=get()
    const version=versions.find(v=>v.id===versionId)
    const item=pool.items.find(i=>i.id===itemId)
    const entry=version?.entries.find(i=>i.id===itemId)
    if(!version||!item||!entry)return false
    const replacement={...snapshotEntry(item,'已换用经历库原文'),selected:entry.selected}
    updateVersion(versionId,{
      entries:version.entries.map(i=>i.id===itemId?replacement:i),
      interviewQuestions:entry.selected?[]:version.interviewQuestions
    })
    return true
  },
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
