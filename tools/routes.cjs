const {start}=require('./test.cjs'),fs=require('fs'),assert=require('assert')
;(async()=>{
 const phone=process.argv[2]==='mobile'
 const {browser,p,errors}=await start(process.env.TARGET_WALK||'index.html',phone?390:1366,phone?844:768,phone)
 const out='qa/'+(phone?'touch-':'')+'route'
 try{
 await p.click('#openMap')
 await p.click('#onfoot')
 await p.click('.pin[data-id="2"]')
 await p.waitForTimeout(900);await p.screenshot({path:out+'.jpg',quality:94})
 let r=await p.evaluate(()=>[walk.route.goal,walk.route.length])
 console.log('Guidance',r)
 assert(r[0]===2&&r[1]>200)
 await p.keyboard.down('w');await p.waitForTimeout(800);await p.keyboard.up('w')
 await p.keyboard.press('m');await p.waitForTimeout(350);await p.screenshot({path:out+'-map.jpg',quality:94})
 await p.keyboard.press('Escape');await p.click('#stopRoute');assert(await p.evaluate(()=>walk.route.goal===-1))
 const records=await p.evaluate(()=>{
  const {places,pathfind,safe}=walk,result=[]
  const spawns=places.map((p,i)=>{walk.goto(i,false);return [walk.player.x,walk.player.z]})
  for(let a=0;a<places.length;a++){
   for(let b=0;b<places.length;b++){
    if(a===b)continue
    let t=performance.now(),pts=pathfind(spawns[a],spawns[b],safe)
    const ms=performance.now()-t
    let len=0
    if(pts)for(let j=1;j<pts.length;j++)len+=Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1])
    result.push({a,b,ms:Math.round(ms*10)/10,length:len.toFixed(1),pass:!!pts})
   }
  }
  return result
 })
 console.log('n',records.length,'max ms',Math.max(...records.map(r=>r.ms)),'failed',records.filter(r=>!r.pass).slice(0,20))
 fs.writeFileSync(out+'s.json',JSON.stringify(records,null,2))
 assert(records.every(r=>r.pass));assert.equal(errors.length,0)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
