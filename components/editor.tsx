import {useLayoutEffect,useRef,useState} from 'react'
import {ArrowLeft,Check,Eye,Printer} from 'lucide-react'
import {Paper} from '@/templates/paper'
import {company,filename,useWorkspace} from '@/store/workspace'
import {Button} from '@/components/ui/button'
import {OptimizeItem,InterviewPrep} from './version-ai'
import {useModelConfig} from '@/lib/ai/use-model-config'
import {ResumePhoto} from './resume-photo'
import {VersionMaterials} from './version-materials'
import {TemplatePicker} from './template-picker'
import {kinds,levels,type Entry,type ResumeVersion} from '@/types'
import {isSample} from '@/store/samples'
export function Editor({v,back}:{v:ResumeVersion;back:()=>void}){
  const {config}=useModelConfig()

  const {updateVersion,pattern,pool,replaceVersionEntry}=useWorkspace()
  const patch=(p:Partial<ResumeVersion>)=>updateVersion(v.id,p)
  const panel=useRef<HTMLDivElement>(null),paper=useRef<HTMLDivElement>(null)
  const preview=useRef<HTMLElement>(null)
  const [scale,zoom]=useState(1),[height,resize]=useState(1123),[over,warn]=useState(false)
  const [category,setCategory]=useState('全部')
  const [notice,setNotice]=useState('')
  useLayoutEffect(()=>{
    const node=paper.current,host=panel.current
    if(!node||!host)return
    const measure=()=>{zoom(Math.min(1,host.clientWidth/node.offsetWidth));resize(node.offsetHeight);warn(node.offsetHeight>Math.ceil(297*96/25.4))}
    measure();const observer=new ResizeObserver(measure);observer.observe(host);observer.observe(node)
    return ()=>observer.disconnect()
  },[])
  const selectedCount=v.entries.filter(entry=>entry.selected).length
  const visible=v.entries.filter(entry=>category==='全部'||entry.kind===category)
  const sourceById=new Map(pool.items.map(item=>[item.id,item]))
  function editEntry(id:string,change:Partial<Entry>){
    const current=useWorkspace.getState().versions.find(version=>version.id===v.id)
    const entry=current?.entries.find(item=>item.id===id)
    if(!current||!entry)return
    patch({
      entries:current.entries.map(item=>item.id===id?{...item,...change}:item),
      interviewQuestions:entry.selected||change.selected?[]:current.interviewQuestions
    })
  }
  function selectVisible(selected:boolean){
    const ids=new Set(visible.map(entry=>entry.id))
    patch({entries:v.entries.map(entry=>ids.has(entry.id)?{...entry,selected}:entry),interviewQuestions:[]})
  }
  function print(){const title=document.title;document.title=filename(v,pattern);window.addEventListener('afterprint',()=>{document.title=title},{once:true});window.print()}
  const range=(key:'size'|'spacing'|'margin',label:string,min:number,max:number,step:number)=><label>{label} · {v.layout[key]}<input type="range" min={min} max={max} step={step} value={v.layout[key]} onChange={e=>patch({layout:{...v.layout,[key]:Number(e.target.value)}})}/></label>
  return <>
  <button className="editor-back screen" onClick={back}><ArrowLeft size={16}/>版本看板</button>
  <header className="editor-header screen">
    <div><small>{company(v)}</small><h1>{v.role}</h1></div>
    <div className="actions">
      <button className="preview-jump secondary-action" onClick={()=>preview.current?.scrollIntoView({block:'start'})}><Eye size={16}/>预览</button>
      <Button onClick={print} disabled={!selectedCount}><Printer size={16}/>导出 PDF</Button>
    </div>
  </header>
  <div className="editor">
  <div className="controls panel screen">
  <h2>版式与选材</h2>
  <p role="status">已选 {selectedCount} / {v.entries.length} 条经历。{!selectedCount&&"勾选至少一条即可导出。"}</p>
  <TemplatePicker value={v.layout.template} onChange={template=>patch({layout:{...v.layout,template}})}/>
  <details><summary>高级排版与文件名</summary>{range('size','字号（pt）',8,16,.5)}{range('spacing','行距',1,2,.1)}{range('margin','页边距（mm）',8,25,1)}
  <label>主题色<input type="color" value={v.layout.color} onChange={e=>patch({layout:{...v.layout,color:e.target.value}})}/></label>
  <a href="#settings-export" target="_blank" rel="noopener">修改 PDF 文件命名</a><p>{filename(v,pattern)}.pdf</p></details>
  <details><summary>版本个人资料</summary>{(['name','contact'] as const).map(k=><label key={k}>{k==='name'?'姓名':'联系方式'}<input value={v.profile[k]} onChange={e=>patch({profile:{...v.profile,[k]:e.target.value}})}/></label>)}<ResumePhoto photo={v.profile.photo} onChange={photo=>patch({profile:{...useWorkspace.getState().versions.find(current=>current.id===v.id)?.profile??v.profile,photo}})}/></details>
  <label>润色力度<select value={v.polishLevel} onChange={e=>patch({polishLevel:e.target.value as ResumeVersion['polishLevel']})}>{levels.map(level=><option key={level}>{level}</option>)}</select></label>
  <a href="#settings-model" target="_blank" rel="noopener">前往模型设置</a>

  <InterviewPrep v={v} config={config}/>
  {v.brief&&<details><summary>企业选才简报</summary><p className="whitespace-pre-wrap">{v.brief}</p></details>}
  <VersionMaterials version={v} onAdded={count=>{
    if(count)setCategory('全部')
    setNotice(count?'已加入 '+count+' 条经历。':'当前版本没有新增经历。')
  }}/>
  {notice&&<p role="status">{notice}</p>}
  {v.entries.length>0&&<section className="grid gap-2" aria-label="经历选材">
    <h3 className="font-semibold">经历选材</h3>
    {v.entries.some(isSample)&&<p>标有「示例」的经历是试用素材，投递前请取消勾选。</p>}
    <label>筛选经历分类<select value={category} onChange={e=>setCategory(e.target.value)}>
      {['全部',...kinds.filter(kind=>v.entries.some(entry=>entry.kind===kind))].map(kind=><option key={kind}>{kind}</option>)}
    </select></label>
    <div className="actions flex-wrap">
      <button disabled={visible.every(entry=>entry.selected)} onClick={()=>selectVisible(true)}>全选当前列表</button>
      <button disabled={visible.every(entry=>!entry.selected)} onClick={()=>selectVisible(false)}>取消当前列表</button>
    </div>
    {visible.map(entry=>{
      const source=sourceById.get(entry.id)
      const canReplace=source&&(source.body!==entry.body||source.title!==entry.title||source.kind!==entry.kind)
      return <div className="editor-entry" key={entry.id}>
        <label className="!flex items-start"><input type="checkbox" className="mt-1" checked={entry.selected} onChange={e=>editEntry(entry.id,{selected:e.target.checked})}/><span>{entry.title||'未命名经历'}{isSample(entry)&&<small> · 示例</small>}</span></label>
        {entry.aiSelected!==undefined&&<small>AI 建议{entry.aiSelected?'入选':'暂略'}{entry.selected!==entry.aiSelected?' · 已手动覆盖':''} · {entry.reason}</small>}
        <details>
          <summary aria-label={'编辑正文：'+entry.title}>编辑正文</summary>
          <label>标题<input value={entry.title} onChange={e=>editEntry(entry.id,{title:e.target.value})}/></label>
          <label>正文<textarea rows={4} value={entry.body} onChange={e=>editEntry(entry.id,{body:e.target.value})}/></label>
          {canReplace&&<details className="mt-2">
            <summary>查看经历库原文</summary>
            <p><strong>{source.title}</strong> <small>{source.kind}</small></p>
            <p className="whitespace-pre-wrap">{source.body}</p>
            <button onClick={()=>{
              if(!confirm('将当前版本这条经历的标题、分类和正文替换为经历库内容？已有改写将被覆盖。'))return
              if(replaceVersionEntry(v.id,entry.id)){
                if(category!=='全部'&&category!==source.kind)setCategory('全部')
                setNotice('已换用经历库原文。')
              }else setNotice('经历库中的来源已不存在，请刷新后重试。')
            }}>用这份原文替换</button>
          </details>}
          <OptimizeItem key={JSON.stringify([entry.title,entry.kind,entry.body,entry.sourceBody,v.polishLevel])} v={v} item={entry} config={config} accept={body=>editEntry(entry.id,{sourceBody:entry.sourceBody||entry.body,body})}/>
        </details>
      </div>
    })}
  </section>}</div>
  <section className="preview" ref={preview} aria-label="简历预览">
    <div className="preview-toolbar screen">
      <div className="preview-label"><b>A4 预览</b><span className={over?'page-fit overflow':'page-fit'} role="status">{over?'超出一页':<><Check size={14}/> 单页适配</>}</span></div>
      <p>{over?'可缩小字号或减少条目，让内容回到一页。':'打印窗口请选择「另存为 PDF」、A4，并关闭页眉页脚。'}</p>
    </div>
    <div className="preview-stage">
      <div ref={panel} className="surface" style={{height:height*scale}}>
        <div className="scaled" style={{transform:'scale('+scale+')'}}><Paper ref={paper} v={v}/></div>
      </div>
    </div>
  </section>
  </div></>
}
