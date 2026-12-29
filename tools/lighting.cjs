// Exercise actual keyboard, click/touch and URL controls in an offline browser.
const {start}=require('./test.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs')
async function test(phone){
 const {p,browser,errors}=await start('index.html',phone?390:1440,phone?844:900,phone)
 try{
  const click=id=>phone?p.tap(id):p.click(id)
  const shot=async id=>{await p.waitForTimeout(210);await p.screenshot({path:'qa/light-'+(phone?'touch-':'')+id+'.jpg',quality:94})}
  const state=()=>p.evaluate(()=>walk.stats())
  const panel=async()=>{
   await click('#helpButton')
   await p.waitForSelector('#helpPanel[open]')
   const size=await p.locator('.helpContent').evaluate(d=>[d.scrollWidth,d.clientWidth])
   assert(size[0]<=size[1]+1)
  }
  const picks=[]
  await panel()
  await shot('panel')
  const supports=!(await p.isDisabled('#modeHigh'))
  assert.equal((await state()).quality,phone||!supports?'lite':'high')
  const preset=async(id,phase,wet)=>{
   await click('#favourites [data-spot="'+id+'"][data-phase="'+phase+'"]')
   await p.waitForSelector('#helpPanel',{state:'hidden'})
   const o=await state()
   const title=await p.evaluate(id=>walk.places[id][0],id)
   assert.equal(o.where,title)
   assert.equal(o.period,phase)
   assert.equal(o.wet,wet)
   await shot(id+'-'+phase)
   picks.push([o.where,o.quality,o.wet,o.period])
  }
  await preset(13,0,false)
  await panel();await click('#groundWet')
  assert((await state()).wet)
  await click('#day');assert.equal((await state()).period,1)
  await shot('gold')
  await panel()
  assert.equal(await p.getAttribute('#groundWet','aria-pressed'),'true')
  await click('#groundDry')
  assert.equal((await state()).wet,false)
  if(!phone){
   await p.keyboard.press('y')
   await p.keyboard.press('t')
   assert.equal((await state()).period,2);assert.equal((await state()).wet,true)
   await p.keyboard.press('/')
  }else await panel()
  await preset(30,0,false)
  await panel();await preset(13,1,true)
  await panel();await preset(49,1,false)
  await panel();await preset(2,2,false)
  await panel();await preset(21,2,true)
  async function change(q){
   await panel()
   await Promise.all([p.waitForURL(u=>u.searchParams.get('quality')===q,{waitUntil:'domcontentloaded'}),click(q==='lite'?'#modeLite':'#modeHigh')])
   await p.waitForFunction(()=>window.walk?.ready,null,{timeout:60000})
   const a=await state()
   assert(a.wet&&a.period===2&&a.quality===q&&a.where==='A 楼')
   await shot(q)
  }
  if(supports&&!phone){await change('lite');await change('high')}
  for(let [i,ph,w] of [[0,0,false],[1,1,true],[2,2,false]]){
   let size=await p.evaluate(({ph,w})=>{
    walk.switchTime(ph,false);walk.changeSurface(w,false);walk.renderAt(1.4)
    const c=document.getElementById('world')
    const size=c.toDataURL('image/jpeg',.91).length
    const gl=c.getContext('webgl2');if(gl.getError()!==0)throw Error('WebGL error')
    return size
   },{ph,w})
   assert(size>16000)
   picks.push(size)
  }
  assert(new Set(picks.slice(-3)).size===3)
  assert.deepEqual(errors,[])
  fs.writeFileSync('qa/lighting'+(phone?'-phone':'')+'.json',JSON.stringify({phone,supports,picks,errors},null,2))
  console.log('OK',phone?'coarse pointer':'desktop',picks)
 }finally{await browser.close()}
}
;(async()=>{await test(false);await test(true)})().catch(e=>{console.error(e);process.exit(1)})
