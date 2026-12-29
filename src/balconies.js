import {T,instance,register,paint,surface,texture,PI,tau,sin,cos} from './core.js'
import {sequence} from './surfaces.js'

// One instanced face for the ventilator, mounting screws and condenser fins.
function radiator(){
 const g=surface(640,432)
 const casing=g.createLinearGradient(0,0,0,432)
 casing.addColorStop(0,'#eeeae3');casing.addColorStop(.3,'#deded9');casing.addColorStop(.86,'#dad9d4');casing.addColorStop(1,'#bab8b0')
 g.fillStyle=casing;g.fillRect(0,0,640,432)
 const round=(x,y,r,c,stroke=0)=>{
  g.beginPath();g.arc(x,y,r,0,tau)
  if(stroke){g.lineWidth=stroke;g.strokeStyle=c;g.stroke()}
  else{g.fillStyle=c;g.fill()}
 }
 g.fillStyle='#9d9c96';g.fillRect(447,4,2,420)
 g.fillStyle='#f3f1ea';g.fillRect(450,4,3,420)
 g.fillStyle='#928f86';g.fillRect(463,289,151,2)
 for(let j=0;j<9;j++){
  g.fillStyle='#5e6261';g.fillRect(498,318+8*j,94,5)
  g.fillStyle='#e7e5db';g.fillRect(498,323+8*j,94,2)
 }
 round(219,218,194,'#f4f3ed')
 round(219,215,194,'#aba9a3',5)
 round(219,217,183,'#303537')
 g.save();g.translate(219,217)
 for(let i=0;i<3;i++){
  g.rotate(tau/3)
  g.beginPath();g.moveTo(-34,-9);g.bezierCurveTo(-109,-76,-95,-118,-12,-169)
  g.bezierCurveTo(48,-194,151,-54,88,-20);g.lineTo(18,-3)
  g.fillStyle='#525957';g.fill()
 }
 for(let j=0;j<17;j++){
  round(0,0,39+8.48*j,'#858b8c',3.4)
  round(0,-1,39+8.48*j,'#b2b5b1',1.1)
 }
 for(let j=0;j<16;j++){
  g.rotate(tau/16)
  g.fillStyle='#b2b6b4';g.fillRect(-2,37,4,142)
 }
 round(0,0,38,'#828987');round(0,-1,34,'#bfc0b9')
 g.restore()
 g.fillStyle='#679396';g.fillRect(488,45,118,26)
 g.fillStyle='#fdfcf7';g.fillRect(493,52,31,13)
 g.fillStyle='#bbbdba';g.fillRect(501,93,96,4)
 for(let i of [16,432,625])for(let j of [16,415])round(i,j,5,'#858886')
 const rnd=sequence(82316)
 for(let i=0;i<2100;i++){
  g.fillStyle='rgba(62,58,41,.064)';g.fillRect(rnd(0,640),rnd(0,432),rnd(1,5),rnd(1,5))
 }
 register('condenser',new T.PlaneGeometry(1,1),paint(new T.MeshLambertMaterial({map:texture(g)})))
}
function cloth(){
 // A convex fold over the handrail. Vertical hems hang at unequal lengths.
 const g=new T.PlaneGeometry(1,1,17,10)
 const p=g.attributes.position,c=[]
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),h=.5-p.getY(i)
  let z=.052+.039*sin(16.1*u+1.48*h)+.021*cos(28.2*u-.65*h)
  let v=1-.059*Math.cos(6*u)
  p.setXYZ(i,u*(1.+.063*h),.043-h*v,z*(.13+h)+.052*Math.min(1,13*h))
  let k=.82+.119*sin(16.1*u+1.48*h)+(h>.74&&h<.86?.201:0.)
  c.push(k,k,k)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.computeVertexNormals()
 register('fabric',g,paint(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),`
  float fleck=(snoise(vPosW.xy*154.)+snoise(vPosW.yz*121.))*.11;
  diffuseColor.rgb*=.924+fleck;
 `))
}
radiator();cloth()
export function vent(f,x,y,v,w,h){
 const [X,Z]=f.pos(x,v)
 instance('condenser',X,y,Z,w,h,1,0xffffff,f.angle,'condenser',2)
 f.b(x,y-h*.57,v-.23,w*.91,.043,.46,0x575a56,'m',2)
}
const planters=[]
export function plantBalconies(){
 for(const args of planters)instance(...args)
 planters.length=0
}
const linens=[0x879fa8,0x9f583f,0xa89986,0xd3c6ac,0x485867,0xc3c6bb,0x5a716c,0x8c5556,0x737690,0xbec8c4,0x48657d]
export function living(f,x,y,z,width,seed){
 const r=sequence(seed*10327+239017)
 if(r()>.31)return
 const off=r(-.23,.24)*width
 const [X,Z]=f.pos(x+off,z+.054)
 const type=r()
 if(type<.68){
  const w=r(.47,1.28),h=r(.46,.91),clr=linens[r(0,linens.length)|0]
  instance('fabric',X,y+.027,Z,w,h,1,clr,f.angle,'fabric',2)
  f.b(x+off,y+.05,z+.015,w,.061,.146,clr,'m',2)
  for(let d of [-1,1])f.b(x+off+d*w*.4,y+.064,z+.087,.023,.082,.029,0x625954,'m',2)
  if(type<.117&&width>2.92){
   const d=off>0?-.99:.99
   const [a,b]=f.pos(x+off+d,z+.066)
   instance('fabric',a,y+.047,b,.47,.63,1,linens[r(0,linens.length)|0],f.angle,'fabric',2)
  }
 }else{
  const U=x+off
  const [u,v]=f.pos(U,z-.153)
  f.b(U,y+.061,z-.157,.61,.21,.287,0x965f49,'m',2)
  f.b(U,y+.157,z-.157,.65,.066,.309,0xc5916f,'m',2)
  const t=[0x4e7b3e,0x6d8949,0x456c38][r(0,3)|0]
  planters.push(['le',u,y+.322,v,r(.62,.98),r(.38,.75),.59,t,r(0,PI),'le',2])
 }
}
