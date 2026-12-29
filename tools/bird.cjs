const {start}=require('./test.cjs'),assert=require('node:assert/strict')
async function run(phone){
 const W=phone?390:1536,H=phone?844:900,name='qa/bird'+(phone?'-touch':'')
 const {p,browser,errors}=await start(process.env.TARGET_WALK||'index.html',W,H,phone)
 const capture=async ext=>{await p.waitForTimeout(430);await p.screenshot({path:name+ext+'.jpg',quality:94})}
 const player=()=>p.evaluate(()=>{const {x,y,z,yaw,pitch,flying}=walk.player;return [x,y,z,yaw,pitch,flying]})
 const check=()=>p.evaluate(()=>{
  const found=[...document.querySelectorAll('#birdPins button:not([hidden])')]
  const xx=found.map(b=>b.getBoundingClientRect()),bad=[]
  xx.forEach((r,i)=>{
   if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)bad.push([i])
   for(let j=0;j<i;j++){let a=xx[j];if(a.top<r.bottom&&a.bottom>r.top&&a.left<r.right&&a.right>r.left)bad.push([i,j])}
  })
  return {count:xx.length,recent:found.filter(b=>b.matches('.new')).length,bad}
 })
 try{
  await p.waitForTimeout(800)
  const original=await player()
  if(phone){await p.tap('#openMap');await p.tap('#mapBird')}else await p.keyboard.press('o')
  await p.waitForSelector('#birdMap:visible')
  await capture('')
  const all=await check()
  console.log('all',all)
  await p.click('[data-layer=new]')
  await capture('-new')
  const rec=await check()
  console.log('new',rec)
  assert.deepEqual(all.bad,[]);assert.deepEqual(rec.bad,[])
  assert.equal(rec.recent,11);assert.equal(rec.count,11)
  await p.click('[data-layer=none]');await capture('-clean')
  assert.equal((await check()).count,0)
  await p.click('#birdCW');await p.click('#birdIn');await capture('-turn')
  if(phone){
   const cdp=await p.context().newCDPSession(p)
   const point=(x,y,id)=>({x,y,id})
   for(let i=0;i<=6;i++)await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[point(140-6*i,300-10*i,1),point(250+8*i,550-4*i,2)]})
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }else{
   await p.mouse.move(W*.57,H*.7);await p.mouse.down({button:'right'})
   await p.mouse.move(W*.39,H*.55,{steps:5});await p.mouse.up({button:'right'})
   await p.mouse.wheel(0,-246)
  }
  await p.click('[data-layer=all]');await capture('-zoom')
  assert.deepEqual((await check()).bad,[])
  await p.click('#birdReset');await p.click('#birdHere');await capture('-here')
  await p.click('#leaveBird')
  assert.deepEqual(await player(),original)
  assert.equal(await p.getAttribute('#world','data-look'),'hover')
  await capture('-back')
  await p.keyboard.press('o');await p.click('#flatButton')
  await p.waitForSelector('#atlas[open]')
  await p.click('#mapBird')
  await p.click('[data-layer=new]');await p.click('[data-site="31"]')
  assert.equal(await p.textContent('#tourStop'),'未来信息科技创新研究大楼')
  assert.equal((await player())[5],false)
  await p.keyboard.press('b')
  const bou=await player()
  assert.equal(bou[5],true)
  await p.keyboard.press('o');await p.waitForSelector('#birdMap:visible');await p.keyboard.press('Escape')
  assert.deepEqual(await player(),bou)
  await capture('-building')
  assert.deepEqual(errors,[])
  console.log('returned to tour, layers, orbit, atlas and hover passed',phone?'touch':'desktop')
 }finally{await browser.close()}
}
;(async()=>{for(const mode of [false,true])await run(mode)})().catch(e=>{console.error(e);process.exit(1)})
