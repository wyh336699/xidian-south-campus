// Scene-only pedestrian routing. Raster costs prefer paths, and keep a full body width
// away from walls. Validate each shortcut against the same step and collision rules as WASD.
import {T,plan,PI,sin,cos,vec,clamp,scene,solids,surface,mix} from './core.js'
import {roads} from './grounds.js'
import {floorAt} from './plaza.js'
import {places} from './places.js'
import {squares,waters} from './district.js'
const W=704,H=866,N=W*H,offX=752,offZ=508,cell=2
const gridPoint=(x,z)=>Math.round((x+offX)/cell)+Math.round((z+offZ)/cell)*W
const X=i=>(i%W)*cell-offX,Z=i=>Math.floor(i/W)*cell-offZ
let costs=null,heights,walkable,arrows
const $=s=>document.querySelector(s)
export const route={points:[],goal:-1,length:0}
function makeGrid(){
 const c=surface(W,H)
 c.scale(.5,.5);c.translate(offX+1,offZ+1)
 function poly(p,col,width=0){
  c.beginPath();for(let [x,z] of p)c.lineTo(x,z)
  if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 poly(plan.boundary,'#616161');c.fillStyle='#ccc';c.fillRect(534,42,71,76)
 c.lineJoin='round';c.lineCap='round'
 c.fillStyle='#ccc';for(let [x,z,w,d] of squares)c.fillRect(x-w/2,z-d/2,w,d)
 for(let {p,w} of roads)poly(p,'#ffffff',w+1.5)
 c.fillStyle='#eee'
 for(let [x,z,w,d] of [[-16,-460,31,568],[-73,-90,145,138],[-102,86,26,89],[-138,89,52,78],[427,42,138,64],[444,249,94,80],[-546,-37,1080,10]]){
  c.fillRect(x,z,w,d)
 }
 // Roads can touch or extend past a gate. Mask the grid a second time
 // after painting paths, so the preferred route cannot cross the boundary.
 c.globalCompositeOperation='destination-in';c.fillStyle='#fff'
 c.beginPath()
 for(const [x,z] of plan.boundary)c.lineTo(x,z)
 c.closePath()
 const winding=plan.boundary.reduce((area,[x,z],k,p)=>{const [u,v]=p[(k+1)%p.length];return area+x*v-z*u},0)
 if(winding>0)c.rect(535,40,71,79)
 else c.rect(606,40,-71,79)
 c.fill()
 c.globalCompositeOperation='destination-out';c.fillStyle='black'
 for(const lake of waters){poly(lake,'black');poly(lake,'black',2.8)}
 for(let {x,z,w,d,r,angle} of solids){
  c.save();c.translate(x,z)
  if(r){c.beginPath();c.arc(0,0,r+1.36,0,PI*2);c.fill()}
  else{c.rotate(-angle);c.fillRect(-w-1.36,-d-1.36,w*2+2.72,d*2+2.72)}
  c.restore()
 }
 const data=c.getImageData(0,0,W,H).data
 costs=new Uint8Array(N);heights=new Float32Array(N)
 for(let i=0;i<N;i++){
  costs[i]=data[i*4+3]<218?0:data[i*4]>180?10:24
  if(costs[i]&&(X(i)< -700||X(i)>530||Z(i)< -457||Z(i)>785)&&!walkable(X(i),Z(i)))costs[i]=0
  if(Math.abs(X(i))<150||X(i)>451&&X(i)<535)heights[i]=floorAt(X(i),Z(i))
 }
 // The conservative two-metre raster may leave disconnected islands inside
 // wire fences. Seed the main outdoor network at the ceremonial square.
 const queue=new Int32Array(N),seen=new Uint8Array(N)
 let head=0,tail=0
 const start=gridPoint(0,-132)
 queue[tail++]=start;seen[start]=1
 while(head<tail){
  const i=queue[head++]
  for(let k=0;k<8;k++){
   const dx=offsets[k],j=i+dx
   if(!costs[j]||seen[j]||Math.abs(heights[i]-heights[j])>(k<4?.72:.92))continue
   if(k>3&&(!costs[i+(dx>0?W:-W)]||!costs[j-(dx>0?W:-W)]))continue
   seen[j]=1;queue[tail++]=j
  }
 }
 if(tail>1000)for(let i=0;i<N;i++)if(!seen[i])costs[i]=0
}
function canTrace(a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),steps=Math.max(1,Math.ceil(len/.235))
 // Overlap consecutive clearance discs to keep short diagonal cuts off
 // fence corners, steps and tree trunks. The exact endpoint may hug a wall.
 const clearance=.4+len/(2*steps)+.004
 let y=floorAt(...a)
 for(let i=1;i<=steps;i++){
  let u=a[0]+dx*i/steps,v=a[1]+dz*i/steps
  let h=floorAt(u,v)
  if(!walkable(u,v,i===steps?.4:clearance)||Math.abs(h-y)>.38)return false
  if(u< -324&&v>6&&v<174&&i<steps&&(!walkable(u+.14,v)||!walkable(u-.14,v)||!walkable(u,v+.14)||!walkable(u,v-.14)))return false
  y=h
 }
 return true
}
const attachments=new Map()
function snap(p){
 const key=p[0]+','+p[1]
 if(attachments.has(key))return attachments.get(key)
 function attach(grid,path){
  if(attachments.size>256)attachments.clear()
  const attached={grid,path}
  attachments.set(key,attached)
  return attached
 }
 let center=gridPoint(...p)
 for(let k=0;k<13;k++)for(let z=-k;z<=k;z++)for(let x=-k;x<=k;x++){
  if(Math.max(Math.abs(x),Math.abs(z))!==k)continue
  let j=center+z*W+x
  if(costs[j]&&canTrace(p,[X(j),Z(j)]))return attach(j,[p])
 }
 // Use a finer local search only if the anchor lies in a tight space. The
 // player can walk out through a real gate without cutting through its fence.
 const R=100,L=2*R+1,M=L*L,mid=R*L+R
 const prev=new Int32Array(M).fill(-2),q=new Int32Array(M)
 const pt=j=>[p[0]+(j%L-R)*.58,p[1]+(Math.floor(j/L)-R)*.58]
 let head=0,tail=0
 q[tail++]=mid;prev[mid]=-1
 const moves=[1,-1,L,-L,L+1,L-1,-L-1,-L+1]
 while(head<tail){
  const i=q[head++],a=pt(i),g=gridPoint(...a)
  if(costs[g]&&canTrace(a,[X(g),Z(g)])){
   const path=[]
   for(let t=i;t>=0;t=prev[t])path.push(pt(t))
   return attach(g,path.reverse())
  }
  if(i<L||i>=M-L||i%L===0||i%L===L-1)continue
  for(const offset of moves){
   let j=i+offset
   if(prev[j]!==-2)continue
   const b=pt(j)
   if(!walkable(...b)){prev[j]=-3;continue}
   if(!canTrace(a,b))continue
   prev[j]=i;q[tail++]=j
  }
 }
 return null
}
const offsets=[1,-1,W,-W,W+1,W-1,-W-1,-W+1]
export function pathfind(a,b,test=walkable){
 walkable=test
 if(!costs)makeGrid()
 if(Math.hypot(a[0]-b[0],a[1]-b[1])<22&&canTrace(a,b))return [a,b]
 const from=snap(a),to=snap(b)
 if(!from||!to){console.warn("start or goal blocked",a,b);return null}
 const start=from.grid,goal=to.grid
 let prev=new Int32Array(N),distance=new Int32Array(N).fill(2147483647),done=new Uint8Array(N)
 let heap=[0],weight=[0]
 function insert(j,cost){
  let i=heap.length
  while(i>1&&weight[i>>1]>cost){heap[i]=heap[i>>1];weight[i]=weight[i>>1];i>>=1}
  heap[i]=j;weight[i]=cost
 }
 function take(){
  let j=heap[1],v=heap.pop(),w=weight.pop(),i=1
  if(heap.length>1){
   while(i*2<heap.length){
    let k=i*2;if(k+1<heap.length&&weight[k+1]<weight[k])k++
    if(weight[k]>=w)break
    heap[i]=heap[k];weight[i]=weight[k];i=k
   }
   heap[i]=v;weight[i]=w
  }
  return j
 }
 const gx=goal%W,gz=Math.floor(goal/W)
 distance[start]=0;prev[start]=-1;insert(start,0)
 while(heap.length>1){
  let i=take()
  if(done[i])continue
  if(i===goal)break
  done[i]=1
  for(let k=0;k<8;k++){
   let j=i+offsets[k]
   if(!costs[j]||done[j]||Math.abs(heights[i]-heights[j])>(k<4?.72:.92))continue
   if(k>3){
    let side=offsets[k]>0?W:-W
    if(!costs[i+side]||!costs[j-side])continue
   }
   const v=distance[i]+costs[j]*(k<4?10:14)
   if(v>=distance[j])continue
   const a=X(i),b=Z(i)
   if((heights[i]>0||heights[j]>0||
       (a>-141&&a<-98&&b>100&&b<142)||
       (a>465&&a<510&&b>266&&b<312)||
       (Math.abs(a)<56&&b>-103&&b<44))&&!canTrace([a,b],[X(j),Z(j)]))continue
   distance[j]=v;prev[j]=i
   let dx=Math.abs(j%W-gx),dz=Math.abs(Math.floor(j/W)-gz)
   insert(j,v+Math.max(dx,dz)*100+Math.min(dx,dz)*40)
  }
 }
 if(distance[goal]===2147483647){console.warn("disconnected",start,goal);return null}
 let raw=[...to.path]
 for(let j=goal;j>=0;j=prev[j])raw.push([X(j),Z(j)])
 raw.push(...[...from.path].reverse());raw.reverse()
 let points=[a]
 for(let i=0;i<raw.length-1;){
  let k=Math.min(raw.length-1,i+8)
  while(k>i&&!canTrace(raw[i],raw[k]))k--
  if(k===i){console.warn("Invalid edge",raw[i],raw[i+1]);return null}
  points.push(raw[k]);i=k
 }
 return points
}
function initArrows(){
 const s=new T.Shape()
 s.moveTo(0,.56);s.lineTo(.68,-.15);s.lineTo(.68,-.52);s.lineTo(0,.12);s.lineTo(-.68,-.52);s.lineTo(-.68,-.15);s.closePath()
 const g=new T.ExtrudeGeometry(s,{depth:.063,bevelEnabled:false}).rotateX(-PI/2)
 arrows=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0x008b83}),42)
 arrows.frustumCulled=false;arrows.count=0;scene.add(arrows)
}
export function stopRoute(){
 route.points=[];route.goal=-1;route.length=0
 $('#navigator').hidden=true
 if(arrows)arrows.count=0
}
let lastUpdate=-1
export function guideTo(p,i,safe,toast,target=places[i].slice(1,3)){
 let pts=pathfind([p.x,p.z],target,safe)
 if(!pts){
  stopRoute();toast('附近没有连通步道，请先移到开阔处');return
 }
 if(!arrows)initArrows()
 route.points=pts;route.goal=i;lastUpdate=-1
 $('#navigator').hidden=false;$('#destination').textContent=places[i][0]
 updateRoute(p,0,toast)
}
export function updateRoute(p,time,toast){
 if(route.goal<0||time-lastUpdate<.1)return
 lastUpdate=time
 let point=[p.x,p.z],pts=route.points,goal=pts[pts.length-1]
 if(Math.hypot(p.x-goal[0],p.z-goal[1])<3.8){
  toast('已到达 · '+places[route.goal][0]);stopRoute();return
 }
 if(Math.hypot(p.x-pts[1][0],p.z-pts[1][1])>34||!canTrace(point,pts[1])){
  const newRoute=pathfind(point,goal)
  if(newRoute)route.points=pts=newRoute
 }
 while(pts.length>2&&Math.hypot(p.x-pts[1][0],p.z-pts[1][1])<5&&canTrace(point,pts[2]))pts.splice(0,1)
 pts[0]=point
 let heading=Math.atan2(p.x-pts[1][0],p.z-pts[1][1])
 $('#bearing').style.transform='rotate('+(p.yaw-heading)+'rad)'
 const o=new T.Object3D()
 let next=2.1,total=0,count=0
 for(let i=1;i<pts.length;i++){
  let [x,z]=pts[i-1],[u,v]=pts[i],d=Math.hypot(u-x,v-z)
  for(;next<total+d&&count<42;next+=3.4){
   let f=(next-total)/d,a=mix(x,u,f),b=mix(z,v,f)
   o.position.set(a,floorAt(a,b)+.19,b)
   o.rotation.y=Math.atan2(x-u,z-v)
   o.updateMatrix();arrows.setMatrixAt(count++,o.matrix)
  }
  total+=d
 }
 arrows.count=count;arrows.instanceMatrix.needsUpdate=true
 route.length=total
 $('#distance').textContent='约 '+Math.ceil(total)+' m'
}
