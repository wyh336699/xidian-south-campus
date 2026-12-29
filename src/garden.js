// Smaller species for the pedestrian layer. Shared meshes and deterministic
// placement use their own random stream to avoid altering the campus plan.
import {T,PI,tau,sin,cos,surface,texture,vec,paint,register,instance,mobile} from './core.js'
import {branches} from './botany.js'
import {sequence} from './surfaces.js'
import {lightMode} from './photography.js'
import {lawn,onDoorstep} from './grounds.js'
export function bushTexture(){
 const s=lightMode?512:896,c=surface(s),r=sequence(5297645)
 const {tiles}=branches(2,lightMode)
 c.translate(s*.5,s*.5)
 for(let j=0;j<18;j++){
  const a=j*2.39
  c.save();c.rotate(a)
  let size=s*r(.21,.385)
  let end=s*r(.273,.511)
  c.globalAlpha=r(.82,1)
  c.drawImage(tiles[j%4],-.5*size,-end,size,size)
  c.restore()
 }
 c.globalAlpha=1.
 return texture(c)
}
function mesh(){
 const p=[],col=[],uv=[],idx=[]
 function row(x,y,z,b,v){
  p.push(x,y,z);col.push(b,b,b);uv.push(0,v);return p.length/3-1
 }
 function end(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  return g
 }
 return {row,idx,end}
}
function chrysanthemum(){
 const m=mesh(),{row,idx}=m,r=sequence(73224)
 for(let j=0;j<26;j++){
  const a=tau*j*.381966,h=j/26
  const angle=r(.07,.25)+h*.89
  let R=r(.82,1.08)*(1.-h*.27),w=r(.096,.208)
  const at=(u,v,b,t=0)=>row(cos(a)*u*R*cos(angle)-v*sin(a),sin(angle)*u*R+t,sin(a)*u*R*cos(angle)+v*cos(a),b,u)
  const k=at(.04,0,.37)
  at(.59,-w,.76,.04);at(.62,w,.81,.06);at(.91,-w*.56,1.16,-.09);at(.98,w*.4,1.23,-.1)
  idx.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
 }
 return m.end()
}
function grassClump(){
 const m=mesh(),{row,idx}=m,r=sequence(6119)
 for(let j=0;j<27;j++){
  const a=j*2.4,h=r(.13,.34),w=r(.009,.022),d=r(.014,.102),lean=r(.06,.27)
  const at=(s,v,b)=>row(cos(a)*(d+lean*v*v)-s*sin(a),h*(v+.25*sin(v*PI))-.008,sin(a)*(d+lean*v*v)+s*cos(a),b,v)
  const k=at(-w,0,.29)
  at(w,.0,.38);at(-w*.71,.58,.97);at(w*.67,.54,.93);at(0,1,r(1.15,1.61))
  idx.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)
 }
 const g=m.end(),norm=g.attributes.normal
 for(let i=0;i<norm.count;i++)norm.setXYZ(i,norm.getX(i)*.43,.85,norm.getZ(i)*.42)
 return g
}
function willowTexture(){
 const c=surface(448,896),r=sequence(48762)
 c.lineWidth=2
 for(let i=0;i<19;i++){
  let x=r(29,418),y=r(5,97),a=r(0,tau)
  let l=r(381,727),k=r(.67,1)
  const pos=f=>x+13*sin(a+f*5)+3*cos(a+f*18)
  c.beginPath();c.moveTo(pos(0),y)
  for(let u=0;u<1;u+=.02)c.lineTo(pos(u),y+l*u)
  c.strokeStyle='#82765c';c.stroke()
  for(let j=0;j<98;j++){
   let u=r(.01,1),s=j%2===0?1:-1
   const L=r(19,48),w=r(2,6),b=Math.floor(k*r(146,256))
   c.fillStyle='rgb('+b+','+b+','+(b*.84|0)+')'
   c.beginPath();c.ellipse(pos(u)+s*6,y+l*u+L*.43,w,L*.59,s*r(.08,.68),0,tau);c.fill()
  }
 }
 return texture(c)
}
export function gardenMaterials(){
 const blossom=paint(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'',`
  outgoingLight+=diffuseColor.rgb*.215*(1.-lit*.87);
 `)
 register('bloom',chrysanthemum(),blossom)
 const sedge=paint(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'',`
  outgoingLight+=diffuseColor.rgb*.126*(1.-lit*.81);
 `)
 const init=sedge.onBeforeCompile
 sedge.onBeforeCompile=s=>{
  init(s)
  s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   transformed.x+=position.y*.115*sin(clock*1.88+dot(instanceMatrix[3].xz,vec2(.49,.95)));
  `)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);')
 }
 register('sedge',grassClump(),sedge)
 const willow=paint(new T.MeshLambertMaterial({map:willowTexture(),side:T.DoubleSide,alphaTest:.26}),'',`
   outgoingLight+=diffuseColor.rgb*(.27-.22*lit);
 `)
 const old=willow.onBeforeCompile
 willow.onBeforeCompile=s=>{
  old(s)
  s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float wind=sin(clock*1.43+dot(instanceMatrix[3].xz,vec2(.62,.44)));
   transformed.x+=(.5-position.y)*(.137*wind+.063*sin(position.y*7.+clock*1.8));
   transformed.z+=sin(position.y*5.+clock*1.4)*(.5-position.y)*.087;
  `)
 }
 register('trailing',new T.PlaneGeometry(1,1,2,6),willow)
}
export function blossom(x,y,z,col,a){
 const h=.092+.019*sin(a*13.3)
 instance('bloom',x,y,z,h,h,h,col,[.39*sin(a*13),a,.42*cos(a*6.4)],'bloom',2)
}
export function skirt(x,z,h,seed){
 if(!lawn(x,z)||onDoorstep(x,z))return
 const r=sequence(seed)
 if(r()<.41)return
 const n=r(1,lightMode?4:7)
 for(let j=0;j<n;j++){
  const a=j*2.4+r(-.25,.25),u=r(.38,1.21)
  const X=x+cos(a)*u,Z=z+sin(a)*u
  if(!lawn(X,Z))continue
  let scale=r(.48,1.33)
  instance('sedge',X,0,Z,scale,scale*r(.7,1.22),scale,
   [0x5d7430,0x949143,0x637b36,0x8b963d,0x5b6732][r(0,5)|0],a,'sedge',2)
 }
}
