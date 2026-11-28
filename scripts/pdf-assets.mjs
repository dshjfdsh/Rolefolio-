import {cpSync,mkdirSync} from 'node:fs'
import {createRequire} from 'node:module'
import path from 'node:path'
const require=createRequire(import.meta.url)
const root=path.dirname(require.resolve('pdfjs-dist/package.json'))
const dest=path.resolve('public/pdfjs')
mkdirSync(dest,{recursive:true})
for(const [source,target] of [['build/pdf.worker.min.mjs','pdf.worker.min.mjs'],['cmaps','cmaps'],['LICENSE','LICENSE']]){
  cpSync(path.join(root,source),path.join(dest,target),{recursive:true})
}
