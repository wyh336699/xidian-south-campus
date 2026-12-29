import {T,PI,tau,cos,sin,vec,paint,register,instance,box,cylinder,block,rod,diskBlock,label} from './core.js'
import {frame} from './architecture.js'
import {tintGround} from './grounds.js'
import {sunTower} from './district.js'
const steel=0xaab7c2,silver=0xd2d6d6,navy=0x526376,white=0xe8e9e7
function reflector(){
 // A shallow ribbed paraboloid. The same section is used for the small
 // antenna and the four collectors in the outdoor demonstration rig.
 const curve=[]
 for(let j=0;j<9;j++)curve.push(new T.Vector2(j/8,(j/8)**2*.38))
 const dish=paint(new T.MeshPhongMaterial({side:T.DoubleSide,shininess:58,specular:0xc2c7ce}),'',`
  vec3 r=reflect(normalize(vPosW-cameraPosition),inverseTransformDirection(normal,viewMatrix));
  outgoingLight=outgoingLight*.64+mix(vec3(.041,.060,.054),skyHaze*.52,smoothstep(-.15,.34,r.y));
 `)
 register('dish',new T.LatheGeometry(curve,36),dish)
}
function panel(x,y,z,r,tilt=0){
 const point=(a,h=.38,d=1)=>[x+cos(a)*r*d,y+h*r*cos(tilt)-sin(a)*r*d*sin(tilt),z+h*r*sin(tilt)+sin(a)*r*d*cos(tilt)]
 instance('dish',x,y,z,r,r,r,0xafbdc3,[tilt,0,0],'dish',3)
 for(let i=0;i<18;i++){
  const a=i*tau/18
  rod(...point(a),...point(a+tau/18),r*.014,silver,1)
  rod(...point(a),...point(a,.086,.5),r*.009,steel,1)
  rod(...point(a,.086,.5),x,y,z,r*.009,steel,1)
  if(i%6===1)rod(...point(a),...point(0,.71,0),r*.014,navy,3)
 }
 const [u,h,v]=point(0,.71,0)
 cylinder(u,h,v,r*.124,.32,navy,10,'m',3)
}
function lab(x,z,a,w,d,h){
 const o=frame(x,z,a),{b}=o
 o.footprint(0,0,w,d)
 b(0,h*.5,0,w,h,d,0xdce0db)
 b(0,h,0,w+.49,.28,d+.6,0x859cb5)
 for(let s of [-1,1]){
  b(0,h-.23,s*d*.5,w+.36,.35,.22,navy)
  b(0,h*.57,s*(d*.5+.03),w-.8,h*.25,.07,0x475f6d,'g')
  for(let i=-w*.5;i<=w/2;i+=2.1)b(i,h*.5,s*(d*.5+.1),.16,h,.21,white,'m',3)
  b(s*(w*.5+.08),1.84,0,.18,3.68,d*.52,0x596f7a)
 }
 for(let j=-w*.5;j<=w*.5;j+=.78)b(j,h+.15,0,.042,.083,d+.46,steel,'m',1)
}
function tower(){
 const [x,z]=sunTower
 const pt=(r,a,y)=>[x+r*cos(a),y,z+r*sin(a)]
 const rings=[36,73.6]
 for(let j=0;j<3;j++){
  const a=j*tau/3-.44
  const config=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const upright=(v,y)=>{
   let [i,k]=config[v%4],half=1.99-y*.0041,R=15.4+i*half
   return [x+R*cos(a)-k*half*sin(a),y,z+R*sin(a)+k*half*cos(a)]
  }
  const [u,_,v]=pt(15.4,a,0)
  diskBlock(u,v,3.23)
  box(u,.425,v,5.54,.85,5.54,0xa5a39c,-a)
  for(let side=0;side<4;side++){
   rod(...upright(side,.8),...upright(side,75),.166,steel)
   for(let k=0;k<18;k++){
    let y=.85+k*4.113,h=y+4.113
    rod(...upright(side,y),...upright(side+1,y),.102,silver)
    rod(...upright(side,y),...upright(side+1,h),.091,steel)
    rod(...upright(side,h),...upright(side+1,y),.069,navy,3)
   }
  }
  for(let h of rings)box(u,h+.32,v,4.95,.46,5.05,silver,-a)
  cylinder(u,75.36,v,.18,.56,0xad382d,10,'l',3)
 }
 for(let y of rings){
  for(let i=0;i<42;i++){
   let a=i*tau/42,b=(i+1)*tau/42,top=y+1.39,base=y-1.52
   for(let r of [13.86,16.14]){
    for(let h of [top,base])rod(...pt(r,a,h),...pt(r,b,h),.149,silver)
    rod(...pt(r,a,base),...pt(r,b,top),.085,steel,3)
    if(i%2===0)rod(...pt(r,a,top),...pt(r,a,base),.123,navy)
   }
   rod(...pt(13.86,a,base),...pt(16.14,b,base),.085,steel,3)
   rod(...pt(13.86,a,top),...pt(16.14,a,top),.105,steel,3)
  }
 }
 const text='空间太阳能电站地面验证系统'
 for(let i=0;i<text.length;i++){
  const a=2.054+(i-(text.length-1)/2)*.145
  label({x:x+16.43*sin(a),z:z+16.43*cos(a),y:73.52,text:text[i],w:2.11,h:2.49,range:294,ry:a,ink:'#bb372c',stroke:'#fdf5e7',font:'bold 161px Microsoft YaHei'})
 }
 // Four bowls suspended between the two circular trusses.
 for(let j of [-1,1])for(let k of [-1,1]){
  let u=x+j*4.36,v=z+k*4.36
  panel(u,57,v,4.15,.075)
  rod(u,56.96,v,u,54.57,v,.22,steel)
  rod(u,54.57,v,x,54.57,z,.19,steel)
  rod(u,54.57,v,...pt(14.3,Math.atan2(k,j),72.1),.067,navy,3)
 }
 cylinder(x,54.43,z,4.53,.58,navy,64)
 diskBlock(x,z,6.5)
 cylinder(x,.138,z,7,.275,0xc4b392,64)
 cylinder(x,.355,z,6.44,.26,0x965942,64)
 for(let i=0;i<17;i++){
  let d=i*.71-5.68,l=2*Math.sqrt(40-d*d)
  box(x+d,.53,z,.05,.13,l,0xcaa968,0,'m',1)
  box(x,.53,z+d,l,.13,.05,0xcaa968,0,'m',1)
 }
 tintGround(x,z,27,.63)
 lab(x-27,z+3,.025,19,26,8.7)
 lab(x+12,z-25,-.31,25,17,8.2)
 lab(x+15,z+17,.51,12,9,6.2)
}
function antennaField(){
 const x=-323,z=235
 lab(-293,234,0,9,33,5.26)
 lab(-334,205,0,15,7,4.6)
 // Weathered circular equipment plinths and individual masts remain on
 // the older experiment lawn. Do not depict the complete 2008 array as active.
 for(let i=0;i<6;i++){
  let a=tau*i/6+.22,X=x+25*cos(a),Z=z+25*sin(a)
  box(X,.224,Z,4.77,.448,4.4,0xaaada7,-a)
  if(i===0||i===2||i===4){
   const h=i===4?18.9:15.2
   cylinder(X,h*.5,Z,.49,h,white)
   box(X,h,Z,2.86,.39,2.51,steel,-a)
   cylinder(X,h+.61,Z,.23,1.32,navy)
   for(let s of [-1,1])box(X+s*1.23,h+.48,Z,.08,.86,2.27,navy,0,'m',1)
   label({x:X,y:2.02,z:Z+.516,w:.72,h:.9,text:String(i+1),ink:'#192e41'})
  }else{
   for(let k=-2;k<=2;k++){
    box(X+k*.88,1.01,Z,.26,1.17,3.36,white)
    box(X+k*.88,1.63,Z,.41,.1,3.68,0x789090)
   }
  }
  diskBlock(X,Z,2.66)
 }
 cylinder(-344,2.08,255,.41,4.16,white)
 panel(-344,4.05,255,3.82,.42)
 diskBlock(-344,255,.54)
 cylinder(x,.15,z,6.4,.29,0xbab4a5,64)
 for(let i=0;i<6;i++){
  let a=tau*i/6
  rod(x+cos(a)*2.81,.23,z+sin(a)*2.81,x+cos(a)*1.92,2.65,z+sin(a)*1.92,.127,steel)
 }
 cylinder(x,2.69,z,2.17,.23,steel,64)
 diskBlock(x,z,3)
}
export function experiments(){reflector();tower();antennaField()}
