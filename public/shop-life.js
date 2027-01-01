import {palmPosition,turnWrist} from './hands.js';
import * as T from '/three.module.js';
import {setTask} from './daily.js';
import {centerX,shoreZ,deck,mart,venues,records,openAt} from './quay.mjs';

const smooth=T.MathUtils.smoothstep;
const point=(x,y,z)=>new T.Vector3(centerX+x,deck+y,shoreZ+z);
const box=new T.BoxGeometry(),disc=new T.CylinderGeometry(.5,.5,1,18);
function piece(parent,x,y,z,w,h,d,color,geo=box){
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.72}));
  mesh.scale.set(w,h,d);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function goods(kind,index){
  const group=new T.Group();
  if(kind==='vinyl'){
    piece(group,0,0,0,.031,.31,.31,0xc75730);
    piece(group,-.018,0,0,.233,.008,.233,0x201c22,disc).rotation.z=Math.PI/2;
    piece(group,-.024,0,0,.073,.009,.073,0xffc457,disc).rotation.z=Math.PI/2;
  }else if(kind==='cloth'){
    for(let i=0;i<3;i++)piece(group,0,i*.037,0,.21,.036,.28,[0x304682,0xe4b961,0x455aa4][i]);
  }else if(kind==='food'){
    piece(group,0,0,0,.212,.18,.135,index%2?0xebbb61:0xbb5025);
    piece(group,0,.013,0,.215,.075,.137,0xf4e5c2);
    piece(group,0,.096,0,.19,.015,.12,0x563221);
  }
  return group;
}
function note(){
  const g=new T.Group();
  piece(g,0,0,0,.154,.006,.077,0x8dc9a1);
  piece(g,-.05,.004,0,.012,.002,.076,0x326657);
  piece(g,.021,.004,0,.044,.002,.044,0xe5d697,disc);
  return g;
}
function face(actor,yaw,dt){
  const diff=yaw-actor.rotation.y;
  actor.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-8*dt));
}
function phase(p,state){
  p.state=state;p.t=0;
}

