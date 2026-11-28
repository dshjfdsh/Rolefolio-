import appManifest from '@/package.json'

const {version}=appManifest

export async function GET(){
  try{
    const response=await fetch('https://github.com/dshjfdsh/Rolefolio-/releases/latest',{
      cache:'no-store',signal:AbortSignal.timeout(8000)
    })
    const tag=new URL(response.url).pathname.match(/^\/dshjfdsh\/Rolefolio-\/releases\/tag\/v(\d+\.\d+\.\d+)$/)?.[1]
    if(!response.ok||!tag)throw new Error('Release unavailable')
    const current=version.split('.').map(Number)
    const firstDifference=tag.split('.').map((part,index)=>Number(part)-current[index]).find(n=>n!==0)
    return Response.json({current:version,latest:tag,available:(firstDifference??0)>0})
  }catch{
    return Response.json({error:'暂时无法连接 GitHub，可打开发布页手动查看。'},{status:502})
  }
}
