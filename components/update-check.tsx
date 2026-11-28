import {useState} from 'react'
import appManifest from '@/package.json'

const {version}=appManifest

const releases='https://github.com/dshjfdsh/Rolefolio-/releases/latest'
export function UpdateCheck(){
  const [message,setMessage]=useState(''),[pending,setPending]=useState(false),[link,showLink]=useState(false)
  const [installable,setInstallable]=useState(false)
  async function check(){
    setPending(true);showLink(false);setInstallable(false);setMessage('正在检查…')
    try{
      const response=await fetch('/api/update',{cache:'no-store'})
      if(!response.ok)throw new Error('GitHub unavailable')
      const result=await response.json()
      showLink(result.available)
      setInstallable(result.available&&result.canInstall)
      setMessage(result.available?'发现新版本 v'+result.latest+'。':'当前已是最新版本。')
    }catch{
      showLink(true);setMessage('检查失败，可到 GitHub 查看。')
    }finally{setPending(false)}
  }
  async function install(){
    setPending(true)
    setMessage('正在下载并校验新版，请保留启动窗口…')
    try{
      const response=await fetch('/api/update',{method:'POST'})
      const result=await response.json()
      if(!response.ok)throw new Error(result.error)
      setMessage('新版已准备好，正在重启工作台…')
      for(let attempt=0;attempt<30;attempt++){
        await new Promise(resolve=>setTimeout(resolve,1000))
        const status=await fetch('/api/update/version',{cache:'no-store'}).then(r=>r.json()).catch(()=>null)
        if(status?.version===result.latest){location.reload();return}
      }
      setMessage('新版已解压。请重新启动 Rolefolio.exe。')
    }catch(error){setMessage((error as Error).message||'更新连接中断，可打开发布页下载。')}
    finally{setPending(false)}
  }
  return <div className="grid gap-2"><span>Rolefolio v{version}</span><button disabled={pending} onClick={check}>检查更新</button><span role="status">{message}</span>{installable&&<button disabled={pending} onClick={install}>下载并安装更新</button>}{link&&<a className="underline" href={releases} target="_blank" rel="noreferrer">打开发布下载页</a>}</div>
}
