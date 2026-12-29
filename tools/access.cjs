const {start}=require('./test.cjs'),assert=require('node:assert/strict')
;(async()=>{
 for(const phone of [false,true]){
 const {browser,p,errors}=await start(process.env.TARGET_WALK||'index.html',phone?390:1300,phone?844:720,phone)
 try{
 const result=await p.evaluate(()=>{
  const {places,goto,safe,player,pathfind}=walk
  const shots=places.map((_,i)=>{goto(i,false);return [player.x,player.z]})
  const fail=[],spots=[],gaps=[],complex=[]
  shots.forEach((b,i)=>{
   const ps=pathfind(shots[0],b,safe)
   if(!ps)fail.push([i,b])
   if(!safe(...places[i].slice(1,3)))spots.push([i,b])
   if(ps)for(let k=1;k<ps.length;k++){
    const [x,z]=ps[k-1],[u,v]=ps[k],d=Math.ceil(Math.hypot(x-u,z-v)/.06)
    for(let j=0;j<d;j++){
     let a=x+(u-x)*j/d,c=z+(v-z)*j/d
     if(!safe(a,c))gaps.push([i,a,c])
    }
   }
   if(ps&&ps.length>80)complex.push([i,ps.length])
  })
  return {fail,spots,gaps:gaps.slice(0,20),complex}
 })
 console.log(JSON.stringify({result,errors}))
 assert.deepEqual(errors,[])
 assert.deepEqual(result.fail,[]);assert.deepEqual(result.spots,[]);assert.deepEqual(result.gaps,[])
 }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)})
