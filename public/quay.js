import {buildingFinish} from './realism.js';
import {onDuty,person} from './business.mjs';
import {reachFor} from './lead-character.js';
import {treeBlocks} from './flood.mjs';
import {shopLife} from './shop-life.js';
import {fitShops} from './interiors.js';
import {crossingSpan} from './soundscape.mjs';
import {tableRoutine,setTask} from '/daily.js';
import {clipInstances} from './render-budget.js';
import {ahead,gap} from './world-stream.mjs';
import {terminalScenery} from './terminal.js';
import {buildIkeja} from './ikeja.js';
import {ikejaLand} from './ikeja.mjs';
import {buildMainland} from './mainland.js';
import {mainlandLand} from './mainland.mjs';
import {buildVictoria} from './victoria.js';
import {viLand} from './victoria.mjs';
import {ikoyiSites,ikoyiLand} from './lekki.mjs';
import {lekkiBuildings} from './lekki.js';
import {palettes} from './dead-air.mjs';
import {finishes} from './quay-stories.mjs';
import {addWake} from './playground.js';
import * as T from '/three.module.js';
import {linkX,lekkiDrop,centerX,shoreZ,deck,docks,suiteX,mart,records,venues,deckAt,openAt,sailing} from './quay.mjs';
import {sway} from './breeze.mjs';
import {palmGeometry} from './waterfront.js';
import {footprint,footprintsOverlap} from './collision.js';

import {makeContactShadow} from './city.js';
// Bake proximity to walls and shaded interiors once in deck coordinates.
// This also grounds the storefronts when phone shadow maps are disabled.
function quaySurface(obstacles,roofs,wide=false){
  const c=document.createElement('canvas');c.width=1032;c.height=648;
  const extent=wide?[866,342,530,-320]:[86,54,43,0];
  const [w,d,dx,dz]=extent;
  const g=c.getContext('2d');g.scale(c.width/w,c.height/d);g.translate(dx,dz);
  g.fillStyle='white';g.fillRect(-dx,-dz,w,d);
  g.fillStyle='black';
  function shade({x,z,w,d},spread,strength){
    for(let i=1;i<=9;i++){
      const e=spread*(i/9)**1.6;
      g.globalAlpha=strength/9;
      g.fillRect(x-w-e,z-d-e,2*(w+e),2*(d+e));
    }
  }
  for(const b of roofs){
    shade(b,1.25,.69);
    if(b.z<32)shade({x:b.x,z:19.12,w:6.58,d:.79},1,.43);
  }
  for(const b of obstacles){
    if(b.z<0||b.h<.25||b.w>15)continue;
    shade(b,Math.min(1.24,.16+b.h*.32),.93);
  }
  const mask=new T.CanvasTexture(c);mask.flipY=false;
  const grit=new T.TextureLoader().load('/walk-color.jpg');
  grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.anisotropy=4;
  const mat=new T.MeshStandardMaterial({roughness:.79});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.quayExtent={value:new T.Vector4(...extent)};
    shader.uniforms.quayMask={value:mask};
    shader.uniforms.quayGrain={value:grit};
    const vars='varying vec3 quayPos,quayAxis;\n';
    shader.vertexShader=vars+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      quayPos=(instanceMatrix*vec4(position,1.)).xyz;
      quayAxis=abs(normalize(mat3(instanceMatrix)*normal));
    `);
    shader.fragmentShader=vars+'uniform vec4 quayExtent; uniform sampler2D quayMask,quayGrain;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 surface=quayAxis.y>.6?quayPos.xz:vec2(quayAxis.x>.6?quayPos.z:quayPos.x,quayPos.y);
      float fine=texture2D(quayGrain,surface*.32).r;
      float patina=texture2D(quayGrain,mat2(.068,-.044,.044,.068)*surface).r;
      float stone=clamp(1.+(fine-.35)*3.1+(patina-.35)*2.,.32,1.48);
      float shade=texture2D(quayMask,(quayPos.xz+quayExtent.zw)/quayExtent.xy).r;
      float wall=1.-quayAxis.y;
      float skirt=wall*(1.-smoothstep(.01,.24+patina*.63,quayPos.y));
      float base=smoothstep(-.1,.0,quayPos.z)*(1.-smoothstep(.05,2.7,quayPos.y));
      float occ=mix(1.,shade,base*(1.-.48*wall));
      diffuseColor.rgb*=mix(vec3(.12,.15,.19),vec3(.94,.96,1.),occ)*stone*(1.-.39*skirt);
      // Rain tracks under eaves on plaster, and varied joints on rendered walls.
      if(wall>.8){
        float streak=texture2D(quayGrain,surface*vec2(.57,.047)).r;
        float stain=smoothstep(.12,.42,.62-streak)*(.16+.15*skirt);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.71,.64,.52),stain);
        float line=abs(fract((quayPos.y-.11)*.3125)-.5);
        diffuseColor.rgb*=1.-.18*(1.-smoothstep(.0,.008+fwidth(line),line))*(1.-smoothstep(.02,.14,fwidth(line)));
      }
      // Weathered recessed edges along the slab joints.
      if(quayAxis.y>.95&&abs(quayPos.y-(quayExtent.x>100.0 ? 0.525 : 0.0))<.002&&quayPos.z>=0.){
        vec2 seams=abs(mod(quayPos.xz+vec2(0.,1.),2.)-1.);
        float edge=min(seams.x,seams.y);
        float aa=min(.15,fwidth(edge));
        diffuseColor.rgb*=.68+.32*smoothstep(.0,.034+aa,edge);
      }
    `);
  };
  return mat;
}

