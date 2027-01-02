import * as T from '/three.module.js';
import {surface} from '/division.js';
import {responseVehicle} from '/response.js';
import {uniform} from '/uniform.js';
import {reachFor} from '/lead-character.js';
import {condition,mobility} from '/condition.mjs';

const chrome=0x9baeb0,cream=0xf3f1e7,ink=0x15313b,red=0xb53926;
const cube=new T.BoxGeometry();
function block(parent,x,y,z,w,h,d,color){
  const m=new T.Mesh(cube,new T.MeshStandardMaterial({color,roughness:.67,metalness:color===chrome?.65:0}));
  m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m;
}
export function trolley(scene){
  const g=new T.Group();scene.add(g);
  const put=(...args)=>block(g,...args);
  put(0,.69,0,.77,.09,2.06,chrome);
  put(0,.78,0,.72,.12,2,0x82b3b2);
  put(0,.88,-.74,.58,.1,.38,cream);
  for(const s of [-1,1]){
    put(.37*s,.97,0,.035,.04,1.41,chrome);
    put(0,.85,s,.75,.22,.04,0xe38330);
    for(const z of [-.7,.7]){
      put(.37*s,.83,z,.035,.28,.035,chrome);
      put(s*.29,.41,z,.06,.65,.065,chrome).rotation.x=z*.27;
      const wheel=put(.29*s,.097,z*1.09,.19,.065,.19,ink);
      wheel.geometry=new T.CylinderGeometry(.5,.5,1,14);wheel.rotation.z=Math.PI/2;
    }
  }
  put(0,.24,0,.61,.045,1.52,chrome);
  g.visible=false;return g;
}
export function recline(person,bed,time){
  person.userData.animate?.(time,0,.016,'Idle');
  person.position.copy(bed.position);
  const back=new T.Vector3(0,.96+.008*Math.sin(time*2.7),.87).applyQuaternion(bed.quaternion);
  person.position.add(back);
  person.quaternion.copy(bed.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,Math.PI,0,'YXZ')));
}

