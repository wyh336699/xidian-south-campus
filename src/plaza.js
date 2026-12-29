import {luminaire} from './beacons.js'
import {T,PI,tau,sin,cos,vec,color,box,cylinder,ball,rod,sector,addMesh,register,instance,label,scene,surface,texture,block,diskBlock,clamp,rand,clock,paint} from './core.js'
import {letter} from './lettering.js'
import {frame,curtain,rail,entrance} from './architecture.js'
import {monumentFloor} from './gates.js'
import {tintGround} from './grounds.js'
import {libraryFloor,museumFloor} from './landmarks.js'
const graphite=0x354049,metal=0x616e76,pearl=0xf5f3e9
const H=5.4,R=54,I=23,A=1.105,Z=-27
export function floorAt(x,z){
 const r=Math.hypot(x,z-Z),a=Math.atan2(x,Z-z)
 if(x>450&&x<470&&z>64&&z<82)return monumentFloor(x,z)
 let h=0
 if(Math.abs(a)<=A&&r<R&&z<=Z)h=Math.min(H,Math.ceil((R-r)/(R-I)*30)*.18)
 if(Math.abs(x)<21&&z>=Z-10.5&&z<=16.8)h=H
 if(Math.abs(x)<14&&z>=16.8&&z<=38.4)h=.18*Math.ceil((38.4-z)/.72)
 if(Math.abs(x)<4.4&&Math.abs(z+93)<3.65)h=Math.max(0,Math.min(3,Math.ceil((4.4-Math.max(Math.abs(x),Math.abs(z+93)+.75))/.72)))*.15
 if(x< -88&&x> -146&&z>118&&z<160)h=libraryFloor(x,z)
 if(x>524&&x<535&&z>398&&z<443)h=museumFloor(x,z)
 if(z>269&&z<292&&Math.abs(x-488)<18)h=Math.min(4.2,.175*Math.ceil((z-269)/.66))
 if(z>=292&&z<308&&Math.abs(x-488)<18)h=4.2
 return Math.max(0,h)
}
let cloth,hourHand=[],minuteHand=[],lastTick=-1
export function animatePlaza(t){
 let p=cloth.geometry.attributes.position
 for(let i=0;i<p.count;i++){
  let q=p.getX(i)+2.7
  p.setZ(i,q*(.073*sin(q*1.6-t*3.8)+.025*sin(q*4.1-t*5.3)+.03*cos(p.getY(i)*1.5-t*3.4)))
 }
 p.needsUpdate=true;cloth.geometry.computeVertexNormals()
 let d=new Date()
 if(d.getMinutes()!==lastTick){
  lastTick=d.getMinutes()
  for(let h of hourHand)h.rotation.z=-(d.getHours()+d.getMinutes()/60)*PI/6
  for(let h of minuteHand)h.rotation.z=-d.getMinutes()*PI/30
 }
}
function flag(){
 const c=surface(768,512)
 c.fillStyle='#eb172d';c.fillRect(0,0,768,512);c.fillStyle='#ffdc27'
 for(let [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
  c.beginPath()
  for(let j=0;j<10;j++){
   let a=j*PI/5+(r===3?-PI/2:Math.atan2(5-y,5-x)),u=r*(j%2?.382:1)
   c.lineTo((x+cos(a)*u)*25.6,(y+sin(a)*u)*25.6)
  }
  c.closePath();c.fill()
 }
 cloth=addMesh(new T.PlaneGeometry(5.4,3.6,32,10),new T.MeshLambertMaterial({map:texture(c),emissive:0x6f0911,side:T.DoubleSide}),0,0,0,false)
 cloth.rotation.y=-.37;cloth.position.set(2.7*cos(.37),17.25,-93+2.7*sin(.37))
 cylinder(0,9.7,-93,.107,19.4,0xb0afb0);ball(0,19.4,-93,.17,.19,.17,0xcaa75d)
 for(let j=0;j<3;j++)box(0,.075+.15*j,-93,8.8-j*1.44,.15,7.3-j*1.44,0xb9b5ae)
 box(0,.86,-93,1.1,.8,1.1,0x8c8075)
 diskBlock(0,-93,.62)
 for(let s of [-1,1]){
  for(let j=0;j<6;j++){
   const x=s*2.89,z=-95.64+j*1.056
   cylinder(x,.813,z,.16,.786,0x666865,10,'m',1)
   cylinder(x,1.24,z,.115,.13,0xc49b60,10,'m',1)
   if(j<5)for(let k of [-1,1])rod(x,1.14,z+.526+.526*k,x,.932,z+.526,.022,0xb49254,1)
  }
  rod(s*.11,.62,-93,s*.14,18.1,-93,.012,0x726d69,2)
  for(let j=0;j<2;j++){
   box(s*(1.42+1.024*j),.613,-95.04,.457,.34,.371,0x57534d,0,'m',1)
   box(s*(1.42+1.024*j),.758,-95.15,.367,.13,.285,0xe8cf9a,[.32,0,0],'l',1)
  }
 }
}
function tower(){
 const x=-15.6,z=27
 for(let s of [-1,1]){
  luminaire(x+s*6.68,1.16,z-8.36,-93.)
  luminaire(x+s*6.68,47.36,z-8.11,-67.)
 }
 for(let s of [-1,1])for(let i=0;i<5;i++)luminaire(s*(15+i*8),3.65,-20,18.3)
 block(x,z,11.2,10.6)
 function glassStack(x,z,y,w,d,h){
  box(x,y+h/2,z,w,h,d,0x426474,0,'g')
  const body=frame(x,z)
  for(let side=0;side<4;side++){
   const front=body.side(w,d,side),W=side%2?d:w,n=Math.round(W/1.68)
   for(let i=0;i<n;i++){
    const X=W*((i+.5)/n-.5)
    for(let j=0;j<Math.floor(h/4.5);j++){
     front.win(X,y+2.25+4.5*j,.021,W/n-.105,4.28,(i+j)%4===0?0x274859:0x4e7181,3)
     front.b(X,y+j*4.5+.29,.084,W/n-.025,.37,.188,0x69818a,'m',3)
    }
   }
   for(let k of [-1,1]){
    front.b(k*(W*.5-.22),y+h*.5,.18,.28,h,.58,0xbcc5bc)
    front.b(k*(W*.5-.63),y+h*.5,.19,.085,h,.28,0x829090,'m',3)
   }
  }
  for(let s of [-1,1]){
   for(let i=0;i<=Math.round(w/1.68);i++)box(x-w/2+w*i/Math.round(w/1.68),y+h/2,z+s*(d/2+.08),i%3?.09:.22,h,.18,0x73888e)
   for(let i=0;i<=Math.round(d/1.75);i++)box(x+s*(w/2+.08),y+h/2,z-d/2+d*i/Math.round(d/1.75),.18,h,i%3?.085:.18,graphite)
  }
  for(let i=0;i<h+.1;i+=1.5){
   box(x,y+i,z,w+.29,i%4.5===0?.24:.075,d+.29,i%4.5===0?0xa5b1ad:metal)
  }
  for(let i=0;i<4;i++)box(x+w*(i%2-.5),y+h/2,z+d*((i>>1)-.5),.36,h,.36,graphite)
 }
 glassStack(x,z,0,10.8,10.2,60)
 glassStack(x-2.1,z+.6,60,6.5,8.8,4.5)
 glassStack(x-.2,z+1.2,64.5,2.8,5.4,3.4)
 cylinder(x,74,z,.105,13,0x76797a)
 ball(x,80.5,z,.185,.16,.185,0xd94f2e)
 glassStack(x+3.65,z-.8,46.5,8.8,12,6)
 for(let k=0;k<4;k++){
  const a=k*PI/2,Y=49.52,C=frame(x+3.65,z-.8,a).sub(0,k%2?4.62:6.23)
  const {x:X,z:L,b}=C
  b(0,Y,0,6.24,6.24,.34,0x23313b)
  for(let s of [-1,1]){
   b(0,Y+s*3.07,.21,6.46,.18,.36,metal)
   b(s*3.07,Y,.21,.18,6.27,.36,metal)
  }
  const ctx=surface(512)
  ctx.fillStyle='#192532';ctx.fillRect(0,0,512,512);ctx.translate(256,256);ctx.fillStyle='#fffbeb'
  for(let i=0;i<60;i++){ctx.fillRect(i%5?-2:-11,-232,i%5?4:22,i%5?9:60);ctx.rotate(PI/30)}
  let plane=addMesh(new T.PlaneGeometry(5.69,5.69),new T.MeshBasicMaterial({map:texture(ctx)}),X+sin(a)*.19,Y,L+cos(a)*.19,false)
  plane.rotation.y=a
  for(let j=0;j<2;j++){
   let group=new T.Group(),hand=new T.Group()
   group.position.set(X+sin(a)*.25,Y,L+cos(a)*.25);group.rotation.y=a;group.add(hand);scene.add(group)
   const arm=new T.Mesh(new T.BoxGeometry(j?.13:.21,j?2.13:1.62,.08),new T.MeshBasicMaterial({color:0xfffce8}))
   arm.position.set(0,j?.85:.59,j*.1);hand.add(arm)
   ;(j?minuteHand:hourHand).push(hand)
  }
  ball(X+sin(a)*.42,Y,L+cos(a)*.42,.2,.2,.19,0xfefaf1)
 }
 for(let s of [-1,1]){
  box(x+3.65,49.52+s*3.21,z-.8,9.69,.19,12.81,0x8c9b9b)
  for(let j of [-1,1])rod(x+3.6+j*3.84,46.23,z-.8+s*5.84,x+j*3.51,42.52,z+s*4.15,.113,0x859294,3)
 }
 for(let s of [-1,1])for(let r of [-1,1])cylinder(x+s*5.55,7,z+r*5.3,.22,14,graphite)
}
function amphitheater(){
 const sand=0xc3b7a6,stone=0xb1a99b
 for(let j=0;j<30;j++){
  let dr=(R-I)/30,d=R-j*dr
  sector(0,0,Z,d-dr-.009,d,PI/2-A,PI/2+A,.18*(j+1),[0xbdb4a5,0xcfc6b6,0xd5ccbd][j%3],48)
 }
 for(let j=0;j<=10;j++){
  let a=-A+j*(2*A/10)
  for(let k=0;k<10;k++){
   let r=R-(k+.5)*3.1
   box(sin(a)*r,.27*k+.35,Z-cos(a)*r,j%10===0?1.2:.68,.54*k+.69,3.12,0x55585b,-a,'ashlar')
   box(sin(a)*r,.54*k+.70,Z-cos(a)*r,j%10===0?1.24:.76,.086,3.10,0x83837f,-a)
   if(j%2===0)box(sin(a)*r,.54*k+.5,Z-cos(a)*r,.43,.102,3.17,0xeac997,-a,'l',1)
  }
 }
 sector(0,0,Z,0,I+.02,PI/2-A,PI/2+A,H,0xdcd6c8)
 box(0,H/2,-10.4,42,H,54.8,0xd9d2c2)
 for(let i=1;i<=7;i++)sector(0,H+.006,Z,i*3-.23,i*3,0,PI,.015,0x9e9b95)
 for(let i=0;i<30;i++){
  box(0,(30-i)*.09,17.16+i*.72,28,(30-i)*.18,.725,i%3?0xcac5b8:0xbdb7ad)
 }
 for(let s of [-1,1]){
  for(let j of [4.6,13.9]){
   rod(j*s,6.4,16.8,j*s,1,38.4,.06,metal)
   for(let i=0;i<=8;i++)cylinder(j*s,5.87-i*.675,16.8+i*2.7,.05,1.11,metal)
  }
  let x=s*35.4
  box(x,6,0,39,12,33,0xbfc5c5)
  block(x,0,39.1,33.2)
  box(x,1.8,-16.57,38.95,3.56,.26,0x36454d,0,'g')
  for(let i=0;i<=14;i++)box(x-19.4+i*2.77,7,-16.77,.074,10,.14,metal)
  for(let i=2;i<=8;i++){
   box(x,1.5*i,-16.78,39,.085,.16,0x76808a)
   box(x,1.5*i,16.56,39,.12,.22,0x818990)
  }
  box(x,12.1,0,39.46,.36,33.5,0xe6e5dd)
  for(let j=0;j<10;j++)box(s*(23.7+j*1.82),5.8,-28,.35,.58,22,pearl)
  for(let j of [23.7,40])box(s*j,5.6,-28,.46,.6,22,0x7d888d)
  box(s*31.8,2.48,-27.5,21,4.96,21.5,0x777b7c,0,'ashlar')
  const f=frame(s*31.8,-38.31,PI)
  curtain(f,19,4.5,10,1,0)
  const fl=frame(s*42.32,-27.5,s*PI/2)
  curtain(fl,20,4.62,9,1,0)
  entrance(fl.sub(0,.57),'D 楼',6.72,3.29,0x555961)
  const front=frame(x,-16.71,PI)
  for(let j=0;j<14;j++){
   front.b((j-6.5)*2.75,7.61,.017,2.64,8.67,.119,j%3===1?0xb1bcbd:0xbec7c8,'ashlar')
   for(let k=0;k<4;k++)front.b((j-6.5)*2.75,4.53+k*2.03,.128,2.69,.046,.113,0x697678,'m',1)
  }
  front.sign('D',s*14,9.37,.202,3.22,3.66,{ink:'#465d68',font:'bold 156px Arial'})
  for(let k=0;k<8;k++){
   const a=s*A,r=R-k*4.2
   rod(sin(a)*r,1.34+.73*k,Z-cos(a)*r,sin(a)*(r-4.2),2.07+.73*k,Z-cos(a)*(r-4.2),.058,0x6b7775,1)
   cylinder(sin(a)*r,.79+.73*k,Z-cos(a)*r,.053,1.12,0x858986,10,'m',1)
  }

  block(s*31.8,-27.5,21,21.5)
  box(s*62,5.7,0,14.5,11.4,31.5,0x827665)
  block(s*62,0,14.5,31.5)
  for(let i=0;i<7;i++)box(s*62,1.4+1.52*i,-15.9,14.5,.85,.2,0x436477,0,'g')
  for(let i=0;i<=8;i++)box(s*(55+i*1.78),5.7,-16,.08,11.44,.12,0x575d5c)
 }
}
function truss(){
 for(let j of [-1,1]){
  for(let i=0;i<13;i++)box(0,13+i*.655,52+j*9.5,81,.083,.15,metal)
  for(let i=-4;i<=4;i++){
   let x=i*10
   box(x,17,52+j*9.6,.3,9.2,.4,graphite)
   if(i!==0&&Math.abs(i)%2===0){cylinder(x,10.5,52+j*9.35,.72,21,0x86847d);diskBlock(x,52+j*9.35,.72)}
  }
 }
 for(let j=-4;j<=4;j++){
  for(let s of [-1,1]){
   const X=j*10+.56*s
   cylinder(X,10.47,42.51,.128,21.11,0x858b8b,10,'m',3)
   if(j!==0&&j%2===0)box(X,1.5,42.51,.71,3,.89,0x9d9b93)
  }
  if(j<4)for(let s of [-1,1]){
   rod(j*10,20.98,52+9.33*s,j*10+10,18.62,52+9.33*s,.104,0xa0aaab,3)
   rod(j*10,18.62,52+9.33*s,j*10+10,20.98,52+9.33*s,.104,0x9ca4a6,3)
  }
 }
 for(let i=-16;i<=16;i++)box(i*2.5,21.5,52,i%4?.16:.4,.38,19.7,0xaab2b6)
 for(let i=0;i<7;i++)box(0,21.4,42.5+i*3.17,80,.28,.21,0xbcc0c2)
}
function photoSign(){
 const x=22.4,z=-108.9
 for(let j of [-1,0,1])luminaire(x+j*2.59,.34,z-1.31,-2.85)
 box(x,.31,z,7.45,.59,.88,0xbe2534)
 block(x,z,7.5,1)
 label({x,y:.32,z:z-.456,w:6.7,h:.56,ry:PI,text:'X I D I A N   U N I V E R S I T Y',ink:'#fff8ed',font:'bold 125px Arial'})
 letter('我',x+2.72,.605,z,1.87,1.93,.32,PI)
 letter('西',x-.97,.605,z,1.81,1.93,.32,PI)
 letter('电',x-2.69,.605,z,1.79,1.93,.32,PI)
 box(x,.068,z,7.71,.13,1.03,0x8f3a32)
 box(x,.572,z,7.46,.064,.9,0xd4443d)
 tintGround(x,z,5.35,.61,.318)
 for(let s of [-1,1]){
  box(x+s*3.58,.346,z,.094,.39,.907,0xd64a42)
  for(let j=0;j<3;j++)box(x+s*(.63+j*1.23),.643,z+.28,.16,.14,.16,0x9a4934,0,'m',2)
 }
 const h=new T.Shape();h.moveTo(0,0);h.bezierCurveTo(-.4,.39,-1.1,.93,-.99,1.43);h.bezierCurveTo(-.93,1.99,-.32,1.94,0,1.54);h.bezierCurveTo(.3,1.94,.93,1.99,.99,1.43);h.bezierCurveTo(1.10,.93,.4,.39,0,0)
 addMesh(new T.ExtrudeGeometry(h,{depth:.3,bevelSize:.022,bevelThickness:.02,bevelSegments:3}),new T.MeshLambertMaterial({color:0xe62a39}),x+.86,.57,z-.19)
}
export function plaza(){
 amphitheater();tower();flag();truss();photoSign()
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   let x=s*(14+j*3)
   box(x,.3,-85,2.3,.54,1.2,0x9c8976)
   box(x,.57,-85,2.5,.14,1.35,0xddd0b7)
   block(x,-85,2.5,1.3);tintGround(x,-85,3.5,.5,.5)
  }
 }
}
