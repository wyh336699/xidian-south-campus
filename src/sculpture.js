import {T,PI,tau,cos,sin,vec,surface,texture,paint,addMesh,box,block,cylinder} from './core.js'
import {tintGround} from './grounds.js'

// The two intersecting stainless bands and their dark plinth were redrawn
// from the faculty's close-up dated 2026-11-16. The LED message is illustrative.
export function installation(){
 const x=519,z=642
 box(x,.14,z,11.34,.28,7.54,0x262627)
 box(x,.33,z,11.14,.17,7.34,0x11151c)
 box(x,.438,z,11.42,.082,7.62,0x1b1a1b)
 block(x,z,11.42,7.62);tintGround(x,z,8.1,.64,.72)
 cylinder(x,.568,z,.78,.21,0x414141,64)
 const steel=paint(new T.MeshPhongMaterial({color:0xe7eff2,side:T.DoubleSide,shininess:105,specular:0xf7fafd}),'',`
  vec3 r=reflect(normalize(vPosW-cameraPosition),inverseTransformDirection(normal,viewMatrix));
  float a=smoothstep(.12,.83,r.y+.27*cos(r.x*12.));
  vec2 uv=r.xy*vec2(3.7,5.8);
  float windows=smoothstep(.36,.4,abs(fract(uv.x)-.5));
  vec3 stone=mix(vec3(.04,.075,.094),vec3(.45,.41,.34),windows);
  vec3 env=mix(mix(vec3(.017,.023,.026),stone,smoothstep(-.3,.14,r.y)),skyHaze,a);
  float front=pow(abs(dot(normal,normalize(vViewPosition))),4.);
  outgoingLight=outgoingLight*(.117+.38*front)+mix(env,campusLight(r,vPosW,.51),.93)*.88+skyCol*.024;`)
 const c=surface(3072,112)
 const glow=c.createLinearGradient(0,0,0,112)
 glow.addColorStop(0,'#ff9343');glow.addColorStop(.12,'#a22017');glow.addColorStop(.5,'#611412')
 glow.addColorStop(.88,'#962123');glow.addColorStop(1,'#f1ac42')
 c.fillStyle=glow;c.fillRect(0,0,3072,112);c.font='bold 66px "Microsoft YaHei",sans-serif'
 c.fillStyle='#fff5df';c.textBaseline='middle';c.textAlign='center'
 const message='西安电子科技大学   ·   集成电路学部   ·   厚德  求真  砺学  笃行'
 for(let j=0;j<2;j++)c.fillText(message,768+j*1536,56,1478)
 const sign=texture(c);sign.wrapS=T.RepeatWrapping
 const led=paint(new T.MeshLambertMaterial({map:sign,side:T.DoubleSide}),'',`
  vec3 textColor=texture2D(map,vec2(-vMapUv.x+clock*.018,vMapUv.y)).rgb;
  outgoingLight=textColor*(1.41+.63*lit)+vec3(.049,.011,.006);`)
 function band(center,angles,R,width,depth){
  const rotation=new T.Euler(...angles,'ZXY'),matrix=new T.Matrix4().makeRotationFromEuler(rotation)
  const normal=vec(0,0,1).applyMatrix4(matrix)
  const pos=[],idx=[],uv=[]
  const profile=[[R-width,-depth+.022],[R-width+.019,-depth],[R-.02,-depth],[R,-depth+.02],[R,depth-.02],[R-.02,depth],[R-width+.019,depth],[R-width,depth-.022],[R-width,-depth+.022]]
  const g=new T.BufferGeometry()
  for(let k=0;k<profile.length-1;k++){
   const start=idx.length
   for(let i=0;i<=112;i++){
    const j=pos.length/3,a=i*tau/112
    for(let b=0;b<2;b++){
     const [r,zz]=profile[k+b]
     pos.push(r*cos(a),r*sin(a),zz);uv.push(i/112,b)
    }
    if(i!==112)idx.push(j,j+2,j+1,j+1,j+2,j+3)
   }
   g.addGroup(start,idx.length-start,k===7?1:0)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
  const ring=addMesh(g,[steel,led],...center);ring.rotation.copy(rotation)
  return {normal,center:vec(...center),R,width}
 }
 const a=band([x,2.61,z+.29],[-.837,0,.282],2.66,.468,.277)
 const b=band([x-.17,3.155,z-.115],[0,-1.057,.437],2.73,.408,.256)
 // Ray/plane intersections mirror the annuli only within the dark top.
 const params={nA:{value:a.normal},nB:{value:b.normal},cA:{value:a.center},cB:{value:b.center}}
 const mirror=paint(new T.MeshPhongMaterial({color:0x171c20,shininess:87}),'',`
  vec3 dir=reflect(normalize(vPosW-cameraPosition),vec3(0.,1.,0.));
  float denA=dot(dir,nA),denB=dot(dir,nB);
  float ha=dot(cA-vPosW,nA)/(denA+.00001),hb=dot(cB-vPosW,nB)/(denB+.00001);
  float rA=abs(length(vPosW+ha*dir-cA)-2.427),rB=abs(length(vPosW+hb*dir-cB)-2.526);
  float refA=(1.-smoothstep(.185,.294,rA))*step(0.,ha);
  float refB=(1.-smoothstep(.17,.268,rB))*step(0.,hb);
  float bars=smoothstep(.25,.4,abs(fract(dir.x*24.)-.5));
  vec3 env=mix(vec3(.029,.054,.065),vec3(.23,.225,.20),bars);
  outgoingLight+=mix(mix(env,campusLight(dir,vPosW,.52),.78),skyHaze*.75,max(refA,refB))*.53;`,params)
 const hook=mirror.onBeforeCompile
 mirror.onBeforeCompile=s=>{hook(s);s.fragmentShader='uniform vec3 nA,nB,cA,cB;\n'+s.fragmentShader}
 addMesh(new T.PlaneGeometry(11.36,7.56).rotateX(-PI/2),mirror,x,.482,z,false)
}
