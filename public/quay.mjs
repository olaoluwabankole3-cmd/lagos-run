import {expense,freeCash} from './business.mjs';
import {readCareer} from './careers.mjs';
import {readBank,bankAction} from './banking.mjs';
import {readProperty,propertyTrade,listed,listing} from './property.mjs';
import {projects,readDevelopment,developmentTrade,marketSale} from './city-growth.mjs';
import {addresses,ikejaState,ikejaTrade,inIkeja} from './ikeja.mjs';
import {mainlandSites,mainlandState,mainlandDeck,mainlandTrade} from './mainland.mjs';
import {viDeck,viSites,viState,viTrade} from './victoria.mjs';
import {ikoyiSites,ikoyiTrade,ikoyiState,ikoyiDeck,lekkiState,transact,counters} from './lekki.mjs';
export const mart={id:'mart',name:'Quay Fresh',owner:'Bisi',x:27.3,open:7,close:22};
export const groceries=[
 {id:'water',name:'Cold water',price:8,energy:15},
 {id:'zobo',name:'Hibiscus zobo',price:15,energy:30},
 {id:'bread',name:'Agege bread',price:20,energy:45},
 {id:'nuts',name:'Roasted groundnuts',price:12,energy:25}
];
export const specials=[
 {id:'moi',name:'Moi moi',price:22,energy:55},
 {id:'fish',name:'Grilled croaker',price:36,energy:90}
];
export const menu=[...groceries,...specials];
export const total=items=>items.reduce((sum,id)=>sum+groceries.find(g=>g.id===id).price,0);
export const readBag=items=>Array.isArray(items)?items.filter(id=>menu.some(g=>g.id===id)).slice(0,8):[];
export function foodTrade(state,action,site,cash,energy){
 const fail=message=>({ok:false,message});
 if(site==='bag'){
   const i=state.bag.indexOf(action);
   if(i<0)return fail('Your bag is out of that item.');
   if(energy>=1)return fail('Stamina is full. Save this for later.');
   const food=menu.find(g=>g.id===action);
   state.bag.splice(i,1);
   state.meals++;
   const gain=Math.min(1-energy,food.energy/100);
   return {ok:true,delta:0,gain,message:food.name+' · Stamina +'+Math.round(gain*100)+'%'};
 }
 const sale=site==='mart',items=sale?state.basket:[action];
 if(!items.length)return fail('Pick something from a shelf first.');
 if(state.bag.length+items.length>8)return fail('Your bag holds eight items. Make room first.');
 const price=sale?total(items):specials.find(g=>g.id===action).price;
 if(cash<price)return fail('You need ₦'+(price-cash)+' more.');
 state.bag.push(...items);
 if(sale)state.basket=[];
 return {ok:true,delta:-price,message:'Paid ₦'+price+' · Open Food bag on your phone to eat or drink.'};
}

