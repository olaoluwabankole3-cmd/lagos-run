// Each approach belongs to one of two phases. Both directions see red
// for two seconds between phases, giving turning cars time to clear.
export function lightAt(seconds,axis){
  const t=(seconds+axis*14)%28;
  return t<9?'green':t<12?'amber':'red';
}
export function crossroads(nodes,roads,routes){
  const used=new Set(routes.flatMap(route=>route.segments.map(s=>s.a)));
  const links=new Map();
  for(const [kind,name,width,ids] of roads){
    if(width<5||['pedestrian','footway','service'].includes(kind))continue;
    for(let i=0;i<ids.length;i++){
      const point=nodes[ids[i]];
      if(!used.has(point))continue;
      for(const next of [ids[i-1],ids[i+1]]){
        if(next==null)continue;
        const dx=nodes[next][0]-point[0],dz=nodes[next][1]-point[1],d=Math.hypot(dx,dz);
        if(d<.2)continue;
        if(!links.has(point))links.set(point,new Map());
        links.get(point).set(next,{dx:dx/d,dz:dz/d,width,name});
      }
    }
  }
  const signals=new Map();
  for(const [point,entries] of links){
    const arms=[...entries.values()].sort((a,b)=>b.width-a.width);
    if(arms.length!==4||arms[0].width<7)continue;
    const first=arms[0];
    for(const arm of arms)arm.axis=Math.abs(first.dx*arm.dx+first.dz*arm.dz)>.73?0:1;
    if(arms.filter(a=>a.axis===0).length!==2)continue;
    const [x,z]=point;
    if([...signals.keys()].some(([a,b])=>Math.hypot(a-x,b-z)<30))continue;
    for(const arm of arms)arm.line=2+Math.max(...arms.filter(a=>a.axis!==arm.axis).map(a=>a.width))*.5;
    signals.set(point,{x,z,arms,phase:signals.size%3*4+14});
  }
  for(const route of routes){
    route.lights=[];
    for(const {a,b,from,to} of route.segments){
      for(const [point,entry,at] of [[b,a,to],[a,b,2*route.distance-from]]){
        const junction=signals.get(point);
        if(!junction)continue;
        const score=u=>(entry[0]-point[0])*u.dx+(entry[1]-point[1])*u.dz;
        const arm=junction.arms.reduce((best,u)=>score(u)>score(best)?u:best);
        route.lights.push({junction,arm,at});
      }
    }
  }
  return signals;
}
export function signalGap(route,travel,time,speed,length){
  const at=travel%(route.distance*2);
  let limit=Infinity;
  for(const light of route.lights){
    const {junction,arm}=light;
    const gap=light.at-at-arm.line-length;
    if(gap<-.05||gap>38)continue;
    const color=lightAt(time+junction.phase,arm.axis);
    if(color==='red'||color==='amber'&&speed*speed<=8*gap)limit=Math.min(limit,Math.max(0,gap));
  }
  return limit;
}
export function movePace(speed,cruise,gap,dt,bus){
  const target=Math.min(cruise,Math.sqrt(Math.max(0,7*gap)));
  const next=speed+Math.max(-6*dt,Math.min((bus?1.72:2.7)*dt,target-speed));
  return Math.max(0,Math.min(next,gap/dt));
}
// Project the obstacle onto the forward and lateral axes, including its
// current orientation. Opposite lanes can pass without braking.
export function ahead(box,other){
  const dx=other.x-box.x,dz=other.z-box.z;
  const along=-dx*box.s-dz*box.c;
  if(along<=0||along>36)return Infinity;
  const parallel=Math.abs(other.c*box.c+other.s*box.s);
  const cross=Math.abs(other.s*box.c-other.c*box.s);
  if(Math.abs(dx*box.c-dz*box.s)>box.w+parallel*other.w+cross*other.l+.16)return Infinity;
  return Math.max(0,along-box.l-parallel*other.l-cross*other.w);
}
export function smooth(t){
  const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u);
}
export function bayOffset(travel,stops){
  let shift=0;
  for(const at of stops)shift=Math.max(shift,1.85*smooth((13-Math.abs(travel-at))/10));
  return shift;
}

// Index each fixed prop in the cells that can see its six metre envelope.
// Broken flags stay live across impacts and resets.
export function panelLookup(panels){
  const cells=new Map();
  const key=(x,z)=>x*65536+z;
  for(const p of panels){
    for(let x=Math.floor((p.x-6)/16);x<=Math.floor((p.x+6)/16);x++)
      for(let z=Math.floor((p.z-6)/16);z<=Math.floor((p.z+6)/16);z++){
        const id=key(x,z);
        if(!cells.has(id))cells.set(id,[]);
        cells.get(id).push(p);
      }
  }
  return (x,z)=>{
    const list=cells.get(key(Math.floor(x/16),Math.floor(z/16)));
    if(list)for(const p of list)if(!p.broken&&Math.abs(p.x-x)<6&&Math.abs(p.z-z)<6)return true;
    return false;
  };
}

// Accumulate actual simulation time. A closer band dispatches immediately.
// The slot spreads work over ticks even when a district wakes up together.
export function scheduledStep(state,dt,stride,slot,tick){
  const elapsed=(state.pendingTime||0)+dt;
  if(elapsed+1e-9<stride*dt&&(tick+slot)%stride!==0){
    state.pendingTime=elapsed;
    return 0;
  }
  state.pendingTime=0;
  return elapsed;
}
export function trafficStride(distanceSq){
  return distanceSq<45*45?1:distanceSq<95*95?2:4;
}
export function walkerStride(distanceSq,mind,speaking){
  if(speaking||mind.think===0||mind.activity==='dodge'||mind.activity==='flee'||distanceSq<18*18)return 1;
  return distanceSq<45*45?3:distanceSq<100*100?10:16;
}

// Leave the junction clear until the full vehicle fits beyond the far stop line.
export function blockedExit(route,travel,length,stationaryGap){
  const at=travel%(route.distance*2);
  let stop=Infinity;
  for(const {arm,at:centre} of route.lights??[]){
    const gap=centre-at-arm.line-length;
    if(gap<-.05||gap>20||stationaryGap<=gap)continue;
    if(stationaryGap<gap+2*(arm.line+length)+1.24)stop=Math.min(stop,Math.max(0,gap));
  }
  return stop;
}
