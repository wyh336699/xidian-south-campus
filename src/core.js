import {nightUniforms,nightGLSL} from './beacons.js'
import {masonry} from './mineral.js'
import {optics,specularGLSL,glassLight,panelMaterial} from './optics.js'
import * as T from '../vendor/build/three.module.min.js'
import plan from './plan.json'
export {T,plan}
export const PI=Math.PI, tau=2*PI, sin=Math.sin,cos=Math.cos, clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp
export const vec=(...p)=>new T.Vector3(...p),color=c=>new T.Color(c)
export const mobile=matchMedia('(pointer:coarse)').matches || innerWidth<740
let seed=1931
export function rand(lo=0,hi=1){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return lo+(hi-lo)*seed/4294967296}
export const pick=arr=>arr[Math.floor(rand(0,arr.length))]
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,innerWidth/innerHeight,.13,3600)
export const canvas=document.getElementById('world')
export const renderer=new T.WebGLRenderer({canvas,antialias:!mobile,powerPreference:'high-performance',alpha:false})
renderer.shadowMap.enabled=true
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.type=T.PCFShadowMap
scene.fog=new T.FogExp2(0xcde1e7,.0023)
export const sun=new T.DirectionalLight(),ambient=new T.HemisphereLight()
sun.castShadow=true
sun.shadow.mapSize.setScalar(mobile?1536:3072)
Object.assign(sun.shadow.camera,{left:-102,right:102,top:102,bottom:-102,near:1,far:530})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.075;sun.shadow.bias=-.00013;sun.shadow.radius=1.45
scene.add(sun,sun.target,ambient)
export const clock={value:0},lit={value:0},skyCol={value:color('#77b5e5')},skyHaze={value:color('#ebf2f3')},lightDir={value:vec()},sunCol={value:color('#ffeaaf')}
export function surface(w=1024,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
export function texture(ctx,srgb=true){let t=new T.CanvasTexture(ctx.canvas);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const noiseData=new Uint8Array(256*256)
for(let i=0;i<noiseData.length;i++)noiseData[i]=rand(0,256)
export const noise=new T.DataTexture(noiseData,256,256,T.RedFormat)
noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.minFilter=T.LinearMipMapLinearFilter;noise.magFilter=T.LinearFilter;noise.generateMipmaps=true;noise.needsUpdate=true
export const globals={...nightUniforms,...optics,clock,lit,skyCol,skyHaze,lightDir,sunCol,texNoise:{value:noise}}
export const commonGLSL=`
uniform float clock,lit;
uniform vec3 skyCol,skyHaze,lightDir,sunCol;
uniform sampler2D texNoise;
float snoise(vec2 v){return texture2D(texNoise,v*.00390625).r;}
float hash(vec2 v){vec3 a=fract(vec3(v.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float fbm(vec2 v){
 mat2 r=mat2(1.64,1.22,-1.22,1.64);float n=.5*snoise(v);
 v=r*v;n+=.26*snoise(v);v=r*v;n+=.14*snoise(v);v=r*v;n+=.07*snoise(v);v=r*v;return n+.03*snoise(v);}
`
export function paint(mat,base='',end='',params={}){
 mat.customProgramCacheKey=()=>base+end
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,globals,params)
  s.vertexShader='varying vec3 vPosW;\n'+s.vertexShader.replace('#include <project_vertex>', `
    #include <project_vertex>
    vec4 wp=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    wp=instanceMatrix*wp;
    #endif
    vPosW=(modelMatrix*wp).xyz;`)
  s.fragmentShader='varying vec3 vPosW;\n'+commonGLSL+specularGLSL+nightGLSL+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+base).replace('#include <opaque_fragment>',end+'\n if(lit>.09)outgoingLight+=pointLighting(vPosW,inverseTransformDirection(normal,viewMatrix),normalize(vPosW-cameraPosition),diffuseColor.rgb);\n#include <opaque_fragment>')
 }
 return mat
}
const matte=masonry(paint,'mixed')
const glass=panelMaterial(paint(new T.MeshLambertMaterial(),'',glassLight(false)))
const lamp=paint(new T.MeshLambertMaterial(),'','outgoingLight+=vec3(3.86,2.17,.91)*lit;')
const geos={b:new T.BoxGeometry(),c:new T.CylinderGeometry(1,1,1,10),r:new T.CylinderGeometry(1,1,1,64),ball:new T.IcosahedronGeometry(1,1),tor:new T.TorusGeometry(1,.045,5,24)}
// The windows of a shuttle or an open shelter do not have rooms behind them.
const windscreen=paint(new T.MeshLambertMaterial(),'',`
 vec3 N=inverseTransformDirection(normal,viewMatrix);
 vec3 eye=normalize(vPosW-cameraPosition);
 float angle=1.-clamp(abs(dot(eye,N)),0.,1.);
 vec3 R=reflect(eye,N);
 vec3 here=campusLight(R,vPosW,.73);
 outgoingLight=outgoingLight*.36+here*vec3(.76,.9,.94)*(.305+.57*pow(angle,4.));
 outgoingLight+=sunCol*pow(max(0.,dot(R,lightDir)),434.)*.61*(1.-lit);
`)
const mats={m:matte,g:glass,l:lamp,screen:windscreen}
const tmp=new T.Object3D(),batch=new Map(),tint=color(0xffffff),axis=vec(0,1,0)
const roots=new T.Group()
let perimeter=false
export function outsideCampus(draw){
 perimeter=true
 try{draw()}finally{perimeter=false}
}
const fringe=[]
export const island=[]
scene.add(roots)
export const terrain=[],details=[]
export function instance(k,x,y,z,w,h,d,c,rot=0,mat='m',quality=0){
 let key=(perimeter?'outside|':'')+k+mat+'_'+quality+(perimeter&&quality===0?'':'_'+Math.floor((x+70)/150)+'_'+Math.floor((z+70)/150))
 if(!batch.has(key))batch.set(key,{g:geos[k],m:mats[mat],quality,perimeter,arr:[]})
 const e=batch.get(key)
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
 if(typeof rot==='number')tmp.rotation.set(0,rot,0)
 else if(rot.isQuaternion)tmp.quaternion.copy(rot)
 else tmp.rotation.set(...rot)
 tmp.updateMatrix()
 tint.set(c)
 e.arr.push(...tmp.matrix.elements,tint.r,tint.g,tint.b)
}
export function register(k,g,mat){if(g)geos[k]=g;if(mat)mats[k]=mat}
export const box=(...p)=>instance('b',...p)
export const cylinder=(x,y,z,r,h,c,n=10,mat='m',q=0)=>instance(n>10?'r':'c',x,y,z,r,h,r,c,0,mat,q)
export const ball=(x,y,z,w,h,d,c,q=0)=>instance('ball',x,y,z,w,h,d,c,0,'m',q)
export function rod(x,y,z,X,Y,Z,r,c,q=0,kind='c',mat='m'){
 const v=vec(X-x,Y-y,Z-z),l=v.length()
 if(l<.001)return
 instance(kind,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,r,l,r,c,new T.Quaternion().setFromUnitVectors(axis,v.normalize()),mat,q)
}
export function finish(){
 let matrix=new T.Matrix4()
 for(let {g,m,quality,perimeter,arr} of batch.values()){
  const im=new T.InstancedMesh(g,m,arr.length/19)
  for(let i=0;i<im.count;i++){im.setMatrixAt(i,matrix.fromArray(arr,i*19));im.setColorAt(i,tint.fromArray(arr,i*19+16))}
  im.castShadow=quality!==2&&quality!==4&&quality!==5
  im.receiveShadow=quality!==4&&quality!==5
  im.computeBoundingSphere()
  if(quality!==0)details.push([im,quality,kinds(g)])
  if(perimeter)fringe.push(im)
  roots.add(im)
 }
 batch.clear()
}
function kinds(g){return g===geos.b||g===geos.window||g===geos.r}
let bird=false
export function islandView(enabled){
 bird=enabled
 for(const o of fringe)o.visible=!bird
 for(const o of terrain)o.visible=!bird
 for(const o of island)o.visible=bird
}
export function cull(mapScale){
 if(bird){
  for(const [a] of signs)a.visible=false
  for(const [o,q,structural] of details)o.visible=(structural&&(q===3||q===4))||mapScale>1.05&&q===3||mapScale>1.8&&q===1
  for(const o of fringe)o.visible=false
  return
 }
 for(let [a,r] of signs)a.visible=a.position.distanceToSquared(camera.position)<r*r
 for(let [o,q] of details){
  const d=camera.position.distanceTo(o.boundingSphere.center)-o.boundingSphere.radius
  o.visible=d<([0,185,90,350,550,150][q])*(mobile?.75:1)
 }
}
const labels=new Map(),signs=[]
export function label({text,x,y,z,w,h,ry=0,bg='',ink='#fff5de',font='bold 125px "Microsoft YaHei", sans-serif',extra='',stroke='',unlit=false,draw,range=0}){
 const key=[text,bg,ink,font,extra,w,h,unlit].join('|')
 if(!labels.has(key)){
  const s=h<1?0.5:h<2?.75:1
  const c=surface(Math.round(clamp(Math.round(192*w/h),128,2048)*s),Math.round(192*s)),W=c.canvas.width/s
  c.scale(s,s)
  if(bg){c.fillStyle=bg;c.fillRect(0,0,W,192)}
  c.font=font;c.textAlign='center';c.textBaseline='middle'
  if(stroke){c.strokeStyle=stroke;c.lineWidth=6;c.strokeText(text,W/2,99,W*.95)}
  c.fillStyle=ink;c.fillText(text,W/2,extra?75:99,W*.95)
  if(extra){c.font='bold 34px Arial';c.fillText(extra,W/2,160,W*.95)}
  draw?.(c,W)
  const opts={map:texture(c),transparent:true,side:T.FrontSide,alphaTest:.05,polygonOffset:true,polygonOffsetFactor:-1}
  labels.set(key,unlit?new T.MeshBasicMaterial(opts):new T.MeshLambertMaterial(opts))
 }
 let a=new T.Mesh(new T.PlaneGeometry(w,h),labels.get(key));signs.push([a,range||clamp(w*25,85,540)]);a.position.set(x,y,z);a.rotation.y=ry;a.receiveShadow=true;scene.add(a);return a
}
const obstacles=new Map(),grid=24
function index(x,z){return Math.floor(x/grid)*4096+Math.floor(z/grid)}
export const solids=[]
export function block(x,z,w,d,r=0,angle=0){
 const ob={x,z,w:w/2,d:d/2,r,angle,c:cos(angle),s:sin(angle)}
 if(angle)[w,d]=[Math.abs(w*ob.c)+Math.abs(d*ob.s),Math.abs(w*ob.s)+Math.abs(d*ob.c)]
 solids.push(ob)
 for(let a=Math.floor((x-w/2-2)/grid);a<=Math.floor((x+w/2+2)/grid);a++)
 for(let b=Math.floor((z-d/2-2)/grid);b<=Math.floor((z+d/2+2)/grid);b++){
  const i=a*4096+b
  if(!obstacles.has(i))obstacles.set(i,[])
  obstacles.get(i).push(ob)
 }
}
export const diskBlock=(x,z,r)=>block(x,z,r*2,r*2,r)
export function isSolid(x,z,s=.4){
 for(let o of obstacles.get(index(x,z))||[]){
  const u=x-o.x,v=z-o.z
  if(o.r?u*u+v*v<(o.r+s)**2:Math.abs(u*o.c-v*o.s)<o.w+s&&Math.abs(u*o.s+v*o.c)<o.d+s)return true
 }
 return false
}
export function within(x,z,poly=plan.boundary){
 let inside=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  let [ax,az]=poly[i],[bx,bz]=poly[j]
  if((az>z)!=(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside
 }
 return inside
}
export function addMesh(g,m,x=0,y=0,z=0,shadows=true){
 let a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=a.receiveShadow=shadows;scene.add(a);return a
}
export function sector(x,y,z,ri,ro,ang1,ang2,h,c,n=64){
 const path=new T.Shape()
 path.absarc(0,0,ro,ang1,ang2,false)
 if(ri>0)path.absarc(0,0,ri,ang2,ang1,true)
 else path.lineTo(0,0)
 path.closePath()
 const g=new T.ExtrudeGeometry(path,{steps:1,depth:h,bevelEnabled:false,curveSegments:n})
 g.rotateX(-PI/2)
 return addMesh(g,new T.MeshLambertMaterial({color:c}),x,y,z)
}
