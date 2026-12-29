import {T,scene,renderer,camera,lit,vec,paint,lightDir,clock} from './core.js'
import {optics,wet} from './optics.js'
import {lightMode} from './photography.js'
const water=[]
// Bird origins and headings on the lake, followed by the three bill positions.
export const flockWater={value:Array.from({length:6},()=>new T.Vector4(10000,10000,1,0))}
let probe,cube,reflection,mirrorRT,probePhase=-1
let centre=vec(1e6,0,0),key=vec(0,0,0)
const clip=new T.Vector4(),q=new T.Vector4(),tmp=vec()
const viewProj=new T.Matrix4(),frustum=new T.Frustum()
const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
const reflectPlane=new T.Plane()
export function waterBody(mesh,height){
 water.push({mesh,height})
 return mesh
}
export function opticsReset(){
 centre.x=1e6

}
export function probeAround(){
 if(lightMode)return
 const moved=centre.distanceToSquared(camera.position)
 if(probePhase===lit.value&&key.equals(lightDir.value)&&moved<26*26)return
 if(!probe){
  const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
  cube=new T.WebGLCubeRenderTarget(384,{type,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  probe=new T.CubeCamera(.35,3420,cube)
 }
 centre.copy(camera.position)
 key.copy(lightDir.value)
 probePhase=lit.value
 probe.position.copy(centre);probe.position.y+=1.16
 optics.probeCentre.value.copy(probe.position)
 optics.useProbe.value=0;optics.campusProbe.value=null
 optics.useMirror.value=0;optics.mirrorTex.value=null
 optics.capturePass.value=1
 try{
  probe.update(renderer,scene)
 }finally{
  optics.capturePass.value=0
  optics.campusProbe.value=cube.texture
  optics.useProbe.value=1
 }
}
function planCamera(height){
 const size=renderer.getDrawingBufferSize(new T.Vector2())
 const fac=Math.min(.59,1260/size.x)
 if(!reflection){
  reflection=new T.PerspectiveCamera()
  mirrorRT=new T.WebGLRenderTarget(1,1,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true,generateMipmaps:false})
 }
 mirrorRT.setSize(Math.max(2,Math.floor(size.x*fac)),Math.max(2,Math.floor(size.y*fac)))
 const c=reflection
 c.near=camera.near;c.far=camera.far
 c.position.copy(camera.position)
 c.position.y=2*height-c.position.y
 c.up.set(0,1,0).applyQuaternion(camera.quaternion);c.up.y*=-1
 camera.getWorldDirection(tmp);tmp.y*=-1
 c.lookAt(tmp.add(c.position))
 c.updateMatrixWorld()
 c.projectionMatrix.copy(camera.projectionMatrix)
 optics.mirrorVP.value.copy(bias).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse)
 // Place the near clip plane at the water. Terrain and submerged fragments
 // then cannot hide reflected trunks, reeds or architecture.
 reflectPlane.setComponents(0,1,0,-height-.011)
 reflectPlane.applyMatrix4(c.matrixWorldInverse)
 clip.set(...reflectPlane.normal.toArray(),reflectPlane.constant)
 const e=c.projectionMatrix.elements
 q.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14])
 clip.multiplyScalar(2/clip.dot(q))
 e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1-.00007;e[14]=clip.w
 c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
}
export function reflectWater(){
 if(lightMode)return
 optics.useMirror.value=0
 camera.updateMatrixWorld()
 viewProj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 frustum.setFromProjectionMatrix(viewProj)
 let height=wet.value>.5&&camera.position.y<45?.005:-100,nearest=224
 for(let {mesh,height:y} of water){
  if(!mesh.visible||camera.position.y<y||!frustum.intersectsObject(mesh))continue
  const b=mesh.geometry.boundingSphere
  const d=b.center.clone().applyMatrix4(mesh.matrixWorld).distanceTo(camera.position)-b.radius
  if(d<nearest){nearest=d;height=y}
 }
 if(height===-100)return
 planCamera(height)
 const prev=renderer.getRenderTarget(),visible=water.map(({mesh})=>mesh.visible)
 optics.mirrorTex.value=null
 for(let {mesh} of water)mesh.visible=false
 optics.capturePass.value=2
 try{
  renderer.setRenderTarget(mirrorRT)
  renderer.render(scene,reflection)
 }finally{
  renderer.setRenderTarget(prev)
  water.forEach(({mesh},i)=>mesh.visible=visible[i])
  optics.mirrorTex.value=mirrorRT.texture
  optics.useMirror.value=1
  optics.capturePass.value=0
 }
}
export function pond(quiet=false){
 const m=paint(new T.MeshLambertMaterial({color:quiet?0x325056:0x25453f,side:T.DoubleSide}),'',`
     vec2 p=vPosW.xz;
     vec3 ray=normalize(vPosW-cameraPosition);
     float d2=length(vPosW-cameraPosition);
     float age=clock*.25;
     vec2 at=mat2(.759,.651,-.651,.759)*p;
     float swells=fbm(at*vec2(.87,3.27)+vec2(age,-age*2.4));
     float ripple=snoise(at*vec2(3.38,17.73)-vec2(age*2.52,age*4.1));
     float crossWind=snoise(p*vec2(6.,2.41)+vec2(-age*1.81,age*2.61));
     vec2 bend=(vec2(swells,ripple)*vec2(.098,.053)+vec2(crossWind,ripple)*vec2(.035,.017)-vec2(.0665,.035));
     bend*=${quiet?'.37':'.96'}*(1.-.57*smoothstep(18.,150.,d2));
     float bodyShade=0.,foam=0.;
     if(d2<63. && abs(p.y-160.)<13. && abs(p.x+411.)<22.){
       for(int j=0;j<3;++j){
         vec4 bird=flockWater[j];
         vec2 offset=p-bird.xy;
         if(dot(offset,offset)>10.24)continue;
         vec2 along=bird.zw,side=vec2(-along.y,along.x);
         float aft=-dot(offset,along),across=dot(offset,side);
         float keel=length(vec2(aft*.6,across));
         float dist=abs(across)-.13-.39*aft;
         float wake=smoothstep(-.15,.24,aft)*(1.-smoothstep(.22,2.85,aft))
             *exp(-abs(dist)*5.7);
         float wave=sin(dist*39.+aft*1.95+clock*3.8);
         float bow=exp(-abs(keel-.176)*17.);
         vec4 bill=flockWater[3+j];
         vec2 drop=p-bill.xy;
         float radius=length(drop);
         float rings=smoothstep(.61,.95,bill.z)*exp(-radius*4.1);
         bend+=.066*wake*wave*(side*sign(across)+.39*along)
               +.038*bow*offset/max(.03,keel)*sin(keel*74.-clock*4.9)
               +.085*rings*drop/max(.018,radius)*sin(radius*69.-clock*7.5);
         bodyShade=max(bodyShade,1.-smoothstep(.103,.368,keel));
         foam+=.079*wake*max(wave,0.)+.034*bow+.059*rings;
       }
     }
     vec3 N=normalize(vec3(bend.x,1.,bend.y));
     vec3 r=reflect(ray,N);
     vec3 env=campusLight(r,vPosW,.82);
     vec4 screen=mirrorVP*vec4(vPosW,1.);
     vec2 uv=screen.xy/max(.0001,screen.w);
     float margin=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
     vec2 disturbed=uv+bend*vec2(.39,.82)*smoothstep(.0,.063,margin);
     if(useMirror>.5&&capturePass<.5){
       env=mix(env,texture2D(mirrorTex,clamp(disturbed,.001,.999)).rgb,smoothstep(.0,.067,margin));
     }
     float F=pow(clamp(1.-abs(dot(ray,N)),0.,1.),4.6);
     float glint=pow(max(0.,dot(r,lightDir)),801.);
     vec3 deep=outgoingLight*vec3(.46,.93,.93)*(.51+.62*swells)+vec3(.005,.018,.018)*(1.-lit);
     outgoingLight=mix(deep,env*vec3(.9,.963,.97),${quiet?'.266':'.154'}+F*.704);
     outgoingLight+=sunCol*glint*5.4*(1.-lit);
     outgoingLight=outgoingLight*(1.-bodyShade*.53)+foam*vec3(.73,.84,.86)*(1.-.8*lit);
   `,{flockWater})
 const compile=m.onBeforeCompile
 m.onBeforeCompile=shader=>{
  compile(shader)
  shader.fragmentShader='uniform vec4 flockWater[6];\n'+shader.fragmentShader
 }
 return m
}
