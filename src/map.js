import {T,PI,tau,cos,sin,vec,clamp,plan,surface,camera} from './core.js'
import {roads,lake} from './grounds.js'
import {route} from './route.js'
import {trees} from './trees.js'
import {places,mapLabels} from './places.js'
const $=s=>document.querySelector(s)
let atlas,g,ctx,hud,last=0
export function buildMap(visit){
 atlas=surface(2048)
 let c=atlas
 function poly(p,fill,w=0,close=true){
  c.beginPath();for(let [x,z] of p)c.lineTo(x,z)
  if(close)c.closePath()
  if(w){c.lineWidth=w;c.strokeStyle=fill;c.stroke()}else{c.fillStyle=fill;c.fill()}
 }
 function disc(x,z,r,bg){c.fillStyle=bg;c.beginPath();c.arc(x,z,r,0,tau);c.fill()}
 function rect(x,z,w,h,c0){c.fillStyle=c0;c.fillRect(x-w/2,z-h/2,w,h)}
 c.translate(1024,768)
 c.lineCap=c.lineJoin='round'
 rect(0,256,2048,2048,'#bdcec4')
 for(let i=-1000;i<=1200;i+=55){rect(i,0,1,2600,'#c4d3cc');rect(0,i,2048,1,'#c4d3cc')}
 poly(plan.boundary,'#a3bfb2',12);poly(plan.boundary,'#bad3ae')
 for(let [n,k,b,p] of plan.areas){
  if(k==='park'||k==='wood')poly(p,'#93bc95')
  if(k==='pitch'||k==='swimming_pool')poly(p,k==='pitch'?'#65b292':'#52acc3')
 }
 rect(0,-119,141,221,'#f0e9d3')
 for(let r of roads)poly(r.p,r.walk?'#f1f0d8':'#fbf9ef',r.w+(r.walk?.4:3.5),false)
 for(let s of [-1,1])for(let i=0;i<5;i++)rect(s*35,-215+i*27,33,22,'#8db887')
 for(let [x,z,h] of trees)disc(x,z,4.1,'#679c7577')
 for(let [x,z] of [[-639,-366],[-647,262]]){
  c.beginPath();c.roundRect(x-44,z-87,88,174,43);c.fillStyle='#b37156';c.fill()
  c.beginPath();c.roundRect(x-34,z-77,68,154,33);c.fillStyle='#559879';c.fill()
  c.lineWidth=1.75;c.strokeStyle='#eef6db';c.strokeRect(x-28,z-50,56,100)
  rect(x,z,56,1.8,'#eef6db')
 }
 poly(lake,'#54abc7')
 for(let [i,[name,b,p]] of plan.buildings.entries()){
  if(i===32||i===16||i===5||i===60)continue
  c.save();c.translate(1,3);poly(p,'#859987');c.restore()
  poly(p,'#c4a58d',2);poly(p,'#ead0ae')
 }
 for(let s of [-1,1])rect(42*s,-2,56,31,'#e6c9a5')
 rect(-214,124,132,38,'#e5c6a4');rect(-270,125,20,74,'#e5c6a4')
 for(let i=0;i<3;i++)rect(-234+36*i,124,19,74,'#e5c6a4')
 rect(-116.6,104,37,34,'#e5c6a4');rect(-131,153,43,11,'#e5c6a4')
 disc(-135,124,19,'#fff7e9');disc(-135,124,14,'#b28b68')
 rect(478,437,92,44,'#e5c6a4');rect(477,496,103,59,'#e5c6a4')
 c.beginPath();c.moveTo(0,-27);c.arc(0,-27,54,-2.67,-.47);c.closePath();c.fillStyle='#f8f5eb';c.fill()
 for(let i=0;i<5;i++){c.beginPath();c.arc(0,-27,25+i*7,-2.67,-.47);c.strokeStyle='#ae9b83';c.stroke()}
 for(let r of [48,29,20])disc(488,347,r,r===29?'#a58154':'#f2d08d')
 disc(-325,235,26,'#94a4a3');disc(-325,235,19,'#c4d3bd')
 rect(-16,27,12,13,'#456175')
 disc(-7,183,35,'#f6f5df');disc(-7,183,26,'#87af80')
 rect(-3,-354,38,208,'#eee9da')
 rect(175,291,83,89,'#c6d4ac')
 g=$('#mini').getContext('2d');ctx=$('#campus').getContext('2d')
 hud=$('#near')
 for(let [i,p] of places.entries()){
  const btn=document.createElement('button')
  btn.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span>'+p[0]+'<svg><use href="#jump"/></svg>'
  btn.onclick=()=>visit(i);btn.dataset.id=i
  $('#directory').appendChild(btn)
 }
 for(let [i,x,z] of mapLabels){
  let btn=document.createElement('button')
  btn.className='pin'+(i>=21&&i<=28?' minor':'')
  btn.textContent=places[i][7]
  btn.dataset.id=i;btn.onclick=()=>visit(i)
  $('#markers').appendChild(btn)
 }
}
function arrow(c,x,y,ang,s){
 c.save();c.translate(x,y);c.rotate(-ang)
 c.scale(s,s)
 let k=c.createRadialGradient(0,0,5,0,0,70)
 k.addColorStop(0,'#e1912bb3');k.addColorStop(1,'#e1912b00')
 c.beginPath();c.moveTo(0,0);c.arc(0,0,70,-2.13,-1.01);c.fillStyle=k;c.fill()
 c.beginPath();c.moveTo(0,-13);c.lineTo(9,9);c.lineTo(0,5.8);c.lineTo(-9,9);c.closePath()
 c.fillStyle='#e9662a';c.strokeStyle='white';c.lineWidth=2.4;c.lineJoin='round';c.shadowColor='#071c2a66';c.shadowBlur=6;c.stroke();c.fill();c.restore()
}
function path(ctx,x0,z0,f){
 if(route.goal<0)return
 ctx.beginPath()
 for(let [x,z] of route.points)ctx.lineTo(x0+x*f,z0+z*f)
 ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=10;ctx.strokeStyle='#fff';ctx.stroke()
 ctx.lineWidth=6;ctx.strokeStyle='#008b83';ctx.stroke()
}
export function fullMap(x,z,yaw,k,wide=z>588||z<-505||x<-745||x>640){
 const scale=wide?.642:1,ox=wide?761:773,oz=wide?362:526
 ctx.fillStyle='#bdcec4';ctx.fillRect(0,0,1445,1165)
 ctx.drawImage(atlas.canvas,ox-1024*scale,oz-768*scale,2048*scale,2048*scale)
 path(ctx,ox,oz,scale)
 const px=x*scale+ox,pz=z*scale+oz
 arrow(ctx,clamp(px,21,1424),clamp(pz,21,1144),yaw,wide?1.78:2.1)
 const panel=$('.mapPanel'),swap=$('#extent')
 panel.classList.toggle('overview',wide)
 swap.textContent=wide?'放大核心区':'查看全校'
 swap.onclick=()=>fullMap(x,z,yaw,k,!wide)
 for(const [i,a,b] of mapLabels){
  const pin=$('.pin[data-id="'+i+'"]')
  pin.style.left=(ox+a*scale)/14.45+'%'
  pin.style.top=(oz+b*scale)/11.65+'%'
 }
 for(let b of document.querySelectorAll('[data-id]'))b.classList.toggle('here',Number(b.dataset.id)===k)
 $('#directory .here')?.scrollIntoView({block:'nearest'})
}
export function minimap(x,z,yaw,t,k){
 if(t-last<.052)return
 last=t
 const scale=camera.position.y>35?3.2:1.38,u=scale*180
 g.fillStyle='#b8cdbf';g.fillRect(0,0,360,360)
 g.drawImage(atlas.canvas,x+1024-u,z+768-u,2*u,2*u,0,0,360,360)
 g.save();g.translate(180,180)
 for(let [i,a,b] of mapLabels){
  let X=(a-x)/scale,Z=(b-z)/scale,r=Math.hypot(X,Z)
  if(r>143||r<31||i>=21&&scale>2)continue
  g.fillStyle='#233931';g.strokeStyle='#fffaf2d9';g.lineWidth=4.3;g.lineJoin='round'
  g.font='bold 21px "Microsoft YaHei", sans-serif';g.textAlign='center'
  g.strokeText(places[i][7],X,Z+6);g.fillText(places[i][7],X,Z+6)
 }
 g.restore()
 path(g,180-x/scale,180-z/scale,1/scale)
 arrow(g,180,180,yaw,2.1)
 hud.textContent=places[k][0]
}