const box=new T.BoxGeometry(),drum=new T.CylinderGeometry(.5,.5,1,12),orb=new T.SphereGeometry(.5,9,7);
const timber=0x905336,cream=0xffe2ae,teal=0x0d514a,black=0x1b2a30,gold=0xfdb740,navy=0x253347;
const swatches=[0xd64624,0xf5bc44,0x087466,0x2462a1,0xed875e,0xffe5bf];
// Local-space tiles preserve instance positions, shader UVs and every
// collision outline. Oversize slabs get their own bounds so they cannot
// pull a neighbourhood's small props into the camera frustum.
function cells(items,size){
  const bins=new Map();
  for(const item of items){
    const m=item[0],e=m.elements;
    const key=m.getMaxScaleOnAxis()>size?'large':Math.floor(e[12]/size)+','+Math.floor(e[14]/size);
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push(item);
  }
  return bins.values();
}
function palmGroups(parent,geometry,matrices,size){
  const material=sway(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  const result=[];
  for(const tile of cells(matrices.map(m=>[m]),size)){
    const mesh=new T.InstancedMesh(geometry,material,tile.length);
    tile.forEach(([matrix],i)=>mesh.setMatrixAt(i,matrix));
    parent.add(mesh);result.push(mesh);
    if(!treeBatches.has(parent))treeBatches.set(parent,[]);
    treeBatches.get(parent).push(mesh);
  }
  return result;
}
// Long rows of props have loose default bounding spheres. Test their
// tighter world boxes only in single-camera mode. All section roots are
// fixed translations, and dynamic doors and actors are separate children.
const sectionBounds=new WeakMap(),treeBatches=new WeakMap();
function cullSection(parent,view){
  for(const mesh of treeBatches.get(parent)??[])clipInstances(mesh,view);
  for(const {mesh,bounds} of sectionBounds.get(parent)??[]){
    mesh.visible=!view||view.intersectsBox(bounds);
    if(mesh.visible&&mesh.instanceMatrix.count>=8)clipInstances(mesh,view);
  }
}
function kit(parent){
  const batches=new Map(),dummy=new T.Object3D();
  function shape(geo,x,y,z,w,h,d,tint,pitch=0,yaw=0,roll=0){
    if(!batches.has(geo))batches.set(geo,[]);
    dummy.position.set(x,y,z);dummy.rotation.set(pitch,yaw,roll);
    dummy.scale.set(w,h,d);dummy.updateMatrix();
    batches.get(geo).push([dummy.matrix.clone(),tint]);
  }
  function block(...args){shape(box,...args);}
  function finish(surface,cellSize=80){
    for(const [geometry,items] of batches){
      const material=surface??buildingFinish(new T.MeshStandardMaterial({roughness:.76}));
      const tiles=surface&&items.length>120?cells(items,cellSize):[items];
      for(const tile of tiles){
        const mesh=new T.InstancedMesh(geometry,material,tile.length);
        tile.forEach(([m,tint],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(tint));});
        mesh.receiveShadow=mesh.castShadow=true;parent.add(mesh);
        if(surface){
          mesh.computeBoundingBox();
          if(!sectionBounds.has(parent))sectionBounds.set(parent,[]);
          sectionBounds.get(parent).push({mesh,bounds:mesh.boundingBox.clone().translate(parent.position)});
        }
      }
    }
  }
  function sign(x,y,z,w,h,base,line,caption='',yaw=Math.PI){
    const c=document.createElement('canvas');c.width=1024;c.height=Math.max(100,Math.round(1024*h/w));
    const g=c.getContext('2d');
    g.fillStyle='#'+base.toString(16).padStart(6,'0');g.fillRect(0,0,c.width,c.height);
    g.fillStyle='#ffde99';
    for(let k=0;k<2;k++){
      g.fillRect(0,6+k*(c.height-16),1024,4);
      for(let j=0;j<3;j++){
        g.save();g.translate(k?977:47,c.height*(.3+j*.2));g.rotate(.785);
        g.fillRect(-10,-10,20,20);g.restore();
      }
    }
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff6d9';
    g.font='900 '+Math.round(c.height*(caption?.41:.56))+'px sans-serif';
    g.fillText(line,512,c.height*(caption?.38:.51),840);
    if(caption){
      g.fillStyle='#ffe596';g.font='bold '+Math.round(c.height*.165)+'px sans-serif';g.fillText(caption,512,c.height*.76,845);
    }
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=6;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    mesh.position.set(x,y,z);mesh.rotation.y=yaw;parent.add(mesh);
    return mesh;
  }
  return {shape,block,finish,sign};
}
function makeFerry(scene){
  const ferry=new T.Group();scene.add(ferry);ferry.name='Quay line 01';
  const {shape,block,sign,finish}=kit(ferry);
  block(0,-.36,0,3.36,.56,10.6,teal);
  block(0,-.17,0,3.53,.25,10.8,cream);
  block(0,-.035,0,3.5,.07,10.7,0xab7444);
  for(const side of [-1,1]){
    for(const z of [-4.9,-2.55,2.55,4.9]){
      block(side*1.57,1.11,z,.072,2.24,.072,black);
      shape(orb,side*1.76,-.24,z,.23,.57,.23,black);
    }
    for(const z of [-3.66,3.66])block(side*1.65,.46,z,.08,.92,3.55,teal);
    block(0,.45,side*5.23,3.4,.89,.1,teal);
    block(side*1.55,1,side*1.98,.12,2,.12,cream);
    block(side*1.74,2.25,0,.09,.44,10.8,teal);
    sign(side*1.792,2.25,0,3.66,.38,teal,'01    MARINA   /   ÀJÀLÁ','',side*Math.PI/2);
    for(const z of [-2.9,-1.91,1.91,2.9]){
      block(side*.89,.38,z,1.09,.16,.46,0x34737b);
      block(side*.89,.68,z-.22,1.08,.56,.09,teal);
      block(side*.9,.19,z,.12,.38,.18,black);
    }
  }
  block(1.65,.44,0,.075,.9,4,teal);
  block(0,2.36,0,3.54,.17,10.84,gold);
  block(0,2.48,0,2.96,.09,10.34,cream);
  block(0,2.74,0,.24,.5,.24,navy);
  block(0,.48,4.54,2,.96,.53,teal);
  block(0,1.38,5.1,3.25,.93,.08,0x445e6a);
  block(0,.74,-4.87,2.35,.43,.39,teal);
  sign(0,.68,-5.30,2.87,.40,teal,'QUAY LINE   01');
  sign(0,.68,5.30,2.87,.40,teal,'QUAY LINE   01','',0);
  finish();
  return ferry;
}
export function makeQuay(scene,character,district){
  const root=new T.Group();root.name='Àjàlá Quay';root.position.set(centerX,deck,shoreZ);scene.add(root);
  const {shape,block,sign,finish}=kit(root);
  const obstacles=[],roofs=[],lights=[],locals=[];
  const solid=(x,y,z,w,h,d,tint)=>{
    block(x,y,z,w,h,d,tint);
    obstacles.push({x,z,w:w/2,d:d/2,h:y+h*.5});
  };
  const lamp=(x,y,z,intensity)=>{
    const l=new T.PointLight(0xffce86,intensity,9,1.7);
    root.add(l);l.position.set(x,y,z);lights.push(l);
  };
  // Terracotta waterfront with expansion joints and a granite sea wall.
  block(0,-.58,27,86,1.13,54,0x595d51);
  for(let i=0;i<43;i++)for(let j=0;j<27;j++)
    block(-42+i*2,-.045,1+j*2,1.986,.09,1.986,[0xbc9b76,0xb09073,0xb6987a,0xc0a181,0xb79574][(i*i+j*3+i*j)%5]);
  for(let i=-10;i<=10;i++)block(i*4,.008,12.2,3.97,.018,.18,cream);
  for(const s of [-1,1]){
    const end=s<0?docks[0].z-shoreZ:docks[1].z-shoreZ;
    const mid=s<0?-138.5:-7.5;
    block(0,-.24,mid,4,.44,s<0?17:15,timber);
    for(let i=0;i<(s<0?34:30);i++)block(0,-.018,mid-(s<0?8.25:7.25)+i*.5,4,.038,.488,i%3?0x9f693c:0xb78052);
    for(const side of [-1,1]){
      for(const k of [-5,-2.2,2.2,5])solid(1.9*side,.12,end+k,.16,1.8,.16,black);
      if(side===-1)solid(-1.9,.95,end,.09,.1,10,navy);
      for(const k of [-3.6,3.6])solid(1.9*side,.95,end+k,.08,.1,2.8,navy);
    }
    for(const zz of [-1.72,1.72])block(1.38,.017,end+zz,1.14,.025,.11,gold);
    const z=end+s*3.95;
    solid(-1.62,1.14,z,.10,2.32,.10,black);
    block(-1.62,2.16,z,1.86,.89,.1,teal);
    for(const face of [-1,1])sign(-1.62,2.16,z+.058*face,1.85,.88,teal,'FERRY  01',s<0?'ÀJÀLÁ QUAY':'OLD MARINA',face<0?Math.PI:0);
  }
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      solid(side*(3.6+i*4),.31,.32,.23,1.03,.23,0x674229);
      block(side*(3.6+i*4),.80,.32,.27,.06,.27,cream);
    }
    solid(side*22,.63,.32,39,.08,.09,black);
  }
  function counter(x,z,w,clr){
    solid(x,.45,z,w,.91,.87,clr);
    block(x,.94,z,w+.12,.09,.98,timber);
    for(let j=-w/2+.1;j<w/2;j+=.17)block(x+j,.43,z-.45,.042,.85,.032,timber);
  }
  const entries=[];
  for(const v of venues){
    const X=v.x,C=v.color;
    const wall=(x,z,w,d)=>solid(X+x,1.98,z,w,3.96,d,0xe2c595);
    wall(0,31,13.8,.28);
    // Rear service lane, seen when leaving Palm Court.
    for(const side of [-1,1]){
      block(X+side*4.5,2,31.18,2.76,1.24,.09,navy);
      for(let n=-2;n<=2;n++)block(X+side*4.5+n*.51,2,31.26,.053,1.28,.07,timber);
      block(X+side*4.5,1.37,31.27,2.93,.094,.28,C);
    }
    block(X,1.19,31.16,2.1,2.38,.12,timber);
    block(X+.75,1.06,31.26,.22,.09,.09,gold);
    sign(X,2.95,31.22,4.23,.78,C,v.id==='bank'?'NIGHT MARKET  ›':v.id==='cloth'?'‹  QUAY FM':'PALM COURT',v.name.toUpperCase(),0);
    for(const s of [-1,1]){
      wall(s*6.79,25.5,.25,11.2);
      wall(s*4.49,20,4.6,.32);
      block(X+s*4.48,1.7,19.79,3.95,2.4,.12,0x173634);
      for(let k=-2;k<=2;k++)block(X+s*4.48+k*.83,1.7,19.67,.048,2.4,.064,timber);
      block(X+s*4.48,.59,19.65,4.01,.11,.24,C);
      solid(X+s*2.23,1.58,19.96,.16,3.2,.41,C);
      for(let m=0;m<6;m++)block(X+s*(2.5+m*.76),3,19.12,.75,.093,1.94,m%2?cream:C,-.22);
      for(let m=0;m<6;m++)block(X+s*(2.5+m*.76),2.71,18.21,.754,.22,.09,m%2?cream:C);
      block(X+s*6.63,2,19.78,.24,4,.37,C);
    }
    block(X,3.76,19.81,13.9,1.23,.48,C);
    block(X,4.28,25.45,14.45,.26,11.84,0x774630);
    roofs.push({x:X,z:25.45,w:7.22,d:5.92});
    sign(X,3.75,19.552,9.5,1.17,C,v.name.toUpperCase(),v.sub);
    sign(X,2.28,30.81,6.1,1.24,C,v.name.toUpperCase(),v.sub);
    block(X,.009,25.5,13.36,.02,10.86,v.id==='bank'?0xb3aa93:0x925d36);
    for(let k=-6;k<=6;k++)block(X+k,.023,25.5,.034,.012,10.85,0x735035);
    counter(X,26.62,6.6,C);
    block(X-2,1.17,26.63,.58,.38,.22,black);
    for(const i of [-1,0,1]){
      block(X+i*3,3.66,25,.034,1,.034,black);
      shape(drum,X+i*3,3.17,25,.48,.24,.48,C);
      shape(orb,X+i*3,3.04,25,.26,.22,.26,0xffecaa);
    }
    lamp(X,2.95,25,16);
    if(v.id==='cloth'){
      for(const side of [-1,1]){
        solid(X+side*5,.54,25.4,1.5,1.08,6,timber);
        for(let i=0;i<14;i++)for(const row of [-1,1]){
          const x=X+side*5+row*.36,z=22.95+i*.39;
          shape(drum,x,1.57,z,.39,1.1,.39,swatches[(i+(row+1)*2)%6]);
          for(const y of [1.21,1.35,1.97])shape(drum,x,y,z,.4,.03,.4,cream);
        }
      }
    }else if(v.id==='kitchen'){
      for(const side of [-1,1])for(const z of [22.7,26.1]){
        const cx=X+side*4.72;
        solid(cx,.825,z,1.7,.09,1.04,timber);
        for(const dx of [-.72,.72])for(const dz of [-.39,.39])
          block(cx+dx,.39,z+dz,.075,.78,.075,timber);
        for(const dz of [-1,1]){
          solid(X+side*4.72,.22,z+dz,.62,.45,.57,C);
          block(X+side*4.72,.64,z+dz*1.22,.63,.58,.09,C);
        }
        shape(drum,X+side*4.72,.9,z,.51,.05,.51,cream);
        shape(orb,X+side*4.72,.925,z,.36,.14,.36,0xe58031);
      }
      for(let k=0;k<3;k++){
        shape(drum,X+.6+k*.82,1.19,26.64,.68,.44,.68,0xbab8ad);
        shape(drum,X+.6+k*.82,1.44,26.64,.71,.08,.71,0x464d56);
      }
    }else{
      for(const side of [-1,1])for(const z of [23,25.1,27.2]){
        solid(X+side*5.32,1,z,1.28,2,1.27,0x273b3c);
        block(X+side*5.32,1.52,z-.65,.84,.5,.036,0x70bac4);
        block(X+side*5.32,.88,z-.75,1,.07,.36,0xadbec3);
      }
    }
    const shutter=new T.Group();root.add(shutter);shutter.position.set(X,0,20);
    const door=kit(shutter);
    for(let i=0;i<24;i++)door.block(0,i*.133+.067,0,4.34,.123,.13,i%2?C:0x364d4d);
    door.sign(0,1.6,-.09,2.65,.61,C,'CLOSED',v.open+':00  –  '+v.close+':00');
    door.finish();entries.push({v,shutter});
  }
  // Palm Court replaces one solid terrace. Its front opens on to the service lane.
  const flatX=-18.2,door=new T.Group(),room=new T.Group(),textiles=new T.Group();
  root.add(door,room);room.add(textiles);
  const doorKit=kit(door),furnish=kit(room),cloth=kit(textiles);
  const tile=(x,y,z,w,h,d,c,roll=0)=>furnish.block(flatX+x,y,z,w,h,d,c,0,0,roll);
  const pad=(x,y,z,w,h,d,c=teal,roll=0)=>cloth.block(flatX+x,y,z,w,h,d,c,0,0,roll);
  const fixture=(x,y,z,w,h,d,c)=>{
    tile(x,y,z,w,h,d,c);obstacles.push({x:flatX+x,z,w:w/2,d:d/2,h:y+h/2});
  };
  for(const side of [-1,1]){
    solid(flatX+side*4.36,1.8,46,.24,3.6,12,0xe4cda8);
    solid(flatX+side*2.72,1.8,40,3.42,3.6,.25,0xcc8050);
    block(flatX+side*2.72,1.66,39.83,2.15,1.52,.13,navy);
    for(let j=-3;j<=3;j++)block(flatX+side*2.72+j*.3,1.65,39.72,.044,1.6,.06,cream);
    block(flatX+side*1.05,1.4,39.89,.14,2.8,.35,timber);
  }
  solid(flatX,1.8,51.85,8.8,3.6,.3,0xe9cb9f);
  block(flatX,3.18,40,2.2,.84,.26,0xcc8050);
  roofs.push({x:flatX,z:46,w:4.48,d:6});
  sign(flatX,3.11,39.82,3.74,.63,navy,'PALM COURT   /   03');
  doorKit.block(flatX,1.36,40,2.04,2.72,.18,teal);
  for(let j=0;j<13;j++)doorKit.block(flatX,.16+.2*j,39.89,1.93,.04,.06,0x115345);
  doorKit.sign(flatX,1.64,39.78,1.5,.46,timber,'FOR SALE');
  doorKit.finish();
  // Plank flooring, woven runner, reading nook and a bed with a tiled headboard.
  for(let i=0;i<28;i++)tile(0,.008,40.3+i*.41,8.55,.025,.402,[0x995c37,0x854f32,0x905433][i%3]);
  pad(0,.03,45.6,3.2,.02,6.7);
  for(const sign of [-1,1])for(let n=0;n<17;n++){
    pad(sign*1.31,.05,42.5+n*.38,.18,.013,.23,n%2?cream:gold);
    pad(sign*.38,.05,42.5+n*.38,.6,.014,.075,gold);
  }
  fixture(2.37,.31,49.49,2.85,.62,3.9,timber);
  tile(2.37,.73,49.5,2.82,.26,3.8,cream);
  pad(2.37,.88,48.68,2.85,.11,2.3);
  for(const x of [1.7,3.03])tile(x,.98,50.77,1.13,.23,.64,0xffefcb);
  for(let i=0;i<11;i++)pad(.96+i*.28,1.04,51.54,.266,2,.18,i%3?teal:gold);
  fixture(-3.52,.32,45,1.34,.64,3.6,timber);
  pad(-4,.99,45,.38,1,3.55);
  for(const z of [43.91,45,46.09])pad(-3.41,.69,z,1.06,.26,1.03);
  for(const z of [43.27,46.73])pad(-3.46,.85,z,1.25,.44,.22,gold);
  fixture(-2.34,.4,49.8,2.86,.8,1.32,timber);
  tile(-2.34,1.35,50.1,1.55,.95,.09,black);
  tile(-2.34,1.34,50.04,1.42,.79,.04,0x204053);
  tile(-2.34,.85,49.48,1.04,.057,.36,navy);
  for(let j=0;j<3;j++){
    const x=-2.3+j*1.39;
    tile(x,2.36,51.64,1.25,1.75,.09,black);
    pad(x,2.36,51.57,1.13,1.62,.06,j===1?gold:teal);
    pad(x,2.36,51.51,.65,.65,.05,cream,Math.PI/4);
    pad(x,2.36,51.47,.42,.42,.04,j===1?teal:gold,Math.PI/4);
  }
  fixture(3.76,.47,43.53,.94,.94,4.64,navy);
  tile(3.74,.99,43.53,1.04,.12,4.75,cream);
  for(let i=0;i<7;i++){
    tile(3.7,.5,41.57+i*.66,1,.83,.61,timber);
    tile(3.18,.74,41.57+i*.66,.06,.04,.18,gold);
  }
  for(const z of [43,48]){
    tile(0,3.22,z,.065,.75,.065,black);
    furnish.shape(drum,flatX,2.92,z,.8,.31,.8,0xbd7132);
    furnish.shape(orb,flatX,2.76,z,.3,.18,.3,0xffdf9d);
  }
  lamp(flatX,2.63,44,22);
  lamp(flatX,2.51,39,14);
  block(flatX,2.68,39.67,.85,.08,.21,0xffcd79);
  furnish.finish();cloth.finish();
  const fabricMesh=textiles.children[0],warm=[];
  const sample=new T.Color();
  for(let i=0;i<fabricMesh.count;i++){
    fabricMesh.getColorAt(i,sample);
    warm.push(sample.getHex()===gold?1:sample.getHex()===teal?0:-1);
  }
  function setFlat(a){
    door.visible=!a.owned;
    const [,base,trim]=palettes[a.palette];
    warm.forEach((id,i)=>{if(id>=0)fabricMesh.setColorAt(i,sample.setHex(id?trim:base));});
    fabricMesh.instanceColor.needsUpdate=true;
  }
  // The portable radio desk faces the lane, with two reels and a bank of faders.
  counter(0,38.64,3.5,navy);
  sign(0,2.02,39.73,4.21,.87,0x952c26,'QUAY FM','LIVE    /    94.7');
  for(const side of [-1,1]){
    block(side*1.36,1.39,38.6,.57,.8,.54,black);
    shape(drum,side*1.36,1.37,38.31,.44,.08,.44,navy,Math.PI/2);
    shape(drum,side*.56,1.07,38.75,.62,.1,.62,cream);
    shape(drum,side*.56,1.13,38.75,.29,.025,.29,black);
  }
  for(let i=0;i<13;i++)block(-.97+i*.16,1.06,38.25,.09,.09,.11,i%4?gold:0xc64528);
  for(const side of [-1,1]){
    const x=25.6*side,c=side===1?0xab3a21:0x203856;
    sign(x,2.67,32.42,4.25,.72,c,side===1?'EFE   /   QUAY FM':'NIGHT MARKET');
    for(const s of [-1,1])solid(x+s*1.97,1.5,32.65,.11,3,.11,black);
    block(x,3.13,31.75,4.42,.16,2.68,c);
    counter(x,32.66,3.76,c);
    lamp(x,2.55,29.45,12);
  }
  // Palm Court's east terrace. Keep a clear central aisle to Dami's counter.
  const rx=records.x,ink=0x251c2e,clay=0xae4326;
  const sleeves=[0xe06c32,0xffc144,0x23665f,0xe6cfaa,0x45649a,0x913c48];
  for(const s of [-1,1]){
    solid(rx+s*4.35,1.8,46,.23,3.6,12,ink);
    solid(rx+s*2.78,1.8,40,3.36,3.6,.23,clay);
    block(rx+s*2.8,1.54,39.84,2.55,1.98,.1,ink);
    for(let i=0;i<3;i++){
      const x=rx+s*(2+i*.8);
      block(x,1.45,39.76,.72,.72,.04,sleeves[i+(s<0?3:0)]);
      shape(drum,x,1.45,39.726,.56,.04,.56,black,Math.PI/2);
      shape(drum,x,1.45,39.697,.21,.02,.21,gold,Math.PI/2);
    }
    for(const z of [42.6,45.3,48]){
      solid(rx+s*3.69,.53,z,1.08,1.06,2.52,timber);
      for(let i=0;i<17;i++)block(rx+s*3.65,1.13,z-1.1+i*.136,.8,.37+i%3*.047,.09,sleeves[i%6],-.14);
      for(const y of [1.66,2.52]){
        block(rx+s*4.06,y-.4,z,.37,.065,2.65,gold);
        for(let i=-1;i<=1;i++){
          block(rx+s*4.05,y,z+i*.86,.08,.74,.74,sleeves[(i+2+Math.floor(z+y))%6]);
          shape(drum,rx+s*3.985,y,z+i*.86,.57,.055,.57,black,0,0,Math.PI/2);
          shape(drum,rx+s*3.94,y,z+i*.86,.16,.045,.16,cream,0,0,Math.PI/2);
        }
      }
    }
    solid(rx+s*2.98,1.24,50.1,1.03,2.48,1.15,ink);
    for(const y of [.64,1.78]){
      shape(drum,rx+s*2.98,y,49.49,.84,.1,.84,black,Math.PI/2);
      shape(drum,rx+s*2.98,y,49.42,.38,.05,.38,gold,Math.PI/2);
    }
  }
  solid(rx,1.8,51.85,8.8,3.6,.3,teal);
  block(rx,3.13,40,2.23,.95,.28,clay);
  block(rx,3.54,46,8.68,.12,12,ink);
  roofs.push({x:rx,z:46,w:4.48,d:6});
  for(let i=0;i<16;i++)block(rx-3.9+i*.52,.018,46,.512,.03,11.8,i%2?0x835038:0x76462e);
  sign(rx,3.12,39.76,7.45,.99,ink,'LAGOON RECORDS','VINYL   /   ÀJÀLÁ QUAY   /   09 – 22');
  sign(rx,2.19,51.65,4.66,1.28,ink,'LAGOON SESSIONS','SIDE A    •    33 RPM');
  const saleSign=sign(rx,2.28,39.74,2,.42,clay,'FOR SALE');
  const ownerSign=sign(rx,2.28,39.74,2,.42,teal,'YOUR SHOP');
  const grille=new T.Group();root.add(grille);
  const slats=kit(grille);
  slats.block(rx,1.34,40,2.22,2.68,.14,ink);
  for(let n=1;n<16;n++)slats.block(rx,n*.16,39.91,2.2,.037,.06,0x585063);
  slats.sign(rx,1.5,39.84,1.7,.56,clay,'CLOSED','OPEN 09 – 22');slats.finish();
  counter(rx,48.35,5.25,ink);
  for(const s of [-1,1]){
    block(rx+s*1.65,1.05,48.33,1.13,.15,.81,navy);
    shape(drum,rx+s*1.65,1.15,48.33,.73,.05,.73,black);
    shape(drum,rx+s*1.65,1.185,48.33,.22,.025,.22,gold);
    block(rx+s*2.08,1.23,48.35,.036,.036,.55,cream);
  }
  const display=new T.InstancedMesh(box,new T.MeshStandardMaterial(),6);
  const displayPose=new T.Object3D();
  for(let n=0;n<6;n++){
    displayPose.position.set(rx-1.29+n*.51,.55,47.87);
    displayPose.scale.set(.45,.45,.05);displayPose.updateMatrix();
    display.setMatrixAt(n,displayPose.matrix);display.setColorAt(n,new T.Color(sleeves[n]));
  }
  root.add(display);
  function setRecords(r){
    display.count=r.owned?r.stock:6;ownerSign.visible=r.owned;saleSign.visible=!r.owned;
  }
  for(const z of [43,48]){
    shape(drum,rx,3.14,z,1.24,.32,1.24,clay);
    shape(drum,rx,2.96,z,1.12,.046,1.12,cream);
    lamp(rx,2.82,z,29);
  }
  // Eko House spans two terrace bays. Local +Z faces the water.
  const lime=0xe3d6bd,ebony=0x2a211e,oak=0x915633,brass=0xdba855,linen=0xfaf0df;
  const suite=new T.Group();suite.position.x=suiteX;root.add(suite);
  const interior=kit(suite),b=interior.block;
  const wall=(x,z,w,d,c)=>solid(suiteX+x,1.8,z,w,3.6,d,c);
  const boundsFor=(x,z,w,d,h)=>({x:suiteX+x,z,w:w/2,d:d/2,h});
  const fixed=(x,z,w,d,h)=>obstacles.push(boundsFor(x,z,w,d,h));
  for(const s of [-1,1]){
    wall(s*8.94,46,.25,12,lime);
    wall(s*5.02,40,7.79,.24,0x46352b);
    for(let j=0;j<25;j++)block(suiteX+s*(1.25+j*.31),1.7,39.83,.12,3.4,.13,oak);
    block(suiteX+s*1.14,1.4,39.91,.11,2.8,.38,brass);
    block(suiteX+s*2.2,1.85,39.68,.12,1.05,.17,cream);
  }
  block(suiteX,3.15,40,2.4,.92,.36,ebony);
  sign(suiteX,3.05,39.74,4.7,.82,0x1b3833,'EKO HOUSE','LAGOON RESIDENCES    /    01');
  const bankSign=sign(suiteX+3.65,1.58,39.68,2.25,.66,ebony,'BANK SALE','QUAY BANK');
  bankSign.visible=false;
  const previewSign=sign(suiteX+3.65,1.58,39.68,2.25,.66,ebony,'OPEN HOUSE','WALK IN TO VIEW');
  const deedSign=sign(suiteX+3.65,1.58,39.68,2.25,.66,teal,'RESIDENCE 01','PRIVATE');
  roofs.push({x:suiteX,z:46,w:9.05,d:6});
  b(0,3.55,46,17.8,.11,12,linen);
  for(let i=0;i<36;i++)b((i-17.5)*.49,.012,46,.487,.025,11.85,[0x996944,0xad7751,0xa27048,0x906242,0xa7734c][(i*7)%5]);
  // A continuous pane keeps pedestrians inside while preserving the view.
  fixed(0,51.85,17.85,.18,3.6);
  const pane=new T.Mesh(new T.PlaneGeometry(17.8,3.44),new T.MeshStandardMaterial({color:0x9eced4,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide}));
  pane.position.set(0,1.77,51.85);suite.add(pane);
  for(let i=-5;i<=5;i++)b(i*1.76,1.77,51.8,.057,3.55,.1,black);
  for(const y of [.11,3.35])b(0,y,51.8,17.8,.15,.12,black);
  for(const x of [-8.2,1.7,8.15])for(let i=-4;i<=4;i++)b(x+i*.11,1.74,51.5+Math.cos(i*3)*.07,.12,3.44,.16,i%2?lime:linen);
  wall(2.1,42.25,.2,4.5,ebony);wall(2.1,49.35,.2,5.15,ebony);
  for(const z of [44.5,46.77])b(2.1,1.58,z,.25,3.16,.09,brass);
  b(2.1,3.32,45.64,.23,.42,2.34,ebony);
  for(let j=0;j<29;j++)b(2.23+j*.227,1.71,40.21,.105,3.44,.14,oak);
  // Low platform, channelled headboard and layered bedding.
  fixed(5.44,42.18,3.64,3.75,1.32);
  b(5.44,.29,42.18,3.64,.52,3.75,ebony);
  b(5.44,.7,42.24,3.47,.35,3.56,linen);
  for(let j=-5;j<=5;j++)b(5.44+.34*j,1.05,40.54,.33,1.62,.32,0x345951);
  for(const s of [-1,1]){
    b(5.44+s*.83,1.02,41.18,1.4,.31,.72,linen,-.23);
    const x=5.44+s*2.45;
    fixed(x,41.16,.93,.89,.72);b(x,.39,41.16,.93,.7,.89,oak);
    b(x,2.6,41.16,.025,1.8,.025,brass);
    interior.shape(orb,x,1.7,41.16,.38,.38,.38,cream);
  }
  b(5.44,.93,43.26,3.55,.13,1.35,0x286053);
  for(let j=-4;j<=4;j++)b(5.44+j*.33,1,43.26,.035,.021,1.35,brass);
  // Lounge, stone-topped table, woven border and pendant cluster.
  b(-3.8,.041,47.3,6.35,.025,5.9,0xd9bf94);
  for(const d of [0,.13,.21])for(const s of [-1,1]){
    b(-3.8+s*(3.08-d),.058,47.3,.038,.009,5.7-d*2,ebony);
    b(-3.8,.058,47.3+s*(2.85-d),6.16-d*2,.009,.038,ebony);
  }
  fixed(-3.8,47.7,2.34,1.15,.52);
  b(-3.8,.27,47.7,1.85,.43,.85,ebony);b(-3.8,.51,47.7,2.34,.09,1.15,linen);
  for(let i=0;i<3;i++)b(-4.42,.59+i*.06,47.6,.55,.058,.41,swatches[i],0,i*.14);
  for(let j=-3;j<=3;j++){
    const x=-3.8+j*.46,z=47.7+Math.sin(j*2)*.34,y=2.53+Math.cos(j*2)*.32;
    b(x,(3.5+y)/2,z,.017,3.5-y,.017,ebony);
    interior.shape(orb,x,y,z,.34,.34,.34,0xffdc91);
    interior.shape(drum,x,y+.16,z,.1,.14,.1,brass);
  }
  for(const x of [-7.95,.85,7.7]){
    fixed(x,50.66,.77,.77,1.68);
    interior.shape(drum,x,.39,50.66,.77,.78,.77,0xc3a583);
    for(let i=0;i<13;i++){
      const a=i*2.4;
      interior.shape(orb,x+.31*Math.cos(a),1.22+(i%4)*.15,50.66+.31*Math.sin(a),.32,1.34,.094,i%2?0x296348:0x345638,.7,a);
    }
  }
  lamp(suiteX-3.8,2.28,47.7,34);lamp(suiteX+5.5,2.86,43,26);
  lamp(suiteX-2.4,2.72,42,23);
  for(const x of [-5.16,-2.43]){
    fixed(x,49.78,1.36,1.2,1.18);
    b(x,.38,49.78,1.34,.49,1.23,0x93502c);
    b(x,.91,50.25,1.34,.78,.27,0xaa5c34,.12);
    for(const s of [-1,1])b(x+s*.61,.64,49.78,.16,.51,1.15,0xa55634);
    b(x,.69,49.73,1.08,.18,.92,0xd18b59);
  }
  interior.finish();
  const additions={};
  function fit(key,build,solids=[]){
    const group=new T.Group();suite.add(group);
    const parts=kit(group);build(parts.block,parts.shape);parts.finish();
    additions[key]={group,solids};group.visible=false;
  }
  fit('lounge',block=>{
    for(let j=0;j<4;j++){
      const x=-5.73+j*1.24;
      block(x,.28,45.73,1.24,.38,1.36,0x173e38);
      block(x,.58,45.73,1.215,.27,1.35,0x2d6559);
      block(x,.91,45.18,1.215,.93,.32,0x26584f,-.11);
    }
    block(-5.73,.41,47.11,1.24,.59,1.41,0x2d6559);
    for(const x of [-5.65,-2.22])block(x,.94,45.62,.65,.64,.25,brass,-.33,0,.2);
  },[boundsFor(-3.87,45.73,5,1.42,1.38),boundsFor(-5.73,47.11,1.24,1.41,.76)]);
  fit('gallery',(block,shape)=>{
    for(let j=-1;j<=1;j++){
      const z=47+j*1.75;
      block(-8.76,1.92,z,.1,2.34,1.65,ebony);
      block(-8.69,1.92,z,.05,2.21,1.52,[0xcd5934,0xd68748,0xebae64][j+1]);
      shape(drum,-8.63,2.32-j*.23,z,.81,.045,.81,cream,0,0,Math.PI/2);
      for(let k=-5;k<=5;k++){
        const h=.28+.75*Math.abs(Math.sin(k*6.6+j*2));
        block(-8.58,.84+h/2,z+k*.132,.042,h,.13,navy);
      }
    }
  });
  fit('bar',(block,shape)=>{
    block(-5,.56,42,4.74,1.07,1.07,ebony);
    block(-5,1.14,42,4.94,.1,1.2,linen);
    for(let j=-1;j<=1;j++){
      shape(drum,-5+1.4*j,.45,43.12,.15,.8,.15,brass);
      shape(drum,-5+1.4*j,.86,43.12,.68,.16,.68,0x30584c);
    }
  },[boundsFor(-5,42.45,4.94,2.08,1.22)]);
  function setSuite(home,held){
    bankSign.visible=!!held;
    previewSign.visible=!held&&!home.owned;deedSign.visible=home.owned;
    for(const key in additions)additions[key].group.visible=home.fitted.includes(key);
  }
  const mx=mart.x;
  const inMart=(x,z)=>Math.abs(x-centerX-mx)<4.34&&z>shoreZ+40&&z<shoreZ+51.8;
  const gate=new T.Group();root.add(gate);
  const shutterKit=kit(gate);
  shutterKit.block(mx,1.35,40,2.2,2.7,.15,navy);
  shutterKit.sign(mx,1.5,39.84,1.8,.6,teal,'CLOSED','OPEN 07 – 22');
  shutterKit.finish();
  solid(mx,1.8,51.85,8.8,3.6,.3,teal);
  block(mx,3.13,40,2.23,.95,.28,teal);
  block(mx,3.54,46,8.68,.12,12,cream);
  roofs.push({x:mx,z:46,w:4.48,d:6});
  sign(mx,3.13,39.76,7.42,1,teal,'QUAY FRESH','FOOD   /   DRINKS   /   07 – 22');
  sign(mx,2.36,51.62,5.5,1,navy,'CHECKOUT','BISI   •   QUAY FRESH');
  counter(mx,48.35,5.25,teal);
  block(mx+.55,1.21,48.32,.78,.5,.18,black);
  block(mx+.55,1.21,48.21,.68,.4,.04,0x76ceba);
  for(let i=-4;i<=4;i++)for(let j=0;j<12;j++)
    block(mx+i*.93,.014,40.5+j,.923,.026,.99,(i+j)%2?0xc1ac8b:0xead8b6);
  for(const side of [-1,1]){
    solid(mx+side*4.35,1.8,46,.23,3.6,12,cream);
    solid(mx+side*2.78,1.8,40,3.36,3.6,.23,teal);
    sign(mx+side*2.71,1.65,39.8,2.75,1.34,side<0?clay:navy,side<0?'ZOBO':'AGEGE',side<0?'CHILLED DAILY':'FRESH BREAD');
    for(const z of [43,46,49]){
      block(mx+side*1.75,3.4,z,.24,.12,2.36,0xffefc4);
      solid(mx+side*3.74,.95,z,.95,1.9,2.88,teal);
      for(let j=0;j<4;j++){
        const y=.31+j*.47;
        block(mx+side*3.52,y,z,1.17,.06,2.88,cream);
        for(let k=-4;k<=4;k++){
          const x=mx+side*3.15,t=z+k*.302;
          if(side<0){
            shape(drum,x,y+.2,t,.205,.34,.205,j%2?0x933040:0x77aecc);
            shape(drum,x,y+.39,t,.14,.07,.14,cream);
            shape(drum,x,y+.19,t,.212,.11,.212,j%2?gold:navy);
          }else if(!(j===2&&((z===43&&k===0)||(z===46&&k===-1)))){
            // Two shelf slots are stocked by the moving packages.
            block(x,y+.2,t,.29,.34,.25,j%2?0xaa5431:0xe3ae54);
          }
        }
      }
    }
  }
  lamp(mx,3,44,34);lamp(mx,3,49,28);
  // Rear residential terraces and saloons at the ends of the shopping arcade.
  for(let i=0;i<9;i++){
    const x=(i-4)*9.1,h=8+(i*5%4)*3.1;
    if(i<=2||i===6||i===7)block(x,(h+3.6)/2,46,8.96,h-3.6,12,0xb36147);
    else solid(x,h*.5,46,8.96,h,12,[0xb88660,0xb88f65,0xb36147,0x9c9975,0x868a77][i%5]);
    block(x,h,46,9.09,.27,12.46,0x683f2b);
    if(i>2&&i!==6&&i!==7)block(x,.98,39.91,1.4,2,.14,teal);
    shape(drum,x+1.5,h+1,46,2.4,2,2.4,black);
    for(let y=i===6||i===7?4.94:3.9;y<h-1;y+=3.1){
      for(const dx of [-3,-1,1,3]){
        block(x+dx,y,39.93,1.23,1.65,.15,0x293935);
        block(x+dx,y,39.81,.063,1.68,.11,cream);
        block(x+dx,y,39.8,1.24,.069,.13,timber);
      }
      block(x,y-1,39.55,8.75,.18,1.26,cream);
    }
  }
  const palms=[];
  let exposedScale;
  for(const s of [-1,1]){
    for(const z of [7,19,31]){
      solid(35*s,3.4,z,11,6.8,10,0xc0a174);
      block(35*s,6.8,z,11.36,.35,10.4,z===7?teal:0x874129);
      for(const dz of [-3,0,3])for(const y of [1.6,4.6])block(s*29.45,y,z+dz,.09,1.85,1.6,0x355351);
    }
    for(const [x,z] of [[4,2.3],[19,2],[11.1,16.8],[21.65,16.6],[26,10],[24,36],[7,35.3],[39,38]]){
      const size=(x+z)%1*.36+1.08;
      if(s===1&&x===11.1)exposedScale=size;
      else palms.push(new T.Matrix4().makeRotationY(x*s).scale(new T.Vector3(size,size,size)).setPosition(x*s,0,z));
      obstacles.push({x:x*s,z,w:.64,d:.64,h:5});
    }
  }
  const full=palmGeometry(),light=palmGeometry(true);
  const trees=palmGroups(root,full,palms,20);
  // Split the exposed tree at the planter rim, leaving the pot and
  // undergrowth in place. Both pieces share the existing palm buffers.
  let fallen=false,repairs=-1;
  const hinge=new T.Group(),rim=.68*exposedScale;
  hinge.position.set(11.1,rim,16.8);root.add(hinge);
  const [lo,hi]=light.userData.trunk;
  for(const stem of [false,true]){
    const part=new T.BufferGeometry();
    for(const [name,attr] of Object.entries(light.attributes))part.setAttribute(name,attr);
    const indices=light.index.array;
    part.setIndex(stem?[...indices.slice(lo,hi)]:[...indices.slice(0,lo),...indices.slice(hi)]);
    const mesh=new T.InstancedMesh(part,trees[0].material,1);
    mesh.setMatrixAt(0,new T.Matrix4().makeScale(exposedScale,exposedScale,exposedScale));
    if(stem){hinge.add(mesh);mesh.position.y=-rim}
    else {root.add(mesh);mesh.position.set(11.1,0,16.8)}
    mesh.castShadow=true;
  }
  function stormDamage(fall,phase=-1){
    repairs=phase;
    for(const room of shops.rooms)if(room.z===20)room.backup=phase>=0&&phase<4;
    hinge.visible=phase<2||phase>=4;
    hinge.scale.setScalar(phase>=4?.52:1);
    const hit=Math.min(1,fall/.91);
    hinge.rotation.x=-1.61*hit*hit+(fall>.91?.057*Math.sin((fall-.91)*Math.PI/.09):0);
    fallen=fall>.78;
  }
  const depth=sway(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}));
  for(const mesh of trees){mesh.castShadow=true;mesh.customDepthMaterial=depth}
  // One of the existing stalls changes hands. Keep the same counter,
  // roof footprint and collision volume after the keys are handed over.
  const fabric=new T.MeshLambertMaterial({color:0xe27134});
  const board=sign(-9,2.55,4.87,4.48,.57,teal,'JETTY MARKET','',0);
  const boardInk=board.material.map.image.getContext('2d');
  const stripe=(x,y,z,w,h,d,pitch)=>{
    const panel=new T.Mesh(box,fabric);
    panel.position.set(x,y,z);panel.scale.set(w,h,d);panel.rotation.x=pitch;root.add(panel);
  };
  function decorate(s,name){
    const ink=s.owned?finishes[s.finish].ink:s.stage==='done'?'#12695c':'#e27134';
    fabric.color.set(ink);
    const g=boardInk,w=g.canvas.width,h=g.canvas.height;
    g.fillStyle=ink;g.fillRect(0,0,w,h);
    g.fillStyle='#fff3cf';g.textAlign='center';g.textBaseline='middle';g.font='900 78px Arial';
    g.fillText(s.owned?name.toUpperCase()+'  /  JETTY MARKET':s.stage==='done'?'JETTY MARKET   •   FOR SALE':'JETTY MARKET',w*.5,h*.53,w-78);
    for(const x of [12,w-20])g.fillRect(x,10,8,h-20);
    board.material.map.needsUpdate=true;
  }
  // Produce stalls, canvas parasols, trays of citrus and silver fish.
  for(const [x,z,tone] of [[8,3.3,0x146ba8],[-9,3.3,0xb54423],[-19,7,0xd88115],[21,8,teal],[25,24,0xc24521],[-25,25,0x225788]]){
    const fish=x===8;
    counter(x,z,4.4,tone);
    for(const s of [-1,1])block(x+s*1.94,1.42,z,.09,2.84,.09,black);
    for(let j=0;j<10;j++){
      const tx=x+(j-4.5)*.5,mat=j%2?cream:tone;
      if(x===-9&&j%2===0){
        stripe(tx,2.79,z,.503,.082,3,.12);
        stripe(tx,2.53,z+1.49,.503,.22,.08,0);
        stripe(tx,2.88,z-1.49,.503,.22,.08,0);
        continue;
      }
      block(tx,2.79,z,.503,.082,3,mat,.12);
      block(tx,2.53,z+1.49,.503,.22,.08,mat);
      block(tx,2.88,z-1.49,.503,.22,.08,mat);
    }
    for(let j=0;j<5;j++){
      const dx=x+(j-2)*.84;
      block(dx,1,z,.80,.085,.77,0x875029);
      for(let k=0;k<9;k++){
        const fx=dx+(k%3-1)*.233,fz=z+(Math.floor(k/3)-1)*.207;
        if(fish)shape(orb,fx,1.09,fz,.22,.073,.083,k%2?0xb4d3cf:0x91b7b6,0,-.24);
        else shape(orb,fx,1.125,fz,.212,.18,.203,[gold,0xe9571e,0xb9bd32,0xd32e0e,0x95ad2c][j]);
      }
    }
    if(fish){
      sign(x,2.53,z+1.55,4.5,.56,tone,'KUNLE   /   FRESH FISH','',0);
      sign(x,2.87,z-1.54,4.6,.57,tone,'KUNLE   /   FRESH FISH');
      for(let i=0;i<3;i++)solid(10.8,.19+i*.38,z,.83,.38,.72,i%2?cream:tone);
    }
  }
  for(let row=0;row<3;row++){
    const z=6+row*5.8;
    for(const s of [-1,1])solid(23.8*s,2.7,z,.1,5.4,.1,black);
    for(let i=0;i<52;i++){
      const x=(i-25.5)*.914;
      const y=4.14+1.25*(x/24)**2;
      block(x,y,z,.94,.023,.023,black,0,0,x*.0044);
      block(x,y-.22,z,.42,.42,.024,swatches[(i*5+row)%6],.14,0,.79);
      if(i%2===0)shape(orb,x+.36,y-.1,z,.112,.14,.112,cream);
    }
  }
  // Enclosed service crossing from the quay to the mainland. The entire
  // waterway below it stays clear for boats and the chase camera.
  const {width,z0,z1}=crossingSpan,span=z1-z0+1,mid=(z0+z1)/2-shoreZ;
  const steel=0x355259,concrete=0x899392;
  block(0,8,mid,width,.65,span,concrete);
  for(const side of [-1,1]){
    const x=side*(width/2-.18);
    block(x,10.9,mid,.26,.34,span,steel);
    block(x,7.65,mid,.32,.6,span,steel);
    block(x,8.54,mid,.15,.37,span,0xb68a42);
    for(let i=0;i<20;i++){
      const z=mid-span/2+span*(i+.5)/20;
      block(x,9.45,z,.19,Math.hypot(span/20,2.85),.19,steel,(i%2?1:-1)*Math.atan2(span/20,2.85));
      if(side===1)block(0,7.57,z,width,.27,.28,steel);
    }
    block(side*1.25,9,mid,1.5,1.38,span,0x788381);
  }
  for(const z of [z0-shoreZ-.5,z1-shoreZ+.5]){
    block(0,4,z,width,8,1,concrete);
    block(0,9.6,z,width,3,1,steel);
    for(const x of [-3,3])block(x,11.26,z,.23,.36,.23,0xef812e);
  }
  finish(quaySurface(obstacles,roofs),22);
  const ferry=makeFerry(scene);
  const wake=addWake(ferry);
  // A soft cooler stays with the animated torso, even when the player bends.
  const cooler=new T.Group(),pack=kit(cooler);
  pack.block(0,0,0,.32,.36,.18,0x17619c);
  pack.block(0,.166,0,.332,.056,.19,cream);
  pack.block(0,-.056,.091,.265,.145,.03,0x104076);
  pack.block(0,-.023,.108,.212,.015,.007,cream);
  for(const s of [-1,1]){
    pack.block(.117*s,.013,-.055,.036,.418,.032,navy);
    pack.block(.117*s,.028,-.172,.035,.028,.23,navy,.22);
  }
  pack.finish();scene.add(cooler);cooler.visible=false;
  const carrier=new T.Object3D(),base=new T.Vector3(),neck=new T.Vector3(),up=new T.Vector3(0,1,0);
  function carry(avatar){
    const spine=avatar?.getObjectByName('spine03'),chest=avatar?.getObjectByName('spine01');
    cooler.visible=!!(spine&&chest);
    if(!cooler.visible)return;
    spine.getWorldPosition(base);chest.getWorldPosition(neck);
    if(neck.distanceToSquared(base)<.002){cooler.visible=false;return;}
    avatar.getWorldQuaternion(carrier.quaternion);
    const axis=neck.sub(base).normalize();
    const aligned=up.clone().applyQuaternion(carrier.quaternion);
    carrier.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(aligned,axis));
    cooler.quaternion.copy(carrier.quaternion);
    cooler.position.copy(base).addScaledVector(axis,.18).add(new T.Vector3(0,0,.207).applyQuaternion(carrier.quaternion));
  }
  const pilot=character(29);ferry.add(pilot);pilot.position.set(.2,0,3.93);pilot.rotation.y=Math.PI;
  const boatX=centerX+3.78;
  const boat=footprint(boatX,docks[0].z,0,1.79,5.44);
  const barriers=[footprint(centerX,shoreZ+27,0,43,27),footprint(centerX,377.5,0,2,7.5),footprint(centerX,246.5,0,2,8.5)];
  const inside=(x,z)=>Math.abs(x-centerX-flatX)<4.29&&z>shoreZ+40&&z<shoreZ+51.8;
  const inRecords=(x,z)=>Math.abs(x-centerX-rx)<4.29&&z>shoreZ+40&&z<shoreZ+51.8;
  const inSuite=(x,z)=>Math.abs(x-centerX-suiteX)<8.84&&z>shoreZ+40&&z<shoreZ+51.8;
  const indoor=(x,z)=>inMart(x,z)||inSuite(x,z)||inside(x,z)||inRecords(x,z)||z-shoreZ>=19.7&&z-shoreZ<=31&&venues.some(v=>Math.abs(x-centerX-v.x)<6.9);
  const shops=fitShops(scene,root,[...entries,{v:mart,shutter:gate},{v:records,shutter:grille}],lights,locals,blocked);
  function blocked(x,z,r=.34,y=deck,view=false,ignore){
    x-=centerX;z-=shoreZ;
    if(repairs>=0&&repairs<5&&ignore!=='egress'&&y<deck+1.55){
      if(Math.abs(x-9.28)<.31+r&&Math.abs(z-15.69)<.86+r)return true;
      if(Math.abs(x-12.59)<.48+r&&Math.abs(z-12.1)<.86+r)return true;
      if((repairs===2||repairs===3)&&Math.abs(x-12.78)<.55+r&&Math.abs(z-14.46)<.68+r)return true;
    }
    if(fallen&&ignore!=='egress'&&y<deck+1.68&&treeBlocks(x,z,r))return true;
    if(Math.abs(x-10.76)<.17+r&&Math.abs(z-12.36)<.19+r)return true;
    if(Math.abs(x-11.1)<.28+r&&Math.abs(z-11.7)<.26+r)return true;
    if(Math.abs(x+2.68)<.72+r&&Math.abs(z-16.5)<.49+r)return true;
    if(Math.abs(Math.abs(x+6.85)-3.68)<.048+r&&Math.abs(Math.abs(z-17.2)-1.32)<.048+r)return true;
    if(shops.blocks(x,z,r,y,ignore))return true;
    if(z>=53-r&&z<=54+r&&Math.abs(x)<=crossingSpan.width/2+r&&y<11.8)return true;
    if(z>39&&x<-22){
      if(view&&Math.abs(x-suiteX)<9.05+r&&Math.abs(z-46)<6+r&&y>=deck+3.45)return true;
      for(const key in additions){
        const f=additions[key];
        if(f.group.visible&&f.solids.some(o=>o.h+deck>=y&&Math.abs(x-o.x)<o.w+r&&Math.abs(z-o.z)<o.d+r))return true;
      }
    }
    if(gate.visible&&Math.abs(x-mx)<1.11+r&&Math.abs(z-40)<.08+r)return true;
    if(view&&Math.abs(x-mx)<4.48+r&&Math.abs(z-46)<6+r&&y>=deck+3.45)return true;
    if(grille.visible&&Math.abs(x-rx)<1.11+r&&Math.abs(z-40)<.08+r)return true;
    if(view&&Math.abs(x-rx)<4.48+r&&Math.abs(z-46)<6+r&&y>=deck+3.45)return true;
    if(door.visible&&Math.abs(x-flatX)<1.04+r&&Math.abs(z-40)<.1+r)return true;
    if(view&&Math.abs(x-flatX)<4.48+r&&Math.abs(z-46)<6+r&&y>=deck+3.58)return true;
    if(view&&y>deck+3.98&&y<deck+4.54&&roofs.some(b=>Math.abs(b.x-x)<b.w&&Math.abs(b.z-z)<b.d))return true;
    if(entries.some(e=>e.shutter.visible&&Math.abs(x-e.v.x)<2.23+r&&Math.abs(z-20)<.1+r))return true;
    return obstacles.some(b=>b.h+deck>=y&&Math.abs(b.x-x)<b.w+r&&Math.abs(b.z-z)<b.d+r);
  }
  function resident(index,x,z,name,line){
    const avatar=character(index);avatar.position.set(centerX+x,deck,shoreZ+z);scene.add(avatar);
    const shadow=makeContactShadow(.92,1.14,.56);
    shadow.position.y=.026;avatar.add(shadow);
    const p={avatar,name,line,x:avatar.position.x,z:avatar.position.z,reacting:false,age:0,phase:index*.52};
    locals.push(p);return p;
  }
  for(const [i,v] of venues.entries()){
    const worker=resident(32+i,v.x,27.78,v.owner,['A hot plate after a long crossing?','I dye this cotton in small batches.','Savings stay here until you withdraw them.'][i]);
    worker.shop=v;
  }
  resident(54,mx,49.5,'Bisi','Welcome to Quay Fresh.').shop=mart;
  // Use the two existing seats across the window table. Their solid bases
  // already participate in shop collision and the aisle remains clear.
  const diners=[resident(57,4.72,21.7,'Lara',''),resident(58,4.72,23.7,'Femi','')];
  for(const [i,p] of diners.entries()){
    p.diner=true;p.shop=venues[0];p.avatar.rotation.y=i?0:Math.PI;
  }
  const meal=tableRoutine(...diners.map(p=>p.avatar));
  const dami=resident(36,rx,49.6,'Dami','I saved you a copy of Lagoon Sessions.');
  dami.shop=records;
  const commerce=shopLife(scene,resident,locals,blocked);
  // Only load a colleague when the player is on a shift at this counter.
  const coworkers=new Map();
  function staff(e){
    for(const [id,p] of coworkers){
      p.offDuty=id!==e?.id;
      if(p.offDuty)p.avatar.visible=false;
    }
    if(!e)return;
    if(!coworkers.has(e.id)){
      const site=e.id==='mart'?mart:venues.find(v=>v.id===e.id);
      const p=resident(e.cast,site.x-(site===mart?1.45:2.48),site===mart?49.44:27.78,e.mate,'');
      p.shop=site;p.contact=true;
      coworkers.set(e.id,p);
    }
    const p=coworkers.get(e.id);
    p.avatar.visible=true;
    return p.avatar;
  }
  const hires=new Map();
  function recordTeam(minute,near){
    for(const p of hires.values())p.offDuty=true;
    const b=district?.property.accounts.records?.business;
    if(!b||!near||commerce.stores.get(records).evacuating)return;
    for(const e of b.staff){
      if(!onDuty('records',e,district.property.day,minute/60))continue;
      const i=e.i;
      if(!hires.has(i)){
        const x=rx+[-1.66,2.72,1.46][i],z=i===1?44.72:49.43;
        const p=resident(66+i,x,z,person('records',i),'');
        p.contact=true;p.shop=records;p.hire=i;
        p.station=new T.Vector3(centerX+x+(i===1?.72:0),deck+1.27,shoreZ+z-(i===1?0:.86));
        hires.set(i,p);
      }
      hires.get(i).offDuty=false;
    }
  }
  const kunle=resident(35,8,2.33,'Kunle','Sade takes the first catch every morning.');
  kunle.avatar.rotation.y=Math.PI;
  const contacts={fola:resident(52,-25.6,30.75,'Fola',''),efe:resident(51,25.6,30.75,'Efe','')};
  // Accessories follow the head joint through the dialogue and idle clips.
  for(const [id,p] of Object.entries(contacts)){
    p.contact=true;
    const head=p.avatar.getObjectByName('head');
    if(!head)continue;
    const gear=kit(head);
    if(id==='fola'){
      const wine=0x9b2639;
      gear.shape(drum,0,.126,-.006,.201,.096,.233,wine,0,0,-.07);
      gear.shape(orb,-.007,.17,0,.192,.055,.226,wine,0,0,-.07);
      for(const y of [.092,.103])gear.shape(drum,0,y,-.006,.204,.006,.236,0xeaaa53,0,0,-.07);
      for(const side of [-1,1]){
        gear.shape(orb,.035*side,.038,-.112,.067,.046,.016,0x121f25);
        gear.block(.072*side,.045,-.056,.005,.006,.113,0xc78d3a);
      }
      gear.block(0,.051,-.114,.045,.006,.006,0xd09c47);
    }else{
      for(const side of [-1,1]){
        gear.shape(drum,.099*side,.026,.005,.109,.051,.099,black,0,0,Math.PI/2);
        gear.shape(drum,.126*side,.026,.005,.084,.009,.075,gold,0,0,Math.PI/2);
        gear.shape(drum,.132*side,.026,.005,.044,.01,.044,navy,0,0,Math.PI/2);
        gear.block(.108*side,.087,.004,.017,.101,.04,black);
        gear.block(.084*side,.158,.004,.017,.082,.04,black,0,0,side*.64);
      }
      gear.block(0,.189,.004,.135,.013,.04,black);
    }
    gear.finish();
  }
  const routes=[
    [[-4,10],[-10,13.7],[-15,15.7],[-15,8.3],[-4,7.3]],
    [[18,15],[15,13],[13,7],[6,6.6],[5,12.6]],
    [[-21,12],[-24,15],[-24,20],[-26,21],[-26,12]],
    [[-8,8],[-8,13],[6,13],[6,8]],
    [[25,14],[25,19],[25,22],[23.5,19],[23.5,13]],
    [[18,9],[14,8],[11,9.6],[11,14],[18,14]],
  ];
  const eveningRoutes=[
    [[-7,8],[-3,5],[-2,2],[-3,5]],
    [[14,10],[15,15],[9,14],[7,10]],
    [[-24,15],[-24,9],[-24,4],[-24,9]],
    [[5,13],[3,16],[1,17],[5,15]],
    [[25,16],[26,11],[25,5],[25,11]],
    [[12,9],[10,6],[8,5.6],[10,6]],
  ];
  const detour={
    Dele:[[18,15],[15,13],[13.9,7],[6,6.6],[5,12.6],[5,17.9],[14,18.1]],
    Nuru:[[18,9],[15,8],[14.4,13.6],[15,16.5],[18,14]]
  };
  const dialogue=[
    ['Ada','The bank shutters come down at six. There’s time if you hurry.','I’m heading to the ferry before the last stalls pack up.'],
    ['Dele','Ayo uses indigo for the patterned cloth. Look for the blue sign.','You should see the quay lights from the ferry.'],
    ['Imani','I buy my tomatoes just after the boats come in.','I’m waiting on my sister. She works the late shift.'],
    ['Chidi','If you need work, ask Sade about her fish delivery.','Sade keeps the kitchen open until eleven.'],
    ['Ife','Watch for the ferry timetable on your phone.','At night I like to sit by the water.'],
    ['Nuru','The market gets busy before lunch.','There’s always someone on the landing.'],
  ];
  routes.forEach((route,i)=>{
    const [name,line,late]=dialogue[i];
    const p=resident(i+40,...route[0],name,line);
    Object.assign(p,{route,dayRoute:route,nightRoute:eveningRoutes[i],next:1,late,early:line,wait:i*.72,pace:.85+i*.088});
  });
  let elapsed=0;
  function update(dt,time,minute,player,compact=false){
    suite.visible=Math.abs(player.x-centerX-suiteX)<32&&player.z>shoreZ+13;
    const inDoor=!grille.visible&&Math.abs(player.x-centerX-rx)<1.6&&Math.abs(player.z-shoreZ-40)<.58;
    gate.visible=!openAt(mart,minute)&&!inMart(player.x,player.z)&&!(Math.abs(player.x-centerX-mx)<1.6&&Math.abs(player.z-shoreZ-40)<.58);
    grille.visible=!openAt(records,minute)&&!inDoor&&!inRecords(player.x,player.z);
    room.visible=Math.abs(player.x-centerX-flatX)<18&&player.z>shoreZ+27;
    for(const mesh of trees)mesh.geometry=compact?light:full;
    const near=Math.hypot(player.x-centerX,player.z-shoreZ)<115;
    root.visible=player.z>70&&Math.abs(player.x-centerX)<440&&(!compact||Math.hypot(player.x-centerX,player.z-shoreZ)<175);
    ferry.visible=player.z>20&&Math.abs(player.x-centerX)<460;
    if(!root.visible&&!ferry.visible){
      for(const p of locals)p.avatar.visible=false;
      commerce.hide();
      return;
    }
    for(const entry of entries){
      const onDoor=Math.abs(player.x-centerX-entry.v.x)<6.8&&player.z>shoreZ+19.22&&player.z<shoreZ+31;
      entry.shutter.visible=!commerce.stores.get(entry.v)?.evacuating&&!onDoor&&!openAt(entry.v,minute);
    }
    if(!dt)shops.update(0,minute,player,null,true);
    for(const l of lights)l.visible=near&&player.distanceToSquared(l.getWorldPosition(tmp))<225;
    elapsed+=dt;
    if(elapsed<1/30&&dt>0)return;
    const step=Math.min(.12,elapsed);elapsed=0;
    if(ferry.visible)pilot.userData.animate(time,0,step);
    const dining=near&&openAt(venues[0],minute)&&diners[0].avatar.position.distanceToSquared(player)<(compact?20:34)**2;
    meal(step,dining&&!commerce.stores.get(venues[0]).duration&&!commerce.stores.get(venues[0]).evacuating);
    commerce.update(step,minute,player,near);
    recordTeam(minute,near&&Math.abs(player.x-centerX-rx)<24&&player.z>shoreZ+24);
    for(const p of locals){
      const a=p.avatar,here=a.position;
      a.userData.underCover=indoor(here.x,here.z);
      if(p.offDuty&&!p.evacuating){a.visible=false;continue}
      if(p.evacuating){
        a.visible=near;
        if(near)a.userData.animate(time+p.phase,p.speed,step);
        continue;
      }
      if(p.diner){
        a.visible=dining;
        if(dining)a.userData.animate(time+p.phase,0,step);
        continue;
      }
      a.visible=near&&(!p.contact||here.distanceToSquared(player)<(compact?28:60)**2)&&(!p.shop||openAt(p.shop,minute));
      if(!a.visible)continue;
      const d=here.distanceTo(player);
      // Take short calls between customers, giving the counter priority.
      if(p===kunle||p===dami&&!commerce.stores.get(records).line.length&&!commerce.stores.get(records).duration){
        const cycle=(time+p.phase*5)%49;
        setTask(a,d>2.8&&d<19&&minute>=420&&minute<1200&&cycle<7.5?
          {kind:'phone',start:0,end:7.5}:null,cycle);
      }
      let speed=p.shop?p.speed||0:0;
      if(p.route){
        const evening=minute>=1080||minute<360;
        p.line=evening?p.late:p.early;
        const reroute=repairs>=0&&repairs<5&&detour[p.name];
        if(reroute)p.line=p.name==='Dele'?
          (repairs<4?'Ayo’s on backup power. You can hear the crew from the landing.':'The light’s back on. They’re finishing by the planter.') :
          (repairs<2?'Mind that palm by the shops. Best to go round by the landing.':'We can walk past the shops again. They’ve moved the trunk.');
        const schedule=reroute||(evening?p.nightRoute:p.dayRoute);
        if(schedule!==p.route){p.route=schedule;p.next=0;p.wait=0;}
        p.wait-=step;
        if(p.wait<=0&&d>1.65){
          const [x,z]=p.route[p.next],dx=centerX+x-here.x,dz=shoreZ+z-here.z;
          const distance=Math.hypot(dx,dz);
          speed=p.pace*(evening?1.22:1);
          a.rotation.y=Math.atan2(-dx,-dz);
          const nx=here.x+dx*speed*step/(distance||1),nz=here.z+dz*speed*step/(distance||1);
          if(distance<.1||blocked(nx,nz,.33)){
            p.next=(p.next+1)%p.route.length;p.wait=evening?1.2:2.3+p.phase%3;
            speed=0;
          }else if(locals.some(q=>q!==p&&q.avatar.visible&&Math.hypot(q.avatar.position.x-nx,q.avatar.position.z-nz)<.70)){
            p.next=(p.next+1)%p.route.length;p.wait=.65;speed=0;
          }else here.set(nx,deck,nz);
        }
      }
      if(d<1.7&&!p.customer&&!a.userData.daily){
        const delta=Math.atan2(here.x-player.x,here.z-player.z)-a.rotation.y;
        a.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-8*step));
      }
      a.userData.notice?.(!a.userData.daily&&d<3.5?player:null,time);
      // Keep walking schedules and collisions live offscreen. The cached
      // camera test skips just the skeleton solve until the actor returns.
      if(!compact||d<4||!a.userData.outOfView||step===0){
        a.userData.animate(time+p.phase,speed,step);
        if(p.station&&d>1.7){
          a.rotation.y=p.hire===1?-Math.PI/2:0;
          reachFor(a,1,p.station,Math.max(0,Math.sin(time*1.46+p.phase)));
        }
      }
    }
    commerce.display();
  }
  const tmp=new T.Vector3();
  return {commerce,staff,employee:i=>hires.get(i)?.avatar,shops,stormDamage,cull:view=>cullSection(root,view),inMart,locals,ferry,boat,contacts,setSuite,inSuite,setRecords,inRecords,setFlat,inside,update,carry,indoor,blocked,decorate,hitHull:h=>barriers.some(b=>footprintsOverlap(h,b))||footprintsOverlap(h,boat),
    moveFerry(seconds){
      const s=sailing(seconds);
      boat.z=s.z;ferry.position.set(boatX,deck,s.z);
      pilot.rotation.y=s.from?0:Math.PI;
      ferry.userData.animateWake(seconds,s.speed,.05-deck);
      wake.rotation.y=s.from?0:Math.PI;
      wake.position.z=s.from?4.6:-4.6;
      wake.scale.x*=2.6;
      return s;
    },
    routeClear:(x,z,r)=>deckAt(x,z,r)&&!blocked(x,z,r,deck,false,'route'),
    stands:(x,z,r,egress=false)=>deckAt(x,z,r)&&!blocked(x,z,r,deck,false,egress?'egress':null),
    camera:(x,y,z)=>Math.abs(x-centerX)<48&&z>237&&blocked(x,z,.17,y,true),
  };
}

