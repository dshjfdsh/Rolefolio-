import {useModelConfig} from '@/lib/ai/use-model-config'
import {useWorkspace} from '@/store/workspace'
import {ModelSettings} from './model-settings'
import {UpdateCheck} from './update-check'

export function Settings(){
  const {config,loaded,save}=useModelConfig()
  const {pattern,setPattern}=useWorkspace()
  return <div className="settings-page target">
    <header><div><h1>设置</h1><p>模型配置、导出偏好和应用更新。</p></div></header>
    <nav className="settings-links" aria-label="设置分类">
      <a href="#settings-model">模型与联网搜索</a><a href="#settings-export">PDF 导出</a><a href="#settings-update">版本与更新</a>
    </nav>
    <section id="settings-model">
      <p>保存后的模型配置和密钥留在当前浏览器的本机工作区，重新启动应用后仍可使用。共享电脑上可清空密钥后重新保存。</p>
      {loaded?<ModelSettings config={config} save={save}/>:<p role="status">正在读取模型配置…</p>}
    </section>
    <section id="settings-export" className="panel">
      <h2>PDF 导出</h2>
      <label>文件命名模板<input value={pattern} onChange={e=>setPattern(e.target.value)}/></label>
      <small>可用字段：{'{姓名}、{目标公司}、{岗位}'}。留空使用默认模板。</small>
    </section>
    <section id="settings-update" className="panel">
      <h2>版本与更新</h2><UpdateCheck/>
    </section>
  </div>
}
