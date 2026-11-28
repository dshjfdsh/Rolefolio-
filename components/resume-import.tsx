import {useEffect,useRef,useState} from 'react'
import {FileUp,Download} from 'lucide-react'
import {kinds,type Experience} from '@/types'
import {splitList,useWorkspace} from '@/store/workspace'
import {useModelConfig} from '@/lib/ai/use-model-config'
import {backupSchema,resumeJson,type Backup,type ImportedItem} from '@/lib/import/schema'
import {parseResume} from '@/lib/import/client'
import {readResume} from '@/lib/import/read-file'
import {ModelSettings} from './model-settings'

type Candidate=Experience&{selected:boolean}
const candidate=(item:ImportedItem):Candidate=>({...item,id:crypto.randomUUID(),selected:true})
export function ResumeImport(){
  const {config,save}=useModelConfig()
  const {pool,versions,pattern,importItems,restore}=useWorkspace()
  const [open,setOpen]=useState(false),[settings,configure]=useState(false)
  const [text,setText]=useState(''),[name,setName]=useState(''),[items,setItems]=useState<Candidate[]>([])
  const [backup,setBackup]=useState<Backup|null>(null),[busy,work]=useState(''),[error,fail]=useState(''),[notice,say]=useState('')
  const active=useRef<AbortController|null>(null)
  useEffect(()=>()=>active.current?.abort(),[])
  function reset(){setItems([]);setText('');setBackup(null);setName('');fail('');say('')}
  async function select(file:File){
    reset();setName(file.name);work('正在读取文件…')
    try{
      if(/\.json$/i.test(file.name)){
        const data:unknown=JSON.parse(await file.text())
        if(data&&typeof data==='object'&&'format' in data){
          const result=backupSchema.safeParse(data)
          if(!result.success)throw new Error('备份格式或版本无效。请使用 Rolefolio 导出的完整备份。')
          setBackup(result.data)
        }else{
          const result=resumeJson.safeParse(data)
          if(!result.success||!result.data.length)throw new Error('JSON 简历需包含经历数组，或包含 items 数组的对象。每条经历需要 title、kind、tags 和 body。')
          setItems(result.data.map(candidate))
        }
      }else{
        const content=await readResume(file,work)
        if(!content.trim())throw new Error('未提取到文字。扫描版 PDF 请先做 OCR，或粘贴 Markdown 原文。')
        setText(content)
      }
    }catch(e){fail(e instanceof SyntaxError?'JSON 文件无法解析，请检查文件格式。':(e as Error).message)}
    finally{work('')}
  }
  async function parse(){
    const controller=new AbortController()
    active.current=controller;work('模型正在拆分经历…');fail('');say('');setItems([])
    try{
      await parseResume(text,config,item=>{if(!controller.signal.aborted){const row=candidate(item);setItems(old=>[...old,row])}},controller.signal)
    }catch(e){setItems([]);if(controller.signal.aborted)say('已取消解析，原文可继续编辑。');else fail((e as Error).message)}
    finally{active.current=null;work('')}
  }
  function download(){
    const blob=new Blob([JSON.stringify({format:'rolefolio',schemaVersion:1,pool,versions,pattern},null,2)],{type:'application/json'})
    const url=URL.createObjectURL(blob),link=document.createElement('a')
    link.href=url;link.download='Rolefolio-工作区备份-'+new Date().toISOString().slice(0,10)+'.json';link.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  function confirmItems(){
    const selected=items.filter(i=>i.selected)
    if(selected.some(i=>!i.title.trim()||!i.body.trim())){fail('请补全已勾选经历的标题和正文。');return}
    importItems(selected.map(({id,title,kind,body,tags})=>({id,title:title.trim(),kind,body:body.trim(),tags})))
    reset();say('已导入 '+selected.length+' 条经历。')
  }
  function edit(id:string,patch:Partial<Candidate>){setItems(old=>old.map(i=>i.id===id?{...i,...patch}:i))}
  return <section className="importer"><div className="actions"><button aria-expanded={open} onClick={()=>setOpen(!open)}><FileUp size={16}/>导入简历</button><button onClick={download}><Download size={16}/>备份工作区</button></div>
    {open&&<div className="panel"><h2>导入简历或恢复备份</h2>
      <label>选择 PDF、Markdown 或 JSON<input disabled={!!busy} type="file" accept=".pdf,.md,.markdown,.json" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void select(f)}}/></label>
      {name&&<small>{name}</small>}
      {backup?<div><p>此备份包含 {backup.pool.items.length} 条经历和 {backup.versions.length} 个版本。恢复会替换本地经历、版本和命名模板。</p><button onClick={()=>{if(confirm('确认用此备份替换当前工作区？')){restore(backup);reset();say('工作区已恢复。')}}}>确认恢复工作区</button></div>:<>
      <label>待解析原文<textarea rows={5} value={text} disabled={!!busy} placeholder="读取文件，或直接粘贴原文。可在发送给模型前删去联系方式。" onChange={e=>{setText(e.target.value);setItems([]);fail('');say('')}}/></label>
      <div className="actions"><button disabled={!!busy||!text.trim()} onClick={parse}>发送给模型并解析</button><button disabled={!!busy} onClick={()=>configure(true)}>模型配置</button>{busy&&active.current&&<button onClick={()=>active.current?.abort()}>取消解析</button>}</div>
      {busy&&<div className="skeleton" role="status">{busy}</div>}
      {!!items.length&&<fieldset disabled={!!busy}><h3>核对经历 · {items.length} 条</h3>{items.map(i=><details className="candidate" key={i.id}><summary>{i.selected?'已勾选':'暂不导入'} · {i.title} · {i.kind}</summary><label><input type="checkbox" checked={i.selected} onChange={e=>edit(i.id,{selected:e.target.checked})}/>导入此条</label><label>标题<input value={i.title} onChange={e=>edit(i.id,{title:e.target.value})}/></label><label>分类<select value={i.kind} onChange={e=>edit(i.id,{kind:e.target.value as Experience['kind']})}>{kinds.map(k=><option key={k}>{k}</option>)}</select></label><label>标签（逗号分隔）<input defaultValue={i.tags.join('，')} onBlur={e=>edit(i.id,{tags:splitList(e.target.value)})}/></label><label>原始素材<textarea value={i.body} onChange={e=>edit(i.id,{body:e.target.value})}/></label></details>)}
      <button disabled={!items.some(i=>i.selected)||!!busy} onClick={confirmItems}>确认导入 {items.filter(i=>i.selected).length} 条经历</button></fieldset>}</>}
      {error&&<p role="alert">{error}</p>}<p role="status">{notice}</p>
    </div>}
    {settings&&<div className="target"><ModelSettings config={config} save={c=>{if(!save(c))say('配置仅用于当前页面。')}} close={()=>configure(false)}/></div>}
  </section>
}
