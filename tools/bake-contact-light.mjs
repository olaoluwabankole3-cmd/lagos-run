// Local occlusion in rest space. Z-buffer each part on a Fibonacci sphere,
// measure the fraction of the normal's hemisphere obscured by nearby surfaces,
// then filter over the actual triangle edges. This runs at authoring time only.
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder} from 'meshoptimizer';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
function bake(part,auto){
  const position=part.getAttribute('POSITION'),normal=part.getAttribute('NORMAL'),idx=part.getIndices().getArray();
  const count=position.getCount(),size=auto?512:896,views=auto?36:64;
  const row=()=>new Float32Array(count);
  const x=row(),y=row(),z=row(),nx=row(),ny=row(),nz=row();
  const sx=row(),sy=row(),sz=row(),weight=row(),occlusion=row();
  const depth=new Float32Array(size*size);
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<count;i++){
    const p=position.getElement(i,[]);
    [nx[i],ny[i],nz[i]]=normal.getElement(i,[]);
    [x[i],y[i],z[i]]=p;
    for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p[j]);hi[j]=Math.max(hi[j],p[j]);}
  }
  const diameter=Math.hypot(...hi.map((v,j)=>v-lo[j]));
  const scale=(size-6)/diameter;
  for(let i=0;i<count;i++){
    x[i]=(x[i]-(hi[0]+lo[0])/2)*scale;
    y[i]=(y[i]-(hi[1]+lo[1])/2)*scale;
    z[i]=(z[i]-(hi[2]+lo[2])/2)*scale;
  }
  for(let j=0;j<views;j++){
    const t=j*2.39996323,a=Math.cos(t),b=Math.sin(t),c=2*(j+.5)/views-1,s=Math.sqrt(1-c*c);
    depth.fill(-size);
    for(let i=0;i<count;i++){
      sx[i]=size*.5+b*x[i]-a*z[i];
      sy[i]=size*.5-a*c*x[i]+s*y[i]-b*c*z[i];
      sz[i]=a*s*x[i]+c*y[i]+b*s*z[i];
    }
    for(let k=0;k<idx.length;k+=3){
      const l=idx[k],m=idx[k+1],r=idx[k+2];
      const x0=sx[l],y0=sy[l],ux=sx[m]-x0,uy=sy[m]-y0,vx=sx[r]-x0,vy=sy[r]-y0;
      const det=ux*vy-uy*vx;
      if(Math.abs(det)<1e-6)continue;
      const left=Math.ceil(Math.min(x0,sx[m],sx[r])),right=Math.floor(Math.max(x0,sx[m],sx[r]));
      const top=Math.ceil(Math.min(y0,sy[m],sy[r])),bottom=Math.floor(Math.max(y0,sy[m],sy[r]));
      for(let v=top;v<=bottom;v++)for(let u=left;u<=right;u++){
        const p=((u-x0)*vy-(v-y0)*vx)/det,q=((v-y0)*ux-(u-x0)*uy)/det;
        if(p<0||q<0||p+q>1)continue;
        const i=v*size+u;
        depth[i]=Math.max(depth[i],sz[l]*(1-p-q)+sz[m]*p+sz[r]*q);
      }
    }
    for(let i=0;i<count;i++){
      const w=a*s*nx[i]+c*ny[i]+b*s*nz[i];
      if(w<.025)continue;
      weight[i]+=w;
      const gap=depth[Math.round(sy[i])*size+Math.round(sx[i])]-sz[i];
      if(gap>1.15+.57/w)occlusion[i]+=w/(1+(gap/(size*.078))**2);
    }
  }
  const sums=row(),denom=row();
  for(let i=0;i<count;i++)occlusion[i]/=weight[i]||1;
  for(let k=0;k<idx.length;k+=3){
    const a=idx[k],b=idx[k+1],c=idx[k+2];
    const shade=occlusion[a]+occlusion[b]+occlusion[c];
    for(let i=k;i<k+3;i++){sums[idx[i]]+=shade;denom[idx[i]]+=3;}
  }
  return Buffer.from(occlusion.map((v,i)=>Math.round(255*Math.min(1,v*.42+.58*sums[i]/(denom[i]||1)))));
}
const pieces=[],seen=new Set();
for(const id of ['tare','tomi','resident',...Array.from({length:10},(_,i)=>'citizen-'+i),
                 ...['camry','danfo','range','g63','boat'].map(s=>'performance/'+s)]){
  const model=await io.read('public/models/'+id+'.glb');
  const auto=id.includes('/');
  for(const mesh of model.getRoot().listMeshes())for(const part of mesh.listPrimitives()){
    const mat=part.getMaterial().getName();
    if(!auto&&!/Tripo|Lagos citizen|skin|pigment|shirt|trousers/.test(mat))continue;
    if(auto&&/glass|window|far/.test(mesh.getName()))continue;
    if(!part.getAttribute('NORMAL')||part.getAttribute('COLOR_0'))continue;
    const n=part.getAttribute('POSITION').getCount(),m=part.getIndices().getCount();
    if(n<500)continue;
    const key=n+':'+m;
    assert(!seen.has(key),key);
    seen.add(key);
    const header=Buffer.alloc(8);header.writeUInt32LE(n);header.writeUInt32LE(m,4);
    const field=bake(part,auto);
    pieces.push(header,field);
    console.log(id,mat,n,Math.round(field.reduce((a,b)=>a+b,0)/n));
  }
}
await writeFile('public/models/performance/contact.bin',Buffer.concat(pieces));
