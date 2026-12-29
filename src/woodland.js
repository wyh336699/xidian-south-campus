import {T,scene,renderer,camera,vec,color,surface,clock,texture,paint,sin,cos,clamp,PI,tau} from './core.js'
import {wood,furrows,sequence} from './surfaces.js'
import {branches,fallenLeaves} from './botany.js'
import {skeleton,model,silhouette} from './branches.js'
import {lightMode} from './photography.js'
import {cedarSkeleton} from './conifers.js'
const data=[],row=5,cols=3
const pal=[
 [0xffc630,0xf9b419,0xe9b536,0xf0be20,0xffcb42,0xe9a316,0xf3c638,0xedb32a],
 [0x778338,0x9b9836,0xb09838,0xcb9336,0xc27527,0x9e6328,0xb49949],
 [0x6b7932,0x7f8c35,0x6a833d,0x87923f,0x53713b,0x576d2c,0x59692e,0x637a34],
 [0x536c2e,0x648646,0x66813d,0x63732d,0x888d33],
 [0x446042,0x395b4b,0x406b58,0x4a6442,0x426346]
]
function add(x,z,h,kind,shade,w,seed,bg){
 const r=sequence(seed)
 let sub=kind*cols+(r(0,cols)|0)
 let t=pal[shade],s=color(t[r(0,t.length)|0]).multiplyScalar(r(.85,1.28))
 const tree=new T.Object3D()
 tree.position.set(x,0,z);tree.rotation.set(0,r(0,tau),0)
 tree.scale.set(w,h,w*r(.88,1.13)).multiplyScalar(1/12)
 tree.updateMatrix()
 data.push({x,z,h,w,s,sub,bg,m:tree.matrix,seed})
}
export function plant(x,z,h,t,shape,hero,width){
 const seed=Math.imul(Math.round(x*93),1664525)^Math.imul(Math.round(z*71),1103515245)
 const r=sequence(seed)
 let red=t>>16,green=(t>>8)&255
 const gold=red>220&&green>=138
 const kind=gold&&shape?0:shape?3:r()>.56?1:2
 let shade=gold?0:red>green?1:kind===3?3:2
 // Street ginkgos are broader and lower than the self-seeded trees.
 if(x>515&&x<555&&z>120&&z<234&&gold)width*=1.146
 const w=width*(kind===0?2.94:kind===3?2.83:1.65)*(hero?1.09:1)
 add(x,z,h,kind,shade,w,seed,false)
}
export function evergreen(x,z,h,w,a){
 const seed=Math.imul(x*93,1664525)^Math.imul(z*71,1103515245)^Math.floor(a*8191)
 add(x,z,h,4,4,w*3.65,seed,false)
}
export function grove(x,z,height,breadth,depth,t,a){
 const seed=Math.imul(x*163,15800317)^Math.imul(z*719,2166136261)
 add(x,z,height,seed&1?1:2,t>>16>151?1:2,(breadth+depth)*1.02,seed,true)
}
const bending=`
 #ifdef USE_INSTANCING
   vec3 root=instanceMatrix[3].xyz;
   float pulse=clock*1.34+dot(root.xz,vec2(.155,.092));
   float tip=max(0.,position.y-2.5);
   float angle=dot(position,vec3(.51,.22,.72));
   float bend=tip*.0035*(sin(pulse)+.5*cos(pulse*1.12+angle));
   transformed.x+=bend;
   transformed.z+=bend*.51;
   #ifdef LEAF_FLEX
    float ripple=sin(1.97*pulse-angle*2.28+sin(angle*3.))+sin(clock*3.+position.x*3.43);
    float f=fract(uv.y*1.9998);
    transformed+=vec3(.024,.016,-.019)*ripple*f;
   #endif
 #endif
`
function wind(mat,leaf){
 const old=mat.onBeforeCompile
 const key=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>key+(leaf?'crown':'trunk')
 mat.onBeforeCompile=(s,r)=>{
  old.call(mat,s,r)
  s.uniforms.clock=clock
  s.vertexShader='uniform float clock;\n'+(leaf?'#define LEAF_FLEX\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+bending)
  if(leaf&&mat.isMeshLambertMaterial){
   // Each interpolated normal follows the canopy volume on both sides of a card.
   s.vertexShader='attribute vec3 faceAxis;varying float edgeOn;\n'+s.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     vec3 V=normalize(cameraPosition-(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz);
     edgeOn=abs(dot(normalize(mat3(instanceMatrix)*faceAxis),V));
    `)
   s.fragmentShader='varying float edgeOn;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.a*=smoothstep(.027,.28,edgeOn);\n#include <alphatest_fragment>').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal=normalize(vNormal);')
  }
 }
 return mat
}
function leaves(atlas){
 const m=wind(paint(new T.MeshLambertMaterial({vertexColors:true,map:atlas,alphaTest:.31,side:T.DoubleSide}),`
    diffuseColor.rgb*=vec3(1.26,1.22,1.33);
   `,`
    vec3 W=inverseTransformDirection(normal,viewMatrix);
    float trans=pow(max(0.,dot(normalize(vPosW-cameraPosition),lightDir)),2.85);
    float crownLight=mix(.48,1.,smoothstep(-.44,.85,W.y));
    vec3 through=sunCol*vec3(1.18,.96,.53)*(.12+.57*trans)*crownLight;
    outgoingLight+=through*diffuseColor.rgb*(1.-lit*.91);
    outgoingLight+=diffuseColor.rgb*(.093-.067*lit)*crownLight;
   `),true)
 m.shadowSide=T.DoubleSide
 return m
}
function trunk(){
 const m=paint(new T.MeshLambertMaterial({map:wood,bumpMap:furrows,bumpScale:.067,vertexColors:true}),`
    float y=vPosW.y;
    float baseDark=mix(.45,1.,smoothstep(-.08,.72,y));
    float bark=texture2D(bumpMap,vMapUv*1.003).r;
    float top=1.135+.063*(snoise(vPosW.xz*12.)-.5)+.04*(bark-.34);
    float frost=(1.-smoothstep(top-.032,top+.01,y))*smoothstep(.01,.23,y-bark*.12);
    float weather=snoise(vPosW.xz*37.+y*.83)*.29+.67;
    vec3 lime=vec3(.57,.56,.52)*weather*(.62+bark*.79);
    diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.94,.89,1.12),lime+diffuseColor.rgb*.33,frost*.87)*baseDark;
   `)
 return wind(m,false)
}
let far,near=[],mid=[],last=vec(1e5,0,0),mapOnly=false
function batch(g,m,n,shadow){
 const o=new T.InstancedMesh(g,m,n)
 o.castShadow=shadow;o.receiveShadow=true;o.frustumCulled=false
 o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 o.count=0;scene.add(o)
 return o
}
function depth(map){
 return wind(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide,map,alphaTest:map?.432:0}),!!map)
}
function lod(data,i,f,b,dep,depLeaf,low){
 const [sticks,leaves]=model(data,low)
 const count=low?600:208
 const wb=batch(sticks,b,count,true),lb=batch(leaves,f,count,true)
 wb.customDepthMaterial=dep;lb.customDepthMaterial=depLeaf
 lb.setColorAt(0,color(0xffffff));lb.instanceColor.setUsage(T.DynamicDrawUsage)
 return {wb,lb,count}
}
// One distant billboard per tree. Column selects the genome. Yaw is supplied
// by the camera, including when the light camera renders the shadow pass.
function panorama(atlas){
 const g=new T.PlaneGeometry(1,1)
 g.setAttribute('profile',new T.InstancedBufferAttribute(new Float32Array(data.length*2),2).setUsage(T.DynamicDrawUsage))
 const mat=paint(new T.MeshLambertMaterial({map:atlas,alphaTest:.265,side:T.DoubleSide}),`
   float h=smoothstep(.08,.9,vUv.y);
   float stem=1.-smoothstep(.13,.245,vUv.y);
   diffuseColor.rgb=mix(diffuseColor.rgb*(.81+.81*h),vec3(.089,.062,.05),stem);
  `,`
   outgoingLight+=diffuseColor.rgb*(.135-.10*lit);
  `)
 mat.defines={USE_UV:''}
 const base=mat.onBeforeCompile
 mat.onBeforeCompile=s=>{
  base(s)
  s.vertexShader='attribute vec2 profile;\n'+s.vertexShader
    .replace('#include <begin_vertex>',`
     vec3 origin=instanceMatrix[3].xyz;
     vec3 eye=normalize(cameraPosition-origin+vec3(.0,.0001,.0));
     vec3 right=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
     right=normalize(vec3(right.x,0.,right.z));
     vec3 forward=cross(right,vec3(0.,1.,0.));
     float overhead=smoothstep(.44,.92,eye.y);
     vec3 up=normalize(mix(vec3(0.,1.,0.),-forward,overhead));
     vec3 v=origin+(right*position.x+(position.y+.443)*up)*profile.y;
     v+=overhead*profile.y*(vec3(0.,.37,0.)+.49*forward);
     vec3 transformed=v-origin;
     vMapUv=(uv+vec2(mod(profile.x,3.),4.-floor(profile.x/3.)))/vec2(3.,5.);
     vNormal=normalize(mat3(viewMatrix)*normalize(right*position.x*2.6+vec3(0.,(position.y+.08)*2.1,.0)+forward*.75));
    `)
 }
 const far=batch(g,mat,data.length,false)
 far.setColorAt(0,color(0xffffff));far.instanceColor.setUsage(T.DynamicDrawUsage)
 return far
}
export const forestStats={close:0,mid:0,far:0}
export function buildWoods(){
 const size=lightMode?256:384
 const atlas=surface(size*cols,size*row)
 const trunkPaint=trunk(),barkDepth=depth(null)
 for(let i=0;i<row;i++){
  const {map,tiles}=branches(i===3?2:i===4?3:i,lightMode)
  const mat=leaves(map),dp=depth(map)
  for(let j=0;j<cols;j++){
   const proto=i===4?cedarSkeleton(j):skeleton(i,j)
   if(!lightMode)near.push(lod(proto,i,mat,trunkPaint,barkDepth,dp,false))
   mid.push(lod(proto,i,mat,trunkPaint,barkDepth,dp,true))
   silhouette(atlas,proto,tiles,j*size,i*size,size)
  }
 }
 const tex=texture(atlas);tex.anisotropy=1
 far=panorama(tex)
 makeLitter()
}
const identity=new T.Matrix4()
function addLOD({wb,lb,count},e){
 if(wb.count>=count)return false
 wb.setMatrixAt(wb.count++,e.m)
 lb.setColorAt(lb.count,e.s)
 lb.setMatrixAt(lb.count++,e.m)
 return true
}
function refresh(o){
 o.visible=o.count>0
 if(o.count>0){
  o.instanceMatrix.clearUpdateRanges()
  o.instanceMatrix.addUpdateRange(0,o.count*16);o.instanceMatrix.needsUpdate=true
  if(o.instanceColor){
   o.instanceColor.clearUpdateRanges()
   o.instanceColor.addUpdateRange(0,o.count*3);o.instanceColor.needsUpdate=true
  }
 }
}
export function updateWoods(bird=false){
 if(!far)return
 if(bird===mapOnly&&last.distanceToSquared(camera.position)<4)return
 mapOnly=bird;last.copy(camera.position);if(bird)last.x=1e6
 for(const {wb,lb} of [...near,...mid])wb.count=lb.count=0
 far.count=0
 forestStats.close=forestStats.mid=0
 const attr=far.geometry.attributes.profile
 const dist=lightMode?82:140
 const p=camera.position
 for(let e of data){
  const dx=p.x-e.x,dz=p.z-e.z,dy=p.y-.48*e.h
  const d=dx*dx+dz*dz+dy*dy
  if(bird?e.bg:d>1280**2)continue
  if(!bird&&!lightMode&&d<47**2&&addLOD(near[e.sub],e)){forestStats.close++;continue}
  if(!bird&&d<dist**2&&addLOD(mid[e.sub],e)){forestStats.mid++;continue}
  const i=far.count++
  identity.makeTranslation(e.x,0,e.z)
  far.setMatrixAt(i,identity);far.setColorAt(i,e.s);attr.setXY(i,e.sub,e.h*16/12)
 }
 for(const {wb,lb} of [...near,...mid]){refresh(wb);refresh(lb)}
 refresh(far)
 forestStats.far=far.count
 attr.needsUpdate=true
 if(litter)updateLitter(bird)
}
let litter
const leafColors=[0xf0bf33,0xcb8f1e,0xc67417,0xd89721,0xa68039,0x603a16,0x956034,0x965927]
function makeLitter(){
 const g=new T.PlaneGeometry(1,1)
 const m=paint(new T.MeshLambertMaterial({side:T.DoubleSide,map:fallenLeaves(),alphaTest:.32}),`
  diffuseColor.rgb*=.81;
 `)
 const base=m.onBeforeCompile
 m.onBeforeCompile=s=>{
  base(s)
  s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   float i=float(gl_InstanceID);
   float type=mod(i,7.);
   vMapUv=uv*.5+vec2(mod(type,2.)*.5,type<4.?.5:0.);
  `)
 }
 litter=batch(g,m,lightMode?5200:23000,false)
 litter.setColorAt(0,color(0xffffff))
}
function updateLitter(bird){
 const ob=new T.Object3D()
 litter.count=0
 if(!bird&&last.y<17){
  for(const {x,z,sub,h,seed,bg} of data){
   if(bg||sub>=12||(last.x-x)**2+(last.z-z)**2>32*32)continue
   const r=sequence(seed+1806),n=lightMode?83:sub<3?465:139
   const scale=h*.4
   for(let i=0;i<n&&litter.count<litter.instanceMatrix.count;i++){
    let a=r(0,tau),d=scale*Math.pow(r(.04,1.4),.72)
    let X=x+d*cos(a)+r(-.72,1.22),Z=z+d*sin(a)+r(-.5,1.03)
    let w=r(.07,.176)
    ob.position.set(X,.008+r(0,.008),Z)
    ob.rotation.set(-PI/2+r(-.11,.11),r(-.09,.09),r(0,tau),'XYZ')
    ob.scale.set(w,w*r(.82,1.17),w)
    ob.updateMatrix()
    let k=r(sub<3?0:3,sub<3?5:8)|0
    litter.setColorAt(litter.count,color(leafColors[k]));litter.setMatrixAt(litter.count++,ob.matrix)
   }
  }
 }
 refresh(litter)
}
