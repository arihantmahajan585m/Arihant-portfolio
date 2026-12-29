import React from 'react'
import {ArrowUpRight,TrendingDown,Trophy,Pause,Play,BookOpen} from 'lucide-react'
import {assetLink} from './data.js'
import './resume-hero.css'

export default function ResumeHero({profile,paused,setPaused,preview=false}){
 const photo=assetLink(profile.photo)
 const maskId='portrait-'+React.useId().replace(/[^a-z0-9_-]/gi,'')
 const moving=!preview&&!paused
 function track(e){
   if(!moving||e.pointerType!=='mouse'||window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 720px)').matches)return
   const box=e.currentTarget.getBoundingClientRect()
   e.currentTarget.style.setProperty('--rx',((e.clientX-box.left)/box.width-.5)*12+'px')
   e.currentTarget.style.setProperty('--ry',((e.clientY-box.top)/box.height-.5)*12+'px')
 }
 function reset(e){
   e.currentTarget.style.removeProperty('--rx')
   e.currentTarget.style.removeProperty('--ry')
 }
 return <div className={'resume-orbit'+(moving?' is-moving':'')+(preview?' is-preview':'')} onPointerMove={track} onPointerLeave={reset}>
   <div aria-hidden="true" className="resume-halo">
    <span className="orbit-track orbit-outer"/><span className="orbit-track orbit-inner"/>
    <span className="orbit-marker orbit-sapphire"/><span className="orbit-marker orbit-violet"/>
    <span className="orbit-marker orbit-sky"/><span className="orbit-marker orbit-tiny"/>
   </div>
   <div className="resume-portrait">
    {photo&&profile.portraitTint&&<svg width="0" height="0" aria-hidden="true" style={{position:'absolute'}}>
     <defs><filter id={maskId} colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -4 -10 -4 17.9 0"/>
     </filter></defs>
    </svg>}
    {photo?<img alt={profile.name} src={photo} style={profile.portraitTint?{filter:'url(#'+maskId+')'}:undefined} fetchPriority={preview?'auto':'high'} decoding="async" />:
    <span>{profile.name.split(/\s+/).slice(0,2).map(s=>s[0]).join('')}</span>}
   </div>
   {!preview&&<button type="button" className="pause proof-pause" onClick={e=>{reset(e);setPaused(!paused)}} aria-label={paused?'Play animation':'Pause animation'}>{paused?<Play size={15} fill="currentColor"/>:<Pause size={15} fill="currentColor"/>}</button>}
 </div>
}

export function Highlights({profile,projects=[],select,preview=false}){
 if(!profile.impactTitle&&!profile.awardTitle&&!profile.paperTitle)return null
 const paper=assetLink(profile.paperUrl)
 const certificates=[['WIT',assetLink(profile.witCertificate)],['iCreate',assetLink(profile.icreateCertificate)]].filter(([,url])=>url)
 const featured=[profile.highlightProjectA,profile.highlightProjectB]
   .filter((id,i,ids)=>id && ids.indexOf(id)===i)
   .map(id=>projects.find(p=>p.id===id)).filter(Boolean)
 const Metric=preview?'div':'a'
 return <section className={preview?'highlights highlights-preview':'wrap highlights'} aria-label="Career highlights">
  <div className="highlight-row">
   {profile.impactTitle&&<Metric className="resume-proof resume-impact" href={preview?undefined:'#resume'} title={preview?undefined:'Read the experience section of my résumé'}>
    <span className="proof-icon metric-icon"><TrendingDown aria-hidden="true"/></span>
    <span className="proof-lines"><strong>{profile.impactTitle}</strong><span>{profile.impactContext}</span></span>
    <ArrowUpRight aria-hidden="true" className="proof-arrow"/>
   </Metric>}
   {profile.awardTitle&&<div className="resume-proof resume-awards">
    <span className="proof-icon winners-icon"><Trophy aria-hidden="true"/></span>
    <div className="proof-lines"><strong>{profile.awardTitle}</strong>
     {featured.length>0&&<div className="proof-links">{featured.map(p=>preview?<span key={p.id}>{p.name}</span>:
       <button key={p.id} type="button" aria-label={'Open '+p.name+' case study'} onClick={()=>select(p)}>{p.name}<ArrowUpRight aria-hidden="true"/></button>)}</div>}
    </div>
   </div>}
   {profile.paperTitle&&<div className="resume-proof resume-research">
    <span className="proof-icon paper-icon"><BookOpen aria-hidden="true"/></span>
    <div className="proof-lines">
     <Metric className="paper-heading" href={preview?undefined:paper||'#resume'} target={!preview&&paper?'_blank':undefined} rel="noreferrer" title={preview?undefined:paper?'View research paper':'See Awards and Research on my résumé'}>
      <strong>{profile.paperStatus||'Research paper'}</strong><ArrowUpRight aria-hidden="true" className="proof-arrow"/>
     </Metric>
     <span>{profile.paperTitle}</span>
     {!!certificates.length&&<div className="proof-links">{certificates.map(([name,url])=>preview?<span key={name}>{name}</span>:<a key={name} href={url} target="_blank" rel="noreferrer" aria-label={name+' presentation certificate'}>{name}<ArrowUpRight aria-hidden="true"/></a>)}</div>}
    </div>
   </div>}
  </div>
 </section>
}
