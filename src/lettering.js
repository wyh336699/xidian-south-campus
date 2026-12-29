import {T,PI,surface,texture,addMesh} from './core.js'
// Extruded campus lettering. Rasterise the browser's local CJK font, then
// build a solid side ribbon along its contours, including counters. No fonts
// or pictures have to be requested from another server.
export function letter(text,x,y,z,w,h,depth,angle,tint=0xfffbef){
 const N=216,c=surface(N)
 c.fillStyle='white';c.textAlign='center';c.textBaseline='middle'
 c.font='900 195px "Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
 c.fillText(text,N*.5,N*.52,N*.95)
 const data=c.getImageData(0,0,N,N).data
 const px=(x,y)=>x>=0&&x<N&&y>=0&&y<N&&data[4*(x+N*y)+3]>128
 const v=[],indices=[]
 let low=N,high=0
 for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(px(i,j)){low=Math.min(j,low);high=Math.max(j,high)}
 const a=x=>(x-N*.5)*w/N,b=y=>(N*.5-y)*h/N
 function edge(i,j,k,l){
  const u=v.length/3,A=a(i),B=b(j),X=a(k),Y=b(l),r=depth*.5
  v.push(A,B,-r,X,Y,-r,A,B,r,X,Y,r)
  indices.push(u,u+1,u+2,u+1,u+3,u+2)
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(px(i,j)){
  if(!px(i-1,j))edge(i,j,i,j+1)
  if(!px(i+1,j))edge(i+1,j+1,i+1,j)
  if(!px(i,j-1))edge(i+1,j,i,j)
  if(!px(i,j+1))edge(i,j+1,i+1,j+1)
 }
 const Y=y-b(high+1),mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(v,3));mesh.setIndex(indices);mesh.computeVertexNormals()
 const rim=addMesh(mesh,new T.MeshLambertMaterial({color:tint,side:T.DoubleSide}),x,Y,z)
 rim.rotation.y=angle
 const face=new T.MeshLambertMaterial({color:tint,map:texture(c),side:T.DoubleSide,alphaTest:.42,alphaToCoverage:true})
 for(let s of [-1,1]){
  const X=x+s*depth*.5*Math.sin(angle),Z=z+s*depth*.5*Math.cos(angle)
  const side=addMesh(new T.PlaneGeometry(w,h),face,X,Y,Z)
  side.rotation.y=angle
 }
}
