import {useState} from 'react'
import {Copy,Plus,Trash2} from 'lucide-react'
import {statuses,type ResumeVersion} from '@/types'
import {copyVersion,snapshot,splitList,company,useWorkspace} from '@/store/workspace'
import {Button} from '@/components/ui/button'
export function Board({open,startCreating,onTarget,onPool}:{open:(id:string)=>void;startCreating:boolean;onTarget:()=>void;onPool:()=>void}){
  const {pool,versions,addVersion,updateVersion,removeVersion}=useWorkspace()
  const [creating,create]=useState<string|true|null>(startCreating?true:null)
  const [query,setQuery]=useState(''),[filter,setFilter]=useState('全部'),[notice,setNotice]=useState('')
  const source=versions.find(v=>v.id===creating)
  const canCreate=source||pool.items.length>0
  const shown=versions.filter(v=>(filter==='全部'||filter===v.applicationStatus)&&[v.role,company(v),...v.targetCompanies].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  function startCopy(id:string){
    create(id)
    requestAnimationFrame(()=>document.getElementById('version-role')?.focus())
  }
  return <><header><div><small>个人工作区 / 投递管理</small><h1>版本看板</h1><p>按目标岗位保存简历，记录每次投递的进展。</p></div><Button onClick={()=>create(true)}><Plus size={16}/>创建版本</Button></header>
  {creating&&<section className="panel" key={String(creating)}>
    <h2>{source?'复制简历为新版本':'从当前经历库创建版本'}</h2>
    {canCreate?<form className="grid gap-3" onSubmit={e=>{
      e.preventDefault()
      const data=new FormData(e.currentTarget),role=String(data.get('role')).trim()
      if(!role)return
      const companies=splitList(String(data.get('companies'))),group=String(data.get('group')).trim()
      const v=source?copyVersion(source,role,companies,group):snapshot(pool,role,companies,group)
      addVersion(v);create(null);open(v.id)
    }}>
      <p>{source?'沿用原版的个人资料、经历和版式，重新记录这次投递。':'填写岗位即可创建。公司可留空，随后在预览里决定保留哪些经历。'}</p>
      <label>目标岗位<input id="version-role" required name="role" defaultValue={source?.role} placeholder="例如：活动策划、会计助理" autoFocus/></label>
      <label>目标公司（可选）<textarea name="companies" defaultValue={source?.targetCompanies.join('、')}/></label>
      <label>分组名（可选）<input name="group" defaultValue={source?.groupName}/></label>
      <div className="actions"><Button type="submit">{source?'创建副本并编辑':'创建并编辑'}</Button><button type="button" onClick={()=>create(null)}>取消</button></div>
    </form>:<><p>{creating===true?'请先在经历库添加至少一条经历。':'原版本已删除，可以从经历库创建新的版本。'}</p><div className="actions"><Button onClick={onPool}>打开经历库</Button><button onClick={()=>create(null)}>取消</button></div></>}
  </section>}
  {notice&&<p role="status">{notice}</p>}
  <div className="tools"><label>搜索版本<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="公司、分组或岗位"/></label><label>投递状态<select value={filter} onChange={e=>setFilter(e.target.value)}>{['全部',...statuses].map(s=><option key={s}>{s}</option>)}</select></label><small>{shown.length} 个版本</small></div>
  <div className="cards">{shown.map(v=><article key={v.id}><small>{company(v)} · {v.createdAt.slice(0,10)}</small><h2>{v.role}</h2><label>状态<select value={v.applicationStatus} onChange={e=>updateVersion(v.id,{applicationStatus:e.target.value as ResumeVersion['applicationStatus']})}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label><label>备注<textarea value={v.notes} onChange={e=>updateVersion(v.id,{notes:e.target.value})}/></label>
    <footer className="flex-wrap"><button onClick={()=>open(v.id)}>编辑简历</button><button onClick={()=>startCopy(v.id)}><Copy size={14}/>复制</button><button onClick={()=>{
      if(confirm('删除「'+company(v)+' · '+v.role+'」及其投递记录？此操作无法撤销。')){
        removeVersion(v.id)
        if(creating===v.id)create(null)
        setNotice('已删除「'+v.role+'」版本。')
      }
    }}><Trash2 size={14}/>删除</button></footer>
  </article>)}</div>{!shown.length&&<div className="panel"><h2>{versions.length?'当前状态下没有版本':'还没有简历版本'}</h2><p>{versions.length?"调整搜索词或筛选条件，查看其他版本。":"创建手动版本，或按企业生成定向版本。"}</p>{versions.length?<button onClick={()=>{setQuery('');setFilter('全部')}}>清除筛选</button>:<div className="actions"><Button onClick={()=>create(true)}>创建手动版本</Button><button onClick={onTarget}>按企业生成</button></div>}</div>}</>
}
