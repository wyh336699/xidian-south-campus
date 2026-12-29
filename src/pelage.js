import {T,vec,sin,cos,mix,clamp,PI} from './core.js'
import {ease,sat,random,geom,rgb,shade,dye,material,paintShape} from './silhouette.js'

const paper=rgb(0xede9df),snow=rgb(0xf4f1e9),ink=rgb(0x201d20)
const biscuit=rgb(0xd28b4e),russet=rgb(0x9f4920),ocher=rgb(0xe7b47a)
const palettes={
 mackerel:[0x94836c,0x443931,0x231f1d,0xd7b994,0xa7b665],
 classic:[0xb29779,0x58402b,0x302624,0xe4cda8,0xb6c759],
 bib:[0x968b7f,0x433e3d,0x231e1e,0xd4c4b3,0xbbc76e],
 dilute:[0xebd6b1,0xdeaf7e,0xc1976d,0xf6e9cf,0xc8a849],
 tux:[0x332f30,0x221d1d,0x181516,0x564e48,0xbcc67b],
 tortie:[0x453932,0x342528,0x241c1c,0xe8bb76,0xbcc467],
 ginger:[0xdd9952,0xb25b27,0x8e421d,0xf5ce90,0xafbd54]
}
const blur=(d,width=.075)=>ease(-width,width,d)
const band=(x,w=.25)=>ease(w+.075,w-.075,Math.abs(x))
const loop=(phase,limit=.51)=>ease(limit-.12,limit+.12,cos(phase))
const blob=(x,y,z,cx,cy,cz,a,b,c)=>1-((x-cx)/a)**2-((y-cy)/b)**2-((z-cz)/c)**2
export function catCoat(code){
 const [base,bar,deep,warm,iris]=palettes[code].map(rgb)
 const tri=code==='tortie',cow=code==='tux',ginger=code==='ginger',pale=code==='dilute',bib=code==='bib'
 const ears=(side)=>tri&&side>0?russet:bib||cow||tri?deep:bar
 const whitePaws=[tri,cow,bib].some(Boolean)
 function body(x,y,z){
  const h=Math.abs(z),r=sin(z*1.3+x*.93)*.17+cos(y*2.89-z*.54)*.081+sin(x*6+y*4.35)*.026
  const side=z>=0?1:-1
  let lumbar=1-ease(22,30,y)
  let back=shade(base,bar,.63*ease(21,30,y)+.25*ease(4,1,h)*ease(26,28,y))
  let tone=shade(back,warm,.66*ease(21,11,y)*ease(5,11,y))
  let k=x*1.94+.87*sin(x*.69+side)+(y-26)*(.22+.21*sin(x*.4+side))+1.3*sin(y*.53+x*.39+side)+.91*side
  k+=.36*sin(.64*y+z+x*.22)+.25*cos(x*2.23+.67*y)
  const broken=.41*cos(.74*x+y*.71)*sin(y*.43-side)+.34*lumbar
  const stripe=Math.max(loop(k+r*1.7,.26+broken),loop(k*1.65+.43*sin(y*.31),.79+broken)*.57)
  let bands=ease(12.7,22,y)*stripe
  const saddle=ease(21.2,28,y)*ease(4.41,1.84,Math.abs(z+.36*r))
  const shoulder=ease(8,14,x)*ease(15,21,y)
  bands=mix(bands,loop(y*1.56-.47*x+.35*sin(x)+.3*z+r,.25),shoulder)
  bands=Math.max(saddle,bands)
  if(code==='classic'){
   const u=x-.4+.91*sin(y*.81)+.26*sin(2.11*y+z)
   const v=y-20.85+.9*sin(x*.63+side)-.29*x+.4*cos(x*1.23)
   const marble=1.48*Math.sqrt(u*u*.72+v*v*1.57)+.63*sin(x*.74+y*.65)+r*1.4
   const open=ease(-1.8,2.6,u+v*.93)
   bands=mix(bands,loop(marble,.34+.26*sin(.93*v))*mix(1,.64,open),ease(12.03,5.9,Math.abs(x))*ease(14.13,18,y))
  }
  const collar=loop(y*1.87-.55*x+r,.22)*ease(14,17,x)*ease(27,22,y)
  const leg=loop(y*1.91+(x>0?.63:-.44)*x+sin(z*.77)+side+.53*sin(y*1.15)+r,.36)*ease(20,13,y)*ease(2.31,8,y)
  bands=Math.max(bands,leg*.88,collar*.95)
  tone=shade(tone,deep,bands*(pale?.36:ginger?.68:.87))
  tone=shade(tone,warm,.63*ease(18,10,y)*ease(11,7,Math.abs(x)))
  let white=whitePaws?Math.max(ease((x>0?5:7)+side*1.12+r,(x>0?4:6)+side*1.12+r,y),
   ease(14.5,17,x-1.4*cos(z*.51)+r)*ease(30,25,y),ease(18.7+r,15.6+r,y)*ease(13,4,Math.abs(x-3))):0
  if(whitePaws)white=Math.max(white,blur((x-20)*.3-(y-28)*.08-.26*cos(z*1.2)+r))
  if(cow||tri){
   const p1=blob(x,y,z,-14,25,-2,10,11,11)
   const p2=blob(x,y,z,13,25,side*4.1,8,8,9)
   const p3=blob(x,y,z,-1,23,6,8.7,7.7,9)
   const p4=blob(x,y,z,-1,28,-5,6,8,7)
   const w=.082*sin(1.74*x+.7*y)+.1*cos(y*.9+z*1.3)+r*.44
   let islands=Math.max(p1,p2,p3,p4)+w
   if(cow){
    islands=Math.max(islands,blob(x,y,z,11,8,-5,2.35,3.2,3)+w)
    tone=shade(base,deep,.68*ease(17,27,y))
   }else{
    const orange=Math.max(p3,blob(x,y,z,-15,27,-6,7,8,6),blob(x,y,z,13,27,4,8,6,4))+w*.64
    tone=shade(shade(ink,base,.41),shade(biscuit,russet,bands*.47),blur(orange))
   }
   white=1-blur(islands)
  }
  if(pale||ginger)white=.42*ease(16,11,y)*ease(14,6,Math.abs(x))
  let col=shade(tone,paper,white)
  const ao=.82+.18*ease(10,26,y)
  const feet=mix(.44,1,ease(.1,2.8,y))
  const tick=.12*sin(x*14.1+cos(z*18.2))*sin(y*23.19+z*23.7)+.038*sin(y*3.48+x*2.3)
  return dye(col,(ao+.19*r+tick)*feet*(1-.22*ease(8,3,h)*ease(17,10,y)))
 }
 // Head coordinates are local to the atlas joint, forwards +X. The stripe
 // layout follows the eyes, the cheek whisker pads and the bridge of the nose.
 function face(x,y,z){
  const h=Math.abs(z)
  const r=sin(2.1*z+x)*.106+cos(y*4.12-z)*.044+sin(x*5+y*3.15)*.053
  const light=ease(3,-1.2,y)
  let col=shade(base,warm,.45*light)
  col=shade(col,bar,.37*ease(1,5.5,y))
  const ey=Math.hypot((h-2.67)/1.77,(y-.28-.18*(h-2.67))/1.31)
  const chin=ease(-1.5,-3.9,y+.03*z*z)*ease(1.2,4.5,x)
  const brow=ease(1.38,1.04,Math.abs(ey))*ease(2.5,4.7,x)
  let cheek=Math.max(band(y+1.08+(4.5-x)*.13-r,.19),band(y+2.11+(4.3-x)*.31-r,.28))*ease(2.95,4.72,h)*ease(-2,1,x)
  let forehead=0
  let m=h-.22*y-.145*sin(y*1.6)+r
  forehead=Math.max(band(m+.28,.255),band(m-1.1,.32),band(m-2.7,.34))*ease(1.06,2.11,y)
  forehead=Math.max(forehead,band(h-.48*Math.abs(y-2.66)-.75+r,.16)*ease(1.06,1.92,y)*ease(4.55,3.44,y))
  const trail=band(y-(h-3.5)*.63-.63+r,.21)*ease(2.85,4.56,h)*ease(1.71,3.78,x)
  const st=Math.max(cheek,forehead,trail,loop(h*3.04+x*.53+r,.42)*ease(3,-3,x)*ease(0,3.5,y),band(y+1.6-(x-5)*.22+r,.14)*ease(4.6,5.4,x)*ease(2.37,1.19,h))
  col=shade(col,deep,st*(pale?.39:ginger?.71:.94))
  col=shade(col,warm,brow*.83)
  col=shade(col,deep,.37*ease(.96,.73,ey)*ease(2,4.8,x))
  col=shade(col,base,.43*ease(1.75,.72,h)*ease(.9,-1.31,y))
  const edge=1.35-y*.36+r
  let white=Math.max(chin,ease(1.12,.34,Math.hypot((x-5.83)/2.6,(y+2.99)/1.97,h/3.68))*.68)
  if(whitePaws)white=Math.max(white,blur(edge-h,.28)*ease(1.9,3.9,x),ease(-1.85,-3.25,y+.025*z*z))
  if(cow||tri){
   const mark=h-.98+y*.43+.28*sin(.91*y)+.3*sign(z)+r
   white=Math.max(blur(-mark,.11)*ease(.5,3.9,x),blur(-y-1.42-.13*h+r,.15))
   if(tri){
    const orange=Math.max(z-.16*x+.17*y-.52+r,blob(x,y,z,-1.1,-.5,-6,3.15,2.75,2.7)+r)
    col=shade(ink,shade(biscuit,russet,.54*st),blur(orange))
   }else col=shade(ink,base,.82*light)
  }
  col=shade(col,snow,white)
  if(!whitePaws)col=shade(col,pale?ocher:ginger?biscuit:warm,.38*ease(2,1,h)*ease(3.5,5.7,x)*ease(2,.6,y))
  const ticking=.14*sin(x*19.3+z*38.4)*sin(y*27.12-x*.8)+.073*cos(x*8+z*11.78-y*16)
  return dye(col,(.9+.1*ease(-4,2,y)+ticking+r*.4)*(1-.24*ease(-3,-5,y)*ease(6,2,x)))
 }
 const sign=Math.sign
 const tail=(t,a)=>{
  let color=tri?shade(ink,biscuit,ease(.6,.46,t)):cow?ink:shade(base,deep,loop(55*t+.31*sin(a*2),.1)*(pale?.47:.91))
  return dye(shade(color,deep,ease(.87,.94,t)),1-.2*ease(.4,-1,sin(a)))
 }
 return {body,face,tail,ears,iris,base,deep}
}
// Surface area weighted hairs. The triangle root is embedded and its tip
// follows the tangent of the coat, so silhouette and parallax survive zoom.
export function fibres(g,coat,count,head,seed,tail=false){
 const rand=random(seed),p=[],n=[],c=[]
 const a=g.attributes.position,b=g.attributes.normal,ids=g.index.array
 const P=vec(),N=vec(),A=vec(),B=vec(),C=vec(),D=vec(),E=vec(),F=vec(),V=vec(),W=vec()
 const cumulative=new Float32Array(ids.length/3)
 let total=0
 for(let i=0;i<ids.length;i+=3){
  A.fromBufferAttribute(a,ids[i]);B.fromBufferAttribute(a,ids[i+1]);C.fromBufferAttribute(a,ids[i+2])
  total+=B.sub(A).cross(C.sub(A)).length()
  cumulative[i/3]=total
 }
 let t=0
 for(let j=0;j<count;j++){
  let v=(j+rand())/count*total
  while(cumulative[t]<v&&t<cumulative.length-1)t++
  const i=ids[t*3],k=ids[t*3+1],l=ids[t*3+2]
  const s=Math.sqrt(rand()),h=s*rand(),u=1-s,w=s-h
  P.fromBufferAttribute(a,i).multiplyScalar(u).addScaledVector(B.fromBufferAttribute(a,k),w).addScaledVector(C.fromBufferAttribute(a,l),h)
  N.fromBufferAttribute(b,i).multiplyScalar(u).addScaledVector(B.fromBufferAttribute(b,k),w).addScaledVector(C.fromBufferAttribute(b,l),h).normalize()
  const {x,y,z}=P
  if(head&&x>3.85&&Math.hypot((Math.abs(z)-2.64)/1.53,(y-.31)/1.19)<1.02||!head&&y<.42)continue
  const cheek=head?ease(3.8,5.6,Math.abs(z))*ease(1.1,-1.62,y):0
  if(head)V.set(-1.08,(y+.4)*.48,z*.56)
  else if(tail)V.set(-1,0,0)
  else V.set(-.12-.87*ease(7,21,y),-1.12+.84*ease(10,26,y),z*.035)
  V.addScaledVector(N,-V.dot(N)).normalize()
  V.addScaledVector(N,(head?.36:.53)+rand()*.32)
  V.x+=(rand()-.5)*.57;V.y+=(rand()-.5)*.58;V.z+=(rand()-.5)*.52;V.normalize()
  let len=(head?.196+cheek*.55+.19*ease(4,1,x):.26+.48*ease(5,23,y))*(.48+.88*rand())
  const width=(head?.019:.039)*(.49+.99*rand())
  W.crossVectors(N,V).normalize().multiplyScalar(width)
  D.copy(P).addScaledVector(N,-width*.65)
  E.copy(D).addScaledVector(V,len)
  F.copy(D).add(W);D.sub(W)
  p.push(...F.toArray(),...D.toArray(),...E.toArray())
  n.push(...N.toArray(),...N.toArray(),...N.toArray())
  let tint=coat(x,y,z),scale=.37+rand()*1.09
  const root=dye(tint,scale*.89)
  c.push(...root,...root,...dye(tint,scale*1.21))
 }
 return geom(p,null,c,n)
}
// The surface and strand normals agree. Use the same diffuse lobe on either
// side of a hair and add low-angle, warm backscatter from short guard hairs.
export function furMaterial(strands=false){
 const m=material(0xffffff,.94,{vertexColors:true,side:strands?T.DoubleSide:T.FrontSide})
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 coatPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n coatPoint=position;')
  shader.fragmentShader='varying vec3 coatPoint;\n'+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n'+(strands?'normal*=faceDirection;':''))
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+
   'vec3 furUV=coatPoint*vec3(9.1,37.3,39.1);float furA=dot(sin(furUV+sin(furUV.zxy*.162)),vec3(.04,.052,.053));diffuseColor.rgb*=1.+furA*(1.-smoothstep(.23,1.7,length(fwidth(furUV))));')
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'float velvet=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.); outgoingLight+=velvet*(.11*sqrt(max(vec3(0.),diffuseColor.rgb))+.056)*sqrt(max(vec3(0.),outgoingLight));\n#include <opaque_fragment>')
 }
 m.customProgramCacheKey=()=>strands?'fur-fibre':'fur-body'
 return m
}
