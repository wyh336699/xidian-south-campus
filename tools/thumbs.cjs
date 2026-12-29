// Regenerate the index of views with the local renderer. No photos, browser chrome
// or personal files are used. Attribution stays with every exported image.
const {start}=require('./test.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const out='views'
 fs.mkdirSync(out,{recursive:true})
 const {p,browser,errors}=await start('index.html',1600,900)
 try{
  const rows=await p.evaluate(()=>walk.places.map(([name,x,z,u,v,pitch,air,short],id)=>({
   id,name,short,air,station:walk.newWalk.indexOf(id)+1
  })))
  for(const {id,station,name} of rows){
   for(const high of station?[0,1]:[0]){
    const data=await p.evaluate(({id,station,high})=>{
     if(high){walk.tour(station-1);walk.toggleOverview()}
     else walk.goto(id,false)
     const c=document.createElement('canvas');c.width=800;c.height=450
     const g=c.getContext('2d',{alpha:false})
     g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
     g.drawImage(document.querySelector('#world'),0,0,800,450)
     g.save();g.font='11px Arial';g.textAlign='right';g.fillStyle='#ffffffed'
     g.shadowColor='#081b14';g.shadowBlur=3
     g.fillText('© OpenStreetMap contributors',790,439)
     g.restore()
     return [c.toDataURL('image/webp',.86).split(',')[1],walk.stats().where]
    },{id,station,high})
    assert.equal(data[1],name)
    const file='views/'+id+(high?'-above':'')+'.webp'
    const buffer=Buffer.from(data[0],'base64')
    if(buffer.length<5000||buffer.toString('ascii',8,12)!=='WEBP')throw Error('Blank frame '+id)
    fs.writeFileSync(file,buffer)
   }
  }
  assert.deepEqual(errors,[])
  fs.writeFileSync('src/previews.json',JSON.stringify(rows,null,1)+'\n')
  console.log(rows.length,'walk views and',rows.filter(r=>r.station).length,'aerial views')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