// One set of collision outlines remains active even when a render group is culled.
export function buildLink(scene,indexOutline,person){
  let surface;
  const shadows=[];
  const spans=[],asphalt=0x454a4e,chalk=0xe7e3d4,stone=0xb9b5a7;
  const streaming={resident:0,loaded:0,released:0,queued:0};
  function section(name){
    const g=new T.Group();g.name=name;g.position.x=linkX;scene.add(g);
    const signs=[],bounds=[Infinity,Infinity,-Infinity,-Infinity];
    let blocks=[];
    function block(x,y,z,w,h,d,color,pitch=0,yaw=0,roll=0){
      blocks.push(x,y,z,w,h,d,color,pitch,yaw,roll);
      const r=Math.hypot(w,d,h)/2;
      const dx=pitch||yaw||roll?r:w/2,dz=pitch||yaw||roll?r:d/2;
      bounds[0]=Math.min(bounds[0],linkX+x-dx);bounds[1]=Math.min(bounds[1],z-dz);
      bounds[2]=Math.max(bounds[2],linkX+x+dx);bounds[3]=Math.max(bounds[3],z+dz);
    }
    const entry={g,bounds,loaded:false,
      pack(){blocks=new Float64Array(blocks);},
      load(){
        if(!surface)surface=quaySurface(shadows,[],true);
        const parts=kit(g);
        for(let i=0;i<blocks.length;i+=10)parts.block(...blocks.subarray(i,i+10));
        parts.finish(surface);
        for(const args of signs)parts.sign(...args);
        entry.loaded=true;streaming.resident++;streaming.loaded++;
      },
      release(){
        for(const child of [...g.children]){
          // Static batches share geometry and the district shader. Only the
          // instance buffers belong to this section. Signs own all resources.
          if(child.isInstancedMesh&&child.material===surface)child.dispose();
          else if(child.isMesh&&child.material.map?.isCanvasTexture){
            child.material.map.dispose();child.material.dispose();child.geometry.dispose();
          }else continue;
          g.remove(child);
        }
        sectionBounds.delete(g);
        entry.loaded=false;streaming.resident--;streaming.released++;
      }
    };
    g.visible=false;spans.push(entry);
    return {block,sign:(...args)=>signs.push(args)};
  }
  function solid(x,z,w,d,h,kind='concrete'){
    if(z>=320)shadows.push({x,z,w:w/2,d:d/2,h});
    const a=linkX+x-w/2,b=a+w;
    indexOutline([[a,z-d/2],[b,z-d/2],[b,z+d/2],[a,z+d/2]],[],h+deck,kind);
  }
  const bridge=section('Lekki–Ikoyi • cable stays',365);
  function beam(x,y,z,X,Y,Z,r,c){
    const dx=X-x,dy=Y-y,dz=Z-z;
    const length=Math.hypot(dx,dy,dz);
    bridge.block((x+X)/2,(y+Y)/2,(z+Z)/2,r,length,r,c,
      Math.atan2(dz,dy),0,-Math.asin(dx/length));
  }
  for(const s of [-1,1]){
    beam(s*7.54,.55,370,s*.62,52,370,1.13,chalk);
    bridge.block(s*.62,53.1,370,1.14,2.6,1.14,chalk);
    bridge.block(s*.62,54.5,370,.48,.3,.48,0xfc5430);
    solid(s*7.54,370,1.6,2,9);
    for(let j=0;j<12;j++)for(const dir of [-1,1]){
      const y=50-j*2.9;
      beam(s*(.62+(52-y)*.134),y,370,s*8.56,.87,370+dir*(118-j*8.6),.099,0xf3e9d5);
    }
    for(const [a,b] of s>0?[[242,425],[443,506]]:[[242,506]])solid(s*8.86,(a+b)/2,.35,b-a,1.42,'metal');
  }
  bridge.block(0,8.3,370,13.55,1.12,1.14,chalk);
  for(const [z,dir,line,sub] of [[254,Math.PI,'LEKKI   ↑','IKOYI   /   LINK BRIDGE'],[489,0,'IKOYI   ↑','LAGOS ISLAND   /   MARINA']]){
    for(const s of [-1,1]){
      bridge.block(s*7.9,3.71,z,.21,6.42,.21,navy);
      solid(s*7.9,z,.26,.26,7,'metal');
    }
    bridge.block(0,6.86,z,16,.26,.31,navy);
    bridge.block(0,6.28,z,9.7,2.2,.25,teal);
    bridge.sign(0,6.28,z+(dir?-.14:.14),9.6,2.13,teal,line,sub,dir);
  }
  for(let k=0;k<3;k++){
    const z0=244+88*k,span=section('Lagoon span '+k,z0+44),b=span.block;
    b(0,.14,z0+44,18,.82,88,asphalt);
    for(let i=0;i<4;i++)b(0,-.65,z0+11+i*22,14,1.7,1.75,stone);
    for(const s of [-1,1]){
      b(7.32*s,.567,z0+44,3.36,.034,88,stone);
      b(5.46*s,.563,z0+44,.12,.02,88,chalk);
      b(.105*s,.57,z0+44,.073,.018,88,gold);
      const exit=s===1&&k===2;
      for(const [a,end] of exit?[[420,425],[443,508]]:[[z0,z0+88]]){
        b(s*8.86,.77,(a+end)/2,.32,.48,end-a,stone);
        b(s*8.86,1.66,(a+end)/2,.13,.13,end-a,navy);
        for(let z=a;z<end;z+=2)b(s*8.86,1.25,z,.095,.85,.095,navy);
      }
      for(let j=0;j<4;j++){
        const z=z0+7+22*j;
        if(exit&&!j)continue;
        b(s*8.65,3.6,z,.125,6.24,.125,navy);
        b(s*7.45,6.68,z,2.5,.113,.14,navy);
        b(s*6.32,6.56,z,1.1,.17,.42,cream);
      }
    }
    for(let j=0;j<4;j++)b(0,.561,z0+22*j,11.1,.017,.081,black);
  }
  const ramp=section('Ikoyi approach',233);
  ramp.block(0,.24,232,18,.14,24.03,asphalt,-Math.atan(deck/24));
  for(const x of [-5.5,0,5.5])ramp.block(x,.324,232,.14,.02,24,x?chalk:gold,-Math.atan(deck/24));
  const city=section('Lekki • Admiralty waterfront',583),b=city.block;
  b(0,-.3,582,242,1.65,156,stone);
  for(const x of [-86,0,86]){
    b(x,.54,582,14,.02,156,asphalt);
    for(let z=506;z<659;z+=6)if([521,580,643].every(a=>Math.abs(z-a)>9))
      b(x,.563,z,.15,.02,3,chalk);
    for(const z of [521,580,643])for(const d of [-1,1])for(let i=-4;i<=4;i++)
      b(x+i*1.44,.582,z+d*9,.74,.023,2.5,chalk);
  }
  for(const z of [521,580,643]){
    b(0,.557,z,242,.012,14,asphalt);
    for(let x=-117;x<120;x+=6)if([0,86,-86].every(a=>Math.abs(x-a)>9))
      b(x,.58,z,3,.02,.14,chalk);
  }
  for(const s of [-1,1]){
    for(const z of [504.25,659.75]){
      const w=z<510?112:121;
      b(s*(121-w/2),1,z,w,1,.42,cream);
      solid(s*(121-w/2),z,w,.42,1);
    }
    for(const [a,end] of [[504,571],[589,660]]){
      b(s*120.75,1,(a+end)/2,.42,1,end-a,cream);solid(s*120.75,(a+end)/2,.42,end-a,1);
    }
  }
  for(const side of [-1,1])for(const z of [533,570,592,633]){
    const x=side*8.7;
    b(x,3.45,z,.16,5.8,.16,navy);solid(x,z,.24,.24,6,'metal');
    b(x-side*.96,6.28,z,2.08,.14,.21,navy);
    b(x-side*1.81,6.15,z,.87,.15,.43,cream);
    b(x,4.3,z,1.03,1.94,.086,side===1?teal:0xac4f30);
    b(x,3.47,z,1.05,.14,.09,gold);
  }
  const trees=[],palm=(x,z)=>{
    trees.push(new T.Matrix4().makeRotationY(z*x).setPosition(x,deck,z));solid(x,z,1.25,1.25,5,'tree');
    b(x,.84,z,2.25,.59,2.25,0x797261);b(x,1.15,z,1.99,.06,1.99,0x395839);
  };
  for(const s of [-1,1]){
    for(const x of [9.6,76.5,96,115])for(const z of [538,552,568,595,612,630])palm(s*x,z);
    for(const x of [20,42,65,102])for(const z of [511,653])palm(s*x,z);
  }
  for(const x of [-218,-196,-181,-169,-150,-126,-116,-98,-80])for(const z of [421,446])palm(x-linkX,z);
  for(const x of [-99,-58,-37,1,21,59])for(const z of [567,593])palm(x-linkX,z);
  palmGroups(spans.at(-1).g,palmGeometry(true),trees,64);
  ikoyiWaterfront(section,solid);
  for(const z of [426,442])solid(12,z,.3,.3,6,'metal');
  for(const z of [426,442])bridge.block(12,3.55,z,.3,6,.3,navy);
  bridge.block(12,6.45,434,.35,.26,16,navy);
  bridge.sign(11.8,6.2,434,10,2.1,teal,'IKOYI','HOTEL ROW   /   PRIVATE MARINA',-Math.PI/2);
  const district=lekkiBuildings(scene,linkX,section,solid,kit,person);
  const names=['PALM EXCHANGE','ADIRE HOUSE','THE TERRACE','EKO SUITES','LAGOON CLUB','KÓRÉ GALLERY','BANANA COURT','LEKKI HOUSE'];
  let n=0;
  for(const s of [-1,1])for(const row of [613,551]){
    const part=section('Lekki • terraces '+n,row),block=part.block;
    for(const mid of [26,60,106]){
      if(row===613&&mid===26||row===551&&mid===60){n++;continue;}
      const x=mid*s,w=mid===106?15:26,d=32;
      const floors=[5,9,3,4,6,3,7,4,3,8,5,3][n],h=floors*3.3;
      const tone=[0xf4e3c5,0xba7047,0xe5dbcb,0xb4bfc1][n%4],glass=[0x244557,0x234447,0x334552][n%3];
      solid(x,row,w,d,h);
      block(x,deck+h/2,row,w,h,d,tone);
      block(x,h+.75,row,w+1,.48,d+1,chalk);
      block(x,h+1.75,row,7,2,9,stone);
      for(let level=0;level<floors;level++){
        const y=deck+1.57+3.3*level;
        for(const a of [-1,1]){
          block(x+a*(w/2+.04),y,row,.12,2.4,d-1,glass);
          block(x,y,row+a*16.04,w-1,2.4,.12,glass);
          if(level&&n%3!==1)block(x+a*(w/2+.48),y-1.49,row,1.09,.19,31,chalk);
          if(level)for(let j=-2;j<=2;j++)if((level+j+n)%5===0)
            block(x+a*(w/2+.12),y,row+j*5,.04,2.1,2.24,0xb79d75);
        }
      }
      for(const a of [-1,1])for(let j=-5;j<=5;j++){
        block(x+a*(w/2+.16),deck+h/2,row+j*3,.24,h,.19,tone);
        block(x+j*(w-1)/10,deck+h/2,row+a*16.2,.19,h,.25,tone);
      }
      const front=x-s*(w/2+.6),tint=[teal,navy,0x8e422e][n%3];
      block(front,3.82,row,1.5,.36,27,tint);
      block(front,4.62,row,1.1,1.8,14,tint);
      part.sign(front-s*.57,4.62,row,13.8,1.75,tint,names[n%names.length],'LEKKI   /   ADMIRALTY',-s*Math.PI/2);
      for(let j=-1;j<=1;j++)block(front,2.11,row+j*8,.28,3.1,.45,cream);
      n++;
    }
  }
  const ring=new T.Mesh(new T.RingGeometry(4.73,4.93,64),new T.MeshBasicMaterial({color:0xffcd52}));
  ring.rotation.x=-Math.PI/2;ring.position.set(lekkiDrop.x,.61,lekkiDrop.z);scene.add(ring);
  const terminal=terminalScenery(scene,section,solid,linkX,person);
  const ikeja=buildIkeja(scene,section,solid,linkX,person);
  const mainland=buildMainland(scene,section,solid,linkX,person);
  const victoria=buildVictoria(scene,section,solid,linkX,person);
  for(const entry of spans)entry.pack();
  solid(centerX-linkX,crossingSpan.z1+.5,crossingSpan.width,1,11.2);
  const hulls=[...[...ikejaLand,...mainlandLand,...viLand,...ikoyiLand].map(([x,z,w,d])=>footprint(x,z,0,w/2,d/2)),footprint(linkX,582,0,121,78),footprint(linkX,374,0,9,130)];
  return {
    ...district,terminal,streaming,rail:mainland.move,step:district.update,
    hitHull:h=>hulls.some(b=>footprintsOverlap(h,b)),
    update(p,compact,show,time=0,minute=720,view=null,velocity,far=compact?160:475){
      ikeja(p,time,view);mainland.update(p,time,view);victoria(p,time,minute);
      ring.visible=show&&p.distanceToSquared(ring.position)<160**2;
      const next=ahead(p,velocity);
      let candidate,priority=Infinity;
      streaming.queued=0;
      for(const entry of spans){
        const distance=gap(entry.bounds,p.x,p.z);
        const need=Math.min(distance,gap(entry.bounds,next.x,next.z));
        const visible=distance<=far+18;
        if(entry.loaded&&need>far+145)entry.release();
        // Fast travel must have solid-looking ground on the first frame.
        if(!entry.loaded&&distance<=65)entry.load();
        if(!entry.loaded&&need<=far+50){
          streaming.queued++;
          const score=visible?distance:far+50+need;
          if(score<priority){priority=score;candidate=entry;}
        }
        entry.g.visible=visible&&entry.loaded;
        if(entry.g.visible)cullSection(entry.g,view);
      }
      if(candidate){
        candidate.load();streaming.queued--;
        candidate.g.visible=gap(candidate.bounds,p.x,p.z)<=far+18;
        if(candidate.g.visible)cullSection(candidate.g,view);
      }
    }
  };
}

