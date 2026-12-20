// The island shuttle is a sightseeing circuit, returning to the opposite hall at Ikeja.
export const halls=['domestic','international'];
export const hallZ=[368,440];
export const hallName=['Domestic','International'];
export const ticketCode=i=>i?'LR 208':'LR 107';
export const gateName=i=>i?'B2':'A1';
export const bagTags=['Amber 18','Blue 42','Mint 73'];
export const servicePoints=hallZ.flatMap((z,i)=>[
 {id:'drop'+i,i,x:-670,z:z-11,title:'Bag drop',label:'Tag bag',sub:'Check your suitcase'},
 {id:'gate'+i,i,x:-670,z:z+13,title:'Gate '+gateName(i),label:'Board',sub:'Scan your boarding pass'},
 {id:'claim'+i,i,x:-670,z:z-17,title:'Baggage claim',label:'Claim',sub:'Match your bag tag'}
]);
export function passengerState(raw){
 const total=Number.isSafeInteger(raw?.total)&&raw.total>=0?raw.total:0;
 const valid=[0,1].includes(raw?.from)&&['drop','gate','claim'].includes(raw?.stage);
 return {total,from:valid?raw.from:null,stage:valid?raw.stage:null,tag:valid?(total+raw.from)%bagTags.length:null};
}
export function nextService(s){
 if(!s.stage)return;
 return servicePoints.find(a=>a.id===s.stage+(s.stage==='claim'?1-s.from:s.from));
}
export function ticketAction(s,i,key,tag){
 if(![0,1].includes(i))return false;
 if(key==='check'&&!s.stage){
   s.from=i;s.stage='drop';s.tag=(s.total+i)%bagTags.length;return true;
 }
 if(!s.stage)return false;
 if(i===s.from){
   if(key==='drop'&&s.stage==='drop'){s.stage='gate';return true;}
   if(key==='land'&&s.stage==='gate'){s.stage='claim';return true;}
   if(key==='cancel'&&s.stage!=='claim'){s.stage=s.from=s.tag=null;return true;}
 }
 if(key==='claim'&&s.stage==='claim'&&i!==s.from&&tag===s.tag){
   s.total++;s.stage=s.from=s.tag=null;return true;
 }
 return false;
}

// Seconds, world position and tangent in metres per second. The tangent is
// continuous at runway rotation, touchdown and each turn on the circuit.
const track=[
 [0,-737,364,0,0,0,0],[12,-737,364,0,0,0,0],
 [17,-757,364,0,-4,0,0],[21,-768,376,0,0,4,0],
 [26,-768,452,0,0,26,0],[30,-760,570,39,10,29,12],
 [36,-601,625,99,35,-6,5],[43,-381,489,111,19,-31,0],
 [52,-274,176,112,22,-25,0],[58,-94,156,111,22,23,0],
 [66,-133,423,109,-22,30,0],[74,-379,592,98,-34,12,-3],
 [81,-629,637,72,-35,-2,-4],[87,-768,551,32,0,-26,-8],
 [91,-768,448,1,0,-23,-3],[92,-768,426,0,0,-19,0],
 [96,-768,379,0,0,-5,0],[100,-754,364,0,5,0,0],
 [106,-737,364,0,0,0,0]
];
export const arrival=106,turnaround=115;
function sample(t){
 const b=track.findIndex(p=>p[0]>=t);
 if(b<=0)return [-737,364,0];
 const u=track[b-1],v=track[b],dt=v[0]-u[0],q=(t-u[0])/dt;
 return [1,2,3].map(k=>u[k]+(v[k]-u[k])*q*q*(3-2*q)+dt*q*(1-q)*((1-q)*u[k+3]-q*v[k+3]));
}
export function shuttlePose(t){
 const [x,z,h]=sample(t),a=sample(t-.04),b=sample(t+.04);
 const dx=b[0]-a[0],dz=b[1]-a[1],speed=t<=12||t>=arrival?0:Math.hypot(dx,dz)/.08;
 const yaw=t<=17||t>=106?-Math.PI/2:t<21?-Math.PI/2-Math.PI*(t-17)/8:Math.atan2(-dx,-dz);
 const bank=h>6?Math.max(-.39,Math.min(.39,((x-a[0])*(b[1]-z)-(z-a[1])*(b[0]-x))*-15)):0;
 const phase=t<12?'Boarding':t<21?'Pushback':t<30?'Takeoff':t<81?'Lagos sightseeing loop':t<92?'Final approach':t<106?'Taxi to stand':'Disembarking';
 return {x,z,h,yaw,speed,bank,pitch:Math.atan2(b[2]-a[2],Math.max(.5,Math.hypot(dx,dz)))*.55,phase};
}
