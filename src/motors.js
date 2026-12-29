import {contact} from './contact.js'
// Two shared body shells. Profiles and trim are drawn locally, without
// manufacturer logos, lettering or registration numbers.
import {T,PI,tau,cos,sin,clamp,vec,color,instance,register,paint} from './core.js'

const clearcoat=paint(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),`
  // Surface classes: painted body, tinted glazing, rubber, alloy, lamp.
  if(finishID>.5)diffuseColor=vec4(finishTint,1.);
 `,`
  vec3 V=normalize(vPosW-cameraPosition);
  vec3 N=inverseTransformDirection(normal,viewMatrix);
  vec3 R=reflect(V,N);
  float grazing=pow(1.-clamp(abs(dot(N,V)),0.,1.),4.);
  vec3 env=campusLight(R,vPosW,finishID<1.5?1.2:2.3);
  float sunDot=max(dot(R,lightDir),0.);
  vec3 sunGlint=sunCol*pow(sunDot,164.)*(1.-.985*lit);
  if(finishID<.5){
   outgoingLight=outgoingLight*(.88+.12*abs(N.y))+env*(.076+grazing*.449)+sunGlint*.83;
  }else if(finishID<1.5){
   outgoingLight=.38*outgoingLight+env*(.32+grazing*.62)+sunGlint;
  }else if(finishID>2.5){
   outgoingLight+=env*(.17+.25*grazing)+sunGlint*.68;
   if(finishID>3.5)outgoingLight+=lit*diffuseColor.rgb*.48;
  }
 `)
