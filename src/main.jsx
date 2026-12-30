import React,{useEffect,useState,useRef,lazy,Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import {ArrowDown,ArrowUpRight,Settings, Github, Linkedin, Mail, Phone, MapPin, FileText, Download, Plus, X, Pencil, Trash2, Layers3, Box, Eye, Save, Image, Video, Link, ChevronDown, ChevronRight, ExternalLink, Upload, Menu, CircleCheck, Trophy, Code2, Orbit, Sparkles, VolumeX, Monitor, Contact, Check, Folder, Zap} from 'lucide-react';
import {initial,colors,safeLink,assetLink} from './data.js';
import './styles.css';
const Scene=lazy(()=>import('./Scene.jsx'));
import Certificates from './Certificates.jsx'
import {Highlights} from './ResumeHero.jsx'
import HeroImage from './HeroImage.jsx'
import {artFor} from './data.js'
import {readPortfolio,savePortfolio} from './storage.js'
import {logout,discardFiles} from './github.js'
import SignIn from './SignIn.jsx'
import ResumePage from './Resume.jsx'
import './editor.css'
import './dark.css'
const Editor=lazy(()=>import('./Editor.jsx'))
function LightweightScene({model='network'}){return <img className="detail-poster" alt="" src={import.meta.env.BASE_URL+'art/'+model+'.webp'}/>}
function AdaptiveScene({color='#9cfddb',model='network',compact=false,enabled=true}){const [graphics,setGraphics]=useState(false);useEffect(()=>{const m=matchMedia('(prefers-reduced-motion: reduce), (max-width: 700px)');const update=()=>setGraphics(!m.matches);update();m.addEventListener('change',update);return()=>m.removeEventListener('change',update)},[]);return enabled&&graphics?<Suspense fallback={<LightweightScene color={color} model={model}/>}><Scene color={color} model={model} compact={compact} enabled/></Suspense>:<LightweightScene color={color} model={model}/>}

const copy=v=>JSON.parse(JSON.stringify(v));
const uid=()=>crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random();
const tags=s=>String(s||'').split(',').map(x=>x.trim()).filter(Boolean);
function Visual({p}){return <LightweightScene model={p.visual}/>}
function Modal({children,onClose,wide=false,label='Dialog'}){const closeRef=useRef();const closer=useRef(onClose);closer.current=onClose;useEffect(()=>{let prev=document.activeElement;closeRef.current?.focus();const cancel=e=>{if(e.key==='Escape')closer.current()};document.addEventListener('keydown',cancel);const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old;document.removeEventListener('keydown',cancel);prev?.focus?.()}},[]);return <div className="modal-back" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><section className={'modal '+(wide?'wide':'')} role="dialog" aria-modal="true" aria-label={label}><button ref={closeRef} className="icon-btn modal-close" title="Close" aria-label="Close" onClick={onClose}><X size={22}/></button>{children}</section></div>}
function VideoView({url}){if(!url||!assetLink(url))return null;let src='';try{const u=new URL(url);if(u.hostname==='youtu.be')src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(u.pathname.slice(1));else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)){const id=u.searchParams.get('v')||u.pathname.split('/').pop();if(id)src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)}else if(['vimeo.com','www.vimeo.com'].includes(u.hostname)&&/^\/\d+$/.test(u.pathname))src='https://player.vimeo.com/video/'+u.pathname.slice(1)}catch{}return <div className="video-view">{src?<iframe src={src} title="Project video" allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin"/>:/\.mp4(\?.*)?$/i.test(url)?<video src={assetLink(url)} controls preload="metadata"/>:<a className="button secondary" href={safeLink(url)} target="_blank" rel="noreferrer"><Video size={16}/> Open project video</a>}</div>}
function ProjectDetail({p,onClose,motion}){return <Modal onClose={onClose} wide label={p.name}><div className="detail-hero"><div><span className="domain-label">{p.domain}</span><h2>{p.name}</h2><p>{p.tagline}</p>{p.achievement&&<div className="inline-award"><Trophy size={16}/>{p.achievement}</div>}</div><div className="detail-scene">{assetLink(p.thumbnail)?<img className="detail-poster" src={assetLink(p.thumbnail)} alt={p.name}/>:<Suspense fallback={<Visual p={p}/>}><AdaptiveScene model={p.visual} color={['#9cfddb','#a3a9ff','#ffb9a0','#f7d88a','#94cfff'].includes(p.color)?'#146af2':p.color} compact enabled={motion}/></Suspense>}</div></div><section className="detail-content">{assetLink(p.thumbnail)&&<div className="secondary-scene"><AdaptiveScene model={p.visual} color={p.color} compact enabled={motion}/></div>}<p className="lead">{p.description}</p><div className="detail-grid">{p.problem&&<div><h4>Problem</h4><p>{p.problem}</p></div>}{p.solution&&<div><h4>Solution</h4><p>{p.solution}</p></div>}</div>{p.stack&&<h4>Technology</h4>}<div className="tags roomy">{tags(p.stack).map(t=><span key={t}>{t}</span>)}</div>{p.images?.length>0&&<><h4>Project gallery</h4><div className="media-grid">{p.images.filter(assetLink).map((im,i)=><img key={i} src={assetLink(im)} alt={'Project media '+(i+1)}/>)}</div></>}{p.video&&<><h4>Video demonstration</h4><VideoView url={p.video}/></>}{p.links?.length>0&&<><h4>Project links</h4><div className="link-list">{p.links.filter(l=>l.url).map((l,i)=><a key={i} className="button secondary" href={safeLink(l.url)} target="_blank" rel="noreferrer">{l.label||'Open link'} <ExternalLink size={15}/></a>)}</div></>}</section></Modal>}
function Brand({p}) {
 return <a className="brand" href="#home" aria-label={p.name+' home'}>{p.photo&&assetLink(p.photo)?<img src={assetLink(p.photo)} alt=""/>:<span className="monogram" aria-hidden="true"><i/><i/><i/><i/></span>}<span>{p.name}</span></a>
}
function Socials({p}){return <div className="socials">
 {p.github&&<a href={safeLink(p.github)} target="_blank" rel="noreferrer" title="GitHub" aria-label="GitHub"><Github size={22}/></a>}
 {p.linkedin&&<a href={safeLink(p.linkedin)} target="_blank" rel="noreferrer" title="LinkedIn" aria-label="LinkedIn"><Linkedin size={21}/></a>}
 {p.email&&<a href={'mailto:'+p.email} title="Email" aria-label="Email"><Mail size={23}/></a>}
</div>}
function Navigation({p,editable,edit,active}) {
 const [open,setOpen]=useState(false)
 const links=[['home','Home'],['projects','Projects'],['certificates','Certificates'],['about','About'],['resume','Resume']]
 useEffect(()=>{const hide=()=>setOpen(false);window.addEventListener('hashchange',hide);return()=>window.removeEventListener('hashchange',hide)},[])
 return <header className="site-nav"><div className="nav-inner">
 <Brand p={p}/>
 <nav aria-label="Primary" className={open?'nav-links open':'nav-links'}>{links.map(([id,name])=><a href={'#'+id} key={id} aria-current={id===active?'page':undefined} onClick={()=>setOpen(false)}>{name}</a>)}</nav>
 <div className="nav-actions"><a href="#contact" className="button primary contact-cta" onClick={()=>setOpen(false)}>Get in touch</a>
 {editable&&<button className="button secondary edit-trigger" onClick={edit} title="Profile settings"><Pencil size={16}/>Edit profile</button>}
 <button className="icon-btn mobile-menu" aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></div>
 </div></header>
}
function ProjectCard({p,onOpen,edit}){
 const custom=assetLink(p.thumbnail)
 return <article className="project-card">
 <button onClick={()=>onOpen(p)} aria-label={'View '+p.name+' case study'}>
 <div className="project-art"><img src={artFor(p)} alt={custom?p.name+' project screenshot':''} loading="lazy"/></div>
 <div className="project-info">{p.achievement&&<div className="project-domain"><Trophy size={16}/>{p.achievement}</div>}<h3>{p.name}</h3>
 <p>{p.tagline||p.description}</p><span className="more">View project</span></div>
 </button>{edit&&<button className="card-edit" aria-label={"Edit "+p.name} onClick={()=>edit({tab:"projects",domain:p.domain,id:p.id})}><Pencil size={15}/>Edit</button>}</article>
}
function Work({data,select,filter,choose,edit}) {
 const sections=data.domains.filter(d=>!filter||filter===d)
 const visible=sections.filter(d=>edit||data.projects.some(q=>q.domain===d))
 return <section className="wrap work" id="projects">
 <div className="work-title"><h2>Projects</h2>
 {edit&&<div className="link-list"><button className="button secondary" onClick={()=>edit({tab:'projects',domain:filter,newSection:true})}><Plus size={17}/>New section</button><button className="button primary" onClick={()=>edit({tab:'projects',domain:filter,newProject:true})}><Plus size={18}/>Add project</button></div>}
 </div>
 <div className="filters" aria-label="Filter projects by section">{['',...data.domains.filter(d=>edit||data.projects.some(q=>q.domain===d))].map(d=><button key={d} aria-pressed={filter===d} onClick={()=>choose(d)}>{d||'All projects'}</button>)}</div>
 {visible.map(domain=>{
   const items=data.projects.filter(q=>q.domain===domain)
   return <section className="project-section" key={domain}>
    <div className="group-heading"><h3>{domain}</h3>{edit&&<button className="text-btn" onClick={()=>edit({tab:'projects',domain})}><Settings size={16}/>Manage section</button>}</div>
    {items.length?<div className="cards">{items.map(q=><ProjectCard key={q.id} p={q} onOpen={select} edit={edit}/>)}</div>:<button className="add-member" onClick={()=>edit({tab:'projects',domain,newProject:true})}><Plus size={18}/>Add the first project to {domain}</button>}
   </section>
 })}
 {!visible.length&&<p className="empty-state">{edit?'Create a section to start adding projects.':'No projects to show yet.'}</p>}
 </section>
}
function About({data}){const {profile:p,resume:r}=data
 return <section className="about" id="about"><div className="wrap about-grid">
 <div>{p.photo&&assetLink(p.photo)&&<img className="portrait" src={assetLink(p.photo)} alt={p.name}/>}<h2>About me</h2><p className="pre">{p.bio}</p>
 {p.achievement&&<div className="winner"><Trophy size={22}/>{p.achievement}</div>}
 <a href="#resume" className="button secondary"><FileText size={18}/> View resume</a></div>
 <div className="about-right">{r.education&&<><h3>Education</h3><p className="pre">{r.education}</p></>}
 {r.skills&&<><h3>Skills & tools</h3><div className="tags">{tags(r.skills).map((t,i)=><span key={i}>{t}</span>)}</div></>}</div>
 </div></section>
}
function ContactSection({p}){
 return <section className="contact wrap" id="contact">
  <div><h2>Get in touch</h2><p>{p.availability}</p></div>
  <div className="links">
   {p.email&&<a className="button primary" href={'mailto:'+p.email}><Mail size={18}/>{p.email}</a>}
   {p.linkedin&&<a href={safeLink(p.linkedin)} target="_blank" rel="noreferrer" className="button secondary"><Linkedin size={17}/>LinkedIn</a>}
   {p.github&&<a href={safeLink(p.github)} target="_blank" rel="noreferrer" className="button secondary"><Github size={17} aria-hidden="true"/>GitHub</a>}
   {p.phone&&<a className="button secondary" href={'tel:'+p.phone}><Phone size={16}/>{p.phone}</a>}
  </div>
 </section>
}
function App(){
 const [auth,setAuth]=useState(false)
 const [data,setData]=useState(initial),[editor,setEditor]=useState(''),[selected,setSelected]=useState(null),[filter,setFilter]=useState(''),[editable,setEditable]=useState(false),[loading,setLoading]=useState(true),[status,setStatus]=useState(''),[updated,setUpdated]=useState(''),[paused,setPaused]=useState(()=>localStorage.getItem('orbit-motion')==='off'),[toast,setToast]=useState('')
 const [resume,setResume]=useState(location.hash==='#resume'),[active,setActive]=useState('home')
 useEffect(()=>{
  let closed=false
  readPortfolio().then(j=>{if(closed)return;if(j.content)setData(j.content);setEditable(j.editable);setUpdated(j.updatedAt)})
  .catch(()=>{if(!closed)setStatus('Could not load saved updates. Refresh to try again.')}).finally(()=>!closed&&setLoading(false))
  return()=>{closed=true}
 },[])
 useEffect(()=>{
  const navigate=()=>{
   const key=location.hash.slice(1)||'home'
   setResume(key==='resume')
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(key==='home'||key==='resume')window.scrollTo({top:0,behavior:'instant'})
     else document.getElementById(key)?.scrollIntoView()
   }))
  }
  window.addEventListener('hashchange',navigate)
  if(!loading&&location.hash)navigate()
  return()=>window.removeEventListener('hashchange',navigate)
 },[loading])
 useEffect(()=>{
   if(resume){setActive('resume');return}
   const scroll=()=>{let anchor='home';for(const id of ['projects','certificates','about','contact']){if(document.getElementById(id)?.getBoundingClientRect().top<window.innerHeight*.38)anchor=id}setActive(anchor)}
   window.addEventListener('scroll',scroll,{passive:true});scroll()
   return()=>window.removeEventListener('scroll',scroll)
 },[resume,loading])
 useEffect(()=>{document.title=data.profile.name+' — '+(resume?'Resume':data.profile.role)},[data.profile.name,data.profile.role,resume])
 useEffect(()=>{if(!toast)return;const id=setTimeout(()=>setToast(''),3300);return()=>clearTimeout(id)},[toast])
 async function save(payload){
   const j=await savePortfolio(payload)
   setData(payload);setUpdated(j.updatedAt);setToast(j.unchanged?'No changes to publish.':'Saved to GitHub. Your website will update when the deployment finishes.')
   if(filter&&!payload.domains.includes(filter))setFilter('')
 }
 useEffect(()=>{if(loading)return
   const open=()=>{const tab={'#home-image':'hero','#settings':'profile','#manage-certificates':'certificates','#manage-projects':'projects','#manage-resume':'resume'}[location.hash];if(tab){if(!editable){setAuth(true);return}setEditor(tab);history.replaceState(null,'',location.pathname+location.search+(tab==='resume'?'#resume':tab==='projects'?'#projects':tab==='certificates'?'#certificates':'#home'));setResume(tab==='resume')}}
   open();window.addEventListener('hashchange',open);return()=>window.removeEventListener('hashchange',open)
 },[editable,loading])
 useEffect(()=>{if(!editor&&editable)discardFiles(data)},[editor,editable,data])
 const p=data.profile
 if(loading||status)return <main className="page-load" role="status">{status||'Loading portfolio…'}</main>
 const changeMotion=val=>{setPaused(val);localStorage.setItem('orbit-motion',val?'off':'on')}
 return <>
 {editable&&<div className="desktop-banner"><span><Github size={17}/>Owner editor · Saved changes are public</span><button className="text-btn" onClick={()=>{logout();location.replace(location.pathname)}}>Sign out</button></div>}
 <Navigation p={p} editable={editable} active={active} edit={()=>setEditor('profile')}/>
 {status&&<div className="alert" role="alert">{status}</div>}
 {resume?<ResumePage loading={loading} data={data} edit={editable?()=>setEditor('resume'):null} select={setSelected}/>:<main id="home">
 <section className="hero">
 <div className="wrap hero-inner">
 <div className="hero-copy">
 {p.availability&&<div className="availability"><i/>{p.availability}</div>}
 <h1><span>{p.name}</span><strong>{p.role}</strong></h1>
 {p.headline&&<p className="pre">{p.headline}</p>}
 <div className="hero-actions"><a className="button primary" href="#projects">Explore projects</a><a href="#resume" className="button secondary"><FileText size={18}/>View resume</a></div>
 <div className="hero-meta"><Socials p={p}/>{p.location&&<span><MapPin size={17}/>{p.location}</span>}</div>
 </div>
 <HeroImage profile={p} paused={paused} setPaused={changeMotion} edit={editable?()=>setEditor('hero'):null}/>
 </div></section>
 <Highlights profile={p} projects={data.projects} select={setSelected}/>
 <Work edit={editable?setEditor:null} data={data} select={setSelected} filter={filter} choose={setFilter}/>
 <Certificates items={data.certificates} edit={editable?setEditor:null}/>
 <About data={data}/><ContactSection p={p}/>
 </main>}
 <footer className="site-footer"><div className="wrap footer-inner"><Brand p={p}/><div>{editable&&<button className="text-btn" onClick={()=>setEditor('profile')}><Settings size={17}/>Edit portfolio</button>}<a className="text-btn" href="#home">Home</a></div></div></footer>
 {selected&&<ProjectDetail p={selected} onClose={()=>setSelected(null)} motion={!paused}/>}
 {auth&&!editable&&<SignIn Modal={Modal} close={()=>{setAuth(false);history.replaceState(null,'',location.pathname)}} done={content=>{setData(content);setAuth(false);setEditable(true);setEditor(location.hash==='#manage-certificates'?'certificates':'profile');setFilter('')}}/>}
 {editable&&editor&&<Suspense fallback={<div className="toast">Opening editor…</div>}><Editor Modal={Modal} initialTab={editor} data={data} onClose={()=>setEditor('')} onSave={save}/></Suspense>}
 {toast&&<div className="toast" role="status"><Check size={18}/>{toast}</div>}
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
