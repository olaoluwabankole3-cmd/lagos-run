import {condition,advanceBody,mobility} from './condition.mjs';
// All clocks except the opening hours use simulation seconds, so pausing freezes memories.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const lunchStart=person=>700+Math.floor(person.phase*29)%95;
const heading=(from,to)=>Math.atan2(from.x-to.x,from.z-to.z);
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const working=minute=>minute>=360&&minute<1200;
export function vehicleRisk(p,vehicles){
  let first=1.26,escape;
  for(const car of vehicles){
    if(Math.abs(p.y-car.y)>1.35||Math.abs(car.speed)<.65)continue;
    const dx=p.x-car.x,dz=p.z-car.z;
    const across=dx*car.c-dz*car.s;
    if(Math.abs(across)>car.w+.55)continue;
    const along=-(dx*car.s+dz*car.c)*Math.sign(car.speed);
    if(along<0)continue;
    const eta=Math.max(0,along-car.l)/Math.abs(car.speed);
    if(eta>=first)continue;
    const side=across<0?-1:1;
    first=eta;
    escape={yaw:Math.atan2(-side*car.c,side*car.s),eta,source:car};
  }
  return escape;
}
export function witness(crowd,point,time,kind,byPlayer=false){
  const radius=kind==='crash'?18:kind==='takeover'?13:23;
  for(const person of crowd){
    if(person.riding||person.reacting)continue;
    const p=person.avatar.position,d=distance(p,point);
    if(d>radius||Math.abs(p.y-(point.y??0))>2.2)continue;
    const mind=person.mind;
    if(!mind)continue;
    const panic=d<radius*.63||kind==='alarm'||person.young;
    if(mind.incident?.until>time&&mind.incident.panic&&!panic)continue;
    mind.incident={at:time,x:point.x,z:point.z,kind,panic,until:time+(panic?2.3:1.6)+person.phase%1};
    mind.think=0;
    if(byPlayer){
      mind.waryUntil=time+32;
      person.bond?.remember(kind);
    }
  }
}
// Pick local destinations connected to the starting point by a clear walking lane.
export function giveRoutine(person,blocked){
  const {x,z,yaw,phase}=person,home={x,z};
  const paths=[];
  for(let i=0;i<12;i++){
    const angle=yaw+Math.floor(i/2)*.52+(i%2?Math.PI:0);
    let last;
    const range=person.young?4:person.role==='conductor'?4:7+phase%5;
    for(let d=.4;d<=range;d+=.4){
      const a=x-Math.sin(angle)*d,b=z-Math.cos(angle)*d;
      if(blocked(a,b,.38))break;
      last={x:a,z:b,d};
    }
    if(last?.d>=1.6)paths.push(last);
  }
  paths.sort((a,b)=>b.d-a.d);
  const first=paths[0]??home;
  const second=paths.find(q=>distance(first,q)>first.d*1.3)??paths[1]??home;
  person.route=[home,first,home,second];
  person.initialYaw=yaw;
  resetMind(person);
}
export function resetMind(person){
  person.yaw=person.initialYaw??person.yaw;
  person.mind={activity:'idle',stop:0,think:0,speed:0,yaw:person.yaw,rest:0,waryUntil:0,evade:0,visits:0};
}
export function onDuty(person,minute){
  return working(minute)&&!person.stall?.broken&&!person.vendor?.stall?.broken&&person.atStop!==false;
}
function decide(person,cars,player,time,minute,talking){
  const m=person.mind,p=person.avatar.position;
  function act(activity,yaw,speed){m.activity=activity;m.yaw=yaw;m.target=speed}
  const risk=vehicleRisk(p,cars);
  if(risk){
    if(m.evade<=time)m.startled=time;
    m.evade=time+.48;m.escape=risk.yaw;
    if(risk.source.player&&risk.eta<.76)m.waryUntil=time+16;
  }
  if(m.evade>time)return act('dodge',m.escape,3.35);
  if(m.reporting>time&&m.incident){
    return act('reporting',heading(p,m.incident),0);
  }
  const e=m.incident;
  if(e?.until>time){
    const fear=person.trait==='reserved'?1.2:person.trait==='direct'?.94:1;
    if(e.panic&&distance(p,e)<10*fear)return act('flee',heading(e,p),3.05*fear);
    return act('watch',heading(p,e),0);
  }
  if(!talking&&person.waiting&&distance(p,person.route[0])>.45)
    return act('returning',heading(p,person.route[0]),1.25);
  if(talking||person.waiting)return act(talking?'chat':'waiting',heading(p,player),0);
  if(m.encounter){
    const approach=distance(p,m.encounter)>1.83;
    return act(approach?'approaching':'social',heading(p,m.encounter),approach?person.speed:0);
  }
  if(m.horn?.until>time&&m.speed<.3)return act('looking',heading(p,m.horn),0);
  if(m.errand){
    const {goal,activity,look}=m.errand;
    const gap=distance(p,goal);
    if(gap>.16)return act('approaching',heading(p,goal),Math.min(person.speed,.34+gap*1.7));
    return act(activity,heading(p,look),0);
  }
  const home=person.route[0],active=onDuty(person,minute);
  const worker=['vendor','conductor'].includes(person.role);
  const night=minute>=1260||minute<330;
  const shift=!active?'closed':minute<600?'morning':minute<900?'lunch':'afternoon';
  if(m.shift!==shift){m.shift=shift;m.stop=person.role==='customer'?0:minute<600?1:minute<900?3:1;m.rest=0}
  // Pause to acknowledge a friend once per approach, only when free.
  const range=distance(p,player);
  if(range>8)m.recognised=false;
  if(!worker&&!night&&!person.young&&person.role==='resident'){
    if(person.bond?.status==='Trusted'&&range<4&&!m.recognised){
      m.recognised=true;m.helloUntil=time+2.6;
    }
    if(m.helloUntil>time&&range<5&&person.bond?.status==='Trusted')return act('recognising',heading(p,player),0);
    if(person.bond?.status==='Wary'&&range<1.75&&distance(p,home)<10)return act('avoiding',heading(player,p),1.3);
  }
  // Residents take staggered breaks at one of their two walkable destinations.
  // Hazard avoidance, conversation and recognition above interrupt the break.
  if(person.role==='resident'&&!person.young){
    const start=lunchStart(person);
    if(minute>=start&&minute<start+35){
      const spot=person.route[Math.floor(person.phase*10)%2?1:3];
      if(distance(p,spot)>.4)return act('on break',heading(p,spot),person.speed);
      return act('lunch',range<3?heading(p,player):person.initialYaw,0);
    }
  }
  let goal=person.route[m.stop];
  if(person.role==='customer'&&active)goal=m.stop===0?person.counter:home;
  else if(worker)goal=active?home:person.route[3];
  else if(night)goal=home;

  if(distance(p,goal)<.37){
    if(worker){
      if(!active)return act('off duty',person.initialYaw,0);
      if(person.buyer?.mind.activity==='shopping'&&distance(p,person.buyer.avatar.position)<2)
        return act('selling',heading(p,person.buyer.avatar.position),0);
      const near=distance(p,player)<4;
      return act(person.role==='vendor'?'selling':'calling',near?heading(p,player):person.initialYaw+.42*Math.sin(time*.86),0)
    }
    if(night)return act('resting',person.initialYaw,0);
    if(!m.rest)m.rest=time+(m.stop===0?5:1.4)+person.phase%2+(shift==='lunch'?3:0);
    if(time<m.rest){
      const shopping=person.role==='customer'&&m.stop===0&&active;
      return act(shopping?'shopping':'waiting',shopping?heading(p,person.vendor.avatar.position):distance(p,player)<3?heading(p,player):m.yaw,0)
    }
    m.stop=(m.stop+1)%(person.role==='customer'?2:4);m.rest=0;
    return act('waiting',m.yaw,0)
  }
  const speed=person.speed*(shift==='morning'?1.22:shift==='lunch'?.85:1);
  act(worker||night?'returning':person.role==='hawker'&&active?'hawking':'walking',heading(p,goal),speed)
}
export function walkNeighbour(person,crowd,cars,player,time,dt,minute,talking,blocked,ground){
  const m=person.mind,p=person.avatar.position;
  // Off-screen walkers still recover while pose updates are culled.
  const body=condition(person.avatar);
  body.controlled=true;
  advanceBody(body,dt,m.speed??0);
  if(time>=m.think){
    decide(person,cars,player,time,minute,talking);
    m.think=time+.11+(person.phase%1)*.05;
  }
  const urgent=m.activity==='dodge'||m.activity==='flee';
  // Steer early when paths converge. Stay on the right in a head-on
  // encounter, and slow behind a walker instead of shoving through them.
  let avoid=0,pace=1;
  if(!urgent&&m.target>0){
    const sx=Math.sin(m.yaw),cz=Math.cos(m.yaw);
    for(const other of crowd){
      if(other===person||other.riding)continue;
      const q=other.avatar.position,dx=q.x-p.x,dz=q.z-p.z;
      if(Math.abs(dx)>2.6||Math.abs(dz)>2.6||Math.abs(q.y-p.y)>1.3)continue;
      const ahead=-dx*sx-dz*cz,side=dx*cz-dz*sx;
      if(ahead<.05||ahead>2.2||Math.abs(side)>.86)continue;
      const parallel=Math.cos(other.yaw-m.yaw)>.65;
      if(parallel&&other.mind?.speed>.3)pace=Math.min(pace,Math.max(.32,(ahead-.59)/1.2));
      const strength=(1-ahead/2.2)*(1-Math.abs(side)/.86);
      avoid+=(side>.13?1:-1)*strength*(parallel?.62:1.24);
    }
  }
  m.steer=((m.steer||0)+(Math.max(-.78,Math.min(.78,avoid))-(m.steer||0))*(1-Math.exp(-dt*9)));
  const delta=turn(person.yaw,m.yaw+(urgent||!m.target?0:m.steer)),maxTurn=dt*(urgent?16:5.8);
  person.yaw+=Math.max(-maxTurn,Math.min(maxTurn,delta));
  person.avatar.rotation.y=person.yaw;
  const target=m.target>0&&(urgent||Math.abs(delta)<1.1)?m.target*pace*mobility(body)*(m.hurry&&!urgent?1.55:1):0;
  m.speed+=(target-m.speed)*(1-Math.exp(-dt*(urgent?18:9)));
  if(m.speed<.05)return 0;
  const step=m.speed*dt;
  const start=urgent?m.yaw:person.yaw;
  for(const offset of [0,.65,-.65,1.32,-1.32]){
    const yaw=start+offset,x=p.x-Math.sin(yaw)*step,z=p.z-Math.cos(yaw)*step;
    if(blocked(x,z,.34))continue;
    const overlap=crowd.some(other=>{
      if(other===person||other.riding)return false;
      const q=other.avatar.position;
      return Math.abs(q.y-p.y)<1.35&&(q.x-x)**2+(q.z-z)**2<.69**2&&
        (q.x-x)**2+(q.z-z)**2<=(q.x-p.x)**2+(q.z-p.z)**2;
    });
    if(overlap)continue;
    p.set(x,ground(x,z),z);m.stuck=0;
    if(offset)person.yaw+=offset*dt*3;
    return m.speed
  }
  m.stuck=(m.stuck??0)+dt;
  if(m.stuck>.8){m.stuck=0;m.stop=(m.stop+1)%(person.role==='customer'?2:4);m.rest=0;m.think=0}
  return 0
}
export function greeting(person,time,minute,name){
  const m=person.mind;
  if(!m)return person.line;
  if(m.waryUntil>time)return 'Abeg, take it easy. You nearly gave me a heart attack!';
  if(m.incident?.until+8>time)return m.incident.kind==='crash'?'You saw that crash? I hope everybody is okay.':'Something happened over there. Give them some space.';
  const again=m.visits++>0;
  if(person.stall?.broken)return 'My stall is down. I need to sort this out before I can sell again.';
  if(person.role==='conductor')return person.atStop===false?'My bus don move. I’m waiting for the next one.':!working(minute)?'Last bus don go. Come back after six.':'CMS! Marina! Enter with your change, abeg.';
  if(['vendor','hawker'].includes(person.role)){
    if(!working(minute))return 'I’ve closed for the day. I sell from six in the morning till eight at night.';
    return again?'Welcome back, '+name+'. Another cold water?':'Cold water, ₦10. One bottle and you’ll have your breath back.';
  }
  if(m.activity==='shopping')return 'Let me finish buying something first. I’ve been walking all afternoon.';
  if(m.errand?.activity==='queue')return 'I’m next after her. The queue starts back there.';
  if(m.errand?.activity==='social')return 'We’re trying to decide how to get to the jetty. How far?';
  if(again)return minute>=1260||minute<330?'It’s late, '+name+'. Get home safely.':'Good to see you again, '+name+'. How your side?';
  return person.line
}

