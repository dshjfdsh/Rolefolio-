import {forwardRef} from 'react'
import {kinds,resumeTemplates,type ResumeVersion} from '@/types'
export const Paper=forwardRef<HTMLDivElement,{v:ResumeVersion}>(function Paper({v},ref){
  const {layout}=v
  const side=['教育背景','专业技能','证书/语言']
  const priority=layout.template==='项目优先'?['项目经历','实习/工作','开源贡献']:layout.template==='学术研究'?['教育背景','科研/专利','竞赛获奖']:[]
  const ordered=[...priority,...kinds.filter(kind=>!priority.includes(kind))]
  function sections(categories:readonly string[]){return categories.map(kind=>{
    const items=v.entries.filter(e=>e.selected&&e.kind===kind)
    if(!items.length)return null
    return <section key={kind}><h3>{kind}</h3>{items.map(i=><div className="resume-item" key={i.id}><strong>{i.title}</strong><p>{i.body}</p></div>)}</section>
  })}
  return <div ref={ref} className={'paper paper-template-'+resumeTemplates.indexOf(layout.template)} style={{padding:layout.margin+'mm',fontSize:layout.size+'pt',lineHeight:layout.spacing,'--ink':layout.color} as React.CSSProperties}>
    <div className="paper-head"><div><h2>{v.profile.name}</h2><strong>{v.role}</strong><p>{v.profile.contact}</p></div>{v.profile.photo&&<img className="paper-photo" src={v.profile.photo} alt="证件照"/>}</div>
    {layout.template!=='技术双栏'?sections(ordered):<div className="columns"><div>{sections(side)}</div><div>{sections(kinds.filter(k=>!side.includes(k)))}</div></div>}
  </div>
})
