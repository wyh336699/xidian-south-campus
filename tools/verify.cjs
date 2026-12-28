const {start}=require('./test.cjs'),fs=require('fs'),assert=require('assert')
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
;(async()=>{
 const run=async(phone)=>{
  const {browser,p,errors}=await start(process.env.TARGET_WALK||'index.html',phone?390:1440,phone?844:900,phone)
  const shot=async name=>{await wait(300);await p.screenshot({path:'qa/'+name+'.jpg',quality:95})}
  const state=()=>p.evaluate(()=>({...walk.player,...walk.stats()}))
  const results={}
  try{
   await wait(800)
   await shot(phone?'mobile':'welcome')
   if(phone){
    const client=await p.context().newCDPSession(p)
    const touch=(type,...pts)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))})
    const a=await state()
    let rect=await p.locator('#pad').boundingBox(),x=rect.x+rect.width/2,y=rect.y+rect.height/2
    await touch('touchStart',[x,y]);await touch('touchMove',[x,y-42]);await wait(440)
    await touch('touchStart',[x,y-42],[296,498]);await touch('touchMove',[x,y-42],[176,543]);await wait(160);await touch('touchEnd')
    const b=await state()
    results.touch=[b.z-a.z,b.yaw-a.yaw];console.log('Touch',results.touch)
    assert(Math.abs(b.z-a.z)>.65&&Math.abs(b.yaw-a.yaw)>.1)
    await p.tap('#openMap');await shot('mobile-map');await p.tap('#extent');await shot('mobile-overview');await p.tap('#extent');await p.tap('[data-id="2"].pin')
    assert((await state()).where==='图书馆')
    await p.tap('#openVR');await shot('mobile-vr')
    await p.tap('[data-venue="29"] .go-here')
    assert((await state()).where==='博物馆')
   }else{
    const hold=async (k,ms)=>{await p.keyboard.down(k);await wait(ms);await p.keyboard.up(k);await wait(160)}
    const press=async k=>{await p.keyboard.press(k);await wait(140)}
    const a=await state()
    await hold('w',780)
    let b=await state()
    assert(b.z-a.z>1.3)
    await p.mouse.move(802,413)
    const initial=await state()
    await p.mouse.move(1008,395,{steps:8})
    const c=await state()
    assert(initial.yaw-c.yaw>.2&&c.pitch>initial.pitch,'free look must work before any click')
    await press('Escape')
    await p.mouse.move(705,306)
    assert.equal((await state()).yaw,c.yaw)
    await p.mouse.click(705,306)
    await p.waitForFunction(()=>document.pointerLockElement===document.querySelector('#world'))
    results.lock=true
    const beforeLock=await state()
    await p.mouse.move(422,401,{steps:6});await wait(130)
    const afterLock=await state()
    results.mouse={hover:initial.yaw-c.yaw,locked:afterLock.yaw-beforeLock.yaw}
    assert(Math.abs(results.mouse.locked)>.1,'locked mouse must turn without a held button')
    await p.evaluate(()=>document.exitPointerLock())
    await p.waitForSelector('#world[data-look=off]')
    await p.mouse.move(723,460);assert.equal((await state()).yaw,afterLock.yaw)
    await press('Space');let jump=await state();await wait(820);assert(jump.y>2&&Math.abs((await state()).y-1.68)<.1)
    results.walk=[b.z-a.z,b.yaw-c.yaw,jump.y]
    await press('m');await shot('map')
    assert(await p.locator('#atlas').isVisible())
    await p.click('#extent');await shot('overview');await p.click('#extent')
    await p.fill('#find','体育');await press('Enter')
    assert((await state()).where==='远望谷体育馆')
    await p.click('#miniMap');await p.click('[data-id="2"].pin')
    assert((await state()).where==='图书馆')
    await p.click('#helpButton');await shot('help');assert((await p.locator('#materials').getAttribute('href')).includes('spot=2&view=3'));await press('Escape')
    await press('g');await shot('vr')
    assert.equal(await p.locator('.scenes a').count(),5)
    assert.equal(await p.locator('.scenes a[href*="10463636"]').count(),1)
    await p.click('[data-venue="29"] .go-here')
    assert((await state()).where==='博物馆')
    await wait(2170);await shot('museum')
    await p.click('#openVR');assert(await p.locator('#vrPanel.nearMuseum').isVisible())
    await p.click('[data-venue="2"] .go-here')
    await wait(2170);await shot('library')
    assert((await state()).where==='图书馆')
    await press('r');await press('t');await wait(2100);await shot('sunset')
    await press('t');await wait(2100);await shot('blue')
    await press('t');await press('f');assert((await state()).flying)
    await hold('e',875);assert((await state()).y>55)
    await shot('flight');await press('f');assert(!(await state()).flying)
    await press('h');assert(await p.evaluate(()=>document.body.classList.contains('clean')))
    await press('h');await press('3')
    const dl=p.waitForEvent('download',{timeout:8000})
    await p.click('#snap')
    results.screenshot=(await dl).suggestedFilename()
    await press('1')
    results.safety=await p.evaluate(()=>{
     const {places,goto,player,safe,move,keys}=walk
     const unsafe=[],different=[]
     for(let [i,pos] of places.entries()){
      goto(i,false)
      if(!safe(player.x,player.z))unsafe.push(pos[0])
      if(walk.stats().where!==pos[0])different.push([pos[0],walk.stats().where])
     }
     function simulate(x,z,yaw,len){
      Object.assign(player,{x,z,yaw,pitch:0,y:1.68,vy:0,vx:0,vz:0,floor:0,airborne:false})
      keys.add('KeyW');keys.add('ShiftLeft')
      let top=-1,min=10,samples=[],bad=0
      for(let j=0;j<len*6.25;j++){
       move(1/60);if(!safe(player.x,player.z))bad++
       if(j%100===0)samples.push([Math.round(player.x),Math.round(player.z),+player.y.toFixed(1)])
       top=Math.max(top,player.y);min=Math.min(min,player.y)
      }
      keys.clear()
      return {top,min,bad,x:player.x,z:player.z,samples}
     }
     const stairs=simulate(4,-135,Math.PI,202),library=simulate(-85,149,Math.atan2(50,25),60),wall=simulate(59,-28,Math.PI,61),east=simulate(580,75,Math.PI/2,80)
     const side=simulate(-91,123.48,Math.PI/2,24),museum=simulate(565,426,Math.PI/2,57)
     goto(0,false)
     return {unsafe,different,stairs,library,wall,east,side,museum}
    })
    console.log('Routes',JSON.stringify(results.safety))
    await wait(1700)
    await shot('plaza')
    if(!process.env.SKIP_AIR){
     const t=Date.now()
     await p.click('#real')
     const f=p.frameLocator('#reality iframe')
     await f.locator('body[data-ready],#choose-sog').waitFor({timeout:35000})
     const selector=f.locator('#choose-sog')
     if(await selector.isVisible()){
      results.air='local model selector'
      const asset='research/xdu-south-campus-cropped-8.0m.sog'
      if(fs.existsSync(asset)){
       await f.locator('#sog-file').setInputFiles(asset)
       await f.locator('body[data-ready]').waitFor({timeout:35000})
       results.air='external model ready'
      }
     }else results.air=Date.now()-t
     await wait(1100)
     console.log('Air active',results.air)
     await shot('real-in-app')
     await f.locator('#return').click({timeout:3000})
     await p.waitForFunction(()=>!document.querySelector('iframe'))
     assert((await state()).where==='礼仪广场')
    }
    const {unsafe,stairs,library,wall,east,side,museum}=results.safety
    assert(!unsafe.length&&stairs.top>6.9&&stairs.z>50&&stairs.bad===0&&library.top>2.59&&library.top<2.72&&library.x>=-122&&wall.z<-15.8&&wall.z>-20&&wall.bad===0&&east.x>=553&&east.bad===0&&results.safety.different.length===0)
    assert(side.top>6.09&&museum.top>2.23&&museum.top<2.32&&museum.x>524&&museum.x<527)
   }
   results.errors=errors
   assert(!errors.length)
   console.log(phone?'Mobile OK':'Desktop OK')
  }finally{fs.writeFileSync('qa/'+(phone?'mobile':'desktop')+'.json',JSON.stringify(results,null,2));await browser.close()}
 }
 if(process.argv[2]!=='desktop')await run(true)
 if(process.argv[2]!=='mobile')await run(false)
})().catch(e=>{console.log(e.stack);process.exit(1)})
