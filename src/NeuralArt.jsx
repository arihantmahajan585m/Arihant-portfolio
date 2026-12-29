import React,{useEffect,useRef,useState} from 'react'
import {Pause,Play} from 'lucide-react'
export const neuralImage=import.meta.env.BASE_URL+'art/neural-core.webp'
export default function NeuralArt({paused,setPaused}){
 const root=useRef(null)
 const [limited,setLimited]=useState(true)
 const [visible,setVisible]=useState(true)
 useEffect(()=>{
   const mq=matchMedia('(max-width: 720px), (prefers-reduced-motion: reduce), (pointer: coarse)')
   const change=()=>setLimited(mq.matches)
   change();mq.addEventListener('change',change)
   let observer
   if('IntersectionObserver' in window){observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting));if(root.current)observer.observe(root.current)}
   return()=>{mq.removeEventListener('change',change);observer?.disconnect()}
 },[])
 const moving=!limited&&!paused&&visible
 const reset=()=>{root.current?.style.setProperty('--neural-x','0px');root.current?.style.setProperty('--neural-y','0px');root.current?.style.setProperty('--neural-rx','0deg');root.current?.style.setProperty('--neural-ry','0deg')}
 function follow(e){
   if(!moving||e.pointerType!=='mouse')return
   const box=e.currentTarget.getBoundingClientRect(),x=(e.clientX-box.left)/box.width-.5,y=(e.clientY-box.top)/box.height-.5
   root.current?.style.setProperty('--neural-x',x*15+'px')
   root.current?.style.setProperty('--neural-y',y*12+'px')
   root.current?.style.setProperty('--neural-rx',-y*7+'deg')
   root.current?.style.setProperty('--neural-ry',x*7+'deg')
 }
 useEffect(()=>{if(!moving)reset()},[moving])
 return <div ref={root} className={'neural-art '+(moving?'neural-moving':'neural-still')} onPointerMove={follow} onPointerLeave={reset}>
   <div className="neural-tilt"><img className="neural-image" src={neuralImage} width="1152" height="1152" alt="Floating crystalline AI processor surrounded by luminous blue glass neural connections" fetchPriority="high" decoding="async"/></div>
   {!limited&&<button type="button" className="pause neural-pause" onClick={()=>setPaused(!paused)} aria-label={paused?'Play animation':'Pause animation'} title={paused?'Play animation':'Pause animation'}>{paused?<Play size={15} fill="currentColor"/>:<Pause size={15} fill="currentColor"/>}</button>}
 </div>
}
