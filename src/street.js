import {T,PI,tau,sin,cos,vec,color,rand,pick,clamp,scene,surface,texture,register,instance,box,rod,cylinder,ball,block,diskBlock,label,addMesh,lit,isSolid,within} from './core.js'
import {roads,tintGround,lawn} from './grounds.js'
const steel=0x4e5c61,black=0x20272d,brown=0x9c5735,linen=0xedeadb,silver=0xc2c8c8,brass=0xd8a950
const bulbs=[]
let glow,beam
function lamp(x,z,tall=false){
 if(isSolid(x,z,.6))return
 const h=tall?8.4:5.6
 cylinder(x,h/2,z,.079,h,steel,10,'m',3)
 cylinder(x,.38,z,.156,.76,steel,10,'m',1)
 cylinder(x,.76,z,.162,.066,brass,10,'m',1)
 cylinder(x,h-.73,z,.099,.09,brass,10,'m',1)
 cylinder(x,h+.17,z,.26,.57,0xfff1cb,10,'l',3)
 cylinder(x,h+.47,z,.41,.11,black,10,'m',3)
 for(let i=0;i<4;i++)cylinder(x+cos(i*PI/2)*.248,h+.16,z+sin(i*PI/2)*.248,.024,.56,black,10,'m',1)
 if(tall){
  for(let s of [-1,1]){
   rod(x,h-1.7,z,x+s*.97,h-.62,z,.055,steel,1)
   cylinder(x+s*.97,h-.46,z,.21,.57,0xffefc4,10,'l',3)
   cylinder(x+s*.97,h-.14,z,.32,.09,black,10,'m',3)
  }
 }
 tintGround(x,z,1.29,.61);diskBlock(x,z,.16)
 bulbs.push([x,h+.15,z])
}
function lights(){
 let c=surface(128),f=c.createRadialGradient(64,64,0,64,64,64)
 f.addColorStop(0,'rgba(255,229,165,1)');f.addColorStop(.09,'rgba(255,215,140,.68)');f.addColorStop(.28,'rgba(255,172,80,.22)');f.addColorStop(1,'rgba(255,163,55,0)')
 c.fillStyle=f;c.fillRect(0,0,128,128)
 const params={map:texture(c),depthWrite:false,transparent:true,blending:T.AdditiveBlending}
 glow=new T.PointsMaterial({...params,size:6.1})
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(bulbs.flat(),3))
 scene.add(new T.Points(g,glow))
 beam=new T.MeshBasicMaterial(params)
 register('pool',new T.PlaneGeometry(1,1).rotateX(-PI/2),beam)
 for(let [x,h,z] of bulbs)instance('pool',x,.051,z,h*2.5,1,h*2.5,0xffd686,0,'pool',5)
}
export function switchLights(){
 glow.opacity=lit.value*.74;beam.opacity=lit.value*.46;glow.visible=beam.visible=lit.value>.05
}
function bench(x,z,a=0){
 function piece(u,y,v,w,h,d,c){
  box(x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a),w,h,d,c,a,'m',1)
 }
 for(let j of [-1,1]){
  piece(j*.9,.22,0,.12,.45,.58,steel)
  piece(j*.9,.65,-.26,.10,.62,.11,steel)
  piece(j*.9,.69,0,.09,.065,.62,steel)
  piece(j*.9,.55,.25,.075,.29,.07,steel)
 }
 for(let i=0;i<5;i++)piece(0,.473,i*.121-.242,2.24,.071,.107,brown)
 for(let i=0;i<3;i++)piece(0,.596+i*.13,-.27,2.24,.115,.07,brown)
 block(x,z,a===0||a===PI?2.25:.6,a===0||a===PI?.6:2.25)
 tintGround(x,z,2.03,.55)
}
function bike(x,z,a=0){
 let c=pick([0x157b9f,0x0b6172,0x358a9c,0xe9a032,0x70af4e,0xef9431,0x832b39])
 const p=(u,y,v=0)=>[x+u*cos(a)+v*sin(a),y,z-u*sin(a)+v*cos(a)]
 function tube(u,y,U,Y,r,b,v=0,V=0){rod(...p(u,y,v),...p(U,Y,V),r,b,1)}
 for(let j of [-.56,.56]){
  instance('tor',...p(j,.35),.335,.335,.42,black,a,'m',1)
  instance('tor',...p(j,.35),.303,.303,.26,silver,a,'m',1)
  for(let k=0;k<6;k++)tube(j+.309*cos(k*PI/6),.35+.309*sin(k*PI/6),j-.309*cos(k*PI/6),.35-.309*sin(k*PI/6),.004,silver)
 }
 tube(-.56,.35,-.24,.79,.022,c);tube(-.56,.35,-.06,.31,.026,c)
 tube(-.06,.31,-.27,.89,.027,c);tube(-.06,.31,.37,.715,.035,c)
 tube(-.2,.74,.38,.75,.031,c);tube(.56,.35,.285,1,.029,black)
 tube(.285,1,.26,1.03,.025,black,-.26,.26)
 box(...p(-.27,.89),.245,.08,.18,black,a,'m',1)
 box(...p(.515,.865),.31,.23,.325,steel,a,'m',1)
 tintGround(x,z,1.32,.53,.67)
}
function parking(x,z,n,a=0){
 for(let j=0;j<n;j++){
  if(rand()<.15)continue
  let X=x+j*.77*sin(a),Z=z+j*.77*cos(a)
  bike(X,Z,a+rand(-.24,.24));diskBlock(X,Z,.35)
 }
}
function guide(x,z,ry,line1,line2){
 const face=(u,h,v)=>[x+u*cos(ry)+v*sin(ry),h,z-u*sin(ry)+v*cos(ry)]
 box(x,1.47,z,.106,2.94,.106,steel,ry)
 cylinder(x,.16,z,.18,.32,pewter)
 for(let j=0;j<2;j++){
  let y=2.61-j*.56
  box(...face(0,y,0),2.58,.51,.13,0x195555,ry)
  let [X,Y,Z]=face(0,y,.074)
  label({x:X,y:Y,z:Z,w:2.41,h:.476,ry,text:j?line2:line1,ink:'#fff8df',font:'bold 110px "Microsoft YaHei", sans-serif'})
 }
 diskBlock(x,z,.18);tintGround(x,z,1.42,.52)
}
const pewter=0x77807d
function bus(x,z){
 box(x,1.68,z,10.8,2.59,2.66,0x8eb93f)
 box(x,2.06,z,10.91,1.47,2.69,0x28383d)
 box(x,3,z,10.72,.24,2.58,cream)
 box(x-.5,3.22,z,4.83,.27,1.8,0xb1b9b3)
 for(let s of [-1,1]){
  for(let i=0;i<7;i++)box(x-4.51+1.48*i,2.11,z+s*1.354,1.37,1.23,.04,0x234550,0,'g')
  box(x,1.23,z+s*1.353,10.78,.17,.065,linen)
  for(let i of [-1,1])instance('c',x+i*3.22,.535,z+s*1.24,.53,.32,.53,black,[PI/2,0,0])
  for(let i of [-1,1])instance('c',x+i*3.22,.535,z+s*1.24,.29,.345,.29,0x7f8986,[PI/2,0,0])
  label({text:'西安电子科技大学',x,y:.88,z:z+s*1.357,w:3.95,h:.56,ry:s>0?0:PI,ink:'#fffbe6',font:'bold 133px KaiTi,serif'})
  for(let i of [-1,1])box(x+s*5.41,.84,z+i*.91,.09,.22,.44,0xffedd2,0,'l')
 }
 groundShadow(x,z);block(x,z,10.94,2.75)
}
function groundShadow(x,z){tintGround(x,z,8,.72,.43)}
const cream=0xe1e5dd
function researchRing(){
 let x=-324,z=235
 cylinder(x,1,z,16,2,0x9daba7,64);diskBlock(x,z,16)
 for(let j=0;j<3;j++){
  let a=tau*j/3
  box(x+25*cos(a),4,z+25*sin(a),13,8,14,0xb6afa2,-a)
  diskBlock(x+25*cos(a),z+25*sin(a),7)
 }
 for(let i=0;i<30;i++){
  let a=i*tau/30,b=(i+1)*tau/30,r=21
  let X=x+r*cos(a),Z=z+r*sin(a),u=x+r*cos(b),v=z+r*sin(b)
  if(i%10<2){cylinder(X,23,Z,.46,46,0x858e96);diskBlock(X,Z,.46)}
  for(let j=0;j<3;j++)rod(X,45-j*2.2,Z,u,45-j*2.2,v,.13,0xa2acb5)
  rod(X,40.6,Z,u,45,v,.123,0x99aabb)
  rod(X,45,Z,u,40.6,v,.125,0x8797a8)
 }
}
export function street(){
 for(let {walk,p,w,n} of roads){
  if(walk||!n)continue
  for(let j=1;j<p.length;j++){
   let [x,z]=p[j-1],[u,v]=p[j],len=Math.hypot(u-x,v-z)
   if(len<14)continue
   for(let l=10;l<len;l+=32){
    let X=x+(u-x)*l/len+(v-z)/len*(w*.5+1),Z=z+(v-z)*l/len-(u-x)/len*(w*.5+1)
    if(within(X,Z)&&Math.abs(X)>80)lamp(X,Z,true)
   }
  }
 }
 for(let s of [-1,1]){
  for(let i=0;i<6;i++){
   let z=-229.2+i*27
   lamp(38*s,z,true);bench(s*53.9,z+2,s<0?PI/2:-PI/2)
  }
  lamp(s*28,-83,true)
  for(let j=0;j<5;j++){lamp(s*13-3,-279-j*38);bench(488+27*s,265+j*9,-s*PI/2)}
  for(let j=0;j<4;j++)lamp(488+s*35,234+j*17,true)
  for(let j=0;j<3;j++)bench(s*(25+4*j),-84,PI)
  for(let j=0;j<3;j++)bench(-86,130+s*(25+j*4),-PI/2)
  if(s>0)for(let j=0;j<5;j++)lamp(-327-j*42,149)
  for(let j=0;j<4;j++)lamp(431+j*26,73+s*30,true)
 }
 for(let j=0;j<4;j++){if(j!==2)lamp(-99,88+j*22);lamp(-83,89+j*21,true)}
 for(let j=0;j<5;j++)bench(-358-j*28,149,PI)
 guide(19,-135,PI,'↑  观光塔','图书馆  →')
 guide(-24,-103,PI,'←  信远楼','图书馆  ↗')
 guide(-22,71,PI,'图书馆  →','←  东门')
 guide(-89,104,PI/2,'←  图书馆','礼仪广场  ↗')
 guide(502,80,PI/2,'↑  主雕塑','←  体育馆')
 guide(502,261,PI,'↑  远望谷体育馆','东门  ↓')
 guide(-536,-51,0,'←  西门','北操场  ↖')
 guide(60,-247,0,'↑  竹园餐厅','海棠餐厅  ↖')
 guide(-69,-250,0,'↑  海棠公寓','竹园餐厅  →')
 parking(-105,158,17,PI/2);parking(-94,88,17);parking(-155,-24,22,PI/2)
 parking(129,-24,13,PI/2);parking(-488,-23,15,PI/2);parking(332,68,12,PI/2)
 parking(-420,419,15,PI/2);parking(-307,-348,13,PI/2);parking(119,-260,18,PI/2)
 bus(-115,-30);bus(158,-33);bus(378,80)
 researchRing()
 lights();switchLights()
}
