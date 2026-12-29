// Meter-based procedural tree prototypes. The same centre lines and terminal
// shoots build the close mesh, middle LOD and the orthographic distance sprites.
import {T,vec,sin,cos,tau,PI,clamp,mix,color,surface} from './core.js'
import {sequence} from './surfaces.js'
function builder(){
 const p=[],n=[],uv=[],c=[],idx=[],faces=[]
 return {p,n,uv,c,idx,faces,
  end(){
   const g=new T.BufferGeometry()
   for(let [key,data,size] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',c,3]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
   if(faces.length)g.setAttribute('faceAxis',new T.Float32BufferAttribute(faces,3))
   g.setIndex(idx);g.computeBoundingSphere()
   return g
  }}
}
const up=vec(0,1,0)
function tube(b,points,sides,start,age){
 const {p,n,uv,c,idx}=b
 let t=0,last=null
 const tangent=vec(),prev=vec(),right=vec(),forward=vec(),N=vec()
 for(let j=0;j<points.length;j++){
  const [v,R]=points[j]
  tangent.subVectors(points[Math.min(j+1,points.length-1)][0],points[Math.max(j-1,0)][0]).normalize()
  if(!j)prev.copy(Math.abs(tangent.x)<.84?vec(1,0,0):vec(0,0,1))
  right.copy(prev).addScaledVector(tangent,-tangent.dot(prev)).normalize()
  forward.crossVectors(tangent,right).normalize()
  t+=j?v.distanceTo(last):0
  prev.copy(right);last=v
  const base=p.length/3
  for(let i=0;i<=sides;i++){
   let a=tau*i/sides
   const bias=age===0?.051+.173*(1-clamp(v.y,0,.57)/.57):.061
   const r=R*(1+bias*(sin(a*5.0+.72*v.y+start)+.47*sin(a*3.0+v.y*2.36)))
   N.copy(right).multiplyScalar(cos(a)).addScaledVector(forward,sin(a))
   p.push(v.x+r*N.x,v.y+r*N.y,v.z+r*N.z)
   n.push(N.x,N.y,N.z)
   uv.push(i/sides,(t*.61+start)*(age>1?1.37:1))
   const d=(age===0?1.04:age===1?1.26:1.57)*(.84+N.y*.27+.066*sin(start+a))
   c.push(d*.96,d*.98,d*1.08)
   if(j&&i<sides){
    const a0=base+i-sides-1,b0=base+i
    idx.push(a0,a0+1,b0,b0,a0+1,b0+1)
   }
  }
 }
}
function card(b,A,dl,w,angle,tile,tint,axial,mid){
 const {p,n,c,uv,idx}=b
 const i=p.length/3
 let right=vec().crossVectors(dl,Math.abs(dl.y)<.97?up:vec(0,0,1)).normalize().applyAxisAngle(dl.clone().normalize(),angle).multiplyScalar(w)
 const ox=tile%2*.5,oy=.5-(tile>>1)*.5
 const axis=vec().crossVectors(right,dl).normalize()
 for(let [u,v] of mid?[[0,0],[1,0],[1,1],[0,1]]:[[0,0],[1,0],[1,1],[0,1],[.5,.56]]){
  const P=A.clone().addScaledVector(dl,v).addScaledVector(right,u-.5)
  const bend=(v===.56?.125:(u-.5)*(v-.5)*.43)*w*(axial>.4?1:-1)
  P.addScaledVector(axis,bend)
  b.faces.push(axis.x,axis.y,axis.z)
  p.push(P.x,P.y,P.z)
  uv.push(ox+.5*u,oy+.5*v)
  const outward=vec(P.x*.33,(P.y-6.26)*.255+.23,P.z*.33).normalize()
  outward.addScaledVector(right,(u-.5)*.48).addScaledVector(dl,.16*v).normalize()
  n.push(outward.x,outward.y,outward.z)
  const l=tint*(.68+.52*v)
  c.push(l*(1.034-axial*.092),l*(.99+axial*.018),l*(.91+axial*.17))
 }
 if(mid)idx.push(i,i+1,i+2,i,i+2,i+3)
 else for(let z=0;z<4;z++)idx.push(i+z,i+(z+1)%4,i+4)
}
function pointAt(list,t){
 t=clamp(t,0,.99999)*(list.length-1)
 return list[t|0][0].clone().lerp(list[1+(t|0)][0],t%1)
}
export function skeleton(species,variant){
 const r=sequence(93453+species*13306+variant*379)
 const fan=species===0,round=species===1,slim=species===3
 const bones=[],shoots=[]
 const width=fan?r(2.98,3.7):slim?r(2.13,2.72):r(3.78,4.76)
 const low=fan?r(2.73,3.83):slim?r(1.93,3.13):r(2.73,3.7)
 const bend=r(.3,.76)*(fan||slim?.7:1)
 let radius=r(.156,.207)*(slim?.78:fan?.87:1),slant=r(0,tau)
 function wood(points,age){bones.push({points,age,start:r()});return points}
 function stem(y){
  let bias=y/10
  return vec(bias*bend*(sin(slant)+.54*sin(.73*y)),y,bias*bend*(cos(slant)+.54*cos(.94*y+variant)))
 }
 const top=fan||slim?10.97:9.5
 let trunk=wood([[-.16,1.8],[.05,1.57],[.21,1.21],[.64,1.07],[1.35,1.03],[2.1,1],[2.7,.97],[3.29,.911],[4.15,.796],[5.1,.66],[6.1,.55],[7.22,.465],[8.14,.32],[9.08,.19],[top,.055]].map(([y,a])=>[stem(y),a*radius]),0)
 for(let j=0;j<8;j++){
  let a=j*tau/8+r(-.26,.26),l=r(.48,1.14)
  const off=(k,y)=>vec(cos(a)*l*k,y,sin(a)*l*k)
  wood([[stem(r(.12,.45)),r(.07,.118)],[off(.29,.072),.09],[off(.68,.014),.046],[off(1,-.05),.009]],4)
 }
 // Shoots spring out of a woody fork. The tips bend outwards, and some
 // are distinctly lower than their origin rather than forming a solid dome.
 function spray(P,B,a,s,count,col){
  let anchor=B.clone().lerp(P,.44)
  for(let j=0;j<count;j++){
   const angle=a+(j===0?r(-.35,.35):(j%2?1:-1)*r(.35,1.56))
   const elev=j===0?r(.22,1.25):r(-.74,1.14)+(slim?.42:fan?.087:0)
   const length=r(.91,1.52)*s
   const dl=vec(cos(angle)*cos(elev),sin(elev),sin(angle)*cos(elev)).multiplyScalar(length)
   let A=anchor.clone().lerp(B,r(-.37,.56))
   const exposure=clamp((A.y+dl.y*.68-low)/(12-low),0,1)
   const outer=clamp(Math.hypot(A.x+.57*dl.x,A.z+.57*dl.z)/width,0,1)
   let k=(.41+.51*exposure+.43*outer)*r(.72,1.25)*col
   let b=r(-1.26,1.26)
   const tile=(r(0,4)|0)
   shoots.push({A,dl,w:length*r(.71,1.061),angle:b,tile,k,axial:r(),mid:j<2})
  }
 }
 function bent(A,B,R,lift,swirl,age){
  let mid=A.clone().lerp(B,.4)
  mid.y+=lift;mid.x+=swirl;mid.z+=r(-.134,.134)
  let elbow=A.clone().lerp(B,.76)
  elbow.y+=lift*r(-.14,.72)
  elbow.x+=r(-.117,.117);elbow.z+=r(-.126,.126)
  return wood([[A,R],[mid,R*r(.62,.83)],[elbow,R*.46],[B,R*.12]],age)
 }
 const count=fan?18:slim?17:round?13:12
 const a0=r(0,tau)
 for(let j=0;j<count;j++){
  const u=(j+r(0,.46))/count
  const y=low+(fan||slim?7.43:5.67)*Math.pow(u,1.19)
  let a=a0+j*2.39996+r(-.43,.43)
  const density=r(.76,1.07)
  let wide=fan?(1.075-.23*u-.51*u*u):slim?(1.04-.57*u):(.87+.16*sin(PI*u)-.45*u*u)
  let h=fan||slim?mix(r(.97,2.45),r(.69,1.56),u):mix(r(1.34,3.23),r(.84,2.29),u)
  const dist=width*wide*r(.61,1.02)
  const A=stem(y),B=A.clone().add(vec(cos(a)*dist,h,sin(a)*dist))
  let leader=bent(A,B,r(.061,.107)*(1-.63*u)*(fan?.7:1),r(-.27,.43),r(-.23,.23),1)
  const n=fan?6:slim?5:8
  let size=(fan?.9:slim?.76:1.06)*(1-u*.19)
  for(let m=0;m<n;m++){
   const q=(m+r(.4,.96))/n
   let base=pointAt(leader,.115+.868*q)
   let ax=a+(m%2?-1:1)*r(.47,1.85)
   let d=r(.57,1.5)*size
   let end=base.clone().add(vec(cos(ax)*d,r(-.35,1.48)*size+.32,sin(ax)*d))
   end.y=Math.min(end.y,11.18)
   if(end.y<3.31)end.y=3.31
   const sub=bent(base,end,r(.019,.039)*(1-u*.39),r(-.17,.28),r(-.12,.12),2)
   spray(base,end,ax,size,3,density)
   for(let j=0;j<2;j++){
    const f=pointAt(sub,r(.21,.96)),A=ax+(j?1:-1)*r(.53,1.93),D=r(.36,.91)*size
    let P=f.clone().add(vec(D*cos(A),r(-.36,.86)*size,D*sin(A)))
    wood([[f,.011],[P,.0028]],3)
    if(j===0||r()<.39)spray(f,P,A,size*.68,2,density)
   }
  }
  spray(pointAt(leader,.7),B,a,size,4,density)
 }
 for(let i=0;i<10;i++){
  const a=i*2.4
  const A=stem(top-r(.6,1.86)),B=A.clone().add(vec(cos(a)*r(.36,1.21),r(.68,1.65),sin(a)*r(.36,1.21)))
  bent(A,B,.028,.02,r(-.15,.15),2);spray(A,B,a,.86,4,1.1)
 }
 return {bones,shoots,species,variant}
}
export function model(data,mid){
 const wood=builder(),leaves=builder()
 for(let {points,age,start} of data.bones){
  if(mid&&age>=2)continue
  tube(wood,points,(mid?[7,4]:[16,8,5,3,5])[age],start,age)
 }
 for(let {A,dl,w,angle,tile,k,axial,mid:retain} of data.shoots){
  if(mid&&!retain)continue
  card(leaves,A,mid?dl.clone().multiplyScalar(1.14):dl,mid?w*1.27:w,angle,tile,k,axial,mid)
 }
 return [wood.end(),leaves.end()]
}
// Side projection for >150 m and the campus edge. It uses identical forks and
// leaf sprites, including interior gaps, instead of a faceted green placeholder.
export function silhouette(ctx,data,tiles,x,y,size){
 const unit=size/16
 ctx.save();ctx.translate(x+size*.5,y+size*.943);ctx.scale(unit,unit)
 ctx.lineCap='round'
 for(let {points,age} of data.bones){
  if(age>2)continue
  ctx.strokeStyle='rgb(97,80,60)'
  for(let j=1;j<points.length;j++){
   let [a,r]=points[j-1],[b,bR]=points[j]
   ctx.lineWidth=Math.max(r+bR,.026)
   ctx.beginPath();ctx.moveTo(a.x,-a.y);ctx.lineTo(b.x,-b.y);ctx.stroke()
  }
 }
 const arr=data.shoots.slice().sort((a,b)=>a.A.z-b.A.z)
 for(let {A,dl,w,angle,tile,k} of arr){
  let l=Math.max(.53,Math.hypot(dl.x,dl.y)),turn=Math.atan2(dl.x,dl.y)
  ctx.save();ctx.translate(A.x,-A.y);ctx.rotate(turn)
  let W=w*clamp(Math.abs(cos(angle))+.14,.36,1)
  ctx.drawImage(tiles[tile],-W*.5,-l,W,l)
  ctx.restore()
 }
 ctx.restore()
}
