// Validate both local viewer modes. Optionally supply SOG_FILE for the picker.
const {start}=require('./test.cjs')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
;(async()=>{
 const {p,browser,errors}=await start(process.env.TARGET_WALK||'index.html',1216,760)
 try{
  await p.evaluate(()=>walk.goto(31,false))
  await p.click('#real')
  const air=p.frameLocator('#reality iframe')
  const picker=air.locator('#choose-sog')
  await air.locator('body[data-ready],#choose-sog').waitFor({timeout:55000})
  if(await picker.isVisible()){
   const f=process.env.SOG_FILE||'research/xdu-south-campus-cropped-8.0m.sog'
   if(!fs.existsSync(f)){
    assert.deepEqual(errors,[])
    console.log('Local model selector available. Set SOG_FILE to test the model.')
    return
   }
   await air.locator('#sog-file').setInputFiles(path.resolve(f))
   await air.locator('body[data-ready]').waitFor({timeout:55000})
  }
  await p.waitForTimeout(1200)
  assert.equal(await air.locator('#places').inputValue(),'13')
  await p.screenshot({path:'qa/first-future-flight.jpg',quality:91})
  const titles=await air.locator('#places option').allTextContents()
  assert.equal(titles.length,36);assert(titles[13].includes('未来信息'))
  for(let i=0;i<titles.length;i++){
   await air.locator('#places').selectOption(String(i));await p.waitForTimeout(2080)
   const selected=await air.locator('#places').inputValue()
   assert.equal(+selected,i)
   await p.screenshot({path:'qa/camera'+i+'.jpg',quality:90})
   if(i%10===0)console.log('Aerial view',i,titles[i])
  }
  await air.locator('#mode').click();await p.keyboard.down('w');await p.waitForTimeout(310);await p.keyboard.up('w')
  await p.keyboard.press('f');await p.waitForTimeout(400)
  await air.locator('#reset').click();await air.locator('#return').click()
  await p.waitForFunction(()=>!document.querySelector('#reality iframe'))
  assert.equal(await p.textContent('#near'),'未来信息科技创新研究大楼')
  assert.deepEqual(errors,[])
  console.log('Verified camera list, 36 selections, flight controls and return to walk.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
