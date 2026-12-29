import {PI,tau,cos,sin,box,rod,block,cylinder,diskBlock,label,pick,vec} from './core.js'
import {frame,shell,roof,entrance,rail,curtain,porcelain,chalk,limestone,iron,navy,zinc,bronze} from './architecture.js'
import {waveArt} from './netart.js'
import {footprints} from './district.js'
import {tintGround} from './grounds.js'
// Terminal bays flare outward on the upper storey. The black recessed base
// and continuous canopy visually separate the pool from the adjacent museum.
function pool(){
 const [x,z,w,d]=footprints[33][0],o=frame(x,z),H=21.6
 shell(o,w,d,H,0x334049,'m')
 for(let i=0;i<4;i++){
  const f=o.side(w,d,i),{b,win}=f,W=i%2?d:w,N=Math.round(W/2.52),pitch=W/N
  b(0,4.38,.55,W+2,.79,1.89,0x38454a)
  b(0,4.73,.93,W+2,.147,2.67,zinc)
  for(let k=0;k<N;k++){
   const u=pitch*(k+.5-N/2)
   for(let j of [-1,1]){
    const v=u+j*pitch*.25
    win(v,2.13,.062,pitch*.5-.078,4,0x325866)
    b(v+pitch*.25,2.06,.13,.077,4.12,.25,0x35444d,'m',1)
   }
   b(u,3.49,.16,pitch,.115,.17,iron,'m',3)
   b(u,12.92,.11,pitch-.06,16.65,.34,k%2?0x203b4b:0x263c4a,'g')
   for(let j=0;j<4;j++)b(u,6+j*3.88,.28,pitch,.086,.09,zinc,'m',1)
   // Faceted aluminium cladding, deeper on the entry side
   const reveal=i===1&&k>8&&k<15
   const top=H+.62,base=reveal?9.52:5.11,h=top-base
   b(u,(base+top)*.5,.79,pitch*.57,h,1.43,0xc4a886)
   b(u-.25,(base+top)*.5,1.47,pitch*.465,h,.57,0xdcc8a7,'m',0,-.16)
   b(u+.46,(base+top)*.5,1.16,.47,h,.94,0xa98c70,'m',3,.32)
   b(u-.81,(base+top)*.5,1.34,.084,h,1,0x817466,'m',1)
   for(let y=top-2.89;y>base;y-=2.89)b(u-.25,y,1.757,pitch*.448,.055,.04,0x9b886d,'m',1,-.16)
   b(u-.25,top+.068,1.05,pitch*.56,.26,1.67,porcelain)
  }
  b(0,H+.51,.27,W+1.3,.39,1.6,zinc)
  if(i===1){
   entrance(f.sub(-.62,1.18),'终 南 游 泳 馆',13,5.18,0x293d48,'ZHONGNAN NATATORIUM')
   b(0,4.54,3.54,W+.72,.38,7.47,0xd3d1c8)
   b(0,4.29,6.76,W+.81,.43,.76,0x7c8080)
   for(let s of [-1,1]){
    rail(f.sub(18*s,6.92),18,4.71,0)
    for(let j=0;j<4;j++){
     const u=s*(9+6.5*j)
     b(u,2.15,5.71,.41,4.3,.42,0xb1aba0)
     f.footprint(u,5.71,.42,.42,false)
     b(u,4.21,3.25,.29,.41,6.38,0x686e71,'m',1)
    }
   }
  }
  if(i===0){
   entrance(f.sub(0,.55),'终南游泳馆',12,3.69,0x344c52)
   b(0,12.14,1.91,26.2,4.15,.43,0xccb194,'ashlar')
   f.sign('终 南 游 泳 馆',0,12.21,2.136,22.87,3.39,{ink:'#59392b',font:'bold 143px KaiTi,serif'})
  }
 }
 for(let s of [-1,1]){
  box(x,H+.75,z+s*d*.25,w+1.24,.38,d*.502,0xe7ebe8,[s*.017,0,0])
  for(let j=0;j<=48;j++)box(x+(j-24)*2.11,H+.953,z+s*d*.25,.077,.129,d*.502,0xa4aeaf,[s*.017,0,0],'m',4)
 }
 o.b(0,H+1.24,0,w+1.54,.19,.79,0xcbd3d1)
 for(let i=-4;i<=4;i++){
  o.b(i*9,H+1.31,-d*.4,6.9,.32,1.75,0x849ca7,'g',4)
  for(let s of [-1,1])o.b(i*9,H+1.41,-d*.4+s*.85,7.01,.31,.19,zinc,'m',4)
 }
}
// Hospital: four floors with a two-storey northern bar set back above a
// lower outpatient podium, roof planting and a distinct emergency entrance.
function hospital(){
 const [x,z,w,d]=footprints[38][0],o=frame(x,z)
 shell(o,w,d,8.32,0xf4e8de)
 const upper=o.sub(0,-6.9)
 shell(upper,w-2.48,15.95,16.62,0xbd8a75,'brick',8.32)
 roof(upper,16.62,w-3,15.95,true)
 for(let i=0;i<4;i++){
  const f=o.side(w,d,i),F=upper.side(w-2.48,15.95,i),W=i%2?d:w
  const n=i%2?8:14,step=(W-4)/n
  for(let k=0;k<n;k++){
   const u=(k+.5-n*.5)*step
   for(let j=0;j<2;j++){
    f.win(u,2.33+j*4.13,.1,step*.52,2.46,0x2d4e5e)
    f.b(u,1.02+j*4.11,.18,step*.56,.14,.47,0xbfb9b0,'m',3)
   }
   if(k%4===1)f.b(u-step*.5,4.15,.083,.082,8.1,.16,zinc,'m',1)
  }
  for(let s of [-1,1])f.b(s*(W*.5-1.32),4.32,.13,2.66,8.7,.54,0xc49581,'brick')
  const N=i%2?3:12,span=((i%2?16:w-2.48)-5.21)/N
  for(let k=0;k<N;k++){
   const u=(k+.5-N/2)*span
   F.b(u,12.61,.14,span*.715,7.33,.36,0xf2e7db)
   for(let j=0;j<2;j++){
    F.win(u,10.52+j*4.03,.34,span*.65,2.56,0x305362)
    F.b(u,9.21+j*4.03,.36,span*.7,.18,.61,quartzTone,'m',3)
   }
  }
 }
 for(let i=-5;i<=5;i++){
  o.b(i*4.72,8.61,8.92,4.54,.36,9.36,0x738856)
  o.b(i*4.72,8.9,14.15,4.81,.43,.69,0xc5b8a8)
 }
 const entry=o.sub(8,d*.5)
 entrance(entry,'',15.52,4.01)
 entry.b(0,4.63,1.03,16.6,1.55,.38,0xede5db)
 entry.sign('西安电子科技大学校医院',0,4.62,1.245,15.4,1.37,{ink:'#a83335'})
 entrance(o.sub(-17,d*.5),'急 诊',6.1,3.36,0xba3e37)
 entry.b(-10,6.53,.5,3.61,4.96,.9,porcelain)
 entry.b(-10,7.08,1.02,2.39,.74,.14,0xbb2e34)
 entry.b(-10,7.08,1.05,.74,2.39,.13,0xbb2e34)
 o.sign('校 医 院',2,15.13,1.56,12.44,2.04,{bg:'#f8f2eb',ink:'#a82c31',font:'bold 145px KaiTi,serif'})
}
const quartzTone=0xb5b7b2
function cyber(){
 const H=46.12
 function screen(o,w,h,base=0){
  const {b}=o
  b(0,base+h/2,.94,w,h,.18,0x253038,'g')
  for(let i=0;i<h/.37;i++){
   const y=base+(i+.5)*.37
   b(0,y,1.12,w,.089,.31,0xb3aa9d,'m',3)
  }
  for(let j=-Math.floor(w/3.8);j<=Math.floor(w/3.8);j++)b(1.89*j,h/2+base,1.04,.055,h,.17,0x747477,'m',1)
 }
 function facade(q,W,h=H,base=0,n=12,focus=false){
  const {b,win}=q,count=Math.max(2,Math.round(W/3.35)),step=W/count,fh=(h-base)/n
  b(0,(h+base)*.5,.065,W,h-base,.19,0x2c4048,'g')
  for(let i=0;i<count;i++){
   const X=(i+.5-count/2)*step,axis=focus&&Math.abs(X)<6
   b(X-step*.5,(h+base)*.5,.425,axis?.23:.69,h-base,.93,axis?0x6a7478:0xccab89)
   for(let j=0;j<n;j++){
    const Y=base+fh*(j+.51)
    win(X,Y,.17,step-.56,fh*.81,axis?0x263949:0x31444c,3)
    b(X,Y,.209,.09,fh*.8,.109,0x3d5057,'m',1)
   }
  }
  for(let j=0;j<=n;j++){
   b(0,base+fh*j,.556,W+.44,.55,1.29,j===3||j===n?0xd9c4ad:0xc5a181)
   b(0,base+fh*j-.28,.42,W+.53,.134,1.38,0x7d6d60,'m',3)
  }
  b(0,h+.39,.3,W+.42,.41,1.1,0xdfcfbe)
 }
 for(let [i,[x,z,w,d]] of footprints[12].entries()){
  const o=frame(x,z)
  if(i===5){
   shell(o,w,d,18.63,0x964846,'brick')
   o.b(0,3.67,0,w+1.1,7.37,d+1.1,0xb49773,'ashlar')
   entrance(o.side(w,d,3).sub(0,.54),'会议中心',12.6,4.09,0x744d3e,'CONFERENCE CENTER')
   for(let side=0;side<4;side++){
    const f=o.side(w,d,side),W=side%2?d:w
    f.b(0,7.46,.41,W+.91,.26,.86,0xc6b59f)
    f.b(0,18.05,.042,W+.08,.27,.19,0xb9907d)
    for(let j=-Math.floor(W*.5/4.41);j<=Math.floor(W*.5/4.41);j++){
     if(side===3&&Math.abs(j)<2)continue
     f.b(j*4.41,3.75,.568,1.39,5.65,.15,0x473e33)
     f.win(j*4.41,3.85,.678,1.12,5.16,0x1b3744)
     f.b(j*4.41,1.19,.719,1.46,.29,.32,0xdbc9b2)
    }
    for(let j=-Math.floor(W/3);j<=Math.floor(W/3);j++)f.b(1.44*j,12.61,.035,.06,9.72,.062,0x834442,'m',1)
   }
   for(let j=0;j<8;j++)o.b(0,19.36,(j-3.5)*2.66,w-.93,.38,.59,iron,'m',4)
   continue
  }
  const height=i===3?44.35:H
  shell(o,w,d,height,0xa4826a)
  roof(o,height,w,d,false)
  o.b(0,height+.45,0,w-1.7,.22,d-1.5,0xdedbd2,'m',4)
  for(let s of [-1,1]){
   const side=w>d?o.sub(0,s*(d*.5-2)):o.sub(s*(w*.5-2),0,PI/2),L=Math.max(w,d)-3.5
   for(let a of [height+.96,height+3.04])side.b(0,a,0,L,.36,.42,0xc9b398,'m',4)
   for(let j=0;j<=L/3.37;j++)side.b(j*3.37-L*.5,height+1.93,0,.47,2.62,.42,0xc8ab86,'m',4)
  }
  for(let side=0;side<4;side++){
   if(i===2&&side===2||i===3&&!(side%2))continue
   const W=side%2?d:w
   facade(o.side(w,d,side),W,height,0,12,W>38)
  }
  if(i===0||i===1){
   const s=i?1:-1
   screen(o.side(w,d,2).sub(s*(w*.5-4.88),0),9.82,H*.667)
   screen(o.side(w,d,i?3:1),d,H*.667)
   screen(o.side(w,d,2).sub(-s*17,0),6.6,H*.94)
   for(let j=-7;j<8;j++)if(Math.abs(j)<=3||Math.abs(j)===6){
    let f=o.side(w,d,2).sub(j*w/16+1.14,0)
    for(let k=0;k<12;k++)for(let a=0;a<14;a++)f.b(0,k*H/12+.49+a*.225,.64,.715,.066,.47,0xbf9f7f,'m',1)
   }
  }
  if(i===4)entrance(o.side(w,d,0).sub(0,1.26),'网络空间安全创新研究大楼',19.3,4.64,0x73523f,'CYBER SECURITY')
 }
 // The big portal faces north, towards the main ceremonial axis.
 const bridge=frame(174.5,232),base=H*8/12
 shell(bridge,34,27,H,0xb99c7e,'ashlar',base)
 for(let side of [0,2])facade(bridge.side(34,27,side),34,H,base,4)
 // Exposed triangulated underside of the skybridge.
 for(let j=-4;j<=4;j++){
  bridge.b(j*4.14,base-.17,0,.41,.47,27.1,0xd6bd9d)
  for(let k=-3;k<=3;k++){
   const v=k*3.81,u=j*4.14
   bridge.beam(u,base-2.14,v,u,base-.11,v+1.91,.125,0xe0ceb4,3)
   bridge.beam(u,base-2.14,v,u,base-.11,v-1.91,.125,0xe0ceb4,3)
   if(j<4)bridge.beam(u,base-2.14,v,u+4.14,base-2.14,v,.127,0xd6b78f,3)
  }
  bridge.b(j*4.14,base-2.17,0,.28,.28,24.32,0xe1c3a0)
 }
 portal()
 waveArt()
 const sx=175,sz=297
 cylinder(sx,3.42,sz,21,6.84,0x9b816a,64)
 cylinder(sx,5.92,sz,21.44,2.22,0x304452,64,'g')
 cylinder(sx,7.31,sz,22,.55,0xf4ebdb,64)
 cylinder(sx,7.71,sz,17,.36,0xb8b1a6,64)
 diskBlock(sx,sz,21)
 for(let i=0;i<48;i++){
  const a=i*tau/48
  box(sx+21.38*cos(a),3.65,sz+21.38*sin(a),.5,7.26,.45,0xd5b897,-a)
 }
 for(let s of [-1,1]){
  const x=175+31*s
  for(let i=-3;i<=3;i++)box(x,3.22,297+i*8.46,.49,6.45,.52,0xccb399)
  box(x,6.51,297,8,.42,59,0xc3b09b)
  rail(frame(x+3.82*s,297,PI/2),57,6.78,0)
 }
}
function portal(){
 const x=174.5,z=228.6,o=frame(x,z),front=frame(x,216.05,PI)
 shell(o,30.6,25.1,4.62,0x3e494f,'m')
 curtain(front,30.1,4.48,21,2,0,0x173940)
 front.b(0,1.81,.56,9.28,3.62,.28,0x12222c)
 for(let k=-3;k<=3;k++){
  front.b(k*1.52,1.83,.75,.092,3.64,.19,0x6b767b)
  if(k!==3){
   front.win((k+.5)*1.52,1.86,.74,1.4,3.47,0x16303b)
   front.b((k+.5)*1.52,1.55,.887,1.41,.097,.027,0x9b3634)
   front.b(k*1.52+(k%2?.19:1.33),1.44,.91,.042,.61,.07,0xbba58b)
  }
 }
 for(let j=-10;j<=10;j++){
  const u=j*1.49,d=1.2+1.6*cos(u*.097)
  front.b(u,4.57,d*.5,1.506,.248,d,0x7f888d)
  front.b(u,4.86,d,1.53,.63,.27,0x626f78,'m',0,u*.0147)
  front.b(u,4.52,d+.13,1.53,.126,.23,0xbac0c1,'m',1,u*.0147)
  front.b(u,4.364,d*.5,.093,.069,d*.83,0xf8d395,'l',1)
 }
 // Golden drum sitting on a narrow ribbon of glass.
 cylinder(x,5.64,z+1.16,11.16,2.47,0x182937,64,'g')
 cylinder(x,7.85,z+1.16,12.45,2.58,0xc59865,64,'ashlar')
 for(let j=0;j<=8;j++)cylinder(x,6.59+j*.322,z+1.16,12.466,.036,0x9f7b55,64,'m',3)
 cylinder(x,9.23,z+1.16,12.54,.19,0xdfc399,64)
 cylinder(x,9.37,z+1.16,12.25,.1,0xc9bea5,64)
 for(let j=0;j<28;j++){
  const a=j*tau/28
  cylinder(x+11.34*cos(a),5.62,z+1.16+11.34*sin(a),.2,2.24,0x887560,10,'m',1)
 }
 for(let s of [-1,1]){
  front.beam(s*9.66,4.74,1.67,s*5.88,6.54,-2.8,.105,0xbcbcc1,3)
  front.beam(s*2.66,4.74,2.45,s*5.88,6.54,-2.8,.105,0xbcbcc1,3)
 }
}
export function civic(){pool();hospital();cyber()}
