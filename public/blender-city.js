import {rooftops,plasterDetail} from './roofline.js';
import {paneCoordinates,cityLight,fieldGLSL,windowFinish} from './realism.js';
import {assetURL} from './render-budget.js';
import {worldIndex} from './world-index.mjs';
import {streamTiles} from './world-stream.mjs';
import {coast,skyReflection} from '/daylight.js';
import {Box3, MeshLambertMaterial} from '/three.module.js';
import { GLTFLoader } from '/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '/meshopt_decoder.module.js';
import { animateWater } from '/water.js';

export async function loadBlenderCity({software=false,mobile=false,compactAssets=false}={}) {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const loadDistrict=(file,name)=>loader.loadAsync(file).then(({scene})=>{
    scene.name=name;
    return scene;
  }).catch(error=>{
    console.warn(name+' could not be loaded',error);
    return null;
  });
  let split=true;
  const [{scene: city},landing,broadStreet] = await Promise.all([
    (compactAssets?loader.loadAsync('/models/performance/mobile-core.glb').catch(()=>loader.loadAsync('/models/world/core.glb')):
      loader.loadAsync('/models/world/core.glb')).catch(()=>{
      split=false;return loader.loadAsync('/models/lagos-island.glb');
    }),
    loadDistrict('/models/marina.glb','Marina Landing Blender art'),
    loadDistrict('/models/broad-street.glb','Broad Street Blender art'),
  ]);
  const obstacles = JSON.parse(city.userData.ParkedVehicles || '[]');
  if (city.userData.CitySource !== 'Lagos Island.blend') throw new Error('This is not the Lagos Blender scene.');

  city.name = 'Lagos Island Blender art';
  if (landing) city.add(landing);
  if (broadStreet) {
    city.add(broadStreet);
    obstacles.push(...JSON.parse(broadStreet.userData.BroadStreetObstacles || '[]'));
  }
  let sceneryView=null;
  function prepare(root){
    const softwareMaterials=new Map();
    const waterMaterials=new Set();
    let bridgeMaterial;
    root.traverse(object => {
      if (!object.isMesh) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      object.receiveShadow = true;
      object.castShadow = !materials.every(mat => /road|soil|walkway|water|glazing/i.test(mat.name));
      // Give the water surface clearance over the quantized ground mesh.
      if(materials.every(mat=>/tidal water/i.test(mat.name))) object.position.y+=.058;
      for (const material of materials) {
        if (material.map) material.map.anisotropy = mobile?2:8;
        if (material.normalMap) material.normalMap.anisotropy = mobile?2:8;
        if (/tidal water/i.test(material.name)&&!waterMaterials.has(material)) {
          animateWater(material);
          waterMaterials.add(material);
        }
      }
      if (software) {
        const faster = materials.map(material => {
          if (/water|glazing/i.test(material.name)) return material;
          if (!softwareMaterials.has(material)) {
            softwareMaterials.set(material,new MeshLambertMaterial({
              name:material.name,color:material.color,side:material.side,
              map:material.map,vertexColors:material.vertexColors,
            }));
          }
          return softwareMaterials.get(material);
        });
        object.material=Array.isArray(object.material)?faster:faster[0];
      }
      bridgeMaterial??=(Array.isArray(object.material)?object.material:[object.material])
        .find(material=>/walkway.*weathered cement/i.test(material.name));
    });
    const detailTiles = [],staticBounds=[];
    root.updateMatrixWorld(true);
    const treated=new Set();
    root.traverse(object => {
      if(object.isMesh) for(const mat of Array.isArray(object.material)?object.material:[object.material]){
        if(mat.name==='Game glazing'){
          if((object.userData.DetailLayer??object.parent?.userData.DetailLayer)==='frontage'){
            paneCoordinates(object);
            mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-1;
          }else paneCoordinates(object,true);
        }
        if(treated.has(mat)) continue;
        treated.add(mat);
        if(/glazing|masonry|urban soil|asphalt aggregate|weathered cement|painted timber|marine blue|faded blue enamel|concrete roofs|exposed aggregate/i.test(mat.name)) treatSurface(mat);
      }
      // Ground-level island batches are static. Long rows and flat roads
      // have loose bounding spheres, especially when viewed edge-on.
      if(object.isMesh&&!object.children.length&&/^Game /.test(object.material.name)){
        const g=object.geometry;
        if(!g.boundingBox)g.computeBoundingBox();
        const box=g.boundingBox.clone().applyMatrix4(object.matrixWorld).expandByScalar(.1);
        staticBounds.push({object,box,hidden:false});
      }
      const {DetailLayer: layer} = object.userData;
      if (layer !== 'trim' && layer !== 'trim-upper' && layer !== 'frontage') return;
      const distance = layer.startsWith('trim') ? (software ? 35 : 122) : (software ? 89 : 242);
      // Meshopt stores a translation and scale for each quantized chunk.
      const {min,max}=new Box3().setFromObject(object);
      detailTiles.push({object,distance,min,max,near:layer.startsWith('trim')?30:70});
    });
    function update({x,z},compact=false) {
      root.visible=true;
      for(const entry of staticBounds){
        const hidden=!!sceneryView&&!sceneryView.intersectsBox(entry.box);
        if(hidden===entry.hidden)continue;
        entry.hidden=hidden;
        if(hidden)entry.object.layers.disable(0);
        else entry.object.layers.enable(0);
      }
      for (const {object,distance,min,max,near} of detailTiles) {
        const dx=Math.max(min.x-x,x-max.x,0);
        const dz=Math.max(min.z-z,z-max.z,0);
        object.visible=dx*dx+dz*dz <= (compact?near*near:distance*distance);
      }
    }
    return {root,update,bridgeMaterial};
  }
  const base=prepare(city);
  const skyline=rooftops(city);
  const stream=streamTiles(split?worldIndex:[],{
    software,
    online:()=>navigator.onLine||!!document.body.dataset.offlineReady,
    async load(id,signal){
      const response=await fetch(assetURL('/models/world/'+id+'.glb'),{signal});
      if(!response.ok)throw Error('Tile HTTP '+response.status);
      const data=await response.arrayBuffer();
      if(signal.aborted)throw new DOMException('Tile cancelled','AbortError');
      const {scene:root}=await loader.parseAsync(data,'/models/world/');
      const asset=prepare(root);
      root.visible=false;
      city.add(root);
      return asset;
    },
    dispose({root}){
      root.removeFromParent();
      const geometries=new Set(),materials=new Set(),textures=new Set();
      root.traverse(o=>{
        if(!o.isMesh)return;
        geometries.add(o.geometry);
        for(const m of [o.material].flat())materials.add(m);
      });
      for(const m of materials){
        for(const value of Object.values(m))if(value?.isTexture)textures.add(value);
        m.dispose();
      }
      for(const t of textures){t.dispose();t.image?.close?.();}
      for(const geo of geometries)geo.dispose();
    }
  });
  function updateDetail(p,compact=false,velocity,view=null){
    sceneryView=view;
    skyline(p,compact,view);base.update(p,compact);stream.update(p,velocity,compact);
  }
  return {city,landing,obstacles,updateDetail,bridgeMaterial:base.bridgeMaterial,stream:stream.stats};

}

