// World-space animals. The guide and the first-person walk share these actors.
// Nothing is downloaded at run time, including the coat patterns and portraits.
import {scene,camera,vec,clamp,sin,cos,mix,lit,PI} from './core.js'
import {lightMode,closeFocus} from './photography.js'
import {floorAt} from './plaza.js'
import {buildCat} from './feline-rig.js'
import {pawShadow} from './paw-shadow.js'
import {createFlock} from './lake-geese.js'
import {ease} from './silhouette.js'
import profiles from './animals.json'
import portraits from './portraits.json'
const $=s=>document.querySelector(s)
const wrap=a=>Math.atan2(sin(a),cos(a))
const follow=(a,b,k)=>a+wrap(b-a)*k
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
function place(a,u){
 const [x,z,r,h,w]=a.profile.track
 const dx=r*sin(u),dz=-h*cos(u)
 a.point.x=x+dx*cos(w)-dz*sin(w)
 a.point.z=z+dx*sin(w)+dz*cos(w)
 a.point.y=floorAt(a.point.x,a.point.z)
 a.heading=w+Math.atan2(h*sin(u),r*cos(u))
 a.u=u
}
function reset(actor){
 Object.assign(actor,{time:0,u:0,heading:0,distance:0,speed:0,turn:0,yaw:0,tilt:0,attention:0,hello:-10,response:0,sit:0})
 if(!actor.profile.water)place(actor,0)
}
function advance(a,dt,eye,watching){
 const p=a.profile,t=a.time+=dt,[,,r,h]=p.track
 const near=distance(a.point,eye)
 // Each cat has a different cadence. A shy cat walks on when approached.
 const cycle=11.36+(p.seed%11)*.239
 const segment=(t+.38*sin(.427*t))%cycle
 const gait=ease(2.19,3.04,segment)*ease(cycle-2.59,cycle-3.59,segment)
 const startle=watching?0:ease(1.23+p.shy*1.29,.5,near)*ease(4.3,1.8,eye.y-a.point.y)
 const idle=segment<cycle*.5?segment:segment-cycle
 const rest=t>5?ease(-2.27,-1.21,idle)*ease(1.94,.87,idle):0
 a.sit=mix(a.sit,rest*(1-startle),1-Math.exp(-dt*10.83))
 const elapsed=t-a.hello
 a.response=ease(.05,.34+p.shy*.24,elapsed)*ease(3.77-p.shy,2.99-p.shy,elapsed)
 const target=p.pace*Math.max((1-a.response)*gait*(1+.102*sin(t*2.49)),startle*(1.32+.68*p.shy))*ease(.74,.06,a.sit)
 a.speed=mix(a.speed,target,1-Math.exp(-dt*6.1))
 const ds=a.speed*dt
 const curvature=u=>Math.hypot(r*cos(u),h*sin(u))
 const old=a.heading
 place(a,a.u+ds/curvature(a.u+.5*ds/curvature(a.u)))
 a.distance+=ds
 if(dt>0)a.turn=mix(a.turn,clamp(wrap(a.heading-old)/dt,-.96,.96),1-Math.exp(-dt*5))
}
function pose(a,dt,watching){
 const p=a.profile,eye=camera.position,t=a.time
 const near=distance(eye,a.point),look=wrap(a.heading-Math.atan2(eye.z-a.point.z,eye.x-a.point.x))
 const slow=1-ease(.04,.41,a.speed)
 const attend=(watching?.94:ease(5.1,1.11,near))*(.29+.71*slow)*ease(2.68,1.39,Math.abs(look))
 const vertical=Math.atan2(eye.y-a.point.y-.28*p.scale,Math.max(.24,near-.1))
 const interest=clamp(Math.max(a.response,attend*(1-.64*ease(.45,.95,sin(t*1.05-1.42)))),0,1)
 const wander=.19*sin(t*1.23)+.23*sin(.47*t+p.seed)
 const yaw=mix(wander*(.31+.69*slow)-a.turn*.32,clamp(look*1.07,-1.07,1.07),interest)
 const tilt=mix(-.073+.084*sin(t*.81+p.seed)-.32*ease(.64,.99,sin(1.31*t+.1))*slow,clamp(vertical+.163*a.response,-.23,.53),interest)
 const k=dt>0&&t>dt?1-Math.exp(-dt*6):1
 a.attention=mix(a.attention,interest,k)
 a.yaw=mix(a.yaw,yaw,k);a.tilt=mix(a.tilt,tilt,k)
 const detail=near<6.7
 const cat=a.cat
 cat.model.position.copy(a.point);cat.model.rotation.y=-a.heading
 cat.update({...a,near:detail,night:lit.value})
 a.shadow(t,detail)
}
function releaseCat(a){
 if(!a.cat)return
 const root=a.cat.model,geometries=new Set(),bones=new Set()
 root.removeFromParent()
 root.traverse(o=>{
  // Sphere primitives, the projection plane and most materials are shared.
  if(o.geometry?.type==='BufferGeometry')geometries.add(o.geometry)
  if(o.skeleton)bones.add(o.skeleton)
  if(o.material?.map?.isCanvasTexture){o.material.map.dispose();o.material.dispose()}
 })
 for(const g of geometries)g.dispose()
 for(const b of bones)b.dispose()
 a.cat=null;a.shadow=null
}
function indexEntry(p,observe){
 const b=document.createElement('button')
 b.type='button';b.dataset.animal=p.id
 const pic=document.createElement('img')
 if(portraits[p.id])pic.src=portraits[p.id]
 pic.alt=''
 const cap=document.createElement('span')
 const title=document.createElement('strong');title.textContent=p.name
 const sub=document.createElement('small');sub.textContent=p.mark
 const area=document.createElement('span');area.className='animalArea'
 area.textContent=(p.memory?'取景 · ':'')+p.area
 cap.append(title,sub,area);b.append(pic,cap)
 b.title=p.note+'　资料见'+p.source
 b.setAttribute('aria-label',p.name+'，'+p.mark+'，'+area.textContent)
 b.onclick=()=>observe(p.id)
 return b
}
export function createWildlife({player,safe,clearSpot,observe,walk,guide}){
 let active=null,flock=null,age=0,closeBy=null,birdIndex=0
 const shift=vec()
 const group=profiles.map(profile=>{
  const a={profile,point:vec(),cat:null,shadow:null,last:0}
  reset(a);return a
 })
 const geese=group.find(a=>a.profile.water)
 const resident=new Set()
 const orbit={az:0,drag:0,raise:0,zoom:0,amount:0,reframe:0}
 const center=vec()
 function ensure(a,lite){
  if(a.cat&&a.lite&&!lite)releaseCat(a)
  if(!a.cat){
   const cat=buildCat(a.profile,lite)
   a.shadow=pawShadow(cat);a.cat=cat;a.lite=lite
   scene.add(cat.model);resident.add(a)
  }
  a.last=++age
  if(resident.size>2){
   const first=[...resident].filter(b=>b!==a&&b!==active).sort((x,y)=>x.last-y.last)[0]
   if(first){releaseCat(first);resident.delete(first)}
  }
  a.cat.model.visible=true
 }
 function view(id){
  const a=group.find(s=>s.profile.id===id)
  if(!a)return false
  if(active!==a&&a!==closeBy)reset(a)
  active=a
  const p=a.profile
  if(p.water){
   birdIndex=0;shift.set(0,0,0)
   if(!flock)flock=createFlock()
   flock.update(a.time,true)
   a.point.copy(flock.points[0])
  }else ensure(a,lightMode)
  Object.assign(orbit,{az:p.water?-1.31:a.heading+p.camera,drag:0,raise:0,zoom:0,amount:0,reframe:0})
  a.yaw=0;a.tilt=0
  $('#animalName').textContent=p.name
  $('#animalMark').textContent=p.mark
  $('#animalPlace').textContent=(p.memory?'回忆取景 · ':'')+p.area
  $('#animalNote').textContent=p.note
  $('#animalSource').textContent=p.source
  $('#animalNotePanel').hidden=true
  $('#animalInfo').setAttribute('aria-expanded','false')
  $('#animalBar').hidden=false
  $('#animalZoom').setAttribute('aria-pressed','false')
  $('#animalZoom').textContent='近看'
  $('#animalAction').textContent=p.water?'换只鹅':'打招呼'
  $('#animalAction').title=p.water?'跟随另一只鹅 · L':'向它打招呼 · L'
  $('#animalNearby').hidden=true
  for(const b of document.querySelectorAll('[data-animal]'))b.setAttribute('aria-current',String(b.dataset.animal===id))
  document.body.classList.add('watching')
  stand()
  return true
 }
 function stand(){
  if(!active)return
  const a=active,p=a.profile
  let x=-409,z=152
  if(!p.water){
   const dir=orbit.az+orbit.drag
   for(let r of [2.21,1.61,1.21,.84]){
    x=a.point.x+cos(dir)*r;z=a.point.z+sin(dir)*r
    if(safe(x,z))break
   }
  }
  ;[x,z]=clearSpot(x,z)
  const floor=floorAt(x,z),y=floor+1.68
  Object.assign(player,{x,z,y,floor,vy:0,vx:0,vz:0,bob:0,
   yaw:Math.atan2(x-a.point.x,z-a.point.z),
   pitch:Math.atan2(a.point.y+.26-y,Math.hypot(x-a.point.x,z-a.point.z)),
   airborne:false,flying:false})
 }
 function leave(){
  if(!active)return
  stand()
  active=null
  closeFocus.set(0,0)
  document.body.classList.remove('watching')
  $('#animalBar').hidden=true;$('#animalNotePanel').hidden=true
 }
 function updateView(a,dt){
  const p=a.profile,ratio=camera.aspect,water=p.water
  if(!water)orbit.az=follow(orbit.az,a.heading+p.camera,1-Math.exp(-dt*1.93))
  // Reveal the cat's response if the observer was behind it. Any deliberate
  // mouse or touch movement immediately hands the camera back to the player.
  if(orbit.reframe>0){
   const angle=wrap(orbit.az+orbit.drag-a.heading)
   const k=1-Math.exp(-dt*5.6)
   orbit.drag+=(clamp(angle,-.93,.93)-angle)*k
   orbit.raise=mix(orbit.raise,clamp(orbit.raise,-.075,.12),k)
   orbit.reframe-=dt
  }
  const az=orbit.az+orbit.drag
  orbit.amount=mix(orbit.amount,orbit.zoom,1-Math.exp(-dt*8.4))
  const u=orbit.amount
  const scale=p.scale||1
  center.copy(a.point)
  if(water){
   center.y=.365
  }else{
   const centering=.03+.149*u-a.sit*.083*u
   center.x+=cos(a.heading)*centering*scale
   center.z+=sin(a.heading)*centering*scale
   center.y+=(.206+.063*u+a.sit*.036*u)*scale
  }
  const aspect=clamp(1.16/ratio,1,2.7)
  const radius=(water?mix(2.74,1.52,u):mix(1.23,.701,u))*scale*Math.sqrt(aspect)
  const y=(water?.735:mix(p.id==='datou'?.30:.359,.394,u))*scale+orbit.raise*radius
  camera.position.set(center.x+cos(az)*radius,Math.max(a.point.y+.132,a.point.y+y),center.z+sin(az)*radius)
  camera.lookAt(center)
  closeFocus.set(camera.position.distanceTo(center),water?mix(.003,.00581,u):mix(.0047,.0081,u))
  const fov=2*Math.atan(Math.tan((water?17:16.8)*PI/180)*Math.sqrt(aspect))*180/PI
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
 }
 function tick(dt){
  let nearby=null,prev=Infinity
  const eye=active?active.point:player
  const water=active===geese||(player.y<26&&Math.hypot(eye.x+411,eye.z-161)<58)
  if(water){
   if(!flock)flock=createFlock()
   geese.time+=dt;flock.update(geese.time,true)
   shift.multiplyScalar(Math.exp(-dt*4.15))
   geese.point.copy(flock.points[birdIndex]).add(shift)
   if(!active&&player.y<3.6&&Math.min(...flock.points.map(point=>distance(point,eye)))<14)nearby=geese
  }else if(flock&&flock.members[0].model.visible)flock.update(0,false)
  if(active===geese)updateView(geese,dt)
  for(const a of group){
   const p=a.profile
   if(p.water)continue
   const d=distance(a.point,eye),watch=active===a
   if(!watch&&(p.memory||player.y>19||d>29)){
    if(a.cat)a.cat.model.visible=false
    continue
   }
   ensure(a,lightMode||(!watch&&d>6.38))
   advance(a,dt,eye,watch)
   if(watch)updateView(a,dt)
   pose(a,dt,watch)
   if(!active&&d<Math.min(8.6,prev)&&player.y<3.6){nearby=a;prev=d}
  }
  if(nearby!==closeBy){
   closeBy=nearby
   $('#animalNearby').hidden=!nearby
   if(nearby)$('#animalNearby span').textContent='近看'+nearby.profile.name
  }
 }
 function zoom(change){
  orbit.zoom=change===undefined?(orbit.zoom>.5?0:1):clamp(orbit.zoom+change,0,1)
  $('#animalZoom').setAttribute('aria-pressed',String(orbit.zoom>.5))
  $('#animalZoom').textContent=orbit.zoom>.5?'拉远':'近看'
 }
 function rotate(dx,dy){
  if(Math.abs(dx)+Math.abs(dy)>0)orbit.reframe=0
  orbit.drag+=dx*.0047
  orbit.raise=clamp(orbit.raise+dy*.00171,-.28,1.2)
 }
 function next(d){
  if(!active)return
  const items=group.filter(a=>!!a.profile.memory===!!active.profile.memory)
  observe(items[(items.indexOf(active)+d+items.length)%items.length].profile.id)
 }
 function nearby(){
  if(closeBy)observe(closeBy.profile.id)
 }
 function interact(){
  const a=active||closeBy
  if(!a)return
  if(a===geese){
   if(!active){nearby();return}
   birdIndex=(birdIndex+1)%flock.points.length
   shift.copy(geese.point).sub(flock.points[birdIndex])
  }else{a.hello=a.time;if(active)orbit.reframe=.91}
 }
 for(const p of profiles)$(p.memory?'#animalMemories':'#animalList').append(indexEntry(p,observe))
 $('#wildButton').onclick=guide
 $('#animalBack').onclick=walk
 $('#animalNearby').onclick=nearby
 $('#animalPrev').onclick=()=>next(-1)
 $('#animalNext').onclick=()=>next(1)
 $('#animalZoom').onclick=()=>zoom()
 $('#animalAction').onclick=interact
 $('#animalInfo').onclick=()=>{
  const o=$('#animalNotePanel');o.hidden=!o.hidden
  $('#animalInfo').setAttribute('aria-expanded',String(!o.hidden))
 }
 return {get id(){return active?.profile.id},get nearbyId(){return closeBy?.profile.id},
  view,leave,next,nearby,tick,zoom,rotate,interact,
  portrait(){
   if(!active)return null
   const focus=active.profile.water?active.point.clone().setY(.454):active.cat.head.localToWorld(vec(2,1.34,0))
   focus.project(camera)
   return [(focus.x+1)*.5,(1-focus.y)*.5]
  },
  snapshot(){return {id:active?.profile.id,time:active?.time,point:active?.point.toArray(),heading:active?.heading,response:active?.response,birdIndex,
   camera:camera.position.toArray(),orbit:{...orbit},birds:flock?.points.map(p=>p.toArray()),cached:resident.size}}}
}
