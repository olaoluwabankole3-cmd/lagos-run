import {hold,lien,payoff,pay} from './credit.mjs';
import {flats,towns} from './mainland.mjs';
import {estates,ikoyiSites} from './lekki.mjs';
import {projects,phase,price,capacity,level} from './city-growth.mjs';

// Site IDs are shared with the walk-in menus and waypoint system.
export const properties=[
  ...flats.map(f=>({...f,town:towns[f.i],book:'mainland',kind:'Flat'})),
  {id:'suite',title:'Eko House',town:'Àjàlá Quay',price:1500,kind:'Apartment'},
  ...estates.map(e=>({...e,title:e.name,town:'Lekki',book:'lekki',kind:'Villa'})),
  ...ikoyiSites.filter(h=>!h.hotel).map(h=>({...h,town:'Ikoyi',book:'ikoyi',kind:'Residence'})),
  {id:'records',title:'Lagoon Records',town:'Àjàlá Quay',price:750,shop:true,kind:'Record shop'},
  ...projects.map(p=>({id:p.id,title:p.title,town:p.town,price:p.i?3250:1950,shop:true,branch:p,kind:p.i?'Sportswear':'Bakery'}))
];
const areas=[...new Set(properties.map(p=>p.town))];
export const listing=id=>properties.find(p=>p.id===id);
export const residents=['Bola Adeyemi','Emeka Obi','Amaka Eze','Sade Bello','Tunde Yusuf','Bisi Okafor','Chidi Umeh','Ife Martins'];
export const term=7;
export const staffing=['Lean','Standard','Full team'];
export const money=n=>(n<0?'−':'')+'₦'+Math.abs(n).toLocaleString('en-NG');
const bound=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
const int=(n,min=0,max=1e8,fallback=0)=>Number.isSafeInteger(n)?bound(n,min,max):fallback;
export const account=(d,id)=>d.property.accounts[id];
export const listed=(d,id)=>!!account(d,id)?.asking;
export function ready(d,p){
  return !hold(d,p.id)&&(!p.branch||d.development[p.id].built===p.branch.finish);
}
function existingDeed(d,p){
  return p.book?d[p.book].owned.includes(p.id):d[p.id].owned;
}
function setDeed(d,p,owned){
  if(p.branch)return;
  if(p.book){
    const ids=d[p.book].owned;
    if(owned)ids.push(p.id);
    else if(ids.includes(p.id))ids.splice(ids.indexOf(p.id),1);
  }else d[p.id].owned=owned;
}
function ledger(raw,p){
  const a={
    basis:int(raw?.basis,1,20000,p.price),balance:int(raw?.balance,p.branch?-1e7:0),
    receipts:int(raw?.receipts),costs:int(raw?.costs),drawn:int(raw?.drawn),
    expenses:int(raw?.expenses),finance:p.shop?0:int(raw?.finance),
    pending:p.branch?int(raw?.pending):0,overhead:p.branch?int(raw?.overhead):0,net:int(raw?.net,-1e6,1e6),
    units:int(raw?.units),lastUnits:int(raw?.lastUnits),team:int(raw?.team,0,2,1)
  };
  if(!p.shop){
    const ask=int(raw?.asking,0,Math.round(p.price*.04));
    a.asking=ask>Math.round(p.price*.003)?ask:0;
    a.vacant=int(raw?.vacant,0,60);
    a.left=a.asking?int(raw?.left,0,term):0;
    a.tenant=a.left?int(raw?.tenant,0,residents.length-1):null;
    a.renew=raw?.renew!==false;
  }
  return a;
}
export function readProperty(d,raw){
  const book={day:int(raw?.day,1,1e8,1),areas:{},units:{},accounts:{}};
  for(const town of areas){
    const prices=raw?.areas?.[town];
    book.areas[town]=Array.isArray(prices)&&prices.length?prices.slice(-8).map(n=>int(n,720,1480,1000)):[1000];
  }
  for(const p of properties){
    const data=raw?.accounts?.[p.id],unit=raw?.units?.[p.id];
    if(!p.shop)book.units[p.id]={condition:int(unit?.condition,0,100,100),improved:unit?.improved===true};
    if(p.branch?data?.owned===true&&ready(d,p):existingDeed(d,p)){
      const a=book.accounts[p.id]=ledger(data,p);
      if(p.branch)a.owned=true;
      if(p.id==='suite'&&a.asking)d.suite.spawn=false;
    }
  }
  return book;
}
export function valuation(d,p){
  const book=d.property,u=book.units[p.id],s=d.development[p.id];
  const quality=u?(u.improved?1.115:1)-(100-u.condition)*.0025:
    p.branch?1+level(p.branch,s)*.09:1;
  const index=book.areas[p.town].at(-1);
  return Math.round(p.price*quality*index/1000);
}
export const quote=(d,id)=>valuation(d,listing(id));
export const rent=(d,p)=>Math.round(valuation(d,p)*.019);
export const serviceFee=(d,p)=>Math.max(3,Math.round(p.price*.003));
export const repairCost=(d,p)=>Math.ceil((100-d.property.units[p.id].condition)*p.price/1550);
export const fitCost=p=>Math.round(p.price*.16);
export const rate=(d,p,option)=>Math.round(rent(d,p)*[.88,1,1.18][option]);
export const available=(d,p)=>p.id==='records'?d.records.till:Math.max(0,account(d,p.id)?.balance||0);
export function sale(d,p){
  const gross=valuation(d,p),fee=Math.ceil(gross*.04);
  const stock=p.id==='records'?(6-d.records.stock)*20:0;
  const a=account(d,p.id);
  const remainder=p.id==='records'?d.records.till:a.balance+a.pending-a.overhead;
  const secured=lien(d,p.id),mortgage=secured?payoff(secured):0;
  return {gross,fee,stock,remainder,mortgage,net:gross-fee-stock+remainder-mortgage};
}
export function portfolio(d){
  let assets=0,collect=0,basis=0,count=0;
  for(const p of properties){
    const a=account(d,p.id);
    if(!a)continue;
    assets+=valuation(d,p);collect+=available(d,p);basis+=a.basis;count++;
  }
  return {assets,collect,basis,count};
}
// The first partial day is a price discovery period. Subsequent nightly
// closings use local trade and a slow, staggered regional business cycle.
function closeMarkets(d,disrupted){
  const book=d.property;
  if(++book.day===2)return;
  areas.forEach((town,i)=>{
    const history=book.areas[town],prior=history.at(-1);
    const p=projects.find(p=>p.town===town);
    let activity=0;
    if(p){
      const s=d.development[p.id];
      activity=phase(p,s)*19+Math.min(s.yesterday,32)*3;
    }else if(town==='Àjàlá Quay')activity=disrupted?-150:Math.min(55,d.orders*4);
    else if(town==='Lekki')activity=Math.min(60,d.lekki.deliveries*4);
    else activity=d.ikoyi.member?25:0;
    const cycle=78*Math.sin(book.day*.57+i*1.63)+55*Math.sin(book.day*.21-i*.6);
    const move=bound(Math.round((1000+activity+cycle-prior)*.33),-38,38);
    history.push(bound(prior+move,720,1480));
    if(history.length>8)history.shift();
  });
}
function settleRent(d,p,a){
  const u=d.property.units[p.id];
  a.net=0;
  if(!a.asking)return;
  if(a.left){
    const fee=serviceFee(d,p);
    a.net=a.asking-fee;a.balance+=a.net;a.receipts+=a.asking;a.costs+=fee;
    u.condition=Math.max(0,u.condition-2);
    if(--a.left)return;
    // A tenant accepts another week only at a competitive locked rate.
    if(a.renew&&u.condition>=60&&a.asking<=rent(d,p)*1.1){
      a.left=term;return;
    }
    a.tenant=null;a.asking=0;a.renew=true;return;
  }
  a.vacant++;
  const premium=a.asking/rent(d,p);
  const delay=premium<=.93?1:premium<=1.07?2:4;
  if(u.condition>=60&&premium<=1.28&&a.vacant>=delay){
    a.tenant=(d.property.day+properties.indexOf(p)*3)%residents.length;
    a.left=term;a.vacant=0;
  }
}
export const dailyWage=(p,team)=>(p.branch.i?36:13)*[1,2,4][team];
export function branchShift(d,p,s,visits){
  const a=account(d,p.id);
  if(!a)return visits;
  const team=a.team;
  // Wages accrue for hours under management. Inventory is on consignment
  // and the supplier is paid for each unit sold, even in a loss-making shift.
  a.overhead+=dailyWage(listing(p.id),team)/(p.close-p.open);
  return team===0?Math.min(visits,1):visits+(team===2?1:0);
}
export function branchSale(d,p,s,units){
  const a=account(d,p.id);
  if(!a)return;
  a.units+=units;
  a.pending+=price(p,s)*units;
  a.overhead+=(price(p,s)-p.margin)*units;
}
export function settleDay(d,disrupted){
  closeMarkets(d,disrupted);
  for(const p of properties){
    const a=account(d,p.id);
    if(!a)continue;
    if(!p.shop)settleRent(d,p,a);
    if(p.branch){
      const cost=Math.round(a.overhead);
      a.net=a.pending-cost;a.balance+=a.net;
      a.receipts+=a.pending;a.costs+=cost;a.lastUnits=a.units;
      a.units=a.overhead=a.pending=0;
    }
  }
}
export function releaseDeed(d,p){
  if(p.id==='suite'){d.suite.spawn=false;d.suite.fitted=[]}
  if(p.id==='records')Object.assign(d.records,{till:0,stock:0,sold:0,elapsed:0});
  setDeed(d,p,false);
  delete d.property.accounts[p.id];
}
export function propertyTrade(d,id,action,cash){
  const p=listing(id);
  const fail=message=>({ok:false,message});
  const ok=(message,delta=0)=>({ok:true,message,delta});
  if(!p)return fail('Unknown address.');
  const a=account(d,id),u=d.property.units[id],v=valuation(d,p);
  if(action==='buy'){
    if(a)return fail('You already hold this deed.');
    if(hold(d,id))return fail('Bank sale pending until day '+hold(d,id).until+'.');
    if(!ready(d,p))return fail('Sales open when construction finishes.');
    if(!(cash>=v))return fail('You need '+money(v-cash)+' more.');
    const entry=d.property.accounts[id]=ledger({basis:v},p);
    if(p.branch)entry.owned=true;
    if(id==='records')d.records.stock=6;
    setDeed(d,p,true);
    return ok('Deed registered · '+p.title+' · '+money(v),-v);
  }
  if(!a)return fail('You do not own this property.');
  if(action==='collect'){
    const due=available(d,p);
    if(!due)return fail('Nothing to collect yet.');
    if(id==='records')d.records.till=0;
    else a.balance=0;
    a.drawn+=due;
    return ok('Transferred '+money(due)+' to your wallet.',due);
  }
  if(action==='sell'){
    if(a.left)return fail('Wait for the current lease to end.');
    const deal=sale(d,p);
    if(cash+deal.net<0)return fail('Cover the outstanding costs first.');
    if(deal.mortgage)pay(d,lien(d,id),deal.mortgage,'Sale proceeds');
    releaseDeed(d,p);
    return ok('Sale completed · '+p.title+' · '+money(deal.net)+' net.',deal.net);
  }
  if(p.branch){
    const team=['lean','standard','full'].indexOf(action);
    if(team>=0&&team!==a.team){a.team=team;return ok('Staffing changed for the next trading hour.')}
    if(action==='express'){
      const s=d.development[id],qty=Math.min(12,capacity(p.branch,s)-s.stock);
      const fee=qty*(p.branch.i?4:2);
      if(qty<=0||!(cash>=fee))return fail(qty<=0?'Shelves are full.':'Insufficient delivery funds.');
      a.expenses+=fee;s.stock+=qty;
      return ok('Delivered '+qty+' units · '+money(fee)+' courier fee.',-fee);
    }
  }
  if(!u)return fail('No action available.');
  const choice=['quick','market','premium'].indexOf(action);
  if(choice>=0&&!a.left){
    if(u.condition<60)return fail('Repair this home before listing.');
    a.vacant=0;a.asking=rate(d,p,choice);a.renew=true;
    if(id==='suite')d.suite.spawn=false;
    return ok('Advertised at '+money(a.asking)+' per day.');
  }
  if(action==='withdraw'&&a.asking&&!a.left){
    a.asking=a.vacant=0;return ok('Listing removed. This home is yours to use.');
  }
  if(action==='renew'&&a.left){
    a.renew=!a.renew;
    return ok(a.renew?'Tenant may renew at the agreed rent.':'You get the keys back at lease end.');
  }
  const repair=action==='repair',cost=repair?repairCost(d,p):fitCost(p);
  if(repair?cost>0:action==='improve'&&!u.improved&&!a.left){
    if(!(cash>=cost))return fail('Insufficient funds for the work.');
    if(repair){u.condition=100;a.expenses+=cost}
    else{u.improved=true;a.basis+=cost}
    return ok(repair?'Repairs completed.':'Kitchen and lighting upgraded.',-cost);
  }
  return fail('This option is unavailable.');
}
