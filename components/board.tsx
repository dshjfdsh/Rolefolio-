import {useState} from 'react'
import {Plus} from 'lucide-react'
import {statuses,type ResumeVersion} from '@/types'
import {snapshot,splitList,company,useWorkspace} from '@/store/workspace'
import {Button} from '@/components/ui/button'
export function Board({open}:{open:(id:string)=>void}){
  const {pool,versions,addVersion,updateVersion}=useWorkspace()
  const [creating,create]=useState(false),[filter,setFilter]=useState('全部')
  const shown=versions.filter(v=>filter==='全部'||filter===v.applicationStatus)
  return <><header><div><small>个人工作区 / 投递管理</small><h1>版本看板</h1><p>按目标岗位保存简历，记录每次投递的进展。</p></div><Button onClick={()=>create(true)}><Plus size={16}/>创建版本</Button></header>
  {creating&&<form className="panel" onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);const role=String(data.get('role')).trim();if(!role)return;const v=snapshot(pool,role,splitList(String(data.get('companies'))),String(data.get('group')).trim());addVersion(v);create(false);open(v.id)}}><h2>从当前母库创建版本</h2><label>目标岗位<input required name="role" autoFocus/></label><label>目标公司（逗号或换行分隔）<textarea name="companies"/></label><label>分组名（可选）<input name="group"/></label><div className="actions"><Button type="submit">创建并编辑</Button><button type="button" onClick={()=>create(false)}>取消</button></div></form>}
  <div className="tools"><label>投递状态<select value={filter} onChange={e=>setFilter(e.target.value)}>{['全部',...statuses].map(s=><option key={s}>{s}</option>)}</select></label><small>{shown.length} 个版本</small></div>
  <div className="cards">{shown.map(v=><article key={v.id}><small>{company(v)} · {v.createdAt.slice(0,10)}</small><h2>{v.role}</h2><label>状态<select value={v.applicationStatus} onChange={e=>updateVersion(v.id,{applicationStatus:e.target.value as ResumeVersion['applicationStatus']})}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label><label>备注<textarea value={v.notes} onChange={e=>updateVersion(v.id,{notes:e.target.value})}/></label><footer><button onClick={()=>open(v.id)}>编辑简历</button></footer></article>)}</div>{!shown.length&&<div className="panel"><h2>{versions.length?'当前状态下没有版本':'还没有简历版本'}</h2><p>点击「创建版本」，选择目标岗位后即可编辑和打印。</p></div>}</>
}