// Each counter owns a single ordered line. Only its head can exchange cash.
// The shopping loop never touches player funds or owned shop stock.
export function shopLife(scene,resident,locals,blocked){
  const stores=new Map(),customers=[];
  function add(index,name,site,kind,x,z,delay=0){
    const kitchen=site===venues[0],wide=venues.includes(site);
    if(!stores.has(site)){
      const clerk=locals.find(p=>p.shop===site&&!p.diner);
      clerk.pace=1.04;
      const till=wide?26.62:48.35,lane=site.x+(kitchen?-1.14:site===records?.84:site===mart?1.83:1.41);
      stores.set(site,{site,clerk,lane,till,line:[],alarm:0,origin:clerk.avatar.position.clone()});
    }
    const store=stores.get(site),start=wide?21.14:41.17;
    const p=resident(index,site.x+x,z,name,'');
    const item=goods(kind,index),cash=note();
    scene.add(item,cash);item.visible=cash.visible=false;
    const shelf=point(site.x+(kind==='cloth'?4.09:kind==='vinyl'?3.21:3.12),
      kind==='cloth'?1.10:kind==='vinyl'?1.41:1.37,z);
    item.position.copy(shelf);
    Object.assign(p,{shop:site,store,contact:true,customer:true,kind,item,cash,shelf,start,
      seat:kitchen,stages:true,purchases:0,initialDelay:delay,delay,state:'browse',t:0,
      pace:1.04+.054*(index%5),side:index%2?1:-1});
    p.avatar.rotation.y=kind==='food'||kind==='cloth'||kind==='vinyl'?-Math.PI/2:Math.PI;
    customers.push(p);
  }
  add(55,'Yemi',mart,'food',2.56,45.698);
  add(59,'Bola',mart,'food',2.56,43,.55);
  add(56,'Titi',venues[0],'meal',-1.34,22.12);
  add(60,'Kola',records,'vinyl',2.54,44.2);
  add(61,'Amara',venues[1],'cloth',3.55,23.72);
  add(62,'Deji',venues[2],'bank',3.87,23);
  const seated=p=>p.state==='sit'||p.diner;
  const hasItem=p=>p.kind!=='meal'&&p.kind!=='bank';
  function walk(p,target,dt,player,seat=false){
    const a=p.avatar,h=a.position,dx=target.x-h.x,dz=target.z-h.z,dist=Math.hypot(dx,dz);
    if(dist<.035){p.speed=0;return true;}
    face(a,Math.atan2(-dx,-dz),dt);
    const speed=Math.min(p.pace,Math.sqrt(4*dist),p.speed+dt*3.4,dist/dt);
    const x=h.x+dx*speed*dt/dist,z=h.z+dz*speed*dt/dist;
    if((!seat&&blocked(x,z,.287))||Math.hypot(player.x-x,player.z-z)<.72||
      customers.some(o=>o!==p&&o.shop===p.shop&&Math.hypot(o.avatar.position.x-x,o.avatar.position.z-z)<.71)){
      p.speed=0;return false;
    }
    h.set(x,deck,z);p.speed=speed;return false;
  }
  function startSale(p){
    const line=p.store.line;
    if(!line.includes(p))line.push(p);
    phase(p,'queue');
  }
  function step(p,dt,player){
    const {store,shop,avatar:a,kind}=p,{line,till,lane,clerk}=store;
    const t=p.t+=dt;
    const go=(x,z,next,seat=false)=>{
      if(walk(p,point(x,0,z),dt,player,seat))phase(p,next);
    };
    const plan={kind:'shop',stock:kind,start:0,carry:p.carry?1:0};
    if(p.state==='browse'){
      const scan=hasItem(p);
      face(a,scan||kind==='bank'?-Math.PI/2:Math.PI,dt);
      if(scan){
        const u=Math.max(0,t-p.delay);
        plan.shelf=p.shelf;plan.pick=smooth(u,.58,1.24)*(1-smooth(u,1.43,2.12));
        plan.inspect=smooth(u,1.4,2.18)*(1-smooth(u,3.22,3.94));
        plan.carry=smooth(u,.55,1.2);
        p.carry=u>=1.29;
        if(u>4.12)startSale(p);
      }else if(t>1.24)startSale(p);
    }else if(p.state==='queue'){
      const rank=line.indexOf(p);
      const spot=point(lane,0,till-.87-rank*1.02);
      if(walk(p,spot,dt,player)){
        face(a,Math.PI,dt);
        plan.wait=true;
        if(!rank&&clerk.avatar.position.distanceTo(point(lane,0,till+.87))<.08)phase(p,'pay');
      }
    }else if(p.state==='pay'){
      face(a,Math.PI,dt);
      plan.pay=smooth(t,.17,.94)*(1-smooth(t,1.21,1.84));
      plan.till=point(lane+.16,1.055,till);
      if(t>=1.18&&!p.paid){p.paid=true;p.purchases++;}
      if(t>=2.82)phase(p,'clear');
    }else if(p.state==='clear'){
      // Clear the till sideways before releasing the next customer.
      const side=p.seat?-3.43:shop===mart?.88:.91;
      if(walk(p,point(shop.x+side,0,till-(shop===mart?.9:1.83)),dt,player)){
        line.shift();phase(p,p.seat?'table':'leave');
      }
    }else if(p.state==='table'){
      go(-3.47,23.7,'lower');
    }else if(p.state==='lower'){
      if(walk(p,point(-4.72,0,23.7),dt,player,true))phase(p,'sit');
    }else if(p.state==='sit'){
      face(a,0,dt);
      const rise=1-smooth(t,.25,1.52)+smooth(t,8.14,9.47);
      setTask(a,{kind:t>1.6&&t<7.6?'eat':null,seated:true,rise,start:1.6,end:7.6},t);
      if(t>9.55)phase(p,'stand');
      return;
    }else if(p.state==='stand'){
      go(-3.49,23.7,'leave',true);
    }else if(p.state==='leave'){
      go(shop.x+(p.seat?-1.32:.91),p.start,'rest');
    }else if(p.state==='rest'){
      plan.carry*=1-smooth(t,.06,.73);
      if(t>.78){p.carry=p.paid=false;phase(p,'return');}
    }else if(p.state==='return'){
      go(p.x-centerX,p.start,'aisle');
    }else if(p.state==='aisle'){
      go(p.x-centerX,p.z-shoreZ,'browse');
    }
    setTask(a,plan,t);
  }
  function alert(point,level=1){
    for(const s of stores.values()){
      const z=point.z-shoreZ,x=point.x-centerX-s.site.x;
      const wide=venues.includes(s.site);
      if(Math.abs(x)>(wide?6.9:4.42)||z<(wide?19.75:39.75)||z>(wide?31:52))continue;
      s.source=point.clone();
      s.duration=Math.max((s.duration||0)-s.alarm,level>1?4.8:2.95);
      s.alarm=0;
    }
  }
  function alarmPose(p,s){
    const t=s.alarm-.07-.043*(Math.floor(p.phase*13)%6);
    if(t<=0)return;
    const a=p.avatar,dist=a.position.distanceTo(s.source);
    const flinch=(dist<4?1:.63)*smooth(t,0,.2)*(1-smooth(t,.54,s.duration-.42));
    const dx=a.position.x-s.source.x,dz=a.position.z-s.source.z;
    const angle=Math.atan2(dx,dz)-a.rotation.y;
    const rise=p.avatar.userData.daily?.rise??0;
    setTask(a,{kind:'shop',stock:p.kind,start:0,seated:seated(p),rise,carry:p.carry?1:0,flinch,
      look:Math.atan2(Math.sin(angle),Math.cos(angle)),side:p.side||1},t);
  }
  function cooperate(s,dt,player){
    const {clerk:c,incident:event,till,site}=s,t=event.time;
    s.source=event.source;s.alarm=t;s.duration=t+3;
    for(const p of locals){
      if(p.shop!==site||p===c)continue;
      p.speed=0;
      if(p===event.witness&&t>1&&t<8.5&&!seated(p)){
        setTask(p.avatar,{kind:'phone',start:0,end:7.5},t-1);
      }else if(!seated(p)&&t>1.2&&!p.carry){
        const h=p.avatar.position;
        face(p.avatar,Math.atan2(h.x-event.source.x,h.z-event.source.z),dt);
        setTask(p.avatar,{kind:'shop',start:0,raised:.72+.08*Math.sin(t+p.phase),flinch:.22},t);
      }else alarmPose(p,s);
    }
    const x=site.x;
    if(t>1&&!event.abort)walk(c,point(x,0,till+.87),dt,player);
    else c.speed=0;
    if(!c.speed)face(c.avatar,0,dt);
    const pass=event.abort?0:smooth(t,2.6,3.26)*(1-smooth(t,4.05,4.64));
    const target=point(x-.16,1.02,till+.32-.55*smooth(t,3.25,4));
    event.target=target;
    setTask(c.avatar,{kind:'shop',start:0,raised:smooth(t,.14,.61)*(1-pass),
      receive:pass,till:target,flinch:.38*smooth(t,.04,.24)*(1-smooth(t,.3,.8))},t);
  }
  const bundle=note();
  bundle.scale.set(1.25,4,1.25);bundle.visible=false;scene.add(bundle);
  function update(dt,minute,player,near){
    for(const s of stores.values()){
      const {clerk:c,line,site,lane,till}=s;
      const active=near&&openAt(site,minute)&&Math.abs(player.x-centerX-site.x)<32&&Math.abs(player.z-shoreZ-till)<32;
      s.active=active;
      if(!active||s.evacuating)continue;
      if(s.incident){cooperate(s,dt,player);continue;}
      if(s.duration){
        c.speed=0;
        s.alarm+=dt;
        if(s.alarm<s.duration){
          for(const p of locals)if(p.shop===site){alarmPose(p,s);if(p.customer){p.speed=0;}}
          continue;
        }
        s.duration=0;
      }
      if(s.outage||s.history?.until>Date.now()){
        c.speed=0;
        for(const p of locals)if(p.shop===site&&!p.diner){
          p.speed=0;
          p.watchTime=(p.watchTime||0)+dt;
          if(!seated(p)){
            const x=s.outage?centerX+site.x:player.x,z=s.outage?shoreZ+20:player.z;
            face(p.avatar,Math.atan2(p.avatar.position.x-x,p.avatar.position.z-z),dt*.4);
          }
          setTask(p.avatar,{kind:'shop',stock:p.kind,start:0,wait:true,seated:seated(p),carry:p.carry?1:0},p.watchTime);
        }
        continue;
      }
      for(const p of customers)if(p.shop===site)step(p,dt,player);
      const head=line[0],a=c.avatar;
      const target=head?point(lane,0,till+.87):s.origin;
      walk(c,target,dt,player);
      if(!c.speed)face(a,0,dt);
      const t=head?.state==='pay'?head.t:0;
      setTask(a,head?{kind:'shop',start:0,wait:true,receive:smooth(t,.59,1.15)*(1-smooth(t,1.38,2.09)),
        till:point(lane+.16,1.055,till)}:null,t);
    }
  }
  function display(){
    bundle.visible=false;
    for(const s of stores.values()){
      const e=s.incident;
      if(e&&s.active&&!e.abort&&e.target&&e.time>3.1&&!e.paid){
        bundle.visible=true;bundle.position.copy(e.target);
      }
    }
    for(const p of customers){
      const {item,cash,avatar:a,store:s}=p;
      if(!s.active||s.evacuating||s.outage){item.visible=cash.visible=false;continue;}
      item.visible=hasItem(p)&&(!p.carry||a.visible);
      if(p.carry&&a.visible){
        const vinyl=p.kind==='vinyl';
        const mode=vinyl?'sleeve':'support';
        item.quaternion.copy(a.quaternion);
        if(p.state==='browse')item.rotateX(.21*Math.sin(3*p.t));
        const wrist=p.wrist??=a.getObjectByName('wristR');
        if(wrist){
          // Keep the box on the palm, or pinch the lower edge of a record.
          const pose=item.quaternion.clone();
          if(!vinyl)pose.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-Math.PI/2));
          pose.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2));
          turnWrist(wrist,pose);
        }
        if(!palmPosition(a,1,mode,item.position))item.position.copy(a.position).add(new T.Vector3(0,1,0));
        if(vinyl)item.translateY(.114);
        else item.translateY(p.kind==='cloth'?.021:.095);
      }else{item.position.copy(p.shelf);item.rotation.set(0,0,0);}
      // An interruption freezes the exchange. A note already on the counter stays there.
      cash.visible=!(s.history?.until>Date.now())&&!s.incident&&a.visible&&p.state==='pay'&&p.t>.12&&p.t<2.16;
      if(cash.visible){
        const hand=p.t<1.18?a:s.clerk.avatar;
        // The thumb presses the note onto the index finger. Lay it
        // flat as the cashier takes over at the counter.
        const wrist=hand.getObjectByName('wristL');
        const pose=hand.quaternion.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,-Math.PI/2,'ZXY')));
        if(wrist)turnWrist(wrist,pose);
        if(!palmPosition(hand,-1,'pinch',cash.position))wrist?.getWorldPosition(cash.position);
        const transfer=smooth(p.t,.72,1.02)*(1-smooth(p.t,1.31,1.7));
        cash.position.lerp(point(s.lane+.16,1.002,s.till),transfer);
        cash.quaternion.copy(hand.quaternion).slerp(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),.2),transfer);
      }
    }
  }
  function hide(){
    bundle.visible=false;
    for(const p of customers)p.item.visible=p.cash.visible=false;
  }
  function reset(){
    hide();
    for(const s of stores.values()){
      s.line.length=0;s.duration=0;
      s.clerk.avatar.position.copy(s.origin);s.clerk.speed=0;
      s.clerk.avatar.rotation.y=0;setTask(s.clerk.avatar,null,0);
    }
    for(const p of customers){
      phase(p,'browse');p.speed=p.purchases=0;p.paid=p.carry=false;
      p.avatar.position.set(p.x,deck,p.z);p.cash.visible=false;
      p.avatar.rotation.y=p.seat?Math.PI:-Math.PI/2;
      setTask(p.avatar,null,0);
    }
  }
  reset();
  return {update,display,hide,alert,reset,customers,stores};
}
