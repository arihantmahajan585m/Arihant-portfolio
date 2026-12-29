import React,{useState} from 'react'
import {Pencil,Box,Image,Contact,RotateCcw} from 'lucide-react'
import ResumeHero,{Highlights} from './ResumeHero.jsx'
import Art from './Art.jsx'
import NeuralArt,{neuralImage} from './NeuralArt.jsx'
import {assetLink} from './data.js'
function imageFor(p){return p.heroSource==='photo'?assetLink(p.photo):p.heroSource==='upload'?assetLink(p.heroImage):''}
function Crop({profile:p,source}){
 const [broken,setBroken]=useState(false)
 return <div className="hero-crop">
 {broken?<div className="broken-image">Image unavailable</div>:<img key={source} src={source} alt={p.heroAlt||p.name} onError={()=>setBroken(true)} style={{objectFit:p.heroFit==='cover'?'cover':'contain',objectPosition:(p.heroX??50)+'% '+(p.heroY??50)+'%',transform:'scale('+((p.heroZoom??100)/100)+')',transformOrigin:(p.heroX??50)+'% '+(p.heroY??50)+'%'}}/>}
 </div>
}
export default function HeroImage({profile:p,edit,paused,setPaused}){
 const source=imageFor(p)
 return <div className="hero-media">
 {source?<Crop key={source} source={source} profile={p}/>:p.heroSource==='highlights'?<ResumeHero profile={p} paused={paused} setPaused={setPaused}/>:p.heroSource==='neural'?<NeuralArt paused={paused} setPaused={setPaused}/>:<Art paused={paused} setPaused={setPaused}/>}
 {edit&&<button onClick={edit} className="hero-edit" title="Edit the image on the right"><Pencil size={16}/>Edit image</button>}
 </div>
}
export function HeroSettings({p,change,picker,projects=[]}){
 const source=imageFor(p)
 function reset(){change('heroFit','contain');change('heroX',50);change('heroY',50);change('heroZoom',100)}
 function restore(){change('heroSource','highlights');reset()}
 return <>
 <h3>Home image</h3>
 <p className="help">Choose what appears to the right of your name on the home page.</p>
 <div className="art-options">
  <button className="button secondary" aria-pressed={p.heroSource==='highlights'} onClick={restore}><Contact size={17}/>Portrait with rings</button>
  <button className="button secondary" aria-pressed={p.heroSource==='neural'} onClick={()=>{change('heroSource','neural');reset()}}><Box size={17}/>AI neural core</button>
  <button className="button secondary" aria-pressed={!source&&p.heroSource!=='upload'&&p.heroSource!=='neural'&&p.heroSource!=='highlights'} onClick={()=>change('heroSource','3d')}><Box size={17}/>Classic 3D sculpture</button>
  <button className="button secondary" aria-pressed={p.heroSource==='upload'} onClick={()=>change('heroSource','upload')}><Image size={17}/>Custom image</button>
  {assetLink(p.photo)&&<button className="button secondary" aria-pressed={p.heroSource==='photo'} onClick={()=>{change('heroSource','photo');reset()}}><Contact size={17}/>Profile photo</button>}
 </div>
 <div className="hero-demo">{p.heroSource==='highlights'?<ResumeHero preview profile={p}/>:source?<Crop key={source} source={source} profile={p}/>:<img alt={p.heroSource==='neural'?'AI neural core':'Original 3D artwork'} src={p.heroSource==='neural'?neuralImage:import.meta.env.BASE_URL+'art/sculpture.webp'}/>}</div>
 {p.heroSource==='highlights'&&<>
 <label className="field"><span>Portrait background</span><select value={p.portraitTint?'blue':'original'} onChange={e=>change('portraitTint',e.target.value==='blue')}><option value="blue">Blue gradient for white backgrounds</option><option value="original">Original photo</option></select></label>
 </>}
 <div className="link-list">
 {picker(p.heroImage?'Replace home image':'Upload home image',([j])=>{change('heroImage',j.url);change('heroSource','upload');reset()})}
 {p.heroSource!=='highlights'&&<button className="text-btn" onClick={restore}><RotateCcw size={15}/>Restore framed portrait</button>}
 </div>
 <p className="help">PNG, JPG, WebP, GIF or AVIF, up to 10 MB. A square or landscape image works best.</p>
 <details className="extra"><summary>Use an image URL</summary><label className="field"><span>Home image URL</span><input placeholder="https://…" value={p.heroImage||''} onChange={e=>{change('heroImage',e.target.value);change('heroSource','upload')}}/></label></details>
 {source&&<>
 <div className="crop-tools"><div className="studio-heading"><h4>Image framing</h4><button className="text-btn" onClick={reset}>Reset framing</button></div>
 <div className="art-options">{[['contain','Fit entire image'],['cover','Fill frame']].map(([key,text])=><button className="button secondary" key={key} aria-pressed={(p.heroFit||'contain')===key} onClick={()=>change('heroFit',key)}>{text}</button>)}</div>
 {[['heroZoom','Zoom',100,220,100],['heroX','Horizontal position',0,100,50],['heroY','Vertical position',0,100,50]].map(([key,text,min,max,defaultValue])=><label className="crop-range" key={key}><span>{text}</span><input type="range" min={min} max={max} value={p[key]??defaultValue} onChange={e=>change(key,Number(e.target.value))}/><output>{p[key]??defaultValue}%</output></label>)}
 </div>
 <label className="field"><span>Image description for screen readers</span><input value={p.heroAlt||''} onChange={e=>change('heroAlt',e.target.value)} placeholder={p.name}/></label>
 </>}
 <h4>Career highlights</h4>
 <p className="help">These appear below your introduction, before Projects. Clear a headline or the paper title to hide that item.</p>
 <Highlights preview profile={p} projects={projects}/>
 <div className="field-grid">
  <label className="field"><span>Research paper title</span><input maxLength={90} placeholder="Leave blank to hide" value={p.paperTitle||''} onChange={e=>change('paperTitle',e.target.value)}/></label>
  <label className="field"><span>Research status</span><select value={p.paperStatus||'Research paper'} onChange={e=>change('paperStatus',e.target.value)}>{['Research paper','Paper presented','Published paper'].map(s=><option key={s}>{s}</option>)}</select></label>
  <label className="field"><span>Paper link (optional)</span><input type="url" placeholder="https://doi.org/…" value={p.paperUrl||''} onChange={e=>change('paperUrl',e.target.value.trim())}/></label>
 </div>
 <div className="field-grid">{[['witCertificate','WIT'],['icreateCertificate','iCreate']].map(([key,name])=><label className="field" key={key}><span>{name} certificate link</span><input type="url" placeholder="https://…" value={p[key]||''} onChange={e=>change(key,e.target.value.trim())}/></label>)}</div>
 <p className="help">Without a paper link, the heading opens your résumé. Clear a certificate link to hide it.</p>
 <div className="field-grid">{[['impactTitle','Impact headline',34],['impactContext','Experience',45],['awardTitle','Award headline',34]].map(([field,label,max])=><label className="field" key={field}><span>{label}</span><input maxLength={max} value={p[field]||''} onChange={e=>change(field,e.target.value)}/></label>)}
 {['highlightProjectA','highlightProjectB'].map((field,i)=><label key={field} className="field"><span>Featured project {i+1}</span><select value={p[field]||''} onChange={e=>change(field,e.target.value)}><option value="">None</option>{projects.map(q=><option key={q.id} value={q.id}>{q.name}</option>)}</select></label>)}</div>
 </>
}
