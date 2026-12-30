import {stage,report,pending} from './public-works.mjs';
import * as T from '/three.module.js';
import {centerX,shoreZ,deck} from './quay.mjs';
import {wind,gust} from './breeze.mjs';
import {uniform} from './uniform.js';
import {setTask} from './daily.js';
import {reachFor} from './lead-character.js';
import {walk,face} from './fire-service.js';
import {floodScene} from './flood-scene.js';
import {stormState,basin,fill,smooth,advanceStorm,quayGrade,streetGrade,wade,passage,treeBlocks} from './flood.mjs';

const world=({x,z})=>new T.Vector3(centerX+x,deck,shoreZ+z);
const local=p=>({x:p.x-centerX,z:p.z-shoreZ});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const pump=world({x:-2.68,z:16.5}),shelter=world({x:-6.85,z:17.2});
const panel=world({x:10.76,z:12.36});
const base=world({x:-14,z:17.5});
const reach=(p,place,d)=>Math.abs(p.y-deck)<1.75&&dist(p,place)<d;

export function floodService({scene,quay,orders,saveOrders,pose,worker,shadow,notice,sound,stumble}){
  const road=pose&&{yaw:pose.yaw,x:pose.x-1.3*Math.cos(pose.yaw),z:pose.z+1.3*Math.sin(pose.yaw)};
  const street=basin(),art=floodScene(scene,road);
  let e,crew,clock=0,wet=0,cooldown=0,splash=0;
  const near=p=>Math.abs(p.x-centerX)<39&&p.z>shoreZ-10&&p.z<shoreZ+33;
  const low=(x,z)=>e&&z>=0&&z<17?Math.max(0,e.level-quayGrade(x,z)):0;
  function streetDepth(p){
    if(!road||street.level<.002||p.y>1.2)return 0;
    const dx=p.x-road.x,dz=p.z-road.z;
    if(Math.abs(dx)>21||Math.abs(dz)>21)return 0;
    const c=Math.cos(road.yaw),s=Math.sin(road.yaw);
    return Math.max(0,street.level-streetGrade(c*dx-s*dz,s*dx+c*dz));
  }
  const depth=p=>e&&near(p)&&p.y<deck+1.3?low(p.x-centerX,p.z-shoreZ):streetDepth(p);
  function trip(off){
    for(const room of quay.shops.rooms)if(room.z===20){
      room.outage=off;
      const store=quay.commerce.stores.get(room.v);
      if(store)store.outage=off;
    }
  }
  function route(a,b){
    // Reserve the crown's projected landing zone even during the warning.
    const free=(x,z)=>!treeBlocks(x,z,.32)&&quay.routeClear(centerX+x,shoreZ+z,.27);
    const start=local(a),goal=local(b);
    const risk=(x,z)=>low(x,z)+.055*Math.max(0,10-z);
    let path=passage(start,goal,free,risk);
    // A pedestrian already inside the projected impact zone must be
    // able to step out before it closes, even if surrounded by reserved cells.
    if(!path.length&&e.fall<.78){
      path=passage(start,goal,(x,z)=>quay.routeClear(centerX+x,shoreZ+z,.24),
        (x,z)=>risk(x,z)+(treeBlocks(x,z,.32)?2:0));
    }
    return path.map(world);
  }
  function begin(manual=false){
    if(e||pending(orders,"quay"))return false;
    quay.stormDamage(0);
    if(!crew){
      crew=worker();
      uniform(crew,11);
      const shade=shadow(.85,1.15,.61);shade.position.y=.03;crew.add(shade);
      scene.add(crew);
    }
    crew.position.copy(base);crew.rotation.set(0,0,0);crew.visible=false;
    e={...stormState(),manual,people:[],out:0,actionTime:0,stage:'mobilise',path:[],countdown:0};
    const group=quay.locals.filter(p=>p.route||p.name==='Kunle');
    const spots=[[-2.8,17.65],[-1.65,16.3],[-.64,17.5],[.42,16.32],[1.56,17.56],[2.7,16.35],[2.9,17.8]];
    // Preserve left-to-right ordering so the crowd fans out at the tent.
    group.sort((a,b)=>a.avatar.position.x-b.avatar.position.x);
    for(const [i,p] of group.entries()){
      const a=p.avatar,home=a.position.clone(),vendor=p.name==='Kunle';
      const [x,z]=spots[i],dest=world({x:x-6.85,z});
      const threatened=treeBlocks(home.x-centerX,home.z-shoreZ,.65);
      const person={p,home,dest,yaw:a.rotation.y,vendor,delay:threatened?.12:1.5+i*.63,path:[],index:i};
      if(vendor)e.vendor=person;
      e.people.push(person);
      setTask(a,null,0);p.evacuating=true;p.speed=0;
    }
    notice('Flash flood warning · Move inland from the jetty',3.5);
    sound(740,.21,1.3);
    return true;
  }
  function finish(reset=false){
    if(e){
      for(const n of e.people){
        n.p.evacuating=false;n.p.speed=0;
        if(reset||n.vendor){
          n.p.avatar.position.copy(n.home);n.p.avatar.rotation.y=n.yaw;
        }else{n.p.next=0;n.p.wait=.2}
        setTask(n.p.avatar,null,0);
      }
      crew.visible=false;trip(false);
      if(!reset&&e.isolated)notice("Public works notified · Track repairs on the map",4);
      e=null;wet=0;cooldown=180;
    }
    if(reset){
      wet=0;cooldown=0;clock=0;street.runoff=street.level=0;
    }
    restoreSite();
  }
  function restoreSite(){
    if(e)return;
    const q=stage(orders,'quay');
    quay.stormDamage(q===0||q===1?1:0,q);
  }
  restoreSite();
  function action(p){
    if(!e||!near(p)||e.cleared)return '';
    if(!e.called&&e.stage==='mobilise')return 'Call 112';
    if(!e.pumping&&e.age>=16&&reach(p,pump,2.65))return 'Start pump';
    if(!e.guided&&!e.safe&&reach(p,shelter,5.8))return 'Guide to shelter';
    return '';
  }
  function help(p){
    const label=action(p);
    if(!label)return false;
    if(label==='Call 112'){
      e.called=true;notice('112 · Rescue team sent to the fish stall',3.2);
    }else if(label==='Guide to shelter'){
      e.guided=true;notice('Calling residents towards the green shelter',3);
    }else{
      e.pumping=true;notice('Pump 04 running · Drainage increasing',3);
    }
    sound(1020,.18,.24);return true;
  }
  function evacuate(dt){
    for(const n of e.people){
      const {p,vendor,dest}=n,a=p.avatar;
      if(e.returning){
        if(!n.back){
          n.back=true;setTask(a,null,0);
          const goal=treeBlocks(n.home.x-centerX,n.home.z-shoreZ,.34)?world({x:7,z:9}):n.home;
          n.path=route(a.position,goal);
        }
      }else if(n.done){
        p.speed=0;
        const watch=n.index%3===0?panel:n.index%3===1?pump:crew.position;
        face(a,watch,dt);
        const call=(e.age+p.phase)%24;
        setTask(a,n.index%3===1&&call<6?{kind:'phone',start:0,end:6}:null,call);
        continue;
      }else if(vendor&&!e.assisted){
        face(a,shelter,dt);
        setTask(a,{kind:'shop',start:0,raised:.88,flinch:.35},e.age);continue;
      }else if(e.age<(e.called?n.delay*.52:n.delay))continue;
      if(!n.started){
        n.path=route(a.position,dest);
        if(!n.path.length)continue;
        n.started=true;setTask(a,null,0);
      }
      const speed=(e.returning?1.56:vendor?1.64:e.guided?3.22:2.47)*wade(depth(a.position));
      // Avoid crowding the person ahead without deadlocking at a crossing.
      const wait=!e.returning&&n.path.length&&e.people.some(other=>other!==n&&!other.done&&
        other.started&&other.path.length<n.path.length&&dist(other.p.avatar.position,a.position)<.68);
      p.speed=wait?0:walk(a,n.path,speed,dt);
      if(!n.path.length){
        if(!n.done){n.done=true;p.speed=0;e.out++}
        if(!e.returning)face(a,pump,dt);
      }
    }
    e.safe=e.out===e.people.length;
  }
  function send(stage,goal){
    const path=route(crew.position,goal);
    if(!path.length)return;
    e.stage=stage;e.path=path;
  }
  function operate(dt){
    if(e.stage==='mobilise'){
      if(e.age<(e.called?2.5:8))return;
      crew.visible=true;
      send('search',e.vendor.home.clone().add(new T.Vector3(-.88,0,-.27)));
    }
    const pace=e.stage==='escort'?1.74:2.91;
    const speed=walk(crew,e.path,pace*wade(depth(crew.position)),dt);
    crew.userData.animate?.(e.age,speed,dt,speed>2.3?'Run':speed?'Walk':'Idle');
    if(e.path.length)return;
    if(e.stage==='search'){
      face(crew,e.vendor.home,dt);
      e.actionTime+=dt;
      if(e.actionTime>1.1){
        e.assisted=true;
        send('escort',world({x:e.vendor.dest.x+.55-centerX,z:15.1}));
      }
    }else if(e.stage==='escort'){
      face(crew,e.vendor.p.avatar.position,dt);
      if(e.safe)send('drain',world({x:-2.45,z:15.42}));
    }else if(e.stage==='drain'){
      face(crew,pump,dt);
      if(!e.pumping){
        const grip=pump.clone();grip.z-=.44;grip.y+=1;
        reachFor(crew,1,grip,.93);
        e.countdown+=dt;
        if(e.countdown>1.6){e.pumping=true;notice('Rescue crew started Pump 04',2.8)}
      }
      if(e.cleared)send('repair',world({x:10.05,z:12.45}));
    }else if(e.stage==='repair'){
      e.technician=true;
      face(crew,panel,dt);
      const grip=panel.clone();grip.x-=.21;grip.y+=1.2+.09*Math.sin(e.age*4);
      reachFor(crew,-1,grip,.96);
      if(e.grid){
        e.returning=true;
        notice('Backup power on · Market reopening',3);
        send('return',base);
      }
    }else if(e.stage==='return'&&e.people.every(n=>n.back&&!n.path.length)){
      finish();
    }
  }
  function avoidImpact(p,dt){
    // Move a trapped player towards a clear edge over several simulation
    // steps. Solid planters, the pump and the landing never become passable.
    const {x,z}=local(p);
    if(!treeBlocks(x,z,.37)||Math.abs(p.y-deck)>1.6)return;
    if(!e.escape){
      let best=Infinity;
      for(let i=0;i<20;i++){
        const a=i*Math.PI/10;
        for(let r=.15;r<=3;r+=.15){
          const dx=r*Math.cos(a),dz=r*Math.sin(a);
          if(!quay.stands(p.x+dx,p.z+dz,.32,true))break;
          if(!treeBlocks(x+dx,z+dz,.44)&&r<best){
            e.escape={x:p.x+dx,z:p.z+dz};best=r;break;
          }
        }
      }
      if(e.escape)stumble?.();
    }
    if(!e.escape)return;
    const f=Math.min(1,dt*4.7/Math.max(.01,dist(p,e.escape)));
    p.x+=(e.escape.x-p.x)*f;p.z+=(e.escape.z-p.z)*f;
  }
  function tick(dt,t,p,speed,rain,available){
    clock+=dt;
    if(clock<1/30)return;
    dt=clock;clock=0;
    // The inland drain can cope with light rain. A full downpour overloads it.
    // The replacement catch basin has more capacity during the next downpour.
    fill(street,dt,rain,stage(orders,'road')===5?.026:.021);
    if(road&&street.level>.115&&report(orders,'road'))saveOrders();
    street.level=Math.min(.285,street.level);
    cooldown=Math.max(0,cooldown-dt);
    if(!e&&available&&!pending(orders,'quay')&&near(p)&&!cooldown){
      wet=Math.max(0,wet+dt*(rain>.83?1:-.75));
      if(wet>=21)begin();
    }else wet=0;
    if(e){
      const grid=e.grid,fall=e.fall;
      const gustLoad=Math.hypot(...wind.flow.value)*gust(centerX+11,shoreZ+16,t);
      advanceStorm(e,dt,rain,Math.max(gustLoad,e.manual?3.6:0));
      if(e.fall!==fall)quay.stormDamage(e.fall);
      if(e.fall>.67&&e.fall<1)avoidImpact(p,dt);
      if(!fall&&e.fall){notice('Palm coming down · Keep away from the mast',2.7);sound(270,.45,1.8)}
      if(grid!==e.grid){
        trip(!e.grid);
        if(!e.grid){if(report(orders,"quay"))saveOrders();notice('Feeder damaged · Waterfront power off',2.8);sound(155,.65,1.15);sound(2100,.3,.32)}
      }
      evacuate(dt);operate(dt);
    }
    const wetFeet=depth(p);
    if(wetFeet>.04&&speed>.35&&(splash-=dt)<0){
      splash=Math.max(.26,.68-speed*.085);
      sound(1550,.06+Math.min(.23,speed*wetFeet*.15),.32);
    }
    art.draw(e,street.level,t,p,speed,rain,e?-1:stage(orders,"quay"),crew);
  }
  return {tick,begin,restoreSite,reset:()=>finish(true),depth,streetDepth,action,help,near,pump,shelter,road,
    get active(){return e},get crew(){return crew},get street(){return street},
    get squall(){return e?.manual?1-smooth((e.age-32)/16):0}};
}
