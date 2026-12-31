import * as T from '/three.module.js';
import {ignite,burn,exposure,inhale,strongest,escapeRoute} from '/fire.mjs';
import {centerX,shoreZ,deck,venues} from '/quay.mjs';
import {responseVehicle} from '/response.js';
import {fireEffects} from '/fire-effects.js';
import {uniform} from '/uniform.js';
import {reachFor} from '/lead-character.js';
import {setTask} from '/daily.js';
import {wind} from '/breeze.mjs';
import {condition} from '/condition.mjs';

const point=(x,y,z)=>new T.Vector3(x,y,z);
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function face(actor,p,dt){
  const h=actor.position,angle=Math.atan2(h.x-p.x,h.z-p.z)-actor.rotation.y;
  actor.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*10));
}
export function walk(a,path,speed,dt){
  let left=speed*dt;
  while(path.length&&left>0){
    const p=path[0],h=a.position,d=gap(p,h);
    if(d>.04)face(a,p,dt);
    if(d<=left){h.x=p.x;h.z=p.z;left-=d;path.shift()}
    else{h.x+=(p.x-h.x)*left/d;h.z+=(p.z-h.z)*left/d;left=0}
  }
  return speed-left/dt;
}
const waypoint=p=>({x:p.x,z:p.z});

export function fireService({scene,quay,worker,notice,siren,sound,free,shadow}){
  let event,engine,effects,crew;
  function prepare(){
    if(engine)return;
    engine=responseVehicle(scene,false,true);effects=fireEffects(scene);
    const shade=shadow(3.7,6.9,.72);shade.position.y=.043;engine.root.add(shade);
    crew=[0,1].map(i=>{
      const person=worker(i);uniform(person,10);
      const s=shadow(.94,1.14,.61);s.position.y=.035;person.add(s);
      person.visible=false;scene.add(person);return person;
    });
  }
  function start(fire,source,stop,bearing,extra){
    prepare();
    event={fire,source,stop,bearing,people:[],phase:'Alarm raised',breath:{timer:0,dose:0},
      called:false,cue:0,out:0,alarm:0,...extra};
    notice(fire.inside?extra.site.name+' · Fire alarm':'Vehicle fire · Stay clear',3);
  }
  function alertShop(site=venues[0]){
    const store=quay.commerce.stores.get(site);
    if(event||!store||store.incident)return false;
    const room=quay.shops.rooms.find(q=>q.v===site);
    const x=centerX+site.x,z=shoreZ+20;
    // Follow the range, counter and adjoining tables or the display racks.
    const layout=site===venues[0]?
      [[.6,1.49,6.62],[2.24,1.42,6.62],[-1.38,.99,6.62],[4.72,.89,6.1],[4.72,.49,5.1],[4.72,.89,2.7]]:
      [[5,1.69,5.5],[5,1.69,3],[5,1.69,7.5],[2.92,1,6.62],[.85,1,6.62],[-1.16,1,6.62]];
    const f=ignite(layout.map(([a,y,b])=>[x+a,deck+y,z+b]),true);
    const door=point(x,deck,z),gate=point(x-.54,deck+.06,z-1);
    f.door=door;
    start(f,door,point(x-6,deck,z-5.8),-Math.PI/2,{site,room,store,gate,oldLight:room.light});
    room.response=true;room.shutter.visible=false;room.light=false;
    store.evacuating=true;
    const people=quay.locals.filter(p=>p.shop===site&&!p.offDuty);
    for(const [i,p] of people.entries()){
      const a=p.avatar;
      const wait=.35+i*.32+(p.diner?.75:0);
      const exit=point(x+.45+(i%2)*.62,deck,z-1.5);
      const home=a.position.clone(),yaw=a.rotation.y;
      const dest=point(x+3.4+i*1.06,deck,z-3.7-(i%2)*.81);
      const route=(x,z)=>quay.routeClear(x,z,.235);
      const path=escapeRoute(home,exit,route,(x,z)=>gap({x,z},f.cells[0])<1.65);
      if(!path.length)path.push(...escapeRoute(home,exit,route));
      if(!path.length){reset();return false}
      path.push(waypoint(dest));
      event.people.push({p,home,yaw,wait,path,back:[...path].reverse().concat(waypoint(home)),
        assisted:p===store.clerk,dest});
      p.evacuating=true;p.speed=0;
      setTask(a,{kind:'shop',start:0,flinch:.8,seated:p.diner||p.state==='sit',rise:0},0);
    }
    return true;
  }
  function vehicle(record,side){
    if(event)return false;
    const car=record.car,origin=car.position.clone(),angle=car.rotation.y;
    const offset=(d,s=0,h=0)=>point(s,h,-d).applyAxisAngle(point(0,1,0),angle).add(origin);
    const points=[1.72,.51,-.89,-1.93].map((d,i)=>offset(d,0,i===1||i===2?1.2:.84).toArray());
    start(ignite(points,false),origin,offset(8.8),angle+Math.PI,{record,side,gate:offset(5.6,-side,.06),offset,checking:0});
    return true;
  }
  function reset(){
    if(!event)return;
    const {store,room,people,oldLight}=event;
    if(store){
      store.evacuating=false;room.response=false;room.light=oldLight;
      for(const {p,home,yaw} of people){
        p.avatar.position.copy(home);p.avatar.rotation.y=yaw;
        p.speed=0;p.evacuating=false;setTask(p.avatar,null,0);
      }
    }
    effects.hide();engine.root.visible=false;
    if(event.record)event.record.car.userData.door?.(event.side,0);
    for(const a of crew){a.visible=false;a.rotation.x=0}
    event=null;
  }
  function action(pos){
    if(!event||gap(pos,event.source)>28||event.packing||Math.abs(pos.y-event.source.y)>2)return '';
    if(!event.called&&!event.arriving)return 'Call 112';
    if(event.store&&!event.guided&&!event.rescued&&
      pos.z<event.source.z&&gap(pos,event.source)<5.7)return 'Guide people out';
    return '';
  }
  function help(pos){
    const label=action(pos);
    if(!label)return false;
    if(label==='Call 112'){
      event.called=true;
      notice('112 · Location confirmed. Fire crew responding.',3);
    }else{
      event.guided=true;
      notice('Calling to the people inside · Keep the doorway clear',3);
    }
    sound(1010,.11,.15);return true;
  }
  function moveEngine(e,dt,player){
    const {fire:f,stop,bearing}=e,root=engine.root;
    const place=d=>point(stop.x+d*Math.sin(bearing),stop.y,stop.z+d*Math.cos(bearing));
    const clear=d=>{
      const p=place(d);
      return free(p,bearing,root,f.inside)&&gap(p,player)>3.08;
    };
    if(!e.arriving){
      if(f.age<(e.called?2.5:6.2))return;
      e.arriving=true;e.phase='Engine approaching';
      root.rotation.y=bearing;
      // Pick a continuous clear stretch. If blocked, stage further up the road.
      let longest=0;
      for(let i=0,span=0;i<=26;i++){
        span=clear(i)?span+1:0;
        if(span>longest){longest=span;e.from=i;e.end=i-span+1}
        if(span>=16&&e.end===0)break;
      }
      if(!longest){
        e.end=e.from=0;e.offsite=true;
      }
      e.distance=e.from;root.position.copy(place(e.from));root.visible=!e.offsite;
    }
    if(!e.arrived){
      if((e.cue-=dt)<=0){e.cue=.96;if(root.visible)siren(root.position)}
      const remaining=e.distance-e.end;
      const move=Math.min(remaining,dt*Math.min(7.1,Math.sqrt(9*remaining)));
      if(move&&!clear(e.distance-move)){
        e.hold=(e.hold||0)+dt;
        engine.update(f.age,0);
        if(e.hold<2)return;
        e.end=e.distance;
      }else{
        e.distance-=move;root.position.copy(place(e.distance));engine.update(f.age,move);
      }
      if(e.distance>e.end+.005)return;
      e.arrived=true;e.phase='Crew deploying';
      const x=e.source.x,z=e.source.z;
      for(const [i,a] of crew.entries()){
        a.visible=true;
        const at=e.offsite?stop:root.position;
        a.position.copy(at).add(point((i?1.56:-1.56)*(e.store?1:-e.side),0,0).applyAxisAngle(point(0,1,0),bearing));
      }
      e.line=e.store?[{x:root.position.x+3.2,z:root.position.z-1.56},{x:x-2,z:z-2.9},{x:x-.74,z:z-.36},{x:x-.71,z:z+2.7}]:
        [e.offset(5.5,-1.5*e.side),e.offset(3.8,-1.28*e.side)];
      const trapped=e.people.find(n=>n.assisted);
      // Approach along the reverse escape route, excluding the assembly point.
      e.search=e.store?[{x:x-2.8,z:z-2.6},...trapped.back.slice(1,-3)]:
        [e.offset(5.4,1.5*e.side),e.offset(2.2,2.25*e.side),e.offset(.22,1.86*e.side)];
      e.returnPaths=[e.line,e.search].map((path,i)=>[...path].reverse().concat(waypoint(crew[i].position)));
      e.hydrant=root.position.clone().add(point(e.store?1.03:-1.03,.64,1.85).applyAxisAngle(point(0,1,0),bearing));
    }
    engine.update(f.age,0);
    if(e.packing&&e.returnPaths.every(path=>!path.length)){
      const step=Math.min(3.8*dt,e.from-e.distance);
      if(step<.001||!clear(e.distance+step))return true;
      e.distance+=step;root.position.copy(place(e.distance));engine.update(f.age,-step);
    }
    return false;
  }
  function evacuate(e,dt){
    const {people,fire:f}=e;
    for(const n of people){
      const {p}=n,a=p.avatar;
      if(f.age<n.wait)continue;
      if(n.assisted&&!e.rescued){
        face(a,e.source,dt);
        setTask(a,{kind:'shop',start:0,raised:.7,flinch:.42},f.age);continue;
      }
      setTask(a,null,0);
      if(e.packing&&!n.returning){n.path=n.back;n.returning=true}
      const pace=n.returning?1.65:n.assisted?(e.guided?1.72:1.34):e.guided?3.45:2.35;
      p.speed=walk(a,n.path,pace,dt);
      if(!n.path.length){
        if(!n.safe){n.safe=true;e.out++}
        if(!n.returning)face(a,e.source,dt);
      }
    }
  }
  function work(e,dt){
    const {fire:f}=e;
    for(const [i,a] of crew.entries()){
      const path=e.packing?e.returnPaths[i]:i?e.search:e.line;
      const escort=i&&e.rescued&&e.store&&!e.packing;
      const pace=escort?(e.guided?1.72:1.34):e.packing?2.15:i?2.75:2.65;
      // Stage on the accessible side until the hose crew has knocked down the fire.
      const staging=e.record&&i&&!e.packing&&path.length===1&&f.clearTime<.5;
      const speed=staging?0:walk(a,path,pace,dt);
      if(staging)face(a,e.source,dt);
      if(e.packing&&!path.length){a.visible=false;continue}
      if(!e.packing&&i&&!path.length&&!e.rescued){
        if(e.record){
          e.checking+=dt;
          e.rescued=e.checking>=3;
        }else{
          e.rescued=true;
          // Follow the same turns as the clerk, one stride in front.
          const path=e.people.find(n=>n.assisted).path;
          e.search=path.slice(2,-1).concat({x:e.source.x+2.35,z:e.source.z-3.6});
          e.returnPaths[i]=[{x:e.source.x-2,z:e.source.z-3.5},e.returnPaths[i].at(-1)];
        }
      }
      if(escort&&!path.length)face(a,e.people.find(n=>n.assisted).p.avatar.position,dt);
      if(!i&&!path.length&&!e.packing){
        if(!e.jet?.lit)e.jet=strongest(f);
        if(e.jet)face(a,e.jet,dt);
      }
      a.userData.animate?.(f.age,speed,dt,speed>2.3?'Run':speed?'Walk':'Idle');
      if(i&&e.checking&&!e.packing){
        const u=Math.min(1,e.checking/3),grip=Math.min(1,u*5,(1-u)*5);
        const door=e.offset(.25,e.side*(1.06+.32*grip),1.13);
        face(a,door,dt);
        e.record.car.userData.door?.(e.side,.55*grip);
        a.rotation.x=-.26*grip;
        reachFor(a,1,door,grip);
        reachFor(a,-1,e.offset(.36,1.08*e.side,1.34),grip);
      }
      if(!i&&e.jet){
        const tip=e.tip=a.position.clone().add(point(-.12,1.19,-.52).applyQuaternion(a.quaternion));
        for(const s of [-1,1])reachFor(a,s,tip.clone().lerp(point(a.position.x,a.position.y+1.18,a.position.z),s===1?.28:.03),.99);
      }
    }
    if(!e.jet)e.tip=null;
    if(!e.packing)e.phase=e.jet?'Suppressing fire':e.checking?'Checking driver':e.store&&e.rescued&&e.out<e.people.length?'Escorting '+e.store.clerk.name:f.clearTime?'Checking for hot spots':e.store?'Searching inside':'Securing vehicle';
  }
  function update(dt,actor,pos,rain,low,protectedCabin){
    const e=event;if(!e||dt<=0)return;
    const {fire:f}=e;
    if(e.record){
      const shift=e.record.car.position.clone().sub(e.source);
      for(const c of f.cells){c.x+=shift.x;c.z+=shift.z}
      e.source.add(shift);
    }
    if(e.room){e.room.shutter.visible=false;e.room.response=true;e.room.light=false}
    if(!e.gone&&moveEngine(e,dt,pos)){
      e.gone=true;engine.root.visible=false;
    }
    if(e.arrived&&!e.gone)work(e,dt);
    if(e.store)evacuate(e,dt);
    burn(f,dt,rain,e.jet);
    if(f.clearTime>4&&e.rescued&&e.out===e.people.length&&!e.packing){
      e.packing=true;e.jet=null;e.tip=null;e.phase=e.store?'Fire out · Returning to service':'Driver checked · Awaiting paramedics';
      notice(e.store?'Fire contained · Everyone accounted for':'Fire contained · Ambulance access clear',3);
    }
    if(e.gone&&e.people.every(n=>!n.path.length)){reset();return}
    const near=pos.distanceToSquared(e.source)<85**2;
    if(near&&!e.packing&&(e.alarm-=dt)<=0){
      const level=.13/(1+gap(pos,e.source)*.25);
      e.alarm=.12+.14*Math.random();
      sound(e.jet?3100:660+Math.random()*1450,level,e.jet?.6:.24);
    }
    const inside=e.store&&pos.z>e.source.z&&pos.z<e.source.z+11&&Math.abs(pos.x-e.source.x)<6.78;
    const dose=near&&Math.abs(pos.y-e.source.y)<2.7&&(!e.store||inside)?
      exposure(f,pos,wind.flow.value,low):{heat:0,smoke:0};
    if(protectedCabin)dose.smoke*=.32;
    const {injury,cough}=inhale(e.breath,dose,dt);
    const b=condition(actor);
    if(cough){sound(370,.18,.25);b.pain=Math.max(.45,b.pain);b.fatigue=Math.min(1,b.fatigue+.1)}

    e.danger=dose.heat>.1?'Move away from flames':dose.smoke>.16?'Smoke · Get to fresh air':e.breath.dose>.22?'Catching breath':'';
    effects.draw(f,e.tip,e.jet,e.hydrant,e.gate,near);
    return injury;
  }
  return {alertShop,vehicle,reset,action,help,update,get active(){return event},get engine(){return engine?.root},get crew(){return crew??[]}};
}
