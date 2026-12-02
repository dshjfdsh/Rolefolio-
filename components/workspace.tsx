'use client'
import {useEffect,useRef,useState} from 'react'
import {BriefcaseBusiness,FileText,House,Layers,LibraryBig,PanelsTopLeft,Settings2} from 'lucide-react'
import {Targeting} from './targeting'
import {Settings} from './settings'
import {Pool} from './pool'
import {Board} from './board'
import {Editor} from './editor'
import {useWorkspace} from '@/store/workspace'
import {Button} from './ui/button'

const navigation=[
  {id:'home',label:'开始制作',Icon:House},
  {id:'pool',label:'我的经历库',Icon:LibraryBig},
  {id:'target',label:'企业定向',Icon:BriefcaseBusiness},
  {id:'board',label:'版本看板',Icon:PanelsTopLeft},
  {id:'settings',label:'设置',Icon:Settings2}
]

export function Workspace(){
  const [page,setPage]=useState('home'),[ready,setReady]=useState(false)
  const main=useRef<HTMLElement>(null)
  const {versions,pool}=useWorkspace()
  useEffect(()=>{
    function sync(){const route=location.hash.slice(1);setPage(route.startsWith('settings-')?'settings':route||'home')}
    function syncWorkspace(event:StorageEvent){
      if(event.storageArea===localStorage&&(event.key===useWorkspace.persist.getOptions().name||event.key===null)){
        void useWorkspace.persist.rehydrate()
      }
    }
    sync()
    window.addEventListener('hashchange',sync)
    window.addEventListener('storage',syncWorkspace)
    Promise.resolve(useWorkspace.persist.rehydrate()).finally(()=>setReady(true))
    return ()=>{
      window.removeEventListener('hashchange',sync)
      window.removeEventListener('storage',syncWorkspace)
    }
  },[])
  function go(id:string){
    location.hash=id
    setPage(id)
    window.scrollTo(0,0)
    main.current?.focus({preventScroll:true})
  }
  const version=versions.find(v=>v.id===page)
  const active=version||page==='manual'?'board':page
  return <div className="workspace">
    <aside className="screen">
      <div className="brand"><Layers/>Rolefolio</div>
      <small>简历工作台</small>
      <nav aria-label="工作区导航">
        {navigation.map(({id,label,Icon})=><button key={id} aria-current={active===id?'page':undefined} onClick={()=>go(id)}><Icon/>{label}</button>)}
      </nav>

    </aside>
    <main ref={main} tabIndex={-1}>
      {!ready?<div className="panel skeleton" role="status">正在读取本地工作区…</div>:
       page==='settings'?<Settings/>:page==='home'?<div className="start-page">
         <section className="start-hero">
           <small>Rolefolio 简历工作台</small>
           <h1>用一份经历库，<br/>做好每一份简历。</h1>
           <p>整理经历，按岗位选材，预览并导出 A4 PDF。</p>
           <div className="actions"><Button onClick={()=>go(pool.items.length?'manual':'pool')}><FileText size={16}/>{pool.items.length?'制作简历':'添加经历，开始制作'}</Button>
           <button className="secondary-action" onClick={()=>go('target')}>按企业定向生成</button></div>
           <small>手动制作可直接开始。企业定向和 AI 润色需要配置模型。</small>
         </section>
         <div className="start-grid">
           <article className="panel"><LibraryBig/><h2>整理经历</h2><p>可以录入自己的经历、导入旧简历，或选一组行业示例试用。当前有 {pool.items.length} 条素材。</p><button onClick={()=>go('pool')}>打开经历库</button></article>
           <article className="panel"><BriefcaseBusiness/><h2>按岗位选材</h2><p>填写岗位与目标企业，核对 AI 简报和条目后再保存。</p><button onClick={()=>go('target')}>进入企业定向</button></article>
           <article className="panel"><PanelsTopLeft/><h2>预览与投递</h2><p>在看板打开简历，调整版式、导出 PDF，并记录投递进度。</p><button onClick={()=>go('board')}>查看 {versions.length} 个版本</button></article>
         </div>
       </div>:page==='pool'?<Pool next={()=>go('manual')}/>:page==='target'?<Targeting done={id=>go(id||'board')} onPool={()=>go('pool')}/>:version?<Editor key={version.id} v={version} back={()=>go('board')}/>:<Board key={page} open={go} startCreating={page==='manual'} onTarget={()=>go('target')} onPool={()=>go('pool')}/>}
    </main>
  </div>
}
