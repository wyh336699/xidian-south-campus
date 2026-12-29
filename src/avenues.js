import {parkedCar} from './motors.js'
import {cover,gully} from './ironwork.js'
import {T,PI,tau,cos,sin,box,rod,ball,cylinder,label,block,rand,pick,instance,register,scene,vec,isSolid,within,mobile,surface,texture,outsideCampus} from './core.js'
import {roads,tintGround,lawn,isLane,inWater} from './grounds.js'
import {frame,rail,iron,zinc,navy,bronze,porcelain,chalk} from './architecture.js'
import {gardens,westWalk,greenway,courts,housing} from './district.js'
import {tree} from './trees.js'
const timber=0x975538,ironGray=0x485052,ruby=0xa64032
function curbLines(){
 // Only place a curb where one sample is on the lane and the next is on
 // its outside. Junctions, lowered crossings and entrances remain level.
 for(const {walk,p,w,n,local} of roads){
  if(walk||(!n&&!local&&w<6))continue
  for(let i=1;i<p.length;i++){
   const [x,z]=p[i-1],[a,b]=p[i],len=Math.hypot(a-x,b-z)
   if(len<2)continue
   const yaw=Math.atan2(z-b,a-x),o=frame((x+a)/2,(z+b)/2,yaw)
   const N=Math.max(1,Math.ceil(len/3.32)),l=len/N
   for(let s of [-1,1]){
    const edge=w*.5*s
    let active=-1
    for(let j=0;j<=N;j++){
     const u=(j+.5-N/2)*l,[X,Z]=o.pos(u,edge)
     const curb=j<N&&isLane(...o.pos(u,edge-s*.73))&&!isLane(...o.pos(u,edge+s*.84))&&!isSolid(X,Z,.22)&&!inWater(X,Z)
     if(curb){
      o.b(u,.071,edge+s*.117,l-.025,.142,.284,0xb1aca1,'m',3)
      if(n||local){
       o.b(u,.007,edge-.245*s,l+.009,.012,.135,0xd9d8ca,'stripe',3)
        if(j%9===(s>0?3:7))gully(o,u,edge,s)
        if(s>0&&j%17===2&&w>6.41)cover(o,u-.21,-w*.228)
       if(j%3===1)o.b(u,.145,edge+s*.117,.031,.016,.293,0x79796f,'m',2)
      }
     }
     if(n&&s===1&&j<N&&j%3===1&&isLane(...o.pos(u,0)))o.b(u,.009,0,l*.919,.011,.153,0xe2b542,'stripe',3)
    }
   }
  }
 }
 for(let [x,z,a,w] of [
  [-521,-32,0,10],[-349,-32,0,10],[-116,-32,0,10],[103,-31,0,10],[289,-30,0,10],
  [424,-30,0,10],[515,-30,0,10],[535,-112,PI/2,10],[534,141,PI/2,10],
  [-95,-264,PI/2,10],[-543,43,PI/2,10],[-543,-115,PI/2,10],[-545,327,PI/2,10],
  [282,-241,0,10],[432,-240,0,10],[500,-240,0,10],[-295,-335,0,10],[-480,-335,0,10],
  [176,175,0,10],[507,181,0,10],[-173,175,0,10],[520,668,0,7],[550,506,PI/2,7],
  [468,619,PI/2,7],[414,581,0,7],[87,302,PI/2,6.7]
 ]){
  const o=frame(x,z,a)
  for(let j=-Math.floor(w/2)+1;j<=Math.floor(w/2)-1;j++){
   if(!isLane(...o.pos(0,j)))continue
   o.b(0,.018,j,3.82,.012,.49,0xedeadd,'stripe',3)
  }
 }
}
function coveredRack(x,z,a,amount,cycling){
 const o=frame(x,z,a),{b}=o,W=amount*.82
 o.footprint(0,-.08,W,2.12)
 b(0,.086,0,W+.78,.164,3.42,0xa19f95)
 b(0,2.58,0,W+.5,.104,3.51,0x829f9c,'screen',3)
 b(0,2.49,1.72,W+.56,.218,.127,ironGray,'m',3)
 b(0,2.49,-1.72,W+.56,.218,.127,ironGray,'m',3)
 b(0,1.13,-1,W,.156,.142,ironGray,'m',1)
 for(let j=0;j<=amount;j++){
  const u=(j-amount/2)*.82
  b(u,2.56,0,.083,.18,3.53,0xdae0da,'m',1)
  if(j%4===0||j===amount){
   b(u,1.3,-1.07,.115,2.6,.112,ironGray,'m',3)
   o.beam(u,1.8,-1.07,u,2.53,1.27,.051,ironGray,1)
   b(u,1.34,-.91,.42,.58,.178,0xe5e6e2,'m',2)
   b(u,1.41,-.795,.26,.27,.054,0x2c6553,'m',2)
  }
 }
 b(0,2.24,1.7,5.8,.62,.13,0x206862,'m',3)
 o.sign('电动自行车充电区',0,2.24,1.781,5.56,.58,{ink:'#f6faeb'})
 for(let j=0;j<amount;j++){
  if(rand()<.25)continue
  const [X,Z]=o.pos((j+.5-amount/2)*.82,rand(-.22,.52))
  cycling(X,Z,a+PI/2+rand(-.13,.13))
 }
}
function stop(x,z,a,name){
 const o=frame(x,z,a),{b}=o
 b(0,2.84,0,9.43,.19,2.57,0xbac7c4)
 b(0,2.78,1.27,9.64,.37,.18,0x324e4e)
 b(0,2.55,-.48,9.11,.16,1.44,zinc)
 for(let i=-2;i<=2;i++)b(i*2.17,1.39,-.81,.138,2.78,.138,ironGray)
 for(let i=-2;i<2;i++)b((i+.5)*2.17,1.4,-.81,2.01,2.14,.072,0x648082,'screen')
 b(0,2.93,1.39,5.51,.69,.16,0x305657)
 o.sign(name,0,2.94,1.488,5.13,.637)
 for(let j=-1;j<=1;j++){
  b(1.47+j*1.86,.54,-.24,1.78,.144,.58,timber,'m',3)
  for(let s of [-1,1])b(1.47+j*1.86+s*.66,.28,-.24,.1,.56,.43,zinc,'m',1)
 }
 b(-3.03,1.61,-.61,1.74,1.72,.17,0xf1eddc)
 o.sign('校园巴士',-3.03,2.25,-.49,1.49,.32,{ink:'#35555b'})
 for(let j=-2;j<=2;j++){
  b(-3.03,1.55+j*.184,-.496,1.25,.038,.039,j%2?0x937954:0x718b85,'m',2)
  b(-3.67,1.55+j*.184,-.481,.1,.096,.05,0x527065,'m',2)
 }
 o.footprint(0,-.52,9.03,.93)
}
function car(x,z,a,color){
 parkedCar(x,z,a,color)
 frame(x,z,a).footprint(0,0,4.46,1.92,false)
 tintGround(x,z,3.66,.87)
}
function lot(x,z,n,a=PI/2){
 for(let j=0;j<n;j++){
  if(rand()<.33)continue
  const X=x+(j+.5)*2.7,Z=z+rand(-.19,.19)
  if(!isSolid(X,Z,1.79))car(X,Z,a+rand(-.039,.039)+(rand()<.33?PI:0),pick([0xced0c5,0xf2f3ee,0xe9e7de,0x485766,0x253740,0x49545a,0xa63a2e]))
 }
}
function bins(x,z,a){
 const o=frame(x,z,a),{b}=o
 for(let i of [-1,1]){
  b(i*.32,.482,0,.57,.94,.51,0x6d7977,'m',3)
  b(i*.32,.836,0,.48,.18,.55,0x242f33,'m',1)
  b(i*.32,.52,.266,.426,.315,.041,i===1?0x367591:0x537058,'m',1)
  b(i*.32,.98,0,.63,.111,.592,iron,'m',1)
 }
 b(0,.22,0,1.28,.24,.552,iron,'m',1)
 o.footprint(0,0,1.3,.62,false)
}
function dormLife(bike,bench,lamp){
 for(const {x,z,w,d,sections,n,id} of courts){
  const Z=sections[n-1][1]+8.2
  for(let s of [-1,1]){
   const X=x+s*(w*.5-9)
   if(!isSolid(X,Z+4.01,1.65)){
    if(s>0&&id%2===1)bench(X,Z+4.24,0)
    else for(let j=0;j<5;j++){
     const u=X+(j-2)*.85
     if(isSolid(u,Z+4.11,.63))continue
     bike(u,Z+4.11,1.27+.19*sin(id+j))
    }
   }
   if(!isLane(x+s*8,Z+3.16))lamp(x+s*8,Z+3.16)
   if(s<0&&id%3)bins(x+s*10.37,Z+2.39,0)
  }
  for(let i=1;i<n;i++){
   const v=(sections[i-1][1]+sections[i][1])*.5
   for(let s of [-1,1]){
    if(!isSolid(x-2,v+s*4.45,1.6))bench(x-2,v+s*4.45,s>0?PI:0)
    for(let j=-1;j<=1;j++)tree(x+j*10,v+s*6.88,7.42+.64*sin(id+j),j>0?0xb99439:0x698447,0,false)
   }
  }
 }
 for(const {x,z,w,d,angle,id} of housing){
  const o=frame(x,z,angle)
  for(let s of [-1,1]){
   const [u,v]=o.pos(w*.39*s,d*.5+3.56)
   if(isSolid(u,v,1.5)||!within(u,v)||isLane(u,v))continue
   if(s>0)lamp(u,v)
   else if(id%3===0)bins(u,v,angle)
   else if(id%2===0)bench(u,v,angle)
  }
 }
}
function cityEdges(){
 function road(x,z,L,a){
  const o=frame(x,z,a)
  o.b(0,.021,0,L,.029,27,0x636a6a)
  for(let i of [-1,1]){
   o.b(0,.04,i*.15,L,.011,.12,0xc5b279)
   o.b(0,.04,i*13,L,.011,.16,porcelain)
   for(let j=0;j<L;j+=11)o.b(j-L*.5,.049,i*6.25,5,.015,.17,porcelain,'m',4)
  }
 }
 road(-44,-513,1448,0);road(-751,167,1324,PI/2);road(652,184,1403,PI/2)
 // A low urban fringe behind the gates, kept outside the walkable boundary.
 for(let [x,z,a] of [[-35,-583,0],[-815,111,PI/2],[725,157,-PI/2]]){
  const o=frame(x,z,a)
  for(let j=-9;j<=9;j++){
   let p=o.sub(j*71,-rand(0,65)),H=rand(11,37),w=rand(42,66)
   p.b(0,H/2,0,w,H,33,pick([0xbcb8ae,0xaeb4b1,0xccbea9,0xa4b1b3]),'m',4)
   p.b(0,H,0,w+.54,.42,33.54,0xaba9a3,'m',4)
   for(let i=2;i<H-1;i+=3.67)p.b(0,i,16.559,w-2.24,1.97,.24,0x384b50,'g',4)
   for(let i=-w*.44;i<w*.49;i+=5.79)p.b(i,H*.5,16.75,.72,H,.47,0xb6b7ad,'m',4)
  }
  for(let j=-62;j<=62;j++){
   const u=j*10.4+rand(-1.32,1.32),v=rand(34,49),h=rand(7,15)
   const [X,Z]=o.pos(u,v)
   cylinder(X,h*.31,Z,.19,h*.65,0x716350,10,'m',4)
   instance('le',X,h*.66,Z,h*.71,h*.86,h*.68,pick([0x78924c,0x839345,0x467044,0x527848,0x73864c]),rand(0,PI),'le',4)
  }
 }
}
export function streetscape({lamp,bike,guide,bench}){
 curbLines();outsideCampus(cityEdges)
 for(let args of [[477,-401,PI/2,17],[-216,-243,0,16],[-423,-183,0,18],[-351,-346,0,16],[-337,425,0,24],
  [122,383,PI,22],[372,620,PI/2,23],[353,-26,PI,21],[463,-348,PI,16],[534,-349,PI,19],
  [-502,762,PI/2,17],[-264,565,0,17],[225,657,.463,21],[-28,-410,PI/2,16],[24,-402,PI/2,15]]){
   coveredRack(...args,bike)
 }
 for(let args of [[-136,-25,PI,'巨构教学楼'],[164,-40,0,'教学楼 F 区'],[393,87,PI,'行政楼'],[98,168,0,'图书馆东'],[544,446,-PI/2,'博物馆']])stop(...args)
 for(let args of [[451,-366,13],[517,-366,13],[428,546,12],[489,546,12],[385,662,18],[115,196,11],[206,196,11],[167,415.8,21],[168,435,20],[167,454,14],[235,416,8],[481,681,11],[192,-225,15],[-526,791,9]])lot(...args)
 for(let a of [[-542,-342,0,'←  北操场','西北门  ↖'],[-530,-200,0,'↑  海棠公寓','研究生公寓二期  →'],
  [461,-246,0,'↑  23 号公寓','校医院  ↗'],[533,-378,0,'↑  校医院','23 号公寓  ↓'],
  [85,184,PI,'↑  网安大楼','图书馆  →'],[538,468,PI,'↑  终南游泳馆','博物馆  ↓'],
  [493,564,PI,'←  未来信息大楼','半导体国工楼  ↗'],[555,673,0,'↑  未来信息大楼','测试分析中心  ↓'],
  [-100,-260,0,'↑  新综合楼','←  研究生公寓一期'],[-542,694,PI,'←  教师公寓','丁香公寓  ↓'],
  [284,-36,0,'↑  信远楼','←  工程训练中心'],[519,196,PI,'↑  体育馆','终南游泳馆  ↗'],[-655,-456,0,'↗  6 号线','西北门  ↖']
 ])guide(...a)
 for(let a of [[-34,-299,.5*PI],[28,-376,-.5*PI],[-485,-200,0],[395,542,0],[537,534,0],[490,-250,0],
  [516,-377,0],[151,182,0],[151,334,0],[208,324,PI],[436,588,0],[508,651,PI],[553,691,0],
  [537,737,0],[401,655,PI],[-72,78,0],[62,-102,0],[-540,383,0],[-342,447,0],[281,-216,0],[-134,-38,PI],
  [-207,-240,0],[-491,-134,0],[-598,81,0],[-67,-90,0],[485,97,0]])bins(...a)
 for(let a of [[-68,-65,PI/2],[69,-101,-PI/2],[15,169,PI],[-27,172,0],[-36,-306,PI/2],[24,-368,-PI/2],
  [488,572,0],[534,533,-PI/2],[499,649,0],[539,649,0],[534,720,0],[394,587,0],[164,201,0],[195,201,0],[490,-249,0],
  [-335,134,PI/2],[-498,-135,0],[-250,-241,0],[-535,753,PI/2],[473,-359,0],[342,-96,0]])bench(...a)
 for(let [x,z] of [[487,-250],[519,-250],[457,-319],[556,-319],[473,-379],[548,-376],[-208,-244],[-260,-244],[-440,-140],[-490,-131],[-547,744],[-545,805],
  [540,486],[538,528],[444,542],[487,542],[521,542],[418,560],[467,566],[480,580],[551,579],[382,597],[373,636],[427,654],[463,655],[495,655],[546,655],
  [495,676],[545,676],[558,704],[559,736],[478,771],[543,772],[557,451],[515,392],[331,-86],[388,-89],[280,-196],[130,194],[212,194],[150,213],[199,213],
  [-604,68],[-600,89],[-566,67],[-518,141],[-488,136],[-438,134],[-411,121],[-374,128],[-690,-456],[-35,-299],[25,-302],[-28,-373],[26,-373]])lamp(x,z)
 dormLife(bike,bench,lamp)
}
