// Textures of a SPRIG, not an entire crown. All angles and pitches below
// are local to a shoot. Individual leaves are also used for dry litter.
import {T,sin,cos,clamp,tau,PI,surface,texture} from './core.js'
import {sequence} from './surfaces.js'
import {needleSpray} from './conifers.js'
const leafPaths=[]
function blade(species){
 if(leafPaths[species])return leafPaths[species]
 const p=new Path2D()
 p.moveTo(0,0)
 if(species===0){
  // Bilobed ginkgo fan, wavy margin and basal notch.
  p.quadraticCurveTo(-.16,-.45,-.71,-.71)
  for(let k=-14;k<=14;k++){
   const a=k*.057
   const r=1-.15*Math.exp(-Math.abs(k)*1.4)+.036*sin(k*1.7)
   p.lineTo(sin(a)*r,-cos(a)*r)
  }
  p.quadraticCurveTo(.16,-.45,0,0)
 }else if(species===1){
  for(let s of [-1,1]){
   let pts=[[.24,-.04],[.22,-.14],[.39,-.18],[.58,-.47],[.38,-.45],[.47,-.59],[.235,-.55],[.232,-.73],[.156,-.71],[.038,-.94],[0,-1]]
   if(s===1)pts.reverse()
   for(let [x,y] of pts)p.lineTo(s*x,y)
  }
 }else{
  p.bezierCurveTo(-.34,-.24,-.29,-.64,0,-1.09)
  p.quadraticCurveTo(.46,-.29,0,0)
 }
 p.closePath();return leafPaths[species]=p
}
function leaf(c,r,kind,x,y,len,angle,shade,flat=1,detail=true){
 c.save()
 c.translate(x,y);c.rotate(angle)
 c.scale(len*flat,len)
 const l=clamp(Math.floor(shade),60,255),cc=clamp(l+r(-18,17),50,255)|0
 c.fillStyle='rgb('+l+','+cc+','+Math.round(l*r(.78,1.04))+')'
 c.fill(blade(kind))
 if(detail){
  c.save()
  c.clip(blade(kind))
  c.fillStyle='rgba(48,43,31,.175)';c.fillRect(-1,-1.1,1,1.1)
  c.strokeStyle='rgba(255,253,231,.44)'
  c.lineWidth=.018
  c.beginPath()
  if(kind===0){
   for(let i=-3;i<=3;i++){
    c.moveTo(0,0);c.quadraticCurveTo(i*.033,-.49,i*.226,-.98+i*i*.024)
   }
  }else{
   c.moveTo(0,0);c.lineTo(0,-1)
   for(let i=1;i<=5;i++)for(let s of [-1,1]){c.moveTo(0,-i*.133);c.lineTo(s*.34,-i*.133-.19)}
  }
  c.stroke()
  c.restore()
  c.strokeStyle='rgba(132,110,79,.85)';c.lineWidth=.033
  c.beginPath();c.moveTo(0,.29);c.lineTo(0,-.04);c.stroke()
 }
 c.restore()
}
function drawSprig(c,kind,seed,tight){
 const r=sequence(seed)
 const leafList=[]
 const N=kind===2?11:9
 function twig(x,y,X,Y,w,n,main){
  let a=Math.atan2(X-x,y-Y)
  const bx=(X+x)*.5+r(-.025,.025),by=(Y+y)*.5+r(-.014,.014)
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(bx,by,X,Y)
  c.lineWidth=w;c.strokeStyle='rgb(99,77,60)';c.stroke()
  let k=r(.68,1.03),l=r(.78,1.16)
  for(let j=0;j<n;j++){
   const t=r(.52,1.03)+.14*(j/n-.5)
   const u=x*(1-t)**2+2*t*(1-t)*bx+X*t*t,v=y*(1-t)**2+2*t*(1-t)*by+Y*t*t
   let b=a+(j%2?-1:1)*r(.36,2.42)
   let len=r(.029,.062)*l*(kind===1?1.35:kind===2?1.33:1)
   let reach=r(.22,.7)*len
   if(main){len*=.78;reach*=.45}
   let ax=u+sin(b)*reach,ay=v-cos(b)*reach
   const size=Math.min(len,Math.min(ax,1-ax,ay,1-ay)*.97)
   if(size>.012)leafList.push([ax,ay,size,b+r(-.36,.36),(r(157,281)+46*(.49-ay))*k,r(.24,1.11)])
  }
 }
 const x0=.5,y0=.972
 let offset=r(-.06,.06)
 const pt=t=>[x0+offset*t+.018*sin(t*7),y0-.83*t]
 let old=pt(0)
 for(let j=1;j<=N;j++){
  const t=j/N,[x,y]=pt(t)
  twig(...old,x,y,.003+.009*(1-t),j>3?5:0,true);old=[x,y]
  for(let s of [-1,1]){
   const a=t+r(-.041,.15),rx=Math.pow(Math.max(.01,sin(PI*(.14+t*.83))),.66)
   const X=clamp(x+s*r(.28,.44)*rx,.07,.93),Y=clamp(y-r(.045,.241),.092,.91)
   twig(x,y,X,Y,.006-.003*t,kind===2?9:6,true)
   let count=tight?5:j%3===0?4:3
   for(let m=0;m<count;m++){
    let f=(m+r(.34,.8))/count
    const x1=x+(X-x)*f,y1=y+(Y-y)*f
    let X1=clamp(x1+s*r(.021,.13),.084,.916),Y1=clamp(y1+(m%2?1:-1)*r(.04,.144),.081,.92)
    twig(x1,y1,X1,Y1,.0027,r(tight?6:4,tight?10:7)|0,false)
   }
  }
 }
 // Paint in small batches for internal shadows, then the sun-facing margins.
 for(const item of leafList)leaf(c,r,kind,...item,true)
}
const cache=[]
export function branches(species,small=false){
 const key=species+Number(small)*4
 if(cache[key])return cache[key]
 let side=small?336:640
 const ctx=surface(side*2)
 const tiles=[]
 for(let j=0;j<4;j++){
  const q=surface(side)
  q.scale(side,side);q.lineCap='round'
  const seed=382499+species*8777+j*8131
  if(species===3)needleSpray(q,seed,j%2===0)
  else drawSprig(q,species,seed,j===0||j===3)
  tiles.push(q.canvas)
  ctx.drawImage(q.canvas,side*(j%2),side*(j>>1))
 }
 const tex=texture(ctx);tex.anisotropy=2
 return cache[key]={tiles,map:tex}
}
let litter
export function fallenLeaves(){
 if(litter)return litter
 let c=surface(512),r=sequence(981731)
 for(let i=0;i<4;i++){
  const q=surface(256)
  leaf(q,r,i===3?2:i===2?1:0,128,186,145,.01,247,i===1?.79:.98)
  c.drawImage(q.canvas,(i%2)*256,(i>>1)*256)
 }
 return litter=texture(c)
}
export function autumnBlade(){
 const g=new T.PlaneGeometry(.103,.114)
 for(let i=0;i<4;i++)g.attributes.uv.setXY(i,g.attributes.uv.getX(i)*.5,.5+g.attributes.uv.getY(i)*.5)
 return g
}
