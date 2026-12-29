// Whorled branches and pendulous tips for the conifers along the north gate.
// All lengths are in metres before each tree is scaled to its final height.
import {vec,tau,sin,cos,clamp} from './core.js'
import {sequence} from './surfaces.js'

export function cedarSkeleton(variant){
 const r=sequence(607117+variant*8191)
 const bones=[],shoots=[],a0=r(0,tau),lean=r(.09,.28)
 const trunk=y=>vec(lean*y*.086*sin(a0+y*.21),y,lean*y*.088*cos(a0+y*.16))
 const bone=(points,age)=>bones.push({points,age,start:r()})
 const root=r(.171,.218)
 bone([[-.11,1.98],[.07,1.5],[.34,1.13],[.99,1.05],[2,1],[2.9,.96],[4.24,.8],[5.38,.66],[6.76,.53],[7.98,.46],[9.22,.33],[10.4,.21],[11.86,.035]].map(([y,l])=>[trunk(y),root*l]),0)
 for(let j=0;j<7;j++){
  let a=j*tau/7+r(-.31,.31),d=r(.56,1.1)
  let flank=(s,h)=>vec(s*cos(a)*d,h,s*sin(a)*d)
  bone([[trunk(.27),.096],[flank(.32,.066),.084],[flank(.68,.021),.046],[flank(1,-.065),.011]],4)
 }
 const shoot=(p,a,len,lift,w,turn,col,mid)=>{
  const dl=vec(cos(a)*len,lift,sin(a)*len)
  shoots.push({A:p,dl,w,angle:turn,tile:r(0,4)|0,k:col,axial:r(.5,1),mid})
 }
 const layers=17+variant,low=r(2.52,3.41),width=[3.47,3.32,3.75][variant]
 for(let j=0;j<layers;j++){
  const t=j/layers,y=low+(11.64-low)*Math.pow(t,1.035)+r(-.13,.14)
  const k=6+(j%3)-(t>.65?1:0)
  const r0=width*Math.pow(1.-t,.79)*r(.826,1.065)
  for(let m=0;m<k;m++){
   const a=a0+2.39996*j+m*tau/k+r(-.31,.31)
   if(j>0&&r()<.11)continue
   let h=y+r(-.18,.14),rad=r0*r(.67,1.08)
   let sag=r(-.74,.17)*(1.-t)+.35*t,hook=r(-.24,.28)
   const lead=s=>{
    let p=trunk(h),angle=a+hook*s
    p.x+=rad*s*cos(angle);p.z+=rad*s*sin(angle)
    p.y+=s*sag+.22*sin(3.9*s)-.17*s**3
    return p
   }
   const d0=(1.-.76*t)*r(.04,.076)
   bone([[trunk(h),d0],[lead(.27),d0*.71],[lead(.58),d0*.49],[lead(.89),d0*.151],[lead(1),.0041]],1)
   const n=rad>1.7?5:rad>1.04?4:3
   const shade=r(.76,1.12)*(.94+.24*t)
   for(let q=0;q<n;q++){
    let s=(q+r(.35,.71))/n,L=r(.73,1.1)*(1.-.58*t)*(.97-.21*s)
    for(let side of [-1,1]){
     const u=clamp(s+r(-.06,.06),.05,.95)
     const ax=a+hook*u+side*r(.5,1.43)
     const pivot=lead(u), l=L*r(.86,1.27)
     let lift=r(-.47,.25)*l + .12*(1-u)+.143*t
     let dest=pivot.clone().add(vec(cos(ax)*l*.82,lift*.75,sin(ax)*l*.82))
     const W=r(.69,1.09)*l
     if(q%2===0)bone([[pivot,.018*(1.-t*.76)],[dest,.0029]],2)
     const tilt=side*r(-.63,.69)
     shoot(pivot,ax,l,lift,W,tilt,shade*(.78+.39*u),q%2===0||q===n-1)
     if(q%2===0||r()<.49){
      const p=dest.clone().lerp(pivot,r(.23,.59))
      shoot(p,ax+r(-.33,.33),l*.58,r(-.51,-.11)*l,W*.74,tilt+side*1.15,shade*(.95+.26*u),false)
     }
    }
   }
   shoot(lead(.76),a+hook,.35+.26*rad,-.39*(1.-t)+r(-.15,.06),.64*(1.-.51*t),r(-1.1,1.1),1.13*shade,true)
  }
 }
 for(let j=0;j<14;j++){
  const a=j*2.4
  shoot(trunk(r(10.9,11.72)),a,r(.17,.48),r(.31,.7),r(.24,.46),r(-1.33,1.33),r(1.12,1.46),true)
 }
 return {bones,shoots,species:4,variant}
}

// Small sprays of needles, with many fine branchlets crossing each other.
// Draw once and reuse the coverage at all three distances.
export function needleSpray(c,seed,dense){
 const r=sequence(seed)
 function stroke(x,y,u,v,w,col){
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v)
  c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 const lean=r(-.072,.072),leg=t=>[.5+lean*t+.016*sin(7*t),.962-.864*t]
 const grey=v=>'rgb('+Math.round(v*.943)+','+Math.round(v)+','+Math.round(v*.958)+')'
 function spray(x,y,X,Y,brightness){
  let a=Math.atan2(X-x,y-Y),grey0=r(.69,.97)
  stroke(x,y,X,Y,.006,grey(brightness*.68))
  for(let j=0;j<11;j++){
   let u=(j+r(.11,.88))/11
   let h=x+(X-x)*u,k=y+(Y-y)*u
   let angle=a+(j%2?1:-1)*r(.36,1.23),l=r(.041,.096)*(1.-u*.46)
   let b=clamp(h+l*sin(angle),.035,.965),d=clamp(k-l*cos(angle),.035,.965)
   let v=brightness*grey0*r(.81,1.16)
   stroke(h,k,b,d,.009,grey(v*.86))
   for(let side of [-1,1]){
    c.beginPath()
    for(let q=0;q<11;q++){
     const f=(q+r(.02,.95))/11,L=r(.015,.041)*(1.-.38*f)
     const A=angle+side*r(.45,1.59),U=h+(b-h)*f,V=k+(d-k)*f
     c.moveTo(U,V);c.lineTo(U+sin(A)*L,V-cos(A)*L)
    }
    c.lineWidth=r(.0026,.0048);c.strokeStyle=grey((v+(side>0?24:-7))*r(.98,1.19))
    c.stroke()
   }
  }
 }
 const count=dense?15:13
 for(let i=1;i<=count;i++){
  const t=i/count,[x,y]=leg(t)
  stroke(...leg(t-1/count),x,y,.013-.009*t,'rgb(106,93,73)')
  for(let s of [-1,1]){
   let k=Math.pow(Math.max(.028,sin((t*.89+.108)*Math.PI)),.66)
   let X=clamp(x+s*r(.25,.424)*k,.084,.916),Y=clamp(y-r(.053,.281),.073,.91)
   spray(x,y,X,Y,r(148,228)+24*t)
   if(t<.89&&r()<.54)spray(x,y,x+(X-x)*.59,y-.19,r(187,246))
  }
 }
}
