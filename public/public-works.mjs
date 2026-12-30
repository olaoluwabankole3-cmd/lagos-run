// Work orders use minutes actually worked. No progress is awarded from the
// device clock. A skipped day and a day spent driving have the same shifts.
export const programmes={
  quay:[
    [90,'Survey & isolation','The shops are on backup power. We’re checking the feeder.'],
    [350,'Clearing the palm','We’re cutting up the trunk. Keep to the shop side.'],
    [690,'New feeder cabinet','The path is clear. We’re replacing the damaged cable and cabinet.'],
    [1030,'Lighting installation','The new feeder is in. We still have to test the streetlight.'],
    [1380,'Replanting & cleanup','Mains power is back. We’re staking the new palm.'],
    [Infinity,'Promenade reopened','Mains power restored. The promenade is clear.']
  ],
  road:[
    [90,'Survey & marking','Floodwater washed out the road. Slow down by the cones.'],
    [420,'Breaking out asphalt','We’re lifting the broken surface. Watch the loose stone.'],
    [870,'Drainage & base course','We’re fitting the new drain and compacting the base.'],
    [1170,'Laying asphalt','Fresh asphalt. Give the roller some room.'],
    [1530,'Sealing & line marking','We’re sealing the edges and reinstating the road markings.'],
    [Infinity,'Both lanes open','The resurfacing is finished and the new drain is open.']
  ]
};
export const sites=Object.keys(programmes);
const total=k=>programmes[k].at(-2)[0];
export function readRecovery(data){
  const out={day:Number.isSafeInteger(data?.day)&&data.day>0&&data.day<1e8?data.day:1};
  for(const k of sites){
    const n=data?.[k];
    out[k]=Number.isFinite(n)&&n>=0?Math.min(total(k),n):-1;
  }
  return out;
}
export function stage(book,k){
  return book[k]<0?-1:programmes[k].findIndex(([end])=>book[k]<end);
}
export const pending=(book,k)=>book[k]>=0&&book[k]<total(k);
export function report(book,k){
  if(pending(book,k))return false;
  book[k]=0;
  return true;
}
export function shift(minute){
  return minute>=420&&minute<720||minute>=780&&minute<1080;
}
function clocked(minute){
  const t=minute%1440;
  return 600*Math.floor(minute/1440)+Math.max(0,Math.min(300,t-420))+Math.max(0,Math.min(300,t-780));
}
export function advanceWorks(book,start,minutes,holdQuay=false,holdRoad=false){
  if(!(minutes>0)||!Number.isFinite(minutes))return start;
  const end=start+minutes;
  book.day+=Math.floor(end/1440);
  const worked=clocked(end)-clocked(start);
  if(worked>0){
    for(const k of sites)if(pending(book,k)&&!(k==='quay'?holdQuay:holdRoad)){
      book[k]=Math.min(total(k),book[k]+worked);
    }
  }
  return end%1440;
}
export function bulletin(book,k,minute,hold){
  const phase=stage(book,k);
  if(phase<0)return '';
  const label=programmes[k][phase][1];
  if(!pending(book,k))return label;
  const status=hold?'On hold':shift(minute)?'On site':minute>=720&&minute<780?'Back at 13:00':'Back at 07:00';
  return label+' · '+status+' · '+Math.floor(100*book[k]/total(k))+'%';
}
// Three patches share the pavement coordinates used by the visual surface.
// Sample each wheel separately so the blow lands on the correct axle.
export const holes=[[2.03,1.65,.81,1.24],[1.18,-1.43,.54,.79],[3.22,-.18,.88,1.53]];
export function roadDip(phase,x,z){
  if(phase<0||phase>3||x<.4||x>4.3||Math.abs(z)>3.6)return 0;
  if(phase>=2){
    const taper=Math.min(1,(x-.4)*5,(3.6-Math.abs(z))*4,(4.3-x)*5);
    return taper*(phase===2?-.031+.011*Math.sin(18*z+9*x):.009);
  }
  let deep=0;
  for(const [u,v,w,h] of holes){
    const d=((x-u)/w)**2+((z-v)/h)**2;
    deep=Math.max(deep,Math.min(1,(1-d)*2.2));
  }
  return deep?-.069*deep:0;
}