function ikoyiWaterfront(section,solid){
  const {block,sign}=section('Ikoyi • Hotel Row & private marina',434);
  const b=(x,...args)=>block(x-linkX,...args);
  const wall=(x,z,w,d,h,c,kind)=>{
    b(x,.55+h/2,z,w,h,d,c);solid(x-linkX,z,w,d,h,kind);
  };
  const ivory=0xe4dac3,slate=0x213337,wood=0x955933,bronze=0xcd984f,glass=0x224454;
  for(const [x,z,w,d] of ikoyiLand){
    if(w===3){
      for(let j=0;j<56;j++)b(x,.42,z-6.875+j*.25,w,.26,.24,wood);
      for(const dz of [-4,0,5])b(x,-.3,z+dz,2,1.3,.36,slate);
    }else b(x,-.28,z,w,1.6,d,0xbdb3a2);
  }
  b(-146,.53,432,156,.04,84,0x527550);
  b(-154,.55,434,178,.035,14,0x42474a);
  for(let x=-238;x<-73;x+=6)b(x,.575,434,3,.014,.12,ivory);
  for(const z of [427.35,440.65])b(-151,.576,z,163,.012,.13,ivory);
  for(const x of [-193,-111])for(let i=0;i<11;i++)b(x,.578,428+i*1.2,2.8,.014,.48,ivory);
  wall(-68.2,434,.37,18,1,slate);
  wall(-146,390.3,155,.38,1,slate);
  for(const z of [424,444,470])b(-146,.565,z,155,.054,6,ivory);
  for(const z of [425.2,442.8])wall(-234,z,19,.32,1,slate);
  for(const x of [-223.8,-68.2]){wall(x,407.5,.37,35,1,slate);wall(x,458.5,.37,31,1,slate);}
  for(const [x,w] of [[-208.5,31],[-150.5,77],[-88,40]])wall(x,473.7,w,.36,1,slate);
  for(const x of [-191,-110]){
    b(x,.585,456,4,.04,23,0xbead93);
    wall(x-2.6,466,.14,.14,3,slate);
    sign(x-2.6-linkX,2.8,465.9,4,1.35,slate,x===-191?'PRIVATE LAUNCH':'JET SKI','GUESTS & RESIDENTS');
  }
  for(const x of [-220,-186,-174,-148,-123,-104,-76]){
    for(const z of [425,443]){
      wall(x,z,.16,.16,4.6,slate,'metal');
      b(x,5.2,z,.68,.24,.68,bronze);b(x,5.03,z,.54,.14,.54,0xffefb2);
    }
  }
  for(const [i,site] of ikoyiSites.entries()){
    const {hotel,x,title}=site,s=hotel?1:-1,w=hotel?28:22,d=hotel?21:18,z=hotel?408.5:457;
    const f=z+s*d/2,c=[0x183f43,0x583844,0x724528,0x33424c][i];
    b(x,.58,z,w,.06,d,0xd1bd9c);
    b(x,.57,f+s*1.15,5,.03,2.3,ivory);
    wall(x,z-s*d/2,w,.32,4,ivory);
    for(const k of [-1,1]){
      wall(x+k*w/2,z,.38,d,4,ivory);
      for(let a=-6;a<=6;a+=3){
        b(x+k*(w/2+.21),2.68,z+a,.11,2.65,2.6,glass);
        b(x+k*(w/2+.27),2.68,z+a,.14,2.65,.09,bronze);
        b(x+k*(w/2+.31),1.33,z+a,.36,.15,2.76,c);
      }
      b(x+k*(w/2+.25),2.58,z-s*d/2,.13,3.85,.34,c);
      b(x+k*5.35,2.6,z-s*(d/2+.19),7.6,2.5,.11,glass);
      for(let a=2;a<=9;a++)b(x+k*a,2.6,z-s*(d/2+.26),.11,2.55,.11,bronze);
      wall(x+k*(w/4+1),f,w/2-2,.29,4,glass);
      for(let j=2;j<w/2;j+=1.75)b(x+k*j,2.55,f,.17,4,.52,bronze);
      wall(x+k*5,f+s*2,.4,.45,4,c);
      // Lounge seating and walnut tables
      wall(x+k*7,z+s*3,2.8,1.15,.62,c);
      b(x+k*7,1.48,z+s*3.48,2.84,.74,.24,c);
      wall(x+k*7,z+s,2,.95,.49,wood);
      b(x+k*7,3.76,z+s,.88,.22,.88,0xffdf9a);
      b(x+k*7,4.21,z+s,.05,.82,.05,bronze);
      if(!hotel){
        wall(x+k*6,z+5,4,3,.65,wood);
        b(x+k*6,1.32,z+5,3.94,.24,2.97,ivory);
        b(x+k*6,1.51,z+6,3.4,.18,.75,c);
      }
    }
    wall(x,z-s*1.8,6,1.1,1.08,wood);
    b(x,1.69,z-s*1.8,6.2,.14,1.26,slate);
    sign(x-linkX,2.95,z-s*(d/2-.23),6,1.5,c,title.toUpperCase(),hotel?'RECEPTION':'RESIDENT SERVICES',hotel?0:Math.PI);
    b(x,4.66,z,w+1,.36,d+1,ivory);
    b(x,4.55,f+s*1.6,12,.45,3.4,c);
    sign(x-linkX,4.38,f+s*3.33,10,1.74,c,title.toUpperCase(),hotel?'HOTEL   /   IKOYI':'WATERFRONT   /   PRIVATE',hotel?0:Math.PI);
    const floors=[8,12,1,2][i];
    for(let j=0;j<floors;j++){
      const y=6.5+j*3.5;
      b(x,y,z,w-1,3.5,d-2,glass);
      b(x,y+1.72,z,w+.65,.32,d+.7,ivory);
      for(const k of [-1,1]){
        b(x,y-.78,f-s*.18,w,.1,.13,bronze);
        b(x+k*(w/2-.6),y,z,1.1,3.5,d-1,c);
        b(x+k*(w/2-.03),y,z,.16,2.7,d-2,glass);
        for(let t=-7;t<=7;t+=2)b(x+k*w/2,y,z+t,.37,3.4,.17,bronze);
        b(x+k*(w/2+.15),y-.67,z,.15,.13,d-1,ivory);
      }
      for(let a=-w/2+2;a<w/2;a+=2)b(x+a,y,f-s*.9,.21,3.5,.34,(j+Math.floor(a))%4?bronze:ivory);
    }
    b(x,5.6+floors*3.5,z,w*.62,1.6,d*.56,c);
  }
  // A shaded garden between the hotels
  for(const x of [-177,-158,-139,-120]){
    wall(x,416,12,2,.74,0x294e37,'tree');
    wall(x,419,4,1,.48,wood);
    wall(x,400,14,4,1,0x335935,'tree');
  }
}
