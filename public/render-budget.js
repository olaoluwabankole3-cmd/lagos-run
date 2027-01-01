import {MeshoptDecoder} from '/meshopt_decoder.module.js';
import {Box3,BufferAttribute,BufferGeometry,Frustum,Matrix4,Sphere,Vector3} from '/three.module.js';

let versions;
export function assetURL(url){
  versions??=JSON.parse(document.getElementById('assetURLs')?.textContent||'{}');
  return versions[url]??url;
}

// One index set per shared model, including the NPCs using that rig. Keep
// skinning, animation, materials and morph targets on the original vertices.
// Variable-length encoded index streams have unaligned headers.
export async function packedIndices(id){
  const response=await fetch(assetURL('/models/performance/'+id+'.bin'));
  if(!response.ok)throw Error('Missing detail data for '+id);
  const data=new DataView(await response.arrayBuffer()),levels=new Map();
  await MeshoptDecoder.ready;
  let offset=0;
  const read=()=>{const value=data.getUint32(offset,true);offset+=4;return value;};
  while(offset<data.byteLength){
    const count=read(),vertices=read(),n=read(),list=[];
    if(n!==(id==='actors'?2:1)||vertices>=65536||!count)throw Error('Invalid level header');
    for(let j=0;j<n;j++){
      const size=read(),length=read();
      if(!size||size>count||size>3000000||offset+length>data.byteLength)throw Error('Invalid index length');
      const result=new Uint16Array(size);
      MeshoptDecoder.decodeIndexSequence(new Uint8Array(result.buffer),size,2,new Uint8Array(data.buffer,offset,length));
      offset+=length;list.push(result);
    }
    levels.set(count+':'+vertices,list);
  }
  return levels;
}
export async function actorIndices(){
  try{return await packedIndices('actors');}catch(error){console.warn('Using original actor indices',error);}
  const response=await fetch(assetURL('/models/actor-lod.bin'));
  if(!response.ok)throw Error('Missing actor detail levels');
  const data=new Uint32Array(await response.arrayBuffer());
  const levels=new Map();
  for(let i=0;i<data.length;){
    const count=data[i++],vertices=data[i++],mid=data[i++],far=data[i++];
    if(!mid||!far||i+mid+far>data.length)throw Error('Invalid actor detail levels');
    levels.set(count+':'+vertices,[data.subarray(i,i+mid),data.subarray(i+mid,i+mid+far)]);
    i+=mid+far;
  }
  return levels;
}

export function actorDetail(actors,indices){
  const cache=new Map(),records=[];
  function sizes(g){
    if(g.userData.detailLevels)return g.userData.detailLevels();
    if(cache.has(g))return cache.get(g);
    const buffers=indices?.get(g.index?.count+':'+g.attributes.position.count);
    if(!buffers)return [g,g,g];
    const group=[g,...buffers.map(buffer=>{
      if(buffer.length>=g.index.count)return g;
      const alt=new BufferGeometry();
      alt.attributes=g.attributes;
      alt.morphAttributes=g.morphAttributes;
      alt.morphTargetsRelative=g.morphTargetsRelative;
      if(g.userData.trimHands){
        buffer=buffer.slice();
        g.userData.trimHands(buffer);
      }
      alt.setIndex(new BufferAttribute(buffer,1));
      return alt;
    })];
    cache.set(g,group);
    return group;
  }
  for(const actor of actors){
    const parts=[];
    actor.traverse(o=>{
      if(!o.isMesh)return;
      const tiny=/eyes|iris|sclera|buckle|snap|stitch|seam|flap|woven gold|facial hair/i.test(o.material.name);
      parts.push({o,levels:sizes(o.geometry),tiny});
    });
    records.push({actor,parts,level:0});
  }
  const view=new Frustum(),matrix=new Matrix4(),bounds=new Sphere(new Vector3(),2.3);
  return (camera,compact,photo,conversation=false)=>{
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const rec of records){
      const {actor,parts}=rec;
      if(!actor.parent||!actor.visible)continue;
      // Use a conservative whole-body bound. Per-mesh bind-pose bounds can
      // drop arms or legs during a roll or vehicle entry.
      actor.getWorldPosition(bounds.center);
      bounds.center.y+=.85;
      const distance=bounds.center.distanceToSquared(camera.position);
      const citizen=actor.userData.citizen!=null;
      const level=photo?0:citizen&&!compact?
        (distance>155**2||!view.intersectsSphere(bounds)?3:distance>32**2?2:distance>9**2?1:0):
        !compact?0:
        distance>74**2||!view.intersectsSphere(bounds)?3:
        distance>16**2?2:distance>(conversation?3.5:2.1)**2?1:0;
      actor.userData.outOfView=level===3;
      if(rec.level===level)continue;
      rec.level=level;
      for(const {o,levels,tiny} of parts){
        // Keep gameplay visibility intact for interaction and collisions.
        if(level===3||level===2&&tiny)o.layers.disable(0);
        else {o.layers.enable(0);o.geometry=levels[level];}
      }
    }
    return view;
  };
}

