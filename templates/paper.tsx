import {forwardRef} from 'react'
import {kinds,resumeTemplates,type ResumeVersion} from '@/types'
export const Paper=forwardRef<HTMLDivElement,{v:ResumeVersion}>(function Paper({v},ref){
  const {layout}=v
  const byKind=new Map(kinds.map(kind=>[kind,v.entries.filter(entry=>entry.selected&&entry.kind===kind)]))
  const side=['教育背景','专业技能','证书/语言'] as const
  const hasSide=side.some(kind=>byKind.get(kind)?.length)
  const hasMain=kinds.some(kind=>!side.some(value=>value===kind)&&byKind.get(kind)?.length)
  const isSplit=layout.template==='技术双栏'&&hasSide&&hasMain
  const priority:readonly (typeof kinds[number])[]=layout.template==='项目优先'?['项目经历','实习/工作','开源贡献']:layout.template==='学术研究'?['教育背景','科研/专利','竞赛获奖']:[]
  const ordered=[...priority,...kinds.filter(kind=>!priority.includes(kind))]
  function sections(categories:readonly (typeof kinds[number])[]){
    return categories.map(kind=>{
      const items=byKind.get(kind)
      if(!items?.length)return null
      return <section className="resume-section" key={kind}>
        <h3>{kind}</h3>
        {items.map(item=><div className="resume-item" key={item.id}>
          {item.title&&<h4>{item.title}</h4>}
          {item.body&&<p>{item.body}</p>}
        </div>)}
      </section>
    })
  }
  return <div ref={ref} className={'paper paper-template-'+resumeTemplates.indexOf(layout.template)} style={{padding:layout.margin+'mm',fontSize:layout.size+'pt',lineHeight:layout.spacing,'--paper-accent':layout.color} as React.CSSProperties}>
    <div className="paper-head">
      <div>
        {v.profile.name&&<h2>{v.profile.name}</h2>}
        <strong className="paper-role">{v.role}</strong>
        {v.profile.contact&&<p className="paper-contact">{v.profile.contact}</p>}
      </div>
      {v.profile.photo&&<img className="paper-photo" src={v.profile.photo} alt="证件照"/>}
    </div>
    {isSplit?<div className="columns">
      <div className="paper-side">{sections(side)}</div>
      <div>{sections(kinds.filter(kind=>!side.some(value=>value===kind)))}</div>
    </div>:<div className="paper-content">{sections(ordered)}</div>}
  </div>
})
