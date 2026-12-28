// Delta-v is measured on the struck vehicle, not the speedometer of the striker.
export function severity(delta,failed=false){
  return delta>=8?'medical':failed||delta>=5.5?'tow':delta>=2.8?'assist':null;
}
export function dispatch(kind,wet=0){
  const phases=[];
  function unit(type,delay,work){
    phases.push([type,'dispatch',delay*(1+.28*wet)],[type,'arrive',5],
      [type,'approach',3],[type,'work',work],[type,'return',3.5],[type,'depart',6]);
  }
  if(kind==='medical')unit('medical',5,8);
  if(kind==='assist')unit('assist',7,5);
  else unit('tow',kind==='medical'?2:8,6);
  return {kind,phases,index:0,t:0};
}
export function advance(job,dt){
  job.t+=dt;
  while(job.index<job.phases.length&&job.t>=job.phases[job.index][2]){
    job.t-=job.phases[job.index++][2];
  }
  const step=job.phases[job.index];
  if(!step)return null;
  const [unit,phase,duration]=step;
  const u=job.t/duration;
  return {unit,phase,u,ease:u*u*(3-2*u)};
}
export function diversion(distance,side,oncoming,shift){
  // Finish a committed pass before moving back into the queue.
  if(distance < -6||distance>24||Math.abs(side)>2)return 0;
  if(oncoming&&shift>-.4)return 0;
  return -2.7*Math.min(1,(24-distance)/12,(distance+6)/2);
}
export function roadsideFix(wear){
  // Restore mobility without erasing the dents, tyre damage or garage bill.
  wear.engine=Math.min(.48,wear.engine);
  wear.damage=Math.min(.75,wear.damage);
  wear.pull*=.5;
}
