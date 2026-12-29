import {PI,sin,cos,box,block,cylinder,rand,isSolid} from './core.js'
import {tree,flowerbed} from './trees.js'
import {iron,quartz,frame,shell} from './architecture.js'
import {westUnits,southGarden} from './district.js'

// Only external massing for the low service buildings west of Wutong Avenue.
export function westernYards(){
 for(let [i,[x,z,w,d,h]] of westUnits.entries()){
  const o=frame(x,z),wall=h<=5?0xbbb9ad:0xaf8e74
  shell(o,w,d,h,wall,h<5?'ashlar':'brick')
  for(let j=0;j<4;j++){
   const f=o.side(w,d,j),L=j%2?d:w
   f.b(0,h-.04,.29,L+.9,.37,.96,0x898983)
   const n=Math.floor(L/4.45)
   for(let k=0;k<n;k++){
    const u=L*((k+.5)/n-.5)
    if(!j&&k===Math.floor(n/2)){
     f.b(u,1.57,.24,3.37,3.14,.39,0x686e70)
     f.b(u,3.32,.52,3.83,.26,1.27,quartz)
    }else{
     f.b(u,h-1.89,.09,2.59,1.92,.27,0xa9a597)
     f.win(u,h-1.85,.24,2.39,1.68,0x324952,3)
    }
   }
  }
  const a=w>d?0:PI*.5,slope=.125
  for(let j of [1,-1]){
   const width=Math.min(w,d),length=Math.max(w,d)
   box(x+sin(a)*j*width*.25,h+.25+width*slope/4,z+cos(a)*j*width*.25,length+1.23,.36,width*.52+.73,
    i>3?0xcccfc9:0xd8d5bb,[j*slope,a,0,'YXZ'])
  }
 }
 // A light folded shade roof above the small court.
 for(let z of [642,651]){
  for(let s of [-1,1])for(let j=-6;j<=6;j++){
   const t=j/6
   box(-575+t*1.51,7.42+(1-t*t)*1.38,z+s*1.72,1.65,.12,3.78,0xe6dcc6,[s*.24,0,-.3*t])
  }
 }
 for(let x of [-584,-566])for(let z of [638,655])cylinder(x,5.6,z,.11,3.11,iron)
}

export function pockets({bench,lamp}){
 // Shallow decorative bays. Colours and water levels are indicative.
 for(let [x,z,w,d] of southGarden){
  box(x,.075,z,w+.72,.15,d+.72,0xcec4af)
  box(x,.147,z,w,.079,d,0x389cb0,0,'g')
  for(let s of [-1,1]){
   box(x+s*(w/2+.09),.134,z,.34,.28,d+.49,0xc6bcac)
   box(x,.134,z+s*(d/2+.09),w,.28,.34,0xc6bcac)
  }
  block(x,z,w+.46,d+.46)
 }
 for(let j=0;j<6;j++){
  const x=-424+j*12
  flowerbed(x,433,4.54,1.59,j%2===1)
  tree(x,433,rand(6.3,8.46),j%2?0x798442:0x63783e,0,true)
  if(j!==5)bench(x+5.35,433,PI)
  if(j%2===0)lamp(x+3.12,433.54)
 }
 for(let j=0;j<3;j++){
  for(let i=0;i<2;i++){
   const x=-390+9*j,z=454+8*i
   bench(x,z,0);bench(x+3.57,z,0)
   flowerbed(x+1.79,z+1.86,5.58,1.01,true)
  }
 }
 for(let j=0;j<5;j++){
  let x=-347+j*4.88,z=389-j*3.38
  for(let d of [-8,0,8]){
   const a=x+d*.47,b=z+d*.88
   if(a< -355||isSolid(a,b,1.1))continue
   tree(a,b,6.02,0x78944c)
   box(a,.12,b,1.84,.24,1.84,0xae9d83,.52,'m',3)
  }
 }
 for(let i=0;i<4;i++){
  const z=-264-i*4.38
  for(let j=0;j<3;j++)tree(211.5+j*4.36,z,5.31+i*.24,0x9bb635,0,true)
 }
 for(let i=0;i<26;i++){
  const a=i*.181-.32
  const x=226+8.5*cos(a),z=-266+8.5*sin(a)
  if(z> -253)continue
  box(x,.38,z,1.67,.76,1.14,0x4a702f,-a-PI*.5,'m',1)
 }
 cylinder(226,.066,-266,5.28,.15,0xb9ac95,64)
 cylinder(226,.145,-266,3.42,.16,0xbdb9a5,64)
 for(let k=0;k<5;k++)for(let s of [-1,1]){
  const x=-318+s*(15+jitter(k)),z=-362+k*4.66
  if(k%2===0)tree(x,z,8.68+k*.25,0x5a7335,0,true)
  else bench(x,z,s*PI/2)
 }
 for(let s of [-1,1])for(let j=0;j<4;j++){
  const x=-314+s*(6.5+j*3.03)
  if(s===1||j<3)flowerbed(x,-349,1.97,2.1,j%2>0)
 }
}
function jitter(k){return k*k*.137}
