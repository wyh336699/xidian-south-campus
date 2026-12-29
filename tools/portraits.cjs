// Render thumbnails from the local Three.js world with networking disabled.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {start}=require('./test.cjs')
async function run(){
 const {browser,p,errors}=await start('index.html',992,756)
 try{
  await p.evaluate(()=>walk.freeze())
  const shots={}
  const actors=JSON.parse(fs.readFileSync('src/animals.json','utf8'))
  for(const {id,water} of actors){
   const shot=await p.evaluate(({id,water})=>{
    walk.observe(id)
    walk.wildlife.zoom(1)
    walk.wildlife.rotate(water?51:-62,water?-15:-21)
    walk.sample(.513)
    const world=document.getElementById('world')
    const [x,y]=walk.wildlife.portrait()
    const image=document.createElement('canvas')
    image.width=image.height=212
    const ctx=image.getContext('2d',{alpha:false})
    ctx.imageSmoothingQuality='high'
    const size=Math.min(world.width,world.height*(water?1.09:.70))
    const left=Math.max(0,Math.min(world.width-size,x*world.width-size*.50))
    const top=Math.max(0,Math.min(world.height-size,y*world.height-size*.475))
    ctx.drawImage(world,left,top,size,size,0,0,image.width,image.height)
    return image.toDataURL('image/webp',.86)
   },{id,water})
   assert.match(shot,/^data:image\/webp;base64,/)
   assert(shot.length>1300)
   shots[id]=shot
   console.log(id,shot.length)
  }
  assert.deepEqual(errors,[])
  fs.writeFileSync('src/portraits.json',JSON.stringify(shots,null,2)+'\n')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exit(1)})
