import {T,plan,PI,tau,sin,cos,clamp,rand,scene,vec,mobile,surface,texture,paint,within,box,cylinder,block,addMesh,diskBlock,rod} from './core.js'
export const roads=plan.roads.map(([k,p,n])=>{
 const walk=k==='footway'||k==='steps',w=walk?(k==='steps'?4:2.6):n?10:k==='residential'?7:6.7
 return {walk,p,w,n}
})
const coarse=mobile?1:2, W=2048*coarse
let gr,mask
export function lawn(x,z){
 let u=(x+1024)*coarse|0,v=(z+768)*coarse|0
 return u>0&&v>0&&u<W&&v<W&&mask[(v*W+u)*4+1]-mask[(v*W+u)*4]>26
}
export function tintGround(x,z,r,dark=.42,squash=1){
 let g=gr.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,'rgba(38,34,31,'+dark+')');g.addColorStop(.45,'rgba(43,37,31,'+dark*.45+')');g.addColorStop(1,'rgba(43,37,31,0)')
 gr.save();gr.translate(x,z);gr.scale(1,squash);gr.fillStyle=g;gr.fillRect(-r,-r,r*2,r*2);gr.restore()
}
export function groundShade(x,z,w,d){
 gr.save()
 gr.shadowColor='rgba(40,32,30,.55)';gr.shadowBlur=5.5*coarse;gr.fillStyle='#6e6c61'
 gr.fillRect(x-w*.5,z-d*.5,w,d);gr.restore()
}
export const lake=plan.areas[8][3]
export function plot(){
 gr=surface(W)
 let g=gr
 g.scale(coarse,coarse);g.translate(1024,768)
 function poly(p,c,w=0){
  g.beginPath()
  for(let [x,z] of p)g.lineTo(x,z)
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function rect(x,z,w,d,c){g.fillStyle=c;g.fillRect(x-w/2,z-d/2,w,d)}
 function circle(x,z,r,c){g.fillStyle=c;g.beginPath();g.arc(x,z,r,0,tau);g.fill()}
 rect(0,256,2048,2048,'#809444')
 poly(plan.boundary,'#8aac54')
 for(let [n,k,b,p] of plan.areas)if(k==='park'||k==='wood')poly(p,'#759f4a')
 g.lineJoin='round';g.lineCap='round'
 for(let r of roads)if(r.walk)poly(r.p,'#d3c7af',r.w)
 for(let r of roads)if(!r.walk)poly(r.p,'#cfc8b7',r.w+5.2)
 for(let r of roads)if(!r.walk)poly(r.p,'#e6dfce',r.w+.92)
 for(let r of roads)if(!r.walk)poly(r.p,'#777e83',r.w)
 for(let {walk,p,w,n} of roads)if(n&&!walk){
  g.setLineDash([4,5]);poly(p,'#f6edbc',.25);g.setLineDash([])
 }
 for(let z of [-32,77,175,-242,399]){
  for(let x of [-541,-96,85,265,534])if(roads.some(r=>!r.walk&&r.p.some(([a,b])=>Math.hypot(a-x,b-z)<5.5))){
   for(let i=-4;i<=4;i++)rect(x+10,z+i*.98,3.6,.54,'#e9e9dd')
  }
 }
 const paving='#ded8ca',edging='#aaa79d'
 rect(0,-130,146,209,paving)
 rect(-3,-354,42,225,paving)
 rect(0,-13,153,81,paving)
 rect(0,43,101,54,paving)
 rect(-5,96,39,59,paving)
 for(let j=-235;j<-26;j+=6.8)rect(0,j,146,1.3,'#bdb9b0')
 for(let j=-23;j<=36;j+=4)rect(0,j,148,.58,'#c0b9a5')
 for(let side of [-1,1]){
  for(let j=0;j<5;j++){
   rect(side*35,-215+27*j,35,24,'#c1beac')
   rect(side*35,-215+27*j,34.4,23.4,'#8db04b')
  }
  rect(side*65,-164,6,143,'#8da842')
  rect(side*56,-164,1.5,143,'#8da842')
  for(let j=0;j<9;j++)rect(side*(58+j*1.6),-62,1,55,'#a4b261')
 }
 rect(0,-153,33,164,'#dfd7c9')
 for(let j=0;j<6;j++)rect(0,-229+27*j,33,1.1,'#bdb9af')
 for(let k=-1;k<=1;k+=2)rect(k*16,-153,.7,164,edging)
 rect(-147,121,115,79,paving)
 rect(-178,111,135,50,paving)
 for(let x=-204;x<-87;x+=8)rect(x,120,.75,73,edging)
 circle(-7,183,42,paving);circle(-7,183,34,'#a0ad67');circle(-7,183,21,paving)
 rect(487,349,142,152,paving);circle(488,347,72,paving);circle(488,347,64,'#b2957b');circle(488,347,57,paving)
 rect(498,466,157,129,paving)
 for(let i=0;i<7;i++)rect(552,411+i*8,46,.7,'#b0ac9f')
 for(let i=0;i<7;i++)rect(525+i*8,436,.68,65,'#b5b0a2')
 rect(457,74,101,18,paving);circle(460,73,33,paving);circle(460,73,24,'#b36046');circle(460,73,19,'#e6decd')
 rect(583,76,90,70,'#a7a998');rect(555,77,30,72,paving);rect(579,77,65,46,'#8eab54')
 rect(548,74,25,41,'#88a942')
 rect(170,300,142,156,paving)
 for(let [n,b] of plan.buildings){
  const [x,z,w,d]=b
  if(n.endsWith('餐厅')||n==='信远楼'||n==='大学生活动中心')rect(x,z,w+10,d+20,paving)
 }
 for(let [x,z] of [[-639,-366],[-647,263]]){
  rect(x,z,115,187,'#819657')
  for(let i=0;i<2;i++){
   const c=i?'#68a66b':'#b95845',r=i?36:45
   rect(x,z,2*r,85,c)
   for(let j of [-1,1])circle(x,z+j*42.5,r,c)
  }
  for(let j=0;j<12;j++)rect(x,z+j*8.6-47.3,65,8.6,j%2?'#6aad70':'#74b978')
  g.strokeStyle='#f7f4df';g.lineWidth=.44
  for(let j=0;j<=8;j++){let r=36+1.12*j;g.beginPath();g.arc(x,z+42.5,r,0,PI);g.arc(x,z-42.5,r,PI,tau);g.closePath();g.stroke()}
  g.strokeRect(x-32,z-51,64,102);g.beginPath();g.arc(x,z,9.15,0,tau);g.stroke();rect(x,z,64,.4,'#fffbed')
  for(let side of [-1,1]){
   g.strokeRect(x-20,z+side*51,40,-side*16);g.strokeRect(x-9,z+side*51,18,-side*5.5)
   for(let s of [-1,1]){cylinder(x+s*3.66,1.22,z+51*side,.09,2.44,0xffffff);rod(x+s*3.66,2.44,z+51*side,x+s*3.66,0,z+53*side,.055,0xffffff)}
   box(x,2.44,z+51*side,7.5,.14,.14,0xffffff)
  }
  for(let i=0;i<6;i++){
   let a=i*PI/3,X=x+sin(a)*55,Z=z+cos(a)*91
   cylinder(X,12,Z,.21,24,0xc7c8c2);box(X,24,Z,5,2,.42,0xfff4df,-a,'l')
  }
 }
 for(let [n,k,[x,z,w,d]] of plan.areas){
  if(k==='pitch'&&d<90){
   let u=Math.max(1,Math.round(w/18)),v=Math.max(1,Math.round(d/30))
   rect(x,z,w,d,'#519783')
   for(let i=0;i<u;i++)for(let j=0;j<v;j++){
    let a=x-w/2+(i+.5)*w/u,b=z-d/2+(j+.5)*d/v,r=w/u*.42,l=d/v*.44
    rect(a,b,r*2,l*2,'#ba765b')
    g.lineWidth=.35;g.strokeStyle='#fffdeb';g.strokeRect(a-r,b-l,2*r,2*l);g.beginPath();g.arc(a,b,2,0,tau);g.stroke();rect(a,b,r*2,.3,'#fffdeb')
    for(let s of [-1,1]){
     cylinder(a,1.9,b+s*(l+.4),.08,3.8,0x236a72)
     box(a,3.4,b+s*(l-.6),1.85,1.05,.15,0xf8f9ea)
     box(a,3,b+s*(l-.9),.56,.06,.67,0xe55d24)
     diskBlock(a,b+s*(l+.4),.12)
    }
   }
  }else if(k==='swimming_pool'){rect(x,z,w+10,d+10,paving);rect(x,z,w,d,'#39b5cb');for(let i=1;i<8;i++)rect(x-w/2+i*w/8,z,.27,d,'#ffffff')}
 }
 poly(lake,'#7bd2c8')
 const shape=new T.Shape(lake.map(([x,z])=>new T.Vector2(x,-z)))
 const water=paint(new T.MeshLambertMaterial({color:0x50aaa5,side:T.DoubleSide}),'',`
   vec2 p=vPosW.xz;
   float wave=fbm(p*vec2(.8,4.)+clock*vec2(.14,.4));
   outgoingLight=mix(outgoingLight*(.42+.64*wave),skyHaze,.58-.55*abs(normalize(vViewPosition).y));
   outgoingLight+=sunCol*.72*smoothstep(.72,.81,wave);`)
 let l=addMesh(new T.ShapeGeometry(shape).rotateX(-PI/2),water,0,.1,0,false);l.receiveShadow=true
 for(let i=1;i<lake.length;i++){
  let [x,z]=lake[i-1],[a,b]=lake[i];rod(x,.14,z,a,.14,b,.38,0xaca291,0,'b')
 }
 mask=g.getImageData(0,0,W,W).data
}
export function finishTerrain(){
 let g=new T.PlaneGeometry(2048,2048)
 const mat=paint(new T.MeshLambertMaterial({map:texture(gr)}),`
  vec2 xz=vPosW.xz;
  float s=snoise(xz*33.);
  float clump=snoise(xz*.17)*.28+snoise(xz*2.)*.22+snoise(xz*.037)*.5;
  float grass=smoothstep(.018,.07,diffuseColor.g-diffuseColor.r);
  float pavement=smoothstep(.275,.45,diffuseColor.r)*(1.-grass);
  vec2 cell=xz*vec2(.87,1.57);
  vec2 edge=abs(fract(cell)-.5)/max(fwidth(cell),vec2(.0001));
  float joint=(1.-min(1.,min(edge.x,edge.y)))*(1.-smoothstep(.07,.45,fwidth(cell.y)));
  float tile=hash(floor(cell+.5));
  diffuseColor.rgb*=.92+(s-.5)*.23+(.14+.43*grass)*(clump-.5)+.08;
  diffuseColor.rgb*=1.+pavement*((tile-.5)*.07-joint*.29);
  diffuseColor.rgb+=vec3(.03,.029,.01)*grass*smoothstep(.63,.95,s);
 `)
 let o=addMesh(g,mat,0,0,256,false);o.rotation.x=-PI/2;o.receiveShadow=true
 let b=addMesh(new T.PlaneGeometry(5000,5000),new T.MeshLambertMaterial({color:0x709550}),0,-.52,0,false);b.rotation.x=-PI/2
 mask=null
}