const baseShader=clearcoat.onBeforeCompile
clearcoat.onBeforeCompile=s=>{
 baseShader(s)
 const varying='varying float finishID; varying vec3 finishTint;\n'
 s.vertexShader='attribute float surfaceType;\n'+varying+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n finishID=surfaceType;finishTint=color.rgb;')
 s.fragmentShader=varying+s.fragmentShader
}
function makeBody(tall){
 const xyz=[],rgb=[],idx=[],layers=[]
 const black=0x171c20,silver=0xadadad,glass=0x263339,tyre=0x1d2123,body=0xffffff
 const vertex=([x,y,z],t,k)=>{
  const i=xyz.length/3,c=color(t)
  xyz.push(x,y,z);rgb.push(c.r,c.g,c.b);layers.push(k)
  return i
 }
 function quad(A,B,C,D,t=black,k=2){
  const i=xyz.length/3
  for(const v of [A,B,C,D])vertex(v,t,k)
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 function panels(unit,pos,scale,t,k,rot){
  let h=unit.clone().scale(...scale)
  if(rot)h.rotateZ(rot)
  h.translate(...pos)
  const p=h.attributes.position,start=xyz.length/3
  for(let j=0;j<p.count;j++)vertex([p.getX(j),p.getY(j),p.getZ(j)],t,k)
  if(h.index)for(let j of h.index.array)idx.push(start+j)
  else for(let j=0;j<p.count;j++)idx.push(start+j)
  h.dispose()
 }
 const cube=new T.BoxGeometry()
 function slab(x,y,z,w,h,d,t=body,k=0,angle=0){panels(cube,[x,y,z],[w,h,d],t,k,angle)}
 function shell(profile,cb,t,k){
  let last
  for(const params of profile){
   let section=cb(...params)
   let ring=section.map(p=>vertex(p,t,k))
   const n=ring.length
   if(last){
    for(let j=0;j<n;j++){
     let a=(j+1)%n
     idx.push(last[j],last[a],ring[j],ring[j],last[a],ring[a])
    }
   }else for(let j=1;j<n-1;j++)idx.push(ring[0],ring[j+1],ring[j])
   last=ring
  }
  for(let j=1;j<last.length-1;j++)idx.push(last[0],last[j],last[j+1])
 }
 const plus=tall?.111:0
 const axle=1.394
 const xx=[-2.244,-2.201,-2.115,-1.913,-.86,-.18,.45,.93,1.92,2.114,2.198,2.244]
 for(let s of [-1,1])for(let j=0;j<=12;j++)xx.push(s*axle+.378*cos(j*PI/12))
 xx.sort((a,b)=>a-b)
 shell(xx.map(x=>[x]),x=>{
  let q=clamp((Math.abs(x)-1.89)/.36,0,1),dx=Math.abs(x)-axle
  let half=.91+.01*cos(x*3.3)-q*q*.195
  let bottom=Math.abs(dx)<.3781?.335+Math.sqrt(Math.max(0,.378*.378-dx*dx)):.212
  let top=.979+plus-.061*x-.118*q*q-.018*x*x
  if(x<-.9)top-=.039
  const edge=[[x,top,0],[x,top-.021,half*.78],[x,top-.048,half*.917],[x,top-.098,half*.987],[x,Math.max(bottom+.01,top-.181),half],[x,bottom+.032,half*.986],[x,bottom,half*.946]]
  return edge.concat(edge.slice(1).reverse().map(([x,y,z])=>[x,y,-z]))
 },body,0)
 const roof=tall?1.638:1.464
 const back=tall?-2.046:-1.83,front=1.295,roofRear=tall?-1.68:-.929
 const win=[[back,1.016+plus,.771],[back+.146,1.111+plus,.79],[roofRear-.136,roof-.124,.745],[roofRear,roof-.062,.72],[-.28,roof-.039,.71],[.327,roof-.077,.713],[.592,roof-.164,.732],[front-.115,.984+plus,.795],[front,.876+plus,.806]]
 shell(win,(x,h,r)=>[[x,h,0],[x,h-.022,r*.904],[x,h-.075,r],[x,.857+plus,.848],[x,.847+plus,-.848],[x,h-.075,-r],[x,h-.022,-r*.904]],glass,1)
 shell([[roofRear-.108,roof-.079],[roofRear,roof-.02],[-.41,roof],[.284,roof-.032],[.457,roof-.085]],(x,h)=>[[x,h,0],[x,h-.016,.617],[x,h-.048,.723],[x,h-.09,.732],[x,h-.09,-.732],[x,h-.048,-.723],[x,h-.016,-.617]],body,0)
 // Rubber seals and trim stand slightly proud of the glass.
 function strap(a,b,w,t=black,k=2){
  const dir=vec().subVectors(vec(...b),vec(...a)).normalize()
  const src=vec(...a),dest=vec(...b)
  const g=new T.CylinderGeometry(w,w,src.distanceTo(dest),5,1,true)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),dir))
  src.lerp(dest,.5)
  panels(g,src.toArray(),[1,1,1],t,k)
  g.dispose()
 }
 const tire=new T.TorusGeometry(.274,.065,7,22),hub=new T.CylinderGeometry(.206,.206,.214,22).rotateX(PI/2)
 const mirror=new T.SphereGeometry(1,8,5)
 for(let s of [-1,1]){
  let windowEdge=win.map(([x,y,r])=>[x,y-.061,s*(r+.006)])
  for(let i=1;i<windowEdge.length;i++)strap(windowEdge[i-1],windowEdge[i],.031,body,0)
  strap([-.314,.95+plus,s*.847],[-.312,roof-.082,.718*s],.042)
  strap([back+.16,.953+plus,.837*s],[roofRear,roof-.093,.715*s],.081,body,0)
  strap([front-.08,.895+plus,s*.81],[.379,roof-.132,s*.729],.035,body,0)
  strap([.83,.973+plus,s*.812],[.86,1.002+plus,s*.989],.043)
  panels(mirror,[.877,1.047+plus,s*1.005],[.119,.073,.13],body,0)
  slab(.778,1.051+plus,s*1.006,.024,.086,.193,0x697b7c,3)
  strap([-1.58,.977+plus,s*.881],[1.09,.878+plus,s*.884],.014,0x858c92,3)
  slab(0,.248,s*.897,2.072,.055,.041,black,2)
  for(let u of [-.965,-.105,.996]){
   const H=.895+plus-.052*u
   strap([u,.255,s*.901],[u,H,s*(.908+.011*cos(u*3.3))],.006,0x333638)
   if(u<.5)slab(u+.163,H-.055,s*(.927+.009*cos(u*3.3)),.18,.036,.055,silver,3)
  }
  for(let k of [-1,1]){
   const x=k*axle
   panels(tire,[x,.339,s*.88],[1,1,1.34],tyre,2)
   panels(tire,[x,.339,s*.799],[1,1,1.22],tyre,2)
   panels(hub,[x,.339,s*.823],[1.075,1.075,1],0x383d41,2)
   panels(hub,[x,.339,s*.843],[.31,.31,1.05],silver,3)
   for(let j=0;j<9;j++){
    const a=j*tau/9+.15
    slab(x+.128*cos(a),.339+.128*sin(a),s*.939,.168,.035,.023,0xb9bec0,3,a+.156)
   }
   panels(tire,[x,.339,s*.932],[.679,.679,.29],0xa7aaaa,3)
  }
  // Headlamps, rear lenses, indicators and inset reflectors.
  slab(2.207,.662+plus,s*.566,.061,.131,.402,0xbfcacf,4)
  slab(2.229,.703+plus,s*.558,.036,.032,.392,0xf0f7f2,4)
  slab(2.045,.723+plus,s*.802,.241,.084,.105,0xd0dcdc,4,-.172)
  slab(-2.213,.77+plus,s*.557,.08,.154,.432,0x9a1518,4)
  slab(-2.253,.783+plus,s*.55,.017,.03,.378,0xef5634,4)
  slab(-2.056,.774+plus,s*.812,.244,.103,.117,0xa12722,4)
  slab(-2.199,.379,s*.591,.088,.041,.246,0xb33128,4)
  if(tall)slab(-.569,roof-.019,s*.665,1.72,.043,.052,silver,3)
 }
 slab(.023,.244,0,4.278,.086,1.515,0x232930,2)
 slab(2.243,.562+plus*.5,0,.047,.349,.836,black,2)
 for(let j=0;j<6;j++)slab(2.269,.413+.045*j+plus*.5,0,.022,.012,.794,0x818685,3)
 slab(2.234,.319,0,.061,.116,1.317,tyre,2)
 for(let s of [-1,1]){
  const h=s>0?.527:.673+plus
  slab(s*2.275,h,0,.026,.174,.475,0x131a26,2)
  slab(s*2.291,h,0,.008,.127,.428,tall?0x52796c:0x294b79,2)
 }
 slab(-2.235,.297,0,.054,.132,1.411,tyre,2)
 slab(-2.245,.906+plus,0,.045,.023,1.333,0x999f9d,3)
 for(let g of [cube,tire,hub,mirror])g.dispose()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('surfaceType',new T.Float32BufferAttribute(layers,1))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
register('sedan',makeBody(false),clearcoat)
register('wagon',makeBody(true),clearcoat)
export function parkedCar(x,z,angle,t){
 contact(x,z,5.69,2.77,angle,.64)
 for(let a of [-1,1])for(let b of [-1,1]){
  const u=1.394*a,v=.866*b
  contact(x+cos(angle)*u+sin(angle)*v,z-sin(angle)*u+cos(angle)*v,.78,.51,angle,.83)
 }
 const hatch=Math.sin(x*8.73+z*13.22)>.09
 instance(hatch?'wagon':'sedan',x,.012,z,1,1,1,t,angle,'sedan',3)
}
