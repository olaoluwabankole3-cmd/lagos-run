// Metres on the surface, seconds of compressed game time. Runoff keeps
// reaching the low points after the last band of rain has passed.
export const clamp01=x=>Math.max(0,Math.min(1,x));
export const smooth=x=>{const a=clamp01(x);return a*a*(3-2*a)};
export function basin(){
  return {runoff:0,level:0};
}
export function fill(b,dt,rain,drain,pump=0){
  const inflow=clamp01(rain)**2;
  b.runoff+=(inflow-b.runoff)*(1-Math.exp(-dt/(inflow>b.runoff?3.6:6.7)));
  const outflow=drain+Math.sqrt(b.level)*.009+Math.max(0,b.level-.47)*.18;
  b.level=Math.max(0,b.level+dt*(.032*b.runoff-outflow-pump*.027));
}
// The promenade grades up towards the shops. The crown of the city
// street drains before the centre of the dip. Both renderers sample these.
export function quayGrade(x,z){
  return .0025*z*z+.00017*x*x+.013*(1+Math.sin(x*.54+z*.35))+
    .034*Math.max(0,Math.abs(x)-24)**2;
}
export function streetGrade(x,z){
  return .015*x*x+.0016*z*z+.012*(1+Math.cos(x*1.8));
}
export function wade(depth){return 1-.77*smooth(depth/.55)}
export function resistance(speed,depth,dt){
  return speed/(1+dt*depth*(1.1+.44*Math.abs(speed)));
}
export function stormState(){
  return {...basin(),age:0,stress:0,fall:0,grid:true,isolated:false,repair:0,pump:0,cleared:false};
}
export function advanceStorm(e,dt,rain,wind){
  e.age+=dt;
  // A saturated root bed fails under gust load. The falling trunk strikes
  // the local feeder which stays isolated until the site is dry and checked.
  e.stress+=dt*Math.max(0,wind-1.4)*(.12+e.runoff*.33);
  if(e.stress>7||e.level>.17)e.fall=Math.min(1,e.fall+dt/1.85);
  if(e.fall>.83&&!e.isolated){e.grid=false;e.isolated=true}
  if(e.pumping)e.pump=Math.min(1,e.pump+dt*.5);
  fill(e,dt,rain,e.isolated?.007:.011,e.pump);
  const stable=e.runoff<.54&&e.age>20||e.pump===1&&e.age>35;
  if(e.safe&&e.level<.025&&stable)e.cleared=true;
  if(e.cleared&&e.technician){
    e.repair+=dt;
    if(e.repair>=5.5)e.grid=true;
  }
}
export function treeBlocks(x,z,r=0){
  const dz=z-Math.max(10.1,Math.min(z,16.8));
  return (x-11.1)**2+dz*dz<(.46+r)**2||(x-11.1)**2+(z-10.1)**2<(1.48+r)**2;
}

// Navigation on the quay uses half-metre cells, costed by the rising
// water and checked against the same obstacles as the player.
export function passage(start,goal,clear,depth){
  const w=117,h=52,size=w*h;
  const X=i=>(i%w-58)*.5,Z=i=>Math.floor(i/w)*.5;
  const at=p=>58+Math.round(p.x*2)+Math.round(p.z*2)*w;
  const a=at(start),b=at(goal);
  if(a<0||a>=size||b<0||b>=size)return [];
  const prev=new Int32Array(size).fill(-1),cost=new Float32Array(size).fill(Infinity);
  const open=[],state=new Int8Array(size);
  const free=i=>{
    if(i<0||i>=size)return false;
    if(!state[i])state[i]=clear(X(i),Z(i))?1:-1;
    return state[i]>0;
  };
  const push=(i,score)=>{
    let n=open.length;
    while(n>0){
      const j=(n-1)>>1;
      if(open[j].score<=score)break;
      open[n]=open[j];n=j;
    }
    open[n]={i,score};
  };
  const pop=()=>{
    const first=open[0],end=open.pop();
    if(open.length){
      let n=0;
      while(n*2+1<open.length){
        let j=n*2+1;
        if(j+1<open.length&&open[j+1].score<open[j].score)j++;
        if(open[j].score>=end.score)break;
        open[n]=open[j];n=j;
      }
      open[n]=end;
    }
    return first.i;
  };
  cost[a]=0;push(a,0);
  while(open.length){
    const i=pop();
    if(state[i]===2)continue;
    state[i]=2;
    if(i===b){
      const path=[goal];
      for(let j=prev[b];j!==a&&j!==-1;j=prev[j])path.push({x:X(j),z:Z(j)});
      return path.reverse();
    }
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
      const j=i+dx+dz*w;
      if(i%w+dx<0||i%w+dx>=w||state[j]===2||!free(j))continue;
      if(dx&&dz&&(!free(i+dx)||!free(i+dz*w)))continue;
      const c=cost[i]+(dx&&dz?1.414:1)*(1+depth(X(j),Z(j))*5);
      if(c>=cost[j])continue;
      cost[j]=c;prev[j]=i;push(j,c+2*Math.hypot(X(j)-goal.x,Z(j)-goal.z));
    }
  }
  return [];
}
