import React,{useEffect,useRef,useState} from 'react'
import {FileText,ExternalLink,Download,Plus,Minus,ChevronLeft,ChevronRight} from 'lucide-react'
import {assetLink} from './data.js'
import * as pdfjs from 'pdfjs-dist'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
pdfjs.GlobalWorkerOptions.workerSrc=pdfWorker
export default function Document({resume,small=false}){
 const url=assetLink(resume.pdf),canvas=useRef(null),box=useRef(null)
 const [pdf,setPdf]=useState(null),[num,setNum]=useState(1),[zoom,setZoom]=useState(1),[width,setWidth]=useState(0),[error,setError]=useState(''),[ready,setReady]=useState(false)
 const title=resume.pdfName||'Resume.pdf'
 useEffect(()=>{
  let active=true
  setPdf(null);setNum(1);setReady(false);setError('')
  const task=pdfjs.getDocument({url,isEvalSupported:false,disableRange:true,disableStream:true})
  task.promise.then(doc=>{if(active)setPdf(doc)}).catch(()=>{if(active)setError('The preview is unavailable. Open the original PDF to view it.')})
  return()=>{active=false;task.destroy().catch(()=>{})}
 },[url])
 useEffect(()=>{
  const ro=new ResizeObserver(entries=>setWidth(Math.floor(entries[0].contentRect.width)))
  ro.observe(box.current)
  return()=>ro.disconnect()
 },[])
 useEffect(()=>{
  if(!pdf||!width)return
  let active=true,job
  async function paint(){
   const page=await pdf.getPage(num)
   if(!active)return
   const original=page.getViewport({scale:1}),target=Math.floor(width*zoom)
   const ratio=Math.min(2.25,Math.max(1.4,window.devicePixelRatio||1),3200/target,3800/(target*original.height/original.width))
   const viewport=page.getViewport({scale:target*ratio/original.width})
   const output=document.createElement('canvas')
   output.width=Math.ceil(viewport.width);output.height=Math.ceil(viewport.height)
   job=page.render({canvasContext:output.getContext('2d'),viewport})
   await job.promise
   if(!active||!canvas.current)return
   const element=canvas.current
   element.width=output.width;element.height=output.height;element.style.width=target+'px'
   element.getContext('2d').drawImage(output,0,0);setReady(true)
  }
  paint().catch(e=>{if(active&&e.name!=='RenderingCancelledException')setError('Preview failed. Open the original PDF to view it.')})
  return()=>{active=false;job?.cancel()}
 },[pdf,num,zoom,width])
 return <div className={'pdf-view '+(small?'compact':'')}>
  <div className="pdf-bar">
    <span title={title}><FileText size={19}/><strong>{title}</strong></span>
    <div>
    {pdf?.numPages>1&&<><button className="icon-btn" title="Previous page" disabled={num===1} onClick={()=>{setReady(false);setNum(num-1)}}><ChevronLeft size={16}/></button><span>{num} / {pdf.numPages}</span><button className="icon-btn" title="Next page" disabled={num>=pdf.numPages} onClick={()=>{setReady(false);setNum(num+1)}}><ChevronRight size={16}/></button></>}
    <button className="icon-btn" title="Zoom out" disabled={zoom<=1} onClick={()=>setZoom(zoom-.25)}><Minus size={16}/></button><button className="zoom-reset" title="Fit width" onClick={()=>setZoom(1)}>{Math.round(zoom*100)}%</button><button className="icon-btn" title="Zoom in" disabled={zoom>=2.5} onClick={()=>setZoom(zoom+.25)}><Plus size={16}/></button>
    <a className="icon-btn" href={url} aria-label="Open original PDF" title="Open original PDF" target="_blank" rel="noreferrer"><ExternalLink size={16}/></a>
    <a className="icon-btn" href={url} download={title} aria-label="Download PDF" title="Download PDF"><Download size={17}/></a>
    </div>
  </div>
  <div className="paper-shell"><div className="paper-window" ref={box}>
   {error?<p role="alert">{error}</p>:!ready&&<p role="status">Opening your PDF…</p>}
   <canvas ref={canvas} role="img" aria-label={title+', page '+num} hidden={!ready||!!error}/>
  </div></div>
 </div>
}
