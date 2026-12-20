// Offline game assets. Original rig, full-resolution exports and collision data stay available.
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTMeshoptCompression} from '@gltf-transform/extensions';
import {MeshoptDecoder,MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import assert from 'node:assert/strict';
import sharp from 'sharp';
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready,MeshoptSimplifier.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const dir='public/models/',out=dir+'performance/';
await mkdir(out,{recursive:true});
const files={};
async function save(name,data,original){
  await writeFile(out+name,data);
  files[name]={before:(await stat(dir+original)).size,after:data.length};
}
function pack(groups){
  const buffers=[];
  for(const [count,vertices,levels] of groups){
    assert.ok(vertices<65536);
    buffers.push(Buffer.from(new Uint32Array([count,vertices,levels.length]).buffer));
    for(const level of levels){
      assert.ok(level.every(i=>i<vertices));
      const bytes=new Uint8Array(Uint16Array.from(level).buffer);
      const encoded=MeshoptEncoder.encodeIndexSequence(bytes,level.length,2);
      const verify=new Uint8Array(bytes.length);
      MeshoptDecoder.decodeIndexSequence(verify,level.length,2,encoded);
      assert.deepEqual(verify,bytes);
      buffers.push(Buffer.from(new Uint32Array([level.length,encoded.length]).buffer),encoded);
    }
  }
  return Buffer.concat(buffers);
}
const raw=await readFile(dir+'actor-lod.bin');
const indices=new Uint32Array(raw.buffer,raw.byteOffset,raw.length/4),sets=[];
for(let i=0;i<indices.length;){
  const [n,v,m,f]=indices.subarray(i,i+4);
  i+=4;sets.push([n,v,[indices.subarray(i,i+m),indices.subarray(i+m,i+m+f)]]);i+=m+f;
}
await save('actors.bin',pack(sets),'actor-lod.bin');

const triangles=doc=>doc.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((n,p)=>n+p.getIndices().getCount()/3,0);
async function output(doc,name,source){
  doc.createExtension(EXTMeshoptCompression).setRequired(true);
  const bytes=await io.writeBinary(doc);
  const decoded=await io.readBinary(bytes);
  assert.equal(triangles(decoded),triangles(doc));
  await save(name,bytes,source);
}
async function resize(texture,size,quality=87){
  const resized=await sharp(texture.getImage()).resize({width:size,withoutEnlargement:true}).jpeg({quality,chromaSubsampling:'4:4:4'}).toBuffer();
  if(resized.length<texture.getImage().length)texture.setImage(resized);
}
for(const id of ['camry','danfo','range','g63','boat']){
  const file='drive-'+id+'.glb',doc=await io.read(dir+file),lod=[];
  for(const mesh of doc.getRoot().listMeshes()){
    if(mesh.getName()==='far')continue;
    for(const p of mesh.listPrimitives()){
      const ix=Uint32Array.from(p.getIndices().getArray()),pos=p.getAttribute('POSITION'),uv=p.getAttribute('TEXCOORD_0');
      if(ix.length<4500||!uv)continue;
      const [result]=MeshoptSimplifier.simplifyWithAttributes(ix,pos.getArray(),3,uv.getArray(),2,[.06,.06],null,3*Math.ceil(ix.length*.38/3),.008,['LockBorder','RegularizeLight']);
      if(result.length<ix.length*.92)lod.push([ix.length,pos.getCount(),[result]]);
    }
  }
  assert.equal(new Set(lod.map(([i,v])=>i+':'+v)).size,lod.length);
  await writeFile(out+id+'.bin',pack(lod));
  console.log(id,triangles(doc),'medium saved',lod.reduce((sum,[n,v,[a]])=>sum+(n-a.length)/3,0));
  await output(doc,id+'.glb',file);
  for(const texture of doc.getRoot().listTextures())await resize(texture,1152);
  await output(doc,'mobile-'+id+'.glb',file);
}

// Split dense building ornament batches into local cells. All source faces
// survive. A draw now needs to be submitted only for cells in the frustum.
const core=await io.read(dir+'world/core.glb'),before=triangles(core);
for(const node of core.getRoot().listNodes()){
  const mesh=node.getMesh();
  if(node.getExtras().DetailLayer!=='district'||!mesh)continue;
  for(const p of mesh.listPrimitives()){
    const ix=p.getIndices().getArray();
    if(ix.length<30000||p.getMaterial().getName()!=='Game opaque details')continue;
    const pos=p.getAttribute('POSITION'),v=pos.getArray(),cells=new Map();
    const [sx,,sz]=node.getScale();
    assert.ok(pos.getNormalized()&&v instanceof Int16Array);
    for(let i=0;i<ix.length;i+=3){
      const a=ix[i],b=ix[i+1],c=ix[i+2];
      const cell=(axis,scale)=>Math.floor((v[3*a+axis]+v[3*b+axis]+v[3*c+axis])*scale/(32767*3*42));
      const key=cell(0,sx)+','+cell(2,sz);
      if(!cells.has(key))cells.set(key,[]);
      cells.get(key).push(a,b,c);
    }
    if(cells.size<2)continue;
    const tiny=[];
    function emit(faces){
      const part=core.createPrimitive().setMaterial(p.getMaterial()),map=new Map();
      const ids=faces.map(old=>{if(!map.has(old))map.set(old,map.size);return map.get(old);});
      part.setIndices(p.getIndices().clone().setArray(map.size<65535?Uint16Array.from(ids):Uint32Array.from(ids)));
      for(const name of p.listSemantics()){
        const src=p.getAttribute(name),a=src.getArray(),width=src.getElementSize();
        const packed=new a.constructor(map.size*width);
        for(const [old,j] of map)packed.set(a.subarray(old*width,(old+1)*width),j*width);
        part.setAttribute(name,src.clone().setArray(packed));
      }
      mesh.addPrimitive(part);
    }
    for(const faces of cells.values())if(faces.length<3000)tiny.push(...faces);else emit(faces);
    if(tiny.length)emit(tiny);
    const old=[p.getIndices(),...p.listAttributes()];
    p.dispose();
    for(const a of old)if(a.listParents().every(o=>o===core.getRoot()))a.dispose();
  }
}
assert.equal(before,triangles(core));
for(const t of core.getRoot().listTextures()){
  if(t.getName()==='road-normal')await resize(t,768,90);
  if(t.getName()==='road-color')await resize(t,768,88);
}
await output(core,'mobile-core.glb','world/core.glb');

// Only the embedded images change. Preserve the animation and geometry bytes
// verbatim, including the normalized weights and facial blend shapes.
async function rig(id,limits){
  const file=id+'.glb',raw=await readFile(dir+file),n=raw.readUInt32LE(12);
  const g=JSON.parse(raw.subarray(20,20+n)),bin=raw.subarray(28+n),chunks=[];
  const imageViews=g.images.map(o=>g.bufferViews[o.bufferView]);
  const end=Math.max(...imageViews.map(v=>v.byteOffset+v.byteLength));
  const startTail=Math.ceil(end/8)*8;
  let size=0;
  for(const [i,view] of imageViews.entries()){
    const input=bin.subarray(view.byteOffset,view.byteOffset+view.byteLength);
    const img=sharp(input);
    const meta=await img.metadata();
    let data=input;
    if(meta.width>limits[i]){
      img.resize({width:limits[i]});
      const smaller=await (meta.format==='webp'?img.webp({quality:90}):img.jpeg({quality:89,chromaSubsampling:'4:4:4'})).toBuffer();
      if(smaller.length<input.length)data=smaller;
    }
    view.byteOffset=size;view.byteLength=data.length;
    const pad=Buffer.alloc((8-data.length%8)%8);
    chunks.push(data,pad);size+=data.length+pad.length;
  }
  for(const v of g.bufferViews){
    if(imageViews.includes(v))continue;
    const ref=v.extensions?.EXT_meshopt_compression??v;
    assert.ok(ref.buffer===0&&ref.byteOffset>=startTail);
    ref.byteOffset+=size-startTail;
  }
  const body=Buffer.concat([...chunks,bin.subarray(startTail)]);
  g.buffers[0].byteLength=body.length;
  const json=JSON.stringify(g),padding=(4-Buffer.byteLength(json)%4)%4;
  const j=Buffer.from(json+' '.repeat(padding));
  const header=Buffer.from(raw.subarray(0,20)),bh=Buffer.from(raw.subarray(20+n,28+n));
  header.writeUInt32LE(28+j.length+body.length,8);header.writeUInt32LE(j.length,12);bh.writeUInt32LE(body.length,0);
  const result=Buffer.concat([header,j,bh,body]);
  const check=await io.readBinary(result);
  assert.equal(triangles(check),triangles(await io.read(dir+file)));
  await save('mobile-'+file,result,file);
}
await rig('tare',[2048,1024,1024]);
await rig('resident',[768,768,768,768,768,768,768,768]);
console.log(files);
