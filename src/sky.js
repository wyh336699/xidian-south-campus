import {clouds,airGLSL} from './weather.js'
import {resetSun,sunCameras,overheadSun} from './sunlight.js'
import {autumnBlade,fallenLeaves} from './botany.js'
import {T,PI,tau,sin,cos,rand,clamp,vec,color,scene,sun,ambient,camera,renderer,lightDir,skyHaze,skyCol,lit,clock,sunCol,globals,commonGLSL} from './core.js'
let sky,ridge,petals

const lightSets=[
 ['#19569e','#d5e9f8','#fff0d1','#c9e1ff','#ecd6c1',[-.82,.81,.49],4.76,1.287,.00204,0],
 ['#364d81','#ffd09f','#ffb064','#dfdeff','#d2bac2',[-.94,.235,.27],4.11,1.16,.00291,.19],
 ['#091e48','#7f829d','#aecaff','#9abbff','#7c839d',[.3,.9,-.48],.80,.74,.00289,.96]
]
export function timeOfDay(i){

 const [zenith,haze,direct,skylight,ground,pos,key,fill,fog,night]=lightSets[i]
 skyCol.value.set(zenith);skyHaze.value.set(haze);sunCol.value.set(direct);lit.value=night
 lightDir.value.set(...pos).normalize()
 scene.fog.color.copy(skyHaze.value).lerp(skyCol.value,i===2?.46:.14);scene.fog.density=fog
 ambient.color.set(skylight);ambient.groundColor.set(ground);ambient.intensity=fill
 sun.color.set(direct);sun.intensity=key
 resetSun()
}
export function atmosphere(){
 sky=new T.Mesh(new T.SphereGeometry(2700,48,28),new T.ShaderMaterial({
  uniforms:{...globals,vapour:{value:clouds()}},side:T.BackSide,depthWrite:false,fog:false,
  vertexShader:`varying vec3 vDir;
    void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:commonGLSL+airGLSL+`
  varying vec3 vDir;
  void main(){
   gl_FragColor=vec4(skydome(vDir),1.);
   #include <colorspace_fragment>
  }`
 }))
 sky.renderOrder=-30;sky.frustumCulled=false;scene.add(sky)
 ridge=new T.Group();scene.add(ridge)
 for(let k=0;k<3;k++){
  let pts=[],idx=[],r=2170-k*315,b=0
  for(let i=0;i<=580;i++){
   const a=i*tau/580,x=sin(a)*r,z=cos(a)*r
   b=clamp(b*.78+rand(-7,7),-24,24)
   let amp=.24+.76*Math.max(0,cos(a+.47))
   let h=amp*(244+48*sin(a*9+k)+30*cos(a*18-k)+18*sin(a*37-2*k)+10*sin(a*78)+b-k*56)
   pts.push(x,-600,z,x,h,z)
   if(i>0)idx.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx)
  const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...globals,layer:{value:k},farTint:{value:scene.fog.color}},
   vertexShader:`varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:commonGLSL+`uniform float layer;uniform vec3 farTint;varying float y;
   void main(){vec3 c=mix(skyHaze,skyCol,.08+.09*layer+smoothstep(-40.,250.,y)*.23);
   gl_FragColor=vec4(mix(farTint,c*(.94-.072*layer),smoothstep(0.,136.,y)),1.);
   #include <colorspace_fragment>
   }`})
  ridge.add(new T.Mesh(g,m))
 }
 let g=autumnBlade(),m=new T.MeshLambertMaterial({map:fallenLeaves(),alphaTest:.37,side:T.DoubleSide})
 petals=new T.InstancedMesh(g,m,92);petals.frustumCulled=false;scene.add(petals)
 for(let i=0;i<petals.count;i++)petals.setColorAt(i,color(i%3===1?'#ffcc3b':i%3===0?'#ed8320':'#e9b955'))
 timeOfDay(0)
}
export function overheadLight(on){
 sky.visible=ridge.visible=!on;petals.visible=false
 if(on)scene.fog.density=.000032
 overheadSun(on)
}
const f=new T.Object3D()
export function updateSky(t){
 clock.value=t;sky.position.copy(camera.position);ridge.position.set(camera.position.x,-31-camera.position.y*.38,camera.position.z)
 sunCameras(t)
 petals.visible=camera.position.y<30
 if(petals.visible){
  for(let i=0;i<petals.count;i++){
   let x=(i*27.351+t*.52+Math.sin(t+i*3.74)*.58),z=(i*37.82+t*.33+Math.cos(t*.8+i)*.59)
   f.position.set(x+56*Math.round((camera.position.x-x)/56),13-(i*17.68+t*.78)%13,z+56*Math.round((camera.position.z-z)/56))
   f.rotation.set(i+t*2.53,cos(i+t),i-t*1.33)
   f.updateMatrix();petals.setMatrixAt(i,f.matrix)
  }
  petals.instanceMatrix.needsUpdate=true
 }
}
