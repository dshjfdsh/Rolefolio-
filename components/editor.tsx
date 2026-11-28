import {useLayoutEffect,useRef,useState} from 'react'
import {ArrowLeft,Printer} from 'lucide-react'
import {Paper} from '@/templates/paper'
import {company,filename,useWorkspace} from '@/store/workspace'
import {Button} from '@/components/ui/button'
import {OptimizeItem,InterviewPrep} from './version-ai'
import {ModelSettings} from './model-settings'
import {useModelConfig} from '@/lib/ai/use-model-config'
import {ResumePhoto} from './resume-photo'
import {levels,resumeTemplates,type ResumeVersion} from '@/types'
export function Editor({v,back}:{v:ResumeVersion;back:()=>void}){
  const {config,save}=useModelConfig()
  const [settings,configure]=useState(false),[notice,notify]=useState('')
  const {updateVersion,pattern,setPattern}=useWorkspace()
  const patch=(p:Partial<ResumeVersion>)=>updateVersion(v.id,p)
  const panel=useRef<HTMLDivElement>(null),paper=useRef<HTMLDivElement>(null)
  const [scale,zoom]=useState(1),[height,resize]=useState(1123),[over,warn]=useState(false)
  useLayoutEffect(()=>{
    const node=paper.current,host=panel.current
    if(!node||!host)return
    const measure=()=>{zoom(Math.min(1,host.clientWidth/node.offsetWidth));resize(node.offsetHeight);warn(node.offsetHeight>Math.ceil(297*96/25.4))}
    measure();const observer=new ResizeObserver(measure);observer.observe(host);observer.observe(node)
    return ()=>observer.disconnect()
  },[])
  const selectedCount=v.entries.filter(entry=>entry.selected).length
  function print(){const title=document.title;document.title=filename(v,pattern);window.addEventListener('afterprint',()=>{document.title=title},{once:true});window.print()}
  const range=(key:'size'|'spacing'|'margin',label:string,min:number,max:number,step:number)=><label>{label} · {v.layout[key]}<input type="range" min={min} max={max} step={step} value={v.layout[key]} onChange={e=>patch({layout:{...v.layout,[key]:Number(e.target.value)}})}/></label>
  return <><button className="screen" onClick={back}><ArrowLeft size={16}/>版本看板</button><header className="screen"><div><small>{company(v)}</small><h1>{v.role}</h1></div><Button onClick={print} disabled={!selectedCount}><Printer size={16}/>导出 PDF</Button></header><p className="screen mb-4">先检查预览，再点击「导出 PDF」。打印窗口中选择「另存为 PDF」、A4，并关闭页眉和页脚。更改会自动保存。</p><div className="editor"><div className="controls panel screen"><h2>版式与选材</h2><p role="status">已选 {selectedCount} / {v.entries.length} 条经历。{!selectedCount&&"勾选至少一条即可导出。"}</p><label>模板<select value={v.layout.template} onChange={e=>patch({layout:{...v.layout,template:e.target.value as ResumeVersion['layout']['template']}})}>{resumeTemplates.map(template=><option key={template}>{template}</option>)}</select></label>
  <details><summary>高级排版与文件名</summary>{range('size','字号（pt）',8,16,.5)}{range('spacing','行距',1,2,.1)}{range('margin','页边距（mm）',8,25,1)}
  <label>主题色<input type="color" value={v.layout.color} onChange={e=>patch({layout:{...v.layout,color:e.target.value}})}/></label>
  <label>文件命名模板<input value={pattern} onChange={e=>setPattern(e.target.value)}/></label><small>可用字段：{'{姓名}、{目标公司}、{岗位}'}</small><p>{filename(v,pattern)}.pdf</p></details>
  <details><summary>版本个人资料</summary>{(['name','contact'] as const).map(k=><label key={k}>{k==='name'?'姓名':'联系方式'}<input value={v.profile[k]} onChange={e=>patch({profile:{...v.profile,[k]:e.target.value}})}/></label>)}<ResumePhoto photo={v.profile.photo} onChange={photo=>patch({profile:{...useWorkspace.getState().versions.find(current=>current.id===v.id)?.profile??v.profile,photo}})}/></details>
  <label>润色力度<select value={v.polishLevel} onChange={e=>patch({polishLevel:e.target.value as ResumeVersion['polishLevel']})}>{levels.map(level=><option key={level}>{level}</option>)}</select></label>
  <button onClick={()=>configure(true)}>模型配置</button><small role="status">{notice}</small>
  {settings&&<div className="target"><ModelSettings config={config} save={next=>notify(save(next)?'':'配置仅用于当前页面。')} close={()=>configure(false)}/></div>}
  <InterviewPrep v={v} config={config}/>
  {v.brief&&<details><summary>企业选才简报</summary><p style={{whiteSpace:"pre-wrap"}}>{v.brief}</p></details>}{v.entries.map((i,index)=>{const edit=(p:Partial<typeof i>)=>patch({interviewQuestions:(i.selected||p.selected)?[]:v.interviewQuestions,entries:v.entries.map((x,n)=>n===index?{...x,...p}:x)});return <details key={i.id}><summary>{i.title} <small>{i.selected?"已选":"暂略"}</small></summary>{i.aiSelected!==undefined&&<p>AI 建议{i.aiSelected?"入选":"暂略"} · {i.reason}</p>}<label><input type="checkbox" checked={i.selected} onChange={e=>edit({selected:e.target.checked})}/> 在简历中显示</label><label>标题<input value={i.title} onChange={e=>edit({title:e.target.value})}/></label><label>正文<textarea rows={4} value={i.body} onChange={e=>edit({body:e.target.value})}/></label><OptimizeItem key={JSON.stringify([i.title,i.body,v.polishLevel])} v={v} item={i} config={config} accept={body=>edit({sourceBody:i.sourceBody||i.body,body})}/></details>})}</div>
  <div className="preview"><div className="preview-label screen"><b>A4 预览</b><span role="status">{over?'内容超出一页，请调整选材或版式':'单页适配'}</span></div><div ref={panel} className="surface" style={{height:height*scale}}><div className="scaled" style={{transform:'scale('+scale+')'}}><Paper ref={paper} v={v}/></div></div></div></div></>
}
