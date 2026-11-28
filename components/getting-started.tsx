import {useEffect,useState} from 'react'
export function GettingStarted(){
  const [open,setOpen]=useState(false)
  useEffect(()=>{try{setOpen(!localStorage.getItem('rolefolio-guide-dismissed'))}catch{setOpen(true)}},[])
  return <section className="guide"><button aria-expanded={open} onClick={()=>{setOpen(!open);try{localStorage.setItem('rolefolio-guide-dismissed','1')}catch{/* optional preference */}}}>{open?'收起使用指引':'查看使用指引'}</button>
    {open&&<ol><li><strong>整理经历</strong>　初始工作区附带九条示例。编辑资料，新增经历，或导入已有简历。</li><li><strong>选择岗位</strong>　在「企业定向」配置模型、输入公司与岗位，确认简报和选材。手动制作可直接进入版本看板。</li><li><strong>完成投递</strong>　在版本看板打开简历，调整 A4 版式、准备面试题并导出 PDF。</li></ol>}</section>
}

