// Game time and fictional in-game tariffs.
export function readCare(s){
  const safe=n=>Number.isSafeInteger(n)&&n>0?n:0;
  return {injury:Number.isFinite(s?.injury)?Math.max(0,Math.min(1,s.injury)):0,
    treated:!!s?.treated,care:safe(s?.care),transport:safe(s?.transport)};
}
export function recover(c,b,dt,pace){
  if(b.hurt>c.injury+.001){
    if(b.hurt>c.injury+.05)c.treated=false;
    c.injury=b.hurt;
  }
  const rate=(c.treated?.012:.004)*(pace>3?.32:pace>.25?.7:1);
  c.injury=Math.max(0,c.injury-dt*rate);
  if(!c.injury)c.treated=false;
  b.hurt=c.injury;
}
export function treat(c,b,ambulance){
  if(!c.injury||c.treated)return 0;
  const fee=25+Math.ceil(c.injury*60);
  c.care+=fee;
  if(ambulance)c.transport+=35;
  c.treated=true;
  b.hurt=c.injury*=.43;
  b.trip=b.pain=b.flinch=0;
  b.fatigue*=.4;
  return fee+(ambulance?35:0);
}
export function settle(c,available){
  const n=Math.max(0,Math.min(Math.floor(available),c.care+c.transport));
  const ride=Math.min(n,c.transport);
  c.transport-=ride;c.care-=n-ride;
  return n;
}
