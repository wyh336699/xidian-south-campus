import {T,vec,surface,texture,lightDir,lit} from './core.js'
import {optics} from './optics.js'
import {display} from './silhouette.js'
// Campus shadow maps are intentionally cached between camera moves. Project
// the animated rig separately to keep the shadow glued to small, moving feet.
// Red is the sun silhouette, green the soft local occlusion. Both are muted
// in underwater reflection passes. The lit plane samples the existing canopy.
const plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
export function pawShadow(cat){
 const width=320,ctx=surface(width),tex=texture(ctx,false)
 tex.anisotropy=1
 const m=new T.MeshLambertMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
 m.onBeforeCompile=s=>{
  s.uniforms.wildLight=lit;s.uniforms.wildPass=optics.capturePass
  s.fragmentShader='uniform float wildLight,wildPass;\n'+s.fragmentShader.replace('#include <map_fragment>','').replace('#include <opaque_fragment>',[
   'vec2 p=vMapUv;',
   'vec2 delta=vec2(0.0039,0.0039)*smoothstep(0.01,0.16,abs(.5-p.x)+abs(.5-p.y));',
   'float silhouetteMask=(texture2D(map,p+delta).r+texture2D(map,p-delta).r+texture2D(map,p+vec2(delta.x,-delta.y)).r+texture2D(map,p+vec2(-delta.x,delta.y)).r)*.25;',
   'float occlusion=texture2D(map,p).g;',
   'float direct=smoothstep(.014,.21,reflectedLight.directDiffuse.r);',
   'float alpha=1.-(1.-.63*occlusion)*(1.-.63*silhouetteMask*direct*(1.-wildLight));',
   'gl_FragColor=vec4(.016,.015,.023,alpha*(1.-step(.5,wildPass)));'
  ].join('\n'))
 }
 const mesh=display(cat.model,plane,m,0,.41,0)
 mesh.renderOrder=3
 const dir=vec(),zero=vec()
 const mark=(p,a,b,k)=>{
  ctx.save();ctx.translate(p.x,p.z);ctx.scale(a,b)
  const g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba(0,255,0,'+k+')')
  g.addColorStop(1,'rgba(0,255,0,0)')
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 let last=-25
 return (time,close)=>{
  if(time>last&&time-last<(close?.026:.065))return
  last=time
  dir.copy(lightDir.value).applyQuaternion(cat.model.quaternion.clone().invert())
  const dx=-dir.x/Math.max(.22,dir.y),dz=-dir.z/Math.max(.22,dir.y)
  const side=113+50*Math.hypot(dx,dz)
  mesh.scale.setScalar(side);mesh.position.set(dx*23,.41,dz*23)
  ctx.setTransform(1,0,0,1,0,0)
  ctx.fillStyle='#000';ctx.fillRect(0,0,width,width)
  ctx.translate(width*.5,width*.5);ctx.scale(width/side,width/side);ctx.translate(-dx*23,-dz*23)
  ctx.fillStyle=ctx.strokeStyle='#f00'
  ctx.lineCap=ctx.lineJoin='round'
  function segment(p,q,w){
   ctx.lineWidth=w;ctx.beginPath()
   ctx.moveTo(p.x+dx*p.y,p.z+dz*p.y);ctx.lineTo(q.x+dx*q.y,q.z+dz*q.y)
   ctx.stroke()
  }
  let first=cat.limbs[0].root,rear=cat.limbs[2].root
  const a=vec(first.x,first.y,0),b=vec(rear.x,rear.y,0)
  segment(a,b,16.1);segment(a,cat.head.position,12)
  segment(cat.head.position,cat.head.position.clone().add(vec(4,0,0)),12.5)
  for(let k of [-1,1]){
   const ear=vec(1,9,5*k).applyQuaternion(cat.head.quaternion).add(cat.head.position)
   segment(cat.head.position,ear,2.65)
  }
  for(let o of cat.limbs){
   segment(o.root,o.knee,o.fore?4.9:6.75)
   segment(o.knee,o.heel,3.76);segment(o.heel,o.foot,3.11)
   segment(o.foot,o.foot.clone().add(vec(2.03,0,0)),3.32)
  }
  for(let j=1;j<cat.tailPoints.length;j++)segment(cat.tailPoints[j-1],cat.tailPoints[j],5.07-.079*j)
  ctx.globalCompositeOperation='lighter'
  mark(zero,39,15,.63)
  for(let o of cat.limbs){
   const h=Math.max(0,o.foot.y-o.d.y)
   mark(o.foot,6.1+h,4.24+h,.9/(1+h*.96))
   mark(o.foot,3.55,2,.81/(1+3*h))
  }
  ctx.globalCompositeOperation='source-over';tex.needsUpdate=true
 }
}
