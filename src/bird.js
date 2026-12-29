import {T,plan,PI,sin,cos,color,vec,clamp,cull,islandView,scene,renderer} from './core.js'
import {places,mapLabels} from './places.js'
import {newWalk} from './district.js'
import {overheadLight,timeOfDay} from './sky.js'
import {switchLights} from './street.js'
import {updateWoods} from './woodland.js'
import {updateGrass} from './meadow.js'

const $=s=>document.querySelector(s),pi=PI
// plan.py rotates map axes by -27.45 degrees about the local origin.
const northAngle=27.45*pi/180
const preferred=[...newWalk,2,1,3,9,10,4,14,12,6,7,8,5,29,11,16,48,39,15,41,42,43,44]
const heights={1:51,2:24,3:22,12:34,30:34,31:39,32:39,33:14,34:15,35:24,36:18,37:50,38:14,50:63}
const svg=name=>document.createElementNS('http://www.w3.org/2000/svg',name)
const hit=(a,b)=>a.left<b.right+4&&a.right>b.left-4&&a.top<b.bottom+4&&a.bottom>b.top-4
const point=([x,y],r)=>({left:x-r,right:x+r,top:y-r,bottom:y+r})

export function createBird({player,pause,resume,choose,flat}){
 const cam=new T.OrthographicCamera(-1,1,1,-1,1,8000)
 const sheet=$('#birdMap'),plane=$('#birdPlane'),leads=$('#birdLeads'),pins=$('#birdPins')
 const layers=sheet.querySelectorAll('[data-layer]')
 let x,z,yaw,pitch,scale,base,level,layer='all',dirty=false,measure=true,compact,held=false
 let reserved=[],px=0,py=0
 // Capture pin sizes on first display. Later frames only change transforms.
 const idx=i=>preferred.includes(i)?preferred.indexOf(i):100+i
 const labels=mapLabels.slice().sort(([i],[j])=>idx(i)-idx(j)).map(([id,u,v])=>{
  const fresh=newWalk.includes(id),b=document.createElement('button'),g=svg('g'),line=svg('path'),dot=svg('circle')
  b.textContent=places[id][7];b.title=places[id][0];b.dataset.site=id
  b.setAttribute('aria-label','前往'+b.title)
  if(fresh){b.className='new';g.setAttribute('class','new')}
  dot.setAttribute('r',fresh?'3.2':'2.3')
  g.append(line,dot);leads.append(g);pins.append(b)
  b.onclick=e=>{if(!held||!e.detail){close(false);choose(id)}}
  return {b,g,line,dot,id,pos:vec(u,heights[id]??(id>=57?17:9),v),fresh}
 })
 function dimensions(){
  compact=innerWidth<=820||innerHeight<=555
  for(const {b} of labels)b.hidden=false
  for(const row of labels){row.w=row.b.offsetWidth;row.h=row.b.offsetHeight}
  reserved=Array.from(sheet.querySelectorAll('.mapTitle,.birdTop,.birdFilter,.birdTools,.birdBottom,#birdHint,#birdOSM'),n=>n.getBoundingClientRect())
  measure=false
 }
 function project(p){
  const q=p.clone().project(cam)
  return [Math.round((q.x+1)*innerWidth*.5),Math.round((1-q.y)*innerHeight*.5)]
 }
 function layout(){
  if(measure)dimensions()
  const box=reserved.slice(),here=project(vec(px,1,py))
  $('#hereDot').hidden=layer==='none'
  $('#hereDot').style.left=here[0]+'px';$('#hereDot').style.top=here[1]+'px'
  box.push(point(here,9))
  const active=[],markers=[],lines=[]
  for(const row of labels){
   row.b.hidden=true;row.g.style.display='none'
   if(layer==='none'||!row.fresh&&(layer==='new'||level<1.58&&!preferred.includes(row.id)||compact&&level<1.12&&idx(row.id)>17))continue
   const pos=project(row.pos)
   if(pos[0]<2||pos[0]>innerWidth-2||pos[1]<2||pos[1]>innerHeight-2)continue
   active.push([row,...pos])
   if(row.fresh)markers.push({...point(pos,3),id:row.id})
  }
  const side=compact?6:12
  for(const [{b,g,line,dot,w,h,fresh,id},u,v] of active){
   const avoid=box.concat(markers.filter(dot=>dot.id!==id),lines)
   const face=u>innerWidth*.5?1:-1
   let choices=[[0,-h*.5-11],[face*(w*.5+14),0],[-face*(w*.5+14),0],[0,h*.5+11]]
   if(fresh||level>1.35){
    for(let n=0;n<(fresh?5:1);n++){
     for(let sign of [-1,1]){
      const step=h+6
      choices.push([face*(w*.5+13),sign*step*(n+1)],[-face*(w*.5+13),sign*step*(n+1)],[0,sign*(h*.5+13+step*(n+1))])
     }
    }
   }
   let best=Infinity,rect,anchor
   for(const [dx,dy] of choices){
    const left=Math.round(clamp(u+dx-w*.5,side,innerWidth-w-side)),top=Math.round(clamp(v+dy-h*.5,side,innerHeight-h-side))
    const r={left,right:left+w,top,bottom:top+h}
    if(hit(r,point([u,v],2))||avoid.some(other=>hit(other,r)))continue
    const ax=clamp(u,r.left+6,r.right-6),ay=clamp(v,r.top+5,r.bottom-5)
    let cost=Math.hypot(u-ax,v-ay)+Math.abs(dx)*.093+(dy>0?2:0)
    // Prefer leaders that never cross a neighbouring caption.
    for(let d=.22;d<1;d+=.21){
     const test=point([ax+(u-ax)*d,ay+(v-ay)*d],0)
     if(avoid.some(other=>hit(other,test))){cost+=48;break}
    }
    if(cost<best){best=cost;rect=r;anchor=[ax,ay]}
   }
   if(!rect||!fresh&&best>44)continue
   box.push(rect)
   if(fresh)for(let d=.1;d<1;d+=.14)lines.push(point([u+(anchor[0]-u)*d,v+(anchor[1]-v)*d],1))
   b.hidden=false;b.style.left=rect.left+'px';b.style.top=rect.top+'px'
   g.style.display='';dot.setAttribute('cx',u);dot.setAttribute('cy',v)
   line.setAttribute('d','M'+u+' '+v+'L'+anchor.join(' '))
  }
  const angle=Math.atan2(sin(yaw-northAngle),cos(yaw-northAngle)*sin(pitch))
  $('#birdReset span').style.transform='rotate('+angle+'rad)'
  $('#birdOut').disabled=level<=.601;$('#birdIn').disabled=level>=9.99
 }
 function draw(){
  if(!dirty||sheet.hidden)return
  dirty=false
  scale=base*level
  const w=innerWidth/(2*scale),h=innerHeight/(2*scale)
  Object.assign(cam,{left:-w,right:w,top:h,bottom:-h})
  cam.position.set(x+cos(pitch)*sin(yaw)*3200,sin(pitch)*3200,z+cos(pitch)*cos(yaw)*3200)
  cam.lookAt(x,0,z);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  cull(scale)
  renderer.render(scene,cam)
  layout()
 }
 function invalidate(){
  x=clamp(x,-790,695);z=clamp(z,-540,1240)
  dirty=true
 }
 function fit(north=false){
  const portrait=innerHeight>innerWidth*1.12
  yaw=north?northAngle:portrait?-.075:-.42
  pitch=north?1.09:portrait?1.1:.635
  // Use the projected hull to center the actual campus instead of its bounding box.
  const U=[],V=[]
  for(let [a,b] of plan.boundary){
   U.push(a*cos(yaw)-b*sin(yaw))
   V.push(a*sin(yaw)+b*cos(yaw))
  }
  const du=Math.max(...U)-Math.min(...U),dv=Math.max(...V)-Math.min(...V)
  const inset=portrait?171:innerHeight<=555?65:96
  base=Math.min((innerWidth-(portrait?21:108))/du,(innerHeight-inset)/(dv*sin(pitch)+61))
  level=1
  const u=(Math.max(...U)+Math.min(...U))*.5,v=(Math.max(...V)+Math.min(...V))*.5-(portrait?26:4)/(base*sin(pitch))
  x=u*cos(yaw)+v*sin(yaw);z=v*cos(yaw)-u*sin(yaw)
  invalidate()
 }
 function offset(mx,my){
  const u=mx/(base*level),v=my/(sin(pitch)*base*level)
  return [u*cos(yaw)+v*sin(yaw),v*cos(yaw)-u*sin(yaw)]
 }
 function orbit(angle,tilt=0){yaw+=angle;pitch=clamp(pitch+tilt,.36,1.46);invalidate()}
 function zoom(r,atX=innerWidth/2,atY=innerHeight/2,angle=0){
  const mx=atX-innerWidth*.5,my=atY-innerHeight*.5
  const [u,v]=offset(mx,my)
  level=clamp(level*r,.6,10);yaw+=angle
  const [a,b]=offset(mx,my)
  x+=u-a;z+=v-b;invalidate()
 }
 function move(dx,dy){const [a,b]=offset(dx,dy);x-=a;z-=b;invalidate()}
 function selectLayer(value){
  layer=value
  for(const b of layers)b.setAttribute('aria-pressed',String(value===b.dataset.layer))
  invalidate()
 }
 const touches=new Map()
 let orbiting=false,travel=0
 function open(){
  if(!sheet.hidden)return
  pause();px=player.x;py=player.z
  sheet.hidden=false;document.body.classList.add('bird')
  measure=true;held=false;travel=0
  timeOfDay(0);overheadLight(true);switchLights();updateGrass(true);updateWoods(true)
  islandView(true);scene.background=color('#e2eae5')
  fit();selectLayer('all')
  plane.focus({preventScroll:true});draw()
 }
 function close(restore=true){
  if(sheet.hidden)return
  sheet.hidden=true;document.body.classList.remove('bird')
  touches.clear();plane.classList.remove('drag')
  islandView(false);overheadLight(false);scene.background=null
  resume(restore)
 }
 function keys(k){
  switch(k){
   case 'KeyO':case 'Escape':close();break
   case 'KeyM':close(false);flat();break
   case 'ArrowLeft':orbit(-pi/20);break
   case 'ArrowRight':orbit(pi/20);break
   case 'ArrowUp':orbit(0,.09);break
   case 'ArrowDown':orbit(0,-.09);break
   case 'NumpadAdd':case 'Equal':zoom(1.25);break
   case 'NumpadSubtract':case 'Minus':zoom(.8);break
   case 'Home':fit();break
   default:return false
  }
  return true
 }
 for(const b of layers)b.onclick=()=>selectLayer(b.dataset.layer)
 $('#birdReset').onclick=()=>fit(true)
 $('#birdFit').onclick=()=>fit()
 $('#birdHere').onclick=()=>{x=px;z=py;level=clamp(1.64/base,2,9);invalidate()}
 $('#birdCW').onclick=()=>orbit(pi/8)
 $('#birdCCW').onclick=()=>orbit(-pi/8)
 $('#birdIn').onclick=()=>zoom(1.45)
 $('#birdOut').onclick=()=>zoom(1/1.45)
 $('#leaveBird').onclick=()=>close()
 $('#flatButton').onclick=()=>keys('KeyM')
 plane.oncontextmenu=e=>e.preventDefault()
 plane.addEventListener('wheel',e=>{
  e.preventDefault()
  zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-230,230)*.0025),e.clientX,e.clientY)
 },{passive:false})
 plane.onpointerdown=e=>{
  if(!touches.size){held=false;travel=0;orbiting=e.button!==0||e.shiftKey}
  else held=true
  touches.set(e.pointerId,[e.clientX,e.clientY])
  if(!e.target.closest('button'))plane.setPointerCapture(e.pointerId)
 }
 plane.onpointermove=e=>{
  const first=touches.get(e.pointerId);if(!first)return
  const a=e.clientX,b=e.clientY,dx=a-first[0],dy=b-first[1]
  const other=[...touches.values()].find(p=>p!==first)
  travel+=Math.hypot(dx,dy)
  if(travel>5&&!held){held=true;plane.setPointerCapture(e.pointerId)}
  if(!held)return
  if(other){
   let u=other[0],v=other[1],d=Math.hypot(first[0]-u,first[1]-v)
   if(d>5)zoom(Math.hypot(a-u,b-v)/d,(u+a)/2,(v+b)/2,Math.atan2(b-v,a-u)-Math.atan2(first[1]-v,first[0]-u))
   move(dx/2,dy/2)
  }else if(orbiting)orbit(dx*.006,dy*.005)
  else move(dx,dy)
  touches.set(e.pointerId,[a,b])
  plane.classList.add('drag')
 }
 function finish(e){
  touches.delete(e.pointerId)
  if(!touches.size)plane.classList.remove('drag')
 }
 window.addEventListener('pointerup',finish)
 window.addEventListener('pointercancel',finish)
 window.addEventListener('blur',()=>{touches.clear();plane.classList.remove('drag')})
 window.addEventListener('resize',()=>{if(!sheet.hidden){measure=true;fit()}})
 return {get active(){return !sheet.hidden},open,close,keys,draw}
}
