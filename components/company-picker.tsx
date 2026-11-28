import {useState} from 'react'

const categories=[
  {name:'互联网与云服务',description:'电商、内容平台、本地生活和云计算。',companies:['腾讯','阿里巴巴','字节跳动','美团','百度','京东','拼多多','快手','网易']},
  {name:'人工智能',description:'基础模型、多模态、视觉与 AI 应用。',companies:['月之暗面','智谱','MiniMax','百川智能','深度求索','商汤科技','科大讯飞']},
  {name:'外企与专业服务',description:'跨国科技、咨询、审计与企业软件。',companies:['微软','英特尔','SAP','西门子','德勤','普华永道','埃森哲']},
  {name:'央国企与科研院所',description:'通信、电力、铁路、工程和科研单位。',companies:['中国移动','国家电网','中国电科','中国中车','中国建筑','中国科学院']},
  {name:'新能源与汽车',description:'整车、动力电池、光伏及汽车零部件。',companies:['比亚迪','蔚来','小鹏汽车','宁德时代','吉利汽车','理想汽车','隆基绿能']},
  {name:'金融与保险',description:'银行、券商、保险及金融科技岗位。',companies:['工商银行','建设银行','招商银行','中信证券','中国平安','中国人寿']},
  {name:'制造与工业自动化',description:'先进制造、工业控制、设备和质量管理。',companies:['三一重工','汇川技术','海尔','美的集团','格力电器','海康威视']},
  {name:'消费品与零售',description:'品牌营销、门店运营、快消和食品。',companies:['宝洁','联合利华','伊利','蒙牛','华润万家','名创优品','永辉超市']},
  {name:'医疗与生物医药',description:'药品研发、医疗器械、临床服务和检测。',companies:['恒瑞医药','迈瑞医疗','药明康德','华大基因','复星医药','联影医疗']},
  {name:'教育与文化传媒',description:'教学服务、出版发行、文化内容和传播。',companies:['新东方','好未来','学而思','中公教育','人民教育出版社','中信出版']},
  {name:'物流与供应链',description:'快递、仓储、货运及供应链服务。',companies:['顺丰','中通快递','京东物流','菜鸟','德邦快递','中国外运']}
]

export function CompanyPicker({selected,onChange}:{selected:string[];onChange:(names:string[])=>void}){
  const [category,setCategory]=useState(0)
  const current=categories[category]
  const all=current.companies.every(company=>selected.includes(company))
  return <section className="company-picker">
    <h3>按行业选公司</h3>
    <p>选择分类后可逐家勾选，也可全选当前分类。其他公司可以在上方手动输入。</p>
    <div className="sector" aria-label="公司分类">
      {categories.map((item,index)=><button key={item.name} type="button" title={item.description} aria-pressed={category===index} onClick={()=>setCategory(index)}>{item.name}</button>)}
    </div>
    <p><strong>{current.name}</strong>　{current.description}</p>
    <div className="sector" aria-label={current.name+'公司'}>
      {current.companies.map(company=><button key={company} type="button" aria-pressed={selected.includes(company)} onClick={()=>onChange(selected.includes(company)?selected.filter(name=>name!==company):[...selected,company])}>{company}</button>)}
    </div>
    <button type="button" onClick={()=>onChange(all?selected.filter(name=>!current.companies.includes(name)):Array.from(new Set([...selected,...current.companies])))}>{all?'取消当前分类全部':'全选当前分类'}</button>
  </section>
}
