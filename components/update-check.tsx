import {useState} from 'react'
import appManifest from '@/package.json'

const {version}=appManifest

const releases='https://github.com/dshjfdsh/Rolefolio-/releases/latest'
export function UpdateCheck(){
  const [message,setMessage]=useState(''),[pending,setPending]=useState(false),[link,showLink]=useState(false)
  async function check(){
    setPending(true);showLink(false);setMessage('正在检查…')
    try{
      const response=await fetch('/api/update',{cache:'no-store'})
      if(!response.ok)throw new Error('GitHub unavailable')
      const result=await response.json()
      showLink(result.available)
      setMessage(result.available?'发现新版本 v'+result.latest+'，关闭旧版后解压并启动新版。':'当前已是最新版本。')
    }catch{
      showLink(true);setMessage('检查失败，可到 GitHub 查看。')
    }finally{setPending(false)}
  }
  return <div className="grid gap-2"><span>Rolefolio v{version}</span><button disabled={pending} onClick={check}>检查更新</button><span role="status">{message}</span>{link&&<a className="underline" href={releases} target="_blank" rel="noreferrer">打开发布下载页</a>}</div>
}
