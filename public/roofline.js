import * as T from '/three.module.js';
import {mergeGeometries} from '/utils/BufferGeometryUtils.js';

// Dimensions come from the model. The artists' wall and roof quads have
// separate vertices for each face. Do not rebuild the collision geometry.
const a=new T.Vector3(),b=new T.Vector3(),p=new T.Vector3();
function quads(mesh,visit){
  const g=mesh.geometry,pos=g.attributes.position,indices=g.index.array;
  const corners=new Set();
  for(let j=0;j<indices.length-5;j+=6){
    corners.clear();
    for(let i=j;i<j+6;i++)corners.add(indices[i]);
    if(corners.size!==4)continue;
    let min=Infinity,max=-Infinity;
    for(const id of corners){
      p.fromBufferAttribute(pos,id).applyMatrix4(mesh.matrixWorld);
      if(p.y<min){a.copy(p);min=p.y;}
      max=Math.max(p.y,max);
    }
    let width=0;
    for(const id of corners){
      p.fromBufferAttribute(pos,id).applyMatrix4(mesh.matrixWorld);
      const d=(p.x-a.x)**2+(p.z-a.z)**2;
      if(d>width){width=d;b.copy(p);}
    }
    if(width<6.25)continue;
    visit(corners,a,b,Math.sqrt(width),max-min,pos);
  }
}
function fitWalls(mesh){
  const g=mesh.geometry;
  const side=new Float32Array(g.attributes.position.count*3);
  quads(mesh,(corners,a,b,w,h,pos)=>{
    if(h<2.8)return;
    for(const id of corners){
      p.fromBufferAttribute(pos,id).applyMatrix4(mesh.matrixWorld);
      side[id*3]=Math.hypot(p.x-a.x,p.z-a.z);
      side[id*3+1]=w;
      side[id*3+2]=h;
    }
  });
  g.setAttribute('elevation',new T.BufferAttribute(side,3));
}
// Raised black poly tanks, feed pipe, service platform and broadcast aerial.
// One instanced draw for each type in view.
function equipment(tank){
  const parts=[];
  function add(shape,color,x,y,z,w,h,d){
    const g=shape.toNonIndexed();
    g.deleteAttribute('uv');g.scale(w,h,d);g.translate(x,y,z);
    const c=new T.Color(color),values=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<values.length;i+=3)c.toArray(values,i);
    g.setAttribute('color',new T.BufferAttribute(values,3));
    parts.push(g);
  }
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,12);
  const bar=(...args)=>add(cube,...args);
  const steel=0x433d35;
  if(tank){
    for(const x of [-.64,.64])for(const z of [-.64,.64])bar(steel,x,.58,z,.092,1.28,.092);
    bar(steel,0,1.19,0,1.76,.15,1.76);
    for(const y of [.26,.92])for(const z of [-.64,.64])bar(steel,0,y,z,1.33,.06,.05);
    add(tube,0x262728,0,2.01,0,1.51,1.57,1.51);
    for(const y of [1.34,1.51,2.48,2.7])add(tube,0x363636,0,y,0,1.55,.063,1.55);
    add(tube,0x212323,0,2.835,0,1.01,.13,1.01);
    add(tube,0x918576,.92,1.34,0,.057,2.74,.057);
    bar(0x928377,.77,2.68,0,.36,.06,.06);
  }else{
    bar(0xb2a78c,0,.41,0,2.1,.97,1.62);
    bar(0xe5d6bc,0,.94,0,2.18,.11,1.69);
    for(let i=-3;i<=3;i++)bar(steel,i*.19,.45,.812,.11,.59,.028);
    bar(steel,.36,2.35,.43,.052,4.9,.052);
    bar(0x7d807d,.36,4.4,.43,1.48,.04,.056);
    for(let i=-2;i<=2;i++)bar(0x7d807d,.36+i*.33,4.4,.43,.038,.04,.86+i*.14);
  }
  return mergeGeometries(parts);
}
export function rooftops(city){
  const mounts=[[],[]],seen=new Set();
  city.traverse(mesh=>{
    if(!mesh.isMesh)return;
    if(/^Game Weathered masonry/.test(mesh.material.name))fitWalls(mesh);
    if(!/^Game Concrete roofs/.test(mesh.material.name))return;
    quads(mesh,(_,a,b,span,h)=>{
      if(h>.06||a.y<3||span<5.7)return;
      const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5;
      const cell=Math.round(x/8)+','+Math.round(z/8);
      const hash=Math.abs(Math.sin(x*32.3+z*12.4)*43.7)%1;
      if(seen.has(cell)||hash>.63)return;
      seen.add(cell);
      const matrix=new T.Matrix4().makeRotationY(Math.atan2(b.x-a.x,b.z-a.z)-.785);
      matrix.setPosition(x,a.y-.05,z);
      mounts[Number(hash<.39)].push({x,z,matrix,bound:new T.Sphere(new T.Vector3(x,a.y+2,z),3.2)});
    });
  });
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,metalness:.19});
  const parts=mounts.map((list,i)=>{
    const batch=new T.InstancedMesh(equipment(i),mat,list.length);
    batch.name=i?'Rooftop tanks':'Rooftop aerials';
    batch.count=0;
    batch.receiveShadow=batch.castShadow=true;
    batch.frustumCulled=false;
    city.add(batch);return batch;
  });
  let oldX=Infinity,oldZ=Infinity,wasCompact;
  const nearby=[[],[]],resident=[[],[]];
  return ({x,z},compact,view)=>{
    const change=wasCompact!==compact||(oldX-x)**2+(oldZ-z)**2>=64;
    if(!change&&!view&&!wasCompact)return;
    if(change){
      oldX=x;oldZ=z;wasCompact=compact;
      const range=compact?75:147;
      mounts.forEach((list,i)=>nearby[i]=list.filter(it=>(it.x-x)**2+(it.z-z)**2<range*range));
    }
    parts.forEach((batch,i)=>{
      let used=0,dirty=false;
      for(const item of nearby[i]){
        if(view&&!view.intersectsSphere(item.bound))continue;
        if(resident[i][used]!==item){
          batch.setMatrixAt(used,item.matrix);resident[i][used]=item;dirty=true;
        }
        used++;
      }
      batch.visible=used>0;batch.count=used;
      if(dirty)batch.instanceMatrix.needsUpdate=true;
    });
  };
}

