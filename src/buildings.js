import {T,plan,PI,tau,clamp,cos,sin,vec,color,rand,pick,box,cylinder,block,ball,rod,instance,diskBlock,register,sector,label,scene,addMesh,surface,texture,paint,outsideCampus} from './core.js'
import {groundShade,tintGround} from './grounds.js'
import {researchDistrict} from './research.js'
import {academic,activity,study,services} from './academics.js'
import {westernYards} from './courtyards.js'
import {dining} from './dining.js'
import {gates} from './gates.js'
import {civic} from './civic.js'
import {residences} from './residences.js'
import {library,museum} from './landmarks.js'
const cream=0xe7ded1,rust=0xb97f64,peach=0xd9ad80,earth=0x996451,pewter=0x737a7d,coal=0x343c43,pearl=0xf4f1e8,slate=0x515f65
function glazedBox(x,y,z,w,h,d,c=0x234452){
 box(x,y,z,w,h,d,c,0,'g')
}
function overpass(x,z,w,d,y){
 glazedBox(x,y,z,w,3.6,d)
 for(let i of [-1,1]){
  box(x,y+i*1.89,z,w+.66,.28,d+.6,0xe1d9cb)
  if(w>d)for(let j=-w/2;j<w/2;j+=1.65)box(x+j,y,z+i*d*.51,.13,3.65,.16,pewter)
  else for(let j=-d/2;j<d/2;j+=1.65)box(x+i*w*.51,y,z+j,.16,3.65,.13,pewter)
 }
}
function gym(){
 let x=488,z=347
 diskBlock(x,z,41);tintGround(x,z,84,.85)
 cylinder(x,3.52,z,40,7.04,0x203039,64,'g')
 cylinder(x,4.04,z,44,.79,0xf3ebd9,64)
 for(let i=0;i<64;i++){
  let a=i*tau/64
  const X=x+42*cos(a),Z=z+42*sin(a)
  cylinder(X,2,Z,.41,4.15,0xd0cdc4)
  if(Math.abs(X-x)>18||Z>310)diskBlock(X,Z,.41)
  const b=(i+1)*tau/64
  const frame=(r,v,h)=>[x+r*cos(v),h,z+r*sin(v)]
  if(Math.abs(X-x)>16.5||Z>310){
   for(let h of [4.5,5,5.45])rod(...frame(43.84,a,h),...frame(43.84,b,h),.047,0x69767a,1)
   for(let j=0;j<3;j++){
    let angle=a+(b-a)*j/3
    rod(...frame(43.84,angle,4.45),...frame(43.84,angle,5.45),.041,0x6c7374,1)
   }
   rod(...frame(43.92,a,3.73),...frame(43.92,b,3.73),.136,0x888d8a,3,'b')
  }
  for(let k=0;k<3;k++){
   const u=a+(b-a)*k/3
   box(...frame(40.02,u,3.52),.23,7.04,.095,0x50595d,-u,'m',3)
  }
  for(let h of [3.32,5.99,6.88])rod(...frame(40.04,a,h),...frame(40.04,b,h),.075,0x414a4e,3,'b')
 }
 for(let i=0;i<24;i++)box(x,(i+1)*.0875,269+(i+.5)*.66,36,.175*(i+1),.668,i%2?cream:0xd0c8bc)
 box(x,2.1,296,36,4.2,22,0xc2b7a9)
 for(let s of [-1,1]){
  for(let k of [6.2,17.8]){
   let X=x+s*k
   for(let y of [.51,1.03]){
    rod(X,y,269,X,4.2+y,284.84,.049,0x697376,3)
    if(k>10)rod(X,4.2+y,284.84,X,4.2+y,305,.052,0x686e6c,3)
   }
   for(let j=0;j<=12;j++)cylinder(X,.51+j*.35,269+j*1.32,.046,1.11,0x616a6a,10,'m',3)
   if(k>10)for(let j=1;j<13;j++)cylinder(X,4.72,284.84+j*1.64,.048,1.1,0x6a7374,10,'m',1)
  }
  box(x+s*18.14,2.25,295.24,.38,4.53,20.82,0xb8b3a6)
  rod(x+s*18.14,.31,269,x+s*18.14,4.51,284.84,.21,0xc7c5b9,0,'b')
 }
 for(let i=0;i<24;i++){
  box(x,(i+1)*.175-.023,269+i*.66,36,.051,.084,0x978e82,0,'m',1)
  for(let u of [-12,0,12])box(x+u,(i+1)*.175+.005,269+(i+.5)*.66,.048,.011,.666,0x837d76,0,'m',2)
 }
 for(let i=-5;i<=5;i++){
  const a=i*.041
  box(x+40.08*sin(a),5.64,z-40.08*cos(a),1.6,2.37,.26,0x395465,-a,'g',3)
  box(x+40.24*sin(a),5.37,z-40.24*cos(a),1.63,.056,.134,0xe3ded5,-a,'m',1)
 }
 for(let j of [-1,1])for(let k=0;k<3;k++){
  box(x+j*(9.61+k*2.85),4.65,302,2.3,.68,.92,0xaaa69a)
  box(x+j*(9.61+k*2.85),5.12,302,2.26,.32,.86,0x547241)
 }
 const vs=[],uv=[],idx=[],colors=[]
 const rows=15,cols=104
 function pt(i,j){
  const r=40.4+Math.sin(i/rows*1.27)*14.6,a=(j+i*.59)/cols*tau
  return [cos(a)*r,6.4+i*1.41,sin(a)*r]
 }
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  let m=vs.length/3
  vs.push(...pt(i,j),...pt(i,j+1),...pt(i+1,j),...pt(i+1,j+1))
  idx.push(m,m+2,m+1,m+1,m+2,m+3);uv.push(0,0,1,0,0,1,1,1)
  let c=color(0xd0b285).multiplyScalar(rand(.874,1.128)*(i%5===0?.966:1))
  for(let k=0;k<4;k++)colors.push(c.r,c.g,c.b)
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 let a=surface(256,128);a.fillStyle='#fff';a.fillRect(0,0,256,128);a.strokeStyle='#726046';a.lineWidth=4;a.strokeRect(0,0,256,128);a.strokeStyle='#b9ab95';a.lineWidth=1.4;a.strokeRect(4,4,248,120)
 let m=paint(new T.MeshPhongMaterial({map:texture(a),vertexColors:true,specular:0x9f8354,shininess:14,side:T.DoubleSide}),'',`vec3 v=normalize(vViewPosition);vec3 n=inverseTransformDirection(normal,viewMatrix);vec3 r=reflect(normalize(vPosW-cameraPosition),n);float s=pow(1.-abs(dot(normal,v)),3.2);outgoingLight*=.8+.2*smoothstep(6.,20.,vPosW.y);outgoingLight+=sunCol*s*.126+mix(vec3(.165,.135,.122),campusLight(r,vPosW,2.61),.73)*vec3(1.04,.941,.774)*(.154+.129*pow(abs(sin(r.x*8.+vPosW.y*.127)),2.));`)
 addMesh(g,m,x,0,z)
 cylinder(x,27.62,z,54.39,.44,0xe2cfb0,64)
 for(let j=0;j<5;j++)cylinder(x,27.98+j*.23,z,[28,25,17,14,4.3][j],.29,j%2?0xe2d7bf:0x759098,64)
 for(let j=0;j<96;j++){
  let a=j*tau/96,b=a+tau/96
  for(let [r,h] of [[44,27.88],[26.5,28.25],[15.5,28.72]]){
   let u=x+cos(a)*r,v=z+sin(a)*r
   if(r!==44)box(u,h,v,3.14,.29,j%8?.148:1.45,j%8?0xb8baba:0xdacfbb,-a,'m',4)
   else rod(u,h,v,x+r*cos(b),h,z+r*sin(b),.064,0x9f9483,4,'b')
  }
  if(j%2===0)rod(x+28*cos(a),27.855,z+28*sin(a),x+54.2*cos(a),27.855,z+54.2*sin(a),.03,0xbcad98,4,'b')
 }
 const words='远望谷体育馆'
 for(let k=0;k<6;k++){
  let a=(k-2.5)*.069
  label({text:words[k],x:x-sin(a)*54,y:23.27,z:z-cos(a)*54,w:3.61,h:4.16,ry:PI+a,ink:'#fff4cf',stroke:'#755e42',font:'bold 163px "Microsoft YaHei"'})
 }
 label({text:'I N V E N G O   G Y M N A S I U M',x,y:20.95,z:z-53,w:20,h:1.21,ry:PI,ink:'#fff2d0'})
 museum()
}
function teaching(){
 for(let [i,tag] of [[1,'A'],[10,'C'],[14,'F']]){
  let [x,z,w,d]=plan.buildings[i][1]
  academic(x,z,w-1.4,d-1.8,5,tag)
 }
 academic(-307.5,38,126,39,4,'B',0xd1cfc5,'panel')
 academic(-418.6,47.45,95.5,19.7,4,'',0xd4d2c9,'panel')
 academic(-204.18,49,79.49,18.4,4,'',0xd4d2c9,'panel')
 academic(-77,52,74,19.8,5,'E',0xd6ae89)
 academic(202,52,324,20,5,'E',0xdcb58f)
 academic(340,0,123,28,5,'G',0xd2ab86)
 academic(377,151,52,25,4,'',0xbebcaf,'panel')

 for(let i of [0,1,2,3]){
  let x=-444+i*87
  if(i===1||i===2)continue
  overpass(x,24,9,32,11.25)
 }
 overpass(177,27,10,32,11.1);overpass(305,28,10,32,11.1)

}
function others(){
 study();activity();services()
 overpass(353,-162,12,69,10)
 westernYards()
 for(let i of [9,35,103]){
  let [name,[x,z,w,d]]=plan.buildings[i]
  academic(x,z,w-1,d-1,[8,12].includes(i)?4:3,'',i===34?0xb17b5a:i===7?0x8a8178:0xcec5b2,'panel')
  if(name&&i!==35&&i!==9){
   for(let s of [-1,1])label({text:name,x,y:4.26,z:z+s*(d/2+.4),w:12,h:1.68,ry:s===1?0:PI,ink:'#ffeacc',bg:'#765141',font:'bold 135px KaiTi,serif'})
  }
 }
 residences()
 outsideCampus(()=>{
 for(let i=0;i<96;i++){
  let a=tau*i/96,r=rand(1090,1380),x=r*cos(a),z=r*sin(a)+105
  if(x<610&&x>-740&&z>570||z>930)continue
  let h=rand(23,67)
  box(x,h/2-8,z,rand(19,45),h+16,26,pick([0x9da9af,0xbbbfbb,0x8e949b,0xe0d7ce]),0,'farCity',0)
 }
 })
}
export function buildings(){teaching();library();overpass(-221,76,8.8,38.6,12.25);gym();gates();civic();researchDistrict();others();dining()}
