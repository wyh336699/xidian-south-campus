// Near and district-scale orthographic shadows. The second camera is a depth
// provider only: the light is evaluated exactly once for each surface fragment.
import {T,scene,sun,lightDir,camera,renderer,vec,clamp} from './core.js'
import {lightMode} from './photography.js'
let regional
const focus=vec(1e6,0,0),distant=focus.clone()
let updated=-100
if(!lightMode){
 const chunk=T.ShaderChunk.lights_fragment_begin
 const a=chunk.indexOf('#if ( NUM_DIR_LIGHTS > 0 )')
 const b=chunk.indexOf('#if ( NUM_RECT_AREA_LIGHTS',a)
 if(a>=0&&b>a){
  const original=chunk.slice(a,b)
  T.ShaderChunk.lights_fragment_begin=chunk.slice(0,a)+`
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2 && NUM_DIR_LIGHTS == 2 && defined( RE_Direct )
  getDirectionalLightInfo(directionalLights[0],directLight);
  if(directLight.visible && receiveShadow) {
    vec2 inner=abs(vDirectionalShadowCoord[0].xy-.5);
    float zone=smoothstep(.389,.489,max(inner.x,inner.y));
    float tight=1.,wide=1.;
    if(zone<.999){
     DirectionalLightShadow ds=directionalLightShadows[0];
     tight=getShadow(directionalShadowMap[0],ds.shadowMapSize,ds.shadowIntensity,ds.shadowBias,ds.shadowRadius,vDirectionalShadowCoord[0]);
    }
    if(zone>.001){
     DirectionalLightShadow ds=directionalLightShadows[1];
     wide=getShadow(directionalShadowMap[1],ds.shadowMapSize,ds.shadowIntensity,ds.shadowBias,ds.shadowRadius,vDirectionalShadowCoord[1]);
     vec2 outer=abs(vDirectionalShadowCoord[1].xy-.5);
     wide=mix(wide,1.,smoothstep(.413,.497,max(outer.x,outer.y)));
    }
    directLight.color*=mix(tight,wide,zone);
  }
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
#else
`+original+'\n#endif\n'+chunk.slice(b)
  regional=new T.DirectionalLight(0xffffff,0)
  regional.castShadow=true
  regional.shadow.mapSize.setScalar(Math.min(renderer.capabilities.maxTextureSize,3072))
  regional.shadow.autoUpdate=false
  regional.shadow.normalBias=.112;regional.shadow.bias=-.000092;regional.shadow.radius=1.24
  scene.add(regional,regional.target)
 }
}
sun.shadow.autoUpdate=false
sun.shadow.mapSize.setScalar(Math.min(renderer.capabilities.maxTextureSize,lightMode?1536:3072))
export function resetSun(){
 focus.x=distant.x=1e6
 updated=-100
}
function flag(lamp){
 lamp.shadow.needsUpdate=true
 renderer.shadowMap.needsUpdate=true
}
const right=vec(),up=vec(),v=vec()
function aim(lamp,radius,target,depth){
 const sc=lamp.shadow.camera
 sc.left=sc.bottom=-radius;sc.right=sc.top=radius
 sc.far=depth*2;sc.updateProjectionMatrix()
 // Only move the projected origin in whole texels, including when the sun is low.
 const stepSize=radius*2/lamp.shadow.mapSize.x
 const axis=lightDir.value
 right.crossVectors(vec(0,1,0),axis).normalize()
 up.crossVectors(axis,right).normalize()
 v.copy(target)
 v.addScaledVector(right,stepSize*Math.round(v.dot(right)/stepSize)-v.dot(right))
 v.addScaledVector(up,stepSize*Math.round(v.dot(up)/stepSize)-v.dot(up))
 lamp.target.position.copy(v)
 lamp.position.copy(v).addScaledVector(axis,depth)
 flag(lamp)
}
export function overheadSun(on){
 resetSun()
 if(!on)return
 const at=vec(-60,0,303)
 sun.shadow.normalBias=.17;sun.shadow.bias=-.00026;sun.shadow.radius=1.
 aim(sun,1070,at,1850)
 if(regional)aim(regional,1230,at,1850)
}
export function sunCameras(t){
 const p=camera.position
 const y=clamp(p.y-4,0,155)
 if(focus.distanceToSquared(p)>(regional?5:12)**2){
  focus.copy(p)
  let radius=regional?36+y*.67:98+y*.62
  sun.shadow.normalBias=regional?.031+y*.00055:.092
  sun.shadow.bias=regional?-.00003:-.000177
  sun.shadow.radius=regional?2.17:1.22
  aim(sun,radius,p.clone().setY(2+y*.49),290+y*.6)
  updated=t
 }else if(regional&&p.y<24&&(Math.abs(t-updated)>.103)){
  // Update just the near field for the changing wind silhouette.
  flag(sun)
  updated=t
 }
 if(regional&&distant.distanceToSquared(p)>14**2){
  distant.copy(p)
  aim(regional,194+y*1.1,p.clone().setY(4+y*.29),440+y)
 }
}
