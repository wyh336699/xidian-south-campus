import {clouds} from './weather.js'
import {gardenMaterials,skirt} from './garden.js'
import {T,PI,vec,sin,cos,clamp,mix,plan,scene,renderer,camera,canvas,finish,cull,within,isSolid,solids,mobile} from './core.js'
import {plaza,animatePlaza,floorAt} from './plaza.js'
import {buildings} from './buildings.js'
import {plantBalconies} from './balconies.js'
import {treesAndBeds,trees} from './trees.js'
import {details} from './details.js'
import {street,switchLights} from './street.js'
import {inWater,plot,finishTerrain} from './grounds.js'
import {updateGrass} from './meadow.js'
import {atmosphere,updateSky,timeOfDay} from './sky.js'
import {buildMap,minimap,fullMap} from './map.js'
import {guideTo,route,stopRoute,updateRoute,pathfind} from './route.js'
import {places,nearest} from './places.js'
import {projectById,newWalk,surveyViews} from './district.js'
import {probeAround,reflectWater,opticsReset} from './reflections.js'
import {buildWoods,updateWoods,forestStats} from './woodland.js'
import {loaded} from './surfaces.js'
import {wet} from './optics.js'
import {photograph,frameStats,lightMode,highAvailable} from './photography.js'
import {mouseLook} from './mouse.js'
import {createBird} from './bird.js'
import {createWildlife} from './wildlife.js'
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
const keys=new Set(),touch={x:0,z:0,y:0}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const coarse=matchMedia('(pointer:coarse)').matches
const dialogs=[$('#atlas'),$('#helpPanel'),$('#vrPanel'),$('#animalGuide')],air=$('#reality'),hud=$('#hud')
const player={x:0,z:0,y:1.68,vx:0,vz:0,vy:0,yaw:0,pitch:0,flying:false,floor:0,airborne:false,bob:0}
let time=0,tod=0,toastID,quietID,drag=null,joystick=null,frame=null,ready=false,flyLast=[0,0],mouse
let bird,wildlife,returnHover=false,crouch=false,lower=0
let targetFov=58,baseFov=58,nearestId=0,hz=0,perfTime=0,frameCount=0
const safe=(x,z,r=.4)=> (within(x,z)||x>=535&&x<607&&z>38&&z<121)&&!isSolid(x,z,r)&&!inWater(x,z)
function clearInput(){
 keys.clear();touch.x=touch.y=touch.z=0;drag=null;joystick=null
 player.vx=player.vz=0;$('#pad i').style.transform=''
}
const paused=()=>dialogs.some(d=>d.open)||!!frame||bird?.active
function release(){mouse.stop()}
function toast(message,ms=2100){
 const o=$('#toast');o.textContent=message;o.classList.add('show')
 clearTimeout(toastID);toastID=setTimeout(()=>o.classList.remove('show'),ms)
}
function hint(show=true,ms=4000){
 clearTimeout(quietID)
 if(show)$('#guide').classList.remove('quiet')
 quietID=setTimeout(()=>$('#guide').classList.add('quiet'),ms)
}
function resize(){
 const ar=innerWidth/innerHeight
 baseFov=ar<1?74:ar<1.4?65:58;targetFov=baseFov
 camera.aspect=ar;camera.fov=baseFov;camera.updateProjectionMatrix()
 const maxArea=lightMode?(mobile?1140000:2100000):mobile?1700000:4400000
 renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.55:2,Math.sqrt(maxArea/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight,false)
}
function look(dx,dy){
 if(wildlife?.id){wildlife.rotate(dx,dy);return}
 const sens=(coarse?.0042:.00235)*(camera.fov/58)
 player.yaw-=dx*sens;player.pitch=clamp(player.pitch-dy*sens,-1.475,1.475)
}
function clearSpot(x,z){
 if(safe(x,z))return [x,z]
 for(let r=.8;r<92;r+=.85)for(let j=0;j<32;j++){
  const a=x+r*sin(j*.19635),b=z+r*cos(j*.19635)
  if(safe(a,b))return [a,b]
 }
 return safe(...flyLast)?[...flyLast]:places[0].slice(1,3)
}
function modeUI(){
 const f=player.flying
 $('#fly use').setAttribute('href',f?'#walk':'#flight')
 $('#fly span').textContent=f?'返回步行':'自由飞行'
 $('#jumpButton').textContent=f?'上升':'跳跃';$('#downButton').hidden=!f
 $('#jumpTip').innerHTML=f?'<kbd>Q</kbd><kbd>E</kbd> 升降':'<kbd>空格</kbd> 跳跃'
}
function toggleFly(){
 resumeWalk(false)
 if(step>=0&&overview){toggleOverview();return}
 stopRoute()
 const p=player;p.flying=!p.flying
 clearInput();p.airborne=false;p.vy=0
 if(p.flying){
  flyLast=[p.x,p.z];p.y=Math.max(p.y,49);p.pitch=-.41
  toast(coarse?'飞行中，点右侧按钮升降':'自由飞行　Q 下降 · E 上升 · F 落地')
 }else{
  ;[p.x,p.z]=clearSpot(p.x,p.z)
  p.floor=floorAt(p.x,p.z);p.y=1.68+p.floor;p.pitch=.06;toast('已回到地面')
 }
 modeUI();hint()
}
function openDialog(d,recent=false){
 if(d.open){d.close();return}
 if(!paused())returnHover=mouse.free
 release();dialogs.forEach(o=>o.close())
 if(d===dialogs[0]){
  if(recent)walkChoice(false)
 }else if(d===dialogs[2]){
  d.classList.toggle('nearMuseum',nearestId===29||nearestId===3)
 }else if(d===dialogs[1]){
  $('#materials').href='建模资料.html?spot='+nearestId+'&view='+places[nearestId][6]
 }
 d.showModal()
 if(d===dialogs[0])fullMap(player.x,player.z,player.yaw,nearestId,recent)
}
let onFoot=false
function walkChoice(bool){
 onFoot=bool
 $('#warp').classList.toggle('current',!bool)
 $('#onfoot').classList.toggle('current',bool)
 $('#atlas header p').textContent=bool?'选择目的地后，沿地面箭头步行。':'点选地点前往，拖动平移，滚轮或双指缩放。'
}
let step=-1,overview=false,eye=null
function toggleOverview(){
 if(step<0)return
 overview=!overview
 tour(step)
}
function aimAt(id){
 const [cx,cz,h,u,v,a]=surveyViews[id]
 // Keep the long side in frame on a portrait display, even close to the boundary.
 const d=clamp(.64/(camera.aspect*Math.tan(camera.fov*PI/360)),1,2.15)
 const x=clamp(u+(cx-u)*d,-780,664),z=clamp(v+(cz-v)*d,-540,1200)
 const y=a+Math.sqrt(Math.max((h-a)**2,((cx-u)**2+(cz-v)**2+(h-a)**2)*d*d-(x-u)**2-(z-v)**2))
 flyLast=[player.x,player.z];eye=[x,z,y]
 Object.assign(player,{x,z,y,flying:true,yaw:Math.atan2(x-u,z-v),pitch:Math.atan2(a-y,Math.hypot(x-u,z-v))})
}
function endTour(){
 step=-1;overview=false;eye=null
 $('#tour').hidden=true
 document.body.classList.remove('touring')
}
function tour(j){
 if(j>=newWalk.length){endTour();toast('已看完全部 '+newWalk.length+' 处新建地标');return}
 step=(j+newWalk.length)%newWalk.length
 const id=newWalk[step],p=projectById.get(id)
 visit(id,false,true)
 $('#tourLook').textContent=overview?'回地面':'看全貌'
 $('#tourLook').setAttribute('aria-pressed',String(overview))
 $('#tourMeta').textContent='地标导览  '+(step+1)+' / '+newWalk.length+'   ·   '+p.date
 $('#tourStop').textContent=places[id][0]
 $('#tourSource').href=p.url;$('#tourSource').title=p.note
 $('#tourNext').textContent=step===newWalk.length-1?'完成':'下一站 ›'
 $('#tour').hidden=false;$('#toast').classList.remove('show')
 document.body.classList.add('touring')
}
function choose(i,recent=false){
 resumeWalk(false)
 if(!onFoot){
  if(recent&&newWalk.includes(i))tour(newWalk.indexOf(i))
  else visit(i)
  return
 }
 endTour()
 dialogs[0].close()
 if(returnHover)mouse.resume()
 if(player.flying)toggleFly()
 guideTo(player,i,safe,toast,standingSpot(i))
}
function standingSpot(i){
 return i===0&&camera.aspect<1.42?[-7,-136]:clearSpot(places[i][1],places[i][2])
}
function visit(i,announce=true,inTour=false){
 resumeWalk(false)
 if(!inTour)endTour()
 stopRoute()
 if(dialogs[0].open&&returnHover)mouse.resume()
 dialogs.forEach(o=>o.close());clearInput()
 let [name,x,z,u,v,pitch]=places[i]
 ;[x,z]=standingSpot(i)
 if(i===0&&camera.aspect<1.42)pitch=.13
 Object.assign(player,{x,z,floor:floorAt(x,z),y:floorAt(x,z)+1.68,vy:0,bob:0,
  yaw:Math.atan2(x-u,z-v),pitch,airborne:false,flying:false})
 targetFov=baseFov;camera.fov=targetFov;camera.updateProjectionMatrix()
 if(inTour&&overview)aimAt(i)
 else eye=null
 nearestId=i;modeUI()
 if(announce)toast('已到达 · '+name)
 render(0)
}
function observe(id){
 if(!wildlife.view(id))return false
 endTour();stopRoute()
 dialogs.forEach(o=>o.close());clearInput()
 crouch=false;lower=0;targetFov=baseFov
 modeUI();mouse.resume()
 $('#toast').classList.remove('show')
 render(0)
 return true
}
function resumeWalk(announce=true){
 crouch=false;lower=0
 if(!wildlife?.id)return
 wildlife.leave()
 camera.fov=targetFov=baseFov;camera.updateProjectionMatrix()
 clearInput();modeUI();mouse.resume()
 if(announce){hint();toast(coarse?'已回到步行视角':'已回到步行视角　X 蹲下 · C 小动物',2200)}
}
function jump(){
 if(!player.flying&&!player.airborne){player.vy=4.6;player.airborne=true}
}
function move(dt){
 if(wildlife?.id){
  wildlife.rotate((keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*320,(keys.has('ArrowUp')-keys.has('ArrowDown'))*dt*350)
  return
 }
 const p=player,f=p.flying
 lower=mix(lower,crouch&&!f&&!p.airborne?1.16:0,1-Math.exp(-dt*9.37))
 let tx=+keys.has('KeyD')-keys.has('KeyA')+touch.x,tz=+keys.has('KeyW')-keys.has('KeyS')-touch.z
 let len=Math.max(1,Math.hypot(tx,tz)),run=keys.has('ShiftLeft')||keys.has('ShiftRight')||Math.hypot(touch.x,touch.z)>.85
 const speed=(f?run?74:23:run?9.6:3.65)/len
 let d=1-Math.exp(-dt*15)
 p.vx=mix(p.vx,(tx*cos(p.yaw)-tz*sin(p.yaw))*speed,d)
 p.vz=mix(p.vz,(-tz*cos(p.yaw)-tx*sin(p.yaw))*speed,d)
 p.yaw+=(keys.has('ArrowLeft')-keys.has('ArrowRight'))*1.64*dt
 p.pitch=clamp(p.pitch+(keys.has('ArrowUp')-keys.has('ArrowDown'))*1.33*dt,-1.475,1.475)
 if(f){
  p.x=clamp(p.x+dt*p.vx,-780,664);p.z=clamp(p.z+dt*p.vz,-540,1200)
  let vertical=+(keys.has('KeyE')||keys.has('Space'))-keys.has('KeyQ')+touch.y
  p.y=clamp(p.y+vertical*dt*(run?48:16),2.3,440)
  return
 }
 let n=Math.max(1,Math.ceil(Math.hypot(p.vx,p.vz)*dt/.18))
 for(let k=0;k<n;k++){
  let x=p.x+p.vx*dt/n,z=p.z+p.vz*dt/n
  if(safe(x,p.z)&&floorAt(x,p.z)-p.floor<.39)p.x=x
  if(safe(p.x,z)&&floorAt(p.x,z)-p.floor<.39)p.z=z
  p.floor=floorAt(p.x,p.z)
 }
 let aim=p.floor+1.68
 if(p.airborne||p.y-aim>.66){
  p.vy-=11.5*dt;p.y+=p.vy*dt;p.airborne=true
  if(p.y<=aim){p.y=aim;p.airborne=false;p.vy=0}
 }else{
  // Stop interpolating when the eye has settled. Restoring a stationary
  // camera from the map should not introduce any floating-point drift.
  const offset=aim-p.y
  p.y=Math.abs(offset)<1e-8?aim:p.y+offset*(1-Math.exp(-dt*20))
 }
 let v=clamp(Math.hypot(p.vx,p.vz)*.32,0,1)
 if(!reduced&&!p.airborne)p.bob+=dt*(run?15:10)*v
}
function render(dt){
 const p=player
 let bob=(reduced||p.airborne||p.flying)?0:sin(p.bob)*.027*clamp(Math.hypot(p.vx,p.vz)/3,0,1)
 camera.position.set(p.x,p.y+bob-lower,p.z)
 camera.rotation.set(p.pitch,p.yaw,0,'YXZ')
 if(!wildlife?.id&&Math.abs(camera.fov-targetFov)>.025){camera.fov=mix(camera.fov,targetFov,1-Math.exp(-dt*13));camera.updateProjectionMatrix()}
 wildlife?.tick(dt)
 updateGrass();updateWoods();updateSky(time);animatePlaza(time);cull()
 probeAround();reflectWater();photograph()
 nearestId=step>=0&&overview&&eye&&Math.hypot(p.x-eye[0],p.z-eye[1],p.y-eye[2])<20?
  newWalk[step]:nearest(p.x,p.z)
 updateRoute(p,time,toast)
 minimap(p.x,p.z,p.yaw,time,nearestId)
}
function changeSurface(value,announce=true){
 wet.value=value?1:0
 $('#groundDry').setAttribute('aria-pressed',String(!value))
 $('#groundWet').setAttribute('aria-pressed',String(!!value))
 if(announce)toast(value?'雨后 · 路面湿润':'晴天 · 路面干燥',1400)
}
function lightControls(){
 const hi=$('#modeHigh'),lo=$('#modeLite')
 hi.disabled=!highAvailable
 hi.setAttribute('aria-pressed',String(!lightMode))
 lo.setAttribute('aria-pressed',String(lightMode))
 $('#qualityMessage').textContent=lightMode?(highAvailable?'流畅模式减少树木面数和反射计算。':'当前设备使用流畅模式，不支持高画质所需的浮点渲染。'):'高画质启用近景枝叶、接触阴影、玻璃反射和水面倒影。'
 function quality(q){
  if((q==='lite')===lightMode)return
  const loc=new URL(location.href)
  loc.searchParams.set('quality',q);loc.searchParams.set('spot',nearestId)
  if(wildlife.id)loc.searchParams.set('animal',wildlife.id)
  else loc.searchParams.delete('animal')
  loc.searchParams.set('time',['day','sunset','blue'][tod])
  if(wet.value)loc.searchParams.set('wet','1')
  else loc.searchParams.delete('wet')
  for(let key of ['map','tour','view'])loc.searchParams.delete(key)
  location.assign(loc.href)
 }
 hi.onclick=()=>quality('high');lo.onclick=()=>quality('lite')
 $('#groundDry').onclick=()=>{changeSurface(false);dialogs[1].close()}
 $('#groundWet').onclick=()=>{changeSurface(true);dialogs[1].close()}
 for(let b of all('#favourites [data-spot]'))b.onclick=()=>{
  changeSurface(b.dataset.wet==='1',false)
  switchTime(+b.dataset.phase)
  visit(+b.dataset.spot)
 }
}
function switchTime(n,announce=true){
 tod=n%3
 timeOfDay(tod);switchLights()
 $('#day span').textContent=['晴昼','日落','蓝调'][tod]
 $('#day use').setAttribute('href','#'+['sun','set','moon'][tod])
 if(announce)toast(['晴昼 · 秋日阳光','日落 · 暖色夕照','蓝调 · 校园亮灯'][tod],1500)
}
function capture(){
 render(0)
 canvas.toBlob(b=>{
  if(!b)return
  let a=document.createElement('a');a.download='西电南校区_'+places[nearestId][0]+'_'+Date.now()+'.png'
  a.href=URL.createObjectURL(b);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)
  toast('已保存当前画面')
 })
}
function openAir(){
 if(frame)return
 release()
 const f=document.createElement('iframe')
 f.setAttribute('title','西电南校区实景航拍')
 f.allow='fullscreen';f.src='reality.html#'+places[nearestId][6]
 f.style.visibility='hidden'
 frame=f;air.hidden=false;air.appendChild(f)
 $('#airLoading span').textContent='正在打开实景航拍…'
 setTimeout(()=>{if(frame===f&&f.style.visibility==='hidden')$('#airLoading span').textContent='请确认 reality.html 与漫游文件位于同一文件夹。'},12000)
}
function leaveAir(){
 frame?.remove();frame=null;air.hidden=true;clearInput();hint()
}
function controls(){
 window.addEventListener('resize',resize)
 mouse=mouseLook({canvas,look,paused,clearInput,hint,toast})
 wildlife=createWildlife({player,safe,clearSpot,observe,walk:()=>resumeWalk(),guide:()=>openDialog(dialogs[3])})
 bird=createBird({
  player,
  pause(){
   if(!paused())returnHover=mouse.free
   release();dialogs.forEach(o=>o.close())
  },
  resume(restore){
   timeOfDay(tod);switchLights()
   if(returnHover)mouse.resume()
   if(restore){render(0);hint()}
  },
  choose(id){
   if(newWalk.includes(id)){overview=false;tour(newWalk.indexOf(id))}
   else visit(id)
  },
  flat(){openDialog(dialogs[0])}
 })
 $('#birdButton').onclick=$('#mapBird').onclick=()=>bird.open()
 window.addEventListener('message',e=>{
  if(!frame||frame.contentWindow!==e.source)return
  if(e.data==='leave-air')leaveAir()
  if(e.data==='air-mounted'){frame.style.visibility='visible';frame.focus()}
 })
 document.addEventListener('keydown',e=>{
  if(frame)return
  if(e.ctrlKey||e.metaKey||e.altKey)return
  let k=e.code
  if(bird.active){
   if(!e.repeat||!['KeyO','KeyM','Escape'].includes(k)){if(bird.keys(k))e.preventDefault()}
   return
  }
  if(e.target===$('#find')){
   if(k==='Enter'&&!e.isComposing){e.preventDefault();$('#directory button:not([hidden])')?.click()}
   return
  }
  if(k==='KeyO'&&!e.repeat&&(!paused()||dialogs[0].open)){bird.open();return}
  if(k==='KeyM'&&!e.repeat){openDialog(dialogs[0]);return}
  if(k==='KeyC'&&!e.repeat){openDialog(dialogs[3]);return}
  if(paused())return
  if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
  if(wildlife.id){
   if(k==='Escape'){resumeWalk();document.body.classList.remove('clean');return}
   if(['KeyW','KeyA','KeyS','KeyD','Space','KeyX'].includes(k))resumeWalk(false)
   if(!e.repeat&&k==='BracketRight'){wildlife.next(1);return}
   if(!e.repeat&&k==='BracketLeft'){wildlife.next(-1);return}
   if(!e.repeat&&k==='KeyB'){wildlife.zoom();return}
  }else if(k==='KeyB'&&!e.repeat&&wildlife.nearbyId){wildlife.nearby();return}
  keys.add(k);if(e.repeat)return
  if(k==='KeyL')wildlife.interact()
  if(k==='KeyX'&&!player.flying){
   const level=crouch?0:1.16
   player.pitch=clamp(Math.atan2(2*Math.tan(player.pitch)+level-lower,2),-1.475,1.475)
   crouch=!crouch
  }
  if(k==='KeyN')openDialog(dialogs[0],true)
  if(step>=0&&k==='KeyB')toggleOverview()
  if(step>=0&&k==='BracketRight')tour(step+1)
  if(step>=0&&k==='BracketLeft')tour(step-1)
  if(k==='KeyH')document.body.classList.toggle('clean')
  if(k==='KeyT')switchTime(tod+1)
  if(k==='KeyY'&&!e.repeat)changeSurface(!wet.value)
  if(k==='KeyR')visit(0)
  if(k==='KeyF')toggleFly()
  if(k==='KeyV')openAir()
  if(k==='KeyG')openDialog(dialogs[2])
  if(k==='KeyP')capture()
  if(k==='Space')jump()
  if(k==='Escape'){release();document.body.classList.remove('clean');hint()}
  if(k==='Slash')openDialog(dialogs[1])
  if(/^Digit[1-9]$/.test(k))visit(+k.slice(-1)-1)
  if(['KeyW','KeyA','KeyS','KeyD'].includes(k))hint(false,2200)
 })
 document.addEventListener('keyup',e=>keys.delete(e.code))
 canvas.addEventListener('contextmenu',e=>e.preventDefault())
 canvas.addEventListener('wheel',e=>{
  e.preventDefault()
  if(wildlife.id)wildlife.zoom(-e.deltaY*.0019)
  else targetFov=clamp(targetFov+e.deltaY*.025,31,baseFov+12)
 },{passive:false})
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'||document.pointerLockElement||drag||paused())return
  canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 })
 canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId||document.pointerLockElement)return
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag.x=e.clientX;drag.y=e.clientY
  look(dx,dy)
 })
 canvas.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null})
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();release();toast('图形资源不足，正在等待恢复…',12000)})
 canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;clouds(true);opticsReset();timeOfDay(tod);toast('图形环境已恢复')})
 $('#day').onclick=()=>switchTime(tod+1)
 $('#helpButton').onclick=()=>openDialog(dialogs[1])
 $('#openVR').onclick=()=>openDialog(dialogs[2])
 for(const a of all('#vrPanel .go-here')){
  a.onclick=e=>{e.preventDefault();visit(+a.closest('[data-venue]').dataset.venue)}
 }
 $('#snap').onclick=capture;$('#fly').onclick=toggleFly;$('#real').onclick=openAir
 $('#miniMap').onclick=$('#openMap').onclick=()=>openDialog(dialogs[0])
 $('#warp').onclick=()=>walkChoice(false);$('#onfoot').onclick=()=>walkChoice(true);$('#stopRoute').onclick=stopRoute
 $('#abort').onclick=leaveAir
 $('#newSites').onclick=()=>openDialog(dialogs[0],true)
 $('#tourLook').onclick=toggleOverview
 $('#tourPrev').onclick=()=>tour(step-1)
 $('#tourNext').onclick=()=>tour(step+1)
 $('#endTour').onclick=endTour
 $('#fullscreen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前浏览器不支持全屏')}
 }
 dialogs.forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close()
  d.onclick=e=>{if(e.target===d&& !d.querySelector('header').contains(e.target))d.close()}
  d.onclose=()=>{clearInput();if(!paused()){if(returnHover)mouse.resume();hint()}}
 })
 const pad=$('#pad')
 function steer(e){
  if(e.pointerId!==joystick)return
  let r=pad.getBoundingClientRect(),x=(e.clientX-r.x-r.width*.5)/(r.width*.34),z=(e.clientY-r.y-r.height*.5)/(r.height*.34)
  const s=Math.max(1,Math.hypot(x,z))
  touch.x=x/s;touch.z=z/s
  $('#pad i').style.transform='translate('+touch.x*r.width*.3+'px,'+touch.z*r.height*.3+'px)'
 }
 pad.onpointerdown=e=>{joystick=e.pointerId;pad.setPointerCapture(e.pointerId);steer(e)}
 pad.onpointermove=steer
 pad.onlostpointercapture=()=>{touch.x=touch.z=0;joystick=null;$('#pad i').style.transform=''}
 for(let [selector,v] of [['#jumpButton',1],['#downButton',-1]]){
  const b=$(selector)
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(!player.flying)jump();touch.y=v}
  b.onlostpointercapture=()=>touch.y=0
 }
}
const yieldPaint=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
async function init(){
 resize();await loaded;atmosphere();plot();gardenMaterials();buildings();plaza()
 $('#phase').textContent='正在铺设道路与树木'
 await yieldPaint()
 treesAndBeds();plantBalconies();details();street()
 trees.forEach(([x,z,h],i)=>skirt(x,z,h,17963*i+211))
 finishTerrain();finish()
 $('#phase').textContent='正在生成秋日树冠与林下光影'
 await yieldPaint();buildWoods()
 $('#phase').textContent='正在准备第一人称视角'
 await yieldPaint()
 buildMap(choose,tour);controls();lightControls()
 const query=new URLSearchParams(location.search),startSpot=Number(query.get('spot'))
 changeSurface(query.get('wet')==='1',false)
 const period=['day','sunset','blue'].indexOf(query.get('time'))
 if(period>0)switchTime(period,false)
 const focus=query.get('animal')||(!['spot','map','test','tour'].some(k=>query.has(k))?'datou':null)
 if(query.has('tour')){
  overview=query.get('view')==='above'
  tour(Math.max(0,newWalk.indexOf(startSpot)))
 }else if(!focus||!observe(focus))visit(Number.isInteger(startSpot)&&places[startSpot]?startSpot:0,false)
 if(query.get('map')==='3d')bird.open()
 let then=performance.now(),frozen=false
 renderer.setAnimationLoop(now=>{
  let dt=clamp((now-then)*.001,0,.065);then=now
  if(frozen)return
  if(renderer.getContext().isContextLost())return
  if(bird.active){if(!document.hidden)bird.draw();return}
  if(paused()||document.hidden)return
  time+=dt;mouse.update(dt);move(dt);render(dt)
  frameCount++;perfTime+=dt
  if(perfTime>1){hz=Math.round(frameCount/perfTime);frameCount=0;perfTime=0}
 })
 $('#loader').style.opacity=0
 setTimeout(()=>$('#loader').hidden=true,510)
 document.body.dataset.ready=1;ready=true
 if(new URLSearchParams(location.search).has('test')){
  window.walk={ready,goto:visit,changeSurface,renderAt(t){time=t;render(0)},projects:[...projectById.values()],newWalk,tour,toggleOverview,places,player,safe,route,pathfind,solids,floorAt,render,move,keys,switchTime,
   wildlife,observe,resumeWalk,freeze(v=true){frozen=v},advance(dt){time+=dt;move(dt);render(dt)},
   sample(dt){
    const steps=Math.max(1,Math.ceil(dt*30)),step=dt/steps
    for(let i=0;i<steps-1;i++){time+=step;move(step);wildlife.tick(step)}
    time+=step;move(step);render(step)
   },
   stats(){return {fps:hz,draws:frameStats.calls,triangles:frameStats.triangles,hdr:frameStats.hdr,samples:frameStats.samples,trees:trees.length,forest:{...forestStats},wet:!!wet.value,period:tod,quality:lightMode?'lite':'high',where:places[nearestId][0],x:player.x,y:player.y,z:player.z}}}
 }
}
init().catch(e=>{console.error(e);$('#phase').textContent='场景初始化失败，请用新版 Chrome 或 Edge 打开并启用硬件加速。'})
