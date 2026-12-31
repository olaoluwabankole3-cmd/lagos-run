import {sway} from './breeze.mjs';
import {edgeContact} from '/impacts.mjs';
import * as T from '/three.module.js';
import {animateWater} from '/water.js';

const source = await fetch('/lagos-map.json');
if (!source.ok) throw new Error('Lagos Island map could not be loaded');
const {bounds,nodes,roads,buildings,spaces} = await source.json();
export {bounds,roads,nodes,spaces};
const [west,north,east,south] = bounds;
const graph = nodes.map(()=>[]);
const intersections = new Map();
const roadSegments = [];
const streetsByCell = new Map();
const lots = new Map();
const cellSize = 32;
const cellKey = (x,z) => `${Math.floor(x/cellSize)},${Math.floor(z/cellSize)}`;
const separation = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
function inside(x,z,margin=0) {
  return x>west+margin && x<east-margin && z>north+margin && z<south-margin;
}
for (const [kind,name,width,ids] of roads) {
  for (let i=1;i<ids.length;i++) {
    const a=ids[i-1],b=ids[i],p=nodes[a],q=nodes[b];
    const distance=separation(p,q);
    if (distance<.07 || !inside(...p) || !inside(...q)) continue;
    const factor=kind==='service'||kind==='pedestrian'?1.5:1;
    graph[a].push([b,distance*factor]);
    graph[b].push([a,distance*factor]);
    for (const id of [a,b]) intersections.set(id,Math.max(intersections.get(id)||0,width*.5));
    const segment={a,b,p,q,width,distance,kind,name};
    roadSegments.push(segment);
    const pad=width*.5+5;
    for(let x=Math.floor((Math.min(p[0],q[0])-pad)/cellSize);x<=Math.floor((Math.max(p[0],q[0])+pad)/cellSize);x++) {
      for(let z=Math.floor((Math.min(p[1],q[1])-pad)/cellSize);z<=Math.floor((Math.max(p[1],q[1])+pad)/cellSize);z++) {
        const key=`${x},${z}`;
        if(!streetsByCell.has(key)) streetsByCell.set(key,[]);
        streetsByCell.get(key).push(segment);
      }
    }
  }
}
export function nearestNode(x,z) {
  let nearest=-1,best=Infinity;
  for(let i=0;i<nodes.length;i++) {
    if(!graph[i].length) continue;
    const [nx,nz]=nodes[i],distance=(nx-x)**2+(nz-z)**2;
    if(distance<best) {nearest=i;best=distance;}
  }
  return nearest;
}
export function pathBetween(start,goal) {
  if(start===goal) return [start];
  const open=new Set([start]);
  const cost=new Map([[start,0]]);
  const prev=new Map();
  while(open.size) {
    let current=-1,score=Infinity;
    for(const candidate of open) {
      const estimate=cost.get(candidate)+separation(nodes[candidate],nodes[goal]);
      if(estimate<score) {score=estimate;current=candidate;}
    }
    if(current===goal) {
      const path=[goal];
      while(prev.has(path[0])) path.unshift(prev.get(path[0]));
      return path;
    }
    open.delete(current);
    for(const [next,weight] of graph[current]) {
      const distance=cost.get(current)+weight;
      if(distance>=(cost.get(next)??Infinity)) continue;
      prev.set(next,current);
      cost.set(next,distance);
      open.add(next);
    }
  }
  return [];
}
export const overviewLabels=[];
for(const [name,near] of [
  ['Balogun Street',[-285,-250]],['Broad Street',[-475,-188]],
  ['Old Marina Street',[-270,65]],['Marina Road',[340,330]],
]) {
  const segments=roadSegments.filter(segment=>segment.name===name);
  if(!segments.length) continue;
  const {p,q}=segments.reduce((best,next)=>separation(next.p,near)<separation(best.p,near)?next:best,segments[0]);
  overviewLabels.push([name,(p[0]+q[0])/2-30,(p[1]+q[1])/2-17]);
}
function center(points) {
  const sum=points.reduce(([x,z],[px,pz])=>[x+px,z+pz],[0,0]);
  return sum.map(value=>value/points.length);
}
const labeledSpaces=new Map();
for(const [,name,points] of spaces) {
  const area=Math.abs(T.ShapeUtils.area(points.map(([x,z])=>new T.Vector2(x,z))));
  if(name && area>450 && area>(labeledSpaces.get(name)?.area||0)) labeledSpaces.set(name,{points,area});
}
for(const [name,{points}] of labeledSpaces) overviewLabels.push([name,...center(points)]);
const startRoad=roadSegments.find(({p,q,name})=>name==='Broad Street' && p[0]<-70 && p[0]>-85 && q[0]<-125);
const sdx=(startRoad.q[0]-startRoad.p[0])/startRoad.distance;
const sdz=(startRoad.q[1]-startRoad.p[1])/startRoad.distance;
export const spawn = {
  x:startRoad.p[0]+sdx*14-sdz*1.45,
  z:startRoad.p[1]+sdz*14+sdx*1.45,
  yaw:Math.atan2(-sdx,-sdz),
  patrolX:startRoad.p[0]-sdx*24,
  patrolZ:startRoad.p[1]-sdz*24,
};
const safeId=nearestNode(-289,-228);
export const safeHouse=new T.Vector3(nodes[safeId][0],0,nodes[safeId][1]);
export const routeChoices=[
  [[-650,-286],[180,52]], [[-462,-174],[-280,-230]],
  [[-390,-56],[252,401]], [[-200,-430],[280,-180]],
  [[-651,-330],[-403,-57]], [[55,-7],[335,190]],
  [[-155,90],[-345,-398]], [[-510,-87],[172,300]],
];
export function trafficRoute(from,to) {
  const first=nearestNode(...from),last=nearestNode(...to);
  const path=pathBetween(first,last).map(id=>nodes[id]);
  const segments=[];
  let distance=0;
  for(const [a,b] of path.slice(1).map((point,i)=>[path[i],point])) {
    const length=separation(a,b);
    segments.push({a,b,from:distance,to:distance+length});
    distance+=length;
  }
  return {segments,distance};
}
export function trafficPose(route,travel) {
  if(!route.distance) return null;
  const t=travel%(2*route.distance);
  const reverse=t>route.distance;
  const offset=reverse?2*route.distance-t:t;
  const piece=route.segments.find(segment=>segment.to>=offset)||route.segments.at(-1);
  const {a,b,from,to}=piece;
  const mix=(offset-from)/(to-from),sign=reverse?-1:1;
  const dx=(b[0]-a[0])/(to-from)*sign,dz=(b[1]-a[1])/(to-from)*sign;
  return {x:T.MathUtils.lerp(a[0],b[0],mix)-dz*1.3,z:T.MathUtils.lerp(a[1],b[1],mix)+dx*1.3,yaw:Math.atan2(-dx,-dz)};
}
function contains(points,x,z) {
  let hit=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++) {
    const [ax,az]=points[j],[bx,bz]=points[i];
    if((az>z)!==(bz>z) && x<(bx-ax)*(z-az)/(bz-az)+ax) hit=!hit;
  }
  return hit;
}
function segmentDistance(x,z,ax,az,bx,bz) {
  const dx=bx-ax,dz=bz-az;
  const t=T.MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1);
  return (x-ax-dx*t)**2+(z-az-dz*t)**2;
}
const waterAreas=spaces.filter(([kind])=>kind==='water');
export function inWater(x,z) {
  return inside(x,z,2) && waterAreas.some(([,name,points,holes=[]])=>
    name && contains(points,x,z) && !holes.some(ring=>contains(ring,x,z)));
}
export function blocked(x,z,radius=.92,aboveWater=false) {
  if(!inside(x,z,2)) return true;
  return lots.get(cellKey(x,z))?.some(lot=>(!aboveWater||lot.height>0)&&touchesOutline(lot,x,z,radius))??false;
}
function touchesOutline(lot,x,z,radius) {
  if(lot.inactive?.()||lot.panel?.broken)return false;
  if(x<lot.w-radius || x>lot.e+radius || z<lot.n-radius || z>lot.s+radius) return false;
  if(contains(lot.points,x,z) && !lot.holes.some(ring=>contains(ring,x,z))) return true;
  for(let i=0;i<lot.points.length;i++) {
    if(segmentDistance(x,z,...lot.points[i],...lot.points[(i+1)%lot.points.length])<radius**2) return true;
  }
  return false;
}
export function cameraSolid(x,y,z,radius=.26) {
  if(y<radius) return true;
  return lots.get(cellKey(x,z))?.some(lot=>lot.height>0 && y-radius<lot.height &&
    touchesOutline(lot,x,z,radius))??false;
}

