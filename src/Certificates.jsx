import React from 'react'
import {Award,ArrowUpRight,FileText,Pencil,Settings} from 'lucide-react'
import {assetLink} from './data.js'
import {issuedLabel} from './certificates.js'
import './certificates.css'

export function CertificateCard({item,edit}){
 const file=assetLink(item.file),link=assetLink(item.link)
 const pdf=file&&item.file.endsWith('.pdf')
 const Icon=pdf?FileText:Award
 const meta=[item.issuer,issuedLabel(item.issued)].filter(Boolean).join(' · ')
 return <article className="credential">
  <div className="credential-art">
   {file&&!pdf?<img src={file} alt="" loading="lazy"/>:<Icon size={52} strokeWidth={1.4} aria-hidden="true"/>}
  </div>
  <div className="credential-info">
   <h3>{item.title}</h3>
   {meta&&<p>{meta}</p>}
   <div className="link-list">
    {file&&<a className="text-btn credential-open" href={file} target="_blank" rel="noreferrer" aria-label={'View '+item.title}>{pdf?'View PDF':'View certificate'} <ArrowUpRight size={16}/></a>}
    {link&&<a className={'text-btn'+(file?'':' credential-open')} href={link} target="_blank" rel="noreferrer" aria-label={'Verify '+item.title}>Verify credential <ArrowUpRight size={16}/></a>}
    {edit&&<button className="text-btn" onClick={()=>edit({tab:'certificates',id:item.id})} aria-label={'Edit '+item.title}><Pencil size={15}/> Edit</button>}
   </div>
  </div>
 </article>
}

export default function Certificates({items=[],edit}){
 return <section id="certificates" className="wrap certificates" aria-labelledby="cert-title">
  <div className="work-title">
   <h2 id="cert-title">Certificates</h2>
   {edit&&<button className="button secondary" onClick={()=>edit('certificates')}><Settings size={16}/>Manage certificates</button>}
  </div>
  {items.length?<div className="credential-grid">{items.map(c=><CertificateCard key={c.id} item={c} edit={edit}/>)}</div>:
    <div className="credential-empty">
     <Award size={34} aria-hidden="true"/>
     <p>{edit?'Add your first certificate using Manage certificates.':'You can find my awards and research in my résumé.'}</p>
     <a className="text-btn" href="#resume">View résumé <ArrowUpRight size={16}/></a>
    </div>}
 </section>
}
