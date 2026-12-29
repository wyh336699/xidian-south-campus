// The build embeds the seven unmodified CC0 JPEGs. No texture fetches from a scene.
import * as T from '../vendor/build/three.module.min.js'
import asphalt from '../materials/asphalt_02_diff_1k.jpg'
import roadRelief from '../materials/asphalt_02_disp_1k.jpg'
import bark from '../materials/bark_brown_02_diff_1k.jpg'
import barkRelief from '../materials/bark_brown_02_disp_1k.jpg'
import mortar from '../materials/concrete_floor_02_diff_1k.jpg'
import mortarNormal from '../materials/concrete_floor_02_nor_gl_1k.jpg'
import turf from '../materials/leafy_grass_diff_1k.jpg'

let ready=[]
function tile(src,linear=false,anisotropy=6){
 const im=new Image()
 const tx=new T.Texture(im)
 tx.colorSpace=linear?T.NoColorSpace:T.SRGBColorSpace
 tx.wrapS=tx.wrapT=T.RepeatWrapping
 tx.anisotropy=anisotropy
 im.src=src
 ready.push(im.decode().then(()=>{tx.needsUpdate=true}))
 return tx
}
export const flake=tile(asphalt),relief=tile(roadRelief,true),wood=tile(bark),furrows=tile(barkRelief,true)
export const stone=tile(mortar),stoneN=tile(mortarNormal,true),grass=tile(turf)
export const loaded=Promise.all(ready)
export const hardUniforms={mortar:{value:stone},mortarN:{value:stoneN}}
export const hardGLSL=`
uniform sampler2D mortar,mortarN;
float greyStone(vec2 st){
 vec3 al=texture2D(mortar,st).rgb;
 return dot(al,vec3(1.6,3.1,1.04));
}
`
// An independent stream for visual detail, kept separate from site generation.
export function sequence(seed){
 let state=seed>>>0
 return (a=0,b=1)=>{
  state=(Math.imul(state,1664525)+1013904223)>>>0
  return a+(b-a)*(state/4294967296)
 }
}
