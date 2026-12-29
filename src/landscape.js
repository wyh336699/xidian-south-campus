import {T,PI,tau,sin,cos,rand,pick,color,paint,scene,register,instance,surface,texture,box,cylinder,diskBlock,block,ball,rod,isSolid,within,mobile} from './core.js'
import {lawn,tintGround,inWater,onDoorstep} from './grounds.js'
import {sunTower,gardens,waters,westWalk} from './district.js'
import {evergreen} from './woodland.js'
import {pockets} from './courtyards.js'
import {trees,tree,inView} from './trees.js'

const greens=[0x50773a,0x6f903f,0x416f40,0x719237,0x456d45,0x657e39,0x935638,0x9d9a38,0x738633]
const spruce=[0x325649,0x3f6c54,0x345c4d,0x41694a,0x486c58]
const bushes=[0x3b632e,0x638638,0x427536,0x55762a,0x4b7740]
// Keep all paths and planted positions independent of the old cedar geometry.
function alignLayout(){
 for(let i=0;i<101*12;i++)rand()
}
function cedar(x,z,h=rand(9,15)){
 if(inView(x,z)||isSolid(x,z,1.35)||inWater(x,z)||!within(x,z))return
 const r=h*rand(.193,.245),leaves=pick(spruce),a=rand(0,tau)
 trees.push([x,z,h,leaves])
 evergreen(x,z,h,r,a)
 diskBlock(x,z,.22);tintGround(x,z,r*1.77,.69)
}
function bush(x,z,h,c=pick(bushes),w=h*1.6){
 if(isSolid(x,z,.24)||inWater(x,z))return
 if(onDoorstep(x,z,w*.39)){rand();if(h>1.2)rand();return}
 instance('le',x,h*.5,z,w,h*1.22,w*.94,c,rand(0,PI),'le',3)
 if(h>1.2)instance('le',x+.39,h*.41,z-.29,w*.9,h*.97,w*.9,color(c).multiplyScalar(.81),rand(0,PI),'le',1)
 tintGround(x,z,w*.93,.63)
}
function border(x,z,w,d,clr=0x406827){
 if(inView(x,z)&&w<3)return
 const n=Math.ceil(Math.max(w,d)/1.18)
 for(let i=0;i<n;i++){
  const u=(i+.5)/n-.5,X=x+(w>d?u*w:0),Z=z+(w>d?0:u*d)
  bush(X,Z,rand(.72,1.02),color(clr).multiplyScalar(rand(.9,1.2)),rand(2.01,2.38))
 }
}
// Varied understory along planted pathways, never over vehicle lanes.
function woodland(x,z,w,d,k,density=.23){
 for(let j=0;j<k;j++){
  let X=x+rand(-w/2,w/2),Z=z+rand(-d/2,d/2)
  if(!within(X,Z)||!lawn(X,Z)||inWater(X,Z)||isSolid(X,Z,1.91))continue
  if(rand()<density)cedar(X,Z,rand(8,15.8))
  else tree(X,Z,rand(7,15),pick(greens),rand()<.21,j%6===0)
  for(let i=0;i<3;i++){
   let u=X+rand(-3.61,3.61),v=Z+rand(-3.61,3.61)
   if(lawn(u,v)&&!inView(u,v))bush(u,v,rand(.63,2.11))
  }
 }
}
function medallion(){
 const c=surface(896)
 c.translate(448,448)
 function circle(r,colour,w=2){
  c.strokeStyle=colour;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()
 }
 for(let i=0;i<64;i++){
  c.rotate(tau/64)
  for(let k=0;k<6;k++){
   c.beginPath();c.arc(0,0,77+k*60,0,tau/64);c.arc(0,0,16+k*60,tau/64,0,true);c.closePath()
   c.fillStyle=(i+k)%2?'#c4beb0':'#cbc5b7';c.fill();c.lineWidth=.81;c.strokeStyle='#7c7567';c.stroke()
  }
  for(let j=0;j<2;j++){
   c.beginPath();c.arc(0,0,390+j*23,0,tau/64);c.arc(0,0,367+j*23,tau/64,0,true);c.closePath()
   c.fillStyle=(i+j)%2?'#675d55':'#b4aa9b';c.fill()
  }
  if(i%4===0){
   c.beginPath();c.moveTo(0,-51);c.lineTo(-28,-111);c.lineTo(0,i%8===0?-346:-252);c.lineTo(28,-111);c.closePath()
   c.fillStyle=i%8===0?'#958a74':'#ada491';c.fill()
   c.strokeStyle='#75675c';c.lineWidth=1.82;c.stroke()
  }
 }
 for(let r of [61,68,256,363,367,412,427,433])circle(r,'#736659',3.2)
 circle(447,'#a89e8f',27);circle(22,'#af9e80',44)
 const mat=new T.MeshLambertMaterial({map:texture(c),alphaTest:.45})
 register('mosaic',new T.PlaneGeometry(19.52,19.52).rotateX(-PI/2),mat)
 // Ground-level instancing uses a unit scale for a custom-sized plane.
 instance('mosaic',-7,.039,176,1,1,1,0xffffff,0,'mosaic',3)
}
function grove({bench,lamp}){
 medallion()
 for(let j=0;j<86;j++){
  const a=j*tau/86,X=cos(a),Z=sin(a)
  if(Math.abs(X)<.199||Math.abs(Z)<.135)continue
  for(let k of [24.3,34.8]){
   const u=-7+X*k,v=176+Z*k
   bush(u,v,rand(.78,1.27),j%21<9?0x39622a:0x50732c,2.72)
   const b=a+tau/86
   rod(u,.14,v,-7+k*cos(b),.14,176+k*sin(b),.138,0xb6a68c,3,'b')
  }
  if(j%3===0)tree(-7+X*29,176+Z*29,rand(7.5,10.8),pick(greens),0,true)
  if(j%9===2)lamp(-7+X*22,176+Z*22)
 }
 for(let i=0;i<123;i++){
  let a=i*2.399,r=rand(45.4,67)
  const X=-7+r*cos(a),Z=176+r*sin(a)
  if(Math.abs(X+7)<7||Math.abs(Z-176)<5||!lawn(X,Z))continue
  if(i%4===0)cedar(X,Z,rand(9,17))
  else tree(X,Z,rand(8.2,16.5),pick(greens),0,i%5===0)
  if(!inView(X,Z))bush(X+.6,Z,rand(1.2,2.1))
 }
 for(let j=0;j<4;j++)for(let s of [-1,1]){
  const a=j*PI/2+s*.526,r=21.51
  bench(-7+r*cos(a),176+r*sin(a),-a-PI/2)
 }
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){
   let x=-7+s*(25+j*12.8)
   for(let k of [-1,1])tree(x,176+9*k,rand(8.1,11.1),pick(greens),0,true)
  }
 }
}
function lakeside(){
 // Narrow, pale zig-zag walk through the wooded garden by B building.
 for(let i=1;i<westWalk.length;i++){
  const [x,z]=westWalk[i-1],[u,v]=westWalk[i],l=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
  const X=(x+u)*.5,Z=(z+v)*.5
  box(X,.027,Z,l+.51,.07,2.78,0xe7e4d8,a,'m',3)
  for(let s of [-1,1])box(X+s*1.36*sin(a),.067,Z+s*1.36*cos(a),l+.16,.075,.142,0xb2aca2,a,'m',3)
  const n=Math.max(2,Math.round(l/1.9))
  for(let j=1;j<n;j++)box(x+(u-x)*j/n,.065,z+(v-z)*j/n,.037,.011,2.63,0x8a887c,a,'m',1)
 }
 woodland(-442,117,174,63,mobile?118:190,.17)
 woodland(-647,124,91,26,33,.06)
 woodland(-629,42,95,27,32,.18)
 // A stony shoreline, intermittent reeds, grasses and a few water lilies.
 for(let lake of waters){
  for(let i=1;i<lake.length;i++){
   let [x,z]=lake[i-1],[u,v]=lake[i],l=Math.hypot(u-x,v-z)
   for(let j=.41;j<l;j+=rand(1.33,3.37)){
    let X=x+(u-x)*j/l,Z=z+(v-z)*j/l
    if(rand()<.41){
     const r=rand(.23,.83)
     instance('ball',X,.114,Z,r,r*.61,r*.83,pick([0x8b8371,0x948f83,0xaaa38e,0x7e796a]),rand(0,tau),'m',3)
    }else if(rand()<.6){
     for(let k=0;k<(mobile?4:8);k++){
      let dx=rand(-.4,.4),dz=rand(-.4,.4),h=rand(.38,1.01)
      rod(X+dx,.122,Z+dz,X+dx*1.57,h,Z+dz*1.57,.015,0x60803b,1,'b')
      if(k%3===0)rod(X+dx*1.57,h,Z+dz*1.57,X+dx*1.67,h+.13,Z+dz*1.67,.036,0x8c5c2d,1)
     }
     instance('le',X,.39,Z,1.55,.72,1.53,0x72903f,0,'le',3)
    }
    if(rand()<.17)for(let k=0;k<12;k++){
     const A=X+rand(-3.3,3.3),B=Z+rand(-3.3,3.3),r=rand(.14,.29)
     if(!inWater(A,B))continue
     cylinder(A,.116+rand(0,.009),B,r,.015,pick([0x5c8341,0x638a52,0x749957]),10,'m',1)
     if(k===4)ball(A,.194,B,.14,.106,.117,0xefc4c5,1)
    }
   }
  }
 }
 // Willows lean over the bank. A sparse trailing fringe is visible up close.
 for(let [x,z] of [[-476,149],[-445,146],[-383,152],[-508,137],[-575,114],[-658,119],[-664,35]]){
  if(isSolid(x,z,1.21))continue
  let h=rand(7.6,9.2)
  rod(x,0,z,x-.64,h*.54,z+1.31,.37,0x625443,3,'wood')
  diskBlock(x,z,.34);tintGround(x,z,6,.68)
  for(let i=0;i<9;i++){
   let a=i*tau/9,u=x-.68+cos(a)*3.74,v=z+1.31+sin(a)*3.74
   rod(x-.64,h*.48,z+1.31,u,h*.7,v,.125,0x635342,3,'wood')
   instance('le',u,h*.73,v,5.3,3.77,5.17,0x74943f,a,'le',3)
   for(let k=0;k<4;k++){
    let X=u+cos(a+k*.67-1)*1.76,Z=v+sin(a+k*.67-1)*1.76
    const len=rand(4.1,6.8),t=pick([0x738f3a,0x90a54b,0x84a451])
    for(let m=0;m<3;m++){
     const turn=a+(m-1)*1.09
     instance('trailing',X+.28*cos(turn),h*.705-len*.42,Z+.28*sin(turn),1.36,len*(1.-.089*m),1.27,t,turn,'trailing',1)
    }
   }
  }
 }
}
function courtside(){
 // Tree lines between sports groups and a clear gap at the gates.
 for(let [x,z,n,dx,dz] of [[-706,-187,18,8,0],[-707,-102,18,8,0],[-557,-251,19,0,8],[-710,-263,17,8,0],
  [-611,-167,8,0,6.35],[-598,-167,8,0,6.35],[-719,362,21,0,7],[-658,360,19,0,8],
  [-615,432,12,0,7],[-556,373,23,0,8],[-693,516,16,8,0],[-584,355,6,0,11],
  [336,453,9,0,6.4],[399,451,9,0,6.3],[341,515,8,7.6,0]]){
  for(let j=0;j<n;j++){
   if(j===Math.floor(n*.5))continue
   let X=x+dx*j,Z=z+dz*j
   if(!lawn(X,Z)||isSolid(X,Z,1.3))continue
   tree(X,Z,rand(7.4,13.6),pick(greens),j%3===0,j%5===0)
   if(j%3===0&&!inView(X,Z))bush(X+.84,Z+1.16,rand(.74,1.53))
  }
 }
}
function plantAvenues(){
 for(let s of [-1,1]){
  for(let j=0;j<21;j++){
   let X=-3+s*7.61,Z=-452+j*9.42
   if(Math.abs(Z+334)>4.6)cedar(X,Z,rand(9,16.7))
   if(j<20&&Math.abs(Z+329)>6.1)border(-3+s*4.13,Z+4.66,1,7.81,0x466b2c)
  }
  for(let i=0;i<6;i++){
   const x=432+16*i
   for(let k of [-1,1]){
    const z=73+s*(34+k*10.4)
    if(Math.hypot(x-460,z-73)<34.3)continue
    for(let j of [-1,1])border(x+6.07*j,z,1,16.31)
    border(x,z+7.83*s,11.7,1,0x416b32)
    for(let j of [-1,1])tree(x,z+4.67*j,rand(6.5,10),i%3?0x9dab4b:0xe3af35,1,true)
   }
  }
  for(let i=0;i<5;i++){
   const Z=-215+27*i
   for(let j of [-1,1])tree(s*47.6,Z+j*6.8,rand(8.4,12.6),pick(greens),1,true)
  }
 }
 for(let i=0;i<68;i++){
  const a=i*tau/68
  const [x,z]=sunTower
  if(i%3)tree(x+67*cos(a),z+59*sin(a),rand(8.5,15),pick(greens),0,i%2===0)
  if(i%4)tree(x+51*cos(a),z+45*sin(a),rand(7,11),pick(greens),0,i%7===0)
 }
 // Low mixed borders in front of the new buildings.
 for(let [x,z,w,d] of gardens){
  if(x===174.5&&z===195.7)continue
  let n=Math.ceil(Math.max(w,d)/1.63)
  for(let i=0;i<n;i++){
   const v=(i+.5)/n-.5,X=x+(w>d?w*v:0),Z=z+(w>d?0:d*v)
   if(!lawn(X,Z)||inView(X,Z))continue
   bush(X,Z,rand(.75,1.23),i%5?pick(bushes):0x883c37,2.28)
   if(i%6===2&&Math.min(w,d)>3)tree(X,Z,rand(5.21,7.34),pick(greens))
  }
 }
 woodland(-232,-125,243,155,134,.22)
 woodland(1,305,132,194,86,.33)
 woodland(398,285,36,145,46,.23)
 woodland(496,-198,79,58,43,.27)
 woodland(-155,355,89,214,77,.12)
 woodland(318,107,98,42,43,.23)
}
function groves(){
 const d=mobile?.54:1
 // The green strip follows the outer ring, leaving the east car park open.
 woodland(27,448,240,87,Math.floor(246*d),.17)
 woodland(74,539,179,61,Math.floor(132*d),.13)
 woodland(379,-305,87,157,Math.floor(156*d),.19)
 woodland(563,-116,84,196,Math.floor(191*d),.16)
 woodland(515,858,93,86,Math.floor(71*d),.11)
 woodland(-14,852,146,217,Math.floor(236*d),.16)
 woodland(-681,807,47,37,Math.floor(13*d),.24)
}
export function landscape(kit){alignLayout();grove(kit);lakeside();plantAvenues();courtside();pockets(kit);groves()}
