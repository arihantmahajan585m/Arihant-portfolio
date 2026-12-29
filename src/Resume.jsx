import React,{lazy,Suspense} from 'react'
import {FileText,Download,Upload,ExternalLink} from 'lucide-react'
import {assetLink} from './data.js'
const Document=lazy(()=>import('./Document.jsx'))
export function Preview({resume,small}){return <Suspense fallback={<p className="help">Loading résumé viewer…</p>}><Document key={resume.pdf} resume={resume} small={small}/></Suspense>}
export default function ResumePage({data,edit,loading}){
 const r=data.resume,url=assetLink(r.pdf)
 return <main className="resume-page" id="resume"><div className="wrap resume-wrap">
 <div className="resume-head"><div><h1>Résumé</h1><p>{data.profile.name}</p></div>
 <div className="link-list">{edit&&<button className="button secondary" onClick={edit}><Upload size={17}/>{url?'Replace PDF':'Upload résumé'}</button>}
 {url&&<><a className="button secondary" href={url} target="_blank" rel="noreferrer"><ExternalLink size={16}/>Open PDF</a><a className="button primary" href={url} download={r.pdfName||'Resume.pdf'}><Download size={17}/>Download PDF</a></>}</div></div>
 {loading?<p>Loading résumé…</p>:url?<Preview resume={r}/>:<section className="resume-empty"><FileText size={42}/><h2>{edit?'Upload your résumé':'Résumé unavailable'}</h2><p>{edit?'Choose a PDF to display here exactly as you saved it.':'There is no résumé to view yet.'}</p>{edit&&<button className="button primary" onClick={edit}><Upload size={17}/>Choose PDF</button>}</section>}
 </div></main>
}