export function hospital({second,staff,shadow,life,click}){
  const room=new T.Scene(),lens=new T.PerspectiveCamera(54,1,.05,68);
  const mirror=second?-1:1,accent=second?0x245481:0x00675f;
  room.background=new T.Color(0xb6d6dc);
  room.add(new T.HemisphereLight(0xfffdf5,0x99abbb,2.05));
  const sun=new T.DirectionalLight(0xfff1dc,1.88);sun.position.set(5,9,3);room.add(sun);
  const blocks=[],front=new T.Group(),divider=new T.Group(),counter=new T.Group();room.add(front,divider,counter);
  function box(x,y,z,w,h,d,color,solid=false,parent=room){
    if(solid)blocks.push([x*mirror,z,w/2+.31,d/2+.31]);
    return block(parent,x*mirror,y,z,w,h,d,color);
  }
  function sign(label,x,y,z,w,h,bg=accent,fg='#f8faf3'){
    const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*h/w);
    const g=c.getContext('2d');g.fillStyle='#'+bg.toString(16).padStart(6,'0');g.fillRect(0,0,c.width,c.height);
    g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.round(c.height*.56)+'px Arial';
    g.fillText(label,384,c.height*.53,710);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    m.position.set(x*mirror,y,z);room.add(m);return m;
  }
  // Bay opens onto a central resuscitation lane with walkable side wards.
  const floor=box(0,-.07,0,17,.14,14,0xf7faf7);
  floor.material.map=surface('interior_tiles');floor.material.map.repeat.set(5,5);floor.material.bumpMap=floor.material.map;floor.material.bumpScale=.01;
  floor.material.map.needsUpdate=true;
  box(0,-.09,23,60,.16,32,0x697279);
  box(0,1.96,-7,17,4,.15,cream);
  box(0,1.02,-6.9,17,.12,.08,accent);
  for(const side of [-1,1]){
    box(side*8.5,2,0,.15,4,14,cream);
    box(side*8.4,.95,0,.08,.1,14,accent);
    box(side*3.1,1.65,-4.83,.16,3.3,4.35,cream,true);
    box(side*3.1,1.65,1.34,.16,3.3,1.98,cream,true,divider);

    box(side*5.05,2,6.9,6.95,4,.16,cream,false,front);
    box(side*.65,.015,1.2,.045,.012,11.5,accent);
    box(side*1.66,.016,17,.11,.012,20,0xffc74b);
    for(let i=0;i<5;i++){
      box(side*7.1,2.2,9+i*5,.25,4.4,.25,chrome);
      box(side*6.7,4.41,9+i*5,1.2,.14,.51,cream);
      box(side*10,3.5,9+i*5,4,7,4.95,second?0xd6b593:0xd6d5cc);
      box(side*7.96,3.6,9+i*5,.1,2.4,3.8,0x425968);
    }
  }
  const banner=sign('+   EMERGENCY ENTRANCE',0,3.13,7.04,5.2,.62,red);front.add(banner);
  sign('01    EMERGENCY',0,2.91,-6.89,4.3,.66,red);
  sign('02    OBSERVATION',-5.75,2.91,-6.89,4.1,.64);
  sign('03    PHARMACY',5.8,2.91,-6.89,3.7,.64);
  box(5.65,.56,2,4.35,1.12,.78,accent,true,counter);
  box(5.65,1.15,2,4.53,.085,.95,cream,false,counter);
  counter.add(sign('RECEPTION    /    ACCOUNTS',5.65,.75,2.402,3.56,.42));
  box(6.75,1.47,1.95,.71,.42,.09,ink,false,counter);box(6.75,1.29,2,.09,.24,.1,chrome,false,counter);
  for(let i=0;i<3;i++){
    box(5.8,.89+i*.57,-6.49,4.3,.07,.67,chrome,i===0);
    for(let j=0;j<14;j++)box(3.9+j*.29,1.06+i*.57,-6.47,.23,.27+(j%2)*.07,.26,[cream,0x72abaf,0xd7bc88][(i+j)%3]);
  }
  for(const x of [-6.9,-4.7,0]){
    const bed=trolley(room);bed.position.set(x*mirror,0,-3.9);bed.visible=x!==0;
    if(x!==0)blocks.push([x*mirror,-3.9,.76,1.38]);
    box(x+.76,1.29,-4.68,.038,2.52,.038,chrome);
    box(x+.65,2.49,-4.68,.27,.04,.04,chrome);
    box(x+.55,2.24,-4.68,.17,.37,.11,0xd1e6eb);
    box(x-.74,1.65,-4.85,.87,.6,.1,ink);
    sign('⌁⌁╱⌁⌁     78   ♥',x-.74,1.65,-4.789,.8,.46,0x10262d,'#71ffbc');
    box(x-.74,.85,-4.85,.06,1.62,.06,chrome);
  }
  for(let i=0;i<4;i++){
    const x=-7.5+i*.99;
    box(x,.47,3,.93,.17,.69,accent,true);box(x,.87,2.69,.93,.71,.13,accent);
    box(x,.21,3,.12,.42,.52,chrome);
  }
  // Track the pulse during stabilisation and taper it back towards resting.
  const screen=document.createElement('canvas');screen.width=384;screen.height=200;
  const ctx=screen.getContext('2d'),display=new T.CanvasTexture(screen);display.colorSpace=T.SRGBColorSpace;
  const ecg=new T.Mesh(new T.PlaneGeometry(.83,.54),new T.MeshBasicMaterial({map:display}));
  ecg.position.set(-.74*mirror,1.65,-4.78);room.add(ecg);
  let lastTick=-1,pulse=0;
  function monitor(dt,bpm){
    const old=pulse;pulse+=dt*bpm/60;
    if(Math.floor(old)!==Math.floor(pulse))click(1700,.03,.09);
    if(Math.floor(time*12)===lastTick)return;
    lastTick=Math.floor(time*12);
    ctx.fillStyle='#09202a';ctx.fillRect(0,0,384,200);ctx.fillStyle='#78f3ae';
    ctx.font='bold 32px Arial';ctx.fillText('ECG     II',12,42);
    ctx.font='bold 64px Arial';ctx.fillText(String(bpm),246,85);
    ctx.font='bold 27px Arial';ctx.fillText('BPM',269,123);
    ctx.strokeStyle='#70ff96';ctx.lineWidth=5;ctx.beginPath();
    for(let i=0;i<231;i++){
      const q=(i/116+4-pulse%1)%1;
      const peak=(a,w)=>Math.exp(-(((q-a)/w)**2));
      ctx.lineTo(i,124-14*peak(.18,.044)+16*peak(.31,.025)-66*peak(.36,.023)+29*peak(.4,.033)-22*peak(.67,.08));
    }
    ctx.stroke();display.needsUpdate=true;
  }
  box(0,1.91,-6.83,5.6,.23,.1,chrome);
  for(let i=0;i<7;i++)box(i*.64-1.92,1.91,-6.76,.14,.14,.05,[ink,red,cream][i%3]);
  for(const s of [-1,1]){
    box(s*2.62,.46,-6.3,.66,.92,1,accent,true);
    for(let i=0;i<4;i++)box(s*2.62,.18+i*.2,-5.79,.41,.046,.035,chrome);
    box(s*2.62,.94,-6.3,.73,.07,1.06,cream);
  }
  const bed=trolley(room),van=responseVehicle(room,true);
  const staffShadows=Array.from({length:4},()=>shadow());
  const bedShade=shadow();bedShade.scale.set(1.75,1,2.8);
  const vehicleShade=shadow();vehicleShade.scale.set(3.6,1,6.75);
  room.add(...staffShadows,bedShade,vehicleShade);
  for(const x of [-6.9,-4.7]){
    const sh=shadow();sh.scale.set(1.55,1,2.7);sh.position.set(x*mirror,.02,-3.9);room.add(sh);
  }
  // Batch fixed furnishings by finish. Moving trolleys and staff retain their own transforms.
  const fittings=new Map();
  for(const m of [...room.children]){
    if(m.geometry!==cube||m.material.map)continue;
    const key=m.material.color.getHex();
    if(!fittings.has(key))fittings.set(key,[]);
    fittings.get(key).push(m);
  }
  for(const parts of fittings.values()){
    if(parts.length<2)continue;
    const batch=new T.InstancedMesh(cube,parts[0].material,parts.length);
    parts.forEach((m,i)=>{m.updateMatrix();batch.setMatrixAt(i,m.matrix);room.remove(m)});
    room.add(batch);
  }
  const staffList=[8,9,9,6].map((role,i)=>{
    const person=staff(i);person.userData.underCover=true;person.rotation.order="YXZ";uniform(person,role);room.add(person);return person;
  });
  const [doctor,nurse,clerk,porter]=staffList;
  const shade=shadow();room.add(shade);
  let patient,owner;const ward=trolley(room);
  ward.position.set(-4.7*mirror,0,-3.9);
  let hero,id,health,body,time,state,t,notice,until,ride;
  const due=()=>health.care+health.transport;
  const eligible=()=>health.injury>0&&!health.treated;
  function tell(message){notice=message;until=time+3.6}
  function enter(actor,index,transport,casualty){
    hero=actor;id=index;health=life.profile(id).health;body=condition(hero);
    room.add(hero);hero.visible=true;hero.position.set(0,0,5);hero.rotation.set(0,0,0);
    ride=transport;state=ride?'arrival':'walk';time=t=until=0;
    patient=casualty;
    if(patient){owner=patient.parent;room.add(patient);patient.visible=true}
    van.root.visible=ride;van.root.rotation.y=Math.PI;bed.visible=ride;front.visible=ride;
  }
  function zone(){
    const x=hero.position.x*mirror,z=hero.position.z;
    if(state!=='walk')return state;
    if(x>3.3&&z>2.56&&z<4.45)return 'desk';
    if(x>3.35&&z< -3.6)return 'pharmacy';
    if(x< -3.35&&z<-.7)return 'rest';
    if(Math.abs(x)<2.9&&z<-.95)return 'doctor';
    return 'hall';
  }
  function interact(){
    switch(zone()){
      case 'desk':{
        if(!due()){tell(eligible()?'Please see the doctor in Emergency 01.':'Your account is clear.');break}
        const paid=life.payHospital(id);
        tell(paid?'Paid ₦'+paid+' · Balance ₦'+due():'Care is available now. Pay when you can.');break;
      }
      case 'doctor':
        if(eligible()){state='care';bed.visible=true;t=0}
        else tell(health.treated?'Take it easy. Rest in Observation.':'No treatment needed today.');
        break;
      case 'rest':state='resting';t=0;break;
      case 'pharmacy':tell(health.injury?'Walk gently. Sprinting slows your recovery.':'No follow-up needed.');break;
      default:return;
    }
    click(620,.06,.08);
  }
  function clear(x,z){
    if(Math.abs(x)>8.08||Math.abs(z)>6.5)return false;
    if(blocks.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d))return false;
    return ![doctor,nurse,clerk].some(p=>Math.hypot(x-p.position.x,z-p.position.z)<.58);
  }
  function frame(dt,dx,dz,fast){
    time+=dt;t+=dt;
    const p=hero.position,walking=state==='walk',arrival=state==='arrival',rest=state==='resting';
    const active=!walking&&!arrival&&!rest;
    const flow=arrival?T.MathUtils.smoothstep(t,4.7,12):1;
    const z=arrival?7.94-11.84*flow:-3.9;
    bed.position.set(0,0,z);
    if(arrival){
      const old=van.root.position.z;
      van.root.position.set(0,0,9.72+18*(1-Math.min(1,t/4))**2);
      van.update(time,van.root.position.z-old);
      van.open(T.MathUtils.smoothstep(t,3.85,4.72));
      bed.visible=t>=4;hero.visible=bed.visible;front.visible=t<2.4;
      if(t>=12){state='care';t=0;van.root.visible=false}
    }
    if(!walking){
      if(rest)bed.position.set(-6.9*mirror,0,-3.9);
      recline(hero,bed,time);
      if(active){
        monitor(dt,Math.round(77+health.injury*42*(1-T.MathUtils.smoothstep(t,0,8))));
        if(t>=8){
          const fee=life.treat(id,body,ride);
          tell('Stable · Care ₦'+(fee-(ride?35:0))+(ride?' · Ambulance ₦35':''));
          state='walk';bed.visible=false;p.set(0,0,-2);hero.rotation.set(0,Math.PI,0);
        }
      }
      if(rest){
        life.recover(id,body,dt*6,0);
        if(t>=5){life.rest(id);state='walk';p.set(-6.85*mirror,0,-2);hero.rotation.set(0,Math.PI,0);tell('Rested · Stamina restored')}
      }
    }else{
      const length=Math.hypot(dx,dz),speed=Math.min(1,length)*(fast?3.5:2.35)*mobility(body);
      const start=p.clone();
      if(length){
        const n=Math.ceil(speed*dt/.08);
        for(let i=0;i<n;i++){
          const x=p.x+dx*speed*dt/length/n,q=p.z+dz*speed*dt/length/n;
          if(clear(x,p.z))p.x=x;if(clear(p.x,q))p.z=q;
        }
        const a=Math.atan2(-dx,-dz)-hero.rotation.y;
        hero.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-14*dt));
      }
      const pace=p.distanceTo(start)>.0001?speed:0;
      hero.userData.animate(time,pace,dt,pace?'Walk':'Idle');
      if(health.treated)life.recover(id,body,dt,pace);
    }
    ecg.visible=active;
    bedShade.visible=bed.visible;bedShade.position.copy(bed.position);bedShade.position.y=.021;
    vehicleShade.visible=van.root.visible;vehicleShade.position.copy(van.root.position);vehicleShade.position.y=.02;
    shade.visible=walking;shade.position.set(p.x,.02,p.z);
    if(patient?.visible)recline(patient,ward,time);
    const roles=[[.85,-4.1],[-.86,active?-3.5:-1.3+1.3*Math.sin(time*.65)],[5.46,1.17],[0,z+1.3]];
    porter.visible=arrival&&bed.visible;
    staffList.forEach((person,i)=>{
      staffShadows[i].visible=person.visible;
      if(!person.visible)return;
      const [x,q]=roles[i],pos=person.position;
      const old=pos.clone();pos.x=x*mirror;pos.z=i===1?T.MathUtils.damp(pos.z,q,3,dt):q;
      staffShadows[i].position.set(pos.x,.024,pos.z);
      const target=active?bed.position:p;
      const angle=i===3?0:Math.atan2(pos.x-target.x,pos.z-target.z);
      const turn=angle-person.rotation.y;
      person.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-7*dt));
      const moving=i!==2&&pos.distanceTo(old)>dt*.22;
      person.userData.animate(time+i,moving?1.35:0,dt,moving?'Walk':'Idle');
      if(i<2){
        person.rotation.x=active?-.08-.026*Math.sin(time*2+i):0;
        if(active){
          const sign=Math.sign(x*mirror);
          reachFor(person,sign,new T.Vector3(sign*.24,1.14+.04*Math.sin(time*4+i),i?-3.77:-4.1),.72);
          reachFor(person,-sign,new T.Vector3(sign*.28,1.12,i?-3.38:-4.36),.65);
        }
      }
      if(i===3)for(const s of [-1,1])reachFor(person,s,new T.Vector3(s*.3,1,z+.98),1);
    });
    divider.visible=!walking||p.z>.12;counter.visible=!walking||p.z>1.6||p.x*mirror<3;
    lens.aspect=innerWidth/innerHeight;lens.updateProjectionMatrix();
    if(arrival&&t<3.9){
      lens.position.set(4.8,2.35,van.root.position.z-6);lens.lookAt(0,1.3,van.root.position.z);
    }else if(arrival&&t<6.8){
      lens.position.set(1.89,1.97,z-3.7);lens.lookAt(0,1,z);
    }else if(!walking){
      lens.position.set(bed.position.x+(rest?1.36*mirror:2.48),2.47,z+2.66);lens.lookAt(bed.position.x,.97,z-.18);
    }else{
      lens.position.set(p.x*.94,3.14,p.z+3.74);lens.lookAt(p.x,1,p.z-1);
    }
    const status='Recovery '+Math.round(100*(1-health.injury))+'%';
    const action={desk:due()?life.cash>0?'Pay ₦'+Math.min(life.cash,due()):'View balance':'Check in',doctor:eligible()?'Start treatment':'Consult doctor',rest:'Rest for 5s',pharmacy:'Aftercare advice'}[zone()];
    const guide=zone()==='desk'?'Care ₦'+health.care+' · Travel ₦'+health.transport+' · Wallet ₦'+life.cash:
      status+' · '+(due()?'₦'+due()+' due · ':'')+(second?'Reception ←   ·   Ward →':'Ward ←   ·   Reception →');
    return {action:action||'',line:arrival?t<4?'Ambulance · Approaching emergency bay':'Stretcher transfer · Emergency 01':
      active?t<3?'Checking vital signs':'Treatment in progress · '+Math.ceil(8-t)+'s':
      rest?'Observation · '+status:time<until?notice:guide};
  }
  return {room,lens,frame,enter,interact,zone,quiet(){
    hero.removeFromParent();
    if(patient){owner.add(patient);patient.visible=false;patient=null}
  },busy:()=>state!=='walk'};
}
