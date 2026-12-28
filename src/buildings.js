import {T,plan,PI,tau,clamp,cos,sin,vec,color,rand,pick,box,cylinder,block,ball,rod,instance,diskBlock,register,sector,label,scene,addMesh,surface,texture,paint} from './core.js'
import {groundShade,tintGround} from './grounds.js'
import {library,museum} from './landmarks.js'
const cream=0xe7ded1,rust=0xb97f64,peach=0xd9ad80,earth=0x996451,pewter=0x737a7d,coal=0x343c43,pearl=0xf4f1e8,slate=0x515f65
function glazedBox(x,y,z,w,h,d,c=0x234452){
 box(x,y,z,w,h,d,c,0,'g')
}
function structure(x,z,w,d,h,c){
 block(x,z,w,d);groundShade(x,z,w,d)
 box(x,h/2,z,w,h,d,c)
 box(x,.25,z,w+.42,.5,d+.42,0x968a7d)
 box(x,h,z,w+.48,.38,d+.48,cream)
 box(x,h+.21,z,w-.6,.15,d-.6,0xa3998a)
}
function door(x,z,s=1,w=6,h=3.5){
 glazedBox(x,h/2,z+s*.09,w,h,.14)
 box(x,h,z+s*.89,w+1,.23,2.54,0xa8b1af)
 let k=Math.ceil(w/1.25)
 for(let j=0;j<=k;j++)box(x-w/2+j*w/k,h*.5,z+s*.22,.076,h,.15,0x828d8b,0,'m',1)
 for(let y of [.25,h-.72])box(x,y,z+s*.2,w,.09,.17,0x979d98,0,'m',1)
}
function academic(x,z,w,d,f,tag,c=peach,style='classic'){
 const fh=style==='classic'?4.12:3.93,h=fh*f,gl=style==='glass',panel=style==='panel',n=Math.floor(w/7.5)
 structure(x,z,w,d,h,c)
 for(let s of [-1,1]){
  let p=z+s*d/2
  for(let i=0;i<n;i++){
   let X=x-w/2+w*(i+.5)/n,span=w/n
   if(gl||i%7===1&&n>4){
    glazedBox(X,h*.51,p+s*.13,span-.18,h*.986,.33,0x345364)
    for(let j=0;j<=f;j++)box(X,fh*j,p+s*.43,span,.23,.57,0x9d9c91)
    for(let j=-2;j<=2;j++)box(X+span*j/4,h/2,p+s*.37,.13,h,.25,slate,0,'m',3)
   }else{
    for(let j=0;j<f;j++){
     let y=j*fh+fh*.525,k=panel?fh*.66:fh*.58
     const ww=panel?span*.91:span*.724
     if(!panel)box(X,y,p+s*.064,ww+.38,k+.47,.18,0x825f47,0,'m',3)
     glazedBox(X,y,p+s*.155,ww,k,.20,pick([0x264554,0x243a47,0x365160,0x1d3747]))
     box(X,y-k*.5-.12,p+s*.24,ww+.39,.23,.61,panel?cream:0xcc9c71,0,'m',3)
     for(let l=-1;l<=1;l++)box(X+l*ww/4,y,p+s*.289,.087,k,.14,slate,0,'m',1)
     box(X,y+k*.23,p+s*.305,ww,.065,.12,0x929993,0,'m',1)
     if(!panel&&j>0)for(let v=0;v<3;v++)box(X,y-k*.5+.12+v*.14,p+s*.45,ww+.13,.063,.11,0x91674d,0,'m',1)
    }
    box(X+span*.5-.16,h/2,p+s*.24,.39,h,.58,panel?0xc6c2b8:c,0,'m',3)
   }
  }
  for(let j=2;j<n;j+=7){
   let X=x-w/2+w*(j+.5)/n
   glazedBox(X,h/2,p+s*1.34,6.43,h,2.9)
   block(X,p+s*1.34,6.4,2.9)
   for(let y=.38;y<=h+1;y+=.9)box(X,y,p+s*1.49,6.88,.23,3.31,0xabb0ad,0,'m',3)
  }
  door(x,p+s*.32,s,6.2)
  if(tag&&tag.length>1){label({text:tag,x,y:4.45,z:p+s*.85,w:11.35,h:1.64,ry:s===1?0:PI,bg:'#744d39',ink:'#fff5d3',font:'bold 139px KaiTi,serif'})}
  if(tag&&tag.length===1){
   label({text:tag,x:x+w*.5-1.75,y:h-2,z:p+s*.78,w:2.7,h:2.45,ry:s===1?0:PI,ink:'#fffce7',stroke:'#866547',font:'bold 150px Arial'})
  }
  glazedBox(x+s*(w/2+.12),h*.51,z,.37,h*.948,d*.33)
  for(let j=0;j<=f;j++)box(x+s*(w/2+.27),j*fh,z,.4,.17,d*.34,pewter)
  for(let j=-2;j<=2;j++)box(x+s*(w/2+.34),h*.5,z+j*d*.081,.3,h,.13,slate)
 }
 for(let i=0;i<Math.floor(w/35);i++)box(x-w*.35+i*35,h+1.15,z,7.85,2.2,4.4,0xb2b2aa)
}
function overpass(x,z,w,d,y){
 glazedBox(x,y,z,w,3.6,d)
 for(let i of [-1,1]){
  box(x,y+i*1.89,z,w+.66,.28,d+.6,0xe1d9cb)
  if(w>d)for(let j=-w/2;j<w/2;j+=1.65)box(x+j,y,z+i*d*.51,.13,3.65,.16,pewter)
  else for(let j=-d/2;j<d/2;j+=1.65)box(x+i*w*.51,y,z+j,.16,3.65,.13,pewter)
 }
}
function dorm(x,z,w,d,f=6,c=rust,detail=true){
 structure(x,z,w,d,f*3.22,c)
 const count=Math.floor(w/4.4),span=w/count,h=f*3.22
 for(let s of [-1,1]){
  let p=z+s*(d/2+.09)
  for(let j=0;j<f;j++){
   const y=j*3.22+1.7
   box(x,y-1.52,p,w+.3,.18,.32,cream)
   if(!detail){
    glazedBox(x,y,p,w-.88,1.65,.28,0x334954)
   }else for(let i=0;i<count;i++){
    let X=x-w/2+(i+.5)*span
    glazedBox(X,y,p,span*.67,1.96,.23,pick([0x364553,0x344457,0x273c48,0x233544]))
    if(i%2===1){
     box(X,y-.7,p+s*.52,span*.8,.8,1.35,0xe1d6c8,0,'m',3)
     box(X,y-.19,p+s*1.17,span*.81,.11,.1,pewter,0,'m',1)
    }
    box(X,y,p+s*.17,.08,1.92,.16,0xbac6c9,0,'m',1)
    if(i%2===0)box(X+span*.38,y-.38,p+s*.32,.73,.53,.58,0xe0d8ca,0,'m',1)
   }
  }
  for(let j=0;j<=count;j++)if(!detail||j%4===0)box(x-w*.5+j*span,h/2,p+s*.31,detail?.54:1.2,h,.58,c)
  if(detail){
   door(x,p+s*.4,s,3.8,2.8)
   box(x+s*(w/2+.05),h/2,z,.23,h,4,0x716962)
   for(let j=0;j<f;j++)glazedBox(x+s*(w/2+.18),1.8+j*3.22,z,.1,1.73,2.65)
  }
 }
 box(x,h+.75,z,w*.19,1.3,d*.5,0xc3b4a8)
}
function gym(){
 let x=488,z=347
 diskBlock(x,z,41);tintGround(x,z,84,.85)
 cylinder(x,3.3,z,40,6.6,0x314450,64,'g')
 cylinder(x,4.04,z,44,.79,0xf3ebd9,64)
 for(let i=0;i<64;i++){
  let a=i*tau/64
  cylinder(x+42*cos(a),2,z+42*sin(a),.41,4.15,0xd0cdc4)
 }
 for(let i=0;i<24;i++)box(x,(i+1)*.0875,269+(i+.5)*.66,36,.175*(i+1),.668,i%2?cream:0xd0c8bc)
 box(x,2.1,296,36,4.2,22,0xc2b7a9)
 for(let s of [-1,1])rod(x+s*17.8,1,269,x+s*17.8,5.2,284.84,.13,0xbdbab4)
 const vs=[],uv=[],idx=[],colors=[]
 const rows=15,cols=104
 function pt(i,j){
  const r=40.4+Math.sin(i/rows*1.27)*14.6,a=(j+i*.59)/cols*tau
  return [cos(a)*r,6.4+i*1.41,sin(a)*r]
 }
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  let m=vs.length/3
  vs.push(...pt(i,j),...pt(i,j+1),...pt(i+1,j),...pt(i+1,j+1))
  idx.push(m,m+2,m+1,m+1,m+2,m+3);uv.push(0,0,1,0,0,1,1,1)
  let c=color(0xc7a372).multiplyScalar(rand(.88,1.1))
  for(let k=0;k<4;k++)colors.push(c.r,c.g,c.b)
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 let a=surface(256,128);a.fillStyle='#fff';a.fillRect(0,0,256,128);a.strokeStyle='#9c988b';a.lineWidth=3;a.strokeRect(0,0,256,128)
 let m=paint(new T.MeshPhongMaterial({map:texture(a),vertexColors:true,specular:0x9f8354,shininess:14,side:T.DoubleSide}),'','outgoingLight+=sunCol*pow(1.-abs(dot(normal,normalize(vViewPosition))),4.)*.13;')
 addMesh(g,m,x,0,z)
 cylinder(x,27.62,z,54.39,.44,0xe2cfb0,64)
 for(let j=0;j<5;j++)cylinder(x,27.98+j*.23,z,[35,33,19,17,7][j],.29,j%2?0xdacfbb:0x849093,64)
 const words='远望谷体育馆'
 for(let k=0;k<6;k++){
  let a=(k-2.5)*.069
  label({text:words[k],x:x-sin(a)*54,y:23.27,z:z-cos(a)*54,w:3.61,h:4.16,ry:PI+a,ink:'#fff4cf',stroke:'#755e42',font:'bold 163px "Microsoft YaHei"'})
 }
 label({text:'I N V E N G O   G Y M N A S I U M',x,y:20.95,z:z-53,w:20,h:1.21,ry:PI,ink:'#fff2d0'})
 museum()
}
function gate(){
 const a=460,b=73
 for(let i=0;i<10;i++){
  let ang=(i+.5)*tau/10,X=a+27*cos(ang),Z=b+27*sin(ang)
  box(X,3.6,Z,1.77,7.2,1.77,0xb38676,-ang)
  box(X,.28,Z,2.25,.56,2.25,0xbeaea0,-ang)
  for(let j=0;j<4;j++)box(X,1.04+j*1.67,Z,1.82,.076,1.82,0x99694d,-ang)
  diskBlock(X,Z,1.07)
 }
 box(a,.42,b,7.4,.84,21,0xbeb7ad);box(a,2.18,b,4.4,3.18,18.7,0xc3987c);block(a,b,7.46,21)
 for(let s of [-1,1])label({text:'全心全意为人民服务',x:a+s*2.22,y:2.25,z:b,w:17.4,h:2.25,ry:s*PI/2,ink:'#a31b1e',font:'bold 154px KaiTi,serif'})
 box(552,1.12,75,2.34,2.24,31,0x773f38);box(552,.21,75,3.24,.42,33,0x8c8375);block(552,75,3.3,33)
 for(let s of [-1,1])label({text:'西安电子科技大学',extra:'X I D I A N   U N I V E R S I T Y',x:552+s*1.183,y:1.35,z:75,w:26,h:1.82,ry:s*PI/2,ink:'#fff2d7',font:'bold 128px KaiTi,serif'})
 for(let Z of [48,103]){
  box(549,1.75,Z,5,3.5,4,0x38515d,0,'g');box(549,3.58,Z,7.7,.36,6.5,0xd6dbd6)
  block(549,Z,5,4)
 }
 for(let i of [-1,1]){
  let p=i<0?23:124
  glazedBox(413,15.3,p,20,30,47,0x325163);block(413,p,20,47)
  for(let j=-4;j<=4;j++)box(423.2,15.25,p+j*5,1.5,30.2,.55,0xbcb097)
  for(let k=0;k<=8;k++)box(423.32,k*3.79,p,1.21,.45,47.8,pewter)
  for(let j=-2;j<=2;j++)box(414+j*4,15.25,p-i*23.62,.25,30.22,.42,pewter)
 }
 for(let i=-2;i<=2;i++){box(-4+i*5,2.4,-464,.86,4.8,.86,0x8c8581);block(-4+i*5,-464,.96,.96)}
 box(-4,4.84,-464,28,.72,4.26,0x915241)
 for(let s of [-1,1])label({text:'西安电子科技大学',x:-4,y:4.84,z:-464+s*2.14,w:15.8,h:.81,ry:s===1?0:PI,ink:'#fff7d9',font:'bold 157px KaiTi,serif'})
}
function teaching(){
 for(let [i,tag] of [[1,'A'],[10,'C'],[14,'F']]){
  let [x,z,w,d]=plan.buildings[i][1]
  academic(x,z,w-1.4,d-1.8,5,tag)
 }
 academic(-307.5,38,126,39,4,'B',0xd1cfc5,'panel')
 academic(-418.6,47.45,95.5,19.7,4,'',0xd4d2c9,'panel')
 academic(-204.18,49,79.49,18.4,4,'',0xd4d2c9,'panel')
 academic(-77,52,74,19.8,5,'E',0xd6ae89)
 academic(202,52,324,20,5,'E',0xdcb58f)
 academic(340,0,123,28,5,'G',0xd2ab86)
 academic(459,0,68,28,4,'',0xd1c5ae,'panel')
 academic(426,157,148,31,4,'行政楼',0xcebead,'panel')
 academic(306,236,46,47,3,'',0xbb946f)
 for(let i of [0,1,2,3]){
  let x=-444+i*87
  if(i===1||i===2)continue
  overpass(x,24,9,32,11.25)
 }
 overpass(177,27,10,32,11.1);overpass(305,28,10,32,11.1)
 for(let s of [-1,1])overpass(413,s===1?83:64,14,8,7.6)
}
function cyber(){
 for(let s of [-1,1]){
  const z=297+s*64
  for(let x of [125,224])academic(x,z,46,26,12,'',0xb69e81,'glass')
  glazedBox(174.5,35,z,54,25.3,25.98)
  for(let j=0;j<=10;j++)box(149+j*5.1,35,z+s*13.2,.61,25.35,.93,0xdbc4a7)
  for(let j=0;j<7;j++)box(174.5,23+j*4.01,z+s*13.31,53,.58,.74,0xd8ba98)
 }
 academic(113,297,22,100,10,'',0xc4a989,'glass')
 academic(236,297,22,100,8,'',0xc4a989,'glass')
 cylinder(175,5,297,25,10,0x965d4a,64);diskBlock(175,297,25)
}
function others(){
 academic(358,-204,121,19,4,'',0xaf9681)
 academic(368,-119,82,20,4,'信远楼',0xbb9d8b)
 academic(414,-160,18,77,4,'',0xaa907a)
 academic(314,-140,29,61,4,'',0xb18b77)
 overpass(353,-162,12,69,10)
 academic(177,-142,146,21,3,'',0xc3a795,'panel')
 academic(177,-193,144,36,2,'',0xc7ad92,'panel')
 box(177,9.4,-193,144,1.95,36,0x8a9ca5)
 for(let i=0;i<15;i++)box(108+i*9.4,10.45,-193,2.2,.22,30,0xd9d9ce)
 for(let s of [-1,1])academic(176+65*s,-163,14,29,3,'',0xceba9b)
 structure(-635,80,55,55,18,0x9a4636)
 box(-630,9.5,80,41,19,59,0xb05841)
 box(-651,10,80,15,20,60,pearl)
 for(let i=0;i<8;i++)glazedBox(-607.3,1.5+i*2.1,80,.35,1.33,45)
 for(let i of [8,12,61,54,55,56,57,58,9,52,13,15,35]){
  let [name,[x,z,w,d]]=plan.buildings[i]
  academic(x,z,w-1,d-1,[8,12].includes(i)?4:3,'',i===34?0xb17b5a:i===7?0x8a8178:0xcec5b2,'panel')
  if(name&&i!==35){
   for(let s of [-1,1])label({text:name,x,y:4.26,z:z+s*(d/2+.4),w:12,h:1.68,ry:s===1?0:PI,ink:'#ffeacc',bg:'#765141',font:'bold 135px KaiTi,serif'})
  }
 }
 for(let i of [19,20,21,22,23,24,25,26,27,28,29,30,31,33]){
  let [name,[x,z,w,d]]=plan.buildings[i]
  let depth=d>90?3:2,c=pick([0xba806b,0xb88069,0xca907a])
  for(let j=0;j<depth;j++)dorm(x,z+(d-17)*(j/(depth-1)-.5),w-2,16,6,c)
  dorm(x+(w/2-8)*(i%2?1:-1),z,14,d-34,6,c)
  label({x,y:16,z:z+d/2-.05,text:name,w:9.2,h:2.64,ink:'#fff5d4',bg:'#884637'})
 }
 for(let i of [...Array(108).keys()])if(i>=37&&i<=51||i>=62&&i<108){
  let [name,[x,z,w,d]]=plan.buildings[i]
  dorm(x,z,w*.86,Math.min(15,d),i>79?6:12,pick([0xc3a592,0xc3a390,0xb49681,0xffdec2]),false)
 }
 for(let i=0;i<96;i++){
  let a=tau*i/96,r=rand(1090,1380),x=r*cos(a),z=r*sin(a)+105
  if(x<610&&x>-740&&z>570||z>930)continue
  let h=rand(23,67)
  box(x,h/2-8,z,rand(19,45),h+16,26,pick([0x9da9af,0xbbbfbb,0x8e949b,0xe0d7ce]),0,'m',0)
 }
}
function dining(){
 for(let [id,c] of [[7,0x898583],[11,0xd5d4c7],[34,0xa5674f]]){
  let [name,[x,z,w,d]]=plan.buildings[id]
  w-=1;d-=1
  let h=id===34?11.2:13.1
  structure(x,z,w,d,h,c)
  for(let s of [-1,1]){
   let Z=z+s*d/2
   const n=id===34?8:Math.round(w/6)
   for(let j=0;j<n;j++){
    let X=x-w/2+(j+.5)*w/n
    for(let f=0;f<3;f++){
     let y=2+f*(h-.4)/3
     if(Math.abs(X-x)<w*.21&&f===0)continue
     let W=w/n*(id===34?.91:.63)
     glazedBox(X,y,Z+s*.11,W,2.55,.3,0x2b3e49)
     for(let i=-1;i<=1;i++)box(X+i*W*.25,y,Z+s*.32,.07,2.54,.13,slate,0,'m',1)
     box(X,y+.33,Z+s*.33,W,.08,.09,slate,0,'m',1)
    }
    if(id===34){
     box(X+w*.5/n,h*.5,Z+s*1.2,.83,h,1.4,0xe7dec7)
     block(X+w*.5/n,Z+s*1.2,.83,1.4)
    }
   }
   for(let i of [-1,1]){
    for(let j=0;j<Math.floor(d/6);j++)for(let f=0;f<3;f++){
     let X=x+i*w*.5,P=z-d/2+(j+.5)*6
     if(s<0)glazedBox(X+i*.11,2+f*3.82,P,.29,2.28,3.55)
    }
    if(id!==34){
     box(x+i*(w*.24),h*.51,Z+s*.94,2.35,h*1.02,2.4,c)
     block(x+i*(w*.24),Z+s*.94,2.35,2.4)
    }
   }
   box(x,h-.26,Z+s*1.15,w+1.7,.66,2.8,cream)
   box(x,h-.06,Z+s*2.37,w+2.34,.17,.96,slate)
   if(id!==34){
    glazedBox(x,7.2,Z+s*.41,w*.455,10,.67)
    for(let i=-6;i<=6;i++)box(x+i*w*.035,7.2,Z+s*.79,.135,10.04,.22,pewter)
    for(let j=0;j<4;j++)box(x,5.2+j*2.14,Z+s*.86,w*.46,.23,.41,pewter)
   }
   door(x,Z+s*1.1,s,w*.28)
   box(x,4.45,Z+s*2.21,w*.295,1.69,.26,0x6f4738)
   label({text:name,x,y:4.45,z:Z+s*2.37,w:11.6,h:1.64,ry:s===1?0:PI,ink:'#fff0c2',font:'bold 137px KaiTi,serif'})
  }
 }
}
export function buildings(){teaching();library();overpass(-221,76,8.8,38.6,12.25);gym();gate();cyber();others();dining()}
