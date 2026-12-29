import {T,PI,box,rod,ball,cylinder,vec,paint,addMesh,block,register,instance} from './core.js'
import {tintGround} from './grounds.js'

// The October 2026 sculpture north of the portal. In this elevation, positive u
// goes to the viewer's right as they look south. Two fabricated ribbons twist
// over one another in depth and return to the plinth at different points.
export function waveArt(){
 const X=174.5,Z=195.7
 const steel=paint(new T.MeshPhongMaterial({color:0xe0e4e7,specular:0xdde9f8,shininess:75,side:T.DoubleSide}),'',`
  vec3 dir=reflect(normalize(vPosW-cameraPosition),inverseTransformDirection(normal,viewMatrix));
  float sky=smoothstep(.06,.48,dir.y);
  float f=.3+.7*smoothstep(.16,.23,abs(fract(dir.x*7.35)-.5));
  vec3 earth=mix(vec3(.09,.13,.043),vec3(.26,.23,.19)*f,smoothstep(-.35,.05,dir.y));
  vec3 env=mix(earth,skyHaze*.79+skyCol*.3,sky);
  float gloss=pow(.89+.11*abs(dot(normal,normalize(vViewPosition))),6.);
  outgoingLight=outgoingLight*(.136+.217*gloss)+env*(.82-.29*gloss);
  outgoingLight+=sunCol*pow(max(0.,dot(lightDir,dir)),112.)*.6;`)
 register('node',new T.SphereGeometry(1,20,16),steel)
 register('cube',new T.BoxGeometry(1,1,1))
 // Chamfered black stone base and low spot lights.
 // The shallow lawn stops at the edge of the path below the doors.
 box(X,.017,Z,23.1,.034,7.63,0x6e963c)
 for(let j=0;j<39;j++)for(let r=0;r<3;r++){
  const u=(j-19)*.254,z=Z-2.47-r*.237
  if(Math.abs(u)>4.3-r*.15)continue
  ball(X+u,.138,z,.281,.168,.244,0x52722e,2)
  for(let n=0;n<3;n++){
   const i=(17*j+3*r+7*n)%13
   const c=[0xfe7277,0xe64424,0xbe3033,0xfab927,0xf7a621,0xffdd43,0xffd8bb,0xf9b88d,0xf2cab9,0xd43a29,0xcd353d,0xdf5a34,0xffbd4e]
   ball(X+u+(n-1)*.098,.26+.06*(i%4)/3,z+Math.cos(j+n+r)*.065,.077,.059,.079,c[(Math.abs(j-19)*5+n+r)%13],2)
  }
 }
 const V=(u,y,z)=>vec(X-u,y+.568,Z+z)
 const base=new T.CylinderGeometry(1,1.058,.57,4,1,PI/4)
 base.scale(9.97,1,2.58)
 addMesh(base,new T.MeshPhongMaterial({color:0x192029,specular:0x454444,shininess:80}),X,.292,Z)
 block(X,Z,14.93,3.88);tintGround(X,Z,10,.35,.38)
 for(let s of [-1,0,1]){
  const a=X+s*5.6
  cylinder(a,.106,Z-2.8,.142,.22,0x353537,16,'m',1)
  rod(a,.15,Z-2.83,a,.27,Z-2.59,.136,0x272a29,1)
  rod(a,.27,Z-2.59,a,.29,Z-2.55,.107,0xffefc8,1,'c','l')
 }
 // [u, height, depth, half width, roll] in the local elevation.
 function ribbon(path){
  const line=new T.CatmullRomCurve3(path.map(([u,y,z])=>V(u,y,z)),false,'catmullrom',.45)
  const config=new T.CatmullRomCurve3(path.map(a=>vec(a[3],a[4],0)),false,'catmullrom',.45)
  function point(t,w,h=0){
   const ctr=line.getPoint(t),tangent=line.getTangent(t),dim=config.getPoint(t)
   const binormal=vec(0,0,1).cross(tangent).normalize()
   const axis=tangent.clone().cross(binormal).applyAxisAngle(tangent,dim.y)
   const n=axis.clone().cross(tangent)
   return ctr.addScaledVector(axis,w*dim.x).addScaledVector(n,h)
  }
  const pos=[],idx=[],N=128,edge=.089
  // Separate vertices on the four faces keep the folded edges sharp.
  for(let face=0;face<4;face++){
   const start=pos.length/3
   for(let j=0;j<=N;j++){
    for(let k=0;k<2;k++){
     let side=(face+k)%4
     pos.push(...point(j/N,side===1||side===2?1:-1,side>1?edge:-edge).toArray())
    }
    if(j){
     const l=start+j*2;idx.push(l-2,l-1,l,l,l-1,l+1)
    }
   }
  }
  for(let end of [0,2*N]){
   const m=2*(N+1)
   idx.push(end,end+1,end+m+1,end,end+m+1,end+2*m+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
  addMesh(g,steel)
  return point
 }
 const first=ribbon([[-6.04,3.11,.54,1.05,1.114],[-4.35,2.94,.55,1.13,1.04],[-2.97,2.33,.58,1.24,.7],[-1.18,.73,.56,1.4,.38],[-.36,.189,.48,1.43,.074],[.57,.19,.17,1.25,-.25],[1.39,.675,-.33,.15,-.32]])
 const second=ribbon([[-3.24,-.033,-1.18,.065,-.03],[-2.02,.27,-1.08,.24,.02],[-.99,1.11,-.73,.59,.06],[.14,2.73,-.41,.81,-.16],[.95,3.04,-.17,.95,-.53],[1.88,2.57,.05,1.05,-.57],[3.07,.55,.06,1.04,-.26],[3.72,.12,.03,.92,.03],[4.61,.88,-.06,1.09,.24],[5.55,2.47,-.03,1.12,.65],[6.24,3.82,.05,1.03,.95]])
 const bar=(a,b,r=.039,c=0xaab4b8)=>rod(...a.toArray(),...b.toArray(),r,c,1,'c','node')
 // Discrete nodes, plate joints, and the three spheres on the rising rod.
 for(let [u,y,v,s] of [[-6.28,2.41,-.65,.456],[-5.68,2.79,-.16,.48],[-5.46,2.02,-.68,.49],[-4.89,2.39,-.36,.38],[-4.54,1.88,-.79,.49],[-3.98,2.3,-.53,.37],[-3.7,1.94,-.87,.43],[-3.21,1.59,-.73,.33],[-2.69,1.54,-.44,.32],[-5.63,1.24,-.55,.48],[-5.2,1.51,.23,.44],[-4.98,1.03,-.68,.47],[-4.06,1.24,-.89,.45],[-3.37,.93,-.52,.4],[-4.71,.4,-.44,.44],[-3.45,.49,-.21,.39]]){
  instance('cube',...V(u,y,v).toArray(),s,s,s,0x9b9fa2,0,'node')
  bar(V(u,y,v),V(u,y,.72),.022)
  bar(V(u,y,v),V(-4.25,y,v),.022)
  bar(V(u,y,v),V(u,1.86,v),.021)
 }
 for(let u of [-4.79,-3.6])bar(V(u,-.04,0),V(u,1.64,0),.055)
 const a=V(1.32,.68,-.75),b=V(4.51,3.42,-.54)
 bar(a,b,.078)
 for(let t of [0,.43,1]){
  const p=a.clone().lerp(b,t)
  instance('node',...p.toArray(),.164,.164,.164,0xc6cccc,0,'node')
 }
 // Slotted tips terminate at different heights, as on the campus installation.
 for(let j=0;j<8;j++){
  const v=j/3.7-.95,stop=second(.999,v)
  const extend=stop.clone().sub(second(.956,v)).normalize()
  for(let k=0;k<2;k++){
   const bottom=k?.47+.15*(j%3):-.14
   const top=k?.93+.29*(j%4):.37+.12*(j%3)
   bar(stop.clone().addScaledVector(extend,bottom),stop.clone().addScaledVector(extend,top),.09)
  }
 }
 for(let [p,t0,t1] of [[first,.082,.48],[second,.40,.58],[second,.84,.96]]){
  for(let j=0;j<37;j++)if(j%5!==2){
   const t=t0+(t1-t0)*j/38
   for(let s of [-1,1])rod(...p(t,.21,.094*s).toArray(),...p(t+(j%3?.004:.008),.21,.094*s).toArray(),.013,0x52595b,2)
  }
 }
}
