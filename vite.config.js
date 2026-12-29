import {defineConfig} from 'vite'
import {existsSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
export default defineConfig({
 base:'./',
 plugins:[{name:'preview-portfolio-data',configureServer(server){
  server.middlewares.use((req,res,next)=>{
   const path=req.url.split('?')[0]
   if(path!=='/portfolio.json'&&!/^\/api\/media\/[a-f0-9-]+\.[a-z0-9]+$/.test(path))return next()
   const file=resolve('docs',path.slice(1))
   if(!existsSync(file)){res.statusCode=404;return res.end()}
   const type={png:'image/png',webp:'image/webp',jpg:'image/jpeg',avif:'image/avif',gif:'image/gif',pdf:'application/pdf',json:'application/json'}
   res.setHeader('Content-Type',type[path.split('.').at(-1)]||'application/octet-stream');res.end(readFileSync(file))
  })
 }}],
 build:{outDir:'docs',emptyOutDir:false,rollupOptions:{output:{assetFileNames:asset=>asset.names.some(n=>n.endsWith('.mjs'))?'assets/[name]-[hash].js':'assets/[name]-[hash][extname]'}}}
})
