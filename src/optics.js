// Shading shared by cylindrical curtain walls, continuous ribbon windows
// and recessed planar sashes. A probe is read only when the cube is complete.
import * as T from '../vendor/build/three.module.min.js'
export const wet={value:0}
export const optics={wet,
 campusProbe:{value:null},probeCentre:{value:new T.Vector3()},useProbe:{value:0},
 capturePass:{value:0},mirrorTex:{value:null},mirrorVP:{value:new T.Matrix4()},useMirror:{value:0}
}
export const specularGLSL=`
 uniform samplerCube campusProbe;
 uniform sampler2D mirrorTex;
 uniform mat4 mirrorVP;
 uniform float useMirror,wet;
 uniform vec3 probeCentre;
 uniform float useProbe,capturePass;
 vec3 campusLight(vec3 d,vec3 pos,float lod){
   float h=max(0.,d.y);
   vec3 atmosphere=mix(skyHaze,skyCol,1.-exp(-3.8*h));
   vec3 fallback=mix(vec3(.044,.069,.059),atmosphere,smoothstep(.013,.17,d.y));
   fallback*=1.-lit*.54;
   vec3 result=fallback;
   if(useProbe>.5){
    vec3 delta=pos-probeCentre;
    float dist=length(delta);
    vec3 r=normalize(d+delta*(1.-smoothstep(.06,.54,d.y))*.72/(28.+dist*.61));
    vec3 image=textureLod(campusProbe,r,lod).rgb;
    result=mix(image,fallback,.79*smoothstep(68.,215.,dist));
   }
   return result;
 }
`
const roomGLSL=`
 varying vec3 vCentre;
 varying vec3 vLocalMetres;
 varying vec3 vScale;
 // Perspective intersection with a room behind the frame. The camera never
 // sees past the walls of the cell. Different floors have independent blinds.
 vec3 interior(vec2 glassUV,vec2 slope,float id,float lamp,vec3 warmth,vec2 aa){
   vec3 orig=vec3(glassUV,.0);
   vec3 d=vec3(slope.x*1.25,slope.y*1.97,1.);
   vec3 wall=(step(vec3(0.),d)-orig)/(d+.000001);
   float dist=min(wall.x,min(wall.y,wall.z));
   vec3 p=orig+d*dist;
   float ceiling=step(.9997,p.y);
   float floorMask=1.-step(.0003,p.y);
   float side=1.-step(.9995,p.z);
   vec3 interiorColor=mix(vec3(.025,.033,.031),vec3(.056,.054,.042),id);
   float reveal=smoothstep(.0,.15,min(min(p.x,1.-p.x)+side,.62*p.z));
   float panel=step(.15,p.y)*step(p.y,.48)*step(.02,p.x)*step(p.x,.33+id*.22)*step(.94,p.z);
   float shelves=step(.84,fract(p.y*8.))*panel;
   float screen=step(.91,p.z)*step(.31,p.y)*step(p.y,.55)*step(.56,p.x)*step(p.x,.84);
   float seat=step(.85,p.z)*step(p.y,.26)*step(.19,p.x)*step(p.x,.81);
   float furniture=max(seat,max(screen,panel*.93-shelves*.52));
   float shade=.52+.54*p.y-.27*floorMask-.15*side;
   vec3 room=interiorColor*shade*(.58+.4*reveal);
   float key=ceiling*(1.-smoothstep(.005,.036,abs(fract(p.z*2.5)-.5)))*step(.13,p.x)*step(p.x,.87);
   room=room*(1.-.59*lit)+warmth*lamp*(.094+.67*shade+2.94*key);
   room*=1.-furniture*.84;
   vec2 q=glassUV+slope*.063;
   float drop=mix(1.22,.095,fract(id*12.76));
   float blind=step(.53,id)*smoothstep(drop-.008,drop+.009,q.y);
   float shutter=sin(q.y*206.)*(1.-smoothstep(.002,.032,aa.y));
   float curtain=step(id,.31)*(1.-smoothstep(.117,.124,abs(q.x-.21+id*.3)));
   float folds=cos(q.x*153.)*(1.-smoothstep(.009,.068,aa.x));
   vec3 fabric=mix(vec3(.108,.124,.13),vec3(.172,.15,.118),fract(id*6.18));
   vec3 cloth=fabric*(1.-.85*lit)+warmth*lamp*.265;
   room=mix(room,cloth*(.91+.15*shutter),blind*.89);
   return mix(room,cloth*(.92+.16*folds),curtain*.84);
 }
`
export function panelMaterial(mat){
 const init=mat.onBeforeCompile
 mat.onBeforeCompile=s=>{
  init(s)
  s.fragmentShader=s.fragmentShader.replace('void main()',roomGLSL+'\nvoid main()')
  s.vertexShader='varying vec3 vCentre,vLocalMetres,vScale;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    #ifdef USE_INSTANCING
     vCentre=instanceMatrix[3].xyz;
     vScale=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    #else
     vCentre=modelMatrix[3].xyz;
     vScale=vec3(1.);
    #endif
    vLocalMetres=position*vScale;
   `)
 }
 return mat
}
export function glassLight(single){
 return `
 vec3 N=inverseTransformDirection(normal,viewMatrix);
 vec3 ray=normalize(vPosW-cameraPosition);
 vec3 H=normalize(vec3(N.z+.0001,0.,-N.x));
 float viewCos=max(.035,abs(dot(N,ray)));
 float id;
 vec2 uv,fw;
 ${single?`
  uv=vUv;
  id=hash(floor(vCentre.xz*7.42+.235)+floor(vCentre.y*7.+.156)*12.319);
  fw=max(vec2(.0001),fwidth(uv));
 `:`
  float roundWall=step(8.,vScale.x)*step(abs(vScale.x-vScale.z),.07)*step(4.,vScale.y);
  float u=mix(vLocalMetres.x,vLocalMetres.z,step(vScale.x,vScale.z));
  float span=max(vScale.x,vScale.z);
  float pitch=span/max(1.,floor(span/1.61+.49));
  float level=vScale.y/max(1.,floor(vScale.y/3.26+.5));
  vec2 st=vec2((u+.5*span)/pitch,(vLocalMetres.y+.5*vScale.y)/level);
  if(roundWall>.5){
    st.x=atan(vLocalMetres.z,vLocalMetres.x)*13.36902;
    st.y=(vPosW.y-4.86)/3.22;
  }
  fw=max(vec2(.0001),fwidth(st));
  id=hash(floor(st)+floor(vCentre.xz*4.32+.23)+vec2(floor(vCentre.y*7.+.234),7.57));
  uv=fract(st);
 `}
 vec2 cell=min(uv,1.-uv);
 float aa=clamp(max(fw.x,fw.y),.00001,.65);
 float visible=1.-smoothstep(.051,.35,aa);
 float rain=snoise(vec2((vPosW.x+vPosW.z)*12.,vPosW.y*.94));
 float particulate=snoise(vec2(vPosW.x+vPosW.z,vPosW.y)*69.);
 // Slightly imperfect seals bow individual sheets at oblique angles.
 vec2 bow=(uv-.5)*(.006+.009*id);
 bow+=.012*vec2(id-.5,fract(id*51.71)-.5);
 vec3 paneN=normalize(N+H*bow.x+vec3(0.,bow.y,0.));
 vec3 d=reflect(ray,paneN);
 float rough=.08+.91*(1.-visible)+.36*id;
 vec3 context=campusLight(d,vPosW,rough);
 float grazing=pow(1.-viewCos,4.);
 float fresnel=(${single?'.155':'.214'}+grazing*.681)*(.81+.33*id);
 vec2 slope=vec2(dot(ray,H),ray.y)/max(.09,viewCos);
 float enabled=step(.466,fract(id*19.412));
 float lamp=enabled*lit*(.27+.96*fract(id*4.37));
 vec3 warmth=mix(vec3(1.,.492,.227),vec3(1.,.86,.68),fract(71.35*id));
 vec3 room=interior(uv,slope,id,lamp,warmth,fw);
 vec3 tint=mix(vec3(.63,.88,1.06),vec3(.93,.995,.956),fract(id*3.75));
 vec3 pane=room*(1.-fresnel)*${single?'.86':'.64'}+context*tint*fresnel;
 pane+=outgoingLight*.143+vec3(.003,.009,.012)*(1.-lit);
 float sunlight=pow(max(0.,dot(d,lightDir)),980.)*(1.-lit);
 pane+=sunCol*sunlight*(2.1+.93*fresnel)*(.52+id);
 float dirt=.018*(rain+particulate-.72)*visible;
 pane*=.98+dirt;
 float horiz=min(cell.x*1.24,cell.y);
 float rim=${single?'min(horiz,min(abs(uv.x-.5)*1.65,abs(uv.y-.74))+.004)':'horiz'};
 float frame=(1.-smoothstep(.006,.016+aa*.36,rim))*visible;
 float seal=(1.-smoothstep(.013,.024+aa*.33,rim))*visible;
 float reveal=(.43+.57*smoothstep(.007,.074,horiz));
 vec3 steel=(outgoingLight*.42+context*.047+vec3(.018,.021,.021)*(1.-.74*lit));
 steel+=sunCol*.061*step(.493,uv.y)*(1.-lit)*step(.012,rim);
 vec3 glazing=mix(pane*mix(1.,reveal,visible)*(1.-.68*seal),steel,frame);
 ${single?'outgoingLight=glazing;':`
 float broad=step(.89,vScale.y)*step(.61,max(vScale.x,vScale.z))*step(abs(N.y),.57);
 outgoingLight=mix(outgoingLight*.46+context*(.213+grazing*.51),glazing,broad);
 `}
 `
}