const rand = key => {
  const value=Math.sin(key*172.235+19.31)*43758.5453123;
  return value-Math.floor(value);
};
const tint = value => new T.Color(value);
const white = tint(0xffffff);
const mats = new Map();
const batches = new Map();
function batch(kind,x,z) {
  const id=`${kind}:${Math.floor(x/160)},${Math.floor(z/160)}`;
  if(!batches.has(id)) batches.set(id,{kind,position:[],uv:[],color:[]});
  return batches.get(id);
}
function triangle(out,a,b,c,color=white,uv=[a[0]/12,a[2]/12,b[0]/12,b[2]/12,c[0]/12,c[2]/12]) {
  out.position.push(...a,...b,...c);
  out.color.push(color.r,color.g,color.b,color.r,color.g,color.b,color.r,color.g,color.b);
  out.uv.push(...uv);
}
function quad(out,a,b,c,d,color=white,coords=[a[0]/12,a[2]/12,b[0]/12,b[2]/12,c[0]/12,c[2]/12,d[0]/12,d[2]/12]) {
  triangle(out,a,b,c,color,coords.slice(0,6));
  triangle(out,a,c,d,color,[...coords.slice(0,2),...coords.slice(4)]);
}
function strip(out,p,q,width,y,color) {
  const len=separation(p,q);
  if(len<.01) return;
  const dx=(q[1]-p[1])*width/(2*len),dz=(p[0]-q[0])*width/(2*len);
  quad(out,[p[0]+dx,y,p[1]+dz],[q[0]+dx,y,q[1]+dz],[q[0]-dx,y,q[1]-dz],[p[0]-dx,y,p[1]-dz],color);
}
function disc(out,x,z,radius,y,color) {
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
    triangle(out,[x,y,z],[x+Math.cos(b)*radius,y,z+Math.sin(b)*radius],[x+Math.cos(a)*radius,y,z+Math.sin(a)*radius],color);
  }
}
function texture(width,height,draw) {
  const canvas=Object.assign(document.createElement('canvas'),{width,height});
  draw(canvas.getContext('2d'));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;
  return map;
}
function grit(ctx,w,h,amount) {
  for(let i=0;i<5000;i++) {
    ctx.fillStyle=i%2?`rgba(255,238,206,${amount})`:`rgba(34,30,24,${amount})`;
    ctx.fillRect(rand(i)*w,rand(i+9001)*h,1+rand(i-13)*3,1+rand(i+7)*3);
  }
}
function imageTexture(url,srgb=true) {
  const map=new T.TextureLoader().load(url);
  if(srgb) map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=8;
  return map;
}
function plaster(shop=false) {
  return texture(144,176,ctx=>{
    const wash=ctx.createLinearGradient(0,0,0,176);
    wash.addColorStop(0,'#ded7c7');
    wash.addColorStop(.12,'#f0ebdc');
    wash.addColorStop(.81,'#e1d9c7');
    wash.addColorStop(1,'#a9a193');
    ctx.fillStyle=wash;ctx.fillRect(0,0,144,176);
    grit(ctx,144,176,.043);
    ctx.fillStyle='#b0a797';ctx.fillRect(0,153,144,9);
    ctx.fillStyle='#f7eddb';ctx.fillRect(0,159,144,4);
    const x=shop?18:35,w=shop?111:74,y=shop?45:40,h=shop?112:80;
    ctx.fillStyle='#918a7a';ctx.fillRect(x-4,y-3,w+10,h+8);
    ctx.fillStyle='#292d2c';ctx.fillRect(x,y,w,h);
    const glaze=ctx.createLinearGradient(0,y,0,y+h);
    glaze.addColorStop(0,'#789498');
    glaze.addColorStop(.64,'#435655');
    glaze.addColorStop(.65,'#343d3d');
    glaze.addColorStop(1,'#586260');
    ctx.fillStyle=glaze;ctx.fillRect(x+4,y+5,w-8,h-10);
    ctx.fillStyle='#a8a39a';ctx.fillRect(x+w*.5-1,y+5,3,h-10);
    ctx.fillStyle='#272c2b';ctx.fillRect(x+3,y+h*.52,w-6,4);
    ctx.fillStyle='rgba(255,250,220,.26)';ctx.fillRect(x+5,y+7,w-10,3);
    if(shop) {
      ctx.fillStyle='#5c6459';ctx.fillRect(12,12,124,24);
      ctx.fillStyle='#c5bc9e';ctx.fillRect(19,17,110,13);
    }
  });
}
function lotHeight(id,type,height,points) {
  if(height) return height;
  if(type==='shed'||type==='roof') return 3.5+rand(id)*1.5;
  if(type==='commercial'||type==='office') return 10.5+rand(id)*24;
  const area=Math.abs(T.ShapeUtils.area(points.map(([x,z])=>new T.Vector2(x,z))));
  return Math.round(1+rand(id)*3+(area>600?3:0))*3.2+1;
}
function buildLot(id,type,height,points) {
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
  const w=Math.min(...xs),e=Math.max(...xs),n=Math.min(...zs),s=Math.max(...zs);
  if(e-w<1 || s-n<1) return;
  const x=(e+w)/2,z=(n+s)/2;
  height=lotHeight(id,type,height,points);
  const upper=batch('walls',x,z),base=batch('shops',x,z),roof=batch('roof',x,z);
  const palette=[0xe0c6a6,0xebdfc7,0xb5b5a4,0xe4af8d,0xc5c2b7,0xddcfb0,0x9aaab0,0xc1aa9c];
  const tone=tint(palette[Math.floor(rand(id+77)*palette.length)]);
  const roofTone=tint(rand(id+3)>.59?0x8b8275:0xaaa697);
  const shopHeight=Math.min(3.55,height);
  const shape=points.map(([px,pz])=>new T.Vector2(px,pz));
  for(let i=0;i<points.length;i++) {
    const a=points[i],b=points[(i+1)%points.length];
    const span=separation(a,b);
    if(span<.12) continue;
    const columns=Math.max(1,Math.round(span/3.15)),levels=Math.max(1,Math.round((height-shopHeight)/3.05));
    const wall=(out,low,high,horizontal,vertical,color)=>{
      quad(out,[a[0],low,a[1]],[b[0],low,b[1]],[b[0],high,b[1]],[a[0],high,a[1]],color,[0,0,horizontal,0,horizontal,vertical,0,vertical]);
    };
    const shop=span>4 && type!=='shed' && rand(id+19*i)>.37 && height>=5;
    wall(shop?base:upper,0,shopHeight,columns,1,tone);
    if(height>shopHeight+.05) wall(upper,shopHeight,height,columns,levels,tone);
    wall(roof,height,height+.34,columns,1,roofTone);
  }
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(shape,[])) {
    triangle(roof,[points[c][0],height+.29,points[c][1]],[points[b][0],height+.29,points[b][1]],[points[a][0],height+.29,points[a][1]],roofTone);
  }
}
function addCollision(lot) {
  for(let xx=Math.floor((lot.w-1.3)/cellSize);xx<=Math.floor((lot.e+1.3)/cellSize);xx++) {
    for(let zz=Math.floor((lot.n-1.3)/cellSize);zz<=Math.floor((lot.s+1.3)/cellSize);zz++) {
      const key=`${xx},${zz}`;
      if(!lots.has(key)) lots.set(key,[]);
      lots.get(key).push(lot);
    }
  }
}
export function indexOutline(points, holes=[], height=0, kind='masonry', panel=null, inactive=null) {
  const xs=points.map(([x])=>x), zs=points.map(([,z])=>z);
  addCollision({points,holes,height,kind,panel,inactive,w:Math.min(...xs),e:Math.max(...xs),n:Math.min(...zs),s:Math.max(...zs)});
}
export function indexCityCollision(parkedVehicles=[],infill=[]) {
  lots.clear();
  for(const [,,points,holes=[]] of waterAreas) indexOutline(points,holes);
  for(const [id,type,height,points] of buildings) {
    const area=Math.abs(T.ShapeUtils.area(points.map(([x,z])=>new T.Vector2(x,z))));
    if(area>=2.3) indexOutline(points,[],lotHeight(id,type,height,points));
  }
  parkedVehicles.forEach((outline,i)=>outline&&indexOutline(outline,[],2.3,i<4?'vehicle':i===4?'wood':'plaster'));
  for(const outline of infill) indexOutline(outline,[],8,'concrete');
}
export function registerPumpIsland(points) { indexOutline(points,[],4,"metal"); }
export function registerPlanter(points) { indexOutline(points,[],5,'tree'); }
export function gapAt(x,z,padding) {
  if(blocked(x,z,padding)) return false;
  return !(streetsByCell.get(cellKey(x,z))||[]).some(({p,q,width})=>
    segmentDistance(x,z,...p,...q)<(width/2+padding)**2);
}
function addStreetFurniture(scene) {
  const signData=[
    ['BROAD STREET','LAGOS ISLAND',-75,-57],['BROAD STREET','TINUBU SQUARE',-355,-128],
    ['BALOGUN STREET','MARKET DISTRICT',-286,-225],['OLD MARINA STREET','MARINA',-407,-56],
    ['EKO GARAGE','SAFE HOUSE',safeHouse.x,safeHouse.z],
  ];
  const poleMat=new T.MeshStandardMaterial({color:0x404e42,roughness:.8});
  for(const [line,sub,x,z] of signData) {
    const road=roadSegments.reduce((best,segment)=>separation(segment.p,[x,z])<separation(best.p,[x,z])?segment:best,roadSegments[0]);
    const dx=(road.q[0]-road.p[0])/road.distance,dz=(road.q[1]-road.p[1])/road.distance;
    const side=road.width/2+1.2;
    const sign=new T.Mesh(new T.PlaneGeometry(4.2,1.08),new T.MeshBasicMaterial({
      side:T.DoubleSide,map:texture(384,100,ctx=>{
        ctx.fillStyle='#184a36';ctx.fillRect(0,0,384,100);
        ctx.strokeStyle='#e2ebd5';ctx.lineWidth=3;ctx.strokeRect(5,5,374,90);
        ctx.fillStyle='#f6f5eb';ctx.textAlign='center';
        ctx.font='bold 33px sans-serif';ctx.fillText(line,192,40,359);
        ctx.font='bold 19px sans-serif';ctx.fillText(sub,192,72,359);
      }),
    }));
    sign.position.set(x+dz*side,3.4,z-dx*side);
    sign.rotation.y=Math.atan2(dx,dz);
    scene.add(sign);
    const post=new T.Mesh(new T.CylinderGeometry(.054,.07,3.45,6),poleMat);
    post.position.set(sign.position.x,1.73,sign.position.z);
    scene.add(post);
  }
  const candidates=roadSegments.filter(road=>['primary','secondary'].includes(road.kind) && road.distance>=18);
  const poles=new T.InstancedMesh(new T.CylinderGeometry(.067,.12,1,6),poleMat,candidates.length);
  const fixtures=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0x8b8980,roughness:.68}),candidates.length);
  const dummy=new T.Object3D();
  candidates.forEach(({p,q,distance,width},index)=>{
    const dx=(q[0]-p[0])/distance,dz=(q[1]-p[1])/distance,side=width/2+.75;
    const x=(p[0]+q[0])/2+dz*side,z=(p[1]+q[1])/2-dx*side;
    dummy.position.set(x,3.5,z);
    dummy.scale.set(1,7,1);
    dummy.rotation.y=0;
    dummy.updateMatrix();
    poles.setMatrixAt(index,dummy.matrix);
    dummy.position.set(x-dz*.73,6.9,z+dx*.73);
    dummy.scale.set(1.65,.12,.21);
    dummy.rotation.y=Math.atan2(dx,dz);
    dummy.updateMatrix();
    fixtures.setMatrixAt(index,dummy.matrix);
  });
  scene.add(poles,fixtures);
}
function addMarketDetails(scene) {
  const fixtures=[];
  const wood=tint(0x745d46),iron=tint(0x4e4e46);
  const produce=[0xa04f30,0xb09c5f,0x67734a,0xc08d53].map(tint);
  const canvases=[0xd5b35c,0x517a70,0x9b5243,0xc2ad8c].map(tint);
  const leafy=[0x536e41,0x718452,0x49613c,0x637851].map(tint);
  const rail=tint(0xaba28e);
  const stores=['BALOGUN TEXTILES','EKO PROVISIONS','MARINA BUKA','LAGOS PRINT & COPY','ISLAND TAILOR','EKO FABRICS'];
  const glints=new T.MeshStandardMaterial({vertexColors:true,roughness:.91});
  function stall(x,z,angle,index) {
    const cloth=canvases[index%canvases.length];
    fixtures.push([x,2.45,z,3.35,.10,2.25,angle,cloth]);
    fixtures.push([x,.87,z,2.86,.2,1.24,angle,wood]);
    const point=(along,across)=>[x+Math.cos(angle)*along+Math.sin(angle)*across,z-Math.sin(angle)*along+Math.cos(angle)*across];
    for(const along of [-1.52,1.52]) for(const across of [-.93,.93]) {
      const [px,pz]=point(along,across);
      fixtures.push([px,1.19,pz,.065,2.38,.065,angle,iron]);
    }
    for(let i=0;i<8;i++) {
      const [px,pz]=point((i%4-1.5)*.58,(Math.floor(i/4)-.5)*.57);
      fixtures.push([px,1.04,pz,.46,.17+(i%2)*.085,.44,angle,produce[(index+i)%4]]);
    }
    const name=new T.Mesh(new T.PlaneGeometry(3.27,.34),new T.MeshBasicMaterial({
      side:T.DoubleSide,map:texture(280,36,ctx=>{
        ctx.fillStyle='#334a40';ctx.fillRect(0,0,280,36);
        ctx.fillStyle='#f1e4bf';ctx.font='bold 21px sans-serif';ctx.textAlign='center';
        ctx.fillText(stores[index%stores.length],140,25,267);
      }),
    }));
    const [nx,nz]=point(0,1.14);
    name.position.set(nx,2.29,nz);
    name.rotation.y=angle;
    scene.add(name);
  }
  const treeRows=[];
  const box=new T.BoxGeometry();
  for(const [index,road] of roadSegments.entries()) {
    if(!['primary','secondary','tertiary'].includes(road.kind) || road.distance<9) continue;
    if(road.kind==='tertiary' && index%3!==0) continue;
    const length=road.distance,dx=(road.q[0]-road.p[0])/length,dz=(road.q[1]-road.p[1])/length;
    const angle=Math.atan2(-dz,dx);
    for(const side of [-1,1]) {
      const run=length<43?[length*.51]:[length*.28,length*.71];
      for(const t of run) {
        const x=road.p[0]+dx*t+dz*(road.width/2+3.2)*side;
        const z=road.p[1]+dz*t-dx*(road.width/2+3.2)*side;
        if(!gapAt(x,z,1.65)) continue;
        const market=road.name.includes('Balogun') || (road.name==='Broad Street' && index%3!==1);
        if(market && (index+side+Math.round(t))%3!==0) {
          stall(x,z,side===1?angle:angle+Math.PI,index);
        } else {
          const r=.74+rand(index+t)*.37;
          fixtures.push([x,.15,z,r*2,.3,r*2,angle,rail]);
          treeRows.push([x,z,4.3+rand(index+side)*3,rand(index+t),index]);
        }
      }
    }
  }
  const props=new T.InstancedMesh(box,glints,fixtures.length);
  const dummy=new T.Object3D();
  fixtures.forEach(([x,y,z,w,h,d,angle,color],index)=>{
    dummy.position.set(x,y,z);dummy.rotation.set(0,angle,0);dummy.scale.set(w,h,d);dummy.updateMatrix();
    props.setMatrixAt(index,dummy.matrix);props.setColorAt(index,color);
  });
  props.castShadow=true;
  props.receiveShadow=true;
  scene.add(props);
  const trunks=new T.InstancedMesh(new T.CylinderGeometry(.12,.22,1,8),new T.MeshStandardMaterial({color:0x6c6252,roughness:1}),treeRows.length);
  const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:1}),treeRows.length*6);
  const frondGeometry=new T.BufferGeometry();
  frondGeometry.setAttribute('position',new T.Float32BufferAttribute([
    0,0,0, -.27,.19,.59, 0,.33,.66, 0,.33,.66,-.27,.19,.59,-.32,.05,1.16,
    0,.33,.66,-.32,.05,1.16,0,.22,1.27,0,.22,1.27,-.32,.05,1.16,0,-.25,1.92,
    0,0,0,0,.33,.66,.27,.19,.59,0,.33,.66,.32,.05,1.16,.27,.19,.59,
    0,.33,.66,0,.22,1.27,.32,.05,1.16,0,.22,1.27,0,-.25,1.92,.32,.05,1.16,
  ],3));
  frondGeometry.computeVertexNormals();
  const fronds=new T.InstancedMesh(frondGeometry,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.9}),treeRows.length*8);
  let leafCount=0,frondCount=0;
  treeRows.forEach(([x,z,h,shape,index],i)=>{
    dummy.position.set(x,h*.46+.22,z);dummy.scale.set(1,h*.92,1);dummy.rotation.set(0,0,0);dummy.updateMatrix();
    trunks.setMatrixAt(i,dummy.matrix);
    if(shape>.53) {
      for(let j=0;j<8;j++) {
        dummy.position.set(x,h*.93,z);dummy.scale.set(.85,1,1.1+rand(index+j)*.3);
        dummy.rotation.set(-.23+rand(index+j)*.43,j*Math.PI/4,0,'YXZ');dummy.updateMatrix();
        fronds.setMatrixAt(frondCount,dummy.matrix);fronds.setColorAt(frondCount++,leafy[(index+j)%4]);
      }
    } else {
      for(let j=0;j<6;j++) {
        const angle=j*Math.PI/3;
        dummy.position.set(x+Math.sin(angle)*.88,h*.87+rand(index+j)*.92,z+Math.cos(angle)*.88);
        dummy.scale.set(1.14,.8+rand(index-j)*.6,1.26);
        dummy.rotation.set(0,angle,0);dummy.updateMatrix();
        leaves.setMatrixAt(leafCount,dummy.matrix);leaves.setColorAt(leafCount++,leafy[(index+j)%4]);
      }
    }
  });
  for(const m of [leaves,fronds])sway(m.material,true);
  leaves.count=leafCount;
  fronds.count=frondCount;
  for(const mesh of [trunks,leaves,fronds]) {mesh.castShadow=true;scene.add(mesh);}
}
export function makeCity(scene) {
  const groundTexture=imageTexture('/walk-color.jpg');
  groundTexture.repeat.set(270,270);
  const ground=new T.Mesh(new T.PlaneGeometry(3250,3250),new T.MeshStandardMaterial({map:groundTexture,color:0xc8c2b0,roughness:.98}));
  ground.rotation.x=-Math.PI/2;
  ground.position.y=-.04;
  ground.receiveShadow=true;
  scene.add(ground);
  const asphalt=imageTexture('/road-color.jpg');
  const normal=imageTexture('/road-normal.jpg',false);
  asphalt.repeat.set(2.7,2.7);
  normal.repeat.copy(asphalt.repeat);
  const params={roughness:.91,vertexColors:true,side:T.DoubleSide};
  mats.set('walls',new T.MeshStandardMaterial({...params,map:plaster()}));
  mats.set('shops',new T.MeshStandardMaterial({...params,map:plaster(true)}));
  mats.set('roof',new T.MeshStandardMaterial(params));
  mats.set('road',new T.MeshStandardMaterial({...params,name:'City asphalt',map:asphalt,normalMap:normal,normalScale:new T.Vector2(.48,.48)}));
  mats.set('walk',new T.MeshStandardMaterial({...params,map:imageTexture('/walk-color.jpg')}));
  mats.set('line',new T.MeshStandardMaterial(params));
  const water=new T.MeshStandardMaterial({...params,vertexColors:false});
  animateWater(water);
  mats.set('water',water);

  const curb=tint(0xb7b1a0),shoulder=tint(0xaba28e),yellow=tint(0xc8a863),line=tint(0xdad4bf);
  for(const {p,q,width,distance,kind} of roadSegments) {
    const x=(p[0]+q[0])/2,z=(p[1]+q[1])/2;
    const main=kind==='primary'||kind==='secondary';
    strip(batch('walk',x,z),p,q,width+(main?2.35:1.05),.003,shoulder);
    strip(batch('road',x,z),p,q,width,.014,white);
    if(!main || distance<5) continue;
    const dx=(q[0]-p[0])/distance,dz=(q[1]-p[1])/distance;
    const markings=batch('line',x,z);
    const point=(t,offset=0)=>[p[0]+dx*t+dz*offset,p[1]+dz*t-dx*offset];
    for(let t=2.2;t<distance-2.8;t+=6.4) {
      strip(markings,point(t),point(Math.min(t+2.8,distance-2)),.115,.024,yellow);
    }
    for(const side of [-1,1]) strip(markings,point(.6,side*(width/2-.33)),point(distance-.6,side*(width/2-.33)),.095,.023,line);
  }
  for(const [id,radius] of intersections) {
    const [x,z]=nodes[id];
    disc(batch('walk',x,z),x,z,radius+.44,.003,curb);
    disc(batch('road',x,z),x,z,radius,.014,white);
  }
  for(const [kind,,points,holes=[]] of spaces) {
    const [x,z]=center(points);
    const isWater=kind==='water';
    const out=batch(isWater?'water':'roof',x,z);
    const color=tint(isWater?0x6b9d9f:0x6d8156);
    const vector=([px,pz])=>new T.Vector2(px,pz);
    const vertices=[...points,...holes.flat()];
    const renderY=isWater?-.014:.008;
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(points.map(vector),holes.map(ring=>ring.map(vector)))) {
      const vertex=i=>[vertices[i][0],renderY,vertices[i][1]];
      triangle(out,vertex(c),vertex(b),vertex(a),color);
    }
  }
  for(const [id,type,height,points] of buildings) buildLot(id,type,height,points);
  for(const {kind,position,uv,color} of batches.values()) {
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));
    geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,mats.get(kind));
    mesh.receiveShadow=true;
    mesh.castShadow=kind==='roof'||kind==='walls'||kind==='shops';
    scene.add(mesh);
  }
  batches.clear();
  addStreetFurniture(scene);
  addMarketDetails(scene);
}

