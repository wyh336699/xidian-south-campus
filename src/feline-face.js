import {T,vec,sin,cos,mix,clamp,tau,surface,texture} from './core.js'
import {ease,sat,random,geom,rgb,shade,dye,material,paintShape,sculpt,sweep,group,display,oval,merge} from './silhouette.js'
import {fibres,furMaterial} from './pelage.js'
const faces=[],eyes=new Map()
const skin=material(0x392629,.65),lid=material(0x241c1a,.76)
const inner=rgb(0xab655b),tip=rgb(0xe9ae94),light=rgb(0xe7dbca)
const catchlight=new T.MeshBasicMaterial({color:0xf6faf3,transparent:true,opacity:.87})
const detail=material(0xffffff,.91,{vertexColors:true,side:T.DoubleSide})
const strands=furMaterial(true),soft=furMaterial()
const whisker=material(0xeee1cd,.75,{transparent:true,opacity:.84,side:T.DoubleSide})
function skull(lite){
 const j=+lite
 if(!faces[j])faces[j]=sculpt([-7.75,-7.3,-8.02],[8.9,7.5,8.12],lite?.38:.204,egg=>{
  egg(-.25,.04,0,6.03,5.56,6.07)
  egg(-.91,1.83,0,5.48,4.03,5.54,1.19)
  egg(2.08,-2.06,0,3.43,2.94,4.94,.98)
  for(let k of [-1,1]){
   egg(.23,-1.23,k*4.05,4.44,2.91,2.76,.97,.04,k*.17)
   egg(2.94,1.45,k*2.37,2.59,1.46,2.33,.55,-.13,-k*.3)
   egg(3.64,-1.1,k*2.54,2.02,1.52,1.93,.76)
  }
  egg(4.93,-.68,0,1.77,2.9,1.47,.63,.54)
  egg(5.94,-1.68,0,1.42,1.54,1.26,.37,.6)
  egg(4.44,-3.94,0,2.42,1.18,2.54,.64,.04)
  for(let k of [-1,1])egg(5.54,-2.85,k*1.33,1.87,1.29,1.73,.29,-.25,k*.28)
 })
 const g=faces[j].clone(),p=g.attributes.position
 // Recess the fur along each corneal tangent. A simple round hole clips
 // the edge of the lower lid as the muzzle turns away from the camera.
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),z=Math.abs(p.getZ(i)),y=p.getY(i)
  if(x<2.7)continue
  let u=(z-2.72)*cos(.421)-(x-5.17)*sin(.421)
  let v=y-.23-.2*u
  let depth=(x-5.17)*cos(.421)+(z-2.72)*sin(.421)
  let cap=.136-.297*u*u-.231*v*v
  let dist=Math.hypot(u/1.39,v/1.03)
  const s=ease(1.43,.87,dist)*ease(2.7,3.8,x)
  x+=s*(cap-depth)/cos(.421)
  p.setX(i,x)
 }
 g.computeVertexNormals()
 return g
}
// Each ear has a convex back, concave pink shell, an asymmetric rolled rim,
// guard hairs, and its own pivot at the base.
function pinna(root,side,col,lite,rand){
 const ear=group(root,-.97,2.96,side*3.79)
 const p=[],c=[],ind=[],rim=[],lines=[]
 const h=lite?10:18,k=lite?14:24,back=col.ears(side)
 const point=(t,s,front=true)=>{
  const width=2.43*(1-t**1.34)**.84+.074
  const z=side*(.14+2.04*t+width*s)
  const y=-.04+6.83*t-s*1.03*(1-t)-.22*s*s
  const flare=Math.sqrt(Math.max(0,1-s*s))
  let x=1.59-1.51*t-1.44*s*(1-t)-.29*t*t
  x+=front?(-1.18*flare+.31*ease(.74,.98,Math.abs(s)))*(1-t**2):(-1.68*flare-.19)*(1-t*.88)
  return vec(x,y,z)
 }
 for(let face=0;face<2;face++){
  for(let i=0;i<=h;i++){
   const t=i/h
   for(let j=0;j<=k;j++){
    const s=j/k*2-1,q=point(t,s,!face)
    const edge=ease(.71,.995,Math.abs(s))*.9
    const pink=shade(inner,tip,sat(.86*t-.21*s+.16*rand()))
    let co=face?shade(back,col.base,.22+.34*t):shade(dye(pink,.23+.64*ease(.14,.71,t)),shade(back,light,.17),edge)
    if(!face&&i===h)co=back
    p.push(...q.toArray());c.push(...co)
    const a=p.length/3-1
    if(i&&j)ind.push(a-k-2,a-1,a,a-k-2,a,a-k-1)
   }
  }
 }
 display(ear,geom(p,ind,c),detail)
 for(let dir of [-1,1]){
  const points=[]
  for(let i=0;i<=8;i++)points.push(point(i/8,dir))
  rim.push(sweep(points,t=>.19-.112*t,14,6,(t,a)=>shade(back,light,(dir<0?.53:.28)*(1-t*.45)),vec(1,0,0)))
  for(let i=0;i<(lite?23:146);i++){
   const t=.08+.91*rand(),a=point(t,dir*(.8+rand()*.19))
   const b=a.clone().add(vec(.28*rand()+.03,rand()*.89+.15,-side*dir*(.23+rand()*1.32)*(1-.62*t)))
   const tint=shade(back,light,.47+.53*rand())
   lines.push(sweep([a,b],t=>.026*(1-.98*t),1,3,()=>tint,vec(1,0,0)))
  }
 }
 display(ear,merge([...rim,...lines]),detail)
 return ear
}
function irisTex(iris){
 const key=iris.join(',')
 if(eyes.has(key))return eyes.get(key)
 const N=256,ctx=surface(N),f=ctx.createImageData(N,N),rand=random(187)
 const a=f.data
 const bright=new T.Color().fromArray(iris).convertLinearToSRGB().toArray()
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let i=(y*N+x)*4,u=x/128-1,v=y/128-1,d=Math.hypot(u,v),ang=Math.atan2(v,u)
  const fibres=sin(ang*85+3.3*sin(ang*52)+d*3)*.074+sin(ang*196-d*6)*.046+.14*(rand()-.5)
  let lum=(.83+fibres+.24*v+.109*sin(d*17))*(1-.85*ease(.73,1.04,d))
  lum*=.8+.2*ease(.28,.58,d)
  const warm=ease(.71,.25,d)
  a[i]=255*lum*bright[0]+38*warm;a[i+1]=255*lum*bright[1]+3;a[i+2]=255*lum*bright[2]+6
  a[i+3]=255
 }
 ctx.putImageData(f,0,0)
 const t=texture(ctx);eyes.set(key,t);return t
}
function eye(root,k,col,lite){
 const base=group(root,5.17,.23,k*2.72)
 base.rotation.y=-k*.421
 const blink=group(base)
 // The corneal cap is bounded by a pair of sloping almond-shaped lids.
 const p=[],uv=[],index=[],strokes=[]
 const band=(s,v)=>vec(.339-.46*s*s-.29*v*v,.183*s+v,k*s*1.28)
 const lower=s=>-.81*Math.pow(Math.max(0,1-s*s),.67)
 const upper=s=>.789*Math.pow(Math.max(0,1-s*s),.75)
 const n=lite?14:32,m=lite?6:16
 for(let i=0;i<=n;i++){
  let s=2*i/n-1
  for(let j=0;j<=m;j++){
   let v=mix(lower(s),upper(s),j/m)
   p.push(...band(s,v).toArray());uv.push(.5+.5*s,.5+.43*v)
   if(i&&j){let b=p.length/3-1;index.push(b-m-2,b-1,b,b,b-m-1,b-m-2)}
  }
 }
 let g=geom(p,index)
 if(k<0){let b=g.index.array;for(let i=0;i<b.length;i+=3)[b[i],b[i+1]]=[b[i+1],b[i]];g.computeVertexNormals()}
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const iris=material(0xffffff,.21,{map:irisTex(col.iris),side:T.DoubleSide,emissive:new T.Color().fromArray(col.iris),emissiveIntensity:.11})
 display(blink,g,iris)
 for(let side of [-1,1]){
  const path=[]
  for(let j=0;j<=16;j++){
   let s=2*j/16-1
   const pt=band(s,side<0?lower(s):upper(s));pt.x+=.009
   path.push(pt)
  }
  strokes.push(sweep(path,t=>(side<0?.062:.094)*(.70+.30*sin(t*Math.PI)),22,6,null,vec(1,0,0)))
 }
 display(blink,merge(strokes),lid)
 // Keep a full-width lid seam when the cornea is hidden in a slow blink.
 // Scaling the outline with the eye alone would make it vanish at closure.
 const seam=[]
 for(let j=0;j<=14;j++){
  const u=j/7-1
  seam.push(vec(.371-.461*u*u,.113*u-.126*(1-u*u),k*1.32*u))
 }
 const closed=display(base,sweep(seam,t=>.045+.044*sin(Math.PI*t),19,6,null,vec(1,0,0)),lid)
 closed.visible=false
 const pupil=oval(blink,material(0x0b1014,.31),.311,0,-k*.06,.106,.735,.27,22)
 pupil.rotation.x=-k*.037
 oval(blink,catchlight,.419,.325,.18,.033,.087,.115,10).rotation.x=.42
 if(!lite)oval(blink,catchlight,.374,.199,.34,.019,.033,.044,7)
 return {pupil,blink,closed}
}
function muzzle(root,col,lite,rand){
 const nose=material(0x98584b,.69)
 const noseShape=sculpt([-.92,-1.04,-1.32],[1.1,.8,1.32],.092,egg=>{
  egg(0,.1,0,.41,.36,1.025)
  egg(.092,-.22,0,.341,.427,.542,.17)
  for(let k of [-1,1])egg(.19,.08,.74*k,.26,.266,.38,.12)
 })
 display(root,noseShape,nose,7.31,-2.02,0)
 let spots=[],mouth=[],beard=[]
 mouth.push(sweep([[7.5,-2.43,0],[7.28,-2.8,0],[7.05,-3.45,0]],.048,6,5))
 for(let k of [-1,1]){
  let nostril=oval(root,skin,7.71,-2.068,k*.636,.09,.108,.247,12)
  nostril.rotation.x=k*.34
  mouth.push(sweep([[7.15,-3.54,0],[6.95,-3.8,k*.58],[6.48,-3.987,k*1.485],[6.12,-3.97,k*1.92]],t=>.062-.031*t,9,5))
  for(let i=0;i<(lite?3:4);i++)for(let j=0;j<(lite?2:3);j++){
   let z=1.41+i*.329+j*.116,y=-2.65-j*.31-i*.061
   let x=7.356-.6*(z-1.28)**2/1.34-.295*(y+2.9)**2
   const a=vec(x-.201,y,z*k)
   const end=vec(x-3.34+rand()*2.91,y+1.16-j*1.5+rand()*1.19,k*(z+4.7+rand()*3.65))
   const mid=a.clone().lerp(end,.45).add(vec(1.13,.43+rand()*.62,0))
   beard.push(sweep([a,mid,end],t=>(lite?.034:.029)-.022*t,lite?6:10,4,null,vec(0,1,0)))
   spots.push(sweep([a,a.clone().add(vec(.206,0,0))],.056,2,5))
  }
  for(let i=0;i<(lite?2:5);i++){
   let a=vec(4.5-i*.061,1.78+i*.1,k*(2.7+i*.23))
   beard.push(sweep([a,a.clone().add(vec(.94,1.86,1.22*k)),a.clone().add(vec(.7,3.27+rand(),k*(2.81+rand())))],t=>.023-.021*t,8,3,null,vec(1,0,0)))
  }
 }
 display(root,merge([...mouth,...spots]),skin)
 if(beard.length)display(root,merge(beard),whisker)
}
export function felineFace(parent,col,lite,seed,fullness){
 const root=group(parent,21.1,29.4,0)
 const face=group(root,1.92,.8,0)
 face.scale.set(1,1.035+fullness*.043,1.04+fullness*.117)
 const body=paintShape(skull(lite),col.face)
 display(face,body,soft)
 const rand=random(seed)
 let fluff
 if(!lite)fluff=display(face,fibres(body,col.face,39500,true,seed),strands)
 const ears=[],eyes=[]
 for(let k of [-1,1]){ears.push(pinna(face,k,col,lite,rand));eyes.push(eye(face,k,col,lite))}
 muzzle(face,col,lite,rand)
 return {root,update(t,blink,night,angle,near,response){
  if(fluff)fluff.visible=near
  for(let i=0;i<2;i++){
   const sign=2*i-1,x=eyes[i]
   x.blink.scale.y=(.917+night*.079+.033*sin(t*1.14))*(1-.98*blink)
   x.closed.visible=blink>.68
   x.pupil.scale.z=.343+night*.386+.022*sin(t*1.23)
   x.pupil.position.z=clamp(-angle*.069,-.097,.097)-.118*sign
   const twitch=Math.exp(-Math.pow(((t+2.1*i)%5.8-2.6)/.109,2))
   ears[i].rotation.set(.055*sign+.07*sign*sin(t*.97+sign)+sign*.22*twitch,-.21*sign+angle*.37-.27*twitch*sign+.18*sign*response,.08+.045*cos(t*.88+sign)-.17*response)
  }
 }}
}
