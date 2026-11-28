import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { kinds, type Experience, type MasterPool, type Profile, type ResumeVersion } from '@/types'

const examples = [
  ['计算机科学与技术 · 本科','数据结构,操作系统','系统学习数据结构、数据库和操作系统，完成校园选课系统课程设计。'],
  ['后端开发实习 · 内容平台','后端,缓存','负责内容列表接口的缓存改造，为热点查询增加缓存失效策略和回归测试。'],
  ['校园知识库问答系统','AI/大模型,RAG','整理校务文档，搭建检索增强问答原型，使用人工标注的问题集评估引用准确性。'],
  ['中文文本检索实验','科研,信息检索','复现稀疏与稠密检索基线，按查询类型分析召回失败案例，整理实验报告。'],
  ['程序设计竞赛 · 校级二等奖','算法,竞赛','负责图搜索与动态规划题目，赛后组织队内复盘并整理题解。'],
  ['开源文档与测试贡献','开源,测试','为社区工具补充中文入门文档及异常输入测试，根据维护者反馈修订补丁。'],
  ['开发者协会 · 技术组','校园,协作','组织新生编程工作坊，设计 Git 实操练习并收集学员反馈。'],
  ['编程与工程工具','Python,SQL','使用 Python 编写数据清洗脚本，能通过 SQL 执行计划定位慢查询。'],
  ['英语六级','英语','通过大学英语六级考试，能够阅读英文技术文档并撰写项目说明。'],
]
const pool:MasterPool = {profile:{name:'林知远',contact:'lin@example.com'},items:examples.map(([title,tags,body],i)=>({id:'sample-'+i,title,tags:tags.split(','),body,kind:kinds[i]}))}
export const splitList=(input:string)=>Array.from(new Set(input.split(/[，,、\n]/).map(s=>s.trim()).filter(Boolean)))
export function snapshot(pool:MasterPool, role:string, companies:string[], groupName:string):ResumeVersion {
  return {id:crypto.randomUUID(),createdAt:new Date().toISOString(),profile:{...pool.profile},role,targetCompanies:companies,groupName,jd:'',brief:'',polishLevel:'标准专业',applicationStatus:'草稿',notes:'',interviewQuestions:[],
    entries:pool.items.map(item=>({...item,sourceBody:item.body,tags:[...item.tags],selected:true,reason:'手动选材'})),
    layout:{template:'经典单栏',size:10,spacing:1.5,margin:16,color:'#195c50'}}
}
interface Workspace {
  pool:MasterPool; versions:ResumeVersion[]; pattern:string
  setProfile:(profile:Profile)=>void; saveItem:(item:Experience)=>void; removeItem:(id:string)=>void
  importItems:(items:Experience[])=>void
  restore:(data:{pool:MasterPool;versions:ResumeVersion[];pattern:string})=>void
  addVersions:(versions:ResumeVersion[])=>void
  addVersion:(v:ResumeVersion)=>void; updateVersion:(id:string,patch:Partial<ResumeVersion>)=>void; setPattern:(pattern:string)=>void
}
export const useWorkspace=create<Workspace>()(persist(set=>({
  pool,versions:[],pattern:'{姓名}-{目标公司}-{岗位}',
  setProfile:profile=>set(s=>({pool:{...s.pool,profile}})),
  saveItem:item=>set(s=>({pool:{...s.pool,items:s.pool.items.some(x=>x.id===item.id)?s.pool.items.map(x=>x.id===item.id?item:x):[item,...s.pool.items]}})),
  removeItem:id=>set(s=>({pool:{...s.pool,items:s.pool.items.filter(x=>x.id!==id)}})),
  importItems:items=>set(s=>({pool:{...s.pool,items:[...items,...s.pool.items]}})),
  restore:({pool,versions,pattern})=>set({pool,versions,pattern}),
  addVersions:versions=>set(s=>({versions:[...versions,...s.versions]})),
  addVersion:v=>set(s=>({versions:[v,...s.versions]})),
  updateVersion:(id,patch)=>set(s=>({versions:s.versions.map(v=>v.id===id?{...v,...patch}:v)})),
  setPattern:pattern=>set({pattern})
}),{name:'rolefolio-workspace',version:1,skipHydration:true}))
export function company(v:ResumeVersion){return v.groupName||v.targetCompanies.slice(0,2).join('、')||'通用'}
export function filename(v:ResumeVersion,pattern:string){
  const parts:Record<string,string>={'姓名':v.profile.name,'目标公司':company(v),'岗位':v.role}
  return (pattern.trim()||'{姓名}-{目标公司}-{岗位}').replace(/\{(姓名|目标公司|岗位)\}/g,(_,k:string)=>parts[k]).replace(/[<>:"/\\|?*\x00-\x1f]/g,'-').replace(/\.pdf$/i,'').trim()||'简历'
}



