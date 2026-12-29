import {T,paint} from './core.js'
import {flake,relief,stone,stoneN,grass} from './surfaces.js'

// All reference masks use the same north-up coordinates as the walkable map.
// Albedos are linear. Blend a second orientation at patchTone scale so stains,
// fissures and meadow colour don't form a grid at eye level.
export const lawnColor=`
vec3 turfColor(vec3 ink,vec2 xz,vec3 turf,float grain,float clump){
 float low=clamp(ink.g*2.42,.16,1.);
 float tuft=dot(turf,vec3(.75,3.01,.58));
 float brown=clamp(1.25*(turf.r-turf.g)+.076,0.,.6);
 vec3 living=mix(vec3(.058,.109,.029),vec3(.148,.213,.054),smoothstep(.11,.78,clump));
 vec3 dry=mix(vec3(.147,.103,.036),vec3(.26,.19,.079),clump);
 vec3 blade=mix(living,dry,brown*(.26+clump*.64));
 return blade*low*(.21+tuft*.772)*(.73+.51*grain);
}
`
const decl=`
 uniform sampler2D tar,tarBump,mortar,mortarN,turfMap;
 ${lawnColor}
 vec3 microNormal(vec3 p,vec3 n,float h){
  vec3 dx=dFdx(p),dy=dFdy(p);
  vec3 r1=cross(dy,n),r2=cross(n,dx);
  float determinant=dot(dx,r1);
  vec3 slope=sign(determinant)*(dFdx(h)*r1+dFdy(h)*r2);
  return normalize(n-slope/max(1.e-9,abs(determinant)));
 }
`
const base=`
  vec2 xz=vPosW.xz;
  vec3 ink=diffuseColor.rgb;
  float road=(1.-smoothstep(.24,.36,ink.r))*smoothstep(.011,.031,ink.b-ink.r);
  float meadow=smoothstep(.008,.068,ink.g-ink.r)*(1.-smoothstep(-.002,.024,ink.b-ink.r));
  float pavement=smoothstep(.21,.37,ink.r)*(1.-meadow);
  float fibre=snoise(xz*48.6);
  float patchTone=snoise(xz*.164);
  float broad=.23*snoise(xz*1.37)+.34*snoise(xz*.31+18.)+.43*snoise(xz*.066);
  float weight=smoothstep(.31,.71,.5*patchTone+.5*broad);
  vec2 warp=.19*vec2(snoise(xz*.48),snoise(xz*.56+8.));
  vec2 uvRoad=(xz+warp)*.214;
  vec2 uvRoad2=mat2(-.728,.6855,-.6855,-.728)*uvRoad*.893+vec2(12.,6.68);
  vec3 a=texture2D(tar,uvRoad).rgb,b=texture2D(tar,uvRoad2).rgb;
  float paver=mix(texture2D(tarBump,uvRoad).r,texture2D(tarBump,uvRoad2).r,weight);
  vec3 bitumen=mix(a,b,.17+.66*weight)*.9+.014;
  float mottle=(patchTone-.5)*.32+(broad-.5)*.39;
  vec3 macadam=(.009+bitumen)*vec3(.93,1.00,1.09)*(.97+mottle)*clamp(ink.g*4.78,.16,1.19);
  macadam*=.69+paver*.49;
  vec2 sides=xz*.245;
  vec2 grainUV=sides+vec2(.13*floor(xz.x*.15),0.);
  vec3 fleck=texture2D(mortar,grainUV).rgb;
  vec2 emboss=texture2D(mortarN,grainUV).xy-.5;
  float grit=dot(fleck,vec3(1.52,3.12,1.24));
  float wear=(.62+.37*grit)*(.94+(fibre-.5)*.27+(broad-.5)*.295);
  vec2 cell=xz*vec2(1.03,1.71);
  float run=step(.5,fract(floor(cell.y)*.5));
  vec2 cellUv=cell+vec2(.5*run,0.);
  vec2 size=clamp(fwidth(cell),vec2(.0001),vec2(1.));
  float id=hash(floor(cellUv));
  vec2 edge=abs(fract(cellUv)-.5);
  vec2 dist=.5-edge;
  vec2 seam=1.-smoothstep(vec2(.001,.003),vec2(.007,.011)+size*.58,dist);
  float fadeOut=(1.-smoothstep(.022,.28,size.y))*(.72+.28*fibre);
  float score=max(seam.x,seam.y)*fadeOut;
  vec2 groove=1.-smoothstep(vec2(.008,.012),vec2(.019,.031)+size*.6,dist);
  float rim=max(groove.x,groove.y)*fadeOut;
  float mottling=1.+.196*(id-.5)-score*.65-rim*.082;
  vec3 slab=ink*vec3(.695,.717,.781)*mottling*wear;
  vec2 lawnUV=(xz+warp*.32)*.291;
  vec3 sod=texture2D(turfMap,lawnUV).rgb;
  vec3 sod2=texture2D(turfMap,mat2(.647,.762,-.762,.647)*lawnUV*.59).rgb;
  vec3 living=turfColor(ink,xz,mix(sod,sod2,weight*.63),fibre,broad);
  float depthRelief=road*paver*.012+meadow*dot(sod,vec3(.01,.041,.004))+
    pavement*(grit*.0011-.014*score-.0044*rim);
  diffuseColor.rgb=mix(ink*wear,macadam,road);
  diffuseColor.rgb=mix(diffuseColor.rgb,slab,pavement);
  diffuseColor.rgb=mix(diffuseColor.rgb,living,meadow);
`
const normalLayer=`
   vec3 N=vec3(0.,1.,0.);
   vec3 fine=microNormal(vPosW,N,depthRelief);
   fine.xz+=emboss*pavement*1.36;
   normal=normalize(mat3(viewMatrix)*mix(N,fine,1.-smoothstep(22.,130.,length(vViewPosition))));
`
const finish=`
   vec3 rw=inverseTransformDirection(normal,viewMatrix);
   vec3 eye=normalize(cameraPosition-vPosW);
   float fres=pow(1.-max(0.,dot(eye,rw)),4.);
   vec3 refl=reflect(-eye,rw);
   float glint=pow(max(0.,dot(refl,lightDir)),mix(26.,59.,pavement));
   vec3 direct=reflectedLight.directDiffuse/max(vec3(.004),diffuseColor.rgb);
   float amount=.025*road+.070*pavement+.014*meadow;
   outgoingLight+=amount*(glint*direct*1.58+(.23+.83*fres)*skyHaze*(.13+.24*direct))*(1.-.73*lit);

  if(wet>.01 && capturePass<.5 && road+pavement>.025){
    float varnish=snoise(xz*vec2(.62,.33))*.41+snoise(xz*.179)*.22+snoise(xz*2.31)*.19+snoise(xz*8.73)*.09+(1.-paver)*.09;
    float depression=smoothstep(.498,.61,varnish-.138*score*pavement);
    float sheen=(.27+.65*depression)*clamp(road+.81*pavement,0.,1.);
    vec3 Np=normalize(mix(rw,vec3(0.,1.,0.),.41+.565*depression));
    vec3 Rp=reflect(-eye,Np);
    vec3 reflected=campusLight(Rp,vPosW,2.-1.54*depression);
    if(useMirror>.5){
     vec4 ndc=mirrorVP*vec4(vPosW,1.);
     vec2 uv=ndc.xy/max(.0001,ndc.w);
     float edge=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
     vec2 bend=(vec2(snoise(xz*4.),snoise(xz*5.8+11.))-.5)*.004+Np.xz*vec2(.124,.319);
     bend+=(vec2(fibre,paver)-.5)*.025*(1.-depression);
     vec2 d=vec2(.0005,.0019)*(2.-depression*1.91);
     vec2 q=clamp(uv+bend,vec2(.001),vec2(.999));
     vec3 mirror=texture2D(mirrorTex,q).rgb*.38;
     mirror+=(texture2D(mirrorTex,q+d).rgb+texture2D(mirrorTex,q-d).rgb)*.19;
     mirror+=(texture2D(mirrorTex,q+d*2.81).rgb+texture2D(mirrorTex,q-d*2.81).rgb)*.12;
     reflected=mix(reflected,mirror,.97*smoothstep(.002,.056,edge));
    }
    float I=pow(clamp(1.-abs(dot(eye,Np)),0.,1.),4.);
    float f=clamp(sheen*(.18+1.04*I),0.,.86);
    vec3 dampSurface=outgoingLight*(1.-(.38+.27*depression)*clamp(road+pavement,0.,1.));
    dampSurface=mix(dampSurface,reflected,f);
    dampSurface+=sunCol*sheen*pow(max(0.,dot(Rp,lightDir)),180.)*(1.-lit)*direct*1.41;
    outgoingLight=mix(outgoingLight,dampSurface,wet);
  }
`
export function pave(ground){
 const mat=paint(new T.MeshLambertMaterial({map:ground}),base,finish,{
   tar:{value:flake},tarBump:{value:relief},mortar:{value:stone},mortarN:{value:stoneN},turfMap:{value:grass}
 })
 const init=mat.onBeforeCompile
 mat.onBeforeCompile=s=>{
  init(s)
  s.fragmentShader=decl+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+normalLayer)
 }
 return mat
}
