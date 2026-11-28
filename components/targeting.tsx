import {useRef,useState} from 'react'
import {Settings2,X} from 'lucide-react'
import {levels,type ResumeVersion} from '@/types'
import {snapshot,splitList,useWorkspace} from '@/store/workspace'
import {type Decisions,type Group,type Research} from '@/lib/ai/contracts'
import {callAI} from '@/lib/ai/client'
import {useModelConfig} from '@/lib/ai/use-model-config'
import {ModelSettings} from './model-settings'
const sectors:Record<string,string[]>={
  '互联网大厂':['腾讯','阿里巴巴','字节跳动','美团','百度'],
  'AI 独角兽':['月之暗面','智谱','MiniMax','百川智能'],
  '外企':['微软','英特尔','SAP'],'央国企 / 研究所':['中国移动','国家电网','中国电科'],'新能源 / 车企':['比亚迪','蔚来','小鹏汽车','宁德时代']
}
type Batch={group:Group;research?:Research;draft?:ResumeVersion}
export function Targeting({done,onPool}:{done:(id?:string)=>void;onPool:()=>void}){
  const pool=useWorkspace(s=>s.pool),addVersions=useWorkspace(s=>s.addVersions)
  const {config,save}=useModelConfig(),[settings,configure]=useState(false)
  const [companies,list]=useState<string[]>([]),[input,type]=useState(''),[role,setRole]=useState(''),[jd,setJD]=useState('')
  const [level,style]=useState<ResumeVersion['polishLevel']>('标准专业')
  const [groups,group]=useState<Group[]>([]),[batches,setBatches]=useState<Batch[]>([])
  const [busy,work]=useState(''),[error,fail]=useState('')
  const feedback=useRef<HTMLDivElement>(null)
  const running=useRef(false)
  const names=Array.from(new Set([...companies,...splitList(input)]))
  const count=names.length,band=count>8?'warning':count>3?'recommended':'precise'
  function setNames(next:string[]){list(next);type('');group([])}
  async function task(action:()=>Promise<void>){
    if(running.current)return
    running.current=true;fail('')
    try{await action()}catch(e){fail((e as Error).message);requestAnimationFrame(()=>feedback.current?.focus())}finally{work('');running.current=false}
  }
  function ready(){
    if(!count||!role.trim())throw new Error('请填写目标公司与岗位。')
    if(!pool.items.length)throw new Error('请先向经历库添加素材。')
    setNames(names)
  }
  function changeBatch(index:number,patch:Partial<Batch>){setBatches(old=>old.map((b,i)=>i===index?{...b,...patch}:b))}
  async function research(plan:Batch[]){
    for(const [index,b] of plan.entries()){
      if(b.research)continue
      work('正在调研 '+b.group.name+'（'+(index+1)+'/'+plan.length+'）')
      const result=await callAI<Research>('research-company',config,{companies:b.group.companies,role,jd})
      changeBatch(index,{research:result})
    }
  }
  function start(plan:Group[]){void task(async()=>{ready();const next=plan.map(group=>({group}));setBatches(next);await research(next)})}
  async function tailor(){
    if(!pool.items.length)throw new Error('请先向经历库添加素材。')
    for(const [index,b] of batches.entries()){
      if(b.draft)continue
      if(!b.research?.brief.trim())throw new Error('请补全各批次的企业简报。')
      work('正在选材 '+b.group.name+'（'+(index+1)+'/'+batches.length+'）')
      const result=await callAI<Decisions>('tailor-resume',config,{companies:b.group.companies,role,jd,brief:b.research.brief,polishLevel:level,items:pool.items})
      const draft=snapshot(pool,role.trim(),b.group.companies,b.group.name)
      const decisions=new Map(result.entries.map(d=>[d.id,d]))
      draft.jd=jd;draft.brief=b.research.brief;draft.polishLevel=level
      for(const entry of draft.entries){
        const d=decisions.get(entry.id)!
        entry.selected=d.selected;entry.aiSelected=d.selected;entry.reason=d.reason
        if(d.selected)entry.body=d.body
      }
      changeBatch(index,{draft})
    }
  }
  return <div className="target"><header><div><small>个人工作区 / 定向生成</small><h1>企业定向工作台</h1><p>按公司与岗位调研选才重心，从母库生成定向版本。</p></div><button disabled={!!busy} onClick={()=>configure(true)}><Settings2 size={17}/>模型配置</button></header>
    <section className="panel" aria-label="简历生成步骤">
      <h2>生成一份可投递的 PDF 简历</h2>
      <ol className="list-decimal space-y-2 pl-5">
        <li><strong>准备输入。</strong> 在「我的经历库」录入真实经历和联系方式，在「模型配置」填入模型信息。下方填写目标公司与岗位。岗位 JD 和企业补充资料可选。</li>
        <li><strong>调研和选材。</strong> 合并调研或确认分组后，核对企业简报。确认简报后，模型会从母库挑选并改写经历。检查理由，勾选你要保留的条目。</li>
        <li><strong>预览和保存。</strong> 保存后打开 A4 预览，调整至一页，点击「导出 PDF」，在浏览器打印窗口选择「另存为 PDF」。每个分组可分别保存一份。</li>
      </ol>
      <p role="status">当前步骤：{!batches.length?'准备输入':batches.every(b=>b.draft)?'确认经历并保存版本':'调研与选材'}</p>
    </section>
    {!pool.items.length&&<div className="panel"><p>企业定向需要经历素材。</p><button onClick={onPool}>去添加或导入经历</button></div>}
    {settings&&<ModelSettings config={config} save={c=>{if(!save(c))fail('配置已用于当前页面，浏览器未允许会话存储。')}} close={()=>configure(false)}/>}
    {!batches.length?<fieldset disabled={!!busy} className="panel"><h2>目标公司与岗位</h2><label>公司名单<input value={input} placeholder="粘贴公司名称，用逗号或换行分隔" onPaste={e=>{const text=e.clipboardData.getData('text');if(/[，,、\n]/.test(text)){e.preventDefault();setNames(Array.from(new Set([...names,...splitList(text)])))}}} onChange={e=>{type(e.target.value);group([])}} onKeyDown={e=>{if(e.key==='Enter'||['，',',','、'].includes(e.key)){e.preventDefault();setNames(names)}}} onBlur={()=>{if(input.trim())setNames(names)}}/></label>
    <div className="tags">{companies.map(c=><button key={c} aria-label={'移除'+c} onClick={()=>setNames(companies.filter(n=>n!==c))}>{c}<X size={12}/></button>)}</div>
    <div className="sector">{Object.entries(sectors).map(([s,cs])=><button key={s} aria-pressed={cs.every(c=>names.includes(c))} onClick={()=>setNames(cs.every(c=>names.includes(c))?names.filter(c=>!cs.includes(c)):Array.from(new Set([...names,...cs])))}>{s}</button>)}</div>
    <div className={'meter '+band}><strong>{count} 家 · {count===0?'待选择':count<=3?'精准狙击':count<=8?'兼顾效率与针对性':'超出推荐上限'}</strong><progress aria-label="推荐公司数量" max={8} value={Math.min(count,8)}/><small>推荐上限：8 家。{count>8?'上下文压力增大，合并简历将趋于通用化。可使用 AI 智能分组，也可继续合并。':count<=3?'可深入分析各公司的选才偏好。':'适合提炼组内共性。'}</small></div>
    <label>目标岗位<input value={role} onChange={e=>{setRole(e.target.value);group([])}}/></label><label>岗位 JD / 企业补充资料（可选）<textarea rows={4} value={jd} onChange={e=>{setJD(e.target.value);group([])}}/></label>
    <label>润色力度<select value={level} onChange={e=>style(e.target.value as typeof level)}>{levels.map(l=><option key={l}>{l}</option>)}</select></label>
    <div className="grid gap-4 sm:grid-cols-2">
      <section className="rounded-lg border border-emerald-100 p-4">
        <h3>合并调研 · 一份通用版本</h3>
        <p>把所选公司放在同一批，提炼共同的用人要求。你确认简报和选材后，可导出一份面向这批公司的 PDF。适合岗位要求相近的公司。</p>
        <button className="primary mt-3" onClick={()=>start([{name: names.slice(0,2).join('、'),companies:names}])}>{count>8?'强制合并生成':'合并调研'}</button>
      </section>
      <section className="rounded-lg border border-emerald-100 p-4">
        <h3>AI 智能分组 · 每组一份版本</h3>
        <p>先按公司特点和岗位要求建议分组。你确认分组后，再逐组调研、选材，每组可分别导出一份 PDF。适合目标较多或要求差异较大时。</p>
        <button className="mt-3" onClick={()=>void task(async()=>{ready();work('正在按企业特点分组…');const result=await callAI<{groups:Group[]}>('cluster-companies',config,{companies:names,role,jd});group(result.groups)})}>AI 智能分组</button></section></div>
    {!!groups.length&&<section><h2>确认批次</h2>{groups.map((g,i)=><p key={i}><strong>{g.name}</strong> · {g.companies.join('、')}</p>)}<button className="primary" onClick={()=>start(groups)}>确认分组并调研全部批次</button></section>}</fieldset>:
    <fieldset className="panel" disabled={!!busy}><div className="actions"><h2>企业简报与选材确认</h2><button onClick={()=>{if(confirm('返回修改目标将清除本次未保存的调研和选材结果。')){setBatches([]);fail('')}}}>修改目标</button></div>
    {batches.map((b,i)=><section className="batch" key={i}><h2>{b.group.name}</h2><small>{b.group.companies.join('、')} · {role}</small>{b.research?<><p>{b.research.notice}</p><label>目标企业选才重心简报<textarea rows={6} value={b.research.brief} onChange={e=>changeBatch(i,{research:{...b.research!,brief:e.target.value},draft:undefined})}/></label>
    {!!b.research.sources.length&&<details><summary>检索来源</summary>{b.research.sources.map((s,n)=><p key={n}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></p>)}</details>}</>:<p>等待调研</p>}
    {b.draft&&<div><h3>选材结果 · 已勾选 {b.draft.entries.filter(d=>d.selected).length} 条</h3>{b.draft.entries.map((d,n)=><div className="decision" key={d.id}><label><input type="checkbox" checked={d.selected} onChange={e=>changeBatch(i,{draft:{...b.draft!,entries:b.draft!.entries.map((x,j)=>j===n?{...x,selected:e.target.checked}:x)}})}/>{d.title}</label><small>AI 建议{d.aiSelected?'入选':'暂略'}{d.selected!==d.aiSelected?' · 已手动覆盖':''}</small><p>{d.reason}</p><details><summary>查看正文</summary>{d.body}</details></div>)}</div>}</section>)}
    {batches.some(b=>!b.research)?<button className="primary" onClick={()=>void task(()=>research(batches))}>继续调研剩余批次</button>:batches.some(b=>!b.draft)?<button className="primary" onClick={()=>void task(tailor)}>确认简报并为各批次选材</button>:<button className="primary" onClick={()=>{if(batches.some(b=>!b.draft!.entries.some(e=>e.selected))){fail('每个版本至少勾选一条经历。');return}addVersions(batches.map(b=>b.draft!));done(batches.length===1?batches[0].draft!.id:undefined)}}>{batches.length===1?"保存并打开 A4 预览":"保存 "+batches.length+" 个版本，前往导出 PDF"}</button>}</fieldset>}
    <div className={busy?"workflow-feedback":""} ref={feedback} tabIndex={-1}><p role="status">{busy}</p>{error&&<p className="issue" role="alert">{error}</p>}</div>
  </div>
}
