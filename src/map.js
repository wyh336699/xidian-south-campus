import {PI,clamp,camera,tau} from './core.js'
import {route} from './route.js'
import {places,mapLabels,dorms} from './places.js'
import {projectById,projects,newIds} from './district.js'
import {preparePlate,drawPlate,laneTexts} from './cartography.js'
const $=s=>document.querySelector(s)
const els=new Map(), captions=new Map(mapLabels.map(([i,x,z])=>[i,[x,z]]))
const categories={
 all:places.map((_,i)=>i),
 recent:newIds,
 learn:[5,21,22,23,27,24,25,26,2,11,12,18,20,28,31,32,34,47,50],
 life:[6,7,8,30,35,36,37,38,41,42,45,46,16,39,14,15,4],
 hall:[30,35,36,37,43,44,...dorms.map(d=>d.id)],
 out:[0,1,3,4,71,31,9,10,13,14,15,16,17,19,20,29,33,39,48,49,50,51,52,53,54,55,56]
}
const aliases={71:'网络安全创新研究大楼 网安楼 网安广场 主题雕塑 校庆',0:'广场礼仪 中轴 国旗',1:'钟楼 时钟塔',2:'图书',3:'大金碗 金碗',4:'正门',5:'巨构',6:'海棠食堂',7:'竹园食堂',8:'丁香食堂',11:'信远一 信远二',12:'网络空间安全创新研究大楼 网安楼',16:'大活',17:'全心全意为人民服务',18:'实验 工程实训',20:'天线 射电望远镜 FAST50 FAST模型',50:'空间太阳能电站 逐日工程 地面验证系统 双环 钢塔 OMEGA',29:'体育馆副馆 电子信息博物馆',30:'23号 23# 23栋 23楼 二十三 竹园',31:'未来大楼 未来信息楼 微电子 集成电路 双环 主题雕塑 芯缘 校庆',32:'测试中心 分析中心',33:'泳池 游泳池',34:'国工大楼 国工中心 宽禁带',35:'海棠 研究生一期 研一 18号 19号 20号',36:'海棠 研究生二期 研二 21号 22号',37:'教师宿舍 教工公寓',38:'医院 门诊',39:'地铁 6号线 未来之瞳 西北角',40:'海棠9号楼',41:'家属院',42:'家属院',48:'中心广场',49:'湖',51:'北操场 网球',52:'北操场 篮球',53:'露天泳池 北游泳池',54:'北侧 乒乓球',55:'南操场 网球 排球 羽毛球 篮球',56:'篮球 网球 游泳馆西侧'}
for(let {id,zone,name,no} of dorms)aliases[id]=[zone+name,zone+no+'号楼',zone+'公寓'+no+'号楼',no+'号宿舍',no+'栋'].join(' ')
const normalized=t=>t.normalize('NFKC').toLowerCase().replace(/[\s·#号]/g,'')
const byNumber=new Map([...dorms.map(d=>[d.no,d.id]),[23,30],[18,35],[19,35],[20,35],[21,36],[22,36]])
const priority=[2,0,3,30,31,33,71,32,34,35,36,37,38,50,39,4,12,16,1,6,7,8,9,10,11,29,41,42,5,14,15,43,44,17,18,20,48,49,13,19,40,45,46,47,21,22,23,27,24,25,26,28,51,52,53,54,55,56,...dorms.map(d=>d.id)]
let g,ctx,hud,last=-1,panel,hover=-1,here=-1,user,filter='all',shown=[],choose
let w,h,dpr,scale,fit,tx,tz,dragged=false,redraw=0
const point=(x,z)=>[tx+x*scale,tz+z*scale]
function arrow(c,x,y,ang,s){
 c.save();c.translate(x,y);c.rotate(-ang);c.scale(s,s)
 let k=c.createRadialGradient(0,0,5,0,0,53)
 k.addColorStop(0,'#ff913aa6');k.addColorStop(1,'#ff8a3c00')
 c.beginPath();c.moveTo(0,0);c.arc(0,0,53,-2.13,-1.01);c.fillStyle=k;c.fill()
 c.beginPath();c.moveTo(0,-12);c.lineTo(8,9);c.lineTo(0,5.6);c.lineTo(-8,9);c.closePath()
 c.fillStyle='#e35726';c.strokeStyle='white';c.lineWidth=2.39;c.lineJoin='round';c.shadowColor='#061e3155';c.shadowBlur=5;c.stroke();c.fill();c.restore()
}
function path(c,x0,z0,f,m=1){
 if(route.goal<0)return
 c.beginPath()
 for(let [x,z] of route.points)c.lineTo(x0+x*f,z0+z*f)
 c.lineJoin='round';c.lineCap='round';c.lineWidth=7.5*m;c.strokeStyle='#fffff9';c.stroke()
 c.lineWidth=4.36*m;c.strokeStyle='#008b83';c.stroke()
}
function plate(c,x,z,unit){
 c.save();c.translate(x,z);c.scale(unit,unit);drawPlate(c);c.restore()
}
function pinLayout(){
 const narrow=w<500,busy=[],seen=new Set(),filtering=filter!=='all'||$('#find').value.trim()
 const ordered=[...new Set([hover,route.goal,here,...priority,...shown])]
 const [ux,uz]=point(user.x,user.z)
 const boxes=[[ux-10,uz-12,ux+10,uz+10],[w-52,h-175,w,h],[w-88,h-45,w,h],[0,h-35,128,h],[0,0,146,59]]
 for(let i of ordered){
  if(!shown.includes(i)||!captions.has(i))continue
  const {pin}=els.get(i)
  const [x,z]=point(...captions.get(i)),recent=projectById.has(i)
  const large=hover===i||here===i||i===route.goal||shown.length===1
  if(x<-3||x>w+3||z<-3||z>h+3)continue
  const text=places[i][7],minor=(i>=51||i>=21&&i<=28||[13,17,18,19,40,43,44,45,46,47,48,49].includes(i))
  if(minor&&!large&&!filtering&&scale<.48)continue
  const font=narrow?10:minor?11:12
  ctx.font='600 '+font+'px "Microsoft YaHei", sans-serif'
  const bw=Math.ceil(ctx.measureText(text).width)+(recent?20:14),bh=narrow?20:23
  const dx=bw*.5+8,dy=bh*.5+6
  const offsets=[[0,0],[0,-dy],[0,dy],[-dx,0],[dx,0],[-dx,-dy],[dx,dy],[dx,-dy],[-dx,dy]]
  let choice
  if(recent&&narrow){
   for(let off of [-1,1,-2,2,-3,3]){
    offsets.push([0,off*25],[-dx,off*25],[dx,off*25])
   }
  }
  const trials=large||filtering||i===2||recent?offsets.length:minor?1:5
  for(let j=0;j<trials;j++){
   const [a,b]=offsets[j],u=clamp(x+a,4+bw*.5,w-4-bw*.5),v=clamp(z+b,4+bh*.5,h-4-bh*.5)
   const rect=[u-bw*.5-2,v-bh*.5-2,u+bw*.5+2,v+bh*.5+2]
   if([...boxes,...busy].some(([l,t,r,b])=>rect[0]<r&&rect[1]<b&&rect[2]>l&&rect[3]>t))continue
   choice={u,v,rect};break
  }
  if(choice){
   const {u,v,rect}=choice
   busy.push(rect);seen.add(i)
   pin.style.left=u+'px';pin.style.top=v+'px';pin.style.fontSize=font+'px'
   pin.style.width=bw+'px';pin.style.height=bh+'px'
   pin.classList.toggle('preview',hover===i)
   if(Math.abs(x-u)>2||Math.abs(z-v)>2){
    ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(u,v)
    ctx.strokeStyle=recent?'#a55231':'#426354';ctx.lineWidth=1;ctx.stroke()
    ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.arc(x,z,2.1,0,tau);ctx.fill()
   }
  }
 }
 for(const [i,{pin}] of els)if(pin)pin.hidden=!seen.has(i)
}
function paint(){
 redraw=0
 if(!panel||!user||!panel.clientWidth)return
 const c=ctx
 c.setTransform(dpr,0,0,dpr,0,0)
 c.fillStyle='#e0e9e4';c.fillRect(0,0,w,h)
 c.fillStyle='#b8ccc568'
 const grid=scale*(scale>.73?50:100)
 for(let i=tx%grid;i<w;i+=grid)c.fillRect(i,0,.65,h)
 for(let i=tz%grid;i<h;i+=grid)c.fillRect(0,i,w,.65)
 plate(c,tx,tz,scale)
 if(scale>.52){
  for(const [name,x,z,a] of laneTexts){
   const [u,v]=point(x,z)
   c.save();c.translate(u,v);c.rotate(a)
   c.font='bold '+clamp(scale*10,9,13)+'px "Microsoft YaHei"';c.textAlign='center';c.textBaseline='middle'
   c.lineWidth=3;c.strokeStyle='#f7f5ea';c.fillStyle='#667d72';c.strokeText(name,0,0);c.fillText(name,0,0)
   c.restore()
  }
 }
 path(c,tx,tz,scale)
 arrow(c,...point(user.x,user.z),user.yaw,w<500?.83:1)
 pinLayout()
 const k=[500,250,200,100,50,25,10,5].find(k=>k*scale<=Math.min(93,w*.23))||5
 $('#scaleBar').style.width=scale*k+'px';$('#scaleBar').textContent='约 '+k+' m'
 $('#extent').textContent=scale<=fit*1.02?'放大核心区':'查看全校'
 $('#zoomOut').disabled=scale<=fit*1.01;$('#zoomIn').disabled=scale>=maxZoom()-.0001
}
function schedule(){if(!redraw)redraw=requestAnimationFrame(paint)}
function maxZoom(){return Math.max(fit*8,2.32)}
function bound(){
 tx=clamp(tx,Math.min(w*.5+52*scale,w*.3-581*scale),Math.max(w*.5+52*scale,w*.7+695*scale))
 tz=clamp(tz,Math.min(h*.5-351*scale,h*.3-1160*scale),Math.max(h*.5-351*scale,h*.7+461*scale))
}
function focus(x,z,s){
 scale=clamp(s,fit,maxZoom());tx=w*.5-scale*x;tz=h*.5-z*scale;bound();schedule()
}
function reset(){focus(-51,350,fit)}
function resize(){
 const previous=scale?[(w*.5-tx)/scale,(h*.5-tz)/scale,scale/fit]:null
 w=panel.clientWidth;h=panel.clientHeight
 if(w<6||h<6)return
 dpr=Math.min(devicePixelRatio||1,2)
 ctx.canvas.width=Math.round(w*dpr);ctx.canvas.height=Math.round(h*dpr)
 fit=Math.min((w-38)/1356,(h-46)/1672)
 if(previous&&previous[2]>1.03)focus(previous[0],previous[1],previous[2]*fit)
 else reset()
}
function zoom(factor,x=w*.5,y=h*.5){
 const next=clamp(scale*factor,fit,maxZoom())
 tx=x+(tx-x)*next/scale;tz=y+(tz-y)*next/scale
 scale=next;bound();schedule()
}
function touchMap(){
 const positions=new Map()
 const coords=e=>{const r=panel.getBoundingClientRect();return [e.clientX-r.x,e.clientY-r.y]}
 const points=()=>{
  const [[a,b],[c,d]=[a,b]]=positions.values()
  return [(a+c)/2,(b+d)/2,Math.max(3,Math.hypot(c-a,d-b))]
 }
 panel.addEventListener('wheel',e=>{
  e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-170,170)*.003),...coords(e))
 },{passive:false})
 let origin=null
 panel.onpointerdown=e=>{
  if(e.button!==0)return
  if(!positions.size){dragged=false;origin=coords(e)}
  positions.set(e.pointerId,coords(e))
  if(positions.size>1)dragged=true
 }
 panel.onpointermove=e=>{
  if(!positions.has(e.pointerId))return
  const [x,y,size]=points(),now=coords(e)
  positions.set(e.pointerId,now)
  if(!dragged&&Math.hypot(now[0]-origin[0],now[1]-origin[1])<4)return
  if(!panel.hasPointerCapture(e.pointerId))panel.setPointerCapture(e.pointerId)
  dragged=true;panel.classList.add('moving')
  const [u,v,len]=points()
  tx+=u-x;tz+=v-y
  if(positions.size===2)zoom(len/size,u,v)
  bound();schedule()
 }
 function finish(e){
  positions.delete(e.pointerId)
  if(!positions.size){panel.classList.remove('moving');setTimeout(()=>{if(!positions.size)dragged=false},180)}
 }
 window.addEventListener('pointerup',finish)
 window.addEventListener('pointercancel',finish)
 panel.addEventListener('click',e=>{if(dragged&&e.detail){e.preventDefault();e.stopPropagation()}},true)
 panel.ondblclick=e=>{if(!e.target.closest('button'))zoom(1.6,...coords(e))}
 panel.onkeydown=e=>{
  if(e.key==='+'||e.key==='=')zoom(1.35)
  else if(e.key==='-')zoom(1/1.35)
  else if(e.key==='Home')reset()
  else if(e.key.startsWith('Arrow')){
   tx+=(e.key==='ArrowLeft'?1:e.key==='ArrowRight'?-1:0)*54
   tz+=(e.key==='ArrowUp'?1:e.key==='ArrowDown'?-1:0)*54
   bound();schedule()
  }else return
  e.preventDefault()
 }
 $('#extent').onclick=()=>{if(scale>fit*1.02)reset();else focus(-39,18,Math.min((w-21)/1335,(h-20)/1040)*1.2)}
 $('#zoomIn').onclick=()=>zoom(1.42);$('#zoomOut').onclick=()=>zoom(1/1.42)
 $('#locate').onclick=()=>focus(user.x,user.z,Math.max(scale,fit*2.55))
 new ResizeObserver(()=>{if(panel.clientWidth>0&&user)resize()}).observe(panel)
}
function inspect(id){
 hover=id
 const p=projectById.get(id),info=$('#siteInfo')
 if(p){
  info.querySelector('b').textContent=places[id][0]+' · '+p.date
  info.querySelector('p').textContent=p.note
  info.querySelector('a').href=p.url
 }
 info.hidden=!p||filter!=='recent';schedule()
}
export function filterPlaces(next=filter,move=true){
 if(typeof next==='string')filter=next
 const q=normalized($('#find').value.trim())
 const numbered=q.match(/^(?:(?:海棠|竹园|丁香)?(?:学生|研究生)?(?:公寓|宿舍)?)?(\d{1,2})(?:栋|楼|公寓|学生公寓|宿舍|宿舍楼)?$/)
 const room=numbered&&byNumber.get(Number(numbered[1]))
 shown=[]
 for(const [i,{button}] of els){
  const label=normalized(places[i][0]+places[i][7]+(aliases[i]||''))
  const match=room!==null&&room!==undefined?(i===room&&(!/^(海棠|竹园|丁香)/.test(q)||label.includes(q.slice(0,2)))):label.includes(q)
  button.hidden=!categories[filter].includes(i)||!match
  if(!button.hidden)shown.push(i)
 }
 $('#empty').hidden=!!shown.length;$('#startTour').hidden=filter!=='recent'||!!q
 for(let b of document.querySelectorAll('[data-filter]'))b.setAttribute('aria-pressed',b.dataset.filter===filter)
 $('#directory').scrollTop=0
 inspect(shown.length===1||filter==='recent'?shown[0]:-1)
 if(move&&user){
  if(shown.length===1){
   const i=shown[0],p=captions.get(i)||places[i].slice(1,3)
   focus(...p,fit*2.61)
  }else reset()
 }
}
export function buildMap(visit,tour){
 preparePlate()
 choose=visit
 g=$('#mini').getContext('2d');ctx=$('#campus').getContext('2d')
 hud=$('#near');panel=$('#markers')
 for(let i of [...newIds,...categories.all.filter(id=>!projectById.has(id))]){
  const p=places[i],pr=projectById.get(i)
  const button=document.createElement('button')
  button.innerHTML='<span class="dirMark">'+(pr?'◆':i<9?i+1:'•')+'</span><div>'+p[0]+(pr?'<small>'+pr.date+' · '+pr.area+'</small>':'')+'</div><svg><use href="#jump"/></svg>'
  button.onclick=()=>choose(i,filter==='recent');button.dataset.id=i
  button.onpointerenter=e=>{if(e.pointerType==='mouse')inspect(i)}
  button.onfocus=()=>inspect(i)
  button.classList.toggle('fresh',!!pr)
  $('#directory').appendChild(button)
  let pin
  if(captions.has(i)){
   pin=document.createElement('button');pin.className='pin'+(pr?' fresh':'')
   pin.textContent=p[7];pin.title=p[0]+(pr?' · '+pr.date:'')
   pin.dataset.id=i;pin.onclick=()=>choose(i,filter==='recent')
   $('#markers').appendChild(pin)
  }
  els.set(i,{button,pin})
 }
 for(let b of document.querySelectorAll('[data-filter]'))b.onclick=()=>{$('#find').value='';filterPlaces(b.dataset.filter)}
 $('#find').oninput=()=>filterPlaces()
 $('#startTour').onclick=()=>tour(0)
 touchMap()
}
export function fullMap(x,z,yaw,k,recent=false){
 here=k;user={x,z,yaw};hover=-1;scale=null;dragged=false;$('#find').value=''
 for(let [i,{button,pin}] of els){
  button.classList.toggle('here',here===i);pin?.classList.toggle('here',here===i)
 }
 filterPlaces(recent?'recent':'all',false)
 resize()
 if(route.goal>=0&&!recent){
  const pts=route.points,ax=pts.map(p=>p[0]),az=pts.map(p=>p[1])
  const l=Math.min(...ax),t=Math.min(...az),r=Math.max(...ax),b=Math.max(...az)
  focus((r+l)/2,(b+t)/2,Math.min((w-90)/(r-l+80),(h-77)/(b-t+80),fit*4))
 }
}
export function minimap(x,z,yaw,t,k){
 if(t-last<.052&&hud.textContent===places[k][0])return
 last=t
 const scale=camera.position.y>35?2.41:1.04,s=1/scale
 g.fillStyle='#dde8e1';g.fillRect(0,0,360,360)
 plate(g,180-x*s,180-z*s,s)
 const drawn=[]
 g.save();g.translate(180,180);g.font='bold 22px "Microsoft YaHei", sans-serif';g.textAlign='center';g.lineJoin='round'
 for(let i of new Set([route.goal,k,...priority])){
  if(!captions.has(i))continue
  const [a,b]=captions.get(i),X=(a-x)*s,Z=(b-z)*s,r=Math.hypot(X,Z)
  const name=places[i][7],w=g.measureText(name).width
  if(r>146||r<31||Math.abs(X)+w*.36>163||drawn.some(([u,v,t])=>Math.abs(u-X)<(w+t)/2+5&&Math.abs(v-Z)<30))continue
  g.fillStyle=projectById.has(i)?'#923e22':'#233931';g.strokeStyle='#fffdf5ed';g.lineWidth=5.3
  g.strokeText(name,X,Z+6);g.fillText(name,X,Z+6);drawn.push([X,Z,w])
 }
 g.restore()
 path(g,180-x*s,180-z*s,s,1.32);arrow(g,180,180,yaw,2.1)
 if(hud.textContent!==places[k][0])hud.textContent=places[k][0]
}
