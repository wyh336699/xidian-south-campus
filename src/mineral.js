// Weathered limestone, aggregate and fired brick share the concrete scan.
// The original palette is the reference for albedo. Noise never replaces
// the wall layout, real apertures or trim.
import * as T from '../vendor/build/three.module.min.js'
import {hardUniforms,hardGLSL} from './surfaces.js'
export function masonry(paint,kind){
 const brick=kind==='brick',plain=kind==='mixed'
 const base=`
    vec3 wn=inverseTransformDirection(normalize(vNormal),viewMatrix);
    vec3 axisU=normalize(vec3(wn.z+.0003,0.,-wn.x));
    if(abs(wn.y)>.93)axisU=vec3(1.,0.,0.);
    vec3 axisV=normalize(cross(wn,axisU));
    vec2 st=vec2(dot(vPosW,axisU),dot(vPosW,axisV));
    float vertical=1.-smoothstep(.16,.9,abs(wn.y));
    float nearLayer=1.-smoothstep(43.,136.,length(vViewPosition));
    vec2 rawUv=st*${brick?'.47':'.273'};
    vec2 localRelief=texture2D(mortarN,rawUv).xy-.5;
    float stoneChip=greyStone(rawUv);
    float clouds=greyStone(rawUv.yx*.463+vec2(.61,.92));
    float porous=.65*(stoneChip-.99)+.35*(clouds-1.);
    float flecks=snoise(st*59.);
    float mottle=snoise(st*.486+7.);
    float rain=snoise(st*vec2(5.3,.41))*.46+snoise(st*vec2(1.49,.15))*.54;
    float age=1.-smoothstep(-.44,1.46,vPosW.y+.57*mottle+.28*rain);
    float damp=(1.-smoothstep(-.071,.17,vPosW.y))*(1.-abs(wn.y));
    float luma=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    float red=max(0.,diffuseColor.r-diffuseColor.g);
    float mineral=${plain?'smoothstep(.152,.53,luma)*(1.-smoothstep(.14,.31,red))':'1.'};
    float speckle=(.17*(flecks-.5)+.104*(mottle-.5)+.142*(rain-.5))*.78;
    vec2 bump=localRelief*.63;
    float flatEdge=1.;
    diffuseColor.rgb*=mix(.84,1.,smoothstep(-.06,.97,vPosW.y))*(.987+.54*speckle);
    diffuseColor.rgb*=1.+mineral*(porous*${plain?'.195':brick?'.46':'.29'}+.56*speckle);
    diffuseColor.rgb*=1.-mineral*(.18*age+.207*damp);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.88,.85,.72),mineral*age*.47);
    ${plain?`
     // Edge darkening on precast panels and caps. Do not change the thin dark rails.
     vec3 rim=max(vec3(0.),(.5-abs(vUnit))*vMetric);
     float corner=min(max(rim.x,rim.y),min(max(rim.z,rim.x),max(rim.y,rim.z)));
     float bevel=(1.-smoothstep(.001,.019,corner))*nearLayer;
     float topDrip=vertical*(1.-smoothstep(.013,.37,rim.y))*step(.11,vUnit.y);
     float runOff=(.047+rain*.19)*topDrip;
     diffuseColor.rgb*=1.-mineral*(runOff+.049*bevel);
     flatEdge=1.-.38*bevel;
     bump*=mineral*.83;
    `:`
     vec2 uv=st*${brick?'vec2(3.92,12.18)':'vec2(.88,1.43)'};
     vec2 aa=clamp(fwidth(uv),vec2(.00001),vec2(1.));
     ${brick?'uv.x+=mod(floor(uv.y),2.)*.5;':''}
     vec2 cell=fract(uv);
     float tile=hash(floor(uv));
     vec2 edge=min(cell,1.-cell);
     vec2 size=${brick?'vec2(.026,.072)':'vec2(.0056,.008)'};
     vec2 joint=1.-smoothstep(.33*size,size+aa*.74,edge);
     vec2 lip=1.-smoothstep(.86*size,2.21*size+aa*.74,edge);
     float crisp=(1.-smoothstep(.21,.86,aa.y))*vertical;
     float grout=max(joint.x,joint.y)*crisp;
     float bevel=max(lip.x,lip.y)*crisp;
     float stoneTint=(tile-.5)*${brick?'.42':'.157'}*vertical*(1.-smoothstep(.39,1.3,aa.y));
     diffuseColor.rgb*=1.+stoneTint;
     bump+=(lip-joint)*crisp*sign(cell-.5)*.487;
     diffuseColor.rgb*=1.-bevel*.089;
     ${brick?`
       vec3 filler=vec3(.326,.288,.248)*(.83+.21*stoneChip);
       diffuseColor.rgb=mix(diffuseColor.rgb,filler,grout*.81);
       diffuseColor.rgb*=vec3(1.02,.925,.90);
       float oxide=(hash(floor(uv)+5.)-.5)*.21;
       diffuseColor.rgb.gb*=1.-oxide*crisp;
     `:`
       diffuseColor.rgb*=1.-grout*.58;
       float streak=clamp(.23-rain*.37,0.,.17)*vertical;
       diffuseColor.rgb*=1.-streak;
     `}
    `}
 `
 const end=`
    vec3 N=inverseTransformDirection(normal,viewMatrix);
    vec3 D=normalize(vPosW-cameraPosition);
    vec3 R=reflect(D,N);
    float spec=pow(max(0.,dot(R,lightDir)),${brick?'22.':'34.'});
    vec3 exterior=reflectedLight.directDiffuse/max(vec3(.008),diffuseColor.rgb);
    float fres=pow(clamp(1.-abs(dot(D,N)),0.,1.),3.);
    outgoingLight+=exterior*spec*mineral*.048;
    outgoingLight+=skyHaze*(.004+.027*fres)*mineral*(1.-.96*lit);
    outgoingLight*=mix(.967,1.,flatEdge);
 `
 const m=paint(new T.MeshLambertMaterial(),base,end,hardUniforms)
 const init=m.onBeforeCompile
 m.onBeforeCompile=s=>{
  init(s)
  s.vertexShader='varying vec3 vMetric,vUnit;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vUnit=position;
   #ifdef USE_INSTANCING
    vMetric=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   #else
    vMetric=vec3(1.);
   #endif
  `)
  s.fragmentShader='varying vec3 vMetric,vUnit;\n'+hardGLSL+s.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   normal=normalize(normal+mat3(viewMatrix)*(bump.x*axisU+bump.y*axisV)*nearLayer);
  `)
 }
 return m
}
