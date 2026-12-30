// Exposure and timing are tuned for game time. Fire can travel only between
// neighbouring fuel points belonging to the same room or vehicle.
const sat=x=>Math.min(1,Math.max(0,x));
export function ignite(points,inside){
  const cells=points.map(([x,y,z],i)=>({x,y,z,heat:i?0:.68,fuel:1,wet:0,lit:!i,smoke:0,links:[]}));
  for(const a of cells)for(const b of cells){
    if(a===b)continue;
    const d=Math.hypot(a.x-b.x,a.z-b.z);
    if(d<3.1)a.links.push({b,rate:.27/(.55+d*.65)});
  }
  return {cells,inside,age:0,clearTime:0,peak:1};
}
export function strongest(f){
  let focus=null;
  for(const c of f.cells)if(c.lit&&(!focus||c.heat>focus.heat))focus=c;
  return focus;
}
export function burn(f,dt,rain,jet){
  f.age+=dt;
  for(const c of f.cells){
    let input=0;
    for(const {b,rate} of c.links)if(b.lit)input+=b.heat*rate;
    const water=jet?Math.max(0,1-Math.hypot(c.x-jet.x,c.z-jet.z)/2.75):0;
    c.wet=sat(c.wet+dt*(1.25*water-.024));
    const cooling=(f.inside?0:rain*.078)+water*.47+c.wet*.12;
    c.next=sat(c.heat+dt*((c.lit?.13*(1-c.heat):input-.019)-cooling));
  }
  let n=0;
  for(const c of f.cells){
    c.heat=c.next;
    if(c.lit)c.fuel=Math.max(0,c.fuel-dt*c.heat/56);
    if(!c.fuel||c.heat<.048)c.lit=false;
    else if(c.heat>.51&&c.wet<.34)c.lit=true;
    if(c.lit)n++;
    c.smoke+=((c.lit?c.heat:0)-c.smoke)*(1-Math.exp(-dt*(c.lit?1.6:.44)));
  }
  f.peak=Math.max(f.peak,n);
  f.clearTime=n?0:f.clearTime+dt;
}
export function exposure(f,p,wind,low=false){
  let smoke=0,heat=0;
  for(const c of f.cells){
    const x=p.x-c.x,z=p.z-c.z;
    const down=f.inside?0:Math.min(2,Math.max(0,(x*wind[0]+z*wind[1])*.33));
    const plume=Math.hypot(x-wind[0]*down,z-wind[1]*down);
    smoke+=c.smoke*sat(1-plume/(f.inside?6:3.4))/(1+.32*down);
    if(c.lit)heat=Math.max(heat,c.heat*sat(1-Math.hypot(x,z)/1.6));
  }
  return {heat,smoke:sat(smoke)*(low?.38:1)};
}
export function inhale(breath,{heat,smoke},dt){
  breath.dose=sat(breath.dose+dt*(smoke*.19-.092*(1-smoke)));
  breath.timer=Math.max(0,breath.timer-dt);
  const cough=breath.dose>.22&&breath.timer<=0;
  if(cough)breath.timer=1.95-breath.dose*.71;
  return {cough,injury:dt*(heat*.26+Math.max(0,breath.dose-.33)*smoke*.14)};
}

// Search the actual shop collision map, including moved chairs. Allow a
// seated occupant to stand clear of their own seat before joining the aisle.
export function escapeRoute(start,end,clear,avoid=()=>false){
  const step=.32,limit=24,width=2*limit+1,depth=64;
  const x=i=>end.x+(i%width-limit)*step,z=i=>end.z+Math.floor(i/width)*step;
  const index=(a,b)=>Math.round((a-end.x)/step)+limit+Math.round((b-end.z)/step)*width;
  const origin=index(start.x,start.z);
  const free=new Int8Array(width*depth);
  const can=i=>{
    if(i<0||i>=free.length)return false;
    if(!free[i])free[i]=clear(x(i),z(i))&&!avoid(x(i),z(i))?1:-1;
    return free[i]>0;
  };
  if(!can(limit))return [];
  const back=new Int32Array(free.length).fill(-1),queue=[limit];
  back[limit]=limit;
  let near=limit,best=Infinity;
  for(let h=0;h<queue.length;h++){
    const i=queue[h],d=Math.hypot(start.x-x(i),start.z-z(i));
    if(d<best){near=i;best=d}
    if(i===origin)break;
    for(const a of [0,-1,1])for(const b of [1,0,-1]){
      if(i%width+a<0||i%width+a>=width)continue;
      const j=i+a+b*width;
      if(back[j]!==-1||!can(j))continue;
      if(a&&b&&(!can(i+a)||!can(i+b*width)))continue;
      back[j]=i;queue.push(j);
    }
  }
  if(best>1.24)return [];
  const path=[];
  for(let i=near;;i=back[i]){
    path.push({x:x(i),z:z(i)});
    if(i===limit)break;
  }
  return path;
}
