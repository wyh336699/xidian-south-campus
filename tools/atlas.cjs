const {start}=require('./test.cjs')
const assert=require('node:assert/strict')
const fs=require('fs')
async function check(phone){
 const {browser,p,errors}=await start(process.env.TARGET_WALK||'index.html',phone?390:1424,phone?844:854,phone)
 const shot=async n=>{await p.waitForTimeout(220);await p.screenshot({path:'qa/atlas-'+(phone?'touch-':'')+n+'.jpg',quality:94})}
 const click=s=>phone?p.tap(s,{timeout:3000}):p.click(s,{timeout:3000})
 const center=async()=>p.locator('#campus').boundingBox()
 try{
  await p.waitForTimeout(650)
  await click('#openMap');await shot('all')
  const pins=await p.locator('.pin:visible').allTextContents()
  console.log('Pins',pins.length,pins.join(' '))
  assert(pins.includes('图书馆'))
  const spots=await p.locator('#directory button').count()
  assert.equal(spots,72)
  const bounds=await center(),u=bounds.x+bounds.width*.45,v=bounds.y+bounds.height*.47
  const size=()=>p.locator('#scaleBar').textContent()
  const initial=await size()
  if(!phone){
   await p.mouse.move(u,v)
   await p.mouse.wheel(0,-500);await p.waitForTimeout(135)
   await p.mouse.move(u,v);await p.mouse.down();await p.mouse.move(u+102,v+74,{steps:8});await p.mouse.up()
  }else{
   const cd=await p.context().newCDPSession(p)
   const ts=(type,...points)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],i)=>({x,y,id:i}))})
   await ts('touchStart',[u-23,v],[u+23,v])
   for(let d=31;d<90;d+=8)await ts('touchMove',[u-d,v+20],[u+d,v+20])
   await ts('touchEnd')
  }
  await shot('zoom')
  assert(await p.locator('#atlas').isVisible())
  assert.notEqual(await size(),initial)
  await click('#extent');await click('#locate');await shot('location')
  for(let [q,id] of [['23#',30],['竹园1号楼',57],['海棠公寓9号楼',40],['丁香14号',69],['18号',35],['21号',36],['网安天下',71]]){
   await p.fill('#find',q)
   const ids=await p.locator('#directory button:visible').evaluateAll(rows=>rows.map(row=>+row.dataset.id))
   assert.deepEqual(ids,[id],q)
  }
  await p.fill('#find','国工');await shot('find')
  assert.equal(await p.locator('#directory button:visible').count(),1)
  await p.keyboard.press('Enter')
  assert((await p.evaluate(()=>walk.stats().where)).includes('半导体'))
  await click('#newSites');await shot('new')
  assert.equal(await p.locator('#directory button:visible').count(),11)
  await click('#startTour');await shot('tour')
  const visited=[]
  for(let k=0;k<11;k++){
   let tag=await p.locator('#tourStop').textContent()
   const {where,ok}=await p.evaluate(()=>({where:walk.stats().where,ok:walk.safe(walk.player.x,walk.player.z)}))
   assert.equal(where,tag);assert(ok)
   visited.push(tag)
   const ground=await p.evaluate(()=>[walk.player.x,walk.player.z,walk.player.y])
   if(k===1&&!phone)await p.keyboard.press('b')
   else await click('#tourLook')
   const above=await p.evaluate(()=>[walk.player.flying,walk.player.y,walk.stats().where])
   assert(above[0]&&above[1]>48);assert.equal(above[2],tag)
   await shot('above'+k)
   if(k===0){
    await click('#tourNext')
    assert(await p.evaluate(()=>walk.player.flying))
    await click('#tourPrev')
   }
   if(k===2&&!phone)await p.keyboard.press('f')
   else await click('#tourLook')
   assert(await p.evaluate(([x,z,y])=>Math.hypot(x-walk.player.x,z-walk.player.z,y-walk.player.y)<1e-6,ground))
   await click('#tourNext')
  }
  assert.equal(new Set(visited).size,11)
  assert(await p.locator('#tour').isHidden())
  await click('#openMap');await click('#onfoot')
  await p.fill('#find','23#');await click('#directory button:visible')
  await shot('path')
  const route=await p.evaluate(()=>({goal:walk.route.goal,length:walk.route.length}))
  console.log('New district route',route);assert.equal(route.goal,30);assert(route.length>880)
  await click('#stopRoute')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
;(async()=>{await check(false);await check(true)})().catch(e=>{console.error(e);process.exit(1)})
