import {T,PI,tau,sin,cos,box,rod,cylinder,block,diskBlock,ball,label,paint,addMesh,instance} from './core.js'
import {frame,entrance,curtain,rail,porcelain,chalk,iron,navy,zinc,limestone,bronze} from './architecture.js'
import {tintGround,groundShade} from './grounds.js'
const wine=0x793836,clay=0xbb825d,granite=0x938f88,walnut=0x603c32
// East and west stairs on the stone plinth
export function monumentFloor(x,z){
 const dx=Math.abs(x-460),dz=Math.abs(z-73)
 if(dx<=4.55&&dz<8.57)return 1.5
 if(dx<=9.05&&dz<3.52)return .15*Math.ceil((9.05-dx)/.45)
 return 0
}
function stone(){
 const x=460,z=73
 const o=frame(x,z,PI/2),{b}=o
 b(0,.75,0,17.14,1.5,9.1,0x8d908d,'ashlar')
 b(0,1.48,0,17.32,.12,9.17,0xb1b3af)
 for(let s of [-1,1]){
  for(let i=0;i<10;i++){
   const h=1.5-i*.15
   b(0,h*.5,s*(4.775+i*.45),7.04,h,.453,0x93938f)
   b(0,h-.015,s*(4.803+i*.45),7.11,.051,.482,0xbec2be,'m',1)
  }
  for(let u of [-5.93,5.93]){
   b(u,.49,5.45*s,4.83,.98,1.84,granite,'ashlar')
   b(u,.24,7.09*s,4.83,.48,1.43,granite,'ashlar')
   o.footprint(u,6.14*s,4.82,3.11)
  }
  for(let j=-2;j<=2;j++){
   const U=s*7.41,V=j*1.77
   b(U,1.77,V,.75,.47,.76,granite)
   const [a,d]=o.pos(U,V)
   ball(a,2.31,d,.39,.51,.38,0x4b7736,1)
   o.footprint(U,V,.79,.79,false)
  }
 }
 // An irregular, bevelled Taishan stone. The writing runs in vertical columns.
 const outline=[[-2.09,0],[-2.17,.69],[-2.07,1.27],[-2.22,2.35],[-2.19,3.07],[-2.32,3.32],[-2.18,3.81],[-1.71,4.11],[-1.51,4.76],[-1.42,5.98],[-.68,6.42],[.04,6.54],[.93,6.97],[1.32,6.76],[1.91,6.55],[2.08,5.97],[2,5.04],[2.2,4.21],[2.14,3.05],[2.25,1.42],[2.57,.29],[2.27,0]]
 const profile=new T.Shape(outline.map(([a,y])=>new T.Vector2(a,y)))
 const g=new T.ExtrudeGeometry(profile,{depth:1.61,steps:1,bevelSegments:2,bevelSize:.091,bevelThickness:.16})
 const mat=paint(new T.MeshLambertMaterial({color:0xceb7a1}),`
  vec2 st=vec2(vPosW.z+.42*vPosW.x,vPosW.y);
  float grain=snoise(st*100.)-.5;
  float vein=fbm(st*vec2(.63,2.1)+snoise(st*1.8)*.32);
  diffuseColor.rgb*=.968+grain*.4+.26*(vein-.4)-.17*smoothstep(.65,.73,vein);
 `)
 let rock=addMesh(g,mat,x-.8,1.54,z)
 rock.rotation.y=PI/2
 block(x,z,2.06,4.65);tintGround(x,z,12,.6)
 const rows=[['全心全意为人',.883,6.26],['民服务',-.176,6.07]]
 for(let [text,u,y] of rows){
  for(let j=0;j<text.length;j++){
   o.sign(text[j],u+sin(j*3.04)*.083,y+1.48-j*.95,1.01,1.12,1.11,{ink:'#811b22',font:'bold 171px KaiTi,serif'})
  }
 }
 // Stone pillars in two arcs leave both paths along the axis open.
 for(let s of [-1,1])for(let j=0;j<7;j++){
  const a=(j-3)*.397+(s<0?PI:0),X=x+27*sin(a),Z=z+27*cos(a)
  const p=frame(X,Z,a)
  p.b(0,.24,0,2.07,.48,2.07,0xc9bfb1)
  p.b(0,1.39,0,1.56,2.27,1.56,0x816057,'ashlar')
  p.b(0,5.94,0,1.48,6.93,1.48,0xede8dd,'ashlar')
  p.b(0,9.45,0,1.55,.14,1.56,0xd1c8bc)
  for(let side of [-1,1])for(let u=-2;u<=2;u++)p.b(u*.29,5.86,side*.755,.037,6.6,.045,0xc1b9b0,'m',1)
  diskBlock(X,Z,1.084);tintGround(X,Z,2.35,.7)
 }
}
function glassTowers(){
 for(let s of [-1,1]){
  const z=73.5+s*49.62,o=frame(412,z),H=29.25,w=21.22,d=43.2
  o.footprint(0,0,w,d)
  o.b(0,H*.5,0,w,H,d,0x344652,'g')
  for(let side=0;side<4;side++){
   const f=o.side(w,d,side),{b,win}=f,W=side%2?d:w
   const n=side%2?9:4
   for(let j=0;j<7;j++){
    const Y=(j+.5)*H/7
    for(let k=0;k<n;k++){
     const X=(k+.5-n/2)*W/n
     win(X,Y,.081,W/n-.6,H/7-.2,0x345764)
     for(let l of [-1,1])b(X+W/n*.259*l,Y,.167,.083,H/7,.145,iron,'m',1)
     b(X,Y-.49,.21,W/n-.43,.078,.16,iron,'m',1)
     const U=X+W/n*.5
     b(U,Y,.21,1.04,H/7,.53,0xa28271)
     for(let l=-2;l<=2;l++)b(U+l*.17,Y,.487,.074,H/7,.129,0x765a4c,'m',1)
    }
    b(0,j*H/7,.36,W+.71,.29,.64,0x475456)
    b(0,j*H/7+.15,.41,W+.78,.09,.75,zinc,'m',3)
   }
   b(0,H,.37,W+.97,.49,.82,iron)
  }
  o.b(-7,H*.5,-s*(d*.5-.34),7.56,H+.51,1.91,0xc0a580,'ashlar')
  // Podium runs out to the east on both sides of the central court.
  const wing=frame(463,73.5+75*s),f=wing.side(77,26,s<0?0:2)
  wing.b(0,7.58,0,77,15.18,26,0xbebcae,'ashlar')
  wing.footprint(0,0,77,26)
  for(let j=0;j<4;j++){
   f.b(0,2+j*3.62,.09,74,2.13,.24,0x354b52,'g')
   for(let k=0;k<4;k++)f.b(0,1.26+j*3.62+k*.43,.54,75.3,.17,1.09,zinc,'m',3)
   f.b(0,j*3.62+.21,.05,77.4,.39,.82,porcelain)
  }
  for(let k=-6;k<=6;k++)f.b(k*5.91,7.48,.4,.17,15,.6,iron)
  wing.b(0,15.31,0,78,.35,27,0xded9cb)
  const ext=wing.side(77,26,1)
  for(let k=0;k<4;k++)curtain(ext,23.9,2.31,12,1,.55+3.73*k)
  if(s===1)entrance(f.sub(-5,.89),'行政楼',10.71,3.68,0x73523e)
 }
}
function booth(o){
 o.b(0,1.59,0,4.17,3.18,3.16,0x929590,'ashlar');o.footprint(0,0,4.2,3.2)
 o.b(0,3.33,0,6.43,.27,5.47,porcelain)
 o.b(0,3.49,0,6.53,.13,5.58,zinc)
 for(let j=0;j<4;j++)curtain(o.side(4.17,3.16,j),j%2?2.65:3.65,1.74,3,1,1.07,0x1d424e)
}
function bollards(o,n,sep=1.49){
 for(let j=0;j<n;j++){
  const x=sep*(j+.5-n/2),[X,Z]=o.pos(x,0)
  if(Math.abs(x)<1.2)continue
  cylinder(X,.31,Z,.115,.62,0x485259,10,'m',3)
  cylinder(X,.53,Z,.124,.068,0xf0d064,10,'m',1)
  cylinder(X,.651,Z,.136,.091,0xa4a6a4,10,'m',1)
  diskBlock(X,Z,.13)
 }
}
function eastGate(){
 const o=frame(552,75,PI/2)
 o.b(0,.17,0,35.7,.34,4.86,0x8d877f)
 o.b(0,1.16,0,32.36,1.88,2.37,0x773e39,'ashlar')
 o.b(0,2.13,0,32.46,.16,2.44,0x623833)
 o.footprint(0,0,34,3.3)
 for(let s of [-1,1]){
  const f=o.sub(0,0,s<0?PI:0)
  f.sign('西安电子科技大学',0,1.33,1.21,25.79,1.78,{extra:'X I D I A N    U N I V E R S I T Y',ink:'#fff3cf',font:'bold 128px KaiTi,serif'})
  for(let i=-6;i<=6;i++)f.b(i*2.36,.44,1.81,.42,.18,.28,0xffedca,'l',1)
  booth(frame(549,75+s*27,PI/2))
  bollards(frame(554,75+s*21,PI/2),7)
  for(let j of [-1,1]){
   const Z=75+27*s+j*3.1
   box(553,1.18,Z,.61,2.36,.61,0x716052)
   box(553,2.36,Z,.85,.18,.85,limestone)
   block(553,Z,.61,.61)
  }
  for(let j=-2;j<=2;j++)o.b(j*6.37,.16,s*3.16,5.77,.32,.88,0x466939)
 }
}
function publicGate(o,title,wide=false){
 const {b,sign}=o,W=wide?32:21
 for(let s of [-1,1]){
  const X=s*(W*.5-2.44)
  b(X,1.98,0,1.28,3.96,2.78,0x998472,'ashlar')
  b(X,.4,0,1.52,.78,3.14,0x6f675e)
  o.footprint(X,0,1.55,3.14)
  for(let i=0;i<6;i++){
   const x=s*(W*.5+1+i*3.73)
   b(x,.27,0,3.79,.54,.49,0xb1a89c)
   b(x,1.13,0,.21,2.26,.21,iron)
   for(let j of [.65,2.04])b(x,j,0,3.76,.083,.104,iron)
   for(let j=0;j<11;j++)b(x+(j-5)*.32,1.38,0,.04,1.59,.04,iron,'m',1)
  }
 }
 b(0,4.06,0,W,.31,4.99,zinc)
 b(0,4.33,0,W+.16,.48,5.3,porcelain)
 for(let s of [-1,1]){
  const q=o.sub(0,0,s<0?PI:0)
  q.b(0,4.32,2.65,W-.25,.94,.22,0x773932)
  q.sign(title,0,4.33,2.78,Math.min(16.7,W*.85),.99,{ink:'#fff3d4',font:'bold 144px KaiTi,serif'})
  for(let j=-3;j<=3;j++)q.b(j*W*.12,3.861,1.77,.61,.099,.29,0xfef1d6,'l',3)
 }
 booth(o.sub(-W*.5+.795,.38));bollards(o.sub(1,1.26),wide?14:8,1.62)
}
function metro(){
 const o=frame(-693,-490),{b,sign}=o
 b(0,.23,0,10.6,.48,14.23,granite)
 b(0,3.85,.42,10.68,.31,16.69,0x747b7c)
 for(let s of [-1,1]){
  b(s*4.94,1.18,0,.49,2.13,14.42,0xb5b5aa,'ashlar')
  b(s*4.96,2.82,0,.23,1.72,13.98,0x477384,'g')
  for(let i=-2;i<=2;i++)b(s*4.97,2.15,i*3.53,.34,3.38,.28,iron)
  rail(o.sub(s*3.57,6.93,PI/2),6,.05,0,.97)
 }
 b(0,2.04,-3.47,9.71,3.48,.27,0x212f3a)
 b(0,3.51,8.04,10.89,1.14,.54,0x592a82)
 sign('6  西电科大南校区·未来之瞳',-.52,3.55,8.36,9.18,.98,{ink:'#fffeef',font:'bold 107px "Microsoft YaHei"'})
 sign('C',4.9,3.54,8.37,.96,.91,{bg:'#fff8eb',ink:'#552b7a'})
 const guide=frame(-701,-478)
 guide.b(0,2.77,0,1.23,5.54,.31,0x583081)
 guide.sign('6',0,4.85,.17,1.19,1.29,{bg:'#61398c'})
 guide.sign('C',0,3.84,.17,1.19,.87,{bg:'#fffbed',ink:'#57237f'})
}
export function gates(){
 glassTowers();stone();eastGate()
 publicGate(frame(-4,-464),'西安电子科技大学  北门',true)
 publicGate(frame(-710,-84,PI/2),'西安电子科技大学  西门')
 publicGate(frame(-692,-466),'西安电子科技大学  西北门')
 metro()
}