export function treatSurface(material) {
  const glazing=/glazing/i.test(material.name);
  const pavement=/soil|asphalt|cement|aggregate/i.test(material.name);
  const land=/Urban soil/.test(material.name);
  const road=/asphalt/.test(material.name);
  const windows=material.name==='Game glazing'||/^Island glazing/.test(material.name);
  if(road){
    // The lane paint shares a quantized surface with the asphalt.
    material.polygonOffset=true;material.polygonOffsetUnits=1;
    material.polygonOffsetFactor=.52;
  }
  const wall=/Weathered masonry/.test(material.name);
  material.customProgramCacheKey=()=>windows?'island panes':glazing?'glass':land?'pavers':road?'aggregate':pavement?'pavement':wall?'plaster':'rendered cement';
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,coast,cityLight);
    if(wall){
      shader.vertexShader='attribute vec3 elevation; varying vec3 wallLayout;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wallLayout=elevation;');
      shader.fragmentShader='varying vec3 wallLayout;\n'+shader.fragmentShader;
    }
    if(windows){
      shader.vertexShader='attribute vec4 bayInfo; varying vec4 bay;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bay=bayInfo;');
      shader.fragmentShader='varying vec4 bay;\n'+shader.fragmentShader;
    }
    shader.vertexShader='varying vec3 facadeP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      facadeP=(modelMatrix*vec4(transformed,1.)).xyz;
    `);
    shader.fragmentShader=`
      varying vec3 facadeP;
      uniform float sunlight,cloudCover,amber;
      uniform vec3 sunBearing,litFronts[4],frontColors[4];
      ${glazing?skyReflection:''}
      ${land||road||wall?fieldGLSL:''}
      uniform vec3 groundSun;
      float grainAt(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float patina(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(grainAt(i),grainAt(i+vec2(1,0)),f.x),
          mix(grainAt(i+vec2(0,1)),grainAt(i+vec2(1,1)),f.x),f.y);
      }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',(glazing?`
      vec3 look=normalize(vViewPosition);
      vec3 reflected=reflect(-look,normal)*mat3(viewMatrix);
      float grazing=pow(1.-clamp(dot(normal,look),0.,1.),2.);
      float floorNo=floor(facadeP.y/3.2);
      float windowNo=floor((facadeP.x+facadeP.z)/3.);
      float tint=grainAt(vec2(floorNo,windowNo));
      vec3 glassSky=coastalReflection(reflected);
      float border=.03+.17*patina(vec2(atan(reflected.z,reflected.x)*29.,6.));
      float skyAmount=.18+.82*smoothstep(border-.07,border+.08,reflected.y);
      ${windows?windowFinish+' else ':''}{
      outgoingLight=outgoingLight*.6+glassSky*skyAmount*(.11+.47*grazing)*(.63+.66*tint);
      float inside=step(.74,tint)*(.67+.33*smoothstep(.15,.73,fract(facadeP.y*3.5)));
      outgoingLight+=mix(vec3(1.2,.61,.26),vec3(.64,.85,1.),step(.934,tint))*inside*(1.-smoothstep(.06,.62+.36*tint,sunlight));
      }
    `:pavement?`
      vec2 p=facadeP.xz;
      float patches=patina(p*.45)*.55+patina(p*2.9)*.45;
      ${land||road?`
      vec3 zone=sampleDistrict(p);
      float shelter=1.-zone.g;
      float dustRim=zone.b*(.42+.88*patches);
      // Shadow maps cover the player. Extend roofs into the distance
      // and give the phone path the same moving sun without a shadow pass.
      float sunReach=groundSun.z>0.?groundSun.z:smoothstep(16.,29.,length(vViewPosition))*sunlight*(1.-cloudCover);
      float blocked=0.;
      if(sunReach>.01&&sunBearing.y>.01){
        for(int i=0;i<5;i++){
          float r=2.5+float(i)*(2.5+1.4*float(i));
          float roofHeight=sampleDistrict(p+sunBearing.xz*r).r*127.5;
          blocked=max(blocked,smoothstep(.4,2.7,roofHeight-facadeP.y-r*sunBearing.y));
        }
      }
      outgoingLight*=mix(vec3(1.),vec3(.31,.41,.56),blocked*sunReach);
      outgoingLight*=1.-shelter*vec3(.69,.64,.52);
      outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.3,.91,.62),dustRim*.67);
      `:''}
      ${land?`
      vec2 slab=mat2(.97167,-.23631,.23631,.97167)*p/vec2(.94,.59);
      vec2 aa=max(vec2(.001),fwidth(slab));
      slab.x+=.5*mod(floor(slab.y),2.);
      vec2 joint=abs(fract(slab)-.5);
      vec2 edge=smoothstep(.487-aa*.47,.5+aa*.53,joint)*(1.-smoothstep(.03,.35,aa));
      float variation=grainAt(floor(slab));
      float seam=max(edge.x,edge.y);
      outgoingLight*=vec3(1.18,1.13,1.07)*(.69+.37*variation+.21*patches)*(1.-.66*seam);
      outgoingLight*=1.-.24*dustRim;
      `:''}
      ${road?`
      outgoingLight*=mix(vec3(.90,.93,.98),vec3(1.09,.99,.91),patches);
      #ifdef USE_ENVMAP
        outgoingLight*=.86;
      #endif
      outgoingLight+=vec3(.021,.012,.006)*dustRim*sunlight;
      `:''}
      outgoingLight*=.74+.31*patches;
      outgoingLight*=mix(vec3(.91,.88,.84),vec3(.91,.96,1.),smoothstep(.3,.67,patches));
    `:`
      vec2 surface=vec2(facadeP.x+facadeP.z,facadeP.y);
      float dust=patina(surface*vec2(2.7,.46))*.4+patina(surface*vec2(.51,.65))*.6;
      float stain=smoothstep(.44,.73,dust);
      float splash=1.-smoothstep(.04,1.84,facadeP.y-stain*.71);
      outgoingLight*=mix(vec3(.98,1.,1.),vec3(.55,.46,.38),stain*.23+splash*.67);
      outgoingLight*=.89+.13*patina(surface*5.7);
      ${wall?`
      vec3 facing=normal*mat3(viewMatrix);
      vec3 elevation=wallLayout;
      float shade=1.-sampleDistrict(facadeP.xz+facing.xz*1.3).g;
      float run=patina(surface*vec2(7.,.32));
      float base=1.-smoothstep(.08,.39,facadeP.y-.15*run);
      float salt=smoothstep(.34,.76,.44*run+.38*stain+.3*splash);
      outgoingLight*=1.-.45*base;
      outgoingLight*=mix(vec3(1.),vec3(.79,.71,.59),salt);
      outgoingLight*=1.-shade*(1.-smoothstep(.5,13.,facadeP.y))*vec3(.54,.50,.42);
      ${plasterDetail}
      `:''}
    `)+`
      if(facadeP.y<11.){
        vec3 spill=vec3(0.);
        for(int lightIndex=0;lightIndex<4;lightIndex++){
          vec3 gap=facadeP-litFronts[lightIndex];
          gap.y*=.8;
          float distanceSq=dot(gap,gap);
          float falloff=(1.-smoothstep(9.,53.,distanceSq))/(1.+distanceSq);
          spill+=frontColors[lightIndex]*falloff;
        }
        outgoingLight+=spill*(.46-.27*sunlight)*(.43+diffuseColor.rgb);
      }
      #include <opaque_fragment>
    `);
  };
}