// Single-storey service buildings have no authored frontage tiles. Fit
// louvres, paint bands, roller doors and rain streaks to their real widths.
export const plasterDetail= /* glsl */`
  if(elevation.y>2.5){
    float endDist=min(elevation.x,elevation.y-elevation.x);
    float roofLine=elevation.z-facadeP.y;
    float aa=clamp(fwidth(facadeP.y),.003,.16);
    float lip=1.-smoothstep(.18,.19+aa,roofLine);
    float streaks=patina(vec2(elevation.x*9.,facadeP.y*.26));
    float dirty=1.-smoothstep(.1,.9+.45*streaks,roofLine);
    outgoingLight*=.86+.14*smoothstep(.0,.24,endDist);
    outgoingLight*=1.-dirty*(.08+.32*streaks);
    outgoingLight*=1.-.36*lip+.35*(1.-smoothstep(.0,.035+aa,abs(roofLine-.18)));
    if(elevation.z<4.08&&elevation.z>3.25){
      float bays=max(1.,floor(elevation.y/3.1));
      float width=elevation.y/bays;
      vec2 door=vec2(fract(elevation.x/width),facadeP.y);
      float span=abs(door.x-.5)*width;
      float seed=grainAt(floor((facadeP.xz-facing.xz*.15)+facing.xz*5.));
      vec3 enamel=mix(vec3(.11,.31,.34),vec3(.31,.22,.14),step(4.5,elevation.y));
      float stripe=1.-smoothstep(.0,.06+aa,abs(door.y-.98));
      outgoingLight*=mix(vec3(1.),enamel,1.-smoothstep(.82,.87+aa,door.y)+stripe*.72);
      float frame=max(span-min(1.26,width*.36),abs(door.y-1.36)-1.24);
      vec3 shutter=outgoingLight*enamel*(.98+.42*streaks);
      float rib=sin(door.y*85.)*(1.-smoothstep(.012,.055,aa));
      shutter*=.83+.28*rib;
      shutter+=vec3(.023,.026,.027)*sunlight*(1.+rib*.6);
      shutter*=.55+.45*smoothstep(.0,.26,2.62-door.y);
      shutter*=1.-.82*(1.-smoothstep(.0,.033+aa,abs(door.y-.65)))*(1.-smoothstep(.0,.27,span));
      float reveal=1.-smoothstep(.05,.085+aa,frame);
      outgoingLight=mix(outgoingLight,mix(shutter,outgoingLight*.08,smoothstep(-.02,.018+aa,frame)),reveal);
      float vent=max(span-min(1.08,width*.32),abs(door.y-2.99)-.15);
      float slots=smoothstep(.07,.16,abs(fract(door.x*14.)-.5))*(1.-smoothstep(.0,.19,aa));
      outgoingLight*=1.-(1.-smoothstep(-.01,.035+aa,vent))*(.27+.62*slots);
      outgoingLight*=1.-.5*(1.-smoothstep(.0,.05+aa,abs(door.y-2.77)));
      outgoingLight+=vec3(.035,.024,.018)*seed*salt;
    }
  }
`;

