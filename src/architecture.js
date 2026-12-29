import {luminaire} from './beacons.js'
import {masonry} from './mineral.js'
import {glassLight,panelMaterial} from './optics.js'
// Building kit. A local frame makes recesses, trim, roofs and doors rotate
// with a wing, including along the diagonal streets at the south end.
import {T,PI,cos,sin,box,block,instance,label,rod,paint,register,vec,rand} from './core.js'
import {entryPath,groundShade} from './grounds.js'
export const porcelain=0xece9df, chalk=0xf6f5ed, limestone=0xe3d4bf,
 bronze=0x987b62, iron=0x485157, quartz=0xb8b6ae, navy=0x223946, zinc=0x9ba4a3,
 sienna=0xac6d56
register('brick',null,masonry(paint,'brick'))
register('ashlar',null,masonry(paint,'ashlar'))
// One plane per opening. Daylight, moving cloud reflections, shaded rooms,
// blind position and mullions stay legible in a close-up without extra meshes.
const sash=panelMaterial(paint(new T.MeshLambertMaterial(),'',glassLight(true)))
sash.defines={USE_UV:''}
register('window',new T.PlaneGeometry(1,1),sash)
export function frame(x,z,angle=0){
 const c=cos(angle),s=sin(angle)
 const pos=(u=0,v=0)=>[x+c*u+s*v,z-s*u+c*v]
 const sub=(u,v,a=0)=>frame(...pos(u,v),angle+a)
 function b(u,y,v,w,h,d,t,mat='m',q=0,turn=0){
  const [X,Z]=pos(u,v);box(X,y,Z,w,h,d,t,angle+turn,mat,q)
 }
 function win(u,y,v,w,h,t=navy,q=0){
  const [X,Z]=pos(u,v);instance('window',X,y,Z,w,h,1,t,angle,'window',q)
 }
 function sign(text,u,y,v,w,h,styles={}){
  const [X,Z]=pos(u,v);return label({text,x:X,y,z:Z,w,h,ry:angle,...styles})
 }
 function beam(u,y,v,U,Y,V,r,t,q=1,kind='c',mat='m'){
  const [X,Z]=pos(u,v),[a,o]=pos(U,V)
  rod(X,y,Z,a,Y,o,r,t,q,kind,mat)
 }
 function footprint(u,v,w,d,shade=true){
  const [X,Z]=pos(u,v)
  block(X,Z,w,d,0,angle)
  if(shade)groundShade(X,Z,w,d,angle)
 }
 function side(w,d,idx){
  return [()=>sub(0,d/2),()=>sub(w/2,0,PI/2),()=>sub(0,-d/2,PI),()=>sub(-w/2,0,-PI/2)][idx]()
 }
 return {x,z,angle,pos,sub,b,win,sign,beam,footprint,side}
}
export function shell(o,w,d,h,t=limestone,mat='ashlar',base=0){
 const {b}=o
 if(base===0){
  o.footprint(0,0,w,d)
  b(0,.37,0,w+.31,.74,d+.31,0x8b847c)
 }
 b(0,(h+base)/2,0,w,h-base,d,t,mat)
 b(0,h-.14,0,w+.29,.32,d+.29,0xc2bdb1)
 b(0,h+.036,0,w-.36,.102,d-.36,0x938f85)
 for(let s of [-1,1]){
  b(0,h+.35,s*(d*.5-.14),w,.72,.29,t)
  b(s*(w*.5-.14),h+.35,0,.29,.72,d,t)
  b(0,h+.736,s*(d*.5-.14),w+.18,.13,.45,quartz,'m',3)
  b(s*(w*.5-.14),h+.736,0,.45,.13,d,quartz,'m',3)
 }
}
export function roof(o,h,w,d,solar=true){
 const {b}=o
 const n=w>=50?2:1
 for(let i=0;i<n;i++){
  const X=n===1?0:(i-.5)*(w-17)
  b(X,h+1.41,-d*.235,8,2.73,5.4,0xc9bead,'ashlar',4)
  b(X,h+2.85,-d*.235,8.43,.22,5.83,porcelain,'m',4)
  for(let j=-1;j<=1;j++){
   b(X+j*1.85,h+.92,-d*.235+4,1.68,1.69,1.53,0xb8bfbb,'m',4)
   b(X+j*1.85,h+1.78,-d*.235+4,1.27,.086,1.27,0x4e565a,'m',4)
  }
 }
 if(!solar)return
 const count=Math.max(1,Math.floor((w-8)/3.32)),depth=Math.min(3,Math.floor(d/6))
 for(let j=0;j<depth;j++){
  const z=d*.47-2.04-j*2.55
  b(0,h+.23,z,count*3.32,.32,2.34,iron,'m',4)
  for(let i=0;i<count;i++){
   const [X,Z]=o.pos((i-(count-1)*.5)*3.32,z)
   box(X,h+.66,Z,3.22,.126,2.18,i%3?0x294b69:0x375876,[.219,o.angle,0,'YXZ'],'g',4)
  }
 }
}
export function entrance(o,title,width=10,high=4.6,accent=0x6b4538,extra='',canopySign=false){
 const {b,win,sign,beam}=o
 b(0,high/2,.2,width+.54,high,.45,iron)
 entryPath(o,width)
 const n=Math.ceil(width/1.52)
 for(let i=0;i<n;i++){
  const u=(i+.5-n/2)*width/n
  win(u,high*.486,.439,width/n-.069,high*.91,0x35576a)
  b(u+width*.5/n,high*.5,.47,.085,high,.096,0x98a4a5,'m',1)
  b(u,1.42,.487,width/n-.1,.067,.031,0xbbc1b8,'m',2)
  b(u+(i%2?-1:1)*width*.31/n,1.23,.56,.046,1.17,.06,0xd8d8ce,'m',2)
  for(let j of [.7,1.76])b(u+(i%2?-1:1)*width*.31/n,j,.525,.05,.06,.12,zinc,'m',2)
 }
 b(0,.088,1.1,width+.76,.176,1.65,quartz)
 b(0,high-.18,1.91,width+2.3,.24,4.17,0x92a8a8,'g')
 for(let s of [-1,1]){
  const X=s*(width*.5+.62)
  b(X,high/2,.21,.45,high,1.5,limestone,'ashlar')
  beam(X,high-.91,.26,X,high-.32,3.61,.041,zinc,1)
  b(X,high-.867,.22,.135,.21,.18,iron,'m',2)
 }
 for(let i=-2;i<=2;i++)b(i*width*.235,high-.34,1.85,.117,.21,4.28,iron,'m',1)
 for(let j of [-1,1]){
  const u=j*width*.274,[X,Z]=o.pos(u,2.77)
  luminaire(X,high-.43,Z,9.84)
  b(u,high-.39,2.77,1.24,.081,.254,iron,'m',2)
  b(u,high-.432,2.77,1.15,.038,.186,0xe9e7d5,'l',1)
 }
 b(0,high-.13,4,width+2.47,.4,.23,zinc)
 if(title){
  const z=canopySign?3.9:.67,up=canopySign?.201:0
  b(0,high+.72+up,z,width+1.45,1.53,.42,accent)
  if(canopySign)for(let s of [-1,1])b(s*width*.43,high+.103,z,.1,.32,.256,iron,'m',1)
  sign(title,0,high+.793+up,z+.224,width+.87,1.37,{ink:'#fff6db',extra,font:'600 '+(extra?102:122)+'px "Microsoft YaHei",sans-serif'})
 }
}
export function rail(o,w,y=1,z=0,h=.96){
 const {b}=o
 for(let k of [0,.46,1])b(0,y+h*k,z,w,.051,.052,k===1?0xc6b494:iron,'m',2)
 const n=Math.ceil(w/1.37)
 for(let j=0;j<=n;j++)b(w*(j/n-.5),y+h/2,z,.074,h+.12,.076,iron,'m',2)
}
export function curtain(o,w,h,n,f,base=0,tint=0x284b5b,depth=.12){
 const {b,win}=o
 b(0,base+h*.5,depth,w,h,.22,tint,'g')
 for(let j=0;j<=n;j++){
  const x=w*(j/n-.5)
  b(x,base+h*.5,depth+.19,.133,h,.23,zinc,'m',3)
  if(j<n)for(let k=0;k<f;k++)win(x+w/n*.5,base+h/f*(k+.5),depth+.144,w/n-.084,h/f-.125,tint,1)
 }
 for(let k=0;k<=f;k++){
  b(0,base+h*k/f,depth+.2,w,.205,.22,iron,'m',3)
  b(0,base+h*k/f-.087,depth+.34,w,.094,.21,zinc,'m',1)
 }
}
