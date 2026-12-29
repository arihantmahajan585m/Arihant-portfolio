import React,{useEffect,useState,useRef} from 'react'
import {Award,Contact,Folder,FileText,Download,Plus,X,Pencil,Trash2,Upload,Save,Check,ChevronUp,ChevronDown,Layers3,Image,ChevronLeft,ChevronRight,Github,ExternalLink} from 'lucide-react'
import {assetLink,artFor,colors} from './data.js'
import {sendFile} from './storage.js'
import {Preview} from './Resume.jsx'
import {certificateError} from './certificates.js'
import {CertificateCard} from './Certificates.jsx'
import Backup from './Backup.jsx'
import {HeroSettings} from './HeroImage.jsx'
const imageTypes='image/png,image/jpeg,image/webp,image/gif,image/avif'
const move=(a,index,offset)=>{const b=a.slice();b.splice(index+offset,0,...b.splice(index,1));return b}
const blankProject=(section,index)=>({id:crypto.randomUUID(),name:'',domain:section,tagline:'',description:'',problem:'',solution:'',stack:'',achievement:'',thumbnail:'',images:[],video:'',links:[],visual:'network',color:colors[index%colors.length]})
const fieldList=[['name','Full name'],['role','Professional title'],['email','Email address'],['phone','Phone number'],['location','Location'],['availability','Availability'],['github','GitHub URL'],['linkedin','LinkedIn URL']]
function Field({label,field,object,change,multi=false,placeholder='',type='text'}){
 const Input=multi?'textarea':'input'
 return <label className="field"><span>{label}</span><Input type={multi?undefined:type} rows={multi?3:undefined} value={object[field]||''} onChange={e=>change(field,e.target.value)} placeholder={placeholder}/></label>
}
function FileButton({label,pdf=false,certificate=false,onFile,disabled,multiple=false,primary=false}){
 return <label className={'button file-btn '+(primary?'primary':'secondary')+(disabled?' disabled':'')}><Upload size={16}/>{label}<input type="file" aria-label={label} multiple={multiple} accept={certificate?imageTypes+',application/pdf,.pdf':pdf?'application/pdf,.pdf':imageTypes} disabled={disabled} onChange={e=>{const list=Array.from(e.target.files||[]);e.target.value='';if(list.length)onFile(list)}}/></label>
}
function Order({name,index,count,onMove}){
 return <div className="order">{[-1,1].map(n=><button key={n} className="icon-btn" title={'Move '+name+(n<0?' up':' down')} aria-label={'Move '+name+(n<0?' up':' down')} disabled={index+n<0||index+n>=count} onClick={()=>onMove(n)}>{n<0?<ChevronUp size={16}/>:<ChevronDown size={16}/>}</button>)}</div>
}
function validURL(v){if(!v)return true;try{return ['http:','https:'].includes(new URL(v).protocol)}catch{return false}}
function checkImage(file){return new Promise((resolve,reject)=>{const url=URL.createObjectURL(file);const img=new window.Image();img.onload=()=>{URL.revokeObjectURL(url);resolve()};img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Choose a readable image file.'))};img.src=url})}
function CertificateEditor({items,active,navigate,setItems,upload}){
 const item=items.find(c=>c.id===active)
 const open=id=>navigate('certificates',id)
 function add(){
  const id=crypto.randomUUID()
  setItems([...items,{id,title:'',issuer:'',issued:'',file:'',link:''}])
  open(id)
 }
 function change(key,value){
  setItems(items.map(c=>c===item?{...c,[key]:value}:c))
 }
 function remove(){
  if((item.title||item.file||item.link)&&!confirm('Remove this certificate from your portfolio?'))return
  setItems(items.filter(c=>c!==item))
  open('')
 }
 if(!item)return <div className="credential-edit">
  <div className="studio-heading"><h3>Certificates</h3><button className="button primary" onClick={add}><Plus size={16}/>Add certificate</button></div>
  <p className="help">Upload a PDF or image, or paste a verification link. Saved certificates and files are public. Only share documents you want visitors to see.</p>
  <div className="manage-projects">{items.map((c,i)=><div key={c.id} className="manage-row">
   <button className="manage-open" onClick={()=>open(c.id)}><Award size={24}/><span>{c.title||'Untitled certificate'}</span><Pencil size={16}/></button>
   <Order name={c.title||'certificate'} index={i} count={items.length} onMove={offset=>setItems(move(items,i,offset))}/>
  </div>)}</div>
 </div>
 return <div className="credential-edit">
  <button className="text-btn" onClick={()=>open('')}><ChevronLeft size={16}/>All certificates</button>
  <div className="studio-heading"><h3>Certificate details</h3><button className="text-btn danger" onClick={remove}><Trash2 size={16}/>Remove certificate</button></div>
  <Field label="Certificate title" field="title" object={item} change={change} placeholder="Name of your certificate"/>
  <div className="field-grid">
   <Field label="Issued by (optional)" field="issuer" object={item} change={change} placeholder="Organization"/>
   <Field label="Issue month (optional)" field="issued" object={item} change={change} type="month"/>
  </div>
  <Field label="Verification link" field="link" object={item} change={(k,v)=>change(k,v.trim())} type="url" placeholder="https://…"/>
  <div className="link-list">
   <FileButton certificate label={item.file?'Replace file':'Upload certificate'} onFile={files=>upload(files,([j])=>change('file',j.url),files[0].type==='application/pdf'||/\.pdf$/i.test(files[0].name))}/>
   {item.file&&<button className="text-btn danger" onClick={()=>change('file','')}>Remove file</button>}
  </div>
  <p className="help">Add a file (image or PDF, up to 10 MB), a verification link, or both. Save changes to publish.</p>
  {(item.file||assetLink(item.link))&&<div className="credential-preview"><CertificateCard item={{...item,title:item.title||'Certificate preview'}}/></div>}
 </div>
}
export default function Editor({initialTab,data,onClose,onSave,Modal}){
 const options=typeof initialTab==='string'?{tab:initialTab}:initialTab
 const [draft,setDraft]=useState(()=>structuredClone(data)),[tab,setTab]=useState(options.tab)
 const [active,setActive]=useState(options.id||''),[section,setSection]=useState(options.domain||data.domains[0]||'')
 const [newSection,setNewSection]=useState(''),[rename,setRename]=useState(''),[renaming,setRenaming]=useState(false)
 const [busy,setBusy]=useState(''),[error,setError]=useState(''),[imageURL,setImageURL]=useState(''),[showNew,setShowNew]=useState(!!options.newSection)
 const scroll=useRef(),sectionField=useRef()
 const profile=(k,v)=>setDraft(d=>({...d,profile:{...d.profile,[k]:v}}))
 const resume=(k,v)=>setDraft(d=>({...d,resume:{...d.resume,[k]:v}}))
 const {profile:p,resume:r,domains,projects}=draft,project=projects.find(x=>x.id===active)
 const members=projects.filter(q=>q.domain===section)
 const update=(k,v)=>setDraft(d=>({...d,projects:d.projects.map(x=>x.id===active?{...x,[k]:v}:x)}))
 const dirty=JSON.stringify(draft)!==JSON.stringify(data)
 const close=()=>{if(!busy&&(!dirty||confirm('Discard your unsaved changes?')))onClose()}
 const navigate=(next,id='')=>{setError('');setTab(next);setActive(id);setImageURL('');setRenaming(false);setShowNew(false)}
 const pickSection=n=>{setSection(n);setRenaming(false);setError('');setShowNew(false)}
 function addProject(n){
  if(!n){setShowNew(true);return}
  const created=blankProject(n,projects.length)
  setDraft(d=>({...d,projects:[...d.projects,created]}));setSection(n);navigate('projects',created.id)
 }
 useEffect(()=>{if(options.newProject)addProject(options.domain||data.domains[0])},[])
 useEffect(()=>{scroll.current?.scrollTo({top:0});if(showNew)sectionField.current?.focus()},[tab,active,showNew])
 useEffect(()=>{if(!dirty)return;const guard=e=>{e.preventDefault();e.returnValue=''};window.addEventListener('beforeunload',guard);return()=>window.removeEventListener('beforeunload',guard)},[dirty])
 function submitSection(){
  const n=(renaming?rename:newSection).trim()
  if(!n)return setError('Enter a section name.')
  if(domains.some(x=>x.toLowerCase()===n.toLowerCase()&&(!renaming||x!==section)))return setError('That section already exists.')
  if(renaming)setDraft(d=>({...d,domains:d.domains.map(s=>s===section?n:s),projects:d.projects.map(q=>q.domain===section?{...q,domain:n}:q)}))
  else setDraft(d=>({...d,domains:[...d.domains,n]}))
  setNewSection('');pickSection(n)
 }
 function deleteSection(){
  if(members.length)return setError('Move the projects to another section before deleting this one.')
  if(!confirm('Delete the empty section “'+section+'”?'))return
  const next=domains.filter(s=>s!==section);setDraft(d=>({...d,domains:next}));pickSection(next[0]||'')
 }
 function orderProject(q,delta){
  const other=members[members.indexOf(q)+delta]
  const next=projects.slice(),i=projects.indexOf(q),j=projects.indexOf(other)
  ;[next[i],next[j]]=[next[j],next[i]]
  setDraft(d=>({...d,projects:next}))
 }
 function removeProject(){
  if(project.name&&!confirm('Remove “'+project.name+'” from your portfolio?'))return
  setDraft(d=>({...d,projects:d.projects.filter(x=>x.id!==active)}));navigate('projects')
 }
 async function upload(files,callback,pdf=false){
  setError('');setBusy('Uploading…')
  try{
   const result=[]
   for(const f of files){
    if(!f.size||f.size>10*1024*1024)throw Error('Choose a file between 1 byte and 10 MB.')
    if(pdf){if(!(await f.slice(0,1024).text()).includes('%PDF-'))throw Error('Select a valid PDF file.')}
    else{if(!imageTypes.split(',').includes(f.type))throw Error('Choose a PNG, JPG, GIF, WebP or AVIF image.');await checkImage(f)}
    result.push(await sendFile(pdf&&f.type!=='application/pdf'?new File([f],f.name,{type:'application/pdf'}):f))
   }
   callback(result)
  }catch(e){setError(e.message)}finally{setBusy('')}
 }
 async function save(){
  if(!p.name.trim()){navigate('profile');setError('Your name is required.');return}
  if(p.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)||!validURL(p.linkedin)||!validURL(p.github)||p.photo&&!assetLink(p.photo)){navigate('profile');setError('Check your email address, photo and profile links. Use full URLs starting with https://.');return}
  if(![p.paperUrl,p.witCertificate,p.icreateCertificate].every(validURL)){navigate('hero');setError('Enter full research and certificate links starting with https:// or leave them blank.');return}
  if(p.heroSource==='upload'&&!assetLink(p.heroImage)){navigate('hero');setError('Upload an image or choose the 3D artwork.');return}
  if(p.heroSource==='photo'&&!assetLink(p.photo)){navigate('profile');setError('Upload a profile photo or select 3D artwork under Home image.');return}
  for(const c of draft.certificates||[]){
   const message=certificateError(c)
   if(message){navigate('certificates',c.id);setError(message);return}
  }
  const invalid=projects.find(q=>!q.name.trim()||!domains.includes(q.domain)||q.thumbnail&&!assetLink(q.thumbnail)||!validURL(q.video)||q.links.some(l=>!l.url.trim()||!validURL(l.url)))
  if(invalid){setSection(invalid.domain);navigate('projects',invalid.id);setError('Enter a project name, choose a section, and complete or remove empty links. Use full URLs starting with https://.');return}
  if(dirty&&!confirm('Publish these changes, including any new uploads, to your public GitHub repository and portfolio?'))return
  setBusy('Saving…');setError('')
  try{await onSave(draft);onClose()}catch(e){setError(e.message)}finally{setBusy('')}
 }
 const tabs=[['profile',Contact,'Profile settings'],['hero',Image,'Home image'],['projects',Layers3,'Project sections'],['certificates',Award,'Certificates'],['resume',FileText,'Résumé'],['backup',Download,'Backup']]
 const imagePicker=(label,callback,multiple=false)=><FileButton disabled={!!busy} label={label} multiple={multiple} onFile={files=>upload(files,callback)}/>
 return <Modal onClose={close} label="Edit portfolio" wide>
  <div className="studio">
   <div className="studio-header"><h2>Edit portfolio</h2></div>
   <div className="studio-layout">
    <nav className="studio-nav" aria-label="Editing tools">{tabs.map(([key,Icon,name])=><button key={key} disabled={!!busy} className={tab===key?'active':''} aria-pressed={tab===key} onClick={()=>navigate(key)}><Icon size={18}/>{name}<ChevronRight size={16}/></button>)}</nav>
    <div className="studio-content" ref={scroll}>
    <fieldset disabled={!!busy}>
     {tab==='hero'&&<HeroSettings projects={projects} p={p} change={profile} picker={imagePicker}/>}
     {tab==='profile'&&<>
       <h3>Profile settings</h3>
       <div className="photo-edit"><div className="avatar big">{assetLink(p.photo)?<img src={assetLink(p.photo)} alt="Your profile"/>:p.name.split(' ').filter(Boolean).slice(0,2).map(x=>x[0]).join('')}</div><div>{imagePicker(p.photo?'Replace photo':'Upload profile photo',([j])=>profile('photo',j.url))}{p.photo&&<button className="text-btn" onClick={()=>profile('photo','')}>Remove</button>}<p className="help">Square image, up to 10 MB</p></div></div>
       <button className="text-btn" style={{marginBottom:20}} onClick={()=>navigate('hero')}><Image size={16}/>Edit the right-side home image</button><div className="field-grid">{fieldList.map(([k,label])=><Field key={k} label={label} object={p} field={k} change={profile} type={k==='email'?'email':k==='phone'?'tel':'text'}/>)}</div>
       <details className="extra"><summary>Use a photo URL</summary><Field label="Photo URL" object={p} field="photo" change={profile} placeholder="https://…"/></details>
       <Field label="Short introduction" object={p} field="headline" change={profile} multi/>
       <Field label="About me" object={p} field="bio" change={profile} multi/>
       <Field label="Featured achievement" object={p} field="achievement" change={profile}/>
       <Field label="Skills & tools (comma separated)" object={r} field="skills" change={resume} multi/>
       <Field label="Education" object={r} field="education" change={resume} multi/>
     </>}
     {tab==='projects'&&!project&&<>
       <div className="studio-heading"><h3>Project sections</h3><button className="button secondary" onClick={()=>{setRenaming(false);setShowNew(true);sectionField.current?.focus()}}><Plus size={17}/>New section</button></div>
       {(showNew||!domains.length||renaming)&&<form className="section-entry" onSubmit={e=>{e.preventDefault();submitSection()}}><label className="field"><span>{renaming?'Rename section':'New section name'}</span><input ref={sectionField} value={renaming?rename:newSection} onChange={e=>renaming?setRename(e.target.value):setNewSection(e.target.value)} placeholder="e.g. Computer Vision" maxLength={80}/></label><button className="button primary" type="submit">{renaming?'Rename':'Create section'}</button></form>}
       <div className="section-tabs">{domains.map(n=><button key={n} aria-pressed={n===section} onClick={()=>pickSection(n)}>{n}<span>{projects.filter(q=>q.domain===n).length}</span></button>)}</div>
       {section&&<>
        <div className="section-title"><h4>{section}</h4><Order name={section} index={domains.indexOf(section)} count={domains.length} onMove={n=>setDraft(d=>({...d,domains:move(domains,domains.indexOf(section),n)}))}/><button className="icon-btn" title="Rename section" aria-label="Rename section" onClick={()=>{setRename(section);setRenaming(true);setShowNew(false);setError('')}}><Pencil size={16}/></button><button className="icon-btn danger" title="Delete section" aria-label="Delete section" onClick={deleteSection}><Trash2 size={16}/></button></div>
        <div className="manage-projects">{members.map((q,i)=><div key={q.id} className="manage-row"><button className="manage-open" onClick={()=>navigate('projects',q.id)}><img src={artFor(q)} alt=""/><span>{q.name||'Untitled project'}</span><Pencil size={16}/></button><Order name={q.name} index={i} count={members.length} onMove={delta=>orderProject(q,delta)}/></div>)}</div>
        <button className="add-member" onClick={()=>addProject(section)}><Plus size={18}/>Add project to {section}</button>
       </>}
     </>}
     {tab==='projects'&&project&&<>
       <div className="studio-heading"><button className="text-btn" onClick={()=>navigate('projects')}><ChevronLeft size={17}/>Project sections</button><button className="text-btn danger" onClick={removeProject}><Trash2 size={16}/>Delete project</button></div>
       <h3>{data.projects.some(q=>q.id===active)?'Edit project':'Add project'}</h3>
       <div className="field-grid"><Field label="Project name" field="name" object={project} change={update} placeholder="Name your project"/><label className="field"><span>Section / domain</span><select value={project.domain} onChange={e=>{setSection(e.target.value);update('domain',e.target.value)}}>{domains.map(n=><option key={n}>{n}</option>)}</select></label></div>
       <div className="thumbnail-block"><img src={artFor(project)} alt="Project thumbnail preview"/><div><strong>Project thumbnail</strong><p className="help">Shown on the project card. A landscape image works best.</p><div className="link-list">{imagePicker(project.thumbnail?'Replace thumbnail':'Upload thumbnail',([j])=>update('thumbnail',j.url))}{project.thumbnail&&<button className="text-btn" onClick={()=>update('thumbnail','')}>Reset</button>}</div></div></div>
       <details className="extra"><summary>Use a thumbnail URL</summary><Field label="Thumbnail URL" field="thumbnail" object={project} change={update} placeholder="https://…"/></details>
       {[['tagline','Short tagline'],['description','Project description',true],['problem','Problem',true],['solution','Solution',true],['stack','Tech stack (comma separated)'],['achievement','Result or achievement']].map(([field,label,multi])=><Field key={field} {...{label,field,multi}} object={project} change={update}/>)}
       <div className="field-grid"><label className="field"><span>3D visualization</span><select value={project.visual} onChange={e=>update('visual',e.target.value)}><option value="network">Agent network</option><option value="forecast">Predictive model</option><option value="memory">Memory stack</option><option value="automation">Automation pipeline</option></select></label><Field label="Accent color" field="color" type="color" object={project} change={update}/></div>
       <h4>Image gallery</h4>
       <p className="help">Gallery uploads keep your current thumbnail. Choose “Use as thumbnail” to change it.</p>
       <div className="gallery-edit">{project.images.map((im,i)=><div key={i}><img src={assetLink(im)||undefined} alt={'Gallery image '+(i+1)}/><button className="icon-btn" aria-label={'Remove image '+(i+1)} onClick={()=>update('images',project.images.filter((_,n)=>n!==i))}><X size={16}/></button><button className="text-btn" onClick={()=>update('thumbnail',im)}>{project.thumbnail===im?'Thumbnail selected':'Use as thumbnail'}</button></div>)}</div>
       {imagePicker('Upload images',items=>update('images',[...project.images,...items.map(j=>j.url)]),true)}
       <div className="add-row"><input aria-label="Image URL" value={imageURL} onChange={e=>setImageURL(e.target.value)} placeholder="Image URL (https://…)"/><button className="button secondary" onClick={()=>{if(!assetLink(imageURL))return setError('Provide a valid image URL.');update('images',[...project.images,imageURL]);setImageURL('');setError('')}}>Add image</button></div>
       <Field label="Video link (YouTube, Vimeo, MP4 or other)" field="video" object={project} change={update}/>
       <div className="studio-heading"><h4>Project links</h4><button className="text-btn" onClick={()=>update('links',[...project.links,{label:'',url:''}])}><Plus size={17}/>Add link</button></div>
       {project.links.map((l,i)=><div className="link-editor" key={i}>{['label','url'].map(key=><input key={key} aria-label={key==='label'?'Link label':'Link URL'} placeholder={key==='label'?'GitHub / Demo / Blog':'https://…'} value={l[key]} onChange={e=>update('links',project.links.map((v,k)=>k===i?{...v,[key]:e.target.value}:v))}/>)}<button className="icon-btn" aria-label="Remove link" onClick={()=>update('links',project.links.filter((_,k)=>k!==i))}><Trash2 size={17}/></button></div>)}
     </>}
     {tab==='certificates'&&<CertificateEditor items={draft.certificates||[]} active={active} navigate={navigate} setItems={certificates=>setDraft(d=>({...d,certificates}))} upload={upload}/>}
     {tab==='resume'&&<>
       <h3>Résumé</h3><div className="link-list"><FileButton primary label={r.pdf?'Replace PDF':'Upload résumé PDF'} pdf disabled={!!busy} onFile={files=>upload(files,([j])=>setDraft(d=>({...d,resume:{...d.resume,pdf:j.url,pdfName:j.name}})),true)}/>
       {r.pdf&&<button className="text-btn danger" onClick={()=>{if(confirm('Remove this résumé from the portfolio?')){resume('pdf','');resume('pdfName','')}}}>Remove résumé</button>}</div>
       <p className="help">PDF up to 10 MB. Save changes to show this exact document on the Résumé page.</p>
       {r.pdf&&<Preview resume={r} small/>}
     </>}
     </fieldset>
     {tab==='backup'&&<Backup data={data} dirty={dirty} working={!!busy} onRestore={next=>{setDraft(next);setSection(next.domains[0]||'');setActive('')}}/>}
    </div>
   </div>
   {error&&<div className="alert" role="alert">{error}</div>}
   <footer className="studio-footer"><span>{busy||(dirty?'Unsaved changes':'Saved to GitHub')}</span><button className="button secondary" disabled={!!busy} onClick={close}>Cancel</button><button className="button primary" onClick={save} disabled={!!busy}><Save size={17}/>{busy||'Save changes'}</button></footer>
  </div>
 </Modal>
}
