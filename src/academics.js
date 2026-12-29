import {T,PI,tau,sin,cos,plan,box,block,rod,cylinder,pick,addMesh,sector,diskBlock} from './core.js'
import {frame,entrance,shell,roof,curtain,rail,porcelain,chalk,limestone,zinc,iron,navy,bronze} from './architecture.js'
const steel=0x758182,earth=0xaf8167
const windows=[0x294657,0x344f5b,0x3d5966,0x1d3c4a]
// A recessed pair of openings with a brick reveal, projecting lintel and
// three steel bars. The classroom spine repeats this bay across its wings.
function modules(o,W,levels,fh,light,palette,tag){
 const {b,win}=o,n=Math.max(1,Math.round((W-.46)/(light?6.91:7.21))),span=(W-.56)/n,H=fh*levels
 const ribs=light?0xc6c1b5:palette
 for(let i=0;i<n;i++){
  const X=(i+.5-n*.5)*span, special=n>5&&(i%7===1||n>10&&i===n-2)
  if(special){
   const u=o.sub(X,0)
   curtain(u,span-.18,H-.46,4,levels,0,0x284557)
   // Horizontal external blades over the stair glazing
   if(i%7===1){
    for(let s of [-1,1])b(X+s*(span*.5-.14),H*.5,.79,.31,H+.85,1.83,ribs,'ashlar')
    for(let j=2;j<H-1;j+=.71){
     b(X,j,1.34,span+.39,.19,.94,0xb5bbb9,'m',3)
     b(X,j-.151,1.03,span+.38,.11,.81,steel,'m',1)
    }
    b(X,H-.39,.66,span+.32,.83,2.1,ribs,'ashlar')
    o.footprint(X,.56,span,1.12,false)
   }
   continue
  }
  const width=span*(light?.84:.76),height=fh*(light?.63:.604)
  for(let j=0;j<levels;j++){
   const Y=fh*(j+.54)
   b(X,Y,.069,width+.25,height+.32,.156,light?0x66655d:0x825d43,'m',3)
   const panes=light?3:2,K=width/panes
   for(let k=0;k<panes;k++){
    const u=X+(k+.5-panes*.5)*K
    win(u,Y,.174,K-.14,height,pick(windows))
    b(u+K*.5,Y,.24,.081,height+.13,.228,iron,'m',1)
   }
   b(X,Y+height*.5+.31,.48,width+.51,.47,1.02,ribs,'ashlar',3)
   b(X,Y-height*.5-.19,.45,width+.48,.32,1.13,light?porcelain:0xd8b594,'ashlar',3)
   b(X,Y+height*.5+.065,.37,width+.34,.091,.87,0x7d6c5f,'m',1)
   if(!light&&j>0){
    for(let k=0;k<3;k++)b(X,Y-height*.5+.121+k*.183,.86,width+.21,.062,.098,0x8a6753,'m',1)
    for(let k of [-1,0,1])b(X+width*k*.48,Y-height*.5+.186,.84,.052,.63,.076,0x735b4b,'m',1)
   }
  }
  for(let k of [-1,1])b(X+(width*.5+.23)*k,H*.5,.44,.33,H,1.03,ribs,'ashlar',3)
  b(X+span*.5,H*.5,.27,Math.max(.34,.5*(span-width)),H,.87,ribs,'ashlar',3)
 }
 b(0,.35,.24,W+.31,.7,.57,0x938271,'ashlar')
 b(0,H-.36,.53,W+.33,.63,1.37,light?porcelain:ribs,'ashlar')
 b(0,H+.15,.33,W+.53,.24,1.88,0xe0d9cc)
}
export function academic(x,z,w,d,f,tag='',c=0xd6ab85,style='classic'){
 const shallow=w<d, light=style==='panel',o=frame(x,z,shallow?PI/2:0)
 if(shallow)[w,d]=[d,w]
 const fh=light?3.92:4.13,H=f*fh
 shell(o,w,d,H,c,light?'ashlar':'brick')
 for(let side of [0,2]){
  const q=o.side(w,d,side),{b}=q
  modules(q,w,f,fh,light,c,tag)
  if(!tag&&w<51)continue
  const signs=tag.length>1?tag:tag?tag+' 楼':''
  const dw=w>80?9.6:6.7
  entrance(q.sub(0,.79),signs,dw,3.28,light?0x526368:0x804838)
  if(tag.length===1){
   const loc=w*.5-3.42
   b(loc,H-2.42,1.06,3.53,3.54,.27,0xb58664,'ashlar')
   q.sign(tag,loc,H-2.4,1.21,3.2,3.27,{ink:'#fffcdf',stroke:'#956b47',font:'bold 144px Arial'})
  }
  if(w>130)for(let s of [-1,1])entrance(q.sub(s*w*.335,1.49),'',6,3.37)
 }
 for(let side of [1,3]){
  const f=o.side(w,d,side),{b}=f
  curtain(f,d*.35,H-.43,4,Math.round(H/4),0,0x2f4755)
  if(d>38)for(let s of [-1,1]){
   modules(f.sub(d*.335*s,0),d*.286,Math.round(H/fh),fh,light,c,'')
  }
  for(let s of [-1,1])b(s*(d*.175+.47),H*.5,.37,.97,H+.87,.88,c,light?'ashlar':'brick')
 }
 // Raised skylights, gutters, equipment and roof rails visible in flight.
 for(let j=0;j<Math.floor(w/41);j++){
  const X=(j+.5)*w/Math.floor(w/41)-w*.5
  o.b(X,H+.94,0,10.75,1.72,6.4,0xbfbdb2,'m',4)
  o.b(X,H+1.88,0,11.51,.29,7.13,0x888d8a,'m',4)
  for(let a of [-1,1])o.b(X+3.12*a,H+2.06,0,4.31,.13,6.59,0x6b99a3,'g',4)
 }
 for(let k of [-1,1]){
  const f=o.side(w,d,k>0?0:2)
  f.b(0,H+1.58,-1.13,w,.17,.14,zinc,'m',4)
  for(let i=-w*.48;i<w*.49;i+=3.31)f.b(i,H+.96,-1.13,.12,1.41,.13,iron,'m',4)
 }
}
export function activity(){
 const o=frame(-635,80),{b}=o
 shell(o,58.7,56.3,21.4,0xe9e4d9)
 // Recessed red auditorium behind a white perimeter frame.
 const front=o.side(58.7,56.3,1)
 front.b(-5,9.3,.11,44,18,.42,navy,'g')
 front.b(-7,10.41,1.47,37.15,14.39,3.1,0xa44a39,'brick')
 front.b(-7,18.14,1.23,37.69,1.09,3.6,0x924132)
 for(let j=0;j<10;j++)front.b(-7,4.15+j*1.41,3.05,37.29,.058,.082,0x883d2e,'m',1)
 for(let j=0;j<14;j++)front.b(-24+j*2.69,1.55,.49,.13,3.11,.65,iron,'m',3)
 for(let j=0;j<4;j++){
  front.win(21.85,j*4.81+2.78,.12,1.61,3.14,navy)
  front.win(24.09,j*4.81+2.78,.12,1.61,3.14,navy)
 }
 front.b(-4,20.06,1.62,48,2.96,3.86,porcelain,'ashlar')
 front.sign('大 学 生 活 动 中 心',-5,20.09,3.66,28,2.53,{ink:'#9a3336',font:'bold 144px KaiTi,serif'})
 entrance(front.sub(14,.5),'大学生活动中心',8,5.73,0x9b453a)
 for(let side of [0,2,3]){
  const f=o.side(58.7,56.3,side),W=side===3?56.3:58.7
  for(let i=0;i<10;i++)for(let j=0;j<5;j++){
   if((i===2||i===6)&&j<3)continue
   const X=(i-4.5)*(W-4)/10
   f.win(X,2.55+j*4.03,.11,3.59,2.25,navy)
   f.b(X,1.36+j*4.03,.23,3.83,.18,.53,zinc,'m',3)
  }
  if(side===0)entrance(f,'',8.22,3.5)
 }
 for(let j=-4;j<=4;j++){
  b(10+j*4.08,23.14,-2.58,.46,1.06,45,porcelain)
  b(10,23.36,-2.58+j*5.37,33,.57,.48,porcelain)
  b(10+j*4.08,22.08,17.47,.45,2.29,.45,porcelain)
 }
 b(-13,22.61,-6.77,8.16,2.33,7.31,0xc3bfb0)
 for(let k=0;k<5;k++)b(-18+k*2.75,22.08,11.13,2.46,1.56,4,0xb4b9b7)
}
function serviceRow(id){
 const [title,[x,z,width,depth]]=plan.buildings[id]
 const west=id===8,dir=west?1:-1,o=frame(x,z,dir*PI/2),W=depth-4,D=width-5
 const units=[['图文','打印'],['校','园'],['校园','书店'],['生活','服务'],['文具','百货'],['便民','服务'],['校园','超市']]
 const palette=[0x754636,0x455456,0x8c5443,0x53695c,0x882c31,0x54676b,0x856651]
 const count=11,span=(W-2.4)/count
 for(let i=0;i<count;i++){
  const h=i===0||i===count-1?10.5:i%4?7.93:5.32
  const a=o.sub((i+.5-count*.5)*span,i%3?0:-1.68),d=D-(i%4>1?2:0)
  shell(a,span-.14,d,h,i%3===0?0xcfb194:0xe0dfd8)
  const f=a.side(span,d,0)
  const {b}=f
  curtain(f,span-1.83,3.02,5,1,.08)
  if(h>6){
   curtain(f,span-1.85,1.98,5,1,5.09)
   if(i%3!==0)rail(f,span-1.4,4.61,1.35)
   b(0,4.61,.75,span,.32,1.79,porcelain)
  }
  for(let s of [-1,1])b(s*(span*.5-.61),h/2,.28,1.16,h,.87,0xe3e1d5,'ashlar')
  b(0,3.79,.48,span-1.14,1.28,.77,palette[i%7])
  const words=units[i%7]
  f.sign(i===5?title:words[0]+'  '+words[1],0,3.83,.89,span-2.23,1.14,{ink:'#fff6e3',font:'bold 127px "Microsoft YaHei"'})
  b(0,3.14,1.11,span-.74,.17,2.12,0x809da3,'g')
  for(let s of [-1,1]){
   f.beam(s*(span*.5-1.5),4.29,.14,s*(span*.5-1.5),3.19,2.08,.053,zinc)
   b(s*.085,1.13,.37,.039,.81,.13,zinc,'m',2)
  }
  if(i%2===0)roof(a,h,span,d,false)
  else for(let j=-2;j<=2;j++)a.b(j*2.26,h+.83,-2,1.85,1.59,2.41,0x929694,'m',4)
  const back=a.side(span,d,2)
  curtain(back,span-2.1,2,5,1,1)
  if(h>6)curtain(back,span-2.1,2,5,1,4.88)
 }
 for(let s of [-1,1]){
  const f=o.side(W,D,s>0?1:3)
  f.b(0,4.2,1.32,D-1,8.4,1.48,porcelain,'ashlar')
  curtain(f.sub(0,2.04),D*.72,2.4,9,1,5.67)
  entrance(f.sub(0,2.05),title,11.5,3.71,0x775140)
 }
}
export function services(){serviceRow(8);serviceRow(12)}
export function study(){
 // Xinyuan has a central court and a glass bridge.
 for(let [x,z,w,d,tag] of [[358,-204,121,19,'信远楼'],[368,-119,82,20,'信远楼'],[414,-160,18,77,''],[314,-140,29,61,'']]){
  academic(x,z,w,d,4,tag,0xb49883)
 }
 const cx=378,cz=-166
 for(let j=0;j<5;j++)sector(cx,.02,cz,9+j*2.14,11.2+j*2.14,.17,2.81,.1*(j+1),j%2?0xac9f92:0xd5cabd,18)
 const f=frame(377,-126,PI)
 curtain(f,23,13.8,7,4,.31)
 // Curved roof of the engineering workshop and its glazed south porch.
 academic(177,-142,146,21,3,'工程训练中心',0xc6af97,'panel')
 academic(177,-193,144,36,2,'',0xc7ad92,'panel')
 const h=9.02
 for(let j=0;j<28;j++){
  const t=(j-13.5)/14,a=t*.39,x=177+71*t
  box(x,h+4.17*(1-t*t),-193,5.36,.32,35.8,0x8498a1,[0,0,-t*.116])
  box(x+2.5,h+4.37*(1-t*t),-193,.12,.27,35.84,zinc,[0,0,-t*.116],'m',3)
  if(j%2===1)box(x,h+4.46*(1-t*t),-193,1.46,.29,29.5,0xd6dfda,[0,0,-t*.116])
 }
 for(let s of [-1,1])academic(176+65*s,-163,14,29,3,'',0xceba9b)
 for(let x of [288,321]){
  for(let z of [219,255])box(x,9.23,z,8.5,.31,6.14,0x7b7770)
 }
 for(let z of [219,255])academic(307,z,44,15,3,'',0xb69575)
 academic(293,237,16,21,3,'',0xb69575)
}