// A fictional market in the channel, in the same metre grid as the existing marina.
export const centerX=-411, shoreZ=385, deck=.55;
export const docks=[{x:centerX,z:249,name:'Old Marina'},{x:centerX,z:376,name:'Àjàlá Quay'}];
export const venues=[
  {id:'kitchen',name:'Sade’s Kitchen',owner:'Sade',x:0,open:6,close:23,color:0xa6361b,sub:'JOLLOF   •   PLANTAIN   •   FRESH FISH'},
  {id:'cloth',name:'Ayo Adire',owner:'Ayo',x:15,open:8,close:20,color:0x214872,sub:'HAND DYED   /   LAGOS'},
  {id:'bank',name:'Quay Bank',owner:'Nneka',x:-15,open:8,close:18,color:0x075748,sub:'CASH   •   SAVINGS   •   ATM'},
];
export const records={id:'records',name:'Lagoon Records',owner:'Dami',x:18.2,open:9,close:22};
export const suiteX=-31.85;
export const fittings=[
  {id:'lounge',name:'Velvet sectional',price:180},
  {id:'gallery',name:'Lagos sunset triptych',price:95},
  {id:'bar',name:'Breakfast bar',price:140}
];
export const stops={
  workDrinks:{x:centerX+mart.x-2.22,z:shoreZ+44.6,name:'Quay Fresh · Chilled shelf'},
  workBread:{x:centerX+mart.x+2.22,z:shoreZ+44.6,name:'Quay Fresh · Bakery shelf'},
  dyeRack:{x:centerX+venues[1].x-3.33,z:shoreZ+25.35,name:'Ayo Adire · Left rack'},
  mart:{x:centerX+mart.x,z:shoreZ+46.9,name:mart.name},
  suite:{x:centerX+suiteX,z:shoreZ+43,name:'Eko House'},
  suiteBed:{x:centerX+suiteX+5.2,z:shoreZ+46,name:'Eko House · Bedroom'},
  records:{x:centerX+records.x,z:shoreZ+46,name:records.name},
  fola:{x:centerX-25.6,z:shoreZ+29,name:'Fola · West alley'},
  efe:{x:centerX+25.6,z:shoreZ+29,name:'Efe · East alley'},
  studio:{x:centerX,z:shoreZ+37,name:'Quay FM · Mixing desk'},
  flat:{x:centerX-18.2,z:shoreZ+38.6,name:'Palm Court · Flat 3'},
  inside:{x:centerX-18.2,z:shoreZ+45,name:'Palm Court · Home'},
  stall:{x:centerX-9,z:shoreZ+5,name:'Jetty Market'},
  market:{x:centerX,z:shoreZ+9,name:'Àjàlá Quay'},
  pier:{...docks[1],name:'Quay jetty'},
  marina:{...docks[0],name:'Marina jetty'},
  catch:{x:centerX+8,z:shoreZ+5,name:'Kunle’s fish stall'},
  ...Object.fromEntries(venues.map(v=>[v.id,{x:centerX+v.x,z:shoreZ+25,name:v.name}])),
};
export const openAt=(place,minute)=>minute>=place.open*60&&minute<place.close*60;
export function deckAt(x,z,r=0){
  const across=Math.abs(x-centerX);
  return (across<=43-r&&z>=shoreZ+r&&z<=shoreZ+54-r)||
    (across<=2-r&&((z>=238&&z<=255-r)||(z>=370+r&&z<=shoreZ+1)));
}
export function districtState(saved){
  const value=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const shop=saved?.records,owned=shop?.owned===true;
  const suite=saved?.suite,hasSuite=suite?.owned===true;
  const d={development:readDevelopment(saved?.development),ikeja:ikejaState(saved?.ikeja),mainland:mainlandState(saved?.mainland),vi:viState(saved?.vi),ikoyi:ikoyiState(saved?.ikoyi),lekki:lekkiState(saved?.lekki),bag:readBag(saved?.bag),basket:[],suite:{owned:hasSuite,spawn:hasSuite&&suite.spawn===true,
    fitted:fittings.filter(f=>hasSuite&&Array.isArray(suite.fitted)&&suite.fitted.includes(f.id)).map(f=>f.id)},
    records:{owned,vinyl:shop?.vinyl===true,stock:owned?Math.min(6,value(shop.stock)):0,
    till:owned?value(shop.till):0,sold:owned?value(shop.sold):0,
    elapsed:owned&&Number.isFinite(shop.elapsed)&&shop.elapsed>=0&&shop.elapsed<45?shop.elapsed:0},
    savings:value(saved?.savings),orders:value(saved?.orders),prints:saved?.prints===true,
    rides:value(saved?.rides),meals:value(saved?.meals),
    order:['collect','return'].includes(saved?.order)?saved.order:null};
  d.property=readProperty(d,saved?.property);
  d.bank=readBank(d,saved?.bank);
  d.career=readCareer(saved?.career,d.property.day);
  return d;
}
// Apply a transaction only after eligibility and place checks. The wallet and
// inventory are saved together by the owner of the island ledger.
export function trade(state,action,site,minute,cash,energy=0){
  if(action.startsWith('property/'))return propertyTrade(state,site,action.slice(9),cash);
  const id=site==='palmHome'?'palm':site==='coralHome'?'coral':site;
  // The remote broker and in-person purchases share an atomic deed transfer.
  const building=listing(id);
  if(building&&(building.book!=='lekki'||site!==id)){
    if(action===(id==='suite'?'purchase':'deed')){
      if(id==='records'&&!openAt(records,minute))return {ok:false,message:'Closed. Come back at 9:00.'};
      return propertyTrade(state,id,'buy',cash);
    }
    if(!building.shop&&listed(state,id))return {ok:false,message:'This home is reserved for tenants.'};
  }
  const airport=addresses.find(a=>a.id===site);
  if(airport)return ikejaTrade(state,airport,action,cash,menu);
  const project=projects.find(p=>p.id===site||action==='dispatch'&&p.supplier===site);
  if(project){
    const s=state.development[project.id],before=s.stock;
    const result=developmentTrade(state,project,site,action,minute,cash);
    const a=state.property.accounts[project.id];
    if(a&&result.ok&&action==='unload')a.business.today.received+=s.stock-before;
    return result;
  }
  const addressML=mainlandSites.find(s=>s.id===site);
  if(addressML){
    const result=mainlandTrade(state,addressML,action,cash,menu);
    if(result.ok)marketSale(state.development,site,action);
    return result;
  }
  const vi=viSites.find(s=>s.id===site);if(vi)return viTrade(state.vi,vi,action,minute,cash,energy);
  const address=ikoyiSites.find(s=>s.id===site);if(address)return ikoyiTrade(state.ikoyi,address,action,cash);
  if(counters.some(c=>c.id===site))return transact(state,site,action,cash,groceries);
  const store=site==='mart'?mart:site==='records'?records:venues.find(p=>p.id===site);
  const reject=message=>({ok:false,message});
  const done=(message,delta=0)=>({ok:true,message,delta});
  if(store&&!openAt(store,minute))return reject('Closed. Come back at '+store.open+':00.');
  if(site==='mart'&&action!=='checkout'){
    if(action==='clear')state.basket=[];
    else if(action==='undo')state.basket.pop();
    else if(groceries.some(g=>g.id===action)&&state.basket.length<8)state.basket.push(action);
    else return reject('Basket full or unknown product.');
    return done('Basket updated. Pay Bisi at the back of the shop.');
  }
  if(site==='bag'||site==='mart'||site==='kitchen'&&specials.some(g=>g.id===action))
    return foodTrade(state,action,site,cash,energy);
  if(site==='suite'){
    const home=state.suite;
    if(!home.owned)return reject('Buy Eko House before managing it.');
    if(action==='wake'){
      home.spawn=!home.spawn;
      return done(home.spawn?'You’ll wake up in the bedroom next time you load.':'You’ll return to the mission checkpoint.');
    }
    if(action==='rest')return done('You slept for eight hours. Stamina restored.');
    const item=fittings.find(f=>f.id===action);
    if(!item||home.fitted.includes(action))return reject('No changes made.');
    if(cash<item.price)return reject('You need ₦'+item.price+' for this item.');
    home.fitted.push(action);
    return done(item.name+' installed.',-item.price);
  }
  if(site==='records'){
    const r=state.records;
    if(action==='vinyl'&&!r.vinyl){
      if(cash<60)return reject('You need ₦60 for the record.');
      r.vinyl=true;
      return done('Now playing Lagoon Sessions. Select it again on your radio.',-60);
    }
    if(!r.owned)return reject('Only the owner can manage this shop.');
    if(action==='stock'){
      if(r.stock>3)return reject('Make room for three more records first.');
      if(cash<60)return reject('You need ₦60 for three records.');
      r.stock+=3;
      const a=state.property.accounts.records;
      expense(a,60);a.business.today.received+=3;
      return done('Three records added to the display.',-60);
    }
    if(action==='takings'&&freeCash(state,'records')){
      const total=freeCash(state,'records');r.till-=total;state.property.accounts.records.drawn+=total;
      return done('Collected ₦'+total+' from the till.',total);
    }
  }
  if(site==='bank'&&(action==='deposit'||action==='withdraw')){
    return bankAction(state,{type:action,amount:50},cash);
  }
  if(site==='kitchen'){
    if(action==='meal'){
      if(cash<40)return reject('A plate costs ₦40. Try the fish run first.');
      state.meals++;
      return done('Hot jollof and plantain. Stamina restored.',-40);
    }
    if(action==='accept'&&!state.order){
      state.order='collect';
      return done('Collect the cooler from Kunle at the blue stall by the water.');
    }
    if(action==='deliver'&&state.order==='return'){
      state.orders++;state.order=null;
      return done('Fresh catch delivered. Sade paid you ₦250.',250);
    }
  }
  if(site==='catch'&&action==='collect'&&state.order==='collect'){
    state.order='return';
    return done('Cooler collected. Bring it back to Sade’s counter.');
  }
  if(site==='cloth'&&action==='buy'&&!state.prints){
    if(cash<120)return reject('You need ₦120 for the indigo print.');
    state.prints=true;return done('Indigo adire unlocked in your wardrobe.',-120);
  }
  return reject('That action is no longer available.');
}
// A shuttle leaves each stop every 36 simulation seconds. The two ends
// have separate dwell windows. Cosine easing slows the boat at the pontoon.
export function sailing(seconds){
  const t=(seconds%36+36)%36,from=t<18?0:1,phase=t%18;
  const progress=(1-Math.cos(Math.PI*Math.max(0,phase-6)/12))/2;
  return {from,docked:phase<6,phase,z:docks[from].z+(docks[1-from].z-docks[from].z)*progress,
    speed:Math.sin(progress===0?0:(phase-6)*Math.PI/12)*Math.PI*127/24};
}
export function secondsToDock(seconds,stop){
  const phase=((seconds-stop*18)%36+36)%36;
  return phase<4?0:36-phase;
}

