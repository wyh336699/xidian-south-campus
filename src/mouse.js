// Free look starts on hover. Only a deliberate click requests unlimited native rotation.
// A sandboxed browser may reject that request. In that case mouse movement still works.
export function mouseLook({canvas,look,paused,clearInput,hint,toast}){
 const label=document.getElementById('look')
 let mode='hover',point=null,request=0,timer=0,edge=0
 const labels={
  hover:'移动环视 · 单击锁定',pending:'移动环视 · Esc 暂停',locked:'移动环视 · Esc 释放',
  fallback:'移动环视 · Esc 暂停',off:'单击画面恢复环视'
 }
 const locked=()=>document.pointerLockElement===canvas
 function setMode(next){
  mode=next
  canvas.dataset.look=mode
  label.textContent=labels[mode]
  edge=0
  if(mode!=='pending')clearTimeout(timer)
 }
 function stop(){
  ++request
  point=null
  setMode('off')
  if(locked())document.exitPointerLock()
  clearInput()
 }
 function mousePosition(e){return [e.clientX,e.clientY]}
 function remember(e){if(e.pointerType==='mouse')point=mousePosition(e)}
 function start(e){
  if(e.button!==0||e.pointerType!=='mouse'||paused()||locked()||mode==='pending')return
  remember(e)
  const seq=++request
  setMode('pending')
  hint(true,3100)
  // Support promise-based and older event-only implementations.
  const denied=()=>{if(seq===request)fallback()}
  if(typeof canvas.requestPointerLock!=='function'){denied();return}
  timer=setTimeout(denied,1800)
  try{canvas.requestPointerLock()?.catch(denied)}catch{denied()}
 }
 function fallback(){
  if(mode!=='pending'||locked())return
  setMode('fallback')
  toast('移动鼠标环视，靠近左右边缘可连续转向，Esc 暂停',3600)
 }
 canvas.addEventListener('pointerdown',start)
 canvas.addEventListener('pointerenter',remember)
 canvas.addEventListener('pointerleave',e=>{
  if(e.pointerType==='mouse'){point=null;edge=0}
 })
 canvas.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||paused()||locked()||mode==='locked'||mode==='off')return
  const prev=point
  remember(e)
  if(prev)look(point[0]-prev[0],point[1]-prev[1])
  // Only enable edge panning after an explicit click in unsupported browsers.
  if(mode==='fallback'){
   const x=e.clientX
   edge=Math.max(0,1-(innerWidth-1-x)/22)-Math.max(0,1-x/22)
  }
 })
 document.addEventListener('mousemove',e=>{
  if(locked()&&!paused()&&mode!=='off')look(e.movementX,e.movementY)
 })
 document.addEventListener('pointerlockerror',fallback)
 document.addEventListener('pointerlockchange',()=>{
  if(locked()){
   if(mode==='off'||paused()||document.hidden){stop();return}
   point=null
   setMode('locked')
   hint(true,3200)
  }else if(mode==='locked'){
   // Browsers can intercept Escape before a keydown is dispatched to the page.
   stop()
   document.body.classList.remove('clean')
   hint()
  }
 })
 window.addEventListener('blur',stop)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 window.addEventListener('resize',()=>{point=null;edge=0})
 setMode('hover')
 return {stop,get free(){return mode==='hover'},resume(){if(mode==='off'){point=null;setMode('hover')}},update(dt){if(mode==='fallback'&&edge&&!paused())look(825*edge*dt,0)}}
}
