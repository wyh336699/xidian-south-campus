import {bushTexture,blossom} from './garden.js'
import {T,PI,tau,sin,cos,rand,pick,clamp,color,vec,surface,texture,register,instance,box,cylinder,rod,ball,diskBlock,within,isSolid,plan,mobile,paint} from './core.js'
import {plant} from './woodland.js'
import {roads,tintGround,lawn,inWater,onDoorstep} from './grounds.js'
import {places} from './places.js'
const vistas=places.slice(1).map(([n,x,z,X,Z],i)=>{
 // Keep the planted clearance along the original lakeside path even after moving its view nearer the water.
 if(i+1===49){x=-402;z=148;X=-452;Z=162}
 const d=Math.hypot(X-x,Z-z)
 return {x,z,ux:(X-x)/d,uz:(Z-z)/d,l:Math.min(i>=29?62:29,d-2),width:i>=29?5.3:3.9}
})
export function inView(x,z){
 for(const v of vistas){
  const dx=x-v.x,dz=z-v.z
  if(Math.abs(dx)>70||Math.abs(dz)>70)continue
  const p=dx*v.ux+dz*v.uz
  if(p> -3&&p<v.l&&Math.abs(dx*v.uz-dz*v.ux)<v.width+Math.min(4,p*.115))return true
 }
 return false
}
// A shared cluster of tilted sprays. Normals follow the canopy volume, not the flat leaves.
function foliageShape(){
 let pos=[],uv=[],norm=[],idx=[],col=[]
 function spray(x,y,z,w,h,a,p,b){
  const rot=new T.Euler(p,a,b,'YXZ'),j=pos.length/3
  for(let u of [0,1])for(let v of [0,1]){
   let P=vec(w*(u-.5),h*(v-.5),0).applyEuler(rot).add(vec(x,y,z))
   pos.push(P.x,P.y,P.z);uv.push(u,v)
   let n=vec(P.x,P.y+.42,P.z).normalize();norm.push(n.x,n.y,n.z)
   let k=clamp(1.+P.y*1.17,.34,1.48)
   col.push(k,k,k)
  }
  idx.push(j,j+2,j+3,j,j+3,j+1)
 }
 for(let i=0;i<3;i++)spray(0,0,0,1,1,i*PI/3,.08,i*.18)
 for(let j=0;j<2;j++)for(let i=0;i<5;i++){
  let a=i*tau/5+j*.52
  spray(.231*sin(a),j*.31-.16,.231*cos(a),.66,.65,a,j?-.78:.48,rand(-.82,.82))
 }
 spray(0,0,0,1,1,0,PI*.5,0)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx)
 return g
}
function leaves(){
 // Keep the layout seed aligned with the earlier ground plan.
 for(let i=0;i<138*(3+125*6);i++)rand()
 let m=paint(new T.MeshLambertMaterial({map:bushTexture(),side:T.DoubleSide,vertexColors:true,alphaTest:.31,alphaToCoverage:false}),'',`
  outgoingLight+=diffuseColor.rgb*(.21-.13*lit);
  outgoingLight+=sunCol*diffuseColor.rgb*.24*pow(max(0.,dot(normalize(vPosW-cameraPosition),lightDir)),1.7);`)
 // Wind follows world position so adjacent clusters on a branch move together.
 const finishLeaves=m.onBeforeCompile
 m.onBeforeCompile=s=>{
  finishLeaves(s)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);')
  s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   #ifdef USE_INSTANCING
    vec3 root=instanceMatrix[3].xyz;
    float wave=clock*1.62+root.x*.22+root.z*.17+sin(root.y*.4+clock*.48);
    float flex=.006+max(0.,position.y+.24)*.017;
    transformed.x+=flex*(sin(wave)+.33*sin(wave*2.73+position.z*3.3));
    transformed.z+=cos(wave*.88+position.x)*flex*.56;
   #endif
  `)
 }
 m.shadowSide=T.DoubleSide
 register('le',foliageShape(),m)
 register('wood',new T.CylinderGeometry(.57,1,1,7),null)
}
const landColors=[0x55844e,0x84933c,0x679044,0x88a248,0x467445,0x386135,0x919c47,0xc16e30,0xd49735,0xe5b229,0x9fa342,0x698539]
const autumn=[0xf6bc31,0xe4af23,0xef9719,0xf4c436,0xfbd138,0xe3b024]
export const trees=[]
const quota=new Set()
function leaf(x,y,z,w,h,d,c,q=3){
 const yaw=rand(0,tau)
 if(!onDoorstep(x,z,w*.3))instance('le',x,y,z,w,h,d,c,yaw,'le',q)
}
export function tree(x,z,h=rand(7,14),col=pick(landColors),shape=0,hero=false){
 if(x>535&&x<562&&z< -204&&z> -221)return
 if(inView(x,z)||isSolid(x,z,.72)||!within(x,z)||inWater(x,z))return
 let a=Math.floor(x/4)*3000+Math.floor(z/4)
 if(quota.has(a))return
 quota.add(a);trees.push([x,z,h,col])
 const r=h*rand(.013,.019),width=h*(shape?.38:.66)*rand(.85,1.16)
 // Preserve the original site generator's sequence. Tree shape and LOD have
 // an independent stream and cannot move later entrances, paths or trees.
 const count=hero?7:3
 const consumed=2+count*(5+Number(!shape)+(hero?2:0))+(hero?count:2)
 for(let i=0;i<consumed;i++)rand()
 diskBlock(x,z,r)
 tintGround(x,z,width*.86,.62,.81)
 tintGround(x,z,1.07,.75,.85)
 plant(x,z,h,col,shape,hero,width)
}
export function flowerbed(x,z,w,d,flower=true){
 let nx=Math.max(1,Math.round(w/1.2)),nz=Math.max(1,Math.round(d/1.2))
 box(x,.17,z,w+.42,.34,d+.42,0xb0a694)
 box(x,.35,z,w,.18,d,0x695842)
 tintGround(x,z,w*.79,.6,d/w)
 for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){
  let X=x+w*((i+.5)/nx-.5),Z=z+d*((k+.5)/nz-.5)
  leaf(X,.67,Z,2.14,1.23,2.16,pick([0x4c8029,0x508032,0x698625]),3)
  if(flower)for(let n=0;n<12;n++){
   let a=rand(0,tau),r=rand(.05,.71)
   blossom(X+cos(a)*r,rand(1.046,1.165),Z+sin(a)*r,pick([0xe54334,0xf5ab47,0xffe79b,0xffdfd3,0xb02245]),a)
  }
 }
}
function wild(x,z){
 if(!lawn(x,z)||isSolid(x,z,2)||!within(x,z)||inWater(x,z))return false
 if(x<-541&&((z< -91)||(z>159&&z<605)))return false
 if(x>-84&&x<80&&z<77&&z>-462)return false
 if(x>390&&x<614&&z>15&&z<165)return false
 if(x>317&&x<588&&z>220&&z<509)return false
 if(x<-284&&x>-363&&z>197&&z<274)return false
 if(Math.hypot(x+428,z-250)<42)return false
 if(Math.abs(x+6)<64&&z<250&&z>80)return false
 if(x<-73&&z>89&&z<168&&x>-294)return false
 if(Math.abs(x-174.5)<15&&z>136&&z<223)return false
 if(x>103&&x<225&&z>231&&z<347)return false
 return true
}
export function treesAndBeds(){
 leaves()
 for(let s of [-1,1]){
  for(let j=0;j<19;j++){
   tree(55*s,-224+j*8.35,rand(11,15),pick(autumn),1,true)
   tree(67*s,-224+j*8.93,rand(10,14),pick(landColors),0,true)
   tree(77*s,-226+j*8.7,rand(8,13),pick(landColors),0,false)
  }
  for(let j=0;j<19;j++)tree(-3+17*s,-451+10.8*j,rand(9,14),pick(autumn),1,true)
  for(let j=0;j<9;j++)tree((15.5+j*5.42)*s,71,rand(7,11),pick(landColors),0,true)
  for(let j=0;j<10;j++)tree(488+55*s,245+j*9.8,rand(8,12),pick(landColors),0,true)
  for(let j=0;j<6;j++)tree(488+46*s,234+j*9.8,rand(7,11),pick(autumn),1,true)
  for(let j=0;j<12;j++)tree(399+11*j,73+s*47,rand(10,15),pick(autumn),1,true)
  for(let j=0;j<8;j++)tree(535+s*9,145+j*9.6,rand(12,15),pick(autumn),1,true)
  for(let j=0;j<9;j++)if(s>0||j<1||j>5)tree(-42+s*63,91+j*10.2,rand(9,14),pick(landColors),1,true)
  for(let j=0;j<9;j++)tree((-96+j*7.15),121+s*38,rand(11,15),pick(landColors),1,true)
  for(let j=0;j<11;j++){
   let x=(84+j*9.4)*s
   if(Math.abs(x)<101)continue
   tree(x,-23,rand(7.2,10.8),pick(landColors),0,true)
  }
  for(let j=0;j<5;j++){
   flowerbed(s*51.9,-215+j*27,1.47,15,j%2===0)
   if(s<0||j!==4)flowerbed(s*25,-226.5+j*27,13.6,1.35,true)
  }
  flowerbed(s*41,-73.1,14,1.55)
  flowerbed(488+27*s,273,12,2.56)
  if(s<0)flowerbed(-106.5,126.96,9.47,1.67)
  else flowerbed(-105.8,150.28,5.61,1.28)
  flowerbed(460,73+s*20,18,2.1)
 }
 for(let [x,z] of [[-36,-95],[39,-95],[-19.5,-125],[21.5,-125],[-24,-140],[23,-140],[-34,-140],[36,-143],[-45,-87],[48,-88],[51,-83],[-41,-68],[42,-68],[56,-63],[-55,-59]]){
  tree(x,z,rand(10,15),z<-122?pick(autumn):pick(landColors),0,true)
 }
 for(let {walk,p,w,n} of roads){
  if(walk)continue
  for(let i=1;i<p.length;i++){
   let [x,z]=p[i-1],[X,Z]=p[i],L=Math.hypot(X-x,Z-z)
   if(L<6)continue
   let ex=(X-x)/L,ez=(Z-z)/L
   for(let s of [-1,1])for(let j=rand(2,9);j<L;j+=rand(8,12)){
    let a=x+ex*j+ez*s*(w/2+3.4),b=z+ez*j-ex*s*(w/2+3.4)
    if(wild(a,b))tree(a,b,rand(8.2,13.5),n==='银杏大道'||n==='内环南路'?pick(autumn):pick(landColors),rand()<.36)
   }
  }
 }
 for(let i=0;i<(mobile?3300:6750);i++){
  let x=rand(-715,611),z=rand(-471,868)
  if(wild(x,z))tree(x,z,rand(6.5,16.5),pick(landColors),rand()<.22)
 }
 for(let i=0;i<740;i++){
  let x=rand(-532,399),z=rand(-329,412)
  if(wild(x,z))leaf(x,.9,z,rand(2,5),rand(1.5,3.2),rand(2,6),pick(landColors))
 }
}
