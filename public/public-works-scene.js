import * as T from '/three.module.js';
import {batchParts} from './city.js';
import {uniform} from './uniform.js';
import {face,walk} from './fire-service.js';
import {reachFor} from './lead-character.js';
import {boxContact} from './impacts.mjs';
import {centerX,shoreZ,deck} from './quay.mjs';
import {holes,pending,stage,shift,roadDip} from './public-works.mjs';

const coal=0x232929,steel=0x838b8a,amber=0xffaa14,orange=0xf6621f,white=0xf8f3dc,green=0x07594c;
const paints=new Map(),box=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,16);
function part(parent,x,y,z,w,h,d,color,geometry=box){
  if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.67}));
  const m=new T.Mesh(geometry,paints.get(color));
  m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);m.castShadow=m.receiveShadow=true;
  return m;
}
function group(parent,x=0,y=0,z=0,yaw=0){
  const child=new T.Group();parent.add(child);child.position.set(x,y,z);child.rotation.y=yaw;return child;
}
function plate(parent,x,y,z,yaw,text,subtitle){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=320;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#f4ab1a';ctx.fillRect(0,0,768,320);
  ctx.fillStyle='#152123';ctx.fillRect(0,208,768,112);
  ctx.strokeStyle='#152123';ctx.lineWidth=9;ctx.strokeRect(9,9,750,301);
  ctx.font='900 104px Arial';ctx.textAlign='center';ctx.fillText(text,384,147,713);
  ctx.fillStyle='#fff9df';ctx.font='bold 56px Arial';ctx.fillText(subtitle,384,282,706);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const board=new T.Mesh(new T.BoxGeometry(1.66,.69,.079),new T.MeshStandardMaterial({map}));
  board.position.set(x,y,z);board.rotation.y=yaw;parent.add(board);
}
function barricade(parent,x,z,yaw,road){
  const frame=group(parent,x,0,z,yaw);
  for(const side of [-1,1]){
    part(frame,side*.65,.056,0,.23,.112,.68,coal);
    part(frame,side*.65,.7,0,.067,1.3,.067,steel);
  }
  part(frame,0,.46,0,1.65,.21,.087,white);
  for(let j=-3;j<=3;j++)part(frame,j*.22,.46,0,.121,.224,.09,orange).rotation.z=-.4;
  plate(frame,0,1.08,0,0,road?'ROAD WORKS':'PUBLIC WORKS',road?'SLOW   •   KEEP LEFT':'ÀJÀLÁ   /   LAGOS ISLAND');
  const beacon=part(frame,.64,1.52,0,.077,.184,.077,amber,round);
  beacon.material=beacon.material.clone();beacon.material.emissive.set(0xff7300);
  batchParts(frame);
  return beacon.material;
}
function barrier(parent,x,z){
  part(parent,x,.113,z,.51,.22,1.91,orange);
  part(parent,x,.405,z,.31,.49,1.91,orange);
  part(parent,x,.51,z,.322,.154,1.92,white);
  for(const i of [-1,1])part(parent,x,.659,z+.61*i,.065,.05,.065,coal,round);
}
// Deterministic, feathered overlay. Cracks, torn edges, aggregate and fresh
// tar are baked once per surface change instead of adding hundreds of meshes.
function pavement(root){
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=896;
  const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const surface=new T.Mesh(new T.PlaneGeometry(4.64,8.12),new T.MeshStandardMaterial({
    map,transparent:true,roughness:.92,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
  surface.rotation.x=-Math.PI/2;surface.position.set(2.32,.012,0);surface.receiveShadow=true;
  root.add(surface);
  let shown=-1;
  return phase=>{
    const state=phase<=1?0:phase===2?1:phase===3?2:3;
    if(state===shown)return;
    shown=state;
    let seed=731;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    ctx.clearRect(0,0,512,896);
    function edge(x,y,w,h,scale,color){
      ctx.beginPath();
      for(let i=0;i<61;i++){
        const t=i*Math.PI*2/60,r=scale*(.93+.16*random()+.08*Math.sin(t*5));
        ctx.lineTo(x+w*r*Math.cos(t),y+h*r*Math.sin(t));
      }
      ctx.closePath();ctx.fillStyle=color;ctx.fill();
    }
    if(!state){
      for(const [u,v,w,h] of holes){
        const x=u*110,y=448+v*110;
        for(let i=0;i<14;i++){
          let a=random()*6.28,px=x,py=y;
          ctx.beginPath();ctx.moveTo(x,y);
          for(let j=0;j<14;j++){
            a+=random()-.5;px+=15*Math.cos(a);py+=15*Math.sin(a);
            ctx.lineTo(px,py);
          }
          ctx.lineWidth=1+random()*3;ctx.strokeStyle='#1c1815ba';ctx.stroke();
        }
        edge(x,y,w*110,h*110,1.04,'#52483b');
        edge(x,y,w*110,h*110,.92,'#191817');
        edge(x,y+9,w*110,h*110,.8,'#393330');
        const gravel=ctx.createRadialGradient(x,y+21,2,x,y,w*110);
        gravel.addColorStop(0,'#6c5a46');gravel.addColorStop(1,'#191718');
        edge(x,y+10,w*110,h*110,.72,gravel);
        for(let i=0;i<1100;i++){
          const a=random()*6.28,r=random()*.71;
          ctx.fillStyle=i%2?'#201f1f75':'#ab987560';
          ctx.fillRect(x+r*w*110*Math.cos(a),y+r*h*110*Math.sin(a),random()*5,random()*4);
        }
        for(let i=0;i<600;i++){
          const a=random()*6.28,r=.89+random()*.43;
          ctx.fillStyle=i%2?'#201f1fcc':'#826e59cc';
          ctx.fillRect(x+r*w*110*Math.cos(a),y+r*h*110*Math.sin(a),random()*7,random()*8);
        }
      }
    }else{
      ctx.fillStyle=state===1?'#79654b':'#292b2d';ctx.fillRect(44,52,431,792);
      for(let i=0;i<42000;i++){
        const px=random()*431+44,py=52+random()*792,r=random()*(state===1?7:3);
        ctx.fillStyle=random()>.5?'#ffffff22':'#09090755';ctx.fillRect(px,py,r,r);
      }
      for(const x of [45,474]){
        ctx.fillStyle='#10101095';ctx.fillRect(x,52,4,792);
        for(let i=0;i<340;i++)ctx.fillRect(x-5+random()*11,52+random()*790,3,4);
      }
      if(state===3){ctx.fillStyle='#efeed8';ctx.fillRect(444,52,9,792)}
    }
    map.needsUpdate=true;
  };
}
function roadSite(root){
  const work=group(root),drain=group(root),pave=pavement(root);
  const flash=barricade(work,3.94,5.14,.1,true);
  for(let i=0;i<4;i++)barrier(work,2.96,-3+i*2);
  for(const side of [-1,1]){
    part(work,3.48,.042,side*4.38,.42,.084,.42,coal);
    part(work,3.48,.337,side*4.38,1,1,1,orange,new T.CylinderGeometry(.041,.18,.57,12));
    part(work,3.48,.36,side*4.38,1,1,1,white,new T.CylinderGeometry(.092,.124,.116,12));
  }
  part(drain,4.53,.017,-2.16,.61,.034,1.21,coal);
  for(let j=0;j<12;j++)part(drain,4.53,.045,-2.71+j*.1,.57,.041,.045,steel);
  // A stack of replacement kerbs on bearers, outside the wheel path.
  for(let i=0;i<2;i++)part(work,5.24,.066,-1.9+i*.81,.94,.13,.14,0x855427);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)
    part(work,5+.27*i,.224+.2*j,-1.46,.25,.198,1.19,0xb0aba0);
  batchParts(work);batchParts(drain);
  return (phase,t,secured)=>{
    pave(phase);drain.visible=phase>=3;work.visible=phase<5&&secured;
    flash.emissiveIntensity=Math.sin(t*6)>.42?3.4:.14;
  };
}
function quaySite(root){
  const work=group(root),wood=group(root),cabinet=group(root),stakes=group(root);
  const flash=barricade(work,9.28,15.69,-1.49,false);
  for(let j=0;j<3;j++){
    const y=j===2?.49:.18,x=12.78+(j===2?0:(j-.5)*.359);
    part(wood,x,y,14.46,.18,1.36,.18,0x633c26,round).rotation.x=Math.PI/2;
    for(const i of [-1,1])part(wood,x,y,14.46+i*.682,.151,.008,.151,0xd5a268,round).rotation.x=Math.PI/2;
  }
  // Installation stock and a cable reel. The temporary bypass stays live.
  part(work,12.56,.264,11.52,.91,.53,.51,green);
  part(work,12.56,.55,11.52,.94,.064,.54,coal);
  part(work,12.56,.374,11.26,.16,.16,.021,steel);
  for(const z of [12.37,12.88])part(work,12.6,.434,z,.43,.056,.43,0xa77745,round).rotation.x=Math.PI/2;
  for(let j=0;j<10;j++)part(work,12.6,.434,12.41+j*.048,.33,.041,.33,coal,round).rotation.x=Math.PI/2;
  part(cabinet,10.76,.84,12.36,.393,1.68,.45,0x526968);
  part(cabinet,10.76,1.73,12.36,.44,.099,.5,0x394442);
  for(let j=0;j<6;j++)part(cabinet,10.553,.44+.057*j,12.36,.033,.022,.304,coal);
  part(cabinet,10.55,1.09,12.36,.023,.24,.27,amber);
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3;
    const stake=group(stakes,11.1+Math.sin(a)*.34,1.08,16.8+Math.cos(a)*.34,a);
    part(stake,0,0,0,.056,1.93,.056,0x80532c).rotation.x=-.26;
  }
  part(stakes,11.1,1.87,16.8,.194,.113,.194,green,round);
  for(const g of [work,wood,cabinet,stakes])batchParts(g);
  return (phase,t)=>{
    work.visible=phase<5;wood.visible=phase===2||phase===3;
    cabinet.visible=phase>=2;stakes.visible=phase>=4;
    flash.emissiveIntensity=Math.sin(t*6)>.42?3.4:.14;
  };
}
// Tools have local -Z forward like the character rig. Both wrist targets
// follow the moving handlebars rather than the worker's idle arm animation.
function equipment(scene){
  const tools={};
  for(const name of ['breaker','roller','saw','meter','paddle']){
    const g=tools[name]=group(scene);g.visible=false;
    if(name==='breaker'){
      part(g,0,.21,-.41,.022,.41,.022,steel,round);
      part(g,0,.65,-.41,.101,.69,.105,amber,round);
      part(g,0,.43,-.41,.109,.13,.11,coal,round);
      part(g,0,1.04,-.41,.59,.063,.074,coal);
    }else if(name==='roller'){
      for(const z of [-.69,-1.18]){
        part(g,0,.223,z,.219,.68,.219,steel,round).rotation.z=Math.PI/2;
        for(const side of [-1,1])part(g,side*.346,.222,z,.16,.03,.16,coal,round).rotation.z=Math.PI/2;
      }
      part(g,0,.482,-.94,.75,.156,.96,amber);
      part(g,0,.652,-.91,.45,.25,.56,coal);
      part(g,0,.823,-.91,.51,.19,.62,amber);
      for(let j=0;j<6;j++){
        part(g,0,.635+j*.025,-1.198,.344,.014,.024,steel);
        part(g,-.259,.836,-1.09+j*.066,.02,.102,.035,coal);
      }
      for(const side of [-1,1]){
        part(g,.32*side,.35,-.94,.065,.186,.957,amber);
        for(const z of [-.69,-1.18])part(g,.366*side,.222,z,.061,.03,.061,steel,round).rotation.z=Math.PI/2;
      }
      part(g,.1,.943,-.91,.067,.068,.067,coal,round);
      for(const side of [-1,1])part(g,.244*side,.79,-.526,.041,.657,.041,steel).rotation.x=.54;
      part(g,0,1.074,-.368,.61,.05,.061,coal);
    }else if(name==='saw'){
      part(g,0,.944,-.46,.26,.219,.38,orange);
      part(g,0,1.06,-.46,.5,.047,.058,coal);
      part(g,0,.868,-.814,.042,.114,.42,steel).rotation.x=-.13;
      part(g,0,.801,-.829,.044,.026,.409,coal).rotation.x=-.13;
    }else if(name==='meter'){
      part(g,0,1.247,-.421,.31,.234,.035,amber).rotation.x=-.59;
      part(g,0,1.256,-.398,.272,.197,.019,0x132933).rotation.x=-.59;
      for(let j=0;j<3;j++)part(g,-.071+j*.065,1.23+j*.018,-.38-j*.012,.045,.046+j*.025,.012,0x58d7a3);
    }else{
      part(g,.272,1.429,-.33,.03,1.05,.03,steel);
      const paddle=part(g,.272,1.91,-.33,.27,.049,.27,amber,new T.CylinderGeometry(1,1,1,8));
      paddle.rotation.x=Math.PI/2;
      const cv=document.createElement('canvas');cv.width=256;cv.height=80;
      const ctx=cv.getContext('2d');ctx.fillStyle='#151812';ctx.font='bold 72px Arial';ctx.fillText('SLOW',8,66,240);
      const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
      const front=new T.Mesh(new T.PlaneGeometry(.44,.14),new T.MeshBasicMaterial({map,transparent:true}));
      front.position.set(.272,1.91,-.36);front.rotation.y=Math.PI;g.add(front);
      const back=front.clone();back.position.z=-.30;back.rotation.y=0;g.add(back);
    }
    batchParts(g);
  }
  return tools;
}
function workTeam(scene,make,shadow,sound){
  const crew=[0,1].map(i=>{
    const a=make(i);uniform(a,12);scene.add(a);
    const shade=shadow(.95,1.21,.63);shade.position.y=.036;a.add(shade);
    return a;
  });
  const tools=equipment(scene);
  const wrist=new T.Vector3();
  function hold(a,key,jitter=0){
    const g=tools[key];g.visible=true;g.position.copy(a.position);g.position.y+=jitter;
    g.rotation.y=a.rotation.y;g.updateMatrixWorld(true);
    const [x,y,z]=key==='meter'?[.158,1.24,-.4]:key==='paddle'?[.272,1.173,-.33]:
      key==='roller'?[.213,1.077,-.368]:key==='saw'?[.186,1.06,-.454]:[.213,1.05,-.41];
    for(const i of [-1,1]){
      if(key==='paddle'&&i<0)continue;
      const horizontal=key==='breaker'||key==='roller'||key==='saw';
      const radius=key==='breaker'?.034:key==='paddle'?.015:key==='meter'?.018:.026;
      reachFor(a,i,g.localToWorld(wrist.set(i*x,y,z)),1,horizontal?'tool':'handle',radius);
    }
  }
  // A small local particle pool for the breaker and saw, shared by both jobs.
  const fragments=new T.InstancedMesh(box,new T.MeshStandardMaterial(),24);
  const flake=new T.Object3D();scene.add(fragments);fragments.frustumCulled=false;
  function chips(actor,t,wood){
    fragments.visible=true;
    fragments.material.color.set(wood?0xc79558:0x605343);
    fragments.position.copy(actor.position);fragments.rotation.y=actor.rotation.y;
    for(let i=0;i<24;i++){
      const a=i*4.81,u=(t*(1.6+i*.017)+i*.337)%1;
      flake.position.set(.53*u*Math.cos(a),wood?1.05+.27*u-1.27*u*u:1.22*u*(1-u), (wood?-.72:-.4)+u*.34*Math.sin(a));
      flake.scale.setScalar((.012+i%4*.007)*(1-u*.63));flake.scale.y*=.44;
      flake.rotation.set(a+t*7,0,t*11);flake.updateMatrix();fragments.setMatrixAt(i,flake.matrix);
    }
    fragments.instanceMatrix.needsUpdate=true;
  }
  let last='',towards=0,wait=0,nextNoise=0;
  function hide(){
    last='';fragments.visible=false;
    for(const a of crew)a.visible=false;
    for(const g of Object.values(tools))g.visible=false;
  }
  function tick(site,phase,t,dt,player){
    const [operator,assistant]=crew;
    const road=site.key==='road',point=site.point;
    const roller=road&&(phase===2||phase===3);
    const tool=road?(phase===1?'breaker':roller?'roller':'meter'):phase===1?'saw':'meter';
    const start=road?point(3.78,roller?2.41:1.18):phase===4?point(10.19,16.04):
      phase<=1?point(10.36,14.45):point(10.02,12.28);
    const angle=road?site.yaw:phase===4?-2.23:-Math.PI/2;
    const ends=road?[point(4.59,3.88),point(4.59,.55)]:[point(13.87,15.68),point(13.87,12.94)];
    if(last!==site.key+phase){
      hide();last=site.key+phase;towards=1;wait=2;
      assistant.position.copy(ends[0]);assistant.rotation.y=road?site.yaw+Math.PI:Math.PI/2;
    }
    assistant.visible=operator.visible=true;
    const u=1.24*Math.sin(t*.56);
    operator.position.copy(start);
    if(roller)operator.position.copy(point(3.87,.65+u));
    operator.rotation.y=angle+(tool==='meter'?.17*Math.sin(.91*t):0);
    const speed=roller?Math.abs(.694*Math.cos(.56*t)):0;
    operator.userData.animate?.(t,speed,dt,speed>.18?'Walk':'Idle');
    const pulse=Math.sin(t*2.15)>-.65;
    fragments.visible=false;
    if(pulse&&(tool==='breaker'||tool==='saw'))chips(operator,t,tool==='saw');
    hold(operator,tool,tool==='meter'?.018*Math.sin(t*3):tool==='saw'?.121+.079*Math.sin(t*2.15):pulse?.009*Math.sin(t*51):0);
    if(!road&&(phase===2||phase===3)){
      const hand=point(10.54,12.21+.054*Math.sin(3*t));
      hand.y+=1.27+.15*Math.cos(1.8*t);
      reachFor(operator,1,hand,Math.min(1,Math.max(0,Math.sin(1.1*t)*2.5)));
    }
    if(tool!=='meter'&&pulse&&dt&&t>=nextNoise){
      const d=player.distanceTo(operator.position);
      if(d<21)sound(roller?190:road?640:1200,(1-d/21)*(roller?.126:.21),roller?.32:.17);
      nextNoise=t+(roller?.14:road?.105:.087);
    }
    let stride=0;
    if(wait>0){
      wait-=dt;
      const target=road?point(1.3,13):operator.position;
      face(assistant,player.distanceTo(assistant.position)<2.1?player:target,dt);
    }else if(dt){
      const path=[ends[towards]];
      if(player.distanceTo(assistant.position)<.88&&player.distanceTo(path[0])<assistant.position.distanceTo(path[0])){
        towards=1-towards;wait=.84;path[0]=ends[towards];
      }
      stride=walk(assistant,path,1.04,dt);
      if(!path.length){towards=1-towards;wait=4.7+1.4*Math.cos(t)}
    }
    assistant.userData.animate?.(t+.8,stride,dt,stride?'Walk':'Idle');
    hold(assistant,road?'paddle':'meter',.019*Math.sin(t*2));
  }
  return {crew,hide,tick};
}

export function publicWorks({scene,orders,flood,worker,shadow,sound,occupied}){
  const makeSite=(key,x,y,z,yaw)=>{
    const c=Math.cos(yaw),s=Math.sin(yaw);
    return {key,x,y,z,yaw,c,s,
      point:(u,v)=>new T.Vector3(x+c*u+s*v,y,z-s*u+c*v),
      u:(px,pz)=>(px-x)*c-(pz-z)*s,v:(px,pz)=>(px-x)*s+(pz-z)*c};
  };
  const quay=makeSite('quay',centerX,deck,shoreZ,0);
  const r=flood.road,road=r&&makeSite('road',r.x,.08,r.z,r.yaw);
  const sites=road?[quay,road]:[quay];
  const barriers=[];
  // Barriers, sign and work area are outside the through lane. Use the
  // same bounds for vehicle contacts and pedestrians approaching the site.
  if(road)for(const [u,v,w,l] of [[3.92,0,1.21,4.05],[3.94,5.14,.86,.36],[5.24,-1.46,.47,.65]]){
    const {x,z}=road.point(u,v);
    barriers.push({x,z,c:road.c,s:road.s,w,l});
  }
  let team,elapsed=0,secured=false,deferred=false;
  // Never erect the cordon around a person or vehicle already on the shoulder.
  // Occupancy is only queried during deployment, not on every collision tick.
  function deploy(){
    if(!pending(orders,'road')){secured=deferred=false;return}
    if(secured||flood.street.level>.036)return;
    deferred=barriers.some(occupied);
    secured=!deferred;
  }
  const hold=k=>k==='quay'?!!flood.active:deferred||flood.street.level>.036;
  const nearRoad=(x,z,d)=>road&&Math.abs(x-road.x)<d&&Math.abs(z-road.z)<d;
  function zone(x,z){
    if(!pending(orders,'road')||!nearRoad(x,z,30))return 0;
    const u=road.u(x,z),v=road.v(x,z);
    if(u< -3.1||u>5.3||Math.abs(v)>24)return 0;
    return Math.min(1,(24-Math.abs(v))/15)*(u<0?.58:1);
  }
  function dip(x,z){
    return pending(orders,'road')&&nearRoad(x,z,8)?roadDip(stage(orders,'road'),road.u(x,z),road.v(x,z)):0;
  }
  function contact(box){
    if(!secured||!pending(orders,'road')||!nearRoad(box.x,box.z,14))return;
    for(const b of barriers){
      const hit=boxContact(box,b);
      if(hit)return {...hit,kind:'concrete'};
    }
  }
  function blocks(x,z,r){
    if(secured&&pending(orders,'road')&&nearRoad(x,z,9)){
      const u=road.u(x,z),v=road.v(x,z);
      if(barriers.some(b=>Math.abs(u-road.u(b.x,b.z))<b.w+r&&Math.abs(v-road.v(b.x,b.z))<b.l+r))return true;
    }
    return team?.crew.some(a=>a.visible&&Math.hypot(a.position.x-x,a.position.z-z)<.27+r);
  }
  function nearby(p){
    if(pending(orders,'quay')&&!flood.active&&Math.hypot(p.x-centerX-9.28,p.z-shoreZ-15.69)<2.6)return 'quay';
    if(secured&&pending(orders,'road')&&road&&Math.hypot(road.u(p.x,p.z)-3.94,road.v(p.x,p.z)-5.14)<2.65)return 'road';
  }
  function update(dt,t,minute,p,emergency=false){
    elapsed+=dt;
    if(dt&&elapsed<1/30)return;
    dt=elapsed;elapsed=0;
    deploy();
    let staff=false;
    for(const site of sites){
      const k=site.key;
      const distance=k==='road'?Math.hypot(p.x-site.x,p.z-site.z):Math.hypot(p.x-centerX-11,p.z-shoreZ-13);
      const visible=orders[k]>=0&&distance<94&&(k==='road'||!flood.active);
      if(!visible){if(site.root)site.root.visible=false;continue}
      if(!site.root){
        site.root=group(scene,site.x,site.y,site.z,site.yaw);
        site.draw=k==='road'?roadSite(site.root):quaySite(site.root);
      }
      site.root.visible=true;
      const phase=stage(orders,k);
      site.draw(phase,t,secured);
      if(phase<5&&distance<39&&shift(minute)&&!hold(k)&&!(emergency&&k==='quay')){
        team??=workTeam(scene,worker,shadow,sound);
        team.tick(site,phase,t,dt,p);staff=true;
      }
    }
    if(!staff)team?.hide();
  }
  return {update,blocks,contact,zone,dip,nearby,hold,road,get crew(){return team?.crew}};
}
