import {vent,living} from './balconies.js'
import {PI,sin,cos,pick,box,block,cylinder,rand} from './core.js'
import {frame,shell,roof,entrance,rail,curtain,porcelain,chalk,limestone,iron,navy,zinc,bronze} from './architecture.js'
import {footprints,housing,courts} from './district.js'

const shades=[0x203744,0x304b59,0x355365,0x25333d,0x405664]
const warm=0xb17f6c
// Deep horizontal loggias, pale slab fronts, red-brown stair ends and white
// corners distinguish No. 23 from the smaller, brick graduate residences.
function no23(){
 for(let i=0;i<4;i++){
  const [x,z,w,d]=footprints[30][i],o=frame(x,z),{b}=o,fh=3.27,H=11*fh,short=i%2
  shell(o,w,d,H,porcelain)
  if(!short)roof(o,H,w,d,true)
  for(let side=0;side<4;side++){
   const f=o.side(w,d,side),{b,win}=f,W=side%2?d:w
   if(short&&side===(i===1?2:0))continue
   if(side%2===1){
    b(0,H*.5,.065,W-1,H-.75,.17,0xc1927c,'brick')
    for(let j=0;j<11;j++){
     b(0,j*fh+.15,.19,W,.27,.26,chalk)
     if(side===(i<2?1:3)){
      for(let k of [-1,0,1])win(k*3.3,fh*j+1.69,.211,2.46,2.2,pick(shades))
     }
    }
    for(let s of [-1,1])b(s*(W*.5-.68),H*.5,.17,1.42,H+.94,.36,chalk)
    continue
   }
   const bays=short?4:22,step=(W-1.6)/bays
   b(0,H*.5,.057,W-1.6,H,.153,0x7d6056,'brick')
   for(let j=0;j<11;j++){
    const y=fh*j
    b(0,y+.116,.6,W+.29,.258,1.28,chalk)
    b(0,y+.742,1.09,W-.54,.59,.23,0xe0d7c9)
    if(j>0)b(0,y+1.15,1.19,W-.42,.062,.081,iron,'m',3)
    for(let k=0;k<bays;k++){
     const X=step*(k+.5-bays*.5)
     win(X,y+1.77,.174,step*.84,2.69,pick(shades))
     b(X+step*.46,y+1.62,.57,.133,3.11,1.14,0xd3c1b3,'m',1)
     if((k+j)%4===0){
      b(X-step*.3,y+2.57,.37,.95,.58,.52,0xd0d6d0,'m',2)
      vent(f,X-step*.3,y+2.57,.637,.92,.565)
     }
     b(X,y+.45,1.221,step*.85,.176,.045,0xc7b3a1,'m',2)
     if(j>=1&&side===0)living(f,X,y+1.15,1.199,step,1997*i+29*j+k)
    }
   }
   for(let j=0;j<=bays;j++)if(j===0||j===bays||j%5===0){
    b((j-bays/2)*step,H*.5,.6,j===0||j===bays?1.68:.32,H+.41,1.31,chalk)
   }
   b(0,H+.17,.53,W+.61,.82,1.77,chalk)
   if(!short){
    const doorSide=i===0?2:0
    if(side===doorSide){
     const door=f.sub(i===0?5:-3,1.21)
     entrance(door,'23 号学生公寓',11,3.88,0x903e33,'STUDENT RESIDENCE   23',true)
    }
    if(side===0&&i===2)f.sign('23',W*.5-3.55,H-2.29,1.336,3.84,3.7,{bg:'#9c4437',ink:'#fffbf0',font:'bold 143px Arial'})
    if(side!==doorSide)entrance(f.sub(0,1.21),'',7.7,3.19)
   }
  }
  if(short){
   b(0,H+1.69,0,10.11,3.18,7.9,warm,'brick')
   b(0,H+3.35,0,10.53,.22,8.34,chalk)
  }
 }
}
// The graduate blocks share a brick palette, recessed balconies, sun screens
// and exposed end stairs. Narrow connectors are modelled as occupied wings.
function graduate(id){
 const n=id===35?8:6,fh=3.45,H=n*fh
 for(const [i,[x,z,w,d]] of footprints[id].entries()){
  const o=frame(x,z),connector=w<d
  shell(o,w,d,H,warm,'brick')
  if(!connector)roof(o,H,w,d)
  for(let side=0;side<4;side++){
   const f=o.side(w,d,side),{b,win}=f,W=side%2?d:w
   if(connector&&side%2===0)continue
   if(!connector&&side%2===1){
    b(0,H*.5,.041,2.33,H,.12,navy)
    for(let j=0;j<n;j++){
     b(0,j*fh+.23,.152,W+.16,.16,.35,0xd7c1ad)
     win(0,fh*(j+.49),.138,1.92,2.62,0x385569)
    }
    for(let s of [-1,1])b(s*1.22,H*.5,.17,.28,H+.25,.49,0xc09a8b)
    continue
   }
   const bays=Math.max(2,Math.floor((W-3)/6.1)),step=(W-3)/bays
   for(let k=0;k<bays;k++){
    const X=step*(k+.5-bays*.5)
    b(X,H*.5,.058,step-.43,H-.95,.146,0x604e48)
    for(let j=0;j<n;j++){
     const Y=j*fh
     win(X,Y+1.7,.195,step-.71,2.76,pick(shades))
     b(X,Y+.62,.755,step-.16,.91,1.48,0xc4aca0,'ashlar',3)
     b(X,Y+.91,1.51,step-.19,.45,.08,0xa78777,'m',3)
     b(X,Y+1.23,1.49,step-.22,.081,.11,iron,'m',1)
     b(X,Y+2.01,1.39,.116,2.32,.18,iron,'m',1)
     b(X,Y+3.25,.705,step-.18,.29,1.49,0xf0ddcd,'m',3)
     if((k+j)%3===1)b(X+1.88,Y+2.64,.57,.86,.64,.73,0xd8d8cf,'m',2)
     for(let a=-2;a<=2;a++)b(X+a*step*.167,Y+1.07,1.45,.028,.34,.052,iron,'m',2)
    }
   }
   for(let k=0;k<=bays;k++){
    const X=step*(k-bays*.5)
    b(X,H*.5+.42,.73,k%3===0?.86:.44,H+1.12,1.72,k%3?0xbd9180:warm,'brick')
    if(k%3===0)b(X,H*.5,.74,.98,H+.42,.11,0xdfc8bb,'m',1)
   }
   for(let s of [-1,1])b(s*(W*.5-.86),H*.5,.79,1.92,H+1.1,1.8,warm,'brick')
   b(0,H,.8,W+.21,.59,2.1,0xd2b1a0)
   if(!connector&&side===0){
    const primary=i===(id===35?1:3)
    const title=primary?'研究生公寓'+(id===35?'一期':'二期'):''
    entrance(f.sub(0,1.39),title,primary?10:6.4,3.27,0x804633)
   }
  }
 }
}
function towers(){
 for(const [i,[x,z,w,d]] of footprints[37].entries()){
  const o=frame(x,z),H=17*3.15
  shell(o,w,d,H,0xeae8e0)
  for(let s of [-1,1]){
   o.b(s*10,H+2,0,10.5,4.32,12.5,chalk,'ashlar')
   o.b(s*10,H+4.25,0,10.72,.25,12.9,zinc)
   for(let j=0;j<4;j++)o.b(s*10+(j-1.5)*2.41,H+2,6.29,1.64,2.32,.13,iron,'m',4)
  }
  for(let side=0;side<4;side++){
   const f=o.side(w,d,side),{b,win}=f,W=side%2?d:w
   const count=side%2?4:9,span=(W-.71)/count
   b(0,H*.5,.04,W-.68,H-.73,.18,0x616c70)
   for(let k=0;k<count;k++){
    let X=span*(k+.5-count*.5),dark=k===1||k===count-2
    b(X-span*.5,H*.5,.48,k%2?.66:1.15,H+1.22,1.39,chalk)
    for(let j=0;j<17;j++){
     const Y=j*3.15
     win(X,Y+1.63,.18,span-.62,2.27,dark?0x152432:0x386175)
     b(X,Y+.33,.457,span,.83,.86,dark?0x384650:k===4?0xe3d9ce:0xd3cfc8,'m',3)
     if(!dark)b(X,Y+1.48,.586,.11,2.08,.19,zinc,'m',1)
    }
   }
   b(W*.5-.29,H*.5,.48,.91,H+1.14,1.39,chalk)
   if(!side)entrance(f.sub(0,1),'',7.21,3.66)
   if(side%2===1){
    for(let s of [-1,1]){
     const X=s*W*.373
     b(X,H*.5,1.13,1.45,H+1.56,.68,0xf9f7f0,'ashlar',3)
     b(X-s*1.39,H*.5,.979,.71,H-.67,.24,0x263b42,'g',3)
    }
   }
  }
 }
}
// Conventional residence courts. Every wing keeps its own collision shape.
function residenceEntry(f,c,W,H){
 const group=c.id>=23&&c.id<=26?0:c.id>=27&&c.id<=31?2:1
 const zone=['竹园','海棠','丁香'][group]
 const hue=[0x375f54,0x7d3732,0x565376][group]
 const {b,sign}=f
 const door=f.sub(0,1.25)
 entrance(door,zone+'  ·  '+c.name,6.6,3.19,hue,'',true)
 for(let s of [-1,1]){
  b(3.64*s,1.87,1.42,.56,3.71,1.31,0xe1d1bc,'ashlar')
  b(3.64*s,.33,1.64,.69,.64,1.77,0x726859,'m',1)
  b(3.55*s,2.45,2.04,.25,.52,.11,0xffedbf,'l',1)
  b(s*5.58,1.63,1.36,2.53,1.47,.13,0xb4afa2,'m',1)
  for(let g=-1;g<=1;g++)b(s*5.58+g*.76,1.59,1.44,.66,1.02,.042,g===0?0xeee7cb:0x9cafab,'m',2)
  b(s*5.58,2.22,1.45,2.37,.19,.06,hue,'m',1)
  for(let j=0;j<2;j++){
   b(s*(2.46-j*1.13),.53,3.03,.148,1.08,.148,iron,'m',1)
   b(s*(2.46-j*1.13),.958,3.03,.173,.068,.173,0xd4b06c,'m',1)
  }
  if(group===2)b(4.65*s,2.76,1.75,1.51,.14,1.66,0x966354,'m',1)
 }
 const w=[9.45,8.37,10.46][group]
 b(0,3.38,2.67,w,.161,3.45,0x91aaac,'g',3)
 b(0,3.33,4.38,w+.26,.246,.146,0x786654,'m',3)
 for(let i=-5;i<=5;i++)b(w*i/10,3.414,2.67,.094,.123,3.51,0xecd9c2,'m',1)
 b(0,4.43,1.28,6.15,.27,.42,0xf4e4ce,'m',3)
 const badge=group===1?-.385:.386
 sign(c.name,W*badge,H-2.46,1.37,6.35,2.27,{bg:['#41695a','#89423a','#5c5068'][group]})
 for(let s of [-1,1]){
  const U=s*W*.282
  b(U,H*.5,.684,2.49,H+.26,1.48,0xbd9884,'brick',3)
  for(let d of [-1,1])b(U+1.235*d,H*.5,1.39,.216,H+.54,.237,0xead9c8,'m',3)
  for(let k=0;k<6;k++){
   f.win(U,1.4+k*3.26,1.442,1.96,1.85,0x233848,3)
   b(U,2.46+k*3.26,1.54,2.5,.148,.56,0xc0a18a,'m',1)
  }
  b(U,H+.416,1.044,3.03,.56,1.4,0xe8ddcf,'m',3)
 }
}
function oldCourt(c){
 const tone=pick(c.id>=23&&c.id<=26?[0xc59076,0xb17c65,0xbf9276]:c.id<23||c.id>=33?[0xb37764,0xbb836c,0x9f6958]:[0xb5826d,0xad7d71,0xc38c74])
 const H=19.56
 for(let [idx,[x,z,w,d]] of c.sections.entries()){
  const o=frame(x,z)
  shell(o,w,d,H,tone,'brick')
  if(idx<c.n)roof(o,H,w,d,c.id===52||c.id===33)
  for(let side=0;side<4;side++){
   if(idx>=c.n&&side%2===0)continue
   const f=o.side(w,d,side),{b,win}=f,W=side%2?d:w
   const narrow=side%2===1&&idx<c.n
   const bays=narrow?2:Math.max(2,Math.round(W/4.36)),step=narrow?4.4:(W-1.8)/bays
   for(let j=0;j<6;j++){
    const Y=j*3.26
    b(0,Y+.14,.068,W,.17,.24,0xd4b8a0,'m',3)
    for(let k=0;k<bays;k++){
     const X=step*(k+.5-bays*.5)
     win(X,Y+1.68,.076,step*.726,2.15,pick(shades))
     const style=c.id>=23&&c.id<=26?1:c.id>=27&&c.id<=31?2:0
     if(!narrow&&(k+style)%4<2){
      b(X,Y+.68,.577,step*.871,.94,1.25,0xc1a793,'m',3)
      b(X,Y+1.21,1.215,step*.886,.072,.092,iron,'m',1)
      if(side===0){
       b(X,Y+1.036,1.22,step*.86,.066,.086,0xe5d6c1,'m',2)
       b(X-step*.44,Y+2.07,.721,.148,2.41,1.16,style===1?0xe6d4bd:tone,'m',1)
       b(X,Y+3.09,.72,step*.9,.21,1.33,0xe3d5c6,'m',3)
       for(let j=-2;j<=2;j++)b(X+j*step*.139,Y+1.053,1.23,.038,.298,.051,iron,'m',2)
       if(j>=1&&(c.id+k+3*j)%7!==0)living(f,X,Y+1.21,1.217,step*.87,14531*c.id+119*idx+j*1399+k)
       if((c.id+k+3*j)%7===0){
        b(X-.77,Y+1.247,1.15,.754,.29,.315,0xb9785b,'m',2)
        b(X-.77,Y+1.465,1.15,.8,.22,.348,0x637345,'m',2)
       }
      }
      b(X,Y+2.04,1.172,.115,1.86,.113,0xddd4c5,'m',2)
     }else{
      b(X,Y+.568,.184,step*.763,.153,.51,0xdacdb9,'m',1)
      if(!narrow){
       b(X+step*.39,Y+1.33,.38,.783,.55,.67,0xdeddd3,'m',1)
       vent(f,X+step*.39,Y+1.33,.72,.764,.533)
      }
     }
    }
   }
   for(let k=0;k<=bays;k++)if(!narrow&&k%2===0)b(step*(k-bays*.5),H*.5,.39,.52,H+.29,.94,tone,'brick',3)
   if(side===0&&idx===c.n-1){
    residenceEntry(f,c,W,H)
   }
  }
 }
}
// Prefabricated residential rows in the south. A plane per bay, real mouldings
// and projecting paired balconies keep the neighbourhood light to render.
function row({id,x,z,w,d,angle,f}){
 const o=frame(x,z,angle),H=f*3.04,t=pick([0xc4ae97,0xbda08a,0xb69d8b,0xcbb6a1,0xb59782])
 shell(o,w,d,H,t)
 for(let side=0;side<4;side++){
  const q=o.side(w,d,side),{b,win}=q,W=side%2?d:w
  const bays=side%2===1?2:Math.floor((W-1)/4.05),step=(W-1.55)/bays
  b(0,H*.474,.08,W-1,H*.907,.182,0x746352)
  for(let j=0;j<f;j++){
   const Y=j*3.04
   b(0,Y+.42,.349,W,.86,.56,t,'m',4)
   for(let k=0;k<bays;k++){
    const X=step*(k+.5-bays*.5)
    win(X,Y+1.81,.211,step-.48,1.97,pick(shades),4)
    if(k%4===1&&!(side%2)){
     b(X,Y+.49,.75,step-.22,1.02,1.51,0xc6b7a6,'m',3)
     b(X,Y+1.2,1.48,step-.2,.07,.1,iron,'m',1)
     b(X,Y+1.12,1.46,.13,.51,.11,iron,'m',2)
    }
   }
  }
  for(let k=0;k<=bays;k++)b(step*(k-bays*.5),H*.5,.27,k%3?.54:.98,H,.71,t,'m',4)
  if(!side)entrance(q.sub(0,.84),'',5.24,2.94)
 }
 o.b(0,H+1.03,0,9.3,2.2,6.3,0xad9984,'m',4)
 o.b(0,H+2.21,0,9.8,.24,6.5,porcelain,'m',4)
}
export function residences(){
 no23();graduate(35);graduate(36);towers()
 for(const court of courts)oldCourt(court)
 for(const home of housing)row(home)
}
