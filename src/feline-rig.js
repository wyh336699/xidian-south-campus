// One continuous skinned surface joins the shoulders, flanks, hocks and paws.
// Incoming locomotion is measured in cm, not time, to keep planted paws still.
import {T,vec,sin,cos,mix,clamp,PI,tau} from './core.js'
import {sat,ease,group,sculpt,sweep,paintShape,geom} from './silhouette.js'
import {catCoat,furMaterial,fibres} from './pelage.js'
import {setBone,skin,bonesFor} from './animal-bones.js'
import {felineFace} from './feline-face.js'
const base=furMaterial(),strand=furMaterial(true)
const bodyCache=new Map()
function bodyShape(lite,heavy){
 const key=(lite?'low':'fine')+heavy
 if(!bodyCache.has(key))bodyCache.set(key,sculpt([-24.8,-1,-12.8],[29,37.1,12.8],lite?.91:.53,egg=>{
  const w=heavy
  egg(-1.62,21.39-w*.77,0,18.9,7.44+1.23*w,6.55+1.62*w,1.62)
  egg(8.14,21.57,0,9.89,7.47+.52*w,6.89+w*1.05,2.4,.058)
  egg(-12.85,22.72,0,8.67,6.88+.52*w,6.81+.88*w,2.3,.135)
  egg(-2.22,26.05,0,16.62,3.3,5.33+w,.97,-.047)
  egg(14.5,23.5,0,5.06,6.76,5.34,1.58,-.435)
  egg(17.96,26.04,0,9.39,5.74,5.12,1.76,.505)
  for(let k of [-1,1]){
   // Humerus, elbow, radius, carpus.
   egg(11.32,21.8,k*4.39,4.22,7.37,3.17+w*.56,1.63,-.25)
   egg(10.15,16.12,4.87*k,2.66,4.4,2.07,1.21,-.31)
   egg(10.89,11.29,k*4.71,1.69,6.48,1.63,.92,.273)
   egg(11.99,6.78,k*4.57,1.42,4.9,1.44,.61,.112)
   egg(12.32,3.15,k*4.49,1.36,2.36,1.45,.62,.05)
   // Pelvis, quadriceps, tibia, heel, metatarsus.
   egg(-12.65,21.19,k*4.49,5.83,7.85,3.76+w*.41,1.4,-.049)
   egg(-10.05,16.6,k*4.91,4.28,6.28,2.59,1.14,-.57)
   egg(-12.89,12.14,k*4.98,5.91,2.42,2.07,1.1,.77)
   egg(-16.37,8.67,k*4.83,1.69,2.28,1.61,.9,.31)
   egg(-15.46,5.1,k*4.67,1.4,4.31,1.39,.55,.269)
   for(let x of [12.56,-14.6]){
    egg(x+.72,1.65,4.55*k,2.13,1.49,1.72,.52)
    for(let j=-1;j<=1;j++){
     egg(x+1.98-Math.abs(j)*.24,1.05,4.55*k+j*1.08,1.37,1.07-.18*Math.abs(j),.805,.27)
    }
   }
  }
 }))
 return bodyCache.get(key).clone()
}
const axis=vec(),v=vec(),q=new T.Quaternion()
function span(bone,a,b,c,d){
 q.setFromUnitVectors(axis.subVectors(b,a).normalize(),v.subVectors(d,c).normalize())
 setBone(bone,a,c,q)
}
function weight(x,y,z){
 const fore=x>0,off=3+((fore?0:2)+(z>0?1:0))*4
 const chest=ease(-9,11,x)
 if(x>14&&y>22)return [1,2,ease(14,23,x)*ease(22,27,y)]
 if(y<4.33)return [off+2,off+3,ease(4.33,1.86,y)]
 if(y<(fore?7.8:10.62))return [off+1,off+2,fore?ease(7.8,4.33,y):ease(10.62,6.22,y)]
 const outer=ease(.94,4.32,Math.abs(z))*ease(fore?4.61:3.67,fore?8.94:8.24,Math.abs(x))
 const leg=mix(1,outer,ease(10.62,11.88,y))
 const influence=leg*ease(25.59,15.52,y)
 if(y<17.5)return [0,1,chest,off,influence,off+1,ease(17.5,fore?12.96:11.98,y)]
 return [0,1,chest,off,influence]
}
function tail(parent,col,lite,outline){
 const start=vec(-19.1,24.68,0),length=33,count=18,rad=lite?9:18,rings=lite?36:84
 const g=sweep([start,vec(start.x-length,start.y,0)],t=>(2.43-.83*t)*Math.sqrt(1-ease(.948,1,t)*.999),rings,rad,col.tail)
 const chain=bonesFor(parent,count+1)
 skin(parent,g,base,chain,(x,y,z,id)=>{
  let d=Math.floor(id/rad)/rings*count,k=Math.min(count-1,Math.floor(d))
  return[k,k+1,d-k]
 })
 const where=x=>clamp((start.x-x)/length,0,1)
 if(!lite){
  const fluff=fibres(g,(x,y,z)=>col.tail(where(x),Math.atan2(y-start.y,z)),13600,false,430,true)
  skin(parent,fluff,strand,chain,x=>{let d=where(x)*count,k=Math.min(count-1,Math.floor(d));return [k,k+1,d-k]})
 }
 const rest=Array.from({length:count+1},(_,i)=>start.clone().add(vec(-length*i/count,0,0)))
 const end=vec(),d=vec(),neg=vec(-1,0,0),curl=vec()
 return (time,gait,hips,turn,interest,sit)=>{
  let t=time
  for(let i=0;i<=count;i++){
   const u=i/count
   let angle=.16+.33*sin(.67*t+u*1.8)+ease(0,.67,u)*(.89+.64*interest-.82*gait)+u**3*(.68+.61*sin(t*1.8))
   let sw=.42*sin(t*1.7+2.8*u)*u+turn*.29+.24*sin(u*6-t*.63)
   d.set(-cos(angle)*cos(sw),sin(angle),sin(sw)*cos(angle)*.94+.11*sin(t*2+u)*u).normalize()
   if(sit>.001){
    const a=u*(3.31+.167*sin(t*1.71))+.023
    const drop=-.84*ease(.58,.01,u)
    curl.set(-cos(a),drop,sin(a)).normalize()
    d.lerp(curl,sit).normalize()
    if(i&&end.y+d.y*length/count<2.35-.53*u)d.y=0
   }
   if(!i)end.copy(start).add(hips)
   else end.addScaledVector(d,length/count)
   q.setFromUnitVectors(neg,d)
   setBone(chain.bones[i],rest[i],end,q)
   outline[i].copy(end)
  }
 }
}
function makeLimb(k,fore,offset,phase){
 let a=fore?vec(11.87,22.61,k*4.56):vec(-13.81,22.92,k*4.83)
 let b=fore?vec(9.57,14.75,k*4.78):vec(-8.65,14.81,k*4.9)
 let c=fore?vec(12.1,5.96,k*4.6):vec(-16.4,8.31,k*4.82)
 let d=fore?vec(12.45,2.21,k*4.55):vec(-14.54,2.21,k*4.57)
 return {k,fore,offset,phase,a,b,c,d,root:a.clone(),knee:b.clone(),heel:c.clone(),foot:d.clone(),rotate:new T.Quaternion()}
}
// Two-bone solve against the moving carpus / heel. Knee direction reverses
// between the foreleg and the rear leg. Distal bone flattens before landing.
function solve(limb,bones,f,strength,bodyMove,stride,tread,turn,sit){
 const {a,b,c,d,root,knee,heel,foot,k,fore,offset}=limb
 const phase=(f+limb.phase)%1
 const stance=.598,half=stride*stance*.5
 let travel=half-stride*phase,lift=0,pitch=0
 if(phase>stance){
  const s=(phase-stance)/(1-stance)
  travel=half*(2*s-1-sin(s*tau)/PI)-stride*(1-stance)*sin(s*tau)/tau
  lift=sin(PI*s)**1.45*(fore?3.85:3.24)
  pitch=-.67*sin(s*tau)*sin(PI*s)
 }
 travel*=strength;lift*=strength;pitch*=strength
 foot.set(d.x+travel*(1+k*turn*.039),d.y+lift+tread,d.z-turn*.76+Math.abs(lift)*k*.13)
 if(!fore){
  // Draw the hind paws forward, fold the hocks and settle on the haunches.
  const folded=ease(.04,.9,sit)
  foot.x+=folded*12.47
  foot.y+=sin(folded*PI)*1.76
  foot.z+=sit*k*1.19
 }else foot.x-=sit*1.47
 root.copy(a).add(bodyMove);root.x+=(fore?.19:.12)*travel
 root.y-=strength*(fore?1.37:1.08)-.46*lift
 root.z+=k*.16*strength*sin(phase*tau)
 let r=fore?.095:.107
 heel.copy(foot).add(v.subVectors(c,d).applyAxisAngle(vec(0,0,1),pitch*.43-travel*r*(fore?.52:.31)+sit*(fore?.124:1.264)))
 const dx=heel.x-root.x,dy=heel.y-root.y
 const len=Math.max(.01,Math.hypot(dx,dy)),la=b.distanceTo(a),lb=c.distanceTo(b)
 const joint=(len*len+la*la-lb*lb)/2/len
 const bend=(fore?-1:1)*Math.sqrt(Math.max(.043,la*la-joint*joint))
 knee.set(root.x+(joint*dx-bend*dy)/len,root.y+(joint*dy+bend*dx)/len,mix(root.z,heel.z,.53)+k*.13)
 span(bones[offset],a,b,root,knee)
 span(bones[offset+1],b,c,knee,heel)
 span(bones[offset+2],c,d,heel,foot)
 limb.rotate.setFromAxisAngle(axis.set(0,0,1),pitch)
 setBone(bones[offset+3],d,foot,limb.rotate)
}
export function buildCat(profile,lite){
 const col=catCoat(profile.coat),model=new T.Group()
 const {scale=1,heavy=0,seed=14}=profile
 model.scale.setScalar(.01*scale)
 const g=paintShape(bodyShape(lite,heavy),col.body)
 const rig=bonesFor(model,19),b=rig.bones
 skin(model,g,base,rig,weight)
 const hair=lite?null:skin(model,fibres(g,col.body,75600,false,seed),strand,rig,weight)
 const face=felineFace(model,col,lite,seed+61,heavy)
 const tailPoints=Array.from({length:19},()=>vec())
 const wag=tail(model,col,lite,tailPoints)
 const limbs=[makeLimb(-1,true,3,.27),makeLimb(1,true,7,.77),makeLimb(-1,false,11,.51),makeLimb(1,false,15,.01)]
 const zero=vec(),hip=vec(),shoulder=vec(),headRest=face.root.position.clone()
 const pelvisRest=vec(-13.81,22.92,0),chestRest=vec(11.87,22.61,0)
 const hipPivot=vec(),chestPivot=vec(),tailOffset=vec(),tailRoot=vec(-19.1,24.68,0)
 const spineAxis=vec(0,0,1),spineTurn=new T.Quaternion()
 const orient=new T.Euler(0,0,0,'YZX'),neck=new T.Quaternion()
 const timing=seed*.174
 const update=(state)=>{
  const {time,distance,speed,turn=0,yaw,tilt,attention,near,night,response=0,hello=-10,sit=0}=state
  const t=time+timing,gait=ease(.003,.38,speed),stride=35.8
  const cycle=(distance*100/(scale*stride))%1,beat=cycle*tau
  const breath=.21*sin(2.38*t)+.074*sin(4.32*t)
  const sway=gait*sin(beat)*.64
  hip.set(.11*sin(t),gait*(.62*cos(beat*2)-.85)+.5*breath,sway+turn*.64)
  shoulder.set(-.18*sin(t*.71),gait*(-.52*cos(beat*2)-.68)+breath,-sway)
  hip.x+=4.65*sit;hip.y-=12.84*sit
  shoulder.x-=4.2*sit;shoulder.y+=.33*sit
  hipPivot.copy(pelvisRest).add(hip)
  chestPivot.copy(chestRest).add(shoulder)
  spineTurn.setFromAxisAngle(spineAxis,.632*sit)
  setBone(b[0],pelvisRest,hipPivot,spineTurn)
  setBone(b[1],chestRest,chestPivot,spineTurn)
  for(let o of limbs)solve(o,b,cycle,gait,o.fore?shoulder:hip,stride,0,turn,sit)
  const pitch=tilt+.023*sin(t*.83)-.035*gait*cos(beat*2)
  orient.set(.043*sin(t*1.62)+.045*yaw+.158*response*(seed%2?1:-1),yaw,pitch)
  const pos=face.root.position.copy(headRest).add(shoulder)
  pos.x-=sit*5.81
  pos.y+=tilt*4.12+breath+sit*3.42
  pos.z-=yaw*2.64
  face.root.quaternion.setFromEuler(orient)
  neck.identity().slerp(face.root.quaternion,.58)
  setBone(b[2],headRest,pos,neck)
  const blinkAt=(t%5.92),blink=Math.max(1-ease(.018,.144,Math.abs(blinkAt-2.72)),1-ease(.01,.105,Math.abs(t%9.17-1.012)))
  const slowBlink=response*(1-ease(.038,.317,Math.abs(time-hello-1.41)))
  face.update(t,Math.max(blink,slowBlink),night,yaw,near,response)
  if(hair)hair.visible=near
  tailOffset.copy(tailRoot).sub(pelvisRest).applyQuaternion(spineTurn).add(hipPivot).sub(tailRoot)
  wag(t,gait,tailOffset,turn,attention,sit)
 }
 return {model,limbs,update,head:face.root,tailPoints}
}
