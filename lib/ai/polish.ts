import { RequestIssue } from './server'
import { bannedWords, metricPlaceholder } from './prompts'

export function checkRewrite(body:string, original:string) {
  if (bannedWords.some(word=>body.includes(word))) {
    throw new RequestIssue('模型改写含有禁用黑话，请重新生成。')
  }
  const metrics=(text:string)=>text.normalize('NFKC').match(/\d+(?:[.,]\d+)*(?:%|万|亿|倍)?/g) ?? []
  const known=new Set(metrics(original))
  if(metrics(body.replaceAll(metricPlaceholder,'')).some(value=>!known.has(value))){
    throw new RequestIssue('改写新增了原文没有的数字，请重新生成或先补充真实数据。')
  }
}
