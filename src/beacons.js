// World-space clustered lighting. Store only nearby luminaires per 16 m cell.
// Lookup is independent of the observer so lamps cannot jump as you walk.
import * as T from '../vendor/build/three.module.min.js'
const lamps=[],cols=128,count=8
export const nightUniforms={sources:{value:null}}
export function luminaire(x,y,z,power){
 lamps.push([x,y,z,power])
}
export function energize(road){
 for(let [x,y,z] of road)luminaire(x,y-.39,z,y>7?45:25.3)
 const cells=Array.from({length:cols*cols},()=>[])
 for(let l of lamps){
  let i=Math.floor((l[0]+1024)/16),j=Math.floor((l[2]+768)/16)
  for(let x=i-2;x<=i+2;x++)for(let z=j-2;z<=j+2;z++){
   if(x<0||x>=cols||z<0||z>=cols)continue
   let d=(l[0]+1024-16*x-8)**2+(l[2]+768-16*z-8)**2
   if(d<29**2)cells[x+z*cols].push([l,d])
  }
 }
 const values=new Float32Array(cols*cols*count*4)
 for(let i=0;i<cells.length;i++){
  const ls=cells[i]
  ls.sort((a,b)=>a[1]-b[1])
  for(let j=0;j<Math.min(ls.length,count);j++)values.set(ls[j][0],(i*count+j)*4)
 }
 const t=new T.DataTexture(values,cols*count,cols,T.RGBAFormat,T.FloatType)
 t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true
 nightUniforms.sources.value=t
}
export const nightGLSL=`
 uniform highp sampler2D sources;
 vec3 pointLighting(vec3 P,vec3 N,vec3 ray,vec3 albedo){
    if(lit<.09)return vec3(0.);
    ivec2 cell=ivec2(floor((P.xz+vec2(1024.,768.))/16.));
    if(any(lessThan(cell,ivec2(0)))||any(greaterThanEqual(cell,ivec2(128))))return vec3(0.);
    vec3 sum=vec3(0.);
    for(int j=0;j<8;j++){
       vec4 light=texelFetch(sources,ivec2(cell.x*8+j,cell.y),0);
       if(light.w==0.)break;
       vec3 v=light.xyz-P;
       float d2=dot(v,v);
       vec3 L=v*inversesqrt(.0001+d2);
       float k=smoothstep(.0,1.,1.-d2/355.);
       float distribution=light.w>0.?(.066+.935*smoothstep(-.12,.73,L.y)):(.45+.55*smoothstep(-.36,.9,-L.y));
       float I=k*distribution*abs(light.w)/(d2+1.25);
       float diffuse=max(0.,dot(N,L));
       float shiny=pow(max(0.,dot(N,normalize(L-ray))),42.);
       vec3 shade=light.w>0.?vec3(1.,.619,.287):vec3(1.,.772,.501);
       sum+=shade*I*((.094+.91*diffuse)*albedo+.068*shiny);
    }
    return sum*smoothstep(.10,.78,lit);
 }
`
