import {PI,tau,plan,cos,sin,box,rod,cylinder,block,sector,label,ball} from './core.js'
import {frame,shell,curtain,entrance,limestone,quartz,porcelain,iron,zinc,bronze} from './architecture.js'
import {tintGround} from './grounds.js'

// A different street elevation and rooftop silhouette for each dining hall.
function hood(o,y,n){
 const {b}=o
 b(0,y+.48,0,n*1.76+.5,.77,1.33,0x879598,'m',4)
 for(let i=0;i<n;i++){
  const [x,z]=o.pos((i+.5-n/2)*1.76,0)
  cylinder(x,y+1.03,z,.548,.67,0xb9c4c2,10,'m',4)
  cylinder(x,y+1.43,z,.686,.29,0xd3d6d1,10,'m',4)
  cylinder(x,y+1.59,z,.48,.056,0x43484b,10,'m',4)
 }
}
function lintel(o,width,h,tint){
 const {b}=o
 b(0,h-.06,.52,width+.95,.61,1.48,tint,'ashlar')
 b(0,h+.32,.59,width+1.12,.17,1.74,0xe0dfd6)
 b(0,h-.44,.69,width+1.29,.17,1.51,0x5d6364,'m',3)
}
function windowBay(o,u,y,W,H){
 const {b,win}=o
 b(u,y,.064,W+.27,H+.25,.25,0x4a4d4b)
 win(u,y,.202,W,H,0x345165)
 const n=Math.ceil(W/1.5)
 for(let j=1;j<n;j++){
  const x=u+W*(j/n-.5)
  b(x,y,.26,.075,H,.127,0xb1b8b4,'m',1)
 }
 b(u,y+.446,.28,W,.074,.136,0xa3afaf,'m',3)
 b(u,y-H/2,.26,W+.41,.136,.471,quartz,'m',3)
}
function haitang(o,W,D,title){
 const h=11.74
 shell(o,W,D,h,0x985b47,'brick')
 for(let i=0;i<4;i++){
  const side=o.side(W,D,i),{b}=side,L=i%2?D:W,n=i%2?13:8
  const gap=L/n
  for(let j=0;j<n;j++){
   const x=(j+.5-n/2)*gap
   for(let k=0;k<3;k++){
    if(!k&&Math.abs(x)<10)continue
    windowBay(side,x,2.05+k*3.81,gap-.89,2.31)
    b(x,3.68+k*3.81,.071,gap,.28,.21,0x9d7a6c,'ashlar')
   }
   const u=x-gap*.5
   b(u,h*.5,1.99,.66,h,.86,0xdedace,'ashlar')
   b(u,.34,1.99,.77,.68,.98,0x8e8880)
   b(u,h-.62,1.33,.67,.92,2.44,0xe3ddd0)
   side.footprint(u,1.99,.7,.9)
  }
  b(0,h-.38,1.25,L+4.88,.411,2.92,0xb0ada4)
  b(0,h+.08,2.51,L+5.24,.71,.38,0xe7e2d7)
  b(0,h+.48,2.57,L+5.41,.12,.49,0x989789)
  if(i!==2)entrance(side.sub(0,.16),i?'':title,12.71,3.42,0x70382c,'HAITANG')
 }
 // Rounded canopy corners and a raised, open roof court.
 for(let a of [-1,1])for(let b of [-1,1]){
  const [x,z]=o.pos(a*(W*.5-9),b*(D*.5-9)),q=Math.atan2(b,a)
  sector(x,h+.23,z,9.61,10.23,-q-PI*.25,-q+PI*.25,.88,0xbcb8ae,18)
 }
 for(let s of [-1,1]){
  o.b(s*12.6,h+1.85,0,7.26,3.7,43,0xb27b66,'brick')
  o.b(0,h+1.85,18*s,19.4,3.7,7,0x986f5c,'brick')
  for(let k=-5;k<=5;k++)o.b(s*16.31,h+1.74,k*3.65,.06,1.66,1.73,0x34434b,'g',4)
  o.b(s*12.6,h+3.76,0,7.81,.39,43.28,quartz)
  o.b(0,h+3.76,18*s,19.79,.39,7.26,quartz)
  hood(o.sub(6.06*s,31*s),h,9)
  hood(o.sub(-8*s,30*s),h,5)
 }
 o.b(0,h+.21,0,18.2,.28,29.49,0x524945)
}
function zhuyuan(o,W,D,title){
 const h=14.61
 shell(o,W,D,h,0xc5c4bc,'ashlar')
 for(let i=0;i<4;i++){
  const side=o.side(W,D,i),{b}=side,L=i%2?D:W
  lintel(side,L,h,0xc8c8bc)
  if(i%2){
   curtain(side.sub(0,.07),D*.58,h-1.6,9,3,.4)
   for(let s of [-1,1]){
    b(s*D*.307,h*.5,.84,2.43,h+.5,1.97,zinc,'ashlar')
    for(let k=-2;k<=2;k++)for(let j=0;j<6;j++)b(s*(D*.41+k*1.18),4.72+j*1.43,.12,.52,.46,.24,0x35424a)
   }
   entrance(side,'',11.31,3.81)
   continue
  }
  for(let u of [-W*.397,W*.397]){
   curtain(side.sub(u,.14),15.94,11.02,7,3,1.32)
   b(u,9.29,.61,18.61,1.19,.48,0xabaeab,'ashlar')
   b(u,5.43,.61,18.61,.78,.46,0xadaeaa,'ashlar')
   entrance(side.sub(u,.46),'',10.96,4.12)
  }
  const w=W*.6
  for(let j=-4;j<=4;j++){
   const x=w*j/9
   windowBay(side,x,6.35,w/9-.46,2.92)
   windowBay(side,x,10.5,w/9-.46,2.98)
   b(x,2.13,.11,w/9-.34,4.28,.32,0x293e41,'g')
   b(x,1.95,.34,w/9-.58,3.29,.14,0x29475a,'g',3)
   b(x,3.88,.49,w/9-.28,.79,.22,[0x34696c,0x307b92,0x9f4640,0x944737][(j+6)%4])
   b(x,4.49,.72,w/9,.144,1.59,0xbcbcb4)
  }
  for(let j=0;j<=9;j++){
   const x=(j/9-.5)*w
   b(x,h*.5,1.6,.69,h,.94,0xbcbeb7,'ashlar')
   b(x,1.51,1.63,.77,3.02,1.03,0x828a87)
   side.footprint(x,1.6,.7,.91)
  }
  for(let y of [4.57,8.47,12.58])b(0,y,1.09,w+.4,.21,1.97,0xc9cfc9)
  b(0,13.46,1.15,w+1.57,.6,1.28,0xaab0ae)
  if(!i)entrance(side.sub(0,1.59),title,16.84,4.2,0x27616b,'ZHUYUAN')
 }
 for(let s of [-1,1]){
  o.b(s*42,h+.68,0,18.94,1.32,43.5,0x9a9992)
  for(let j=0;j<7;j++)hood(o.sub(s*42,(j-3)*5.98),h+1.37,7)
 }
 o.b(-12,h+1.3,-14.15,25.7,2.59,9.5,0xd8d6cd)
 o.b(-12,h+2.69,-14.15,26.12,.29,9.8,porcelain)
 for(let j=-12;j<=12;j++)o.b(j*2.35,h+.7,20.08,.35,1.41,6.3,0xc4c8c3,'m',4)
}
function dingxiang(o,W,D,title){
 const h=14.39
 shell(o,W,D,h,0xa5a3a0,'ashlar')
 for(let i=0;i<4;i++){
  const side=o.side(W,D,i),{b}=side,L=i%2?D:W
  const n=10,dx=L/n
  for(let j=0;j<n;j++){
   const u=(j+.5-n/2)*dx
   if(i%2===0&&Math.abs(u)<14)continue
   for(let k=0;k<3;k++)windowBay(side,u,2.33+k*4.5,dx*(i%2?.63:.75),2.36)
  }
  if(i%2===0){
   const f=side.sub(0,.32)
   curtain(f,29,12.41,15,3,.7)
   for(let k=-2;k<=2;k++){
    const u=dx*k
    b(u,7.31,1.69,.89,14.47,1.84,0xc5c4bf,'ashlar')
    side.footprint(u,1.69,.94,1.86)
   }
   b(0,9.11,.91,29.28,.51,1.54,0xc4c3bc)
   b(0,13.39,1.37,29.27,.89,2.86,0xbdbcb6)
   entrance(side.sub(0,1.84),title,16,4.6,0x643b30,'DINGXIANG')
  }
  if(i===1)entrance(side,'',10,3.78)
  for(let s of [-1,1]){
   const u=s*(L/2-2.1)
   b(u,7.02,.46,2.65,14.57,1.21,0xc5c5bf,'ashlar')
   b(u,7.65,1.1,.57,12.48,.08,0x293b42,'g')
   b(u,7.74,1.18,.078,12.41,.14,zinc,'m',3)
  }
  lintel(side,L,h,0xada9a1)
 }
 for(let i=-21;i<=21;i++)o.b(i*1.52,h+.121,0,.085,.082,D-.6,0xc4bbb0,'m',4)
 for(let j=-1;j<2;j++)hood(o.sub(17,21.6+j*2.53),h,12)
 for(let j=-1;j<2;j++)hood(o.sub(-17,17+j*2.61),h,8)
 for(let j=-1;j<2;j++)o.b(14+j*3.76,h+1.34,13,3.53,2.67,7.33,0x4a5156,'m',4)
 o.b(-18,h+1.66,25,12,3.32,9,0xb9b8ad)
}
export function dining(){
 for(let [id,build] of [[7,dingxiang],[11,zhuyuan],[34,haitang]]){
  const [name,[x,z,w,d]]=plan.buildings[id]
  build(frame(x,z),w-1,d-1,name)
 }
}
