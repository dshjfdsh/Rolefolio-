export const resumeTemplates = ['经典单栏','技术双栏','极简单栏','项目优先','学术研究','现代商务'] as const
export const kinds = [
  '教育背景',
  '实习/工作',
  '项目经历',
  '科研/专利',
  '竞赛获奖',
  '开源贡献',
  '校园经历',
  '专业技能',
  '证书/语言',
] as const
export const levels = ['克制务实','标准专业','夸张吹嘘'] as const
export const statuses = ['草稿','已投递','笔试中','面试中','已录用','已挂'] as const
export interface Experience { id:string; title:string; kind:typeof kinds[number]; tags:string[]; body:string }
export interface Profile { name:string; contact:string; photo?:string }
export interface MasterPool { profile:Profile; items:Experience[] }
export interface Entry extends Experience { sourceBody?:string; selected:boolean; aiSelected?:boolean; reason:string }
export interface Question { quote:string; question:string; intent:string; hint:string }
export interface ResumeVersion { id:string; profile:Profile; targetCompanies:string[]; groupName:string; role:string; jd:string; brief:string; polishLevel:typeof levels[number]; applicationStatus:typeof statuses[number]; notes:string; entries:Entry[]; interviewQuestions:Question[]; layout:{template:typeof resumeTemplates[number];size:number;spacing:number;margin:number;color:string}; createdAt:string }
export interface Config { baseURL:string; apiKey:string; model:string; searchKey:string }
