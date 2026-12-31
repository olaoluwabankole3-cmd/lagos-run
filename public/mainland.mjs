import {projects,marketPremium} from './city-growth.mjs';
// Coordinates are shared by the simulation, collision outlines and both maps.
export const mainlandLand=[[-512,580,236,132],[-383.5,580,29,18]];
export const mainlandDeck=(x,z,r=0)=>mainlandLand.some(([a,b,w,d])=>Math.abs(x-a)<=w/2-r&&Math.abs(z-b)<=d/2-r);
export const towns=['Yaba','Surulere'];
export const stopsML=towns.map((title,i)=>({id:'rail'+i,title:title+' station',x:-454-120*i,z:543,kind:'rail',i,label:'Ride'}));
export const markets=[
 {id:'bolts',title:'Tejuosho Textiles',goods:'Adire bundle',price:60,payout:155},
 {id:'shirts',title:'Stadium Sports',goods:'Jersey pack',price:80,payout:190}
].map((s,i)=>({...s,i,kind:'market',label:'Trade',x:stopsML[i].x+11,z:561}));
export const flats=stopsML.map(({x},i)=>({x,z:608,id:'flatML'+i,title:i?'Bode Thomas Court':'Sabo Court',i,price:i?1450:1250,kind:'flat',label:'Home'}));
export const mainlandSites=[...projects,...stopsML,...markets,...flats,...stopsML.map(({x},i)=>({
 x:x-11,z:561,i,id:'foodML'+i,title:i?'Mama T’s Kitchen':'Sabo Bakery',item:i?'moi':'bread',kind:'food',label:'Shop'
}))];
export const mainlandRoom=(x,z)=>projects.find(p=>Math.abs(x-p.x)<8&&z>=601&&z<=623)||flats.find(f=>Math.abs(f.x-x)<13&&z>=601&&z<=623);
export function mainlandState(raw){
 const count=n=>Number.isSafeInteger(n)&&n>0?n:0;
 const load=markets.find(m=>m.id===raw?.load);
 return {load:load?.id??null,...(load?{paid:Math.min(load.price,count(raw.paid)||load.price)}:{}),deals:count(raw?.deals),rides:count(raw?.rides),
  owned:flats.filter(f=>Array.isArray(raw?.owned)&&raw.owned.includes(f.id)).map(f=>f.id)};
}
export const currentQuote=(d,load)=>load.payout+marketPremium(d.development,1-load.i);
export function mainlandTrade(d,s,action,cash,menu){
 const state=d.mainland;
 const fail=message=>({ok:false,message});
 const done=(message,delta=0)=>({ok:true,message,delta});
 const short=fail('Not enough cash.');
 if(s.kind==='rail'&&action==='ride'){
   if(cash<10)return short;
   state.rides++;return done('Ticket issued.',-10);
 }
 if(s.kind==='food'&&action==='stock'){
   const food=menu.find(m=>m.id===s.item);
   if(cash<food.price)return short;
   if(d.bag.length>=8)return fail('Your food bag is full.');
   d.bag.push(food.id);return done(food.name+' added to your food bag.',-food.price);
 }
 if(s.kind==='market'){
   if(action==='source'&&!state.load){
     if(cash<s.price)return short;
     state.load=s.id;state.paid=s.price;return done('Take your '+s.goods.toLowerCase()+' to '+markets[1-s.i].title+'.',-s.price);
   }
   const load=markets[1-s.i];
   if(action==='sell'&&state.load===load.id){
     const revenue=currentQuote(d,load),cost=state.paid??load.price;
     state.deals++;state.load=null;delete state.paid;
     return done('Sold for ₦'+revenue+' · ₦'+(revenue-cost)+' profit before fares.',revenue);
   }
 }
 if(s.kind==='flat'){
   const owned=state.owned.includes(s.id);
   if(action==='deed'&&!owned){
     if(cash<s.price)return short;
     state.owned.push(s.id);return done('Keys collected. Rest here whenever you like.',-s.price);
   }
   if(action==='rest'&&owned)return done('Eight hours later · Energy restored.');
 }
 return fail('That choice is no longer available.');
}
// The train travels on a reserved right of way with two seconds of acceleration and braking.
export const rideDuration=15;
export function railPose(from,seconds){
 const t=Math.max(0,Math.min(rideDuration,seconds)),u=Math.max(0,Math.min(12,t-1.5));
 const distance=u<2?3*u*u:u>10?120-3*(12-u)**2:12*(u-1);
 const walk=Math.min(1,t/1.2,(15-t)/1.2);
 return {x:stopsML[from].x+(from?1:-1)*distance,walk,door:Math.min(1,Math.max(0,(1.5-Math.min(t,15-t))/.3))};
}
