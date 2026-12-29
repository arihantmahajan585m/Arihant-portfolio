import React,{useMemo,useRef, useState, useEffect} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import * as THREE from 'three';
function Lines({points,color,opacity=.37}){const geo=useMemo(()=>new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p))),[points]);return <lineSegments geometry={geo}><lineBasicMaterial color={color} transparent opacity={opacity}/></lineSegments>}
function Orb({color='#9cfddb',model='network',compact=false}){
 const g=useRef(),core=useRef(),rings=useRef(),[hover,setHover]=useState(false);
 const nodes=useMemo(()=>Array.from({length:34},(_,i)=>{const a=i*2.39996;const y=1-2*i/33;const r=Math.sqrt(1-y*y);return [Math.cos(a)*r*2.0,y*2.0,Math.sin(a)*r*2.0]}),[]);
 const pairs=useMemo(()=>nodes.flatMap((a,i)=>nodes.slice(i+1).filter(b=>new THREE.Vector3(...a).distanceTo(new THREE.Vector3(...b))<1.14).flatMap(b=>[a,b])),[nodes]);
 const bars=[.47,.76,.63,1.13,1.49,1.31,1.83];
 useFrame((state,delta)=>{const t=state.clock.elapsedTime;const mouse=state.pointer;const scroll=compact?0:Math.min(window.scrollY/window.innerHeight,2);g.current.rotation.y+=delta*.13;g.current.rotation.x=THREE.MathUtils.lerp(g.current.rotation.x,mouse.y*.25+Math.sin(t*.35)*.13,.035);g.current.position.y=Math.sin(t*.7)*.10;g.current.scale.lerp(new THREE.Vector3().setScalar(hover?1.09:1),.065);if(core.current){core.current.rotation.y=-t*.19;core.current.rotation.x=t*.12}if(rings.current)rings.current.rotation.z=t*.08;state.camera.position.lerp(new THREE.Vector3(mouse.x*.7,mouse.y*.4+scroll*.35,7.7-scroll*.5),.035);state.camera.lookAt(0,0,0);});
 return <group ref={g} onPointerOver={()=>setHover(true)} onPointerOut={()=>setHover(false)}>
 <group ref={rings}>
 {[2.28,2.58,2.91].map((r,i)=><mesh key={r} rotation={[Math.PI*(.2+i*.23),Math.PI*(.18+i*.26),i*.6]}><torusGeometry args={[r,.011,8,160]}/><meshBasicMaterial color={color} transparent opacity={i===0?.65:.19}/></mesh>)}
 </group>
 {model==='forecast'?<><group position={[-1.25,-.95,0]}>{bars.map((h,i)=><mesh key={i} position={[i*.41,h/2,0]}><boxGeometry args={[.26,h,.35]}/><meshStandardMaterial color={color} transparent opacity={.81} metalness={.5} roughness={.25}/></mesh>)}</group><Lines points={bars.flatMap((h,i)=>i<bars.length-1?[[i*.41-1.25,h-.78,.32],[(i+1)*.41-1.25,bars[i+1]-.78,.32]]:[])} color="#0b53c8" opacity={.95}/></>:model==='automation'?<>{[-1.2,0,1.2].map((x,i)=><mesh key={x} position={[x,Math.sin(i*1.4)*.5,0]} rotation={[.2,.3,.1]}><boxGeometry args={[.7,.7,.7]}/><meshStandardMaterial color={color} metalness={.6} roughness={.2}/></mesh>)}<Lines points={[[-1.2,0,0],[0,.5,0],[0,.5,0],[1.2,.17,0]]} color={color} opacity={1}/></>:model==='memory'?<group ref={core}>{[0,1,2,3].map(i=><mesh key={i} position={[0,(i-1.5)*.53,0]} rotation={[.1,i*.3,.1]}><cylinderGeometry args={[.98,.98,.19,64]}/><meshStandardMaterial color={color} metalness={.65} roughness={.28} transparent opacity={.7}/></mesh>)}</group>:<><Lines points={pairs} color={color}/>{nodes.map((p,i)=><mesh key={i} position={p}><sphereGeometry args={[i%5===0?.068:.027,12,12]}/><meshBasicMaterial color={color}/></mesh>)}<group ref={core}><mesh><icosahedronGeometry args={[1.1,2]}/><meshStandardMaterial color="#203b82" emissive={color} emissiveIntensity={.19} metalness={.85} roughness={.19}/></mesh><mesh scale={1.035}><icosahedronGeometry args={[1.1,2]}/><meshBasicMaterial color={color} wireframe transparent opacity={.46}/></mesh><mesh><icosahedronGeometry args={[.54,0]}/><meshBasicMaterial color={color} wireframe/></mesh></group></>}
 <mesh position={[2.25,.35,0]}><octahedronGeometry args={[.15,0]}/><meshStandardMaterial emissive={color} emissiveIntensity={.6} color={color}/></mesh>
 <mesh position={[-1.75,-1.6,.8]}><sphereGeometry args={[.10,16,16]}/><meshBasicMaterial color={color}/></mesh>
 </group>
}
export function Fallback({model='network'}){return <img className="detail-poster" alt="" src={import.meta.env.BASE_URL+'art/'+model+'.webp'}/>}
class Boundary extends React.Component{constructor(p){super(p);this.state={error:false}}static getDerivedStateFromError(){return {error:true}}render(){return this.state.error?<Fallback color={this.props.color} model={this.props.model}/>:this.props.children}}
export default function Scene({color='#9cfddb',model='network',compact=false,enabled=true}){
 const [capable,setCapable]=useState(false);
 useEffect(()=>{const m=matchMedia('(prefers-reduced-motion: reduce), (max-width: 700px)');const update=()=>{let ok=false;try{const c=document.createElement('canvas');ok=!!c.getContext('webgl2');c.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}setCapable(!m.matches&&ok)};update();m.addEventListener('change',update);return()=>m.removeEventListener('change',update)},[]);
 if(!enabled||!capable)return <Fallback color={color} model={model}/>;
 return <Boundary color={color} model={model}><Canvas dpr={[1,1.5]} camera={{position:[0,0,7.7],fov:44}} gl={{antialias:true,alpha:true,powerPreference:'low-power'}}><ambientLight intensity={1.25}/><directionalLight position={[4,6,5]} color={color} intensity={3}/><pointLight position={[-4,0,1]} color="#7474ff" intensity={12}/><Orb color={color} model={model} compact={compact}/></Canvas></Boundary>
}
