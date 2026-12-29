import {T,scene,vec,cos,sin,tau,clamp,mix,lit} from './core.js'
import {ease,random,rgb,shade,dye,material,display,oval,group,geom,sculpt,sweep,paintShape,merge} from './silhouette.js'
import {flockWater} from './reflections.js'
import {lightMode} from './photography.js'

import {bonesFor,setBone,skin} from './animal-bones.js'
const plumage=material(0xffffff,.88,{vertexColors:true,side:T.DoubleSide})
const sheen=material(0x17100e,.17),eyeRim=material(0xbc723f,.72)
const crest=material(0xf18e34,.49),billEdge=material(0xa54922,.63)
const pupilFlash=new T.MeshBasicMaterial({color:0xf9f3da})
const white=rgb(0xf4efe5),gray=rgb(0xb8b4ad)
const stand=[[19,17,0],[20.31,23.4,0],[19.82,30.7,0],[18.2,38.35,0],[18.8,46,0],[21.1,51.72,0],[25.76,55.4,0]]
const dip=[[19,17,0],[25.18,21.23,0],[31.98,22.93,0],[38.24,20.87,0],[42.49,16.41,0],[45.14,11.19,0],[49.05,7.56,0]]
const spine=new T.CatmullRomCurve3(stand.map(a=>vec(...a)))
const rest=spine.getPoints(22),up=vec(0,1,0)
const frame=rest.map((_,i)=>new T.Quaternion().setFromUnitVectors(spine.getTangent(i/(rest.length-1)),up))
let torso,primaries,beak
// At the base blend into the sternum. The last few vertebrae carry the skull
// as a rigid body, including the bill, eyelids and highlight.
function bindNeck(x,y,z){
 if(y<16||x<6)return [0,0,0]
 const root=ease(16,28,y)*ease(6,16,x)*ease(13,6,Math.abs(z))
 let a=0
 while(a<rest.length-2&&y>rest[a+1].y)a++
 const d=clamp((y-rest[a].y)/(rest[a+1].y-rest[a].y),0,1)
 const head=ease(49.23,53.51,y+(x-21)*.66)
 return head>0?[a,a+1,d,rest.length-1,head]:[a,a+1,d,0,1-root]
}
function gooseBody(){
 if(torso)return torso
 const g=sculpt([-42,-13,-19],[35,63,19],lightMode?1.03:.643,egg=>{
  egg(.6,6.32,0,27.95,15.46,14.12,3,.004)
  egg(16.8,7.47,0,12.64,14.7,11.73,4.2,.086)
  egg(-18.74,8.3,0,15.42,9.43,10.62,3.7,-.197)
  egg(-26.23,13.8,0,11.98,4.53,8.42,2.45,-.31)
  egg(20.12,17.09,0,7.46,9.28,7.76,2.26,-.304)
  for(let k of [-1,1])egg(-5.54,13.2,8.5*k,20.7,8.04,6.1,2.79,-.05)
  egg(20,22.77,0,5.56,10.92,5.84,2.72,.019)
  egg(19,30.8,0,4.02,11.73,4.21,2.23,.164)
  egg(18.33,38.73,0,3.42,11.21,3.56,1.87,.073)
  egg(18.96,45.54,0,3.29,9.78,3.49,2,-.23)
  egg(21.11,51.18,0,3.49,7.41,3.78,1.75,-.57)
  const [x,y]=stand[6]
  egg(x-.73,y+.1,0,6.15,5.44,4.89,1.6)
  egg(x+.31,y-1.43,0,5.55,3.95,4.38,1.31)
  egg(x-3.4,y-2.15,0,4.05,4.42,3.98,1.15)
  egg(x+3,y+.17,0,3.14,2.85,3.45,1.17)
 })
 const rand=random(8814)
 return torso=paintShape(g,(x,y,z)=>{
  const breast=ease(-1,12,y)
  const face=ease(40,56,y)
  const rim=ease(2.4,.8,Math.hypot(x-26.83,y-56.5))*ease(2,3.4,Math.abs(z))
  const chin=ease(49,52,y)*ease(54,52,y)*ease(20,23,x)
  const shadeLevel=(.66+.34*breast)*(.963+.067*rand()-.018*cos(y*3.31+x*.34))*(1-.1*chin-.21*rim)
  return dye(shade(gray,white,.19+.78*breast-.13*face),shadeLevel)
 })
}
// Sample a smooth lateral envelope from the actual flank. This keeps the feather
// tips just above the body, even on the narrowing, upward-pointing tail.
function outerWing(){
 const v=gooseBody().attributes.position
 const w=92,h=42
 let heights=new Float32Array(w*h),weights=new Float32Array(w*h)
 for(let i=0;i<v.count;i++){
  let x=v.getX(i)+49,y=v.getY(i)+9,z=Math.abs(v.getZ(i))
  if(y>h-3)continue
  for(let a=Math.floor(x)-1;a<=x+2;a++)for(let b=Math.floor(y)-1;b<=y+2;b++){
   const f=Math.max(0,2.56-(x-a)**2-(y-b)**2)**2
   const n=b*w+a
   weights[n]+=f;heights[n]+=f*z
  }
 }
 for(let n=0;n<heights.length;n++)heights[n]/=weights[n]||1
 function surface(x,y){
  x+=49;y+=9
  const i=Math.floor(x),j=Math.floor(y),n=j*w+i
  return mix(mix(heights[n],heights[n+1],x-i),mix(heights[n+w],heights[n+w+1],x-i),y-j)
 }
 return surface
}
function wingCover(){
 if(primaries)return primaries
 const rand=random(1723),feathers=[],surface=outerWing()
 for(let k of [-1,1]){
  for(let row=0;row<5;row++){
   const cols=lightMode?9:13
   for(let j=0;j<cols;j++){
    const u=j/(cols-1)
    const cx=10.14-28.4*u+row*.46+(rand()-.5)*1.51
    const cy=5.62+row*2.55+u*(6.54-row*.68)+rand()*.81
    const len=(.88+.19*rand())*(5.43+3.01*u+.68*row)
    const width=1.43+rand()*.42+u*.25
    const p=[],c=[],ind=[],sides=lightMode?4:8
    for(let i=0;i<=10;i++){
     const s=i/10,breadth=width*sin(Math.PI*s)**.63*(.75+s*.67)
     for(let a=0;a<=sides;a++){
      const v=2*a/sides-1
      const x=cx-len*s+v*.48
      const y=cy+(2.1*u+.61-.27*row)*s+v*breadth
      const ridge=1-Math.abs(v)
      const z=surface(x,y)-.38+.37*sin(Math.PI*s)*(.64+.36*ridge)+s*.76+row*.031+.091*ridge
      p.push(x,y,z*k)
      const fringe=.81+.14*ridge**.67+.122*s
      const tone=.85+.15*ease(5,20,y)
      c.push(...dye(shade(gray,white,.85+.132*rand()),tone*fringe))
      if(a&&i){let b=i*(sides+1)+a;ind.push(b-sides-2,b-1,b,b,b-sides-1,b-sides-2)}
     }
    }
    feathers.push(geom(p,ind,c))
   }
  }
  for(let j=0;j<6;j++){
   const y=13.75+j*.51
   feathers.push(sweep([[-16,y,k*(9.7-.31*j)],[-25,14.8+j*.38,k*(8.4-.5*j)],[-36-j*.89,18.2+.56*j,k*(6.9-.96*j)]],
    t=>[2.74*sin(Math.PI*t)**.56+.014,.89*sin(Math.PI*t)**.54+.02],10,8,(t,a)=>dye(white,.79+.16*t+.074*cos(a))))
  }
 }
 return primaries=merge(feathers)
}
function gooseBill(){
 if(beak)return beak
 const rings=[[2.1,-.94,3.26,2.67],[3.7,-1.06,3.03,2.66],[5.26,-1.38,2.32,2.29],[7.45,-1.86,1.64,2.18],[9.51,-2.26,1.14,2.13],[11.58,-2.53,.89,1.91],[12.47,-2.61,.63,1.19],[12.92,-2.64,.23,.45],[13,-2.64,.04,.08]]
 const p=[],c=[],i=[],n=22
 for(let a=0;a<rings.length;a++){
  let [x,y,h,w]=rings[a]
  for(let j=0;j<n;j++){
   let s=tau*j/n
   p.push(x,y+sin(s)*h,cos(s)*w)
   const spot=ease(10.9,12.8,x)*ease(-.68,.8,sin(s))
   c.push(...shade(shade(rgb(0xbb4b16),rgb(0xff9e41),.46+.46*sin(s)),rgb(0xf1b27c),spot))
   let b=n*a+j,m=a*n+(j+1)%n
   if(a)i.push(b-n,b,m,b-n,m,m-n)
  }
 }
 return beak=geom(p,i,c)
}
function face(groupRoot,size){
 const head=group(groupRoot)
 display(head,gooseBill(),plumage)
 oval(head,crest,4.44,1.32,0,1.88*size,2.13*size,2.14*size)
 for(let k of [-1,1]){
  oval(head,eyeRim,1.07,1.02,4.43*k,.995,.879,.42)
  oval(head,sheen,1.15,1.026,4.62*k,.736,.69,.42)
  oval(head,pupilFlash,1.34,1.33,5.01*k,.141,.098,.059,7)
  const nostril=oval(head,billEdge,7.29,-1.11,k*1.995,.81,.204,.176,12)
  nostril.rotation.z=-.29
  display(head,sweep([[4.37,-2.35,k*2.48],[7.12,-2.59,k*2.08],[10.69,-2.93,k*2.03],[12.48,-2.88,k*1.13]],t=>.102-.06*t,12,5),billEdge)
 }
 return head
}
function goose(seed,scale){
 const model=group(scene),sway=group(model),chain=bonesFor(sway,rest.length)
 model.scale.setScalar(.01*scale)
 skin(sway,gooseBody().clone(),plumage,chain,bindNeck,new T.Sphere(vec(1,23,0),65))
 display(sway,wingCover(),plumage)
 const head=face(sway,.72+.15*seed)
 const path=new T.CatmullRomCurve3(stand.map(a=>vec(...a)))
 const v=vec(),d=vec(),rot=new T.Quaternion(),axis=vec(0,0,1)
 const bill=vec()
 function update(t){
  t+=seed*4.49
  const cycle=t%14
  const low=ease(6.8,8.86,cycle)*ease(12.3,10.72,cycle)
  const yaw=(.34*sin(t*.96)+.21*sin(t*.36+1.41*seed))*(1-low*.53)
  const nod=sin(t*1.63+seed),lean=sin(t*.86+1.7*seed)
  for(let i=0;i<stand.length;i++){
   const a=stand[i],b=dip[i],p=path.points[i],s=i/(stand.length-1)
   const reach=sin(Math.PI*low)
   p.set(mix(a[0],b[0],low)+s*(2.44*lean+nod*.46+6.94*reach),
    mix(a[1],b[1],low)+s*s*(1.12*nod+.24*cos(t*4.3))*(1-low*.36)+s*2.84*reach,s*s*(1.27*lean-5.37*yaw))
  }
  head.position.copy(path.points[6])
  head.rotation.set(.038*lean,yaw,.053*nod-.075-1.29*low,'YZX')
  path.points[5].copy(spine.points[5]).sub(spine.points[6]).applyQuaternion(head.quaternion).add(head.position)
  for(let i=1;i<rest.length;i++){
   const s=i/(rest.length-1)
   path.getPoint(s,v);path.getTangent(s,d)
   // Turning from an upright neck to a downward-facing bill passes through
   // the horizontal. Keep the local lateral axis continuous at that flexion.
   rot.setFromAxisAngle(axis,Math.atan2(d.y,d.x)-Math.PI*.5).multiply(frame[i])
   rot.slerp(head.quaternion,ease(.74,.98,s))
   setBone(chain.bones[i],rest[i],v,rot)
  }
  sway.position.y=.31+.39*sin(2.51*t+.65*seed)
  sway.rotation.set(.024*sin(t*1.47),.014*nod,.01*sin(t*2.67)-.023*low)
  // The ripples follow the actual world-space beak even while the head turns.
  bill.set(12.86,-2.63,0)
  head.localToWorld(bill)
  return bill
 }
 return {model,update}
}
export function createFlock(){
 const members=[goose(1,1),goose(2,.90),goose(3,1.07)]
 const points=members.map(()=>vec())
 // A shared period prevents long-term phase drift at the tight turns.
 // Different tracks and starting phases keep the varying speeds independent.
 const settings=[[7.11,2.08,-411.61,159.66,.064,1.95],[6.35,2.11,-412.2,161.7,.064,2.22],[7.34,2.34,-410.4,164.15,.064,1.75]]
 function update(t,visible){
  let shadows=flockWater.value
  for(let i=0;i<members.length;i++){
   const {model,update}=members[i],p=points[i],o=shadows[i]
   model.visible=visible
   if(!visible){o.set(10000,10000,1,0);continue}
   const [a,b,x,z,f,offset]=settings[i],u=t*f+offset
   let dx=a*sin(u),dz=-b*cos(u)
   const tangent=Math.atan2(dz,dx)
   p.set(x-a*cos(u),.10,z-b*sin(u))
   model.position.copy(p);model.rotation.y=-tangent
   o.set(p.x,p.z,cos(tangent),sin(tangent))
   const bill=update(t)
   const tip=flockWater.value[3+i]
   tip.set(bill.x,bill.z,ease(.142,.103,bill.y),0)
  }
 }
 return {members,points,update}
}
