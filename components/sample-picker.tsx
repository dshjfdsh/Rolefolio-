import {useState} from 'react'
import {samplePacks,isSample} from '@/store/samples'
import {useWorkspace} from '@/store/workspace'

export function SamplePicker(){
  const {pool,addSamples,clearSamples}=useWorkspace()
  const [index,setIndex]=useState(0),[message,setMessage]=useState('')
  const selected=samplePacks[index]
  const count=selected.items.filter(item=>!pool.items.some(existing=>existing.id===item.id)).length
  return <details className="panel" open={pool.items.length===0||undefined}>
    <summary>按行业选用示例经历</summary>
    <p>示例仅用于演练，添加后可查看和编辑。正式投递前请换成自己的经历。</p>
    <label>示例方向<select value={index} onChange={event=>{setIndex(Number(event.target.value));setMessage('')}}>
      {samplePacks.map((pack,i)=><option key={pack.name} value={i}>{pack.name}</option>)}
    </select></label>
    <ul className="list-disc pl-5">{selected.items.map(item=><li key={item.id}>{item.title}</li>)}</ul>
    <div className="actions">
      <button className="secondary-action" disabled={!count} onClick={()=>{addSamples(selected.items);setMessage('已添加 '+count+' 条示例。')}}>{count?'添加 '+count+' 条示例':'此组示例已添加'}</button>
      {pool.items.some(isSample)&&<button onClick={()=>{if(confirm('移除经历库中的全部示例及对示例的编辑？已有简历版本仍保留其快照。')){clearSamples();setMessage('已移除示例。')}}}>移除全部示例</button>}
    </div>
    <p role="status">{message}</p>
  </details>
}
