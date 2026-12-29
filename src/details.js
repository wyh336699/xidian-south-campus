import {T,plan,PI,tau,sin,cos,rand,pick,instance,register,vec,color,scene,surface,texture,addMesh,box,cylinder,rod,label,block,ball,isSolid} from './core.js'
import {tree} from './trees.js'
import {tintGround,lawn} from './grounds.js'
const cement=0xb7b5aa,metal=0x597272,white=0xf8f5ea
function pitch(x,z,tag){
 const c=surface(256),texWhite='#eff5ef'
 c.strokeStyle=texWhite;c.lineWidth=3.5;c.beginPath()
 for(let i=0;i<=256;i+=16){c.moveTo(i,0);c.lineTo(i,256);c.moveTo(0,i);c.lineTo(256,i)}
 c.stroke()
 const net=new T.MeshLambertMaterial({map:texture(c),side:T.DoubleSide,transparent:true,opacity:.75,depthWrite:false})
 for(let s of [-1,1]){
  let m=addMesh(new T.PlaneGeometry(7.3,3.15),net,x,1.22,z+s*52,false);m.rotation.x=-s*.68
  for(let X of [-1,1]){
   for(let k=0;k<8;k++)rod(x+X*3.66,0,z+s*(51+k*.25),x+X*3.66,2.44-.304*k,z+s*(51+k*.25),.012,white,1)
  }
  for(let i=0;i<23;i++){
   let X=x+(i-11)*4.8
   cylinder(X,2.13,z+s*94,.061,4.26,metal,10,'m',3)
   if(i<22)for(let j of [.28,2.15,4.2])box(X+2.4,j,z+s*94,4.85,.058,.068,metal,0,'m',3)
  }
  for(let i=-9;i<10;i++){
   tree(x+i*5.6,z+s*96,rand(8,12),pick([0x3d693b,0x588439,0x7e9b3b,0xa5aa32,0xe9ad36]),1,false)
  }
  for(let i=-9;i<=9;i++)if(Math.abs(i)>3)tree(x+s*52,z+i*8.4,rand(9,13),pick([0x6a8e41,0x5c8936,0xe1a031]),1)
 }
 for(let i=-5;i<=5;i++){
  let X=x-52,Z=z+i*5.1
  for(let j=0;j<8;j++){
   box(X-j*.76,.155*(j+1),Z,.8,.31*(j+1),5.1,cement)
   for(let s of [-2,-1,0,1,2])if(Math.abs(i)!==3)box(X-j*.76,.31*(j+1)+.068,Z+s,.52,.139,.76,j%4===3?white:0x508390,0,'m',1)
  }
  if(i%2===0){cylinder(X-6.25,3.31,Z,.12,6.62,metal);rod(X-6.25,5.7,Z,X+4,6.8,Z,.12,metal)}
 }
 box(x-54,6.87,z,12.2,.32,56.6,0xebece3);block(x-55,z,7.8,56.5)
 label({text:tag,x:x-50.9,y:3.55,z,w:12.8,h:2.14,ry:PI/2,bg:'#a34330',ink:'#fff8e8'})
}
function quad(){
 // The grass meets a narrow solid stone border so the path stays crisp at eye level.
 for(let s of [-1,1]){
  for(let j=0;j<5;j++){
   const x=s*35,z=-215+j*27
   // Keep the textured grass and baked tree shade visible inside the curb.
   for(let k of [-1,1]){
    box(x+k*17.27,.057,z,.19,.112,23.9,0xbab7ab)
    box(x,.052,z+k*11.77,34.7,.108,.18,0xbab7ab)
   }
  }
 }
 for(let i=0;i<800;i++){
  let x=rand(-55,55),z=rand(-232,-82)
  if(Math.abs(x)<15&&rand()<.85)continue
  let y=lawn(x,z)?.07:.025
  instance('ball',x,y,z,.042,.009,rand(.05,.126),pick([0xda912a,0xf4bc26,0xb16624,0xa46124]),rand(0,PI),'m',2)
 }
 for(let i=0;i<8;i++){
  let a=-.82+i*.23,x=585+13*cos(a),z=76+28*sin(a)
  if(x>600)continue
  ball(x,.54,z,2.1,.77,2.5,0x589345,1)
 }
}
function walls(){
 // Two architectural details repeated on the ends of the long classroom wings.
 for(let [x,z,w,d,id] of [[-454,-6,142,28,'A'],[-176,-4,146,28.6,'C'],[162,-2,127,28.4,'F'],[340,0,123,28,'G']]){
  for(let s of [-1,1]){
   let X=x+s*(w/2+.53)
   label({text:id,x:X,y:17.64,z:z+s*9,w:3,h:3,ry:PI*.5*s,ink:'#fff9e5',stroke:'#8d6741'})
   for(let j=0;j<17;j++)box(X,1.1+j*1.16,z,.21,.11,d*.344,0x495960,0,'m',3)
   for(let j of [-1,1])box(X-.22*s,10.2,z+j*d*.176,.83,20.4,.24,0x47575f)
  }
 }
 for(let [x,z,w] of [[-314,-12,85],[100,-60,48],[-467,60,38]]){
  if(z<-30)continue
  for(let i=0;i<5;i++)if(!isSolid(x+i*4,z))tree(x+i*4,z,rand(5,8),0x748536)
 }
 for(let s of [-1,1])for(let i=0;i<16;i++){
  let x=-98+i*12.7
  if(Math.abs(x)<12)continue
  if(!isSolid(x,175+s*7.5,1))tree(x,175+s*7.5,rand(8,13),pick([0x598239,0x588841,0x88a139,0x7c9234]),0)
 }
}
export function details(){
 pitch(-639,-366,'北操场');pitch(-647,263,'南操场')
 quad();walls()
}
