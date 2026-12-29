import {track,floodlight} from './stadium.js'
import {pond,waterBody} from './reflections.js'
import {pave} from './pavement.js'
import {T,plan,PI,tau,sin,cos,clamp,rand,scene,vec,mobile,surface,texture,paint,within,box,cylinder,block,addMesh,diskBlock,rod} from './core.js'
import {fieldMarkings,sports} from './sports.js'
import {distantLand,farLandMaterial} from './horizon.js'
import {buildPlate} from './plate.js'
import {sow} from './meadow.js'
import {newRoads,squares,gardens,waters,greenway,westWalk,housing,courts,runningLoop,sunTower,southGarden,eastParking} from './district.js'
export const roads=plan.roads.map(([k,p,n],id)=>{
 if(id===214)p=[p[0],[550,463],[550.4,471.5],[407.2,470.3],p[5]]
 const walk=k==='footway'||k==='steps',w=walk?(k==='steps'?4:2.6):n?10:k==='residential'?7:6.7
 return {walk,p,w,n}
}).concat(newRoads)
const coarse=mobile?1:2, W=2048*coarse
let gr,mask
export function lawn(x,z){
 let u=(x+1024)*coarse|0,v=(z+768)*coarse|0
 return u>0&&v>0&&u<W&&v<W&&mask[(v*W+u)*4+1]-mask[(v*W+u)*4]>26&&mask[(v*W+u)*4]>mask[(v*W+u)*4+2]
}
export function isLane(x,z){
 const i=(((z+768)*coarse|0)*W+((x+1024)*coarse|0))*4
 return mask[i]>=92&&mask[i]<151&&mask[i+2]>mask[i]+3&&mask[i+2]<mask[i]+21
}
export function tintGround(x,z,r,dark=.42,squash=1){
 let g=gr.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,'rgba(38,34,31,'+dark+')');g.addColorStop(.45,'rgba(43,37,31,'+dark*.45+')');g.addColorStop(1,'rgba(43,37,31,0)')
 gr.save();gr.translate(x,z);gr.scale(1,squash);gr.fillStyle=g;gr.fillRect(-r,-r,r*2,r*2);gr.restore()
}
export function groundShade(x,z,w,d,angle=0){
 gr.save()
 gr.shadowColor='rgba(40,32,30,.55)';gr.shadowBlur=5.5*coarse;gr.fillStyle='#6e6c61'
 gr.translate(x,z);gr.rotate(-angle);gr.fillRect(-w*.5,-d*.5,w,d);gr.restore()
}
const entries=[]
export function entryPath(o,w){
 let len=1.65
 while(len<9.75){
  const [x,z]=o.pos(0,len+.15)
  if(isLane(x,z)||inWater(x,z))break
  len+=.25
 }
 entries.push([o,w,len])
 // Pave the doorstep all the way to the nearest curb without painting over a lane.
 const g=gr
 for(let side of [-1,1]){
  let [x,z]=o.pos(side*(w*.46),2.5)
  if(!isLane(x,z))tintGround(x,z,1.2,.35)
 }
 g.save();g.translate(o.x,o.z);g.rotate(-o.angle)
 for(let k=0;k<len;k+=.5){
  let width=k<3.8?w+1.79:Math.min(7.59,w)
  g.fillStyle='#b8b4a9'
  g.fillRect(-width*.5,k,width,.58)
  g.fillStyle='#c9c4b9'
  g.fillRect(-width*.5+.22,k,width-.44,.58)
 }
 g.restore()
}
export function onDoorstep(x,z,r=.68){
 for(let [o,w,d] of entries){
  const dx=x-o.x,dz=z-o.z
  if(Math.abs(dx)>21||Math.abs(dz)>21)continue
  const u=dx*Math.cos(o.angle)-dz*Math.sin(o.angle),v=dx*Math.sin(o.angle)+dz*Math.cos(o.angle)
  if(v>-r&&v<d+r&&Math.abs(u)<w*.50+r)return true
 }
 return false
}
export const lake=waters[0]
export const inWater=(x,z)=>x<-325&&z>8&&z<172&&waters.some(p=>within(x,z,p))
export function plot(){
 gr=surface(W)
 let g=gr
 g.scale(coarse,coarse);g.translate(1024,768)
 function poly(p,c,w=0){
  g.beginPath()
  for(let [x,z] of p)g.lineTo(x,z)
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function rect(x,z,w,d,c){g.fillStyle=c;g.fillRect(x-w/2,z-d/2,w,d)}
 function circle(x,z,r,c){g.fillStyle=c;g.beginPath();g.arc(x,z,r,0,tau);g.fill()}
 distantLand(g)
 poly(plan.boundary,'#8aac54')
 for(let [n,k,b,p] of plan.areas)if(k==='park'||k==='wood')poly(p,'#759f4a')
 // Aprons and entrances are drawn first so that vehicle lanes remain visible.
 for(let [x,z,w,d] of squares){
  rect(x,z,w,d,'#b6b4aa');rect(x,z,w-.85,d-.85,'#d7d3c9')
  for(let i=-Math.floor((w-1)/10);i<=Math.floor((w-1)/10);i++)rect(x+i*5,z,.46,d,'#bdbbb1')
 }
 for(let {x,z,w,d,angle} of housing){
  g.save();g.translate(x,z);g.rotate(-angle);rect(0,0,w+4,d+6,'#c5c2b5')
  rect(0,d*.5+5,w+5,3.2,'#c4b9aa')
  rect(0,d*.5+3.3,2.8,7,'#c4b9aa')
  g.restore()
 }
 for(let {x,z,w,d,sections,n,side} of courts){
  rect(x,z,w+6,d+6,'#d4cabe')
  for(let k=1;k<n;k++){
   let Z=(sections[k-1][1]+sections[k][1])*.5
   for(let s of [-1,1])rect(x-side*5,Z+s*7,w*.55,6,'#88a958')
  }
 }
 for(let [x,z,w,d] of gardens){rect(x,z,w+.7,d+.7,'#b2ac9e');rect(x,z,w,d,'#799e44')}
 g.lineJoin='round';g.lineCap='round'
 for(let r of roads)if(r.walk)poly(r.p,'#d3c7af',r.w)
 for(let r of roads)if(!r.walk)poly(r.p,'#cfc8b7',r.w+5.2)
 for(let r of roads)if(!r.walk)poly(r.p,'#e6dfce',r.w+.92)
 for(let r of roads)if(!r.walk)poly(r.p,'#777e83',r.w)
 // All paint, markings and crossings are real geometry in avenues.js.
 const paving='#ded8ca',edging='#aaa79d'
 rect(0,-130,146,209,paving)
 rect(-3,-354,34,212,'#708844')
 rect(-3,-353,3.8,205,'#ccbca8')
 for(let s of [-1,1]){
  rect(-3+s*21,-355,8.61,209,'#737a7a')
  rect(-3+s*26,-355,1.33,205,'#d2caba')
  for(let j=0;j<19;j++)rect(-3+s*21,-451+j*10.44,.16,4.42,'#ebe3bf')
 }
 rect(-3,-334,61,5.4,'#c8b9a2')
 rect(-3,-456,53,9.27,'#ddd7c6')
 rect(0,-13,153,81,paving)
 rect(0,43,101,54,paving)
 rect(-5,96,39,59,paving)
 for(let j=-235;j<-26;j+=6.8)rect(0,j,146,1.3,'#bdb9b0')
 for(let j=-23;j<=36;j+=4)rect(0,j,148,.58,'#c0b9a5')
 for(let side of [-1,1]){
  for(let j=0;j<5;j++){
   rect(side*35,-215+27*j,35,24,'#c1beac')
   rect(side*35,-215+27*j,34.4,23.4,'#8db04b')
  }
  rect(side*65,-164,6,143,'#8da842')
  rect(side*56,-164,1.5,143,'#8da842')
  for(let j=0;j<9;j++)rect(side*(58+j*1.6),-62,1,55,'#a4b261')
 }
 rect(0,-153,33,164,'#dfd7c9')
 for(let j=0;j<6;j++)rect(0,-229+27*j,33,1.1,'#bdb9af')
 for(let k=-1;k<=1;k+=2)rect(k*16,-153,.7,164,edging)
 rect(-147,121,115,79,paving)
 rect(-178,111,135,50,paving)
 for(let x=-204;x<-87;x+=8)rect(x,120,.75,73,edging)
 for(let [x,z,w,d] of eastParking){
  rect(x,z,w,d,'#979993')
  for(let j=-w*.5;j<w*.5;j+=2.69)rect(x+j,z,.17,d-.43,'#f5f1da')
 }
 for(let [x,z,w,d] of southGarden){
  rect(x,z,w+.56,d+.56,'#b3a99c');rect(x,z,w,d,'#78c3c5')
 }
 rect(-392,448.54,49,1.4,'#d7d0bd')
 for(let sx of [-404,-394,-384,-374]){
  rect(sx,460,8,9,'#7c9f4d')
  rect(sx,460,6,7,'#cf937a')
 }
 for(let z of [437,445]){
  for(let x=-424;x<=-397;x+=6)rect(x,z,1.1,5,'#b3a590')
 }
 for(let j=-3;j<=3;j++){
  let x=-330+(j/6)*26
  poly([[x-9,358],[x+14,393]],j%2?'#bfc0ae':'#ded4bf',4.4)
 }
 circle(226,-266,11,'#7b9e58')
 circle(226,-266,7.03,'#d0d1c3')
 circle(226,-266,5.9,'#acafa2')
 for(let j=0;j<4;j++){
  g.beginPath();g.arc(226,-266,12.4+j*3.9,PI-.19,PI*1.47)
  g.strokeStyle='#ac9a86';g.lineWidth=.46;g.stroke()
 }
 // Bands in the central glade, the main axes and circular promenade.
 circle(-7,176,55,'#658644')
 circle(-7,176,43,'#d2c8af');circle(-7,176,38,'#7e9c47')
 rect(-7,176,179,8,'#dbd6c9');rect(-7,163,11,166,'#b4aa97')
 for(let s of [-1,1])for(let j=1;j<=6;j++)rect(-7,176+s*(21+j*2.5),11.5,.59,'#e0d6bf')
 circle(-7,176,23,'#ccc8b9');circle(-7,176,21,'#968b76')
 circle(-7,176,17,'#b1a88d');circle(-7,176,16.3,'#8e8266')
 circle(-7,176,10,'#dad1ba')
 // Planting plots and brick paths flanking the stone monument.
 for(let s of [-1,1])for(let j=0;j<6;j++){
  let x=432+16*j
  rect(x,73+34*s,16,45,'#a37767')
  for(let k of [-1,1])rect(x,73+(34+10.4*k)*s,13.8,17.8,'#719042')
  rect(x,73+34*s,13.8,.61,'#beafa1')
 }
 rect(490,73,100,27,'#b58b7c')
 rect(490,73,94,18,'#eee8da')
 rect(487,349,142,152,paving);circle(488,347,72,paving);circle(488,347,64,'#b2957b');circle(488,347,57,paving)
 rect(498,441,157,54,paving)
 for(let i=0;i<7;i++)rect(552,411+i*8,46,.7,'#b0ac9f')
 for(let i=0;i<7;i++)rect(525+i*8,436,.68,65,'#b5b0a2')
 rect(457,74,101,18,paving);circle(460,73,33,paving);circle(460,73,24,'#b36046');circle(460,73,19,'#e6decd')
 rect(583,76,90,70,'#a7a998');rect(555,77,30,72,paving);rect(579,77,65,46,'#8eab54')
 rect(548,74,25,41,'#88a942')
 circle(175,296,43,'#b09579');circle(175,296,38,'#dccfbb')
 for(let [n,b] of plan.buildings){
  const [x,z,w,d]=b
  if(n.endsWith('餐厅')||n==='信远楼'||n==='大学生活动中心')rect(x,z,w+10,d+20,paving)
 }
 for(let [x,z] of [[-639,-366],[-647,263]]){
  track(x,z)
  rect(x,z,115,187,'#819657')
  for(let i=0;i<2;i++){
   const c=i?'#68a66b':'#b95845',r=i?36:45
   rect(x,z,2*r,85,c)
   for(let j of [-1,1])circle(x,z+j*42.5,r,c)
  }
  for(let j=0;j<12;j++)rect(x,z+j*8.6-47.3,65,8.6,j%2?'#6aad70':'#74b978')
  g.strokeStyle='#f7f4df';g.lineWidth=.44
  for(let j=0;j<=8;j++){let r=36+1.12*j;g.beginPath();g.arc(x,z+42.5,r,0,PI);g.arc(x,z-42.5,r,PI,tau);g.closePath();g.stroke()}
  g.strokeRect(x-32,z-51,64,102);g.beginPath();g.arc(x,z,9.15,0,tau);g.stroke();rect(x,z,64,.4,'#fffbed')
  for(let side of [-1,1]){
   g.strokeRect(x-20,z+side*51,40,-side*16);g.strokeRect(x-9,z+side*51,18,-side*5.5)
   for(let s of [-1,1]){cylinder(x+s*3.66,1.22,z+51*side,.09,2.44,0xffffff);rod(x+s*3.66,2.44,z+51*side,x+s*3.66,0,z+53*side,.055,0xffffff)}
   box(x,2.44,z+51*side,7.5,.14,.14,0xffffff)
  }
  for(let i=0;i<6;i++){
   let a=i*PI/3,X=x+sin(a)*55,Z=z+cos(a)*91
   floodlight(X,Z,a+PI)
  }
 }
 fieldMarkings(rect);sports()
 // Entrance courts, marked bays and circular flower beds
 for(const [x,z,n] of [[451,-366,13],[517,-366,13],[428,546,12],[489,546,12],[385,662,18],[115,212,11],[206,212,11],[481,681,11],[192,-225,15],[-527,766,10]]){
  rect(x+n*1.35,z,n*2.7,5.6,'#8d9290')
  for(let j=0;j<=n;j++)rect(x+j*2.7,z,.17,5.6,'#f4f2db')
  rect(x+n*1.35,z-2.7,n*2.7,.2,'#f4f2db')
 }
 for(const [x,z,w,d] of [[478,-252,35,1],[536,-252,16,1],[429,566,59,1],[507,566,29,1],[519,660,33,1],[436,654,22,1]]){
  rect(x,z,w,d,'#b8a894')
 }
 for(const [x,z] of [[519,637],[494,726],[530,726]]){
  circle(x,z,7.3,'#b2a899');circle(x,z,6.7,'#cec4b4');circle(x,z,5.2,'#dcd5c6')
 }
 const [tx,tz]=sunTower
 circle(tx,tz,39,'#84934f');circle(tx,tz,25.4,'#b7b098')
 rect(tx,tz,56,34,'#c8b9a3')
 rect(-323,235,72,71,'#7f9c47');circle(-323,235,10,'#bdb8a7')
 for(let i=0;i<6;i++)poly([[-323,235],[-323+25*cos(i*tau/6+.22),235+25*sin(i*tau/6+.22)]],'#b7b4a3',2.6)
 poly(runningLoop,'#c4bdb0',5.7);poly(runningLoop,'#bd473a',3.81)
 poly([[-360,181],[-360,282],[-386,298],[-405,299]],'#bd473a',3.48)
 poly(greenway,'#bd795b',3.5);poly(westWalk,'#ebe6da',3.1)
 const water=pond()
 for(let lake of waters){
 poly(lake,'#64afa9')
 const shape=new T.Shape(lake.map(([x,z])=>new T.Vector2(x,-z)))
 let l=addMesh(new T.ShapeGeometry(shape).rotateX(-PI/2),water,0,.1,0,false);l.receiveShadow=true;waterBody(l,.1)
 for(let i=1;i<lake.length;i++){
  let [x,z]=lake[i-1],[a,b]=lake[i];rod(x,.14,z,a,.14,b,.38,0xaca291,0,'b')
 }
 }
 mask=g.getImageData(0,0,W,W).data
}
export function finishTerrain(){
 let g=new T.PlaneGeometry(2048,2048)
 const ground=texture(gr);ground.anisotropy=8
 sow(ground)
 const mat=pave(ground)
 let o=addMesh(g,mat,0,0,256,false);o.rotation.x=-PI/2;o.receiveShadow=true
 let b=addMesh(new T.PlaneGeometry(4096,4096),farLandMaterial(),0,-.52,0,false);b.rotation.x=-PI/2
 buildPlate(mat,o,b)
 mask=null
}
