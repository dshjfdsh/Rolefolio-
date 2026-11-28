import {forwardRef} from 'react'
import {kinds,type ResumeVersion} from '@/types'
export const Paper=forwardRef<HTMLDivElement,{v:ResumeVersion}>(function Paper({v},ref){
  const {layout}=v
  const side=['教育背景','专业技能','证书/语言']
  function sections(categories:readonly string[]){return categories.map(kind=>{
    const items=v.entries.filter(e=>e.selected&&e.kind===kind)
    if(!items.length)return null
    return <section key={kind}><h3>{kind}</h3>{items.map(i=><div className="resume-item" key={i.id}><strong>{i.title}</strong><p>{i.body}</p></div>)}</section>
  })}
  return <div ref={ref} className="paper" style={{padding:layout.margin+'mm',fontSize:layout.size+'pt',lineHeight:layout.spacing,'--ink':layout.color} as React.CSSProperties}>
    <div className="paper-head"><h2>{v.profile.name}</h2><strong>{v.role}</strong><p>{v.profile.contact}</p></div>
    {layout.template==='经典单栏'?sections(kinds):<div className="columns"><div>{sections(side)}</div><div>{sections(kinds.filter(k=>!side.includes(k)))}</div></div>}
  </div>
})
