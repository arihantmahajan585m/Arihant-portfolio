import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {publish,signIn,logout,stageFile,displayFile} from '../src/github.js'
const snapshot=JSON.parse(readFileSync(new URL('../docs/portfolio.json',import.meta.url),'utf8'))
globalThis.window={};window.top=window.self=window
globalThis.location={origin:'https://arihantmahajan585m.github.io',pathname:'/Arihant-portfolio/'}
let login='viewer',sha='base',calls=[],tree
globalThis.fetch=async(url,opt)=>{
 assert.equal(new URL(url).origin,'https://api.github.com')
 calls.push([url,opt.method])
 let data
 if(url.endsWith('/user'))data={login,id:login==='viewer'?11:197654796}
 else if(url.endsWith('/Arihant-portfolio'))data={permissions:{push:true}}
 else if(url.endsWith('/git/ref/heads/main'))data={object:{sha}}
 else if(url.includes('/contents/docs/portfolio.json?ref='))data={content:Buffer.from(JSON.stringify(snapshot)).toString('base64')}
 else if(url.includes('/git/commits/'))data={tree:{sha:'tree'}}
 else if(url.endsWith('/git/blobs'))data={sha:'attachment'}
 else if(url.endsWith('/git/trees')){tree=JSON.parse(opt.body).tree;data={sha:'newtree'}}
 else if(url.endsWith('/git/commits'))data={sha:'saved'}
 else if(url.endsWith('/git/refs/heads/main')){assert.equal(JSON.parse(opt.body).force,false);data={};sha='saved'}
 else throw Error('Unexpected API call')
 return Response.json(data)
}
test('Only the verified owner can edit. Save includes selected media and rejects concurrent changes.',async()=>{
 try{
  await assert.rejects(publish(snapshot),/expired/)
  await assert.rejects(signIn('github_pat_test'),/owner/)
  assert.equal(calls.length,1)
  login='arihantmahajan585m'
  location.origin='https://untrusted.example'
  await assert.rejects(signIn('github_pat_test'),/official/)
  location.origin='https://arihantmahajan585m.github.io'
  const data=await signIn('github_pat_test')
  const img=await stageFile(new File([new Uint8Array([1,2,3])],'header.webp',{type:'image/webp'}))
  assert.match(displayFile(img.url),/^blob:/)
  data.profile.heroSource='upload';data.profile.heroImage=img.url
  data.projects[0].thumbnail=img.url
  data.profile.location='Test location'
  const pdf=await stageFile(new File(['%PDF-test'],'cv.pdf',{type:'application/pdf'}))
  data.resume.pdf=pdf.url
  await publish(data)
  assert.equal(tree.filter(x=>x.path==='docs'+img.url).length,1)
  assert.ok(tree.some(x=>x.path==='docs'+pdf.url))
  assert.ok(tree.some(x=>x.path==='docs'+snapshot.resume.pdf&&x.sha===null))
  assert.equal(tree[0].content.includes('github_pat_'),false)
  assert.equal(tree[0].content.includes('blob:'),false)
  data.profile.name='Another name';sha='changed'
  await assert.rejects(publish(data),/changed/)
  logout()
  await assert.rejects(publish(data),/expired/)
 }finally{logout()}
})
