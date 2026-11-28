import {spawn} from 'node:child_process'

const port=31876
const url='http://127.0.0.1:'+port
const ready=async()=>{
  try {
    const response=await fetch(url,{signal:AbortSignal.timeout(700)})
    return response.ok && (await response.text()).includes('Rolefolio · 定向简历工作台')
  } catch { return false }
}
const open=()=>spawn('explorer.exe',[url],{stdio:'ignore',detached:true}).unref()

if(await ready()){
  if(!process.argv.includes('--check'))open()
} else {
  const server=spawn(process.execPath,['server.js'],{
    cwd:new URL('./app/',import.meta.url),
    env:{...process.env,HOSTNAME:'127.0.0.1',PORT:String(port),NEXT_TELEMETRY_DISABLED:'1'},
    stdio:'inherit',windowsHide:true
  })
  try {
    const exited=new Promise(resolve=>{
      server.once('exit',code=>resolve(code ?? 1))
      server.once('error',()=>resolve(1))
    })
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
      process.exitCode=await exited
    }
  } catch(error){
    console.error(error.message)
    process.exitCode=1
  } finally {server.kill()}
}