// Trading time advances only during active play. Waiting overnight or
// skipping the clock never creates a batch of unearned sales.
export function shopTick(r,minute,dt,rate=45){
  if(!r.owned||!r.stock||!openAt(records,minute)||!Number.isFinite(dt)||dt<=0)return false;
  r.elapsed+=dt;
  while(r.elapsed>=45&&r.stock){
    r.elapsed-=45;r.stock--;r.sold++;r.till+=rate;
  }
  if(!r.stock)r.elapsed=0;
  return true;
}

// Compressed Lagos waterfront extension. World coordinates are in metres.
export const linkX=-252;
export const lekkiDrop={x:linkX-3,z:604,name:'Lekki · The Palm Exchange'};
export function linkDeck(x,z,r=0){
  const dx=Math.abs(x-linkX);
  return inIkeja(x,z,r)||mainlandDeck(x,z,r)||viDeck(x,z,r)||ikoyiDeck(x,z,r)||(z>=220&&z<=508&&dx<=9-r)||(z>=504+r&&z<=660-r&&dx<=121-r);
}
export function linkHeight(z){return deck*Math.max(0,Math.min(1,(z-220)/24));}
export function linkProgress(stage,x,z,speed){
  if(!linkDeck(x,z))return 0;
  if(stage===0&&z<=256)return 1;
  if(stage===1&&z>=366&&z<=391)return 2;
  if(stage===2&&z>=504&&z<525)return 3;
  if(stage===3&&Math.hypot(x-lekkiDrop.x,z-lekkiDrop.z)<5&&speed<.5)return 4;
  return stage;
}

// Return along the opposite lane on Admiralty's two waterfront loops.
export function lekkiTrafficPose(x,travel){
  const length=118,r=3.6,half=length+Math.PI*r;
  const t=travel%(2*half),out=t<half,u=t%half;
  const angle=Math.max(0,(u-length)/r);
  const dx=r*Math.cos(angle),z=u<=length?523+u:641+r*Math.sin(angle);
  return {x:x+(out?-dx:dx),z:out?z:1164-z,yaw:(out?Math.PI:0)+angle};
}
