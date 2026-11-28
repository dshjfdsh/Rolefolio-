import {useEffect,useRef,useState} from 'react'
import {presets} from '@/lib/ai/contracts'
import {callAI} from '@/lib/ai/client'
import type {Config} from '@/types'
export function ModelSettings({config,save,close}:{config:Config;save:(c:Config)=>void;close:()=>void}){
  const [draft,set]=useState(config),[message,say]=useState(''),[testing,test]=useState(false)
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const el=dialog.current;el?.showModal();return ()=>el?.close()},[])
  return <dialog ref={dialog} onCancel={close} aria-labelledby="model-heading"><form className="panel" onSubmit={e=>{e.preventDefault();save(draft);close()}}>
    <h2 id="model-heading">模型与联网搜索</h2><label>服务预设<select value={presets.find(p=>p.baseURL===draft.baseURL)?.name||'自定义'} onChange={e=>{const p=presets.find(p=>p.name===e.target.value);set({...draft,baseURL:p?.baseURL||'',model:p?.model||'',apiKey:''});say('')}}><option>自定义</option>{presets.map(p=><option key={p.name}>{p.name}</option>)}</select></label>
    <label>Base URL<input type="url" required value={draft.baseURL} onChange={e=>set({...draft,baseURL:e.target.value,apiKey:''})}/></label>
    <label>API Key<input type="password" autoComplete="off" placeholder="本地无鉴权服务可留空" value={draft.apiKey} onChange={e=>set({...draft,apiKey:e.target.value})}/></label>
    <label>Model Name<input required value={draft.model} onChange={e=>set({...draft,model:e.target.value})}/></label>
    <label>Tavily 搜索 Key（可选）<input type="password" autoComplete="off" value={draft.searchKey} onChange={e=>set({...draft,searchKey:e.target.value})}/></label>
    <small>留空时根据模型知识、岗位 JD 与补充资料分析。密钥仅保存到当前标签页会话。</small>
    <div className="actions"><button type="button" disabled={testing} onClick={async()=>{test(true);say('正在测试…');try{await callAI('test',draft);say('模型连接成功')}catch(e){say((e as Error).message)}finally{test(false)}}}>测试连接</button><button type="submit" className="primary">保存配置</button><button type="button" onClick={close}>关闭</button></div><p role="status">{message}</p>
  </form></dialog>
}
