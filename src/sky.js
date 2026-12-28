import {T,PI,tau,sin,cos,rand,clamp,vec,color,scene,sun,ambient,camera,renderer,lightDir,skyHaze,skyCol,lit,clock,sunCol,globals,commonGLSL} from './core.js'
let sky,focus=vec(1e6,0,0),ridge,petals

const lightSets=[
 ['#2878be','#e2f1fc','#ffefd6','#e4f2ff','#e8d6c5',[-.78,.93,-.47],2.53,1.48,.00185,0],
 ['#5876ac','#ffcca0','#ffb665','#ffdab7','#d8b9c7',[-.91,.37,-.24],2.45,1.37,.00225,.19],
 ['#142b56','#947f97','#b2ccff','#92b5ed','#76799e',[.3,.9,-.48],.77,.76,.0024,.96]
]
export function timeOfDay(i){

 const [zenith,haze,direct,skylight,ground,pos,key,fill,fog,night]=lightSets[i]
 skyCol.value.set(zenith);skyHaze.value.set(haze);sunCol.value.set(direct);lit.value=night
 lightDir.value.set(...pos).normalize()
 scene.fog.color.copy(skyHaze.value).lerp(skyCol.value,i===2?.46:.14);scene.fog.density=fog
 ambient.color.set(skylight);ambient.groundColor.set(ground);ambient.intensity=fill
 sun.color.set(direct);sun.intensity=key
 focus.x=1e6
}
export function atmosphere(){
 sky=new T.Mesh(new T.SphereGeometry(2700,48,28),new T.ShaderMaterial({
  uniforms:globals,side:T.BackSide,depthWrite:false,fog:false,
  vertexShader:`varying vec3 vDir;
    void main(){ vDir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:commonGLSL+`
  varying vec3 vDir;
  void main(){
   vec3 d=normalize(vDir);
   float h=max(0.,d.y);
   vec3 c=mix(skyHaze,skyCol,1.-exp(-3.6*pow(h,.84)));
   float mu=max(0.,dot(d,lightDir));
   c+=sunCol*(pow(mu,6.)*.20+pow(mu,35.)*.29+pow(mu,580.)*.64);
   vec2 u=d.xz/(.17+h)*3.1+vec2(clock*.003,15.);
   float n=fbm(u)+.12*(fbm(u*7.3)-.5);
   float broad=smoothstep(.516,.705,n);
   float veil=smoothstep(.49,.66,fbm(u*vec2(.41,1.4)+65.));
   float mask=smoothstep(.035,.25,h);
   float shadow=fbm(u+lightDir.xz*.25);
   vec3 cloud=mix(skyHaze*.7,sunCol*1.06,smoothstep(.39,.66,n-(shadow-.55)*.8));
   cloud=mix(cloud,vec3(.19,.155,.225),lit);
   c=mix(c,cloud,mask*clamp(veil*.22+broad*.92,0.,1.));
   c+=vec3(1.6,1.49,1.19)*smoothstep(.99984,.99995,mu);
   vec2 ustar=d.xz/(.01+h)*350.;
   c+=vec3(lit*step(.9983,hash(floor(ustar)))*(1.-smoothstep(.0,.2,length(fract(ustar)-.5)))*mask);
   gl_FragColor=vec4(c,1.);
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
 let g=new T.PlaneGeometry(.11,.063),m=new T.MeshLambertMaterial({side:T.DoubleSide})
 petals=new T.InstancedMesh(g,m,190);petals.frustumCulled=false;scene.add(petals)
 for(let i=0;i<petals.count;i++)petals.setColorAt(i,color(i%3===1?'#ffcc3b':i%3===0?'#ed8320':'#e9b955'))
 timeOfDay(0)
}
const f=new T.Object3D()
export function updateSky(t){
 clock.value=t;sky.position.copy(camera.position);ridge.position.set(camera.position.x,-31-camera.position.y*.38,camera.position.z)
 if(focus.distanceTo(camera.position)>12){
  focus.copy(camera.position)
  const radius=camera.position.y>45?185:100
  let sc=sun.shadow.camera;sc.left=sc.bottom=-radius;sc.right=sc.top=radius;sc.updateProjectionMatrix()
  sun.target.position.copy(focus).setY(1);sun.position.copy(sun.target.position).addScaledVector(lightDir.value,275)
  renderer.shadowMap.needsUpdate=true
 }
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
