import React,{useState} from 'react'
import {Download,ExternalLink,FileText,Image,Upload} from 'lucide-react'
import {assetLink} from './data.js'
import {certificateError} from './certificates.js'
import {stageFile} from './github.js'
const ownMedia=s=>typeof s==='string'&&/^\/api\/media\/[a-f0-9-]+\.[a-z0-9]+$/.test(s)
const clone=o=>JSON.parse(JSON.stringify(o))
function mediaUrls(content){
  return [...new Set([content.profile.photo,content.profile.heroImage,content.resume.pdf,...(content.certificates||[]).map(c=>c.file),...content.projects.flatMap(p=>[p.thumbnail,...(p.images||[])])].filter(ownMedia))]
}
function convert(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Could not read media.'));reader.readAsDataURL(blob)})}
export function validate(content){
  if(!content||typeof content.profile?.name!=='string'||!content.profile.name.trim()||!content.resume||!Array.isArray(content.projects)||!Array.isArray(content.domains))throw Error('This file does not contain valid portfolio data.')
  if(content.certificates!==undefined&&(!Array.isArray(content.certificates)||content.certificates.some(certificateError)||new Set(content.certificates.map(c=>c.id)).size!==content.certificates.length))throw Error('A certificate in the backup is invalid.')
  if(content.projects.some(p=>typeof p.name!=='string'||typeof p.id!=='string'||!Array.isArray(p.images)||!Array.isArray(p.links)))throw Error('A project in the backup is invalid.')
  if(JSON.stringify(content).length>500000)throw Error('Portfolio text is too large.')
  return content
}
export default function Backup({data,onRestore,dirty,working}){
  const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[failed,setFailed]=useState(false)
  function notice(s,err=false){setMessage(s);setFailed(err)}
  async function backup(){
    setBusy(true);notice('Preparing your saved content and uploaded files…')
    try{
      const media={}
      for(const url of mediaUrls(data)){
        const response=await fetch(assetLink(url),{credentials:'same-origin'})
        if(!response.ok)throw Error('An uploaded file could not be downloaded. No incomplete backup was created.')
        media[url]=await convert(await response.blob())
      }
      const blob=new Blob([JSON.stringify({format:'arihant-portfolio-backup',version:1,exportedAt:new Date().toISOString(),content:data,media})],{type:'application/json'})
      const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download='portfolio-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
      notice('Backup downloaded. Keep this private because it includes your profile and uploaded files.')
    }catch(e){notice(e.message,true)}finally{setBusy(false)}
  }
  async function restore(file){
    setBusy(true);notice('Checking backup…')
    try{
      if(file.size>180*1024*1024)throw Error('Backup is larger than 180 MB.')
      const b=JSON.parse(await file.text())
      if(b.format!=='arihant-portfolio-backup'||b.version!==1)throw Error('Choose a portfolio backup JSON file.')
      const content=clone(validate(b.content))
      const urls=mediaUrls(content)
      const validated=urls.map(old=>{const raw=b.media?.[old];if(typeof raw!=='string'||!/^data:(image\/(png|jpeg|webp|gif|avif)|application\/pdf);base64,/.test(raw))throw Error('The backup is missing a supported media file.');return [old,raw]})
      if(!confirm('Restore this backup into your editing draft? Review it and click Save changes to apply it.')){notice('Restore cancelled.');return}
      const replacements=new Map()
      for(const [old,raw] of validated){
        notice('Restoring media '+(replacements.size+1)+' of '+validated.length+'…')
        const blob=await (await fetch(raw)).blob()
        if(blob.size>10*1024*1024)throw Error('A media file is larger than 10 MB.')
        const j=await stageFile(new File([blob],old.split('/').at(-1),{type:blob.type}))
        replacements.set(old,j.url)
      }
      const replace=s=>replacements.get(s)||s
      content.profile.photo=replace(content.profile.photo);content.profile.heroImage=replace(content.profile.heroImage||'');content.resume.pdf=replace(content.resume.pdf)
      if(content.certificates)content.certificates=content.certificates.map(c=>({...c,file:replace(c.file||'')}))
      content.projects=content.projects.map(p=>({...p,thumbnail:replace(p.thumbnail||''),images:p.images.map(replace)}))
      onRestore(content);notice('Backup imported to the draft. Click Save changes to finish.')
    }catch(e){notice(e.message,true)}finally{setBusy(false)}
  }
  return <>
    <h3>Back up & restore</h3>
    <p className="help">Download your saved profile, projects, certificates, résumé and all uploaded media together. Use the same backup when moving to another hosting provider.</p>
    {dirty&&<p className="help">Your draft has unsaved changes. A backup includes the last saved version.</p>}
    <div className="link-list">
      <button className="button primary" onClick={backup} disabled={busy||working}><Download size={16}/> Download backup</button>
      <label className={'button secondary file-btn '+(busy||working?'disabled':'')}><Upload size={16}/> Import backup<input type="file" accept=".json,application/json" disabled={busy||working} onChange={e=>{const f=e.target.files?.[0];if(f)restore(f);e.target.value=''}}/></label>
    </div>
    {message&&<div className={failed?'alert':'backup-message'} role="status">{message}</div>}
  </>
}
