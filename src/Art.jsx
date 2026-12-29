import React,{useState,useEffect,lazy,Suspense} from 'react'
import {Pause,Play} from 'lucide-react'
const Sculpture=lazy(()=>import('./Sculpture.jsx'))
export default function Art({paused,setPaused}){
  const [ready,setReady]=useState(false)
  const [active,setActive]=useState(false)
  const [view,setView]=useState(true)
  const [limited,setLimited]=useState(false)
  const ref=React.useRef(null)
  useEffect(()=>{
   const mq=matchMedia('(max-width: 720px), (prefers-reduced-motion: reduce)')
   const change=()=>{setActive(!mq.matches);setLimited(mq.matches)}
   change();mq.addEventListener('change',change)
   const watch=new IntersectionObserver(([entry])=>setView(entry.isIntersecting))
   watch.observe(ref.current)
   return ()=>{mq.removeEventListener('change',change);watch.disconnect()}
  },[])
  const moving=active&&!paused&&view
  return <div ref={ref} className={'hero-art '+(moving?'moving':'still')}>
   <div className="pool"/>
   <div className="object" aria-hidden="true">
    <img className={'poster '+(ready&&active?'conceal':'')} src={import.meta.env.BASE_URL+'art/sculpture.webp'} alt="" fetchPriority="high"/>
    {active&&<Suspense fallback={null}><Sculpture moving={moving} onReady={setReady}/></Suspense>}
   </div>
   <div className="bead pearl-one"/><div className="bead pearl-two"/><div className="bead pearl-three"/>
   {!limited&&<button type="button" className="pause" onClick={()=>setPaused(!paused)} aria-label={paused?'Play animation':'Pause animation'} title={paused?'Play animation':'Pause animation'}>{paused?<Play size={15} fill="currentColor"/>:<Pause size={15} fill="currentColor"/>}</button>}
  </div>
}
