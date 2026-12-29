import {T,vec} from './core.js'
const offset=vec()
export function setBone(bone,from,to,quat=null){
 if(quat)bone.matrix.makeRotationFromQuaternion(quat)
 else bone.matrix.identity()
 offset.copy(from).applyMatrix4(bone.matrix).negate().add(to)
 bone.matrix.setPosition(offset)
 bone.matrixWorldNeedsUpdate=true
}
export function bonesFor(root,n){
 return new T.Skeleton(Array.from({length:n},()=>{
  const joint=new T.Bone()
  joint.matrixAutoUpdate=false
  root.add(joint)
  return joint
 }))
}
// assign returns two adjacent joint indices, the mix towards the second,
// and optionally a second weighted pair for the limb-to-torso transition.
export function skin(root,g,m,rig,assign,bounds){
 const p=g.attributes.position
 const idx=new Uint16Array(p.count*4),w=new Float32Array(p.count*4)
 for(let i=0;i<p.count;i++){
  const [a,b,f,c=0,u=0,d=0,t=0]=assign(p.getX(i),p.getY(i),p.getZ(i),i)
  let j=i*4
  idx[j]=a;idx[j+1]=b;idx[j+2]=c;idx[j+3]=d
  w[j]=(1-f)*(1-u);w[j+1]=f*(1-u);w[j+2]=u*(1-t);w[j+3]=u*t
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(idx,4))
 g.setAttribute('skinWeight',new T.BufferAttribute(w,4))
 const s=new T.SkinnedMesh(g,m)
 s.bind(rig,new T.Matrix4())
 s.boundingSphere=bounds||new T.Sphere(vec(-5,24,0),67)
 s.receiveShadow=true
 root.add(s)
 return s
}
