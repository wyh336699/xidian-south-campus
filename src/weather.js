// Bake the optical depth and lighting of the cloud layer once, locally on the GPU.
// This is a hemisphere in longitude / altitude coordinates, never a downloaded sky.
import {T,noise,renderer} from './core.js'
import {lightMode} from './photography.js'
const weatherVertex=`
 varying vec2 vUv;
 void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}
`
const weatherFragment=`
 uniform sampler2D atlas;
 varying vec2 vUv;
 float nu(vec3 x){
  vec3 f=fract(x),i=floor(x);
  f=f*f*(3.-2.*f);
  vec2 uv=i.xy+vec2(37.,17.)*i.z+f.xy;
  vec2 v=textureLod(atlas,(uv+.5)/256.,0.).rg;
  return mix(v.x,v.y,f.z);
 }
 const mat3 r=mat3(.0,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
 float layer(vec3 v){
  float k=nu(v)*.458;
  v=r*v*2.07;k+=nu(v)*.249;
  v=r*v*2.16;k+=nu(v)*.144;
  v=r*v*2.32;k+=nu(v)*.088;
  v=r*v*2.21;k+=nu(v)*.061;
  return k;
 }
 float density(vec3 p,float h){
   float edge=.147*pow(abs(h*2.-1.),2.);
   float n=layer(p*vec3(2.18,2.31,2.64)+vec3(29.,21.,89.7));
   float cover=nu(p*vec3(.411,.16,.42)-30.);
   return clamp((n-.626-edge+.255*(cover-.5))*8.36,0.,1.);
 }
 void main(){
  float a=(vUv.x-.5)*6.2831853;
  float elevation=vUv.y*1.570796;
  float y=max(.01,sin(elevation));
  vec3 dir=vec3(cos(a)*cos(elevation),y,sin(a)*cos(elevation));
  vec3 key=normalize(vec3(-.87,.67,.47));
  vec3 origin=vec3(7.61,0.,9.1);
  float T=1.,m=0.,scattered=0.,high=0.;
  const int steps=${lightMode?15:50};
  float start=1./(.070+y);
  float jitter=.335+.33*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  for(int i=0;i<steps;i++){
   if(T<.026)break;
   float h=(float(i)+jitter)/float(steps);
   vec3 p=origin+dir*start*(1.+.593*h);
   float den=density(p,h);
   if(den<.004)continue;
   float shadow=density(p+key*.115,min(1.,h+.18))*.65+density(p+key*.261,min(1.,h+.36))*.35;
   float visibility=exp(-3.52*shadow);
   float amount=1.-exp(-den*9.61/float(steps)/(y+.38));
   float w=amount*T;
   m+=w;
   scattered+=w*(.56*visibility+.44*h);
   high+=w*h;
   T*=1.-amount;
  }
  float veil=layer(vec3(dir.x*2.41,4.,dir.z*7.2)/(.27+y)+49.);
  float thread=layer(vec3(dir.z*4.43,8.,dir.x*21.)/(.27+y)+19.);
  veil=clamp((veil*.66+thread*.34-.5)*3.4,0.,1.);
  gl_FragColor=vec4(m,scattered/max(.004,m),high/max(.004,m),veil);
 }
`
let cached
export function clouds(refresh=false){
 if(cached&&!refresh)return cached.texture
 const packed=new Uint8Array(256*256*2)
 const src=noise.image.data
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const i=y*256+x
  packed[i*2]=src[i]
  packed[i*2+1]=src[((y+17)%256)*256+(x+37)%256]
 }
 const atlas=new T.DataTexture(packed,256,256,T.RGFormat)
 atlas.wrapS=atlas.wrapT=T.RepeatWrapping;atlas.minFilter=atlas.magFilter=T.LinearFilter;atlas.needsUpdate=true
 const res=lightMode?1536:3584
 const out=cached||new T.WebGLRenderTarget(res,res/4,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 out.texture.wrapS=T.RepeatWrapping
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),
  new T.ShaderMaterial({uniforms:{atlas:{value:atlas}},vertexShader:weatherVertex,fragmentShader:weatherFragment,depthTest:false,depthWrite:false}))
 mesh.frustumCulled=false
 let keep=renderer.getRenderTarget(),auto=renderer.shadowMap.needsUpdate
 renderer.shadowMap.needsUpdate=false
 renderer.setRenderTarget(out)
 renderer.render(mesh,new T.Camera())
 renderer.setRenderTarget(keep)
 renderer.shadowMap.needsUpdate=auto
 mesh.geometry.dispose();mesh.material.dispose();atlas.dispose()
 cached=out
 return cached.texture
}
export const airGLSL=`
 uniform sampler2D vapour;
 vec3 skydome(vec3 D){
   vec3 d=normalize(D);
   float h=clamp(d.y,0.,1.);
   float mu=max(0.,dot(d,lightDir));
   float altitude=asin(min(.99999,h));
   float late=smoothstep(.035,.15,lit)*(1.-smoothstep(.29,.52,lit));
   float night=smoothstep(.44,.9,lit);
   float g=1.-exp(-3.93*pow(h,.84));
   vec3 c=mix(skyHaze,skyCol,g);
   c*=1.094-.154*night;
   c+=skyHaze*.072*(1.-g)*(1.-night);
   c+=sunCol*pow(mu,6.)*(.26+.51*late)*(1.-night);
   c+=sunCol*(pow(mu,41.)*.63+pow(mu,290.)*1.17)*(1.-.93*night);
   vec2 uv=vec2(.5+atan(d.z,d.x)*.15915494+clock*.000028,altitude*.63661977);
   // Explicit LOD keeps the azimuth seam continuous.
   vec4 v=textureLod(vapour,uv,.73);
   float vis=smoothstep(.028,.228,h);
   float p=v.r*vis;
   vec3 cirrus=mix(vec3(1.,1.018,1.11),vec3(.83,.51,.416),late);
   c=mix(c,cirrus,v.a*.29*vis*(1.-night));
   vec3 silver=mix(vec3(.47,.556,.68),vec3(2.17,2.13,2.02),smoothstep(.09,.73,v.g));
   silver*=.828+.35*v.b;
   silver+=sunCol*(1.-v.r)*pow(mu,12.)*1.15;
   vec3 twilight=mix(vec3(.245,.21,.277),vec3(1.71,.74,.32),smoothstep(.1,.69,v.g));
   twilight+=vec3(.87,.27,.098)*pow(mu,6.)*(1.-v.r*.61);
   vec3 mist=mix(silver,twilight,late);
   mist=mix(mist,mix(vec3(.056,.068,.128),vec3(.163,.15,.229),v.g),night);
   c=mix(c,mist,p*.97);
   float glow=(pow(mu,1230.)*1.03+pow(mu,241.)*.42)*(1.-p*.77);
   float sun=smoothstep(.999907,.999966,mu);
   c+=mix(sunCol,vec3(1.,.97,.86),.41)*(sun*13.*(1.-.93*p)+glow)*(1.-.96*night);
   vec2 star=d.xz/(.11+h)*210.;
   float stars=step(.9986,hash(floor(star)))*(1.-smoothstep(.0,.23,length(fract(star)-.5)));
   c+=vec3(night*stars*vis*(1.-v.r));
   return c;
 }
`
