import {SamplePicker} from './sample-picker'
import {isSample} from '@/store/samples'
import {ResumePhoto} from './resume-photo'
import {useState} from 'react'
import {Search, Plus, Pencil, Trash2, BookOpen} from 'lucide-react'
import {Button} from '@/components/ui/button'
import {kinds,type Experience} from '@/types'
import {useWorkspace,splitList} from '@/store/workspace'

import {ResumeImport} from './resume-import'
import {GettingStarted} from './getting-started'

export function Pool({next}:{next:()=>void}){
  const {pool,saveItem,removeItem,setProfile}=useWorkspace()
  const [feedback,setFeedback]=useState('')
  const [query,search]=useState(''),[category,filter]=useState('全部')
  const [draft,edit]=useState<Experience|null>(null),[tags,setTags]=useState('')
  const [photo,setPhoto]=useState<string|undefined>(pool.profile.photo)
  const [profile,setPersonal]=useState(false)
  function open(item:Experience){edit({...item});setTags(item.tags.join('，'))}
  const visible=pool.items.filter(i=>(category==='全部'||i.kind===category)&&[i.title,i.body,...i.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return <><header><div><small>个人工作区 / 素材管理</small><h1>我的经历库</h1><p>整理原始素材，为不同岗位挑选合适的经历。</p></div><Button onClick={()=>open({id:crypto.randomUUID(),title:'',kind:'项目经历',body:'',tags:[]})}><Plus size={16}/>新增经历</Button></header>
  <GettingStarted/><ResumeImport/><SamplePicker/><button className="secondary-action" onClick={next}>用当前经历制作简历</button><p role="status">{feedback}</p>
  <div className="profile"><BookOpen/><div><strong>{pool.profile.name||'个人资料'}</strong><p>{pool.profile.contact}</p></div><button onClick={()=>{setPhoto(pool.profile.photo);setPersonal(!profile)}}>编辑资料</button></div>
  {profile&&<form className="panel" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);setProfile({name:String(f.get('name')).trim(),contact:String(f.get('contact')).trim(),photo});setPersonal(false);setFeedback('个人资料已保存。')}}><label>姓名<input name="name" required defaultValue={pool.profile.name}/></label><label>联系方式<input name="contact" defaultValue={pool.profile.contact}/></label><ResumePhoto photo={photo} onChange={setPhoto}/><Button type="submit">保存资料</Button></form>}
  {draft&&<form className="panel" onSubmit={e=>{e.preventDefault();if(!draft.title.trim()||!draft.body.trim())return;saveItem({...draft,title:draft.title.trim(),tags:splitList(tags)});edit(null);setFeedback('经历已保存。')}}><h2>经历编辑</h2><label>标题<input autoFocus required value={draft.title} onChange={e=>edit({...draft,title:e.target.value})}/></label><label>分类<select value={draft.kind} onChange={e=>edit({...draft,kind:e.target.value as Experience['kind']})}>{kinds.map(k=><option key={k}>{k}</option>)}</select></label><label>标签（逗号分隔）<input value={tags} onChange={e=>setTags(e.target.value)}/></label><label>原始素材<textarea required rows={4} value={draft.body} onChange={e=>edit({...draft,body:e.target.value})}/></label><div className="actions"><Button type="submit">保存经历</Button><button type="button" onClick={()=>edit(null)}>取消</button></div></form>}
  <div className="tools"><label className="search"><Search size={17}/><input aria-label="搜索经历" placeholder="搜索标题、标签或正文" value={query} onChange={e=>search(e.target.value)}/></label><select aria-label="筛选分类" value={category} onChange={e=>filter(e.target.value)}>{['全部',...kinds].map(k=><option key={k}>{k}</option>)}</select><small>{visible.length} 条经历</small></div>
  <div className="cards">{visible.map(i=><article key={i.id}><small>{i.kind}{isSample(i)&&" · 示例"}</small><h2>{i.title}</h2><p>{i.body}</p><div className="tags">{i.tags.map(t=><span key={t}>{t}</span>)}</div><footer><button onClick={()=>open(i)}><Pencil size={14}/>编辑</button><button aria-label={'删除'+i.title} onClick={()=>{if(confirm('删除这条母库经历？已有版本会保留快照。')){removeItem(i.id);if(draft?.id===i.id)edit(null)}}}><Trash2 size={14}/></button></footer></article>)}</div>{!visible.length&&<div className="panel"><p>{pool.items.length?"没有匹配的经历。":"经历库还是空的，新增一条经历或导入旧简历即可开始。"}</p>{!!pool.items.length&&<button onClick={()=>{search('');filter('全部')}}>清除筛选</button>}</div>}</>
}
