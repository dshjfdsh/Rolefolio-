'use client'
import {useEffect,useRef,useState} from 'react'
import {ArrowRight,BriefcaseBusiness,FileText,HardDrive,House,Layers,LibraryBig,PanelsTopLeft,Settings2} from 'lucide-react'
import {Targeting} from './targeting'
import {Settings} from './settings'
import {Pool} from './pool'
import {Board} from './board'
import {Editor} from './editor'
import {useWorkspace} from '@/store/workspace'
import {Button} from './ui/button'
import {ResumeSpecimen} from './resume-specimen'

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
      <div className="brand"><span className="brand-icon"><Layers size={19}/></span><span>Rolefolio<small>简历工作台</small></span></div>
      <nav aria-label="工作区导航">
        {navigation.map(({id,label,Icon})=><button key={id} aria-current={active===id?'page':undefined} onClick={()=>go(id)}><Icon/>{label}</button>)}
      </nav>
      <p className="local"><HardDrive size={15}/> 工作区保存在本机</p>
    </aside>
    <main ref={main} tabIndex={-1}>
      {!ready?<div className="panel skeleton" role="status">正在读取本地工作区…</div>:
       page==='settings'?<Settings/>:page==='home'?<div className="start-page">
         <section className="start-hero">
           <div className="hero-copy">
             <h1>用一份经历库，<br/>写好每一份简历。</h1>
             <p>把经历整理成可复用的素材，按岗位挑选内容，再把简历导出为 <span className="whitespace-nowrap">A4 PDF</span>。</p>
             <div className="actions"><Button onClick={()=>go(pool.items.length?'manual':'pool')}><FileText size={16}/>{pool.items.length?'制作简历':'添加经历，开始制作'}</Button>
             <button className="secondary-action" onClick={()=>go('target')}>按企业定向生成 <ArrowRight size={15}/></button></div>
           </div>
           <ResumeSpecimen/>
         </section>
         <div className="start-grid">
           <article className="panel"><span className="start-icon"><LibraryBig size={20}/></span><h2>整理经历</h2><p>录入自己的经历、导入旧简历，或试用行业示例。</p><button onClick={()=>go('pool')}>查看 {pool.items.length} 条经历 <ArrowRight size={16}/></button></article>
           <article className="panel"><span className="start-icon"><BriefcaseBusiness size={20}/></span><h2>按岗位选材</h2><p>填写岗位与目标企业，用 AI 生成简报和选材建议。</p><button onClick={()=>go('target')}>进入企业定向 <ArrowRight size={16}/></button></article>
           <article className="panel"><span className="start-icon"><PanelsTopLeft size={20}/></span><h2>预览与投递</h2><p>打开简历调整版式、导出 PDF，或记录投递进度。</p><button onClick={()=>go('board')}>查看 {versions.length} 个版本 <ArrowRight size={16}/></button></article>
         </div>
       </div>:page==='pool'?<Pool next={()=>go('manual')}/>:page==='target'?<Targeting done={id=>go(id||'board')} onPool={()=>go('pool')}/>:version?<Editor key={version.id} v={version} back={()=>go('board')}/>:<Board key={page} open={go} startCreating={page==='manual'} onTarget={()=>go('target')} onPool={()=>go('pool')}/>}
    </main>
  </div>
}