export function registerPanel(panel) {
  indexOutline(panel.points,[],panel.height,panel.kind,panel);
}

// Only examine indexed surfaces near the moving vehicle, including the
// seam between cells. Shorelines are handled by the bridge / water rules.
export function streetContact(box,velocity) {
  let best=null,score=-Infinity;
  const r=Math.hypot(box.w,box.l)+.09;
  const firstX=Math.floor((box.x-r)/cellSize),firstZ=Math.floor((box.z-r)/cellSize);
  for(let i=firstX;i<=Math.floor((box.x+r)/cellSize);i++)
    for(let j=firstZ;j<=Math.floor((box.z+r)/cellSize);j++){
      const cell=lots.get(i+','+j);
      if(!cell) continue;
      for(const lot of cell){
        if(!lot.height||lot.inactive?.()||lot.panel?.broken||box.x<lot.w-r||box.x>lot.e+r||box.z<lot.n-r||box.z>lot.s+r)continue;
        const p=lot.points;
        for(let k=0;k<p.length;k++){
          const c=edgeContact(box,p[k],p[(k+1)%p.length]);
          if(!c)continue;
          const closing=-(velocity.x*c.nx+velocity.z*c.nz);
          if(closing>score){
            score=closing;
            best={...c,kind:lot.panel?.kind??lot.kind,panel:lot.panel,lot};
          }
        }
      }
    }
  return best;
}
export function registerSignal(x,z){
  indexOutline([[x-.11,z-.11],[x+.11,z-.11],[x+.11,z+.11],[x-.11,z+.11]],[],4.2,'metal');
}
