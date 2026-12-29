import {PI,tau,cos,sin,box,instance,vec,rod,cylinder,diskBlock,T,block,label,pick,paint,addMesh} from './core.js'
import {frame,shell,roof,entrance,rail,curtain,porcelain,chalk,limestone,iron,navy,zinc,bronze} from './architecture.js'
import {installation} from './sculpture.js'
import {footprints} from './district.js'
import {tintGround} from './grounds.js'
const pale=0xe8ddc9, honey=0xd9c7ac, stone=0xd4cabb, blue=0x1e3645, frameTint=0x34454d
// Insulated limestone piers around full-height glass curtain walls. A central
// opening joins the two buildings in each complex in different directions.
function finWall(o,W,H,{steps=11,recess=false,blank=false,small=false}={}){
 const {b,win}=o, first=steps===11?9.3:4.8, light=recess?chalk:pale
 const margin=blank?W*.25:small?2.33:2.98
 const width=W-2*margin, n=Math.max(2,Math.round(width/(blank?5:small?3.76:2.94)))
 const span=width/n
 if(recess){
  curtain(o,width,H-4.1,n,steps,1.7,0x2c4756)
  for(let i=1;i<n;i++)if(i%2===1)b(-width*.5+i*span,(H+first)*.5,.57,.44,H-first+1.33,1.26,chalk)
  b(0,H-1.33,.57,width+2.83,2.66,1.51,chalk,'ashlar')
  for(let s of [-1,1])b(s*(width*.5+.89),H*.5,.57,1.81,H+.39,1.55,chalk,'ashlar')
  b(0,first-.78,.67,width+2.8,.7,1.37,chalk)
  return
 }
 b(0,H*.5,.14,width+.35,H-1.7,.41,blue,'g')
 const F=(H-first-2.2)/(steps-2)
 for(let k=0;k<steps;k++){
  const slab=k<2?first*.5:F,y=k<2?slab*k:first+(k-2)*slab
  for(let j=0;j<n;j++){
   const a=(j+.5-n*.5)*span
   win(a,y+slab*.55,.37,span-.06,slab*.8,j%4?0x284553:0x20394b,3)
   b(a-span*.5,y+slab*.5,.44,.083,slab,.16,frameTint,'m',1)
   b(a,y+slab*.66,.458,span,.087,.12,iron,'m',1)
  }
  b(0,y+.13,.402,width,.39,.117,0x314049,'m',3)
  if(k>2&&k%2===1)b(0,y+.28,.449,width,.086,.14,zinc,'m',1)
 }
 // Alternate tall and short fins over the dark two-storey base.
 for(let i=0;i<=n;i++){
  const X=(i-n*.5)*span,thick=i%4===0?.96:i%2?.71:1.11
  const bottom=blank||i%5===0?0:first+.28
  const offset=i%3===1?.09:0
  b(X,(bottom+H-.78)*.5,.51+offset,thick,H-bottom-.78,.966+offset,light,'ashlar')
  b(X+thick*.5,(bottom+H-.78)*.5,.56,.069,H-bottom-.91,.86,0xb8aa98,'m',3)
  if(bottom>0&&i%2===0)b(X,first*.42,.66,1.18,first*.84,1.37,light,'ashlar')
  if(!blank&&i%2===1)for(let s=1;s<=4;s++){
   const y=first+s*F*2
   b(X,y,.51+offset,thick+.03,.052,1.0+offset,0x9e988e,'m',1)
  }
 }
 for(let s of [-1,1]){
  b(s*(W-margin)*.5,H*.5,.49,margin,H+.21,1.27,pale,'ashlar')
  for(let j=2;j<steps;j+=2)b(s*(W-margin)*.5,first+(j-2)*F,1.14,margin,.061,.064,0xaa9b89,'m',1)
 }
 b(0,H-1.11,.63,W+.22,2.67,1.4,light,'ashlar')
 b(0,H+.31,.57,W+.47,.22,1.89,0x92928d)
 if(!blank){
  b(0,first-.72,.74,width+.66,1.38,.98,0x324454,'g')
  b(0,first-.02,.88,width+.58,.19,1.22,zinc,'m',3)
 }
}
function future(){
 const H=47.6
 for(let [i,[x,z,w,d]] of footprints[31].entries()){
  const o=frame(x,z)
  shell(o,w,d,H,pale)
  roof(o,H,w,d,i===0)
  if(!i){
   finWall(o.side(w,d,2),w,H)
   for(let s of [1,3])finWall(o.side(w,d,s),d,H,{small:true})
   const inside=o.side(w,d,0)
   finWall(inside,w-38,H,{recess:true})
   entrance(inside.sub(0,1.39),'未来信息科技创新研究大楼',20,6.9,0x324651,'FUTURE INFORMATION SCIENCE AND TECHNOLOGY')
   for(let s of [-1,1]){
    inside.b(s*11.66,3.96,1.69,.66,7.9,1.12,porcelain)
    inside.b(s*11.66,7.94,1.77,1.36,.32,2.27,zinc)
   }
  }else{
   finWall(o.side(w,d,0),w,H,{small:true})
   finWall(o.side(w,d,1),d,H)
   finWall(o.side(w,d,3),d,H)
  }
 }
 installation()
}
function analysisCentre(){
 const H=47.25
 for(let [i,[x,z,w,d]] of footprints[32].entries()){
  const o=frame(x,z)
  shell(o,w,d,H,pale)
  roof(o,H,w,d,i!==2)
  if(i===2){
   for(let side of [1,3]){
    const facade=o.side(w,d,side)
    finWall(facade,d,H,{recess:true})
    entrance(facade.sub(0,1.51),side===1?'测试分析中心大楼':'',15,5.31,0x384c55,'ANALYTICAL & TESTING CENTER')
   }
  }else{
   for(let side of [1,3]){
    const facade=o.side(w,d,side)
    finWall(facade,d,H,{blank:true})
    facade.b(0,3.45,2.13,d-2,.37,4.37,0x709497,'g')
   }
   const out=i===0?2:0
   finWall(o.side(w,d,out),w,H)
   for(let s of [-1,1])finWall(o.side(w,d,2-out).sub(s*19,0),22,H,{small:true})
  }
 }
}
function semiconductor(){
 const [x,z,w,d]=footprints[34][0],o=frame(x,z),H=22.65
 shell(o,w,d,H,0xd8c3aa)
 o.b(0,H+.79,0,w+.63,.47,d+.63,0x544e46)
 o.b(0,H+1,0,w-1.3,.21,d-1.3,0x8a8880)
 o.b(0,H+1.2,0,21,.83,16,0x8eabae,'g')
 for(let j=-4;j<=4;j++)o.b(j*2.32,H+1.69,0,.15,.17,16.08,chalk,'m',4)
 for(let j=-3;j<=3;j++)o.b(0,H+1.71,j*2.59,21,.17,.12,chalk,'m',4)
 for(let side=0;side<4;side++){
  const q=o.side(w,d,side),{b,win}=q,W=side%2?d:w, n=side%2?7:10
  const margin=side%2?4.33:4.48,span=(W-2*margin)/n
  if(side%2===0){
   b(0,19.98,.074,W-2*margin,2.72,.224,blue,'g')
   for(let k=0;k<=n*3;k++)b((W-2*margin)*(k/(n*3)-.5),20,.27,.12,2.75,.28,zinc,'m',3)
   b(0,18.57,.23,W-2*margin+.31,.3,.71,0x8c8473)
  }
  for(let k=0;k<n;k++){
   const u=span*(k+.5-n*.5)
   if(side===2&&k===n-2){
    curtain(q.sub(u,0),span-.45,17.8,3,4,0)
    continue
   }
   for(let j=0;j<4;j++){
    const y=2.82+j*4.42, v=span*(side===2?.726:.645)
    b(u,y,.069,v+.42,2.97,.18,0x67594b,'m',3)
    win(u,y,.178,v,2.58,0x263c43)
    b(u,y-.95,.28,v,.072,.12,zinc,'m',1)
    b(u,y-1.37,.25,v+.36,.153,.56,0xb4a48f,'m',3)
    b(u,y+1.34,.16,v+.37,.14,.46,0x7d705c,'m',1)
    for(let a of [-1,1])b(u+a*v*.286,y,.239,.104,2.5,.12,iron,'m',1)
   }
  }
  if(side===2)entrance(q.sub(W*.3,.34),'半导体国家工程研究中心',16.33,4.32,0x34584e)
 }
}
export function researchDistrict(){future();analysisCentre();semiconductor()}
