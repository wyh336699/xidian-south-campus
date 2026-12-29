// Animal meshes are sculpted in centimetres. Do not consume the campus RNG.
import {T,vec,clamp,mix,cos,sin,tau} from './core.js'
export const sat=x=>clamp(x,0,1)
export function ease(a,b,x){let t=sat((x-a)/(b-a));return t*t*(3-2*t)}
export function random(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
export function put(parent,o,x=0,y=0,z=0){
 o.position.set(x,y,z);parent.add(o);return o
}
export const group=(o,...p)=>put(o,new T.Group(),...p)
export const material=(color,roughness=.89,opts={})=>new T.MeshStandardMaterial({color,roughness,...opts})
export function display(parent,g,m,...p){
 const mesh=put(parent,new T.Mesh(g,m),...p)
 mesh.receiveShadow=true
 return mesh
}
const spheres=new Map()
export function oval(parent,m,x,y,z,a,b,c,detail=20){
 if(!spheres.has(detail))spheres.set(detail,new T.SphereGeometry(1,detail,Math.round(detail*.72)))
 let obj=display(parent,spheres.get(detail),m,x,y,z)
 obj.scale.set(a,b,c)
 return obj
}
export function geom(p,i,c=null,n=null){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 if(i)g.setIndex(i)
 if(c)g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 if(n)g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
 else g.computeVertexNormals()
 return g
}
// Smooth unions of oriented ellipsoids with a compact support. The dual grid
// vertex lies at the mean of the zero crossings of its twelve edges.
export function sculpt(min,max,d,draw){
 const [nx,ny,nz]=max.map((x,j)=>Math.ceil((x-min[j])/d)+1)
 const plane=nx*ny,size=plane*nz,f=new Float32Array(size).fill(60)
 function egg(x,y,z,rx,ry,rz,k=.44,az=0,ay=0,ax=0,cut=false){
  const mat=new T.Matrix4().makeRotationFromEuler(new T.Euler(ax,ay,az,'YXZ')).elements
  const R=Math.max(rx,ry,rz),r=Math.min(rx,ry,rz)
  const bound=R*(1+(k+1.25*d)/r)+d
  const stop=(v,index,lim)=>clamp(Math.ceil((v-min[index])/d),0,lim)
  const l=stop(x-bound,0,nx),h=stop(x+bound,0,nx)
  const lo=stop(y-bound,1,ny),hi=stop(y+bound,1,ny)
  for(let t=stop(z-bound,2,nz),end=stop(z+bound,2,nz);t<end;t++){
   const dz=min[2]+t*d-z
   for(let j=lo;j<hi;j++){
    let at=t*plane+j*nx+l
    const dy=min[1]+j*d-y
    const a0=dy*mat[1]+dz*mat[2],b0=dy*mat[5]+dz*mat[6],c0=dy*mat[9]+dz*mat[10]
    for(let i=l;i<h;i++,at++){
     const dx=min[0]+i*d-x
     let a=(dx*mat[0]+a0)/rx,b=(dx*mat[4]+b0)/ry,c=(dx*mat[8]+c0)/rz
     const value=(Math.sqrt(a*a+b*b+c*c)-1)*r
     let prev=cut?-f[at]:f[at],v=Math.max(k-Math.abs(prev-value),0)
     const q=Math.min(prev,value)-v*v/(4*Math.max(k,.00001))
     f[at]=cut?-q:q
    }
   }
  }
 }
 draw(egg)
 const p=[],idx=[],cells=new Int32Array(size).fill(-1)
 const strides=[1,nx,plane],corners=[0,1,nx,1+nx,plane,1+plane,nx+plane,1+nx+plane]
 const edges=[]
 for(let i=0;i<8;i++)for(let a=0;a<3;a++)if(!(i&(1<<a)))edges.push([i,a,corners[i],corners[i]+strides[a]])
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0,x0=z*plane+y*nx;x<nx-1;x++){
  const base=x0+x,inside=f[base]<0
  let j=1
  for(;j<8;j++)if((f[base+corners[j]]<0)!==inside)break
  if(j===8)continue
  let px=0,py=0,pz=0,count=0
  for(let t=0;t<12;t++){
   let [i,ax,a,b]=edges[t],u=f[base+a],v=f[base+b]
   if((u<0)===(v<0))continue
   const h=u/(u-v)
   px+=ax===0?h:i&1;py+=ax===1?h:(i>>1)&1;pz+=ax===2?h:i>>2
   count++
  }
  const id=cells[base]=p.length/3
  p.push(min[0]+(x+px/count)*d,min[1]+(y+py/count)*d,min[2]+(z+pz/count)*d)
  for(let a=0;a<3;a++){
   if((f[base+strides[a]]<0)===inside)continue
   let u=strides[(a+1)%3],v=strides[(a+2)%3]
   let b=cells[base-u],c=cells[base-u-v],e=cells[base-v]
   if(!(b>=0&&c>=0&&e>=0))continue
   if(inside)idx.push(id,b,c,id,c,e)
   else idx.push(id,e,c,id,c,b)
  }
 }
 return geom(p,idx)
}
// Parallel-transported cross sections also work on a lifted tail, a curved
// goose neck or a tapered whisker. No fixed "up" at the vertical tangent.
export function sweep(path,radius,rings=18,sides=10,tint=null,start=vec(0,0,1)){
 const line=new T.CatmullRomCurve3(path.map(q=>Array.isArray(q)?vec(...q):q))
 const p=[],ind=[],c=[],prior=start.clone()
 for(let a=0;a<=rings;a++){
  let t=a/rings,pos=line.getPoint(t),dir=line.getTangent(t)
  const u=prior.addScaledVector(dir,-prior.dot(dir)).normalize(),v=vec().crossVectors(dir,u).normalize()
  const h=typeof radius==='function'?radius(t):radius
  const [r,s]=Array.isArray(h)?h:[h,h]
  for(let j=0;j<sides;j++){
   const ang=j/sides*tau,q=pos.clone().addScaledVector(u,r*cos(ang)).addScaledVector(v,s*sin(ang))
   p.push(q.x,q.y,q.z)
   if(tint)c.push(...tint(t,ang,q))
   if(a===0)continue
   let k=a*sides+j,m=a*sides+(j+1)%sides
   ind.push(k-sides,m-sides,k,k,m-sides,m)
  }
 }
 return geom(p,ind,tint?c:null)
}
export function merge(gs){
 const p=[],idx=[],c=[],n=[]
 for(const g of gs){
  const off=p.length/3
  const a=g.attributes
  for(let i=0;i<a.position.count*3;i++){
   p.push(a.position.array[i]);n.push(a.normal.array[i])
   if(a.color)c.push(a.color.array[i])
  }
  for(const v of g.index.array)idx.push(off+v)
  g.dispose()
 }
 return geom(p,idx,c.length===p.length?c:null,n)
}
export function paintShape(g,coat){
 let a=g.attributes.position,c=new Float32Array(a.count*3)
 for(let i=0;i<a.count;i++)c.set(coat(a.getX(i),a.getY(i),a.getZ(i)),i*3)
 g.setAttribute('color',new T.BufferAttribute(c,3))
 return g
}
export const shade=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
export const dye=(a,v)=>[a[0]*v,a[1]*v,a[2]*v]
export const rgb=h=>new T.Color(h).toArray()
