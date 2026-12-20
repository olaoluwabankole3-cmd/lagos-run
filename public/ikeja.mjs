// World metres. The apron overlaps Market Road at the west end of Surulere.
export const ikejaLand=[[-711,490,138,340],[-636,580,22,18]];
export const inIkeja=(x,z,r=0)=>ikejaLand.some(([a,b,w,d])=>Math.abs(x-a)<=w/2-r&&Math.abs(z-b)<=d/2-r);
export const addresses=[
 {id:'domestic',title:'Domestic Terminal',label:'Check in',x:-670,z:368,kind:'terminal',sub:'T1 • Domestic flights'},
 {id:'international',title:'International Terminal',label:'Check in',x:-670,z:440,kind:'terminal',sub:'T2 • International flights'},
 {id:'palmAir',title:'Palm Lodge',label:'Check in',x:-670,z:530,kind:'hotel',price:85,sub:'Airport Road'},
 {id:'gra',title:'GRA Suites',label:'Check in',x:-670,z:618,kind:'hotel',price:125,sub:'Ikeja GRA'},
 {id:'village',title:'Computer Village',label:'Shop',x:-730,z:515,kind:'store',sub:'Electronics • Driver passes'},
 {id:'allen',title:'Allen Avenue',label:'Food',x:-730,z:604,kind:'food',sub:'Kitchen • Grilled croaker'}
];
export const ikejaInterior=(x,z)=>addresses.find(a=>Math.abs(x-(a.x+Math.sign(a.x+700)*4))<12&&Math.abs(a.z-z)<21);
export const runs=[
 {id:'depart',name:'Amaka',from:addresses[2],to:addresses[0],x:-690,dir:-1,pay:210},
 {id:'arrive',name:'Femi',from:addresses[1],to:addresses[3],x:-710,dir:1,pay:240}
];
export const curb=(job,drop=false)=>({x:job.x,z:(drop?job.to:job.from).z});
export function stopped(job,drop,p,yaw,speed){
 const bay=curb(job,drop);
 return Math.abs(bay.x-p.x)<=1.7&&Math.abs(bay.z-p.z)<=3.4&&speed<.5&&-Math.cos(yaw)*job.dir>.91;
}
export function ikejaState(raw){
 const count=v=>Number.isSafeInteger(v)&&v>0?v:0;
 return {flights:count(raw?.flights),pass:raw?.pass===true,stays:count(raw?.stays),fares:count(raw?.fares),clean:Math.min(count(raw?.fares),count(raw?.clean))};
}
export function ikejaTrade(d,site,key,cash,menu){
 const ok=(delta,message)=>({ok:true,delta,message}),fail=message=>({ok:false,message});
 const s=d.ikeja;
 if(site.kind==='hotel'&&key==='rest'&&cash>=site.price){
   s.stays++;return ok(-site.price,'Eight hours later · Energy restored.');
 }
 if(site.kind==='store'&&key==='pass'&&!s.pass&&cash>=350){
   s.pass=true;return ok(-350,'Driver pass active · ₦40 extra on every airport fare.');
 }
 if(site.kind==='food'&&key==='fish'){
   const food=menu.find(g=>g.id==='fish');
   if(d.bag.length>=8)return fail('Your food bag is full.');
   if(cash>=food.price){d.bag.push(food.id);return ok(-food.price,'Grilled croaker added to your food bag.');}
 }
 return fail('Check your balance and eligibility.');
}
export function payRide(state,trip){
 if(!runs.includes(trip?.job)||trip.phase!=='complete')return 0;
 trip.phase='paid';
 state.fares++;if(trip.clean)state.clean++;
 return trip.job.pay+(trip.clean?60:0)+(state.pass?40:0);
}
export const airportLap=2*(282+Math.PI*3.6);
export function airportPose(travel){
 const u=travel%airportLap,back=u>=airportLap/2,t=back?u-airportLap/2:u,s=back?-1:1;
 const a=Math.max(0,t-282)/3.6;
 return {x:-700+s*3.6*Math.cos(a),z:490-s*(Math.min(282,t)-141+3.6*Math.sin(a)),yaw:(back?Math.PI:0)+a};
}
