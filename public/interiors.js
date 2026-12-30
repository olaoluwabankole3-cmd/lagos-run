import * as T from '/three.module.js';
import {centerX,shoreZ,deck,openAt,mart,records} from './quay.mjs';
import {makeContactShadow} from './city.js';

const cube=new T.BoxGeometry();
const frame=new T.MeshStandardMaterial({roughness:.45,metalness:.29});
const oak=new T.MeshStandardMaterial({roughness:.73});
const glass=new T.MeshPhysicalMaterial({color:0x8cbeb9,roughness:.18,transparent:true,opacity:.29,depthWrite:false});
function piece(parent,material,x,y,z,w,h,d){
  const mesh=new T.Mesh(cube,material);
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);
  return mesh;
}
function batch(parent,parts,mat=frame){
  const mesh=new T.InstancedMesh(cube,mat,parts.length);
  parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
  mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
}
const part=(x,y,z,w,h,d,c)=>[new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),new T.Color(c)];
const bronze=0xb58648,ink=0x193535;

// Small woven aisle runners. Bake the weave once and mipmap it at a distance.
function runner(parent,v){
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=512;
  const ctx=canvas.getContext('2d');
  const base=v===records?'#742f23':v===mart?'#10504b':'#'+v.color.toString(16).padStart(6,'0');
  ctx.fillStyle=base;ctx.fillRect(0,0,256,512);
  for(const i of [4,10,26,32]){
    ctx.strokeStyle=i===10?'#d99242':'#f6d296';ctx.lineWidth=i===10?5:2;
    ctx.strokeRect(i,i,256-2*i,512-2*i);
  }
  for(let y=20;y<510;y+=12)for(const x of [19,237]){
    ctx.fillStyle='#f1c679';ctx.fillRect(x-2,y,5,5);
  }
  for(const y of [129,255,381]){
    ctx.save();ctx.translate(128,y);ctx.scale(1.27,1);ctx.rotate(Math.PI/4);
    for(const r of [43,36,31,20,12,7]){
      ctx.fillStyle=r===43?'#e3bb71':r===31?'#d38b43':r===12?'#f3dca6':base;
      ctx.fillRect(-r,-r,2*r,2*r);
    }
    ctx.restore();
  }
  for(let i=0;i<512;i+=2){
    ctx.fillStyle='rgba(20,11,4,.24)';ctx.fillRect(0,i,256,1);
    ctx.fillStyle='rgba(255,235,192,.09)';ctx.fillRect(i,0,1,512);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mat=new T.MeshStandardMaterial({map,roughness:1});
  const mesh=new T.Mesh(new T.PlaneGeometry(1.64,3.28),mat);
  mesh.rotation.x=-Math.PI/2;mesh.position.set(0,.038,2.67);mesh.receiveShadow=true;parent.add(mesh);
}

function entrance(root,{v,shutter},lights){
  const narrow=v===mart||v===records;
  const x=v.x,z=narrow?40:20,w=narrow?1.09:2.14,h=narrow?2.63:3.13;
  const group=new T.Group();root.add(group);group.position.set(x,0,z);
  runner(group,v);
  const leaves=[-1,1].map(side=>{
    const leaf=new T.Group();group.add(leaf);
    piece(leaf,glass,0,h/2,0,w-.035,h-.12,.024);
    const trim=[];
    for(const s of [-1,1]){
      trim.push(part(s*(w-.038)/2,h/2,0,.038,h,.066,ink));
      trim.push(part(0,1.12+s*.043,0,w,.023,.029,bronze));
    }
    for(const y of [.055,h-.055])trim.push(part(0,y,0,w,.11,.08,ink));
    trim.push(part(-side*(w/2-.09),1.16,0,.034,.58,.089,bronze));
    batch(leaf,trim);
    return leaf;
  });
  const sx=w+.39;
  batch(group,[part(0,h,0,2*w,.11,.16,ink),part(0,.035,0,2*w,.012,.15,bronze),
    part(sx,1.26,.197,.18,.25,.055,ink),part(sx,1.26,.23,.11,.155,.025,0xf3e9cb)]);
  const indicator=piece(group,new T.MeshBasicMaterial({color:0x87ffc0}),sx,1.31,.247,.053,.018,.01);
  const bulb=new T.MeshStandardMaterial({color:0xe3dac3,emissive:0xffda9e});
  const circuits=lights.filter(l=>l.position.x===x&&l.position.z>z&&l.position.z<z+11)
    .map(light=>({light,power:light.intensity}));
  if(v===mart){
    for(const s of [-1,1])for(const d of [3,6,9])piece(group,bulb,s*1.75,3.334,d,.22,.018,2.34);
  }else if(v===records){
    for(const d of [3,8]){
      const disc=new T.Mesh(new T.CylinderGeometry(.55,.55,.024,24),bulb);
      disc.position.set(0,2.93,d);group.add(disc);
    }
  }else for(const s of [-3,0,3]){
    const globe=new T.Mesh(new T.SphereGeometry(.136,12,8),bulb);
    globe.position.set(s,3.04,5);group.add(globe);
  }
  return {v,shutter,x,z,w,h,sx:x+sx,group,leaves,indicator,bulb,circuits,
    light:true,level:1,t:0,gap:0,hold:0};
}

// Keep the object in world coordinates for the shared collision and fracture code.
function furniture(scene,room,screen){
  const x=centerX+room.x+(room.v.id==="kitchen"?1:-1)*(screen?2.28:1.76);
  const z=shoreZ+room.z+(room.v===mart?(screen?5.91:1.93):(screen?4.34:2.28));
  const group=new T.Group();group.visible=false;scene.add(group);group.position.set(x,deck,z);
  const w=screen?.58:.31,d=screen?.047:.31,height=screen?1.66:.96;
  const obj={x,z,w,d,width:w*2,height,group,room,indoor:true,level:deck,
    home:{x,z},kind:screen?'glass':'wood',c:1,s:0,broken:false,work:0,wear:0};
  if(screen){
    obj.frame=[];
    for(const s of [-1,1])obj.frame.push(part(s*(w-.022),height/2,0,.044,height,.08,bronze));
    for(const y of [.065,height-.035])obj.frame.push(part(0,y,0,w*2,.07,.084,ink));
    batch(group,obj.frame);
    piece(group,glass,0,height/2,0,w*2,height-.09,.04);
    batch(group,[part(0,.91,0,w*2,.034,.048,bronze),part(0,.97,0,w*2,.013,.048,bronze)]);
  }else{
    obj.chair=true;obj.vx=obj.vz=0;
    const parts=obj.parts=[];
    for(const s of [-1,1]){
      parts.push(part(.245*s,.24,-.234,.064,.48,.064,0x6d381f),
        part(.245*s,.48,.234,.064,.96,.064,0x70381f),
        part(.245*s,.175,0,.04,.044,.46,bronze));
    }
    parts.push(part(0,.425,0,.59,.084,.56,0x713c28),part(0,.5,0,.57,.094,.54,room.v.color??0x175a51));
    for(let j=0;j<3;j++)parts.push(part(0,.67+j*.119,.24,.56,.098,.06,j===1?0x995b2a:0x874421));
    batch(group,parts,oak);
  }
  const shade=makeContactShadow(w*3.1,screen?.47:1.02,.65);
  shade.position.y=.041;group.add(shade);
  return obj;
}

export function fitShops(scene,root,entries,lights,people,blocked){
  const rooms=entries.map(entry=>entrance(root,entry,lights));
  const props=rooms.flatMap(r=>[furniture(scene,r,false),furniture(scene,r,true)]);
  function blocks(x,z,r,y,ignore){
    if(z<18||z>52)return false;
    if(ignore!=='route')for(const q of rooms){
      if(y>q.h+deck||q.shutter.visible||Math.abs(z-q.z)>.045+r)continue;
      const u=Math.abs(x-q.x);
      if(u<q.w+r&&u+r>q.gap)return true;
    }
    for(const p of props)if(p!==ignore&&!p.broken&&y<=p.height+deck&&
      Math.abs(x+centerX-p.x)<p.w+r&&Math.abs(z+shoreZ-p.z)<p.d+r)return true;
    return false;
  }
  function update(dt,minute,player,sound,snap=false){
    const x=player.x-centerX,z=player.z-shoreZ;
    for(const q of rooms){
      const near=Math.abs(x-q.x)<q.w+.4&&Math.abs(z-q.z)<2.25;
      const clear=!q.shutter.visible;
      const occupied=q.response||near||people.some(p=>p.avatar.visible&&p.stages&&
        Math.abs(p.avatar.position.x-centerX-q.x)<q.w+.18&&Math.abs(p.avatar.position.z-shoreZ-q.z)<.43);
      const before=q.hold;
      q.hold=clear&&occupied?.86:Math.max(0,q.hold-dt);
      const open=clear&&q.hold>0;
      if(!snap&&near&&!before&&open)sound?.(930,.062,.43);
      if(!snap&&before&&!q.hold&&Math.hypot(x-q.x,z-q.z)<6)sound?.(670,.045,.52);
      q.t=snap?Number(open):T.MathUtils.clamp(q.t+(open?dt/.55:-dt/.84),0,1);
      q.gap=q.w*T.MathUtils.smoothstep(q.t,0,1);
      q.group.visible=Math.abs(z-q.z)<31&&Math.abs(x-q.x)<28;
      q.leaves.forEach((leaf,i)=>{
        leaf.visible=clear&&q.t<1;
        leaf.position.x=(i?1:-1)*(q.w*.5+q.gap);
      });
      const power=!q.outage&&q.light&&(openAt(q.v,minute)||clear);
      q.level=snap?Number(power):T.MathUtils.damp(q.level,Number(power),14,dt);
      q.indicator.material.color.set(q.outage?0x23252a:power?(q.backup?0xffb548:0x79ffc1):0xe38746);
      const supply=q.level*(q.backup?.62:1);
      q.bulb.emissiveIntensity=supply*2.1;
      for(const {light,power} of q.circuits)light.intensity=power*supply;
    }
    for(const p of props){
      p.group.visible=!p.broken&&p.room.group.visible;
      if(!p.chair||p.broken||(!p.vx&&!p.vz)||!dt)continue;
      const q=p.room;
      const free=(a,b)=>Math.abs(a-centerX-q.x)>.97&&Math.abs(a-centerX-q.x)<2.72&&b-shoreZ>q.z+1.5&&b-shoreZ<q.z+5.52&&
        !blocked(a,b,.32,deck,false,p)&&Math.hypot(player.x-a,player.z-b)>.65&&
        !people.some(n=>n.avatar.visible&&Math.hypot(n.avatar.position.x-a,n.avatar.position.z-b)<.78);
      if(free(p.x+p.vx*dt,p.z))p.x+=p.vx*dt;else p.vx=0;
      if(free(p.x,p.z+p.vz*dt))p.z+=p.vz*dt;else p.vz=0;
      const speed=Math.hypot(p.vx,p.vz);
      if(speed<.025)p.vx=p.vz=0;
      else {const drag=Math.max(0,1-3.6*dt/speed);p.vx*=drag;p.vz*=drag;}
      p.group.position.set(p.x,deck,p.z);
    }
  }
  function control(pos){
    const x=pos.x-centerX,z=pos.z-shoreZ;
    return rooms.find(q=>z>q.z+.18&&Math.hypot(x-q.sx,z-q.z-.24)<1.08);
  }
  function push(p,pos){
    const dx=p.x-pos.x,dz=p.z-pos.z,d=Math.hypot(dx,dz)||1;
    p.vx=2.53*dx/d;p.vz=2.53*dz/d;
  }
  function reset(){
    for(const q of rooms){q.light=true;q.hold=q.t=q.gap=0;}
    for(const p of props){
      p.x=p.home.x;p.z=p.home.z;p.vx=p.vz=0;
      p.group.position.set(p.x,deck,p.z);
    }
  }
  return {rooms,props,blocks,control,push,update,reset};
}
