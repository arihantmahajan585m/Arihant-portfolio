import * as T from 'three'
const {PI,cos,sin,pow,abs,exp,max,min}=Math, TAU=PI*2
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const clip=x=>min(1,max(0,x))
const glow=(x,w)=>exp(-((x/w)**2))
const white=[255,255,255]
function center(t) {
 const p=new T.Vector3(.92*sin(t)+2.04*sin(2*t),.92*cos(t)-2.04*cos(2*t),-1.13*sin(3*t))
 p.applyAxisAngle(new T.Vector3(1,0,0),.21)
 p.applyAxisAngle(new T.Vector3(0,1,0),.27)
 p.applyAxisAngle(new T.Vector3(0,0,1),.18)
 p.x*=1.09
 return p
}
export function sculpture(steps=520,around=156){
 const g=new T.BufferGeometry(),vv=[],cc=[],tri=[]
 for(let i=0;i<steps;i++){
   const t=i*TAU/steps, P=center(t),Tg=center(t+.0001).sub(center(t-.0001)).normalize(),U=new T.Vector3(-Tg.y,Tg.x,0).normalize(),V=Tg.clone().cross(U)
   const angle=t*1.5+.8
   const X=U.clone().multiplyScalar(cos(angle)).addScaledVector(V,sin(angle)),Y=V.clone().multiplyScalar(cos(angle)).addScaledVector(U,-sin(angle))
   for(let j=0;j<around;j++){
     const a=j*TAU/around,r=.82+.057*sin(t*3+.8)
     const contour=v=>Math.sign(v)*pow(abs(v),.79)
     let pt=P.clone().addScaledVector(X,r*1.08*contour(cos(a))).addScaledVector(Y,r*.79*contour(sin(a)))
     vv.push(...pt.toArray())
     const ix=i*around, nx=((i+1)%steps)*around,shift=i===steps-1?around/2:0
     const a0=ix+j,a1=ix+(j+1)%around,b0=nx+(j+shift)%around,b1=nx+(j+shift+1)%around
     tri.push(a0,a1,b0,a1,b1,b0)
   }
 }
 g.setIndex(tri);g.setAttribute('position',new T.Float32BufferAttribute(vv,3));g.computeVertexNormals();g.center()
 const pos=g.attributes.position.array,norm=g.attributes.normal.array
 for(let k=0;k<pos.length;k+=3){
   const x=pos[k],y=pos[k+1],z=pos[k+2],nx=norm[k],ny=norm[k+1],nz=abs(norm[k+2])
   const t=Math.floor(k/3/around)*TAU/steps,a=(k/3%around)*TAU/around
   const light=clip(.47+.33*ny-.17*nx+.15*z+.07*y+.06*cos(2*a+.4))
   let hue=clip(.49+.12*x-.085*y+.22*sin(t*2-.4)+.24*sin(a*2+.7))
   let col=mix([4,91,251],[43,32,221],hue)
   col=mix(col,[53,209,255],clip((.5-hue)*1.75)*.9)
   col=mix(col,[182,135,255],clip((hue-.57)*2.2)*.97)
   col=mix([5,28,164],col,clip(.13+1.28*light))
   col=mix(col,[189,235,255],clip((light-.52)*1.6))
   const f=pow(1-nz,2.1)
   col=mix(col,[158,224,255],f*.9)
   const rr=ny*.87-nx*.49,ss=nx*.86+ny*.52
   const whiteLine=glow(rr-.66,.046)*.36+glow(rr-.68,.17)*.36+glow(ss-.81,.058)*.65+glow(rr+.79,.047)*.60+glow(ss+.76,.105)*.37
   col=mix(col,white,clip(whiteLine+glow(nz-.2,.044)*.48+glow(nz-.07,.017)*.48))
   col=mix(col,[6,56,220],.4*glow(rr+.57,.092))
   col=mix(col,[235,250,255],.25*glow(Math.sin(a*2+.18),.029))
   cc.push(...col.map(c=>c/255))
 }
 g.setAttribute('tint',new T.Float32BufferAttribute(cc,3));return g
}
