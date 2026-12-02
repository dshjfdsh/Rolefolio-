import {resumeTemplates,type ResumeVersion} from '@/types'

type Template=ResumeVersion['layout']['template']
const descriptions:Record<Template,string>={
  '经典单栏':'稳妥清晰，适合大多数岗位',
  '技术双栏':'技能与证书放在侧栏，主体突出经历',
  '极简单栏':'减少线条和色块，突出文字',
  '项目优先':'把项目与工作经历放到最前面',
  '学术研究':'优先展示教育、科研和竞赛',
  '现代商务':'带浅色姓名区，适合商务与职能岗位'
}

export function TemplatePicker({value,onChange}:{value:Template;onChange:(template:Template)=>void}){
  return <fieldset className="template-picker">
    <legend>简历模板</legend>
    <div className="template-options">
      {resumeTemplates.map((template,index)=><label className="template-option" key={template}>
        <input className="sr-only" type="radio" name="resume-template" checked={value===template} value={template}
          title={descriptions[template]} onChange={()=>onChange(template)}/>
        <span className={'template-thumb template-thumb-'+index} aria-hidden="true"><i/><i/><i/><i/></span>
        <span>{template}</span>
      </label>)}
    </div>
    <small>{descriptions[value]}</small>
  </fieldset>
}