// A posted manifest and pin board live on the back wall of the dispatch
// booth. Size and normal are tied to the same footprint as the counter.
export function officeTrim(scene,office,layout,yaw){
  const [near,far,left,right]=layout.room;
  const c=document.createElement('canvas');c.width=1024;c.height=448;
  const g=c.getContext('2d');
  function fill(color,...rect){g.fillStyle=color;g.fillRect(...rect);}
  fill('#382b23',0,0,1024,448);fill('#b48559',10,10,1004,428);
  fill('#113f39',15,15,994,85);
  g.fillStyle='#f9eccd';g.font='bold 41px sans-serif';
  g.fillText('OLD MARINA    /    DISPATCH',42,72);
  g.font='bold 22px sans-serif';g.fillText('LAGOS ISLAND',808,66);
  let seed=51;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<5;i++){
    g.save();g.translate(41+194*i,128+rand()*19);g.rotate((rand()-.5)*.115);
    fill('#31211b77',5,6,158,239);fill(i===3?'#f4c871':'#efe9ce',0,0,158,239);
    fill('#136753',10,14,139,5);
    g.font='bold 13px sans-serif';g.fillStyle='#1a392d';
    g.fillText(['DEPARTURES','CREW ROSTER','CARGO','SAFETY FIRST','ARRIVALS'][i],12,40);
    for(let j=0;j<12;j++){
      fill('#46505b',12,57+11*j,49+rand()*38,2);
      fill('#6d7067',105,57+11*j,33,2);
    }
    fill('#b13325',13,205,45,12);fill('#a52e26',74,-2,10,11);
    g.restore();
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const board=new T.Mesh(new T.BoxGeometry(1.91,.84,.036),new T.MeshStandardMaterial({map,roughness:.82}));
  board.position.copy(office.point(far-.065,(left+right)/2));board.position.y+=1.41;
  board.rotation.y=yaw;board.receiveShadow=true;
  const ceiling=new T.Mesh(new T.PlaneGeometry(right-left+.08,far-near+.08),new T.MeshStandardMaterial({color:0xe0dbc7,roughness:.86}));
  ceiling.position.copy(office.point((near+far)/2,(left+right)/2));ceiling.position.y+=1.89;
  ceiling.rotation.set(Math.PI/2,yaw,0,'YXZ');
  scene.add(board,ceiling);
}
