// Seconds of simulation time. A pause or a slow device cannot skip an arrest.
export function pursuitState(){
  const s={};
  function reset(){
    Object.assign(s,{level:0,stage:'clear',unseen:0,pressure:0,hold:0,progress:0});
  }
  reset();
  function report(amount=1){
    const level=Math.min(5,s.level+amount);
    reset();s.level=level;s.stage='respond';
  }
  function step(dt,{visible,near,stopped}){
    if(!s.level||s.stage==='caught')return;
    if(visible){
      s.stage='chase';s.unseen=0;s.pressure+=dt;
      if(s.pressure>=16&&s.level<5){s.level++;s.pressure=0;}
    }else{
      s.unseen+=dt;
      if(s.unseen>1.5){
        s.stage='search';s.pressure=0;
        if(s.unseen>=5.5+s.level){
          if(--s.level===0)return reset();
          s.unseen=1.5;
        }
      }
    }
    s.hold=visible&&near&&stopped?s.hold+dt:Math.max(0,s.hold-3*dt);
    if(s.hold>=1.6)s.stage='caught';
    s.progress=Math.min(1,s.hold?s.hold/1.6:Math.max(0,s.unseen-1.5)/(4+s.level));
  }
  return {s,reset,report,step};
}

export function stars(level){
  return '★'.repeat(level)+'☆'.repeat(5-level);
}

// A single incident can have many observers. Keep one call per incident
// and copy coordinates before the caller or the vehicle moves.
export function incidentDesk(){
  const calls=[],last=new Map();
  function clear(){calls.length=0;last.clear()}
  function notify(kind,point,time,{officer=false,caller=null,amount=1}={}){
    if(!officer&&!caller)return;
    if(time-(last.get(kind)??-Infinity)<(kind==='crash'?4:1.5))return;
    last.set(kind,time);
    const delay=officer?0:kind==='takeover'?.95:2.3;
    const call={kind,amount,from:officer?'Patrol':caller,at:time+delay,
      point:{x:point.x,y:point.y??0,z:point.z}};
    calls.push(call);
    calls.sort((a,b)=>a.at-b.at);
    return call;
  }
  function take(time){
    if(calls.length&&calls[0].at<=time)return calls.shift();
  }
  return {notify,take,clear,get pending(){return calls.length}};
}

export function localCaller(crowd,point,kind,time,injured=null){
  let best=Infinity,caller;
  for(const p of crowd){
    const e=p.mind?.incident;
    if(p===injured||p.young||p.riding||p.reacting||!e||e.kind!==kind||e.until<=time||
       e.x!==point.x||e.z!==point.z)continue;
    const pos=p.avatar.position;
    const d=(pos.x-point.x)**2+(pos.z-point.z)**2;
    if(d<best){best=d;caller=p}
  }
  return caller;
}

// Dispatch snapshots contain no scene references or live velocity vectors.
export function description(mode,label,outfit,velocity){
  const moving=mode!=='foot';
  const clothes=['original outfit','ochre','jade','indigo','Adire'][outfit]||'original outfit';
  return {mode,label:moving?label:'On foot · '+clothes,outfit,
    vx:velocity.x,vz:velocity.z};
}
export function identified(report,actual,unseen,distance,air=false){
  if(!report||unseen<1.5)return true;
  // When visual contact breaks, a confirmed registration outranks a paint match.
  if(!air&&report.plate&&actual.plate&&distance<=35)return report.plate===actual.plate;
  if(report.mode===actual.mode&&report.label===actual.label)return true;
  // An aircraft can follow a switch it observed, but cannot identify a new driver.
  if(air)return false;
  return distance<=(actual.mode==='foot'&&report.outfit===actual.outfit?14:7);
}
export function sector(report,index,age){
  const speed=Math.hypot(report.vx,report.vz);
  const heading=Math.atan2(report.vx,report.vz);
  const sweep=Math.floor(age/3);
  const angle=heading+[0,1.38,-1.38,Math.PI][index%4]+sweep*.63;
  const radius=(index?21:10)+sweep*5+Math.min(20,speed*.92);
  return {x:Math.sin(angle)*radius,z:Math.cos(angle)*radius};
}
export function canDetain(gap,sight,speed,vertical){
  return sight&&gap<5.4&&speed<3.8&&Math.abs(vertical)<2;
}

// Project onto actual road centre lines. Reject crossing streets, footpaths,
// roads behind the sighting and segments too narrow for a sideways car.
export function checkpoint(nodes,roads,p,report){
  const speed=Math.hypot(report.vx,report.vz);
  if(report.mode!=='car'||speed<7)return null;
  const ux=report.vx/speed,uz=report.vz/speed;
  const range=Math.min(112,Math.max(66,speed*4.4));
  const tx=p.x+ux*range,tz=p.z+uz*range;
  let best=Infinity,result=null;
  for(const [kind,name,width,ids] of roads){
    if(width<5||['pedestrian','footway','steps','path','cycleway'].includes(kind))continue;
    for(let i=1;i<ids.length;i++){
      const [ax,az]=nodes[ids[i-1]],[bx,bz]=nodes[ids[i]];
      const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
      if(len<1)continue;
      const dot=(ux*dx+uz*dz)/len;
      if(Math.abs(dot)<.78)continue;
      const t=Math.max(0,Math.min(1,((tx-ax)*dx+(tz-az)*dz)/(len*len)));
      const x=ax+dx*t,z=az+dz*t;
      const ahead=(x-p.x)*ux+(z-p.z)*uz;
      const side=Math.abs((x-p.x)*uz-(z-p.z)*ux);
      if(ahead<54||ahead>130||side>12)continue;
      const score=Math.abs(range-ahead)+side*3+30*(1-Math.abs(dot));
      if(score>=best)continue;
      best=score;
      result={x,z,name:name||'junction',yaw:Math.atan2(dx,dz)+Math.PI/2,
        dx:Math.sign(dot)*dx/len,dz:Math.sign(dot)*dz/len};
    }
  }
  return result;
}
