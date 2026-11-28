import {spawn} from 'node:child_process'
import {readFileSync,existsSync} from 'node:fs'
import path from 'node:path'

const checking=process.argv.includes('--check')
const port=checking?31877:31876
const url='http://127.0.0.1:'+port
const ready=async()=>{
  try {
    const response=await fetch(url,{signal:AbortSignal.timeout(700)})
    return response.ok && (await response.text()).includes('Rolefolio · 定向简历工作台')
  } catch { return false }
}
const open=()=>spawn('explorer.exe',[url],{stdio:'ignore',detached:true}).unref()

if(!process.argv.includes('--check')&&process.env.LOCALAPPDATA){
  const updates=path.join(process.env.LOCALAPPDATA,'Rolefolio','updates')
  try{
    const current=JSON.parse(readFileSync(new URL('./app/package.json',import.meta.url),'utf8')).version
    const next=JSON.parse(readFileSync(path.join(updates,'current.json'),'utf8'))
    const relative=path.relative(updates,next.exe)
    const delta=next.version.split('.').map((value,index)=>Number(value)-Number(current.split('.')[index])).find(value=>value!==0)
    if(delta>0&&relative&&!relative.startsWith('..')&&!path.isAbsolute(relative)&&existsSync(next.exe)){
      const child=spawn(next.exe,[],{detached:true,stdio:'ignore'})
      await new Promise((resolve,reject)=>{child.once('spawn',resolve);child.once('error',reject)})
      child.unref()
      process.exit(0)
    }
  }catch{/* A missing or unreadable update can be ignored. */}
}
if(await ready()){
  if(checking)process.exitCode=1
  else open()
} else {
  const server=spawn(process.execPath,['server.js'],{
    cwd:new URL('./app/',import.meta.url),
    env:{...process.env,HOSTNAME:'127.0.0.1',PORT:String(port),NEXT_TELEMETRY_DISABLED:'1',ROLEFOLIO_PORTABLE:'1'},
    stdio:'inherit',windowsHide:true
  })
  try {
    const exited=new Promise(resolve=>{
      server.once('exit',code=>resolve(code ?? 1))
      server.once('error',()=>resolve(1))
    })
    if(process.argv.includes('--tray')){
      process.stdin.once('end',()=>server.kill())
      process.stdin.resume()
      exited.then(()=>process.stdin.pause())
    }
    const started=await Promise.race([exited.then(()=>false),(async()=>{
      for(let i=0;i<50;i++){
        if(await ready())return true
        await new Promise(resolve=>setTimeout(resolve,250))
      }
      return false
    })()])
    if(!started)throw new Error('Rolefolio could not start. Check whether port '+port+' is occupied.')
    if(process.argv.includes('--check')){
      const worker=await fetch(url+'/pdfjs/pdf.worker.min.mjs')
      if(!worker.ok || !(await worker.text()).includes('WorkerMessageHandler'))throw new Error('PDF worker unavailable')
      console.log('Portable package smoke check passed')
    } else {
      open()
      console.log('Rolefolio: '+url+' | Keep this window open. Press Ctrl+C to stop.')
      const code=await exited
      process.exitCode=process.argv.includes('--tray')&&process.stdin.readableEnded?0:code
    }
  } catch(error){
    console.error(error.message)
    process.exitCode=1
  } finally {server.kill()}
}