// A single short caption at a time, tied to a visible action.
export function streetLine(person){
  const m=person.mind;
  if(!m||person.reacting||person.riding)return;
  if(m.line&&!['reporting','flee','watch','dodge'].includes(m.activity))return m.line;
  if(m.hurry&&m.activity==='walking')return person.trait==='reserved'?'This rain is getting heavy.':'Ah, I left my umbrella at home!';
  switch(m.activity){
    case 'reporting':return 'I’m calling the police!';
    case 'recognising':return 'Ah, my friend! How far?';
    case 'avoiding':return 'Abeg, give me space.';
    case 'dodge':return 'Driver! Take am easy!';
    case 'flee':return m.incident?.kind==='takeover'?'E don carry the car!':'Comot for road!';
    case 'watch':return 'Everybody okay?';
    case 'hawking':return 'Ice cold water! ₦10!';
    case 'calling':return 'CMS! Marina! Enter with your change!';
    case 'shopping':return person.vendor?.managed?undefined:'Aunty, how much for this one?';
    case 'selling':return person.managed&&person.buyer?.mind.activity==='shopping'?undefined:person.buyer?.mind.activity==='shopping'?'For you, ten naira.':'Cold water dey here!';
  }
}

// A separate record for each resident and protagonist. Short-lived movement
// state can be reset without erasing encounters or transferring them to Tare.
const incidents=['crash','alarm','takeover'];
export function streetMemory(storage){
  const records=new Map();
  function connect(person,lead){
    const key='lagos-run:neighbour:1:'+lead+':'+person.socialId;
    if(!records.has(key)){
      let old;
      try{old=JSON.parse(storage.getItem(key))}catch{}
      const count=k=>Number.isSafeInteger(old?.[k])&&old[k]>=0?old[k]:0;
      const record={visits:count('visits'),sales:count('sales'),shifts:count('shifts')&7,
        hurt:incidents.includes(old?.hurt)?old.hurt:null,helped:old?.helped===true,
        incident:incidents.includes(old?.incident)?old.incident:null};
      const save=()=>{try{storage.setItem(key,JSON.stringify(record))}catch{}};
      records.set(key,{
        get state(){return {...record}},
        get status(){
          if(record.incident)return 'Wary';
          if(record.hurt)return record.visits?'Met':'New face';
          if(record.sales>=2||[3,5,6,7].includes(record.shifts))return 'Trusted';
          return record.shifts||record.sales||record.helped?'Familiar':record.visits?'Met':'New face';
        },
        meet(){record.visits++;save()},
        buy(){record.sales++;save()},
        remember(kind){
          if(!incidents.includes(kind)||kind===record.incident)return;
          record.incident=kind;record.helped=false;record.hurt=null;record.shifts=0;record.sales=0;save();
        },
        apologise(){
          if(!record.incident)return false;
          record.hurt=record.incident;record.incident=null;save();return true;
        },
        support(){record.helped=true;save()},
        reassure(minute){
          if(!record.hurt||record.incident)return;
          if(!this.checkIn(minute))return 'Let’s give it some time. Come back later.';
          if(person.trait==='reserved'&&![3,5,6,7].includes(record.shifts))
            return 'I’m still a little shaken. Thanks for checking on me.';
          record.hurt=null;save();
          return 'We’re okay. I appreciate you coming back to ask.';
        },
        checkIn(minute){
          const bit=minute<600?1:minute<900?2:4;
          if(record.incident||!working(minute)||(record.shifts&bit))return false;
          record.shifts|=bit;save();return true;
        }
      });
    }
    person.bond=records.get(key);
    return person.bond;
  }
  return {connect};
}
export function recollection(person,name){
  const {incident,visits,sales,hurt,helped}=person.bond.state;
  if(incident==='takeover')return 'I saw you pull that driver out. What happened there?';
  if(incident==='crash')return 'I remember that crash. I still look twice before I cross here.';
  if(incident==='alarm')return 'You had everybody running that day. I haven’t forgotten.';
  if(hurt)return 'I know you apologised. '+(hurt==='crash'?'That crash still plays on my mind.':hurt==='takeover'?'I still wonder what happened to that driver.':'I still jump when I hear a loud noise.');
  if(helped&&visits%2)return 'Thanks for listening, '+name+'. We’ve talked it through.';
  if(!visits)return;
  if(sales)return 'Welcome back, '+name+'. How was that last bottle? Cold enough?';
  if(person.bond.status==='Trusted')return 'Ah, '+name+'! Come, I’ve been meaning to catch up with you.';
  if(person.trait==='reserved')return 'Oh, hi '+name+'. I remember you.';
  if(person.trait==='direct')return name+', how far? I’ve only got a minute.';
  if(person.trait==='caring')return 'Welcome back, '+name+'. Have you eaten?';
  return 'Good to see you again, '+name+'. How your side?';
}
export function smallTalk(person,minute){
  const morning=minute<600,midday=minute<900;
  if(!working(minute))return person.young?'I’m waiting for my family. We’re heading home soon.':'It’s quiet now. I’ll be out again after six.';
  if(person.role==='vendor')return morning?'I was here before six, packing the cooler. The first rush is always the drivers.':midday?'Nneka always comes by around lunch. I keep a cold one aside for her.':'Once the last office crowd passes, I’ll pack up. I close at eight.';
  if(person.role==='conductor')return person.atStop===false?'I missed the last bus myself. Imagine that.':'I know half this street by their bus stops. Everybody wants the front seat.';
  if(person.role==='customer')return 'Iya Bola knows my order before I even get to her stall.';
  if(person.role==='hawker')return morning?'First cooler of the day. I’m hoping to sell out before lunch.':'My feet are tired, but this cooler is getting lighter.';
  if(person.name==='Nuru')return 'I take the yellow danfo down Broad Street. I always sit by the door.';
  if(person.young)return person.line;
  if(person.role==='resident'){
    const start=lunchStart(person);
    if(minute>=start&&minute<start+35)return 'I’ve got a few minutes for lunch. I like to take a break here.';
  }
  return morning?'I take the long way round before the traffic builds up.':midday?'I’m looking for a little shade before I head back.':'I’m taking my time. Everybody else is trying to beat the rush.';
}
