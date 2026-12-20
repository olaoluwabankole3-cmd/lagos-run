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
