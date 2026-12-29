// A single shader draws both football pitches and eight-lane tracks at
// metric resolution. Lines stay sharp at ground level even on a small map.
import {T,PI,cos,sin,paint,addMesh,box,rod,cylinder} from './core.js'
import {grass,stone} from './surfaces.js'
let turf,net
function grassMaterial(){
 const m=paint(new T.MeshLambertMaterial(),`
   vec2 p=(vUv-.5)*vec2(91.,176.);
   vec2 ab=abs(p);
   float radius=length(vec2(p.x,max(0.,ab.y-42.5)));
   if(radius>45.12)discard;
   float fibre=snoise(p*61.);
   float patchy=snoise(p*.17)*.37+snoise(p*2.9)*.25+snoise(p*13.2)*.38;
   float fade=smoothstep(.056,.47,min(fwidth(p.x),fwidth(p.y)));
   float am=texture2D(turfGrain,p*.257).g;
   float sport=texture2D(latex,p*.45).g;
   float grit=fibre*.41+patchy*.27+sport*.32;
   vec3 rubber=vec3(.355,.07,.041)*(.634+.676*grit);
   float row=mod(floor((p.y+51.)/8.5),2.);
   vec3 field=mix(vec3(.056,.181,.074),vec3(.075,.225,.082),row);
   float worn=smoothstep(.0,1.,1.-length(vec2(p.x,(ab.y-51.)*1.2))/6.4);
   field=mix(field,vec3(.168,.188,.064),worn*(.56+.28*fibre));
   field*=.72+.57*am+.31*(patchy-.28)+.29*(fibre-.5);
   float lane=(radius-36.)/1.12;
   float rd=abs(fract(lane+.5)-.5)*1.12;
   float edgeFade=clamp(fwidth(radius),.001,.51);
   float stripe=(1.-smoothstep(.016,.049+edgeFade*.53,rd))*(1.-smoothstep(.18,.57,edgeFade));
   float start=(1.-smoothstep(.017,.062+min(.16,fwidth(p.y))*.77,abs(p.y+41.7)))*step(36.,radius);
   rubber=mix(rubber,vec3(.802,.779,.69),max(stripe,start));
   vec2 broad=abs(ab-vec2(32.,51.));
   float line=min(max(broad.x,ab.y-51.),max(broad.y,ab.x-32.));
   line=min(line,max(ab.y,ab.x-32.));
   line=min(line,abs(length(p)-9.15));
   line=min(line,length(p)-.109);
   line=min(line,max(abs(ab.x-20.),abs(ab.y-43.)-8.));
   line=min(line,max(abs(ab.y-35.),ab.x-20.));
   line=min(line,max(abs(ab.x-9.),abs(ab.y-48.25)-2.75));
   line=min(line,max(abs(ab.y-45.5),ab.x-9.));
   float circle=length(vec2(ab.x,ab.y-40.));
   line=min(line,max(abs(circle-9.15),ab.y-35.));
   line=min(line,circle-.131);
   line=min(line,max(abs(length(broad)-1.),max(ab.x-32.,ab.y-51.)));
   float white=(1.-smoothstep(.033,.069+min(.31,fwidth(line))*.55,line))*(1.-fade*.51);
   field=mix(field,vec3(.87,.88,.76),white*(.88+.11*fibre));
   diffuseColor.rgb=mix(field,rubber,smoothstep(35.93,36.015,radius));
 `,'',{turfGrain:{value:grass},latex:{value:stone}})
 m.defines={USE_UV:''}
 const old=m.onBeforeCompile
 m.onBeforeCompile=s=>{
  old(s)
  s.fragmentShader='uniform sampler2D turfGrain,latex;\n'+s.fragmentShader
 }
 return m
}
function netMaterial(){
 let m=paint(new T.MeshLambertMaterial({side:T.DoubleSide,transparent:true,depthWrite:false}),`
  vec2 grid=vec2((vPosW.z+vPosW.x)*7.6,vPosW.y*8.22);
  vec2 fw=max(fwidth(grid),vec2(.001));
  vec2 strands=abs(fract(grid)-.5)/fw;
  float thickness=1.-smoothstep(.057,.602,min(strands.x,strands.y));
  diffuseColor.a=mix(thickness*.49,.096,smoothstep(.36,1.2,max(fw.x,fw.y)));
 `)
 return m
}
export function track(x,z){
 turf??=grassMaterial();net??=netMaterial()
 const m=addMesh(new T.PlaneGeometry(91,176).rotateX(-PI/2),turf,x,.026,z,false)
 m.receiveShadow=true
 for(let s of [-1,1]){
  const a=z+s*51
  let back=addMesh(new T.PlaneGeometry(7.28,3.142),net,x,1.22,a+s,false)
  back.rotation.x=-s*.686
  box(x,.046,a+2*s,7.39,.084,.09,0xe0ebe3)
  for(let k of [-1,1]){
   let X=x+k*3.66
   box(X,.048,a+s,.078,.09,2.2,0xdbdfd7)
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([X,0,a,X,2.44,a,X,0,a+s*2],3))
   g.computeVertexNormals();addMesh(g,net,0,0,0,false)
  }
 }
}
export function floodlight(x,z,angle){
 const u=cos(angle),v=-sin(angle)
 cylinder(x,12,z,.21,24,0xb1b2b0)
 for(let y of [.26,.84,22.1,23.1])cylinder(x,y,z,.277,.176,0x6e767a)
 box(x,23.94,z,5.08,2.09,.39,0x505b60,angle)
 for(let r=-1;r<=1;r++)for(let k=-3;k<=3;k++){
  let X=x+u*.698*k,Z=z+v*.698*k
  box(X-v*.215,23.94+r*.664,Z+u*.215,.662,.629,.196,0x929797,angle,'m',3)
  box(X-v*.315,23.94+r*.664,Z+u*.315,.53,.503,.022,0xd7dcce,angle,'l',3)
 }
 for(let s of [-1,1])rod(x,21.9,z,x+u*s*2.39,23.1,z+v*s*2.39,.077,0x6e7479,3)
}
