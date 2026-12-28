const fs=require('fs')
const {chromium}=require('playwright')
fs.mkdirSync('qa',{recursive:true})
const path=require('path'), {pathToFileURL}=require('url')
async function start(file='index.html',width=1366,height=768,phone=false){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--no-first-run','--disable-background-timer-throttling']})
 const p=await browser.newPage({viewport:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:1})
 const errors=[]
 await p.context().setOffline(true)
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Network request '+r.url().slice(0,150))})
 p.on('pageerror',e=>{errors.push(e.message);console.log('page error',e.message.slice(0,1900),e.stack?.slice(0,590))})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.type()!=='debug')console.log(m.type(),m.text().slice(0,1600))})
 const time=Date.now()
 await p.goto(pathToFileURL(path.resolve(file)).href+'?test=1',{waitUntil:'domcontentloaded',timeout:90000})
 console.log('DOM in',Date.now()-time)
 await p.waitForFunction(()=>window.walk?.ready,null,{timeout:45000})
 console.log('Loaded in',Date.now()-time,await p.evaluate(()=>walk.stats()))
 return {browser,p,errors}
}
async function run(){
 const {browser,p,errors}=await start(process.argv[2]||'index.html')
 try{
 for(let l of (process.argv[3]||'0').split(',')){
  await p.evaluate(i=>walk.goto(+i),l)
  await p.waitForTimeout(550)
  await p.screenshot({path:'qa/view'+l+'.jpg',quality:93,timeout:30000})
  console.log(l,await p.evaluate(()=>walk.stats()))
 }
 if(errors.length)process.exitCode=1
 }finally{await browser.close()}
}
module.exports={start}
if(require.main===module)run().catch(e=>{console.log(e);process.exit(1)})
