import {useState} from 'react'
import {Plus} from 'lucide-react'
import {statuses,type ResumeVersion} from '@/types'
import {snapshot,splitList,company,useWorkspace} from '@/store/workspace'
import {Button} from '@/components/ui/button'
export function Board({open,startCreating,onTarget}:{open:(id:string)=>void;startCreating:boolean;onTarget:()=>void}){
  const {pool,versions,addVersion,updateVersion}=useWorkspace()
  const [creating,create]=useState(startCreating),[query,setQuery]=useState(''),[filter,setFilter]=useState('全部')
  const shown=versions.filter(v=>(filter==='全部'||filter===v.applicationStatus)&&[v.role,company(v),...v.targetCompanies].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return <><header><div><small>个人工作区 / 投递管理</small><h1>版本看板</h1><p>按目标岗位保存简历，记录每次投递的进展。</p></div><Button onClick={()=>create(true)}><Plus size={16}/>创建版本</Button></header>
  {creating&&<form className="panel" onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);const role=String(data.get('role')).trim();if(!role)return;const v=snapshot(pool,role,splitList(String(data.get('companies'))),String(data.get('group')).trim());addVersion(v);create(false);open(v.id)}}><h2>从当前母库创建版本</h2><p>填写岗位即可创建。公司可留空，随后在预览里决定保留哪些经历。</p><label>目标岗位<input required name="role" placeholder="例如：后端开发工程师" autoFocus/></label><label>目标公司（逗号或换行分隔）<textarea name="companies"/></label><label>分组名（可选）<input name="group"/></label><div className="actions"><Button type="submit">创建并编辑</Button><button type="button" onClick={()=>create(false)}>取消</button></div></form>}
  <div className="tools"><label>搜索版本<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="公司、分组或岗位"/></label><label>投递状态<select value={filter} onChange={e=>setFilter(e.target.value)}>{['全部',...statuses].map(s=><option key={s}>{s}</option>)}</select></label><small>{shown.length} 个版本</small></div>
  <div className="cards">{shown.map(v=><article key={v.id}><small>{company(v)} · {v.createdAt.slice(0,10)}</small><h2>{v.role}</h2><label>状态<select value={v.applicationStatus} onChange={e=>updateVersion(v.id,{applicationStatus:e.target.value as ResumeVersion['applicationStatus']})}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label><label>备注<textarea value={v.notes} onChange={e=>updateVersion(v.id,{notes:e.target.value})}/></label><footer><button onClick={()=>open(v.id)}>编辑简历</button></footer></article>)}</div>{!shown.length&&<div className="panel"><h2>{versions.length?'当前状态下没有版本':'还没有简历版本'}</h2><p>{versions.length?"调整搜索词或筛选条件，查看其他版本。":"创建手动版本，或按企业生成定向版本。"}</p>{versions.length?<button onClick={()=>{setQuery('');setFilter('全部')}}>清除筛选</button>:<div className="actions"><Button onClick={()=>create(true)}>创建手动版本</Button><button onClick={onTarget}>按企业生成</button></div>}</div>}</>
}
