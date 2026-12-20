// Metres and seconds, tuned for the compact Lagos play area.
export const routes={
  heli:{title:'Lagoon patrol',pay:380,start:[-738,395],yaw:-Math.PI/2,
    gates:[[-590,352,48],[-395,363,55],[-548,463,49]]},
  jet:{title:'Island charter',pay:650,start:[-768,466],yaw:0,
    gates:[[-768,165,60],[-484,40,83],[-166,245,88],[-280,579,90],[-594,619,76],[-760,560,43]]}
};
export function newFlight(type){
 const route=routes[type];
 return {type,route,x:route.start[0],z:route.start[1],yaw:route.yaw,h:0,speed:0,climb:0,roll:0,pitch:0,turn:0,
   stage:0,assist:true,airborne:false,landed:false,result:'',paid:false,time:0};
}
export const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
const step=(x,t,d)=>x+clamp(t-x,-d,d);
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function target(f){
 return f.route.gates[f.stage]||(f.type==='jet'?[-768,445,0]:[...f.route.start,0]);
}
export function guidance(f){
 const [x,z,h]=target(f),dx=x-f.x,dz=z-f.z;
 return {distance:Math.hypot(dx,dz),delta:angle(Math.atan2(-dx,-dz)-f.yaw),h};
}
export function flightStep(f,dt,{power=0,steer=0,lift=0},blocked=()=>false){
 if(f.result)return;
 const plane=f.type==='jet',final=f.stage===f.route.gates.length;
 const {distance,delta,h}=guidance(f);
 // In assisted flight, level off when a held climb or descent reaches a gate's altitude.
 if(f.assist&&!final&&lift*(h-f.h-f.climb*.5)<=0)lift=0;
 f.time+=dt;
 const fail=reason=>{f.result=reason;};
 const runway=()=>Math.abs(f.x+768)<=8&&f.z>=325&&f.z<=487;
 const pad=()=>Math.hypot(f.x+738,f.z-395)<=8;
 const maxTurn=plane?.55:1.6;
 let desired=steer*maxTurn;
 if(f.assist&&!steer){
   let error=delta;
   if(plane&&final)error=angle(Math.atan2(f.x+768,Math.max(18,f.z-452))-f.yaw);
   if(!plane&&final&&distance<2)error=0;
   desired=clamp(error*1.85,-maxTurn,maxTurn);
 }
 if(plane){
   if(!f.airborne)desired=steer*.28;
   if(f.landed){
     desired=0;f.speed=step(f.speed,0,dt*(power<0?12:2));
   }else if(!f.airborne){
     f.speed=step(f.speed,power>0?33:0,dt*(power<0?12:power>0?6:2));
     if(f.speed>=23&&lift>0)f.airborne=true;
   }else{
     const cruise=final?21:32;
     f.speed=step(f.speed,power>0?39:power<0?13:cruise,dt*5);
   }
   if(f.airborne){
     const sink=Math.max(0,19-f.speed)*2.7;
     const rate=lift>0?10:lift<0?(f.h<9?-2.5:-9):0;
     f.climb=step(f.climb,rate-sink,dt*9);
   }
 }else{
   if(lift>0)f.airborne=true;
   const limit=f.assist?Math.min(29,Math.sqrt(Math.max(0,distance-1)*16)):29;
   const moving=f.airborne&&f.h>1;
   const forward=power>0?limit*(f.assist?clamp(Math.cos(delta)*1.6,0,1):1):power<0?-10:0;
   f.speed=step(f.speed,moving?forward:0,dt*10);
   f.climb=step(f.climb,lift>0?9:lift<0?(f.h<8?-2:-8):0,dt*11);
 }
 f.turn=step(f.turn,desired,dt*maxTurn*4);
 f.yaw=angle(f.yaw+f.turn*dt);
 f.roll=step(f.roll,clamp(f.turn*(plane?.87:.22),-.5,.5),dt*1.7);
 f.pitch=step(f.pitch,plane?f.climb*.024:f.climb*.016-f.speed*.009,dt*.8);
 f.x-=Math.sin(f.yaw)*f.speed*dt;f.z-=Math.cos(f.yaw)*f.speed*dt;
 f.h=Math.min(135,f.h+f.climb*dt);
 if(f.h===135)f.climb=Math.min(0,f.climb);
 if(f.x< -789||f.x>789||f.z< -688||f.z>706)return fail('Outside the flight area');
 if(plane&&!f.airborne&&!runway())return fail('Runway overrun');
 if(f.airborne&&f.h<=0){
   f.h=0;
   if(plane?!runway():!pad())return fail(plane?'Missed the runway':'Missed the helipad');
   if(f.climb< -4||Math.abs(f.roll)>.25||(!plane&&Math.abs(f.speed)>3))return fail('Hard landing');
   if(plane&&(Math.abs(f.yaw)>.17||f.speed>26||f.speed<17))return fail('Unsafe landing speed or heading');
   f.climb=0;f.airborne=false;f.landed=true;
   if(!final)return fail('Route incomplete');
 }
 if(f.landed&&(!plane||f.speed<.25)){f.result='success';return;}
 if(f.airborne&&blocked(f))return fail('Obstacle strike');
 const gate=f.route.gates[f.stage];
 if(gate&&Math.hypot(f.x-gate[0],f.z-gate[1])<(plane?27:18)&&Math.abs(f.h-gate[2])<=(plane?23:16))f.stage++;
}
export function claimFlight(f){
 if(f.result!=='success'||f.paid||f.stage!==f.route.gates.length||!f.landed)return 0;
 f.paid=true;return routes[f.type].pay;
}
