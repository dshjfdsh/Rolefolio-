'use client'
import {useEffect,useState} from 'react'
import {LibraryBig,PanelsTopLeft,Layers} from 'lucide-react'
import {Targeting} from './targeting'
import {UpdateCheck} from './update-check'
import {Pool} from './pool'
import {Board} from './board'
import {Editor} from './editor'
import {useWorkspace} from '@/store/workspace'
export function Workspace(){
  const [page,go]=useState('pool'),[ready,setReady]=useState(false)
  const versions=useWorkspace(s=>s.versions)
  useEffect(()=>{Promise.resolve(useWorkspace.persist.rehydrate()).then(()=>setReady(true))},[])
  const version=versions.find(v=>v.id===page)
  return <div className="workspace"><aside className="screen"><div className="brand"><Layers/>Rolefolio</div><small>简历工作台</small><nav><button aria-current={page==='pool'?'page':undefined} onClick={()=>go('pool')}><LibraryBig/>我的经历库</button><button aria-current={page!=='pool'&&page!=='target'?'page':undefined} onClick={()=>go('board')}><PanelsTopLeft/>版本看板</button><button aria-current={page==='target'?'page':undefined} onClick={()=>go('target')}>企业定向</button></nav><div className="local"><UpdateCheck/></div></aside><main>{!ready?<div className="panel skeleton" role="status">正在读取本地工作区…</div>:page==='pool'?<Pool/>:page==='target'?<Targeting done={id=>go(id||'board')}/>:version?<Editor v={version} back={()=>go('board')}/>:<Board open={go}/>}</main></div>
}
