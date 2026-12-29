import {stone} from './surfaces.js'
import {T,PI,tau,sin,cos,paint,box,register,cylinder,instance,rod,block,diskBlock,texture,surface,label,mobile} from './core.js'
// Outdoor sports groups. The scene, route mask and atlas share the same
// bounding rectangles. Layout within each court is schematic.
export const pools=[[-677.1,-147.9,26.3,51],[-634.4,-146.8,26.3,51]]
export const pitches=[
 // x, z, width, depth, type, columns, rows
 [-683,-225.7,66.9,63.9,'tennis',3,2],
 [-601.75,-223.8,73.5,63.5,'basket',4,2],
 [-577.6,-138.7,33,81,'ping',5,12],
 [-638.5,552.9,157.3,63.6,'basket',9,2],
 [-689.1,401.2,52.7,82.9,'tennis',3,2],
 [-690.2,482.2,50.9,61.3,'tennis',3,2],
 [-583.5,471.7,50.4,81.2,'volley',3,3],
 [-635.1,392.2,39.2,56.1,'badminton',4,3],
 [367.6,461.8,55.2,31.2,'basket',3,1],
 [367.6,494.1,55.2,31.3,'tennis',3,1]
]
const paintback={tennis:'#56887a',ping:'#b16c5c',basket:'#538771',volley:'#74948e',badminton:'#818c87'}
const lines={tennis:'#3f79ae',ping:'#657d98',basket:'#579673',volley:'#7d8d8b',badminton:'#738884'}
const white=0xf6f4e8,iron=0x325d58,red=0xcd392d
export function fieldMarkings(row){
 for(let [x,z,w,d,kind,n,m] of pitches){
  row(x,z,w,d,paintback[kind])
  for(let a=0;a<n;a++)for(let b=0;b<m;b++){
   let u=x+w*((a+.5)/n-.5),v=z+d*((b+.5)/m-.5)
   if(kind==='ping')row(u,v,1.52,2.74,'#34739d')
   else row(u,v,(kind==='tennis'?.61:.86)*w/n,(kind==='tennis'?.69:.86)*d/m,lines[kind])
  }
 }
 for(let [x,z,w,d] of pools){
  row(x,z,w+10,d+10,'#dfdacb');row(x,z,w+1.02,d+1.02,'#748986')
  row(x,z,w,d,'#55adbd')
  for(let j=1;j<10;j++)row(x+w*(j/10-.5),z,.31,d,'#ebedcf')
 }
}
function surfacePaint(kind){
 const c=surface(576,1024),b=kind==='basket',tennis=kind==='tennis'
 c.fillStyle=lines[kind];c.fillRect(0,0,576,1024)
 c.translate(288,512)
 c.strokeStyle='#f6f4ed';c.lineWidth=b?3.2:4
 const line=(x,y,u,v)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 const circle=(x,y,r,a=0,d=tau)=>{c.beginPath();c.arc(x,y,r,a,d);c.stroke()}
 if(b){
  c.fillStyle='#bb6250';c.beginPath();c.arc(0,0,68,0,tau);c.fill()
  circle(0,0,68);line(-276,0,276,0)
  for(let s of [-1,1]){
   c.save();c.scale(s,s)
   c.fillRect(-95,-500,190,205);c.strokeRect(-95,-500,190,205)
   circle(0,-295,65)
   circle(0,-450,246,.29,PI-.29)
   for(let d of [-1,1]){
    line(236*d,-500,236*d,-378)
    for(let i=0;i<3;i++)line(95*d,-426+i*34,105*d,-426+i*34)
   }
   circle(0,-447,44,0,PI);c.restore()
  }
 }else if(tennis){
  c.strokeRect(-207,-500,414,1000);c.strokeRect(-207,-267,414,534)
  line(0,-267,0,267);line(-276,0,276,0)
 }else{
  line(-276,0,276,0)
  for(let s of [-1,1]){
   line(-276,160*s,276,160*s)
   if(kind==='badminton'){line(-276,442*s,276,442*s);line(0,160*s,0,500*s);line(s*236,-500,s*236,500)}
  }
 }
 c.strokeRect(-276,-500,552,1000)
 const mat=paint(new T.MeshLambertMaterial({map:texture(c)}),
    `float rubber=texture2D(courtPores,vPosW.xz*.67).g;
    float grit=snoise(vPosW.xz*77.)-.5;
    float age=snoise(vPosW.xz*.41)*.21+snoise(vPosW.xz*1.71)*.17;
    diffuseColor.rgb*=.62+.61*rubber+.48*grit+age;`,'',{courtPores:{value:stone}})
 const init=mat.onBeforeCompile
 mat.onBeforeCompile=s=>{init(s);s.fragmentShader='uniform sampler2D courtPores;\n'+s.fragmentShader}
 register(kind,new T.PlaneGeometry(1,1).rotateX(-PI/2),mat)
}
function mesh(id,tint,spacing){
 const m=paint(new T.MeshLambertMaterial({side:T.DoubleSide,color:tint,transparent:true,depthWrite:false}),`
 vec2 uv=vec2(vPosW.x+vPosW.z,vPosW.y)*${spacing}.;
 vec2 aa=max(fwidth(uv),vec2(.001));
 vec2 f=min(fract(uv),1.-fract(uv))/aa;
 float wires=1.-smoothstep(.03,.72,min(f.x,f.y));
 float fade=smoothstep(.07,1.22,max(aa.x,aa.y));
 diffuseColor.a=mix(wires*.65,.165,fade);
 `)
 register(id,new T.PlaneGeometry(1,1),m)
}
function barrier(x,z,w,d,h){
 for(let a=0;a<4;a++){
  const angle=a*PI/2,L=a%2?d:w,B=(a%2?w:d)*.5
  const A=x+B*sin(angle),D=z+B*cos(angle),v=cos(angle),u=-sin(angle)
  const opening=L>60?2.48:1.76
  for(let dir of [-1,1]){
   let l=L*.5-opening,t=(L*.5+opening)*.5*dir
   const X=A+v*t,Z=D+u*t
   instance('wire',X,h*.5,Z,l,h,1,0xffffff,angle,'wire',5)
   for(let y of [.11,h-.06])box(X,y,Z,l,.066,.07,iron,angle,'m',3)
   block(X,Z,l,.09,0,angle)
   let n=Math.ceil(l/5.4)
   for(let j=0;j<=n;j++){
    let along=dir*(opening+j*l/n)
    cylinder(A+v*along,h*.5,D+u*along,.056,h+.09,iron,10,'m',3)
   }
  }
 }
}
function hoop(x,z,s){
 const y=3.05,d=0x26676f
 box(x,1.14,z+s*.79,.29,2.28,.36,d,0,'m',3)
 box(x,.46,z+s*.79,.41,.92,.56,0x244b58,0,'m',3)
 rod(x,2.22,z+s*.79,x,y+.33,z-s*1.05,.113,d,3,'b')
 rod(x,1.66,z+s*.79,x,y+.16,z-s*.95,.063,d,1,'b')
 block(x,z+s*.79,.44,.63)
 box(x,y+.405,z-s*1.14,1.8,1.05,.076,0xddebe8,0,'m',3)
 for(let k of [-1,1]){
  box(x+.88*k,y+.405,z-s*1.2,.04,1.06,.046,d,0,'m',1)
  box(x,y+.405+.515*k,z-s*1.2,1.81,.033,.05,d,0,'m',1)
  box(x+.28*k,y+.194,z-s*1.21,.041,.438,.034,red,0,'m',1)
  box(x,y+.194+k*.21,z-s*1.21,.61,.042,.033,red,0,'m',1)
 }
 instance('rim',x,y,z-s*1.536,.237,.237,.237,0xdd4226,[PI/2,0,0],'m',3)
 box(x,y,z-s*1.263,.18,.072,.23,red,0,'m',1)
 if(!mobile)for(let i=0;i<9;i++){
  let a=tau*i/9
  for(let d of [-.47,.47])rod(x+.221*cos(a),y,z-1.536*s+.221*sin(a),x+.14*cos(a+d),y-.38,z-s*1.536+.14*sin(a+d),.009,white,2,'b')
 }
}
function ping(x,z){
 box(x,.729,z,1.53,.07,2.74,0x36769f,0,'m',3)
 box(x,.774,z,.026,.014,2.74,white,0,'m',1)
 for(let s of [-1,1]){
  box(x+s*.737,.77,z,.029,.016,2.74,white,0,'m',1)
  box(x,.771,z+s*1.34,1.53,.017,.027,white,0,'m',1)
  box(x,.361,z+s*.815,1.16,.722,.25,0x657c84,0,'m',1)
 }
 box(x,.848,z,1.816,.157,.027,0x2b434f,0,'m',1)
 box(x,.94,z,1.816,.026,.028,white,0,'m',1)
 block(x,z,1.58,2.74)
}
function aquatic(x,z,w,d){
 const mat=paint(new T.MeshLambertMaterial({color:0x68c8d9}),'',`
  vec2 p=vPosW.xz;
  vec2 u=p*vec2(2.3,5.5)+.34*clock;
  float wave=fbm(u)+.28*snoise(p*13.-clock*.47);
  vec3 n=normalize(vec3(.12*(wave-.63),1.,.073*(snoise(u)-.5)));
  vec3 v=normalize(vPosW-cameraPosition);vec3 r=reflect(v,n);
  vec2 cell=abs(fract(p*3.8)-.5);
  float tile=(1.-smoothstep(.01,.036,min(cell.x,cell.y)))*(1.-smoothstep(.03,.11,fwidth(p.x)));
  float caustic=pow(clamp(1.-abs(wave-.6)*4.,0.,1.),5.);
  float lane=abs(fract((p.x-(${x.toFixed(3)}))/${(w/10).toFixed(3)})-.5);
  vec3 pool=outgoingLight*(.82+.19*wave+.19*caustic-.23*tile-.53*(1.-smoothstep(.02,.05,lane)));
  outgoingLight=mix(pool,skyHaze,.12+.59*pow(1.-abs(v.y),3.))+sunCol*pow(max(0.,dot(r,lightDir)),90.)*1.3;
 `)
 register('aquatic'+x,new T.PlaneGeometry(w,d).rotateX(-PI/2),mat)
 instance('aquatic'+x,x,.111,z,1,1,1,0xffffff,0,'aquatic'+x,3)
 block(x,z,w,d)
 for(let s of [-1,1]){
  box(x+s*(w*.5+.39),.14,z,.78,.28,d+1.56,0xe2e1d6)
  box(x,.14,z+s*(d*.5+.39),w,.28,.78,0xe2e1d6)
  for(let i=0;i<10;i++){
   const X=x+(i-4.5)*w/10
   box(X,.389,z+s*(d/2+.53),.55,.43,.58,0xe3e4e0,0,'m',1)
   box(X,.642,z+s*(d/2+.53),.67,.087,.69,0x3a8b9e,0,'m',1)
  }
  for(let t of [-1,1])for(let u of [-1,1]){
   let X=x+s*(w*.5+.57),Z=z+t*(d*.37+u*.35)
   rod(X,.26,Z,X,.98,Z,.046,steel,1)
   rod(X,.98,Z,X-.88*s,.98,Z,.046,steel,1)
   rod(X-.88*s,.98,Z,X-.88*s,.075,Z,.046,steel,1)
  }
 }
 for(let i=1;i<10;i++){
  for(let j=-2;j<=2;j++)box(x+w*(i/10-.5),.157,z+j*d/5,.095,.102,d/5-.08,Math.abs(j)===2?0xc84232:i%3?white:0x225492,0,'m',3)
 }
}
const steel=0xc4cecf
export function sports(){
 mesh('wire',0x22574e,8);mesh('net',0x25373e,15)
 register('rim',new T.TorusGeometry(1,.085,5,24),null)
 for(let kind of ['basket','tennis','badminton','volley'])surfacePaint(kind)
 for(let [x,z,w,d,kind,n,m] of pitches){
  barrier(x,z,w,d,kind==='ping'?2.04:kind==='basket'?3.31:3.87)
  for(let a=0;a<n;a++)for(let b=0;b<m;b++){
   const X=x+w*((a+.5)/n-.5),Z=z+d*((b+.5)/m-.5)
   if(kind==='ping'){ping(X,Z);continue}
   const wid=Math.min(w/n*.89,{tennis:11.71,basket:15.6,volley:9.51,badminton:6.8}[kind]),dep=Math.min(d/m*.92,{tennis:24.56,basket:28.64,volley:18.63,badminton:13.87}[kind])
   instance(kind,X,.047,Z,wid,1,dep,0xffffff,0,kind,3)
   if(kind==='basket')for(let s of [-1,1])hoop(X,Z+s*dep*.487,s)
   else{
    const h=kind==='tennis'?1.03:kind==='badminton'?1.55:2.43,height=kind==='tennis'?.91:.84
    let width=wid+.86
    for(let s of [-1,1]){
     cylinder(X+s*width*.5,h*.5,Z,.046,h,iron,10,'m',3)
     diskBlock(X+s*width*.5,Z,.081)
    }
    instance('net',X,h-height*.5,Z,width,height,1,0xffffff,0,'net',5)
    box(X,h,Z,width,.048,.045,white,0,'m',3)
    box(X,h-height,Z,width,.028,.028,white,0,'m',1)
    block(X,Z,width,.084)
   }
  }
 }
 for(let p of pools)aquatic(...p)
 barrier(-655.7,-147.4,90.4,63.3,2.07)
}
