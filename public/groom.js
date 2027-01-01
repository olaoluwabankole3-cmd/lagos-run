import {BufferGeometry,BufferAttribute,Group,LOD,Mesh,MeshStandardMaterial,Vector3,DoubleSide} from '/three.module.js';
import {assetURL} from '/render-budget.js';
let source;
const fibre=new MeshStandardMaterial({vertexColors:true,side:DoubleSide,roughness:.8,metalness:0});
fibre.name='Filaments';
fibre.onBeforeCompile=function(shader){
  shader.uniforms.groomJaw=this.userData.jaw;
  shader.vertexShader='uniform vec4 groomJaw; attribute float jawWeight;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    transformed+=vec3(0.,-.014,.005)*groomJaw.x*jawWeight;
  `);
};
async function roots(){
  const response=await fetch(assetURL('/models/performance/groom.bin'));
  if(!response.ok)throw Error('Groom is unavailable');
  const view=new DataView(await response.arrayBuffer()),parts=[];
  let i=0;
  for(let id=0;id<11;id++){
    const n=view.getUint16(i,true);i+=2;
    if(n>14000||i+11*n>view.byteLength)throw Error('Invalid groom data');
    parts.push(new DataView(view.buffer,i,n*11));i+=n*11;
  }
  return parts;
}
// Reconstruct short tapered ribbons from the fitted roots once per template.
// Instances share the same buffers. The entire draw disappears beyond a close-up.
export async function groom(actor,id,compact){
  const head=actor.getObjectByName('head');
  if(!head||id===2||id>10)return;
  source??=roots().catch(error=>{console.warn('Using original hair',error);return []});
  const data=(await source)[id];
  if(!data?.byteLength)return;
  const n=Math.floor(data.byteLength/11*(compact?.35:1));
  let seed=142345+id;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const vertices=new Float32Array(n*15),normals=new Float32Array(n*15),colors=new Uint8Array(n*15);
  const indices=new Uint32Array(n*9),jaw=new Uint8Array(n*5);
  const p=new Vector3(),axis=new Vector3(),along=new Vector3(),wide=new Vector3(),curl=new Vector3();
  for(let i=0;i<n;i++){
    const off=i*11;
    p.set(data.getInt16(off,true),data.getInt16(off+2,true),data.getInt16(off+4,true)).multiplyScalar(.00001);
    axis.set(data.getInt8(off+6),data.getInt8(off+7),data.getInt8(off+8)).normalize();
    const type=data.getUint8(off+9),luma=data.getUint8(off+10);
    const chin=type===3||type===7,parted=type===5,coil=type===2;
    const grey=type===6||id===10;
    const pale=grey&&rand()<(id===10?(chin?.27:.12):.77);
    const side=p.x>0?1:-1;
    if(parted)along.set(side*.39,-.86,1.);
    else if(type===4)along.set(-p.x*3,1,.72);
    else if(chin)along.set(side*(type===7?.65:.21),-1,.11);
    else along.set(.19,-.22,.94);
    const scatter=parted?.23:chin?.7:1.3;
    along.x+=scatter*(rand()-.5);along.z+=scatter*(rand()-.5);
    along.addScaledVector(axis,-axis.dot(along)).normalize();
    wide.crossVectors(axis,along).normalize();
    const h=(parted?.011:coil?.0068:chin?.0026:id===10?.00165:.0032)*(.54+rand());
    const w=(.00015+.00021*rand())*(parted?.68:id===10?.74:1);
    const bend=rand()-.5;
    curl.copy(wide).multiplyScalar(.6+rand()*.45).addScaledVector(axis,bend*1.4);
    if(chin||type===6&&id===3){
      jaw.fill(Math.max(0,Math.min(255,(-p.y-.012)*5200)),i*5,i*5+5);
    }
    const tone=(pale?22+Math.min(luma,165)*.54:grey?4.5:2.2+Math.min(9,luma*.094))*(.47+rand()*.96);
    function add(j,up,forward,span,brightness){
      const a=(i*5+j)*3;
      for(let k=0;k<3;k++){
        const normal=axis.getComponent(k);
        vertices[a+k]=p.getComponent(k)+normal*up+along.getComponent(k)*forward+curl.getComponent(k)*span;
        normals[a+k]=normal;
        colors[a+k]=Math.min(255,Math.round(tone*brightness*(k===0?1.04:k===1?.92:.84)));
      }
    }
    const arch=parted?.16:coil?.53:.38;
    add(0,-.00025,0,-w,.37);add(1,-.00025,0,w,.37);
    add(2,h*arch,h*.49,-w*.72+bend*h*.17,1);add(3,h*arch,h*.49,w*.72+bend*h*.17,1);
    add(4,h*arch*(.31+rand()),h,bend*h*(coil?.96:.41),1.23);
    const k=i*5;
    indices.set([k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4],i*9);
  }
  const geo=new BufferGeometry();
  geo.setIndex(new BufferAttribute(indices,1));
  geo.setAttribute('position',new BufferAttribute(vertices,3));
  geo.setAttribute('normal',new BufferAttribute(normals,3));
  geo.setAttribute('color',new BufferAttribute(colors,3,true));
  geo.setAttribute('jawWeight',new BufferAttribute(jaw,1,true));
  const mat=fibre.clone();
  mat.onBeforeCompile=fibre.onBeforeCompile;
  const near=new Mesh(geo,mat);
  near.name='Groom';
  const levels=new LOD();
  levels.addLevel(near,0);levels.addLevel(new Group(),compact?1.04:2.55,.06);
  head.add(levels);
}
