import './globals.css'
import './workspace.css'
import '../templates/paper.css'
export const metadata={title:'Rolefolio · 定向简历工作台',description:'本地优先的中文简历工作台'}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="zh-CN"><body>{children}</body></html>}
