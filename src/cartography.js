import {PI,tau,plan,mobile,surface,cos,sin} from './core.js'
import {pitches,pools} from './sports.js'
import {roads} from './grounds.js'
import {trees} from './trees.js'
import {footprints,courts,housing,squares,gardens,waters,greenway,runningLoop,sunTower,westUnits,southGarden,eastParking} from './district.js'
// Orthographic campus plate. Baked once from the scene to keep dragging and
// the in-game map inexpensive. Roads and labels stay in the same world units.
const res=mobile?1.24:1.91, X=-820,Z=-555,W=1560,D=1810
const lawn='#c6debb', park='#afd1a6',path='#f2eee1',edge='#b2c4b7'
let sheet
export function drawPlate(c){
 c.drawImage(sheet,X,Z,W,D)
}
export function preparePlate(){
 const c=surface(Math.round(W*res),Math.round(D*res));sheet=c.canvas
 c.scale(res,res);c.translate(-X,-Z)
 c.lineCap=c.lineJoin='round'
 function trace(poly,fill,w=0,closed=false){
  c.beginPath();for(let [x,z] of poly)c.lineTo(x,z)
  if(closed)c.closePath()
  if(w){c.lineWidth=w;c.strokeStyle=fill;c.stroke()}else{c.fillStyle=fill;c.fill()}
 }
 function row(x,z,w,d,t){c.fillStyle=t;c.fillRect(x-w/2,z-d/2,w,d)}
 function disk(x,z,r,t){c.fillStyle=t;c.beginPath();c.arc(x,z,r,0,tau);c.fill()}
 function box(x,z,w,d,r,t){c.beginPath();c.roundRect(x-w/2,z-d/2,w,d,r);c.fillStyle=t;c.fill()}
 function strip(x,z,w,d,r,t){c.save();c.translate(x,z);c.rotate(r);row(0,0,w,d,t);c.restore()}
 function shell(x,z,w,d,col='#e3c6a8',angle=0){
  c.save();c.translate(x,z);c.rotate(-angle)
  box(1.8,3.6,w+2,d+.8,1.7,'#82938475')
  box(.1,.1,w+1.8,d+1.8,1.7,col==='#eb9871'?'#b46a4c':'#b2947d')
  box(0,0,w,d,1.25,col)
  row(0,-d*.5+1,w-2,1.32,'#fff9e4b0')
  row(0,d*.5-1.3,w-1.5,1.74,'#946d5154')
  if(w>24&&d>9){
   for(let j=0;j<3;j++)row((j-1)*w*.283,-d*.21,w*.184,1.21,'#826b5b46')
   row(-w*.27,d*.18,w*.26,2.66,'#fffcec65')
  }
  c.restore()
 }
 c.save()
 trace(plan.boundary,'#8aa8a060',19,true);trace(plan.boundary,'#f6f5e9',12,true)
 trace(plan.boundary,lawn,0,true);c.clip()
 for(let [n,k,b,p] of plan.areas){
  if(k==='park'||k==='wood')trace(p,park)
  if(k==='residential')trace(p,'#d5dfc4')
  if(k==='grass')trace(p,'#bbd8ae')
 }
 for(let [x,z,w,d] of squares)row(x,z,w,d,'#e9e4d6')
 for(let {x,z,w,d} of courts)row(x,z,w+6,d+5,'#e7dfca')
 for(let {x,z,w,d,angle} of housing)strip(x,z,w+5,d+7,-angle,'#eae5d6')
 for(let [x,z,w,d] of gardens)row(x,z,w,d,'#90b981')
 row(-4,-340,35,215,'#99c091')
 row(0,-121,131,225,path)
 row(-145,124,117,86,path)
 row(-1,26,70,108,path)
 row(480,350,142,159,'#ded8c7')
 row(478,438,118,48,'#f1ece2')
 disk(175,297,42,'#b9d3a6')
 for(let r of roads)if(r.walk)trace(r.p,'#fff9e9',r.w+.82)
 for(let r of roads)if(!r.walk)trace(r.p,edge,r.w+6)
 for(let r of roads)if(!r.walk)trace(r.p,'#fcfcf5',r.w+3.91)
 for(let r of roads)if(r.n&&!r.walk)trace(r.p,'#eeede2',r.w-.41)
 for(let [x,z,w,d,kind,n,m] of pitches){
  row(x,z,w,d,kind==='basket'?'#77b69c':kind==='tennis'?'#70a69d':'#a9b8a8')
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const X=x+w*((i+.5)/n-.5),Z=z+d*((j+.5)/m-.5)
   const a=w/n*(kind==='tennis'?.66:.86),b=d/m*.84
   if(kind==='ping'){row(X,Z,2.6,3.91,'#5994aa');continue}
   if(kind==='tennis')row(X,Z,a,b,'#6b9ec3')
   c.strokeStyle='#edf4eb';c.lineWidth=.81;c.strokeRect(X-a*.5,Z-b*.5,a,b)
   row(X,Z,a,.82,'#f6f9dc')
   if(kind==='basket'){
    for(let s of [-1,1])row(X,Z+s*b*.39,a*.34,b*.22,'#c17564')
    disk(X,Z,a*.117,'#c17564')
   }else if(kind==='tennis')c.strokeRect(X-a*.37,Z-b*.29,.74*a,b*.58)
  }
 }
 for(let [x,z,w,d] of pools){
  row(x,z,w+5,d+5,'#f3edda');row(x,z,w,d,'#75bccc')
  for(let j=1;j<10;j++)row(x+w*(j/10-.5),z,.64,d,'#e3f3eb')
 }
 for(let [x,z,h,t] of trees){
  disk(x,z,h*.298,'#5c966d73')
  if(h>=10)disk(x-1,z-1,h*.18,t>0xb87333?'#d5c17ca0':'#93bb829b')
 }
 for(let s of [-1,1])for(let i=0;i<5;i++)box(s*35,-215+i*27,33,22,2.21,'#90bc79')
 for(let [x,z] of [[-639,-366],[-647,263]]){
  box(x,z,94,181,47,'#f7e9cc')
  box(x,z,89,175,44.5,'#cc7e64')
  box(x,z,82,168,41,'#e1967d')
  box(x,z,78,164,39,'#cb7b5f')
  box(x,z,69,154,34.5,'#73ad78')
  for(let i=-2;i<=2;i++)row(x,z+21*i,64,10,'#7cb988')
  c.lineWidth=1.1;c.strokeStyle='#e5f4d5';c.strokeRect(x-31,z-50,62,100)
  row(x,z,62,1.3,'#e5f4d5')
  c.beginPath();c.arc(x,z,9.1,0,tau);c.stroke()
  for(let s of [-1,1])c.strokeRect(x-16,z+34*s,32,16*s)
  shell(x-54,z,13,56,'#d0d9cf')
 }
 for(let [x,z,r] of [[-7,176,43],[460,73,32],[488,347,71]]){
  disk(x,z,r,'#f8efe1')
  disk(x,z,r-5,x<0?'#93bc83':'#d9af90')
  disk(x,z,r-13,x<0?'#99be85':path)
  disk(x,z,r*.38,path)
 }
 row(-7,176,174,8,path);row(-7,170,9,139,path)
 disk(-7,176,23,'#ddd3b5');disk(-7,176,15,'#c3b596');disk(-7,176,10,'#f7f2dc')
 for(let s of [-1,1])for(let j=0;j<6;j++){
  let x=432+16*j
  if(x>480||x<437)row(x,73+33*s,13,38,'#91b980')
 }
 trace(runningLoop,'#d27863',4)
 for(const lake of waters){trace(lake,'#d9eddd',6,true);trace(lake,'#73baca');trace(lake,'#4898ad',1.35,true)}
 trace(greenway,'#dc967d',3.31)
 c.restore()
 // Conventional academic buildings
 for(let [i,[name,[x,z,w,d],p]] of plan.buildings.entries()){
  if([1,3,7,8,9,10,11,12,14,18,34,35,103].includes(i)){
   if(i===18)row(x,z,w-15,d-15,'#e6dfcd')
   else if([8,12].includes(i)){
    shell(x,z,w,d,'#dbbfa5');row(x,z,w-18,d-23,'#dedec6')
   }else shell(x,z,w-1,d-1)
  }
 }
 for(let p of [[-308,38,126,39],[-419,47,95,20],[-204,49,80,18],[-77,52,74,20],[202,52,324,20],[340,0,123,28],[459,0,68,28],
   [377,151,52,25],[463,148,77,26],[293,237,16,21],[307,219,44,15],[307,255,44,15],[413,22,20,47],[413,124,20,47],[358,-204,121,19],[368,-119,82,20],[414,-160,18,77],
   [314,-140,29,61],[177,-142,146,21],[177,-193,144,36],[112,-163,14,29],[240,-163,14,29],
   [-214,124,132,38],[-270,125,20,74],[-116,104,37,34],[-131,153,43,11],[478,437,92,44]]){
  shell(...p)
 }
 for(let p of [[177,27,9,31],[305,25,9,32],[-444,23,9,30],[-183,22,9,32],[-221,76,9,39],[353,-162,12,69]]){
  shell(...p,'#d3d4c8')
 }
 for(let {sections,side,x,z,n,w,d} of courts){
  for(let i=1;i<n;i++)row(x-5*side,(sections[i-1][1]+sections[i][1])*.5,w*.56,18,'#a6c593')
  for(let part of sections)shell(...part,'#d9af98')
 }
 for(let {x,z,w,d,angle} of housing)shell(x,z,w,d,'#d6baad',angle)
 for(let [x,z,w,d] of westUnits)shell(x,z,w,d,'#cdbfa7')
 for(let [x,z,w,d] of southGarden)row(x,z,w,d,'#85c9c9')
 for(let [x,z,w,d] of eastParking)row(x,z,w,d,'#c3c3b7')
 for(let [id,parts] of Object.entries(footprints)){
  for(let p of parts)shell(...p,+id===12?'#d9b28a':+id===32?'#ddad78':'#eb9871')
 }
 for(let i=0;i<3;i++)shell(-234+36*i,124,19,74)
 disk(-135,124,19,'#fff7e9');disk(-135,124,15,'#cb9e78')
 disk(-135,124,9,'#f1d6b9')
 for(let s of [-1,1])shell(43*s,0,54,33,'#dfc6ad')
 c.beginPath();c.moveTo(0,-27);c.arc(0,-27,54,-2.67,-.47);c.closePath();c.fillStyle='#ebdfd1';c.fill()
 for(let i=0;i<6;i++){c.beginPath();c.arc(0,-27,24+i*5.8,-2.67,-.47);c.strokeStyle='#ad9f90';c.lineWidth=1.45;c.stroke()}
 for(let i=0;i<8;i++)disk(488,347,[56,53,41,38,29,24,17,11][i],['#b49365','#e6b66c','#c29868','#f0c785','#ae9474','#e0ad63','#e9d9b8','#ad9981'][i])
 for(let i=0;i<24;i++){
  const a=i*tau/24
  trace([[488+35*cos(a),347+35*sin(a)],[488+53*cos(a+.16),347+53*sin(a+.16)]],'#fff3c661',1.03)
 }
 row(-323,235,67,67,'#a0c08b');disk(-323,235,10,'#e0d5c2')
 for(let j=0;j<6;j++)disk(-323+25*cos(j*tau/6+.22),235+25*sin(j*tau/6+.22),3.2,'#7c98a2')
 const [sx,sz]=sunTower
 disk(sx,sz,26,'#e3d6c0')
 shell(sx-27,sz+3,19,26,'#a4b4b9');shell(sx+12,sz-25,25,17,'#a4b4b9',-.31)
 disk(sx,sz,17,'#b16040');disk(sx,sz,14,'#eca47b');disk(sx,sz,10,'#f6ddba')
 for(let j=0;j<3;j++)disk(sx+15*cos(j*tau/3-.44),sz+15*sin(j*tau/3-.44),3.2,'#8f6655')
 strip(174.5,232,34,27,0,'#d8b089')
 shell(174.5,227,31.5,24);disk(174.5,230,12.4,'#dcab70');shell(174.5,195.7,14.2,3.35,'#e1845b')
 disk(175,297,22,'#c7a07c');disk(175,297,17,'#e7c7a3')
 for(let j=-3;j<=3;j++)row(174+j*8,232,2.2,26,'#ebc8a6')
 disk(519,642,5,'#888d83')
 shell(-16,27,12,13,'#688695');shell(460,73,5.8,15,'#c79b7a')
 for(let a of [0,PI])for(let j=-3;j<=3;j++)disk(460+cos(a+j*.413)*27,73+sin(a+j*.413)*27,1.79,'#98765d')
 for(let p of [[552,75,3,34],[-691,-468,23,5],[-4,-464,29,5],[-707,-84,5,23]])shell(...p,'#ba8063')
}
export const laneTexts=[
 ['梧 桐 大 道',-542,-185,-PI/2],['梧 桐 大 道',-547,401,-PI/2],['银 杏 大 道',535,-124,-PI/2],
 ['外 环 北 路',290,-241,0],['内 环 北 路',-308,-32,0],['内 环 北 路',218,-31,0],
 ['内 环 南 路',-222,175,0],['海 棠 路',-355,-335,0],['外 环 南 路',134,511,-.05],
 ['海 棠 二 路',-95,-148,-PI/2]
]
