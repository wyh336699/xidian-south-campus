import {T,PI,vec,sin,cos,clamp,mix,plan,scene,renderer,camera,canvas,finish,cull,within,isSolid,solids,mobile} from './core.js'
import {plaza,animatePlaza,floorAt} from './plaza.js'
import {buildings} from './buildings.js'
import {treesAndBeds,trees} from './trees.js'
import {details} from './details.js'
import {street,switchLights} from './street.js'
import {lake,plot,finishTerrain} from './grounds.js'
import {atmosphere,updateSky,timeOfDay} from './sky.js'
import {buildMap,minimap,fullMap} from './map.js'
import {guideTo,route,stopRoute,updateRoute,pathfind} from './route.js'
import {places,nearest} from './places.js'
import {mouseLook} from './mouse.js'
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
const keys=new Set(),touch={x:0,z:0,y:0}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const coarse=matchMedia('(pointer:coarse)').matches
const dialogs=[$('#atlas'),$('#helpPanel'),$('#vrPanel')],air=$('#reality'),hud=$('#hud')
const player={x:0,z:0,y:1.68,vx:0,vz:0,vy:0,yaw:0,pitch:0,flying:false,floor:0,airborne:false,bob:0}
let time=0,tod=0,toastID,quietID,drag=null,joystick=null,frame=null,ready=false,flyLast=[0,0],mouse
let targetFov=58,baseFov=58,nearestId=0,hz=0,perfTime=0,frameCount=0
const safe=(x,z)=> (within(x,z)||x>=535&&x<607&&z>38&&z<121)&&!isSolid(x,z)&&!(x<-327&&z>91&&z<171&&within(x,z,lake))
function clearInput(){
 keys.clear();touch.x=touch.y=touch.z=0;drag=null;joystick=null
 player.vx=player.vz=0;$('#pad i').style.transform=''
}
const paused=()=>dialogs.some(d=>d.open)||!!frame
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
 const maxArea=mobile?1700000:4400000
 renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.55:2,Math.sqrt(maxArea/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight,false)
}
function look(dx,dy){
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
function openDialog(d){
 if(d.open){d.close();return}
 release();dialogs.forEach(o=>o.close())
 if(d===dialogs[0]){
  $('#find').value='';filterPlaces()
  fullMap(player.x,player.z,player.yaw,nearestId)
 }else if(d===dialogs[2]){
  d.classList.toggle('nearMuseum',nearestId===29||nearestId===3)
 }else{
  $('#materials').href='建模资料.html?spot='+nearestId+'&view='+places[nearestId][6]
 }
 d.showModal()
 if(d===dialogs[0])$('#directory').scrollTop=0
}
let onFoot=false
function walkChoice(bool){
 onFoot=bool
 $('#warp').classList.toggle('current',!bool)
 $('#onfoot').classList.toggle('current',bool)
 $('#atlas header p').textContent=bool?'选择目的地后，沿地面箭头步行。':'点击地图上的地标或列表中的地点前往。'
}
function choose(i){
 if(!onFoot){visit(i);return}
 dialogs[0].close()
 if(player.flying)toggleFly()
 guideTo(player,i,safe,toast,standingSpot(i))
}
function standingSpot(i){
 return i===0&&camera.aspect<1.42?[-7,-136]:clearSpot(places[i][1],places[i][2])
}
function visit(i,announce=true){
 stopRoute()
 dialogs.forEach(o=>o.close());clearInput()
 let [name,x,z,u,v,pitch]=places[i]
 ;[x,z]=standingSpot(i)
 if(i===0&&camera.aspect<1.42)pitch=.13
 Object.assign(player,{x,z,floor:floorAt(x,z),y:floorAt(x,z)+1.68,vy:0,bob:0,
  yaw:Math.atan2(x-u,z-v),pitch,airborne:false,flying:false})
 targetFov=baseFov;camera.fov=targetFov;camera.updateProjectionMatrix()
 nearestId=i;modeUI()
 if(announce)toast('已到达 · '+name)
 render(0)
}
function jump(){
 if(!player.flying&&!player.airborne){player.vy=4.6;player.airborne=true}
}
function move(dt){
 const p=player,f=p.flying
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
 }else{p.y=mix(p.y,aim,1-Math.exp(-dt*20))}
 let v=clamp(Math.hypot(p.vx,p.vz)*.32,0,1)
 if(!reduced&&!p.airborne)p.bob+=dt*(run?15:10)*v
}
function render(dt){
 const p=player
 let bob=(reduced||p.airborne||p.flying)?0:sin(p.bob)*.027*clamp(Math.hypot(p.vx,p.vz)/3,0,1)
 camera.position.set(p.x,p.y+bob,p.z)
 camera.rotation.set(p.pitch,p.yaw,0,'YXZ')
 if(Math.abs(camera.fov-targetFov)>.025){camera.fov=mix(camera.fov,targetFov,1-Math.exp(-dt*13));camera.updateProjectionMatrix()}
 updateSky(time);animatePlaza(time);cull()
 renderer.render(scene,camera)
 nearestId=nearest(p.x,p.z)
 updateRoute(p,time,toast)
 minimap(p.x,p.z,p.yaw,time,nearestId)
}
function switchTime(n){
 tod=n%3
 timeOfDay(tod);switchLights()
 $('#day span').textContent=['晴昼','日落','蓝调'][tod]
 $('#day use').setAttribute('href','#'+['sun','set','moon'][tod])
 toast(['晴昼 · 秋日阳光','日落 · 暖色夕照','蓝调 · 校园亮灯'][tod],1500)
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
function filterPlaces(){
 let q=$('#find').value.trim().toLowerCase().replaceAll(' ','')
 let shown=0
 for(let e of all('#directory button')){
  const i=Number(e.dataset.id)
  e.hidden=!(places[i][0]+places[i][7]+(i===1?'钟楼':i===3?'大金碗':i===0?'广场礼仪':i===16?'大活':'')).replaceAll(' ','').toLowerCase().includes(q)
  if(!e.hidden)shown++
 }
 $('#empty').hidden=!!shown
}
function controls(){
 window.addEventListener('resize',resize)
 mouse=mouseLook({canvas,look,paused,clearInput,hint,toast})
 window.addEventListener('message',e=>{
  if(!frame||frame.contentWindow!==e.source)return
  if(e.data==='leave-air')leaveAir()
  if(e.data==='air-mounted'){frame.style.visibility='visible';frame.focus()}
 })
 document.addEventListener('keydown',e=>{
  if(frame)return
  if(e.ctrlKey||e.metaKey||e.altKey)return
  let k=e.code
  if(e.target===$('#find')){
   if(k==='Enter'&&!e.isComposing)$('#directory button:not([hidden])')?.click()
   return
  }
  if(k==='KeyM'&&!e.repeat){openDialog(dialogs[0]);return}
  if(paused())return
  if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
  keys.add(k);if(e.repeat)return
  if(k==='KeyH')document.body.classList.toggle('clean')
  if(k==='KeyT')switchTime(tod+1)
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
 canvas.addEventListener('wheel',e=>{e.preventDefault();targetFov=clamp(targetFov+e.deltaY*.025,31,baseFov+12)},{passive:false})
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
 canvas.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;toast('图形环境已恢复')})
 $('#day').onclick=()=>switchTime(tod+1)
 $('#helpButton').onclick=()=>openDialog(dialogs[1])
 $('#openVR').onclick=()=>openDialog(dialogs[2])
 for(const a of all('#vrPanel .go-here')){
  a.onclick=e=>{e.preventDefault();visit(+a.closest('[data-venue]').dataset.venue)}
 }
 $('#snap').onclick=capture;$('#fly').onclick=toggleFly;$('#real').onclick=openAir
 $('#miniMap').onclick=$('#openMap').onclick=()=>openDialog(dialogs[0])
 $('#warp').onclick=()=>walkChoice(false);$('#onfoot').onclick=()=>walkChoice(true);$('#stopRoute').onclick=stopRoute
 $('#abort').onclick=leaveAir;$('#find').oninput=filterPlaces
 $('#fullscreen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前浏览器不支持全屏')}
 }
 dialogs.forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close()
  d.onclick=e=>{if(e.target===d&& !d.querySelector('header').contains(e.target))d.close()}
  d.onclose=()=>{clearInput();if(!paused())hint()}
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
 resize();atmosphere();plot();buildings();plaza()
 $('#phase').textContent='正在铺设道路与树木'
 await yieldPaint()
 treesAndBeds();details();street();finishTerrain();finish()
 $('#phase').textContent='正在准备第一人称视角'
 await yieldPaint()
 buildMap(choose);controls()
 const startSpot=Number(new URLSearchParams(location.search).get("spot"))
 visit(Number.isInteger(startSpot)&&places[startSpot]?startSpot:0,false)
 let then=performance.now()
 renderer.setAnimationLoop(now=>{
  let dt=clamp((now-then)*.001,0,.065);then=now
  if(paused()||document.hidden)return
  time+=dt;mouse.update(dt);move(dt);render(dt)
  frameCount++;perfTime+=dt
  if(perfTime>1){hz=Math.round(frameCount/perfTime);frameCount=0;perfTime=0}
 })
 $('#loader').style.opacity=0
 setTimeout(()=>$('#loader').hidden=true,510)
 document.body.dataset.ready=1;ready=true
 if(new URLSearchParams(location.search).has('test')){
  window.walk={ready,goto:visit,places,player,safe,route,pathfind,solids,floorAt,render,move,keys,switchTime,
   stats(){return {fps:hz,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles,trees:trees.length,where:places[nearestId][0],x:player.x,y:player.y,z:player.z}}}
 }
}
init().catch(e=>{console.error(e);$('#phase').textContent='场景初始化失败，请用新版 Chrome 或 Edge 打开并启用硬件加速。'})
