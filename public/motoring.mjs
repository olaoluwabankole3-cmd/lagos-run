// Phase is one full out-and-back stroke. Speed changes apply to the
// next stroke so an intermittent sweep can finish and park after rain.
export function wipeStep(s,dt,rain,speed,powered=true){
  if(dt<=0)return;
  const airflow=Math.min(1,Math.abs(speed)/32);
  const load=Math.min(1,rain*(1+.55*airflow));
  s.water=rain+(s.water-rain)*Math.exp(-dt*(rain>s.water?1.45:.106+.11*airflow));
  s.age+=dt;
  if(s.phase>=1){
    s.delay-=dt;
    if(!powered||load<.045)return;
    s.delay=Math.min(s.delay,Math.max(0,2.8-5*load));
    if(s.delay>0)return;
    s.previousGap=s.completed?s.age:30;
    s.phase=0;s.duration=1.35-.62*load;
  }
  s.phase=Math.min(1,s.phase+dt/s.duration);
  s.age=0;
  if(s.phase===1){
    s.completed=true;
    s.delay=Math.max(0,2.8-5*load);
  }
}
export const glassState=()=>({phase:1,duration:1,delay:0,age:30,water:0,previousGap:30,completed:false});

// Sample each contact patch independently. Changes in height at a deck
// joint are bounded by tyre travel, keeping ledges from launching the car.
export function rideStep(s,dt,wheels,pos,yaw,ground,tall){
  if(!wheels?.length||dt<=0)return;
  const sn=Math.sin(yaw),cs=Math.cos(yaw);
  let front=0,rear=0,left=0,right=0,base=0,track=0;
  for(const w of wheels){
    const x=pos.x+cs*w.x+sn*w.z,z=pos.z+cs*w.z-sn*w.x;
    const delta=ground(x,z)-pos.y;
    const surface=.0035*Math.sin(x*1.12+z*1.8)+.002*Math.sin(z*4.7-x*2.1);
    const y=Math.min(.072,Math.max(-.072,delta+surface));
    w.travel=y;
    if(w.index<2)front+=y;else rear+=y;
    if(w.x<0)left+=y;else right+=y;
    base+=Math.abs(w.z);track+=Math.abs(w.x);
  }
  const lift=(front+rear)*.25,grade=(front-rear)/Math.max(1,base),bank=(right-left)/Math.max(1,track);
  const k=tall?94:152,d=tall?13:17;
  while(dt>0){
    const h=Math.min(dt,1/120);
    s.dy+=((lift-s.lift)*k-d*s.dy)*h;
    s.lift+=s.dy*h;
    s.grade+=(grade-s.grade)*(1-Math.exp(-h*11));
    s.bank+=(bank-s.bank)*(1-Math.exp(-h*11));
    dt-=h;
  }
}
