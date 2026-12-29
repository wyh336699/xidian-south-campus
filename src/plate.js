import {T,PI,plan,surface,texture,addMesh,island,terrain} from './core.js'

// Reuse the walk's ground texture in the north-oriented local coordinate frame.
// The base is inset slightly to keep its top from fighting the painted surface.
export function buildPlate(material,ground,backdrop){
 terrain.push(ground,backdrop)
 let path=plan.boundary
 // The east gate standing area extends a little beyond the OSM boundary.
 const notch=path.findIndex(([x,z])=>x>555&&x<560&&z>110&&z<120)
 if(notch>=0)path=path.slice(0,notch).concat([[611,116],[611,39]],path.slice(notch+4))
 const shape=new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)))
 const top=new T.ShapeGeometry(shape).rotateX(-PI/2)
 const {position,uv}=top.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,(position.getX(i)+1024)/2048,1-(position.getZ(i)+768)/2048)
 const roof=addMesh(top,material,0,0,0,false);roof.receiveShadow=true
 const base=addMesh(new T.ExtrudeGeometry(shape,{depth:24,bevelEnabled:false}).rotateX(-PI/2),
  new T.MeshLambertMaterial({color:0xe5e0ca}),0,-24.22,0,false)
 const c=surface(1024)
 c.translate(512,365);c.scale(.43,.43)
 c.beginPath()
 path.forEach(([x,z],j)=>j?c.lineTo(x,z):c.moveTo(x,z))
 c.closePath()
 c.fillStyle='#2b4740';c.shadowColor='#274434';c.shadowOffsetX=9;c.shadowOffsetY=12;c.shadowBlur=25;c.fill()
 c.shadowBlur=5;c.shadowOffsetX=2;c.shadowOffsetY=2;c.fill()
 const shadow=addMesh(new T.PlaneGeometry(1024/.43,1024/.43).rotateX(-PI/2),
  new T.MeshBasicMaterial({map:texture(c),transparent:true,opacity:.23,depthWrite:false}),0,-24.4,147/.43,false)
 island.push(roof,base,shadow)
 for(const o of island)o.visible=false
}
