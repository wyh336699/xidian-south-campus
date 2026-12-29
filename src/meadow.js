import {nightGLSL,nightUniforms} from './beacons.js'
import {lightMode} from './photography.js'
import {grass as turf} from './surfaces.js'
import {lawnColor} from './pavement.js'
import {T,PI,tau,rand,sin,cos,scene,camera,mobile,clock,noise,lit} from './core.js'
// A camera-relative grid, snapped to the world. Fine blades use the very
// same terrain texture as the roads, so they cannot grow through paving.
let grass
export function sow(ground){
 const n=lightMode?98:224
 const vertices=[],colors=[],normals=[],idx=[]
 for(let k=0;k<(mobile?4:7);k++){
  const a=tau*k*.381965+rand(-.3,.3)
  const x=rand(-.17,.17),z=rand(-.17,.17),w=rand(.0035,.009),h=rand(.049,.148),bend=rand(.011,.079)
  const i=vertices.length/3
  vertices.push(x-cos(a)*w,0,z+sin(a)*w,x+cos(a)*w,0,z-sin(a)*w,x+bend*sin(a),h,z+bend*cos(a))
  for(let j=0;j<3;j++){
   const b=j<2?.57:rand(1.04,1.51)
   colors.push(b,b,b);normals.push(sin(a)*.26,.93,cos(a)*.26)
  }
  idx.push(i,i+1,i+2)
 }
 const g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 g.setIndex(idx);g.instanceCount=n*n
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal=normalize(vNormal);')
  Object.assign(s.uniforms,nightUniforms,{lit})
  s.fragmentShader='uniform float lit;varying vec3 lawnPosition;\n'+nightGLSL+s.fragmentShader.replace('#include <opaque_fragment>','if(lit>.09)outgoingLight+=pointLighting(lawnPosition,vec3(0.,1.,0.),normalize(lawnPosition-cameraPosition),diffuseColor.rgb);\n#include <opaque_fragment>')
  s.uniforms.land={value:ground};s.uniforms.age=clock
  s.uniforms.turfMap={value:turf};s.uniforms.patchNoise={value:noise}
  s.vertexShader='varying vec3 lawnPosition;uniform sampler2D land,patchNoise,turfMap;uniform float age;\n'+lawnColor+s.vertexShader.replace('#include <begin_vertex>',`
   vec2 pos=vec2(float(gl_InstanceID % ${n}),float(gl_InstanceID / ${n}))-${n/2}.;
   vec2 grid=floor(cameraPosition.xz*5.65)+pos;
   vec3 r=fract(vec3(grid.xyx)*vec3(.1031,.103,.0973));r+=dot(r,r.yzx+33.33);r=fract((r.xxy+r.yzz)*r.zyx);
   vec2 at=(grid+r.xy-.5)/5.65;
   vec3 albedo=textureLod(land,vec2((at.x+1024.)/2048.,1.-(at.y+768.)/2048.),0.).rgb;
   float valid=smoothstep(.032,.084,albedo.g-albedo.r)*smoothstep(.006,.038,albedo.r-albedo.b)*(1.-smoothstep(.55,1.,length(pos)/${n/2}.));
   float a=r.y*6.2832;
   vec2 spread=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xz;
   float group=textureLod(patchNoise,(at*.31+18.)/256.,0.).r*.44+textureLod(patchNoise,at*.066/256.,0.).r*.56;
   float height=position.y*(.29+.76*r.x)*(.54+group*.96);
   
   float breeze=sin(age*1.9+at.x*.76+sin(at.y*.81))*height;
   vec3 transformed=vec3(at.x+(spread.x+.22*breeze)*valid,(height+.009)*valid-.008,at.y+spread.y*valid);
   lawnPosition=transformed;
   vec3 grassTone=textureLod(turfMap,at*.291,2.67).rgb;
   vColor.xyz*=turfColor(albedo,at,grassTone,r.z,group)*vec3(.95,1.06,1.02)*(.85+r.z*.52);
  `)
 }
 m.shadowSide=T.DoubleSide
 grass=new T.Mesh(g,m);grass.frustumCulled=false;grass.receiveShadow=true;scene.add(grass)
}
export function updateGrass(hide=false){if(grass)grass.visible=!hide&&camera.position.y<9}
