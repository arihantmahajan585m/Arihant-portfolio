import React,{useEffect,useMemo,useRef} from 'react'
import {Canvas,useFrame} from '@react-three/fiber'
import * as T from 'three'
import {sculpture} from './sculpture.js'
const vertexShader=`
attribute vec3 tint;
varying vec3 vTint;
varying vec3 vNormal;
void main(){
  vTint=tint;
  vNormal=normalMatrix*normal;
  gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.);
}`
const fragmentShader=`
varying vec3 vNormal;
varying vec3 vTint;
void main(){
  vec3 N=normalize(vNormal);
  float flash=pow(max(dot(N,normalize(vec3(-.41,.56,.69))),0.),28.);
  float edge=pow(1.-abs(N.z),4.);
  vec3 paint=mix(vTint,vec3(1.),flash*.25+edge*.34);
  gl_FragColor=vec4(paint,1.);
}`
function Glass({onReady}){
 const geo=useMemo(()=>sculpture(),[]),ref=useRef(),pt=useRef([0,0]),rot=useRef(0),drag=useRef(null),time=useRef(0),sent=useRef(false)
 useEffect(()=>{
   const track=e=>{pt.current=[2*e.clientX/window.innerWidth-1,2*e.clientY/window.innerHeight-1]}
   window.addEventListener('pointermove',track)
   return()=>window.removeEventListener('pointermove',track)
 },[])
 useFrame(({camera,size},dt)=>{
   time.current+=Math.min(.05,dt);const t=time.current
   const [x,y]=pt.current,pan=Math.min(1,window.scrollY/700)
   const mesh=ref.current
   const ease=(a,b)=>T.MathUtils.damp(a,b,4.35,Math.min(.04,dt))
   mesh.rotation.y=ease(mesh.rotation.y,x*.15+Math.sin(t*.48)*.08+rot.current+pan*.46)
   mesh.rotation.x=ease(mesh.rotation.x,y*.1+Math.cos(t*.34)*.07-pan*.3)
   mesh.rotation.z=ease(mesh.rotation.z,Math.sin(t*.53)*.044+pan*.19)
   mesh.position.y=Math.sin(t*1.15)*.078
   camera.zoom=size.width/8.8*(1+.09*pan)
   camera.updateProjectionMatrix()
   if(!sent.current){sent.current=true;requestAnimationFrame(()=>onReady(true))}
 })
 return <mesh ref={ref} geometry={geo} onPointerDown={e=>{drag.current=e.clientX;e.target.setPointerCapture(e.pointerId)}} onPointerMove={e=>{if(drag.current!==null){rot.current+=(e.clientX-drag.current)*.009;drag.current=e.clientX}}} onPointerUp={e=>{drag.current=null;e.target.releasePointerCapture(e.pointerId)}} onPointerCancel={()=>drag.current=null}><shaderMaterial side={T.DoubleSide} vertexShader={vertexShader} fragmentShader={fragmentShader}/></mesh>
}
class Guard extends React.Component{
 state={error:false}
 static getDerivedStateFromError(){return {error:true}}
 componentDidCatch(){this.props.onReady(false)}
 render(){return this.state.error?null:this.props.children}
}
export default function Sculpture({moving,onReady}){
 const canRender=useMemo(()=>{try{const context=document.createElement('canvas').getContext('webgl2');if(!context)return false;context.getExtension('WEBGL_lose_context')?.loseContext();return true}catch{return false}},[])
 return canRender?<Guard onReady={onReady}><Canvas orthographic camera={{position:[0,0,12],zoom:60,near:.1,far:60}} dpr={[1,1.6]} gl={{alpha:true,antialias:true,powerPreference:'low-power'}} frameloop={moving?'always':'demand'} onCreated={({gl})=>{gl.domElement.addEventListener('webglcontextlost',()=>onReady(false))}}><Glass onReady={onReady}/></Canvas></Guard>:null
}
