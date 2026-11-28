import {createHash} from 'node:crypto'
import {execFile,spawn} from 'node:child_process'
import {promisify} from 'node:util'
import {mkdir,mkdtemp,readFile,rename,writeFile} from 'node:fs/promises'
import path from 'node:path'
import appManifest from '@/package.json'

const {version}=appManifest

async function latestRelease(){
    const response=await fetch('https://github.com/dshjfdsh/Rolefolio-/releases/latest',{
      cache:'no-store',signal:AbortSignal.timeout(8000)
    })
    const tag=new URL(response.url).pathname.match(/^\/dshjfdsh\/Rolefolio-\/releases\/tag\/v(\d+\.\d+\.\d+)$/)?.[1]
    if(!response.ok||!tag)throw new Error('Release unavailable')
    const current=version.split('.').map(Number)
    const firstDifference=tag.split('.').map((part,index)=>Number(part)-current[index]).find(n=>n!==0)
    return {current:version,latest:tag,available:(firstDifference??0)>0}
}

export async function GET(){
  try{return Response.json({...await latestRelease(),canInstall:process.env.ROLEFOLIO_PORTABLE==='1'})
  }catch{
    return Response.json({error:'暂时无法连接 GitHub，可打开发布页手动查看。'},{status:502})
  }
}

let installing=false
export async function POST(request:Request){
  if(process.env.ROLEFOLIO_PORTABLE!=='1'||process.platform!=='win32'||
    request.headers.get('origin')!=='http://127.0.0.1:31876'||
    request.headers.get('host')!=='127.0.0.1:31876'){
    return Response.json({error:'请从 Windows 免安装版的本机工作台发起更新。'},{status:403})
  }
  if(installing)return Response.json({error:'更新正在进行。'},{status:409})
  installing=true
  try{
    const {latest,available}=await latestRelease()
    if(!available)return Response.json({error:'当前已是最新版本。'},{status:409})
    const name='Rolefolio-Windows-x64.zip'
    const base='https://github.com/dshjfdsh/Rolefolio-/releases/download/v'+latest+'/'+name
    const [archive,checksum]=await Promise.all([
      fetch(base,{signal:AbortSignal.timeout(180000)}),
      fetch(base+'.sha256',{signal:AbortSignal.timeout(15000)})
    ])
    if(!archive.ok||!checksum.ok)throw new Error('Download failed')
    const expected=(await checksum.text()).trim().match(/^([a-f0-9]{64})\s+Rolefolio-Windows-x64\.zip$/i)?.[1]
    const bytes=Buffer.from(await archive.arrayBuffer())
    if(!expected||createHash('sha256').update(bytes).digest('hex')!==expected.toLowerCase())throw new Error('Checksum mismatch')
    if(!process.env.LOCALAPPDATA||!process.env.SystemRoot)throw new Error('Windows paths unavailable')
    const root=path.join(process.env.LOCALAPPDATA,'Rolefolio','updates')
    await mkdir(root,{recursive:true})
    const staging=await mkdtemp(path.join(root,'v'+latest+'-'))
    const zip=path.join(staging,name)
    await writeFile(zip,bytes)
    await promisify(execFile)(path.join(process.env.SystemRoot,'System32','tar.exe'),['-xf',zip,'-C',staging],{timeout:60000,windowsHide:true})
    const dir=path.join(staging,'Rolefolio')
    const metadata=JSON.parse(await readFile(path.join(dir,'resources','app','package.json'),'utf8'))
    if(metadata.version!==latest)throw new Error('Package version mismatch')
    const exe=path.join(dir,'Rolefolio.exe')
    if((await readFile(exe)).subarray(0,2).toString()!=='MZ')throw new Error('Launcher missing')
    const marker=path.join(root,'current.json')
    const pending=path.join(staging,'current.json')
    await writeFile(pending,JSON.stringify({version:latest,exe}))
    await rename(pending,marker)
    const child=spawn(process.execPath,['-e',
      'setTimeout(()=>require("node:child_process").spawn(process.argv[1],[],{detached:true,stdio:"ignore"}).unref(),2500)',exe
    ],{detached:true,stdio:'ignore',windowsHide:true})
    await new Promise<void>((resolve,reject)=>{child.once('spawn',resolve);child.once('error',reject)})
    child.unref()
    setTimeout(()=>process.exit(0),900).unref()
    return Response.json({latest})
  }catch{
    return Response.json({error:'下载、校验或启动更新失败。当前版本仍可使用，请重试或打开发布页。'},{status:502})
  }finally{installing=false}
}
