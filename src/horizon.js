import {grove as backdropTree} from './woodland.js'
import {T,sin,cos,PI,surface,texture,register,box,instance,mobile,paint,outsideCampus,within} from './core.js'

// The decorative skyline is deliberately separate from buildings, collision,
// navigation and both campus maps. Use a local seed so it never moves a tree
// or changes an existing walking route inside the gates.
const backdrop=paint(new T.MeshLambertMaterial(),`
 vec3 n=inverseTransformDirection(normalize(vNormal),viewMatrix);
 vec2 st=vec2(vPosW.x+vPosW.z,vPosW.y);
 vec2 q=st/vec2(3.76,3.28);
 vec2 uv=fract(q);
 vec2 footprint=max(fwidth(q),.0001);
 vec2 inside=min(uv,1.-uv);
 float bay=step(.5,fract(floor(q.x)*.25));
 vec2 size=mix(vec2(.142,.208),vec2(.074,.145),bay);
 vec2 wall=smoothstep(size,size+footprint*.85,inside);
 float win=wall.x*wall.y;
 float id=hash(floor(q));
 float id2=hash(floor(q*.25));
 float mullion=1.-smoothstep(.01,.017+footprint.x,abs(uv.x-.5));
 float ledge=1.-smoothstep(.01,.043+footprint.y,abs(uv.y-size.y));
 float ic=step(.82,id);
 vec3 base=diffuseColor.rgb*(.92+.14*id2-.12*bay);
 vec3 windowColor=mix(vec3(.038,.05,.055),vec3(.152,.207,.253),id);
 windowColor+=skyHaze*win*.045*smoothstep(.1,.78,id);
 vec3 cladding=mix(base,windowColor,win*.98);
 cladding=mix(cladding,base*.86,.43*mullion*win);
 cladding*=.78+.22*smoothstep(.042,.128,uv.y);
 cladding*=1.-.12*(1.-smoothstep(.02,.091,inside.x));

 cladding+=base*ledge*.18;
 cladding+=vec3(.57,.33,.157)*ic*win*lit;
 diffuseColor.rgb=mix(cladding,diffuseColor.rgb*.93,abs(n.y))*mix(.47,1.,smoothstep(0.,6.,st.y));`)
register('farCity',null,backdrop)
let seed=7211
function r(lo=0,hi=1){seed=Math.imul(1664525,seed)+1013904223>>>0;return lo+(hi-lo)*(seed/4294967296)}
const sample=a=>a[Math.floor(r(0,a.length))]
const treeCol=[0x577248,0x6f7c47,0x477051,0x507955,0x778b52,0x447051,0x445e44,0x879652,0xb79d4b]
const wallCol=[0xbcbba8,0x9aa9a5,0xbda38c,0xdfd2ba,0xbab8ae,0x92a0a4,0xa4aba8,0xd2cbb7]
const landCol=['#778857','#638458','#617c4d','#7b8b4e','#8e995a','#9da76a','#869953']
let base
export function distantLand(g){
 const c=surface(mobile?1024:2048)
 const s=c.canvas.width/4096
 c.scale(s,s);c.translate(2048,2048)
 c.fillStyle='#8d9a68';c.fillRect(-2048,-2048,4096,4096)
 const paintRect=(x,z,w,d,color)=>{c.fillStyle=color;c.fillRect(x-w/2,z-d/2,w,d)}
 function roadway(x,z,w,d){
  paintRect(x,z,w+4,d+4,'#bdbba5')
  paintRect(x,z,w,d,'#777b77')
  if(w>d)paintRect(x,z,w,1.3,'#c4c3a2')
  else paintRect(x,z,1.3,d,'#c4c3a2')
 }
 function grove(x,z,k){
  const a=r(0,PI)
  backdropTree(x,z,k,r(.49,.87)*k,r(.48,.93)*k,sample(treeCol),a)
  paintRect(x+1.5,z+1.2,k*1.04,k*.89,'#506744')
 }
 outsideCampus(()=>{
  for(let a=-15;a<=15;a++)for(let b=-16;b<=16;b++){
   let x=133*a+20,z=115*b+16
   paintRect(x,z,130,112,sample(landCol))
   for(let j=-2;j<=2;j++)paintRect(x+j*25,z,22,108,sample(landCol))
  }
  for(let [x,z,w,d] of [[-751,0,27,3930],[652,0,27,3930],[-958,0,19,3980],[942,0,18,3850],[0,-513,3877,27],[0,-766,3760,17],[0,-993,3380,20],[0,1230,3910,19],[0,1450,3970,21],[0,890,3920,17]]){
   roadway(x,z,w,d)
  }
  function housing(x,z,lane=false,low=false){
   if(within(x,z))return
   const w=r(36,76),d=r(16,34),h=low?r(8,21):r(22,71)
   const cream=sample(wallCol)
   paintRect(x+2,z+3,w+28,d+27,'#abae97')
   paintRect(x+h*.19,z+h*.1,w+5,d+6,'#667863')
   box(x,h/2-.37,z,w,h+.79,d,cream,0,'farCity')
   box(x,h+.16,z,w+.43,.78,d+.42,0xaaa499)
   box(x+w*.17,h+1.88,z,12.5,3.24,8.7,0xa69c91)
   if(lane)box(x-w*.29,h*.58,z+.32,w*.27,h*1.18,d+3.67,cream,0,'farCity')
  }
  for(let j=-8;j<=8;j++)for(let n=0;n<4;n++){
   const x=103*j+r(-7,8),z=-690-74*n+r(-11,9)
   if(Math.abs(x+751)<45||Math.abs(x-652)<53||Math.abs(z+766)<18)continue
   housing(x,z,n%2===0)
  }
  for(let i of [-1,1])for(let j=-7;j<=11;j++)for(let n=0;n<3;n++){
   const x=(i<0?-890:838)+i*n*129+r(-15,23),z=j*97+r(-13,11)
   if(Math.abs(z+513)<43||Math.abs(z-890)<43)continue
   housing(x,z,j%3===0,j>4)
  }
  for(let j=-7;j<=7;j++)for(let n=0;n<2;n++){
   if(j> -3&&j<=2)continue
   housing(90*j+r(-6,6),1089+85*n+r(-12,12),j%2,true)
  }
  // In the southern wedge, use a broad planted belt, then fields.
  const trees=mobile?5300:11400
  for(let j=0;j<trees;j++){
   const x=r(-1220,1160),z=r(-918,1390)
   if(Math.abs(x+751)<17||Math.abs(x-652)<17||Math.abs(z+513)<17||Math.abs(z-1230)<12||Math.abs(z-890)<13)continue
   if(x>-748&&x<648&&z> -509&&z<1210&&within(x,z))continue
   if(x> -727&&x<620&&z>130&&z<847)continue
   if(x>524&&x<660&&z>8&&z<142||x>-34&&x<37&&z< -450&&z> -532)continue
   grove(x,z,r(6,16))
  }
  for(let j=-71;j<=71;j++){
   const x=j*9.3
   if(x>=-685&&x<=-653||Math.abs(x)<32)continue
   grove(x,-534+r(-1.2,1.2),r(9,16))
   if(x< -134)grove(x,855+r(-2,2),r(9,13))
  }
 })
 base=texture(c);base.anisotropy=2
 g.drawImage(c.canvas,-2048,-2048,4096,4096)
}
export function farLandMaterial(){return new T.MeshLambertMaterial({map:base})}
