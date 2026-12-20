import {ikejaInterior} from './ikeja.mjs';
import {mainlandRoom} from './mainland.mjs';
import {viRoom} from './victoria.mjs';
export const estates=[
  {id:'coral',name:'Coral Court',x:-57,price:1800,fee:160,color:0xb35634},
  {id:'palm',name:'Palm Grove',x:57,price:2200,fee:130,color:0x126458}
];
export const counters=[
  {id:'market',x:-23,z:605,title:'Shop at Market Pantry',label:'Shop'},
  {id:'adire',x:-23,z:619,title:'Browse Adire Studio',label:'Style'},
  {id:'grill',x:23,z:605,title:'Order at Ember Grill',label:'Order'},
  ...estates.flatMap(e=>[
    {id:e.id,x:e.x,z:572,title:e.name+' gate',label:'Gate',estate:e},
    {id:e.id+'Home',x:e.x,z:546,title:e.name+' villa',label:'Villa',estate:e}
  ])
];
export function venueAt(x,z){
  if(x< -385)return ikejaInterior(x-252,z)?.title;
  if(x< -130)return mainlandRoom(x-252,z)?.title;
  if(x>135&&z>=520)return viRoom(x-252,z)?.title;
  if(z<490)return ikoyiSites.find(s=>Math.abs(x-252-s.x)<(s.hotel?14:11)&&Math.abs(z-(s.hotel?408.5:457))<(s.hotel?10.5:9))?.title;
  if(z<530||z>630)return;
  if(z>=597&&z<=629&&Math.abs(x)>=13&&Math.abs(x)<=39)return x<0?'Palm Exchange':'Ember Grill';
  return estates.find(e=>Math.abs(x-e.x)<10&&z>=535&&z<=551)?.name;
}
export function lekkiState(saved){
  return {owned:estates.filter(e=>Array.isArray(saved?.owned)&&saved.owned.includes(e.id)).map(e=>e.id),
    order:estates.find(e=>saved?.order===e.id)?.id??null,
    deliveries:Number.isSafeInteger(saved?.deliveries)&&saved.deliveries>0?saved.deliveries:0};
}
export function transact(d,site,key,cash,groceries){
  const state=d.lekki;
  const fail=message=>({ok:false,message});
  const ok=(message,delta=0)=>({ok:true,message,delta});
  if(site==='market'){
    const item=groceries.find(g=>g.id===key);
    if(!item)return fail('Unavailable item.');
    if(d.bag.length>=8)return fail('Food bag full.');
    if(cash<item.price)return fail('Insufficient funds.');
    d.bag.push(key);return ok(item.name+' added to your food bag.',-item.price);
  }
  if(site==='adire'&&key==='buy'&&!d.prints){
    if(cash<120)return fail('You need ₦120.');
    d.prints=true;return ok('Indigo adire added to your wardrobe.',-120);
  }
  if(site==='grill'){
    if(key==='meal'){
      if(cash<45)return fail('You need ₦45.');
      d.meals++;return ok('Suya and grilled corn · Stamina restored.',-45);
    }
    if(key==='cancel'&&state.order){state.order=null;return ok('Order returned to the kitchen.');}
    if(key==='pack'&&!state.order){
      const e=estates[state.deliveries%2];state.order=e.id;
      return ok('Take the hot order to '+e.name+' gate.');
    }
  }
  const e=estates.find(e=>site===e.id||site===e.id+'Home');
  if(e&&site===e.id&&key==='handover'&&state.order===e.id){
    state.order=null;state.deliveries++;
    return ok('Order delivered · ₦'+e.fee+' received.',e.fee);
  }
  if(e&&site===e.id+'Home'){
    if(key==='deed'&&!state.owned.includes(e.id)){
      if(cash<e.price)return fail('You need ₦'+(e.price-cash)+' more.');
      state.owned.push(e.id);return ok('Welcome home. The gate will now open automatically.',-e.price);
    }
    if(key==='rest'&&state.owned.includes(e.id))return ok('Eight hours later · Stamina restored.');
  }
  return fail('This option is unavailable.');
}

// Ikoyi uses world coordinates. Deck rectangles are shared by the map and hull tests.
export const ikoyiLand=[[-146,432,156,84],[-233.5,434,23,18],[-191,479,3,14],[-110,479,3,14]];
export const ikoyiDeck=(x,z,r=0)=>ikoyiLand.some(([a,b,w,d])=>Math.abs(x-a)<=w/2-r&&Math.abs(z-b)<=d/2-r);
export const ikoyiSites=[
  {id:'oryx',title:'The Oryx',x:-207,z:413,hotel:true,price:120,label:'Check in'},
  {id:'lagosPearl',title:'Lagoon Pearl',x:-91,z:413,hotel:true,price:180,label:'Check in'},
  {id:'iroko',title:'Iroko House',x:-163,z:454,price:2400,label:'View home'},
  {id:'cove',title:'Cove Residence',x:-137,z:454,price:3000,label:'View home'}
];
export function ikoyiState(saved){
  return {member:saved?.member===true,owned:ikoyiSites.filter(s=>!s.hotel&&Array.isArray(saved?.owned)&&saved.owned.includes(s.id)).map(s=>s.id)};
}
export const marinaAccess=s=>s.member||s.owned.length>0;
export function ikoyiTrade(state,s,action,cash){
  const owned=state.owned.includes(s.id);
  const purchase=action==='deed'&&!s.hotel&&!owned;
  if(!purchase&&!(action==='rest'&&(s.hotel||owned)))return {ok:false,message:'Check your property rights.'};
  const price=owned?0:s.price;
  if(!(cash>=price))return {ok:false,message:'Insufficient funds.'};
  if(purchase)state.owned.push(s.id);
  if(s.hotel)state.member=true;
  return {ok:true,delta:price?-price:0,message:purchase?'Keys collected. Both private piers are yours to use.':'Eight hours later · Energy restored. Marina access included.'};
}
const bend=3.4*Math.PI;
export const ikoyiLap=2*(118+bend);
export function ikoyiTrafficPose(travel){
  const u=travel%ikoyiLap,back=u>=118+bend,t=back?u-118-bend:u,s=back?-1:1;
  const a=Math.max(0,t-118)/3.4;
  // Pull into the north kerb outside each lobby.
  const gap=Math.min(Math.abs(t-12),Math.abs(t-106));
  const inset=back&&gap<12?1.35*(1+Math.cos(Math.PI*gap/12)):0;
  return {x:-148+s*(Math.min(t,118)-59+3.4*Math.sin(a)),z:434+s*3.4*Math.cos(a)-inset,yaw:(back?Math.PI/2:-Math.PI/2)+a+(inset?Math.atan(1.35*Math.PI/12*Math.sin(Math.PI*(t-(t<59?12:106))/12)):0)};
}
