// Surface details share the lane's local coordinate frame and never add collisions.
import {T,texture,register,paint,surface,PI,tau,instance,cylinder} from './core.js'
import {flake,relief} from './surfaces.js'
import {isLane} from './grounds.js'
const paintStripe=paint(new T.MeshLambertMaterial(),`
  vec2 p=vPosW.xz;
  vec2 q=(p+.19*vec2(snoise(p*.48),snoise(p*.56+8.)))*.214;
  float pore=texture2D(asphaltBump,q).r;
  vec3 asphalt=texture2D(asphaltColor,q).rgb;
  float scuff=snoise(p*5.3)*.21+snoise(p*55.)*.27+.52*pore;
  float opening=smoothstep(.25,.49,scuff);
  float pigment=.62+.39*pore+.13*snoise(p*1.7);
  diffuseColor.rgb=mix(asphalt,diffuseColor.rgb*pigment,opening*.948);
  diffuseColor.rgb*=1.-.13*snoise(p*12.);
 `,`
   vec3 eye=normalize(vPosW-cameraPosition);
   outgoingLight+=skyHaze*.038*(1.-abs(eye.y))*(1.-lit);
 `,{asphaltBump:{value:relief},asphaltColor:{value:flake}})
const compile=paintStripe.onBeforeCompile
paintStripe.onBeforeCompile=s=>{
 compile(s)
 s.fragmentShader='uniform sampler2D asphaltColor,asphaltBump;\n'+s.fragmentShader
}
register('stripe',null,paintStripe)
function forged(){
 const c=surface(512),w=c.canvas.width
 const ring=(r,l,col)=>{
  c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=col;c.lineWidth=l;c.stroke()
 }
 c.translate(w/2,w/2)
 c.fillStyle='#565350';c.fillRect(-256,-256,512,512)
 ring(239,17,'#252524');ring(221,6,'#8f8980')
 ring(216,4,'#302d29')
 for(let k=0;k<4;k++){
  for(let j=0;j<18;j++){
   c.rotate(PI/36)
   for(let i=0;i<5;i++){
    c.fillStyle='#302f2c';c.fillRect(-3,87+i*25,10,18)
    c.fillStyle='#797570';c.fillRect(-4,84+i*25,8,18)
   }
  }
  c.fillStyle='#292926';c.fillRect(-7,124,14,78)
 }
 ring(76,8,'#282622');ring(70,5,'#827d73')
 c.fillStyle='#302d2b';c.textAlign='center';c.textBaseline='middle';c.font='bold 85px sans-serif'
 c.fillText('雨',1,5);c.fillStyle='#858179';c.fillText('雨',-1,2)
 for(let j of [-188,188]){
  c.beginPath();c.ellipse(j,0,8,18,0,0,tau);c.fillStyle='#171819';c.fill()
 }
 return texture(c)
}
let castIron
function metal(){
 if(castIron)return
 const c=forged()
 const metal=paint(new T.MeshPhongMaterial({map:c,bumpMap:c,bumpScale:.0084,shininess:24,specular:0x46403b}),`
   float wear=snoise(vPosW.xz*108.)*.55+snoise(vPosW.xz*11.)*.45;
   diffuseColor.rgb*=.56+wear;
 `)
 register('cover',new T.CylinderGeometry(1,1,1,40),metal)
 castIron=metal
}
export function cover(frame,u,v){
 metal()
 const [x,z]=frame.pos(u,v)
 if(!isLane(x,z))return
 const r=.359
 instance('cover',x,.008,z,r,.021,r,0xede6dc,frame.angle,'cover',1)
 cylinder(x,.003,z,r+.034,.013,0x292828,32,'m',2)
}
export function gully(o,u,z,side){
 const v=z-side*.581
 if(!isLane(...o.pos(u,v)))return
 const {b}=o
 b(u,.007,v,.822,.023,.467,0x5c574e,'m',1)
 b(u,.019,v,.755,.011,.407,0x1b1a18,'m',1)
 for(let j=-6;j<=6;j++){
  b(u+.0555*j,.031,v,.028,.021,.413,0x6a6459,'m',2)
 }
 for(let j of [-1,1])b(u,.033,v+.097*j,.774,.015,.022,0x70695e,'m',2)
 for(let a of [-1,1])for(let b of [-1,1]){
  const [x,Z]=o.pos(u+a*.388,v+b*.196)
  cylinder(x,.021,Z,.009,.008,0x33302c,8,'m',2)
 }
}
