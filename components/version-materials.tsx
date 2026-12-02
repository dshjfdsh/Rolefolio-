import {useState} from 'react'
import {isSample} from '@/store/samples'
import {useWorkspace} from '@/store/workspace'
import type {ResumeVersion} from '@/types'

export function VersionMaterials({version,onAdded}:{version:ResumeVersion;onAdded:(count:number)=>void}){
  const items=useWorkspace(state=>state.pool.items)
  const addVersionEntries=useWorkspace(state=>state.addVersionEntries)
  const [query,setQuery]=useState('')
  const [selected,setSelected]=useState<Set<string>>(()=>new Set())
  const existing=new Set(version.entries.map(entry=>entry.id))
  const available=items.filter(item=>!existing.has(item.id))
  const search=query.trim().toLowerCase()
  const visible=available.filter(item=>[item.title,item.kind,...item.tags,item.body].join(' ').toLowerCase().includes(search))
  const selectedCount=available.filter(item=>selected.has(item.id)).length

  return <details>
    <summary>从经历库补充经历 · {available.length} 条可加入</summary>
    <p>勾选素材后加入当前版本。加入的经历会显示在预览里。</p>
    {available.length>0?<div className="grid gap-2">
      <label>搜索可加入的经历<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="标题、分类、标签或正文"/></label>
      {visible.map(item=><label className="!flex items-start" key={item.id}>
        <input type="checkbox" checked={selected.has(item.id)} onChange={e=>{
          const next=new Set(selected)
          if(e.target.checked)next.add(item.id)
          else next.delete(item.id)
          setSelected(next)
        }}/>
        <span>{item.title} <small>{item.kind}{isSample(item)?' · 示例':''}</small></span>
      </label>)}
      {!visible.length&&<p>没有匹配的经历。</p>}
      <div className="actions flex-wrap">
        <button className="primary" disabled={!selectedCount} onClick={()=>{
          const added=addVersionEntries(version.id,selected)
          setSelected(new Set())
          setQuery('')
          onAdded(added)
        }}>加入 {selectedCount} 条经历</button>
        <a href="#pool" target="_blank" rel="noopener">打开经历库</a>
      </div>
    </div>:<p>{items.length?'经历库中的素材都已在此版本里。':'经历库还没有素材。'} <a href="#pool" target="_blank" rel="noopener">打开经历库</a></p>}
  </details>
}
