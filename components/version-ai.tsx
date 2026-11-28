import {useEffect,useRef,useState} from 'react'
import {sectionPrompts} from '@/lib/ai/section-prompts'
import {diffChars} from 'diff'
import {callAI} from '@/lib/ai/client'
import {useWorkspace} from '@/store/workspace'
import type {Config,Entry,Question,ResumeVersion} from '@/types'

function target(v:ResumeVersion){
  return {companies:v.targetCompanies,role:v.role,jd:v.jd,brief:v.brief}
}

export function OptimizeItem({v,item,config,accept}:{v:ResumeVersion;item:Entry;config:Config;accept:(body:string)=>void}){
  const [proposal,setProposal]=useState<string|null>(null)
  const [busy,setBusy]=useState(false),[message,setMessage]=useState('')
  async function optimize(){
    setBusy(true);setMessage('');setProposal(null)
    try{
      const result=await callAI<{body:string}>('optimize-item',config,{
        ...target(v),polishLevel:v.polishLevel,title:item.title,kind:item.kind,body:item.body,sourceBody:item.sourceBody||item.body
      })
      if(result.body===item.body)setMessage('模型建议保留原文。')
      else setProposal(result.body)
    }catch(error){setMessage((error as Error).message)}
    finally{setBusy(false)}
  }
  const parts=proposal===null?[]:diffChars(item.body,proposal,{timeout:50})??[
    {value:item.body,removed:true,added:false},{value:proposal,added:true,removed:false}
  ]
  return <div className="ai-review"><small><strong>{item.kind}润色要点</strong><br/>{sectionPrompts[item.kind]}</small><button type="button" disabled={busy||!item.body.trim()} onClick={optimize}>{busy?'正在润色…':'AI 润色此条'}</button>
    {proposal!==null&&<div className="proposal"><small>删除为红色划线，新增为绿色下划线</small>
      <p>{parts.map((part,i)=>part.added?<ins key={i}>{part.value}</ins>:part.removed?<del key={i}>{part.value}</del>:<span key={i}>{part.value}</span>)}</p>
      <div className="actions"><button onClick={()=>{accept(proposal);setProposal(null)}}>采纳</button><button onClick={()=>{setProposal(null);setMessage('已保留原文。')}}>拒绝</button></div>
    </div>}<small role="status">{message}</small></div>
}

export function interviewInput(v:ResumeVersion){
  return {...target(v),entries:v.entries.filter(i=>i.selected&&i.body.trim()).map(({title,body})=>({title,body}))}
}
export function InterviewPrep({v,config}:{v:ResumeVersion;config:Config}){
  const [busy,setBusy]=useState(false),[message,setMessage]=useState('')
  const input=interviewInput(v)
  const mounted=useRef(false)
  useEffect(()=>{mounted.current=true;return ()=>{mounted.current=false}},[])
  async function generate(){
    setBusy(true);setMessage('')
    try{
      const result=await callAI<{questions:Question[]}>('interview-prep',config,input)
      const store=useWorkspace.getState()
      const latest=store.versions.find(x=>x.id===v.id)
      if(!mounted.current)return
      if(!latest||JSON.stringify(interviewInput(latest))!==JSON.stringify(input)){
        setMessage('简历内容已变化，请按当前版本重新生成。');return
      }
      store.updateVersion(v.id,{interviewQuestions:result.questions})
    }catch(error){setMessage((error as Error).message)}
    finally{setBusy(false)}
  }
  return <details className="interview"><summary>面试防拷打 · {v.interviewQuestions.length} 题</summary>
    <p>依据入选经历、岗位与企业画像生成 3–5 道追问。</p>
    <button disabled={busy||!input.entries.length} onClick={generate}>{busy?'正在生成面试题…':v.interviewQuestions.length?'重新生成面试题':'生成面试题'}</button>
    <small role="status">{input.entries.length?message:'请先勾选含正文的经历。'}</small>
    {v.interviewQuestions.map((q,i)=><section key={i}><h3>{q.question}</h3><blockquote>{q.quote}</blockquote><strong>考察意图</strong><p>{q.intent}</p><strong>回答切入点</strong><p>{q.hint}</p></section>)}
  </details>
}
