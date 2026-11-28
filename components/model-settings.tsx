import {useEffect,useRef,useState} from 'react'
import {presets} from '@/lib/ai/contracts'
import {callAI} from '@/lib/ai/client'
import type {Config} from '@/types'
export function ModelSettings({config,save,close}:{config:Config;save:(c:Config)=>void;close:()=>void}){
  const [draft,set]=useState(config),[message,say]=useState(''),[testing,test]=useState(false)
  const [models,setModels]=useState<string[]>([])
  const [loading,setLoading]=useState(false)
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const el=dialog.current;el?.showModal();return ()=>el?.close()},[])
  return <dialog ref={dialog} onCancel={close} aria-labelledby="model-heading"><form className="panel" onSubmit={e=>{e.preventDefault();save(draft);close()}}>
    <h2 id="model-heading">模型与联网搜索</h2><label>服务预设<select disabled={loading} value={presets.find(p=>p.baseURL===draft.baseURL)?.name||'自定义'} onChange={e=>{const p=presets.find(p=>p.name===e.target.value);set({...draft,baseURL:p?.baseURL||'',model:p?.model||'',apiKey:''});setModels([]);say('')}}><option>自定义</option>{presets.map(p=><option key={p.name}>{p.name}</option>)}</select></label>
    <label>Base URL<input type="url" required value={draft.baseURL} disabled={loading} onChange={e=>{set({...draft,baseURL:e.target.value,apiKey:''});setModels([])}}/></label>
    <small>填写接口根地址，例如 https://api.openai.com/v1。保留供应商要求的 /v1 或其他前缀；无需加 /chat/completions 或 /models。</small>
    <label>API Key<input type="password" autoComplete="off" placeholder="本地无鉴权服务可留空" value={draft.apiKey} disabled={loading} onChange={e=>{set({...draft,apiKey:e.target.value});setModels([])}}/></label>
    <label>Model Name<input required value={draft.model} onChange={e=>set({...draft,model:e.target.value})}/></label>
    <button type="button" disabled={loading||!draft.baseURL.trim()} onClick={async()=>{
      setLoading(true);setModels([]);say('正在拉取模型…')
      try{
        const {models}=await callAI<{models:string[]}>('models',draft)
        setModels(models)
        say(models.length?'已获取 '+models.length+' 个模型，请选择。':'未返回可用模型，可手动填写。')
      }catch(error){say((error as Error).message)}
      finally{setLoading(false)}
    }}>{loading?'正在拉取…':'拉取模型列表'}</button>
    {!!models.length&&<label>可用模型<select value={models.includes(draft.model)?draft.model:''} onChange={e=>set({...draft,model:e.target.value})}><option value="" disabled>请选择</option>{models.map(model=><option key={model}>{model}</option>)}</select></label>}
    <label>Tavily 搜索 Key（可选）<input type="password" autoComplete="off" value={draft.searchKey} onChange={e=>set({...draft,searchKey:e.target.value})}/></label>
    <small>留空时根据模型知识、岗位 JD 与补充资料分析。密钥仅保存到当前标签页会话。</small>
    <div className="actions"><button type="button" disabled={testing} onClick={async()=>{test(true);say('正在测试…');try{await callAI('test',draft);say('模型连接成功')}catch(e){say((e as Error).message)}finally{test(false)}}}>测试连接</button><button type="submit" className="primary">保存配置</button><button type="button" onClick={close}>关闭</button></div><p role="status">{message}</p>
  </form></dialog>
}

