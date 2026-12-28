// Exterior proportions are visual estimates from the university's panoramas and the aerial model.
// Shared local axes keep the curved entrance, ground height and player collider in agreement.
import {T,PI,tau,cos,sin,clamp,vec,box,rod,cylinder,diskBlock,block,label,addMesh} from './core.js'
import {groundShade,tintGround} from './grounds.js'
const light=0xe6e2d8,ivory=0xf8f7ef,steel=0x72808b,graphite=0x39414b,stone=0xcebfaa
const cx=-135,cz=124,r=18.45,angle=.55,c=cos(angle),s=sin(angle),yaw=PI/2-angle
const portal=(u,y,v)=>[cx+s*u+c*v,y,cz-c*u+s*v]
const pbox=(u,y,v,w,h,d,tint,mat='m',q=0)=>box(...portal(u,y,v),w,h,d,tint,yaw,mat,q)
const glass=(x,y,z,w,h,d,col=0x223a4d)=>box(x,y,z,w,h,d,col,0,'g')
export function libraryFloor(x,z){
 const dx=x-cx,dz=z-cz,u=s*dx-c*dz,v=c*dx+s*dz
 if(Math.abs(u)<8.65&&v>=15&&v<22.1)return .16*clamp(Math.ceil((22.1-v)/.49),0,6)
 if(u< -8.65&&u> -10.95&&v>=15&&v<28.2)return .96*clamp((28.2-v)/9.05,0,1)
 if(z>121.48&&z<125.48&&x>-116&&x< -96.8)return Math.min(4.5,.15*Math.ceil((-96.8-x)/.45))
 return 0
}
export function museumFloor(x,z){
 if(x<530.82&&x>525.1&&Math.abs(z-426)<5.2)return Math.min(.6,.15*Math.ceil((530.82-x)/.58))
 if(x>525.66&&x<528.08&&z>431.2&&z<442.7)return .6*clamp((442.7-z)/11.44,0,1)
 if(x>525.8&&x<532.46&&z>398.49&&z<420.3)return Math.min(4.35,.15*Math.ceil((420.3-z)/.45))
 return 0
}
function mass(x,z,w,d,h,tint=light){
 block(x,z,w,d);groundShade(x,z,w,d)
 box(x,h/2,z,w,h,d,tint)
 box(x,.23,z,w+.32,.46,d+.32,0x9e9587)
 box(x,h,z,w+.46,.25,d+.46,ivory)
 box(x,h+.141,z,w-.85,.08,d-.85,0x9f9d92)
}
function stacks(){
 mass(-214,124.1,132,38,22.4)
 mass(-270,125,20,74,22.1)
 for(let sign of [-1,1]){
  let edge=124.1+sign*19
  for(let j=0;j<5;j++){
   glass(-214,2.35+j*4.36,edge+sign*.1,125,2.8,.28)
   for(let k=0;k<42;k++)box(-277+k*3,2.35+j*4.36,edge+.3*sign,.18,2.92,.27,steel,0,'m',1)
  }
  // Alternating reading-room bays and recessed courtyards on both long elevations.
  for(let i=0;i<3;i++){
   const X=-234+36*i,Z=edge+9.05*sign,P=edge+18.2*sign
   mass(X,Z,19,18.1,22.05)
   for(let j=0;j<5;j++){
    glass(X,j*4.4+2.48,P,18.5,2.76,.32)
    for(let k=-4;k<=4;k++)box(X+k*2.06,j*4.4+2.48,P+sign*.28,.15,2.87,.24,steel,0,'m',1)
    for(let a of [-1,1])glass(X+a*9.62,2.48+j*4.4,Z,.26,2.74,16)
   }
   for(let k=-2;k<=2;k++)box(X+4.6*k,11.15,P+.34*sign,.59,22.3,.62,ivory)
   box(X,21.8,P+.37*sign,19.5,.79,.81,ivory)
   box(X,22.58,124.1+sign*4,7,.71,4.6,0x9daeb2)
  }
  for(let i=0;i<3;i++){
   const X=-251.75+i*36
   glass(X,14.2,edge+sign*13,17.8,9.34,9)
   for(let k=0;k<=2;k++)box(X,9.61+4.66*k,edge+sign*13,18.4,.62,9.22,light)
  }
 }
 for(let j=0;j<5;j++){
  glass(-280.09,2.2+j*4.36,125,.24,2.72,72)
  for(let k=-13;k<=13;k++)box(-280.26,2.2+j*4.36,125+k*2.69,.24,2.89,.17,steel,0,'m',1)
 }
 // Low east end of the south wing. Vertical sunshades face the tree-lined road.
 mass(-131.1,153.5,43.6,11,10.4,0xcbbb9d)
 glass(-131.1,5.4,159.21,43.25,9.36,.54)
 for(let i=0;i<85;i++)box(-152.46+i*.51,5.45,159.52,.22,10,.71,0xb18c58)
 glass(-119,2.55,147.87,19.1,4.56,.38)
 for(let i=0;i<=9;i++)box(-128.35+i*2.1,2.6,147.58,.18,4.85,.23,steel)
 box(-118,5.18,147.6,17,.57,2.34,light)
 glass(-109.18,4.42,153.5,.41,7.69,10.7)
 for(let j=0;j<=6;j++)box(-108.87,4.54,148.6+j*1.63,.26,8.48,.13,steel)
 for(let j=0;j<3;j++)box(-108.85,4.32+j*1.96,153.5,.68,.17,11,light)
 box(-108.3,4.72,153.3,2.41,.44,10.67,light)
 label({text:'B 区',x:-108.68,y:5.68,z:153.6,w:2.61,h:1.36,ry:PI/2,ink:'#263846',bg:'#f5efdf'})
}
function libraryWing(){
 mass(-116.6,104.15,37.2,34.2,24.8,stone)
 for(let j=0;j<6;j++){
  const y=2.43+j*3.55
  glass(-116.6,y,121.31,37.06,1.48,.22,0x313d50)
  glass(-97.93,y,104.16,.21,1.48,34.06)
  glass(-116.6,y,86.93,36.88,1.48,.25)
  for(let i=0;i<21;i++){
   box(-134.82+i*1.81,y,121.47,.076,1.5,.09,graphite,0,'m',1)
   if(i<19)box(-97.77,y,87.9+i*1.81,.13,1.5,.075,graphite,0,'m',1)
  }
  for(let k of [-1,1]){
   box(-116.6,y+k*.83,121.35,37.2,.17,.31,0xaf9f8a)
   box(-97.94,y+k*.83,104.15,.29,.17,34.2,0xaf9f8a)
  }
 }
 for(let j=0;j<24;j++){
  const y=j*1.042+.14
  box(-116.6,y,121.265,37.2,.035,.034,0x948976,0,'m',1)
  box(-97.985,y,104.15,.035,.035,34.16,0x948976,0,'m',1)
 }
 for(let j=1;j<21;j++)box(-135.2+j*1.79,12.4,121.275,.032,24.8,.035,0x978b78,0,'m',1)
 for(let k=0;k<6;k++){
  const x=-123+4.56*k
  box(x,25.23,120.8,.58,.25,.52,graphite)
  cylinder(x,24.94,120.8,.055,.58,graphite)
 }
 label({text:'图 书 馆',extra:'XIDIAN UNIVERSITY LIBRARY',x:-106.6,y:22.77,z:121.6,w:13.7,h:3.33,ink:'#54483a',font:'bold 105px KaiTi, serif'})
 for(let j=0;j<30;j++)box(-96.8-(j+.5)*.45,.075*(j+1),123.48,.452,.15*(j+1),4,j%2?0xbdb6aa:0xd4cbbc)
 box(-113.15,2.25,123.48,5.7,4.5,4,stone)
 for(let Z of [121.52,125.42]){
  for(let j=0;j<11;j++)cylinder(-96.8-j*1.35,.537+j*.45,Z,.047,1.075,steel)
  for(let y of [.34,.71,1.06]){
   rod(-96.8,y,Z,-110.3,4.5+y,Z,.041,steel)
   rod(-110.3,4.5+y,Z,-115.5,4.5+y,Z,.041,steel)
  }
  for(let i=1;i<4;i++)cylinder(-110.3-i*1.42,5.04,Z,.047,1.1,steel)
 }
 // A retaining wall, flower bed and railing are visible beside the stair flight.
 for(let j=0;j<6;j++){
  let X=-98.1-2.25*j,h=.66+.72*j
  box(X,h*.5,125.67,2.26,h,.39,stone)
 }
 block(-103.71,125.67,13.6,.42)
}
function atrium(){
 cylinder(cx,16.13,cz,r,22.92,0x214059,64,'g')
 cylinder(cx,2.39,cz,15.71,4.78,0x1a3742,64,'g')
 diskBlock(cx,cz,15.71)
 for(let j=0;j<=7;j++)cylinder(cx,4.86+j*3.22,cz,r+.39,j===7?.93:.63,ivory,64)
 for(let i=0;i<84;i++){
  const a=i*tau/84
  box(cx+cos(a)*(r+.16),16.13,cz+sin(a)*(r+.16),.42,23.55,i%4?.085:.61,i%4?graphite:ivory,-a)
  if(i%8===0)for(let k=0;k<7;k++){
   let b=a+k*.064
   rod(cx+cos(b)*(r+.38),4.83+k*3.22,cz+sin(b)*(r+.38),cx+cos(b+.064)*(r+.38),4.83+(k+1)*3.22,cz+sin(b+.064)*(r+.38),.41,ivory,0,'b')
  }
  if(i%3===0)rod(cx+cos(a)*11.1,27.94,cz+sin(a)*11.1,cx+cos(a)*18.75,27.94,cz+sin(a)*18.75,.55,ivory,0,'b')
 }
 cylinder(cx,27.87,cz,11.54,.31,0x89a7a4,64,'g')
 cylinder(cx,27.49,cz,18.45,.17,0x849496,64)
 // Curved glazed canopy and an exterior fan of beams, independent of the cylindrical curtain wall.
 const pane=new T.MeshPhongMaterial({color:0x61989c,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.68,shininess:38})
 const roof=addMesh(new T.RingGeometry(15.4,24.05,48,2,-1.43,1.65),pane,cx,5.05,cz,false)
 roof.rotation.x=-PI/2
 for(let j=0;j<=24;j++){
  const a=-.22+j*1.65/24,b=a+1.65/24
  const at=(R,h,t)=>[cx+R*cos(t),h,cz+R*sin(t)]
  rod(...at(15.3,4.79,a),...at(24.14,4.79,a),.19,steel,0,'b')
  if(j<24)for(let d of [18.5,21.36,24.03])rod(...at(d,5,a),...at(d,5,b),d>23?.235:.095,d>23?light:steel,0,'b')
  if(j%3===0)rod(...at(18.75,6.33,a),...at(24.02,5.06,a),.052,steel)
 }
 pbox(0,2.73,16.76,17.7,3.62,1.25,0x1b3d46,'g')
 for(let i=-7;i<=7;i++){
  pbox(i*1.22,2.67,17.46,.107,3.38,.18,steel)
  if(i%3===0)pbox(i*1.22,2.7,17.47,.44,3.5,.56,ivory)
  diskBlock(i*1.22*s+cx+c*17.21,cz-i*1.22*c+s*17.21,.608)
 }
 for(let v of [1.2,3.45])pbox(0,v,17.47,17.74,.129,.135,steel)
 for(let i of [-1,1]){
  rod(...portal(i*7.96,.89,17.62),...portal(i*6.4,4.72,17.62),.49,ivory,0,'b')
  for(let j=0;j<2;j++)pbox(i*(1.26+j*2.44),2.3,17.61,.067,.86,.08,light)
 }
 const [x,y,z]=portal(0,4.121,17.98)
 label({text:'西安电子科技大学图书馆',x,y,z,w:14.2,h:.83,ry:yaw,ink:'#ff463d',bg:'#252c2e',unlit:true})
 pbox(0,.48,17.055,17.3,.96,4.21,0xb4a99e)
 for(let j=0;j<6;j++)pbox(0,(j+1)*.08,22.1-(j+.5)*.49,17.3,(j+1)*.16,.493,j%2?0xccc7be:0xb4afa7)
 for(let j=0;j<90;j++){
  const h=(j+1)*.96/90
  pbox(-9.8,h/2,28.2-(j+.5)*9.05/90,2.32,h,.102,0xc6bfb4)
 }
 pbox(-9.8,.48,17.065,2.32,.96,4.2,stone)
 for(let u of [-10.95,-8.68]){
  for(let h of [.63,.95])rod(...portal(u,h,28.2),...portal(u,h+.96,19.15),.046,steel)
  for(let i=0;i<7;i++)rod(...portal(u,i*.16,28.2-i*9.05/6),...portal(u,.95+i*.16,28.2-i*9.05/6),.037,steel)
 }
 // Thin slab seats along the approach, leaving the central walking path clear.
 for(let Z of [117,132,154]){
  const X=-93.5
  box(X,.23,Z,1.03,.46,3.54,0xa59e93)
  box(X,.475,Z,1.15,.14,3.68,0xd4cec4);block(X,Z,1.12,3.62)
  tintGround(X,Z,2.7,.55,1.44)
 }
}
export function library(){
 stacks();libraryWing();atrium()
}
// The museum occupies the lower annex to the south of the round main gymnasium.
export function museum(){
 const face=524,mid=437
 mass(478,mid,92,44,13.8,0xc5b5a1)
 mass(497,407,54,17,11.7,0xb2a189)
 glass(524.12,6.01,407,.39,11.4,17.1)
 for(let k=0;k<11;k++)box(524.4,1+k*1.01,407,.39,.122,17.2,graphite)
 for(let i=0;i<5;i++)box(524.32,5.95,399+i*4,.36,11.9,.17,steel)
 box(524.74,6.74,407,1.87,2.65,17.4,0xd6cfc4)
 for(let i=0;i<29;i++){
  const y=(i+1)*.15
  box(529.13,y/2,420.3-(i+.5)*.45,6.65,y,.458,i%2?0xc1bdb5:0xd7d3ca)
 }
 for(let x of [525.9,529.2,532.4]){
  rod(x,1.05,420.3,x,5.4,407.25,.061,steel)
  for(let k=0;k<=10;k++)cylinder(x,.54+k*.435,420.3-k*1.305,.045,1.08,steel)
 }
 box(529.13,2.175,402.87,6.65,4.35,8.76,0xc5c1b9)
 // A shallow barrier-free ramp continues leftwards from the entrance.
 for(let i=0;i<52;i++)box(526.87,(i+1)*.3/52,442.7-(i+.5)*.22,2.42,(i+1)*.6/52,.227,0xc1beb5)
 for(let x of [525.68,528.06]){
  for(let h of [.47,.77,1.01])rod(x,h,442.7,x,h+.6,431.26,.043,steel)
  for(let k=0;k<=8;k++)cylinder(x,.504+k*.075,442.7-k*1.43,.042,1.01,steel)
 }
 glass(face+.05,6.54,mid,.24,12.84,43.83,0x172e3c)
 for(let i=0;i<22;i++){
  let z=416+i*2
  box(524.5,10.89,z,.98,6.18,1.57,0xcec6b8)
  for(let j=0;j<4;j++)box(525,8.39+j*1.48,z,.035,.048,1.57,0x928f88,0,'m',1)
  if(i>3&&i<8)continue
  box(524.27,2.82,z-1,.39,5.52,.12,graphite)
  for(let j=0;j<5;j++){
   const y=.71+j*1.04
   const shutters=(i+j)%2===1
   box(524.33,y,z,.22,.96,1.86,shutters?0x344550:0x243e52,0,shutters?'m':'g')
   if(shutters)for(let k=-3;k<=3;k++)box(524.5,y+k*.114,z,.16,.035,1.81,0x151f27,0,'m',1)
  }
 }
 box(524.78,6.78,mid,1.88,2.65,44.26,0xd6cfc4)
 for(let i=0;i<24;i++)box(525.734,6.78,mid+(i-11.5)*1.8,.04,2.65,.043,0x867c70,0,'m',1)
 box(525.741,6.78,mid,.055,.05,44.1,0x84786a,0,'m',1)
 for(let i of [-1,1]){
  box(525.23,3.14,426+i*4.27,2.5,6.28,1.74,0xd8d0c5)
  block(525.23,426+i*4.27,2.57,1.8)
  for(let j=0;j<22;j++){
   const x=433.9+j*4.14
   glass(x,8.56,mid+i*22.12,3.81,9.33,.28)
   box(x,8.56,mid+i*22.52,2.78,10.61,1.14,0xae9170)
  }
 }
 box(525.3,6.87,426,2.57,2.83,10.36,0xd7ccc0)
 label({text:'西安电子科技大学 博物馆',extra:'XIDIAN UNIVERSITY     MUSEUM',x:526.62,y:6.84,z:426,w:8.19,h:1.81,ry:PI/2,ink:'#354051',font:'bold 91px KaiTi, serif'})
 label({text:'西安电子科技大学欢迎您',x:525.13,y:4.62,z:426,w:6.34,h:.78,ry:PI/2,ink:'#f12823',bg:'#241e1d',unlit:true})
 for(let j=-3;j<=3;j++)box(524.9,2.5,426+j*1.05,.17,3.8,.122,graphite)
 box(524.92,3.81,426,.252,.165,6.41,graphite)
 for(let j=0;j<4;j++)box(530.82-(j+.5)*.58,.075*(j+1),426,.582,(j+1)*.15,10.4,j%2?0xbfbab1:0xafa799)
 box(526.7,.3,426,3.6,.6,10.4,0xb3ab9d)
 block(524.52,426,1.18,6.58)
 for(let i=0;i<9;i++){
  box(522.3,14.78,mid+(i-4)*3.6,.11,2.78,.11,steel,0,'m',3)
  rod(519,13.96,mid+(i-4)*3.6,522.3,16.12,mid+(i-4)*3.6,.06,steel,3)
 }
 label({text:'西安电子科技大学　博物馆',extra:'X I D I A N   U N I V E R S I T Y       M U S E U M',x:522.4,y:15.82,z:mid,w:30,h:4.05,ry:PI/2,ink:'#912d39',font:'bold 110px KaiTi, serif'})
 for(let i=0;i<8;i++){
  let x=440+i*10.85
  glass(x,14.16,438,1.84,.53,36,0x95a8ab)
  for(let a of [-1,1])box(x+a*.83,14.42,438,.23,.26,36,light)
 }
 // The adjacent training hall has a light roof and vertical fins.
 mass(477,496,102,59,21.43,0xddd3c1)
 box(477,21.62,496,103,.45,60,0xf4f0e8)
 for(let a of [-1,1]){
  glass(477,12.9,496+a*29.59,101,16.1,.29)
  glass(477+a*51.09,12.9,496,.29,16.1,58.5)
  for(let j=0;j<41;j++)box(427+j*2.5,13.13,496+a*29.95,1.4,16.67,1.03,0xb79779)
  for(let j=0;j<24;j++)box(477+a*51.44,13.13,467.25+j*2.5,1.17,16.67,1.26,0xb79779)
 }
}
