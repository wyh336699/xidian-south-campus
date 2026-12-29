const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const root=path.dirname(path.resolve(process.env.TARGET_WALK||'index.html'))
const url=pathToFileURL(path.join(root,'建模资料.html')).href
const checkWalk=async(p,where)=>{
 await p.waitForSelector('body[data-ready="1"]',{timeout:45000})
 assert.equal(await p.textContent('#near'),where)
}
async function test(browser,phone){
 const p=await browser.newPage({viewport:phone?{width:360,height:780}:{width:1440,height:900},hasTouch:phone,isMobile:phone,deviceScaleFactor:1})
 const errors=[]
 await p.context().setOffline(true)
 p.on('pageerror',e=>errors.push(e.message));p.on('requestfailed',r=>errors.push(r.url()))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 const shot=async n=>{await p.waitForTimeout(200);await p.screenshot({path:'qa/gallery-'+(phone?'touch-':'')+n+'.jpg',quality:94})}
 try{
  await p.goto(url);await shot('new')
  async function fit(){
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  }
  await fit();assert.equal(await p.locator('article').count(),11)
  await p.locator('figure button').first().click()
  assert((await p.locator('figure img').first().getAttribute('src')).endsWith('-above.webp'))
  await p.click('[data-tab=walk]');await shot('all');await fit()
  assert.equal(await p.locator('article').count(),72)
  await p.evaluate(async()=>{
   for(const img of document.images)img.loading='eager'
   await Promise.all([...document.images].map(i=>i.decode()))
  })
  await p.fill('#q','未来信息');assert.equal(await p.locator('article').count(),1)
  await p.click('[data-tab=refs]');await fit()
  const count=JSON.parse(fs.readFileSync(path.join(root,'research/references.json'))).length
  assert.equal(await p.locator('article').count(),count)
  await p.fill('#q','波面');assert(await p.locator('article').count()>=1)
  await p.goto(url+'?spot=31&view=13');await fit();await shot('future')
  assert.equal(await p.getAttribute('#airlink','href'),'reality.html#13')
  assert((await p.locator('article').count())>=3)
  await p.click('figure button')
  await p.locator('figure a').first().click()
  await checkWalk(p,'未来信息科技创新研究大楼')
  assert.equal(await p.getAttribute('#tourLook','aria-pressed'),'true')
  await p.goto(url+'?spot=71&view=35')
  assert.equal(await p.getAttribute('#airlink','href'),'reality.html#35')
  assert.equal(await p.getAttribute('#walklink','href'),'index.html?spot=71')
  await p.click('a[href$="map=3d"]')
  await p.waitForSelector('#birdMap:visible',{timeout:45000})
  await p.waitForSelector('body[data-ready="1"]')
  await p.waitForTimeout(650)
  await shot('map')
  assert.deepEqual(errors,[])
  console.log('Gallery: 72 ground views, 11 stops,',count,'source records, direct links, no requests',phone?'touch':'desktop')
 }finally{await p.close()}
}
;(async()=>{
 fs.mkdirSync('qa',{recursive:true})
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--no-first-run']})
 try{await test(browser,false);await test(browser,true)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
