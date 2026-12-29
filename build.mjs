import fs from 'node:fs'
import {build} from 'vite'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const doc=JSON.parse(fs.readFileSync('docs/portfolio.json','utf8'))
if(!doc?.profile?.name)throw Error('Missing saved portfolio. Build cancelled.')
for(const url of [doc.profile.photo,doc.profile.heroImage,doc.resume.pdf,...(doc.certificates||[]).map(c=>c.file),...doc.projects.flatMap(p=>[p.thumbnail,...p.images])]){
 if(url?.startsWith('/api/media/')&&!fs.existsSync(resolve('docs',url.slice(1))))throw Error('Missing upload: '+url)
}
fs.rmSync('docs/assets',{force:true,recursive:true})
await build()
fs.writeFileSync('docs/.nojekyll','')