// Several harbour batches span the entire island. Partition their triangles
// once, before collision indexing. Share the original vertex attributes and
// keep each triangle in exactly one tile, including faces crossing a boundary.
export function tileHarbour(root){
  const sources=[],tileCenter=new Vector3(),a=new Vector3(),b=new Vector3(),c=new Vector3();
  root.updateMatrixWorld(true);
  root.traverse(o=>{
    if(o.isMesh&&o.geometry.index&&!o.children.length&&/^Island (canopy|glazing|roof|· tropical)/.test(o.material.name))sources.push(o);
  });
  for(const mesh of sources){
    const g=mesh.geometry,pos=g.attributes.position,index=g.index.array,tiles=new Map();
    for(let i=0;i<index.length;i+=3){
      a.fromBufferAttribute(pos,index[i]);
      b.fromBufferAttribute(pos,index[i+1]);
      c.fromBufferAttribute(pos,index[i+2]);
      const centre=tileCenter.copy(a).add(b).add(c).multiplyScalar(1/3).applyMatrix4(mesh.matrixWorld);
      const key=Math.floor(centre.x/112)*65536+Math.floor(centre.z/112);
      if(!tiles.has(key))tiles.set(key,{indices:[],box:new Box3()});
      const tile=tiles.get(key);
      tile.indices.push(index[i],index[i+1],index[i+2]);
      tile.box.expandByPoint(a).expandByPoint(b).expandByPoint(c);
    }
    if(tiles.size<2)continue;
    for(const {indices,box} of tiles.values()){
      const tile=mesh.clone(false),geo=new BufferGeometry();
      geo.attributes=g.attributes;
      geo.setIndex(indices);
      geo.boundingBox=box;
      geo.boundingSphere=box.getBoundingSphere(new Sphere());
      tile.geometry=geo;
      mesh.parent.add(tile);
    }
    mesh.removeFromParent();
  }
}

// Only fixed scenery batches use this path. Keep a canonical copy so exiting
// compact mode restores every instance for shadows, reflections and photos.
const batches=new WeakMap();
function staticBatch(mesh){
  const matrices=mesh.instanceMatrix.array.slice(),colors=mesh.instanceColor?.array.slice();
  const ids=new Int32Array(mesh.count),boxes=[],world=new Matrix4();
  mesh.updateWorldMatrix(true,false);
  if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
  if(!mesh.boundingSphere)mesh.computeBoundingSphere();
  for(let i=0;i<mesh.count;i++){
    ids[i]=i;
    world.fromArray(matrices,i*16).premultiply(mesh.matrixWorld);
    boxes.push(mesh.geometry.boundingBox.clone().applyMatrix4(world).expandByScalar(.035));
  }
  const data={ids,boxes,matrices,colors};
  batches.set(mesh,data);
  return data;
}
export function clipInstances(mesh,view){
  let batch=batches.get(mesh);
  if(!batch){
    if(!view)return;
    batch=staticBatch(mesh);
  }
  const {boxes,ids,matrices,colors}=batch;
  let count=0,changed=false;
  for(let i=0;i<boxes.length;i++){
    if(view&&!view.intersectsBox(boxes[i]))continue;
    if(ids[count]!==i){
      ids[count]=i;
      changed=true;
      const target=mesh.instanceMatrix.array;
      for(let j=0;j<16;j++)target[count*16+j]=matrices[i*16+j];
      if(colors)for(let j=0;j<3;j++)mesh.instanceColor.array[count*3+j]=colors[i*3+j];
    }
    count++;
  }
  mesh.count=count;
  if(changed){
    mesh.instanceMatrix.needsUpdate=true;
    if(colors)mesh.instanceColor.needsUpdate=true;
  }
}

