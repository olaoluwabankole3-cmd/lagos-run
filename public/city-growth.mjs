import {shift} from './public-works.mjs';

// The two outer plots face Market Road. The existing market businesses
// remain at their stalls and supply these branches across the street.
export const projects=[
 {id:'bakehouse',i:0,x:-412,z:599,town:'Yaba',title:'Sabo Bakehouse',supplier:'foodML0',origin:'Sabo Bakery',
  finish:1480,open:7,close:20,fee:65,margin:6,cost:20,threshold:144,product:'Agege bread',extension:'Zobo counter'},
 {id:'showroom',i:1,x:-616,z:599,town:'Surulere',title:'Stadium Sports Hall',supplier:'shirts',origin:'Stadium Sports',
  finish:1930,open:9,close:21,fee:85,margin:16,cost:80,threshold:288,product:'Jersey pack',extension:'Team orders'}
].map(p=>({...p,label:'Visit',kind:'development'}));
export const stages=['Foundations','Concrete frame','Brickwork','Shop fitting','Trading','Expanded','Flagship'];
const count=(x,max=1e8)=>Number.isSafeInteger(x)&&x>=0?Math.min(max,x):0;
export function readDevelopment(raw){
  const state={parcel:projects.find(p=>p.id===raw?.parcel)?.id??null};
  for(const p of projects){
    const s=raw?.[p.id];
    state[p.id]={
      built:count(s?.built,p.finish),stock:0,orders:count(s?.orders),
      capital:count(s?.capital,3*p.threshold),sales:count(s?.sales),today:count(s?.today),yesterday:count(s?.yesterday),
      demand:count(s?.demand,10),delivered:s?.delivered===true,missed:count(s?.missed)
    };
    const branch=state[p.id];
    if(branch.built===p.finish)branch.stock=count(s?.stock,capacity(p,branch));
    else branch.capital=0;
  }
  return state;
}
export function phase(p,s){
  if(s.built<p.finish)return s.built<180?0:s.built<p.finish*.48?1:s.built<p.finish*.81?2:3;
  return 4+Number(s.capital>=p.threshold)+Number(s.capital>=3*p.threshold);
}
export const level=(p,s)=>Math.max(0,phase(p,s)-4);
export const hours=(p,s,t)=>s.built>=p.finish&&t>=p.open*60&&t<p.close*60;
export const price=(p,s)=>p.cost-level(p,s)*(p.i?8:2);
export const capacity=(p,s)=>16+level(p,s)*10;
export function status(p,s,minute){
  const n=phase(p,s);
  if(n<4)return stages[n]+' · '+Math.floor(100*s.built/p.finish)+'%'+(shift(minute)?'':' · Off shift');
  return stages[n]+' · '+(hours(p,s,minute)?'Open':'Closed')+' · '+s.today+' sold today';
}
function construct(p,s,minutes){
  if(s.built>=p.finish)return;
  s.built=Math.min(p.finish,s.built+minutes);
  if(s.built===p.finish)s.stock=capacity(p,s);
}
function sell(p,s,n){
  s.stock-=n;s.sales+=n;s.today+=n;
  s.capital=Math.min(3*p.threshold,s.capital+n*p.margin);
}
// Accrue construction in complete game minutes and settle trade on the
// hour. Split at every boundary so waiting and ordinary play agree.
export function advanceGrowth(city,start,minutes,economy){
  let at=Math.floor(start),end=Math.floor(start+minutes);
  if(!Number.isFinite(end)||end<=at)return false;
  const changed=new Set();
  while(at<end){
    const next=Math.min(end,at-at%60+60),t=at%1440;
    for(const p of projects){
      const s=city[p.id],old=phase(p,s);
      if(shift(t))construct(p,s,next-at);
      if(next%60===0){
        const hour=next%1440/60;
        if(hour===0){
          s.yesterday=s.today;s.today=0;s.delivered=false;
          s.demand=Math.max(0,s.demand-2);s.missed=0;
        }
        if(s.built===p.finish&&hour===p.open){
          // Overnight deliveries can run out before the evening rush.
          const normal=11+level(p,s)*5;
          s.stock=Math.min(capacity(p,s),s.stock+(economy?.delivery?.(p,s,normal)??normal));
        }
        // Count the first customers on the first hourly tick after
        // completion, even when the entire shift was skipped at once.
        if(s.built===p.finish&&hour>p.open&&hour<=p.close){
          const peak=p.i?hour>=17:hour<11||hour===14;
          const demand=(peak?2:1)+(s.demand>=3?1:0)+level(p,s);
          const visits=economy?.shift(p,s,demand,hour-1);
          const sold=Math.min(visits??demand,s.stock);
          if(visits==null)s.missed+=demand-sold;
          sell(p,s,sold);
        }
      }
      if(phase(p,s)!==old)changed.add(p);
    }
    // Settle once, after both branches have closed their sales books.
    if(next%60===0)economy?.hour?.(next%1440/60);
    if(next%1440===0)economy?.midnight();
    at=next;
  }
  return changed.size?changed:false;
}
// Footfall in the destination neighbourhood raises what its market
// pays for inbound goods today. Quotes stay stable until midnight.
export function marketPremium(city,townIndex){
  const branch=city?.[projects[townIndex].id];
  return branch?.built===projects[townIndex].finish?Math.min(32,4*Math.floor(branch.yesterday/4)):0;
}
export function marketSale(city,id,action){
  const p=projects.find(k=>id===k.supplier&&action===(k.i?'source':'stock'));
  if(p){
    const s=city[p.id];
    s.demand=Math.min(10,s.demand+2);
    // Profits from the original market stall pay for extra contractor time.
    if(s.built<p.finish)construct(p,s,24);
    else s.capital=Math.min(3*p.threshold,s.capital+p.margin);
  }
}
export function developmentTrade(d,p,site,action,minute,cash){
  const city=d.development,s=city[p.id],tier=level(p,s);
  const fail=message=>({ok:false,message});
  const done=(message,delta=0)=>({ok:true,message,delta});
  if(action==='dispatch'&&site===p.supplier){
    if(city.parcel||s.delivered)return fail('No more consignments available here today.');
    city.parcel=p.id;
    return done('Collect ₦'+p.fee+' at '+p.title+'.');
  }
  if(site!==p.id)return fail('Go to the new branch.');
  if(action==='unload'){
    if(city.parcel!==p.id||s.delivered)return fail('No consignment for this site.');
    city.parcel=null;s.delivered=true;s.orders++;
    s.demand=Math.min(10,s.demand+3);
    const left=p.finish-s.built;
    if(left)construct(p,s,150);
    else s.stock=Math.min(capacity(p,s),s.stock+9);
    return done('Received ₦'+p.fee+' · '+(left?Math.min(150,left)+' minutes of work saved':'Stock replenished'),p.fee);
  }
  if(!hours(p,s,minute))return fail('The counter is closed.');
  const extra=action==='special';
  if(action!=='retail'&&!extra||extra&&!tier)return fail('This service has not opened.');
  const quantity=extra&&p.i?2:1;
  if(s.stock<quantity)return fail('Sold out. Bring a consignment or return tomorrow.');
  const charge=extra?(p.i?price(p,s)-6:12):price(p,s);
  if(cash<charge)return fail('You need ₦'+(charge-cash)+' more.');
  if(p.i){
    if(d.mainland.load)return fail('Sell your current market load first.');
    d.mainland.load='shirts';d.mainland.paid=charge;
  }else{
    if(d.bag.length>=8)return fail('Make room in your food bag.');
    d.bag.push(extra?'zobo':'bread');
  }
  sell(p,s,quantity);s.demand=Math.min(10,s.demand+1);
  return done(p.i?'Jerseys packed. Sell at Tejuosho Textiles in Yaba.':'Added to your food bag.',-charge);
}
