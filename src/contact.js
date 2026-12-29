// Very short-range contact darkening under objects raised above the road.
// Use a separate translucent pass so markings and wet surfaces both receive it.
import {T,register,instance} from './core.js'
register('underbody',new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({
 transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
 vertexShader:`
  varying vec3 mask;
  void main(){
   vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
   mask=vec3(uv*2.-1.,instanceColor.r*(1.-smoothstep(53.,117.,length(p.xyz))));
   gl_Position=projectionMatrix*p;
  }
 `,
 fragmentShader:`
  varying vec3 mask;
  void main(){
   vec2 p=abs(mask.xy);
   float d=length(p*p);
   gl_FragColor=vec4(.004,.006,.009,mask.z*(1.-smoothstep(.135,1.,d)));
   #include <colorspace_fragment>
  }
 `
}))
export function contact(x,z,w,h,a=0,k=.47){
 instance('underbody',x,.019,z,w,1,h,new T.Color(k,k,k),a,'underbody',5)
}