// City primitives are spatially coherent after Meshopt encoding. Cull short
// consecutive runs without changing face order, materials or draw count.
// Never edit the geometry used by fracture, picking or collision code.
export function buildingRuns(root){
  const items=[],swaps=[],point=new Vector3();
  root.updateMatrixWorld(true);
  root.traverse(mesh=>{
    if(!mesh.isMesh||!/^Game (opaque details|metalwork|Limestone)/.test(mesh.material.name))return;
    const source=mesh.geometry;
    if(!source.index||source.index.count<1800||source.groups.length)return;
    const index=source.index.array,position=source.attributes.position,runs=[];
    for(let i=0;i<index.length;i+=96){
      const slice=index.subarray(i,i+96),box=new Box3();
      for(const n of slice)box.expandByPoint(point.fromBufferAttribute(position,n));
      box.applyMatrix4(mesh.matrixWorld).expandByScalar(.08);
      runs.push({box,slice,visible:false});
    }
    items.push({mesh,source,runs});
  });
  return {
    clip(view){
      if(!view)return;
      for(const item of items){
        const {mesh,source,runs}=item;
        if(mesh.geometry!==source||!mesh.visible||!mesh.layers.isEnabled(0))continue;
        let changed=false,count=0;
        for(const run of runs){
          const visible=view.intersectsBox(run.box);
          if(visible!==run.visible){run.visible=visible;changed=true;}
          if(visible)count+=run.slice.length;
        }
        if(count===source.index.count)continue;
        if(!item.alt){
          const alt=item.alt=new BufferGeometry();
          alt.attributes=source.attributes;
          alt.boundingSphere=source.boundingSphere;
          alt.boundingBox=source.boundingBox;
          alt.setIndex(new BufferAttribute(new source.index.array.constructor(source.index.count),1));
        }
        const alt=item.alt;
        if(changed&&count){
          let offset=0;
          for(const run of runs)if(run.visible){
            alt.index.array.set(run.slice,offset);offset+=run.slice.length;
          }
          alt.index.needsUpdate=true;
        }
        alt.setDrawRange(0,count);
        mesh.geometry=alt;swaps.push(item);
      }
    },
    restore(){
      for(const {mesh,source} of swaps)mesh.geometry=source;
      swaps.length=0;
    }
  };
}

// The full and compact GLBs share vertex order. Attach the bake before
// creating the reduced index views so every actor and all its LODs share it.
let contactData;
export function decodeContact(buffer){
  const view=new DataView(buffer),table=new Map();
  for(let i=0;i<buffer.byteLength;){
    if(i+8>buffer.byteLength)throw Error('Truncated contact header');
    const n=view.getUint32(i,true),m=view.getUint32(i+4,true),key=n+':'+m;
    i+=8;
    if(!n||!m||m%3||i+n>buffer.byteLength||table.has(key))throw Error('Invalid contact data');
    table.set(key,new Uint8Array(buffer,i,n));i+=n;
  }
  return table;
}
export async function contactLight(root){
  contactData??=fetch(assetURL('/models/performance/contact.bin')).then(async res=>{
    if(!res.ok)throw Error('Contact data missing');
    return decodeContact(await res.arrayBuffer());
  }).catch(error=>console.warn('Using base model lighting',error));
  const fields=await contactData;
  if(!fields)return;
  const shared=new Set();
  root.traverse(mesh=>{
    const g=mesh.geometry;
    if(!g?.index||g.attributes.color)return;
    const field=fields.get(g.attributes.position.count+':'+g.index.count);
    if(!field)return;
    const rgb=new Uint8Array(field.length*3);
    for(let i=0;i<field.length;i++){
      const amount=Math.min(184,field[i]*.83);
      rgb[3*i]=255-amount;
      rgb[3*i+1]=255-amount*.96;
      rgb[3*i+2]=255-amount*.88;
    }
    g.setAttribute('color',new BufferAttribute(rgb,3,true));
    mesh.material.vertexColors=true;shared.add(mesh.material);
  });
  // Wheels and shell can share one material with unbaked glass or a distant proxy.
  root.traverse(mesh=>{
    const g=mesh.geometry;
    if(!g||g.attributes.color||!shared.has(mesh.material))return;
    g.setAttribute('color',new BufferAttribute(new Uint8Array(g.attributes.position.count*3).fill(255),3,true));
  });
}
