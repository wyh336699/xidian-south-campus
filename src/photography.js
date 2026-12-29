// All lighting stays linear until the last pass. Only the walk uses the depth buffer.
// Overhead atlas, map and the aerial viewer keep their own output pipelines.
import {T,renderer,scene,camera,mobile,lit,lightDir,sunCol} from './core.js'
const gl=renderer.getContext()
const hdr=!!gl.getExtension('EXT_color_buffer_float')
export const highAvailable=hdr&&renderer.capabilities.maxTextureSize>=4096
const prefs=new URLSearchParams(location.search).get('quality')
export const lightMode=prefs==='lite'||!highAvailable||(prefs!=='high'&&mobile)
export const frameStats={calls:0,triangles:0,hdr:!lightMode&&hdr}
export const closeFocus=new T.Vector2()
const pixels=new T.Vector2(),tanHalf=new T.Vector2()
const solar=new T.Vector3(),pos=new T.Vector3()
let source,shade,glow1,glow2,glow3,air,passes
const sampler=(value)=>({value})
function target(type=T.HalfFloatType){
 return new T.WebGLRenderTarget(1,1,{type,depthBuffer:false,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
}
const shaderHead=`
varying vec2 vUv;
uniform sampler2D img,dep,occl,lo,mid,hi,lightVeil;
uniform vec3 solar,sunCol;
uniform vec2 px,tanHalf;
uniform float nearZ,farZ,lit;
float zAt(vec2 uv){
 float d=textureLod(dep,uv,0.).r;
 return nearZ/(1.-d*(1.-nearZ/farZ));
}
vec3 point(vec2 p,float z){return vec3((p*2.-1.)*tanHalf*z,-z);}
float gray(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
`
// Shorter one-sided tangents avoid reconstructing normals across foreground edges.
// The sampling radius is specified in meters. Very distant buildings fade to zero AO.
const ao=`
void main(){
 vec2 p=(floor(vUv/px)+.5)*px;
 float z=zAt(p);
 if(z>260.){gl_FragColor=vec4(1.,z,0.,1.);return;}
 vec2 u=vec2(px.x,0.),v=vec2(0.,px.y);
 vec3 P=point(p,z);
 vec3 l=P-point(p-u,zAt(p-u)),r=point(p+u,zAt(p+u))-P;
 vec3 b=P-point(p-v,zAt(p-v)),t=point(p+v,zAt(p+v))-P;
 vec3 n=cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t);
 n*=inversesqrt(max(dot(n,n),1.e-16));
 float angle=grain(gl_FragCoord.xy)*6.2831853;
 vec2 dir=vec2(cos(angle),sin(angle));
 float mpp=2.*z*px.y*tanHalf.y;
 float radius=clamp(1.8/mpp,5.,92.);
 float A=0.;
 for(int i=0;i<18;i++){
  float s=(float(i)+.55)/18.;
  vec2 d=round(dir*(1.6+s*s*radius))*px;
  float a=zAt(p+d);
  vec3 q=point(p+d,a)-P;
  float d2=dot(q,q);
  float ray=dot(n,q)-.0038-mpp*.32;
  float val=max(0.,ray*inversesqrt(.00001+d2)-.062);
  A+=val*max(0.,1.-d2*.21);
  dir=mat2(-.73736888,.67549029,-.67549029,-.73736888)*dir;
 }
 gl_FragColor=vec4(exp(-.276*A*(1.-smoothstep(65.,230.,z))),z,0.,1.);
}
`
function blur(seed){return `
uniform vec2 stepSize;
uniform sampler2D feed;
vec3 bloomTap(vec2 o) {
 vec3 c=texture2D(feed,vUv+stepSize*o).rgb;
 ${seed?'float y=max(c.r,max(c.g,c.b));c*=smoothstep(.60-.27*lit,2.1-.9*lit,y);c=min(c,vec3(6.));':''}
 return c;
}
void main(){
 vec3 a=bloomTap(vec2(0.))*.25;
 a+=(bloomTap(vec2(1.,0.))+bloomTap(vec2(0.,1.))+bloomTap(vec2(-1.,0.))+bloomTap(vec2(0.,-1.)))*.125;
 a+=(bloomTap(vec2(1.,1.))+bloomTap(vec2(-1.,1.))+bloomTap(vec2(1.,-1.))+bloomTap(vec2(-1.)))*.0625;
 gl_FragColor=vec4(a,1.);
}`}
// A low resolution depth integral for back-lit foliage. The effect fades
// completely when the camera faces away or the light is below the horizon.
const shafts=`
void main(){
 vec2 d=solar.xy-vUv;
 float l=length(d*vec2(tanHalf.x/tanHalf.y,1.));
 float gain=solar.z*(1.-smoothstep(.09,.61,l));
 if(gain<.001){gl_FragColor=vec4(0.);return;}
 float jitter=grain(gl_FragCoord.xy);
 float rays=0.,w=0.;
 for(int i=0;i<36;i++){
  float k=(float(i)+jitter)/36.;
  vec2 p=clamp(vUv+d*(k*(1.19-.19*k)),.001,.999);
  float openSky=smoothstep(350.,1330.,zAt(p));
  float a=max(0.,k-.09)*.69+.215;
  rays+=openSky*a;w+=a;
 }
 float bright=textureLod(hi,clamp(solar.xy,.001,.999),0.).r;
 float throughput=.35+.65*smoothstep(.27,1.78,bright);
 float distanceGain=.4+.6*smoothstep(.0,19.,zAt(vUv));
 rays=rays/w;
 vec3 scattered=sunCol*rays*rays*gain*throughput*distanceGain*(.039+.081*lit)/(l+.26);
 gl_FragColor=vec4(scattered,1.);
}
`
const grade=`
uniform vec2 closeFocus;
// A single non-finite HDR texel at a thin edge must not mark the whole lens
// aperture. Drop that tap and renormalize using the remaining scene samples.
bool invalidTap(vec3 c){return any(isnan(c))||any(isinf(c));}
// A small circular aperture for the close observation camera only. Reject
// nearer samples on the far side of a silhouette to avoid a blurred fur halo.
vec3 throughLens(vec3 centre,float depth){
 if(invalidTap(centre)){
  centre=textureLod(img,vUv+2.*px,0.).rgb;
  if(invalidTap(centre))centre=vec3(.08);
 }
 if(closeFocus.x<=0.)return centre;
 float ratio=closeFocus.x/max(depth,.08);
 float defocus=smoothstep(.24,1.,abs(1.-ratio));
 float radius=min(11.,closeFocus.y/px.y)*defocus;
 if(radius<.32)return centre;
 vec2 v=vec2(.8660254,.5);
 vec3 sum=centre;
 float total=1.;
 for(int i=1;i<=19;i++){
  v=mat2(-.73736888,.67549029,-.67549029,-.73736888)*v;
  vec2 offset=v*radius*sqrt(float(i)/19.)*px;
  vec2 uv=vUv+offset;
  float t=zAt(uv);
  float w=1.-smoothstep(.14,.46,closeFocus.x/max(.08,t)-ratio);
  vec3 sampleLight=textureLod(img,uv,0.).rgb;
  if(invalidTap(sampleLight))continue;
  sum+=w*sampleLight;
  total+=w;
 }
 return sum/total;
}
float tone(float x) {
 // A soft shoulder preserves bright clouds and the sunlit faces of pale stone.
 x=max(0.,x-.0018);
 return clamp((x*(1.51*x+.093))/(x*(1.42*x+.69)+.108),0.,1.);
}
float bilateralAO(float z){
 vec2 uv=vUv/(2.*px)-.5;
 vec2 base=floor(uv);
 vec2 f=fract(uv);
 float Q=0.,W=0.;
 for(int i=-1;i<=2;i++){
  for(int j=-1;j<=2;j++){
    vec2 p=vec2(i,j);
    vec2 a=textureLod(occl,(base+p+.5)*px*2.,0.).rg;
    vec2 d=f-p;
    float v=(z-a.y)/(.032+z*.026);
    float w=exp(-dot(d,d)*.52-v*v);
    Q+=a.x*w;W+=w;
  }
 }
 return (Q+.018)/(W+.018);
}
void main(){
 vec3 c=texture2D(img,vUv).rgb;
 float z=zAt(vUv);
 c=throughLens(c,z);
 float k=1.;
 if(z<250.)k=bilateralAO(z);
 c*=mix(vec3(.17,.19,.225),vec3(1.),k);
 vec3 bloom=texture2D(lo,vUv).rgb*.39+texture2D(mid,vUv).rgb*.32+texture2D(hi,vUv).rgb*.29;
 if(!invalidTap(bloom))c+=bloom*(.072+lit*.18);
 c+=texture2D(lightVeil,vUv).rgb;
 vec2 rel=(vUv-.5);
 c*=1.06*(1.-dot(rel,rel)*.36);
 // Hue-preserving compression for mids. Saturated light approaches white only at the shoulder.
 float v=max(.0001,gray(c));
 vec3 mapped=c*(tone(v)/v);
 mapped=mix(mapped,vec3(tone(c.r),tone(c.g),tone(c.b)),.28+.58*smoothstep(.4,1.15,v));
 mapped=mix(vec3(gray(mapped)),mapped,.955);
 mapped+=vec3(.0015,.0026,.0043);
 gl_FragColor=vec4(clamp(mapped,0.,1.),1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(grain(gl_FragCoord.yx+4.)-.5)*.0056;
}
`
function setup(){
 const ms=gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES)
 const samples=Array.from(ms).find(n=>n<=4)||0
 source=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:true,samples,stencilBuffer:false})
 source.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 shade=target();shade.texture.minFilter=shade.texture.magFilter=T.NearestFilter
 glow1=target();glow2=target();glow3=target();air=target()
 const uni={solar:sampler(solar),sunCol,lightVeil:sampler(air.texture),img:sampler(source.texture),dep:sampler(source.depthTexture),occl:sampler(shade.texture),px:sampler(new T.Vector2()),tanHalf:sampler(tanHalf),nearZ:sampler(camera.near),farZ:sampler(camera.far),lit,
   closeFocus:sampler(closeFocus),lo:sampler(glow1.texture),mid:sampler(glow2.texture),hi:sampler(glow3.texture)}
 const quad=new T.BufferGeometry()
 quad.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
 function stage(out,shader,feed=null){
  const extra=feed?{feed:sampler(feed.texture),stepSize:sampler(new T.Vector2())}:{}
  const material=new T.ShaderMaterial({
   uniforms:{...uni,...extra},depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position,1.);}',
   fragmentShader:shaderHead+shader
  })
  const obj=new T.Mesh(quad,material);obj.frustumCulled=false
  return ()=>{
   if(feed)extra.stepSize.value.set(.78/out.width,.78/out.height)
   renderer.setRenderTarget(out);renderer.render(obj,camera)
  }
 }
 passes=[stage(shade,ao),stage(glow1,blur(true),source),stage(glow2,blur(false),glow1),stage(glow3,blur(false),glow2),stage(air,shafts),stage(null,grade)]
 passes.uniforms=uni
 frameStats.samples=samples
}
function record(){
 frameStats.calls=renderer.info.render.calls
 frameStats.triangles=renderer.info.render.triangles
}
export function photograph(){
 if(lightMode||!hdr){renderer.render(scene,camera);record();return}
 if(!source)setup()
 renderer.getDrawingBufferSize(pixels)
 const w=pixels.x,h=pixels.y
 if(w!==source.width||h!==source.height){
  source.setSize(w,h)
  shade.setSize(Math.ceil(w/2),Math.ceil(h/2))
  glow1.setSize(Math.ceil(w/4),Math.ceil(h/4))
  glow2.setSize(Math.ceil(w/12),Math.ceil(h/12))
  air.setSize(Math.ceil(w/4),Math.ceil(h/4))
  glow3.setSize(Math.ceil(w/36),Math.ceil(h/36))
  passes.uniforms.px.value.set(1/w,1/h)
 }
 tanHalf.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5])
 renderer.setRenderTarget(source)
 renderer.render(scene,camera)
 record()
 pos.copy(lightDir.value).transformDirection(camera.matrixWorldInverse)
 const faces=pos.z<-.055
 pos.applyMatrix4(camera.projectionMatrix)
 const angle=Math.max(Math.abs(pos.x),Math.abs(pos.y))
 solar.set(.5+pos.x*.5,.5+pos.y*.5,faces&&lit.value<.6?1.-T.MathUtils.smoothstep(angle,.88,1.24):0.)
 for(const pass of passes)pass()
}
