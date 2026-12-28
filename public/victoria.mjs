// World coordinates. The west apron overlaps the Lekki seawall opening.
export const viLand=[[-18,580,192,120],[-122.5,580,25,18]];
export const viDeck=(x,z,r=0)=>viLand.some(([a,b,w,d])=>Math.abs(x-a)<=w/2-r&&Math.abs(z-b)<=d/2-r);
export const viSites=[
 {id:'arc',title:'Arc Motors',x:-76,z:553,label:'Valet',car:0,price:300,sub:'Toyota GR Supra',color:0x8d2f29},
 {id:'exchange',title:'Atlantic Exchange',x:-18,z:553,label:'Dispatch',sub:'Corporate courier desk',color:0x163d4e},
 {id:'crest',title:'Crest Performance',x:40,z:553,label:'Valet',car:1,price:420,sub:'Ford Mustang GTD',color:0x254e77},
 {id:'pepper',title:'Pepper Yard',x:-76,z:607,label:'Order',price:35,gain:.55,sub:'Ofada rice and ayamase',color:0xa74825},
 {id:'pulse',title:'Pulse VI',x:-18,z:607,label:'DJ booth',sub:'Beat challenge · 20:00–04:00',color:0x61205d},
 {id:'tide',title:'Tide Kitchen',x:40,z:607,label:'Order',price:55,gain:.95,sub:'Grilled prawns and plantain',color:0x156559}
];
export const viRoom=(x,z)=>viSites.find(s=>Math.abs(s.x-x)<18&&Math.abs(z-(s.z<580?551:609))<14);
export const clubOpen=m=>m>=1200||m<240;
export const beatTime=600;
export const hitBeat=(ms,index)=>Math.abs(ms-(index+3)*beatTime)<=145;
export function viState(raw){
 const target=viSites.find(s=>s.gain&&s.id===raw?.target);
 return {valet:viSites.filter(s=>s.car!=null&&Array.isArray(raw?.valet)&&raw.valet.includes(s.id)).map(s=>s.id),
   target:target?.id??null,runs:Number.isSafeInteger(raw?.runs)&&raw.runs>=0?raw.runs:0,
   best:Number.isInteger(raw?.best)&&raw.best>=0&&raw.best<=12?raw.best:0};
}
export function viTrade(v,s,key,minute,cash,energy){
 const ok=(message,delta=0,gain=0)=>({ok:true,message,delta,gain});
 const fail=message=>({ok:false,message});
 if(key==='order'&&s.gain){
   if(energy>=1)return fail('Already full.');
   if(cash<s.price)return fail('Insufficient funds.');
   return ok(s.sub+' served.',-s.price,s.gain);
 }
 if(key==='valet'&&s.car!=null){
   if(v.valet.includes(s.id))return ok('Collection included.');
   if(cash<s.price)return fail('Insufficient funds.');
   v.valet.push(s.id);return ok('Valet membership saved.',-s.price);
 }
 if(key==='accept'&&s.id==='exchange'&&!v.target){
   v.target=v.runs%2?'tide':'pepper';
   return ok('Deliver the signed contract to '+viSites.find(a=>a.id===v.target).title+'.');
 }
 if(key==='contract'&&v.target===s.id){
   v.target=null;v.runs++;return ok('Contract delivered · ₦140 received',140);
 }
 if(s.id==='pulse'&&clubOpen(minute)&&/^score:([0-9]|1[012])$/.test(key)){
   const score=Number(key.slice(6)),prize=v.best<9&&score>=9?200:0;
   v.best=Math.max(v.best,score);
   return ok(score+'/12 on beat'+(prize?' · ₦200 received':' · Best '+v.best+'/12'),prize);
 }
 return fail('This action is unavailable.');
}

const bend=4*Math.PI;
export const viLap=2*(164+bend);
export function viPose(travel){
 const u=travel%viLap,back=u>=viLap/2,t=back?u-viLap/2:u,s=back?-1:1;
 const a=Math.max(0,t-164)/4;
 return {x:-18+s*(Math.min(t,164)-82+4*Math.sin(a)),z:580+s*4*Math.cos(a),yaw:(back?Math.PI/2:-Math.PI/2)+a};
}
// A pedestrian phase alternates between the two crossings.
export function viLight(x,time){
 const phase=(time+(x>0?10:0))%22;
 return phase<6?'red':phase<19?'green':'amber';
}
export function viGap(travel,time,speed=0,length=2.3){
 const half=viLap/2,back=travel%viLap>=half,t=travel%half;
 for(const x of (back?[11,-47]:[-47,11])){
   const gap=(back?64-x:x+100)-2.7-length-t,color=viLight(x,time);
   if(gap>=-.001&&(color==='red'||color==='amber'&&speed*speed<=8*gap))return Math.max(0,gap);
 }
 return Infinity;
}
