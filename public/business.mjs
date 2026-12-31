// Shop hours and the pay calendar use the same city clock as careers.
// A completed hour ending at 10:00 pays whoever worked from 09:00.
import {projects,level,price,capacity} from './city-growth.mjs';
import {clamp} from './credit.mjs';

export const shops={
  records:{name:'Lagoon Records',item:'Records',open:9,close:22,step:5,rates:[3,2,4],names:['Teni Adeola','Chuka Nwosu','Aisha Bello'],
    lines:['I worked the listening booth at a record fair. Let me take requests while Dami handles the till.',
      'I used to sort my uncle’s crates at Alaba. I check the sleeves before anything goes on display.',
      'I organised our campus listening nights. If a pressing sells out, I keep a list and call people back.']},
  bakehouse:{name:'Sabo Bakehouse',item:'Agege loaves',open:7,close:20,step:2,rates:[2,1,3],names:['Bimpe Ojo','Musa Danladi','Eniola Lawal'],
    lines:['I did the breakfast rush at a Yaba canteen. I can bag loaves while the next customer orders.',
      'My first job was unloading flour. I rotate the bread so yesterday’s loaves move first.',
      'I managed the tea stand by the bus stop. I’d take tomorrow’s orders before the commuters leave.']},
  showroom:{name:'Stadium Sports Hall',item:'Jersey packs',open:9,close:21,step:4,rates:[4,3,5],names:['Emeka Eze','Kemi Balogun','Femi Dada'],
    lines:['I know the league fixtures. Let me run a second queue when supporters come in after a match.',
      'I checked deliveries for a kit supplier. I sort sizes before the boxes reach the floor.',
      'I used to handle school teams. When we run out of a size, I’ll find a replacement and call the coach.']}
};
export const roles=['Sales assistant','Stock clerk','Shift lead'];
export const policies=['Value','Regular','Premium'];
export const supplies=['Manual','Regular','Fill shelves'];
export const weekdays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
export const person=(id,i)=>shops[id].names[i];
export const roster=(id,e)=>e.late?shops[id].close-6:shops[id].open;
export const offDay=i=>[6,5,2][i];
export const onDuty=(id,e,day,hour)=>!e.left&&(day-1)%7!==offDay(e.i)&&hour>=roster(id,e)&&hour<roster(id,e)+6;
export const owing=b=>b.staff.reduce((sum,e)=>sum+e.earned,0);
export const till=(d,id)=>id==='records'?d.records.till:d.property.accounts[id].balance;
export const freeCash=(d,id)=>Math.max(0,till(d,id)-owing(d.property.accounts[id].business));
export const product=(d,id)=>id==='records'?d.records:d.development[id];
export const branch=id=>projects.find(p=>p.id===id);
export const room=(d,id)=>id==='records'?6:capacity(branch(id),product(d,id));
export const sellingPrice=(d,id,policy=d.property.accounts[id]?.business?.pricing??1)=>
  (id==='records'?45:price(branch(id),product(d,id)))+(policy-1)*shops[id].step;
export const profit=r=>r.sales-r.goods-r.cover-r.payroll-r.direct;
export const payGap=(d,id)=>Math.max(0,owing(d.property.accounts[id].business)-Math.max(0,till(d,id)));
const nat=(v,max=1e9,fallback=0)=>Number.isSafeInteger(v)?clamp(v,0,max):fallback;
const slice=(v,n)=>Array.isArray(v)?v.filter(x=>x&&typeof x==='object').slice(0,n):[];
const short=x=>typeof x==='string'?x.slice(0,155):'';
function dayRow(r){
  return Object.fromEntries(['day','sales','goods','cover','payroll','direct','paid','units','lost','queue','waste','rating','received'].map(k=>[k,nat(r?.[k])]));
}
export function readBusiness(raw,id,legacy){
  const b={score:nat(raw?.score,100,75),pricing:nat(raw?.pricing,2,1),supply:nat(raw?.supply,2,id==='records'?0:1),
    auto:raw?.auto!==false,staff:[],retry:[0,1,2].map(i=>nat(raw?.retry?.[i])),today:dayRow(raw?.today),
    days:slice(raw?.days,14).map(dayRow),sequence:nat(raw?.sequence),reviews:slice(raw?.reviews,10).map(v=>({
      key:nat(v.key),day:nat(v.day),author:short(v.author),line:short(v.line),kind:short(v.kind),stars:nat(v.stars,5),reply:short(v.reply)})),
    events:slice(raw?.events,20).map(v=>({line:short(v.line),day:nat(v.day),amount:nat(v.amount)}))};
  for(const row of slice(raw?.staff,3)){
    const i=row.i;
    if(![0,1,2].includes(i)||b.staff.some(e=>e.i===i)||b.staff.length>=2)continue;
    const base=shops[id].rates[i];
    b.staff.push({i,start:nat(row.start),rate:clamp(nat(row.rate),base,base+2),late:!!row.late,worked:nat(row.worked),next:typeof row.next==='boolean'?row.next:null,trained:!!row.trained,
      morale:nat(row.morale,100,70),check:nat(row.check),hours:nat(row.hours),earned:nat(row.earned),paid:nat(row.paid),overdue:nat(row.overdue),left:!!row.left});
  }
  // Preserve the earlier property ledger, including a partially traded day.
  if(!raw&&legacy){
    b.today.sales=legacy.pending;b.today.units=legacy.units;
    b.today.goods=legacy.overhead;
  }
  return b;
}
function log(d,b,line,amount=0){
  b.events.unshift({day:d.property.day,line,amount});
  b.events.length=Math.min(20,b.events.length);
}
export function expense(a,cost){
  a.expenses+=cost;a.business.today.direct+=cost;
}
function review(d,id,kind,stars,line){
  const b=d.property.accounts[id].business,day=d.property.day;
  if(b.reviews.some(r=>r.day===day&&r.kind===kind))return;
  // Vary the reports without changing their order after a save or time skip.
  const notes={
    stock:['Is there another delivery today? I came by and you were sold out.','Please put one aside for me next time. I went home empty-handed.'],
    price:['Nice place, but I can get this for less across the road.','I was going to buy two. At that price I had to leave one.'],
    service:['They remembered what I asked for last time. That made my day.','I was in a hurry and they had my order ready in minutes.'],
    queue:['One long line all the way to the door. I couldn’t stay.','I had to get back to work before anyone served me.']
  };
  if(day%3!==1)line=notes[kind][day%3===2?0:1];
  const authors=['Dele','Chioma','Abiola','Mariam','Ifeanyi','Ope','Fola','Nneka','Uche','Tola'];
  b.reviews.unshift({day,key:++b.sequence,kind,stars,line,reply:'',author:authors[(day+line.length+b.sequence)%authors.length]});
  b.reviews.length=Math.min(10,b.reviews.length);
}
const change=(b,n)=>b.score=clamp(b.score+n,0,100);
const empty={
  records:'I came all the way to the quay for that pressing. The rack was empty.',
  bakehouse:'I wanted bread on my way home. There wasn’t a loaf left.',
  showroom:'Our match is tomorrow. I had to buy the jerseys somewhere else.'
};
const pleased={
  records:'They knew the pressing I meant before I even finished asking.',
  bakehouse:'Still warm when I got back to the office. I’ll be back for breakfast.',
  showroom:'They found our sizes and packed the whole order before the team bus came.'
};
function serve(d,id,sold,lost,queue,care){
  const b=d.property.accounts[id].business,t=b.today;
  t.units+=sold;t.lost+=lost;t.queue+=queue;
  if(lost>0){
    change(b,-Math.min(6,lost*2)+Math.min(1,care));
    review(d,id,'stock',1,empty[id]);
  }
  if(queue>0){
    change(b,-2);
    review(d,id,'queue',2,'I waited through my break and still didn’t reach the counter.');
  }
  if(sold>0&&!lost&&!queue){
    const costly=b.pricing===2&&!care;
    change(b,costly?-1:1+Math.min(care,2));
    if(costly)review(d,id,'price',2,'Same thing I bought last week, but the price has gone up. I’ll shop around.');
    else review(d,id,'service',care?5:4,pleased[id]);
  }
}
function work(d,id,hour){
  const b=d.property.accounts[id].business;
  for(const e of b.staff)if(onDuty(id,e,d.property.day,hour)){
    e.worked=d.property.day;e.hours++;e.earned+=e.rate;b.today.payroll+=e.rate;
  }
}
function skill(d,id,hour,i){
  const e=d.property.accounts[id].business.staff.find(v=>v.i===i);
  return e&&onDuty(id,e,d.property.day,hour)&&e.morale>=35?1+Number(e.trained):0;
}
// The supplier owns the mainland stock until sale. A delivery fills shelf
// space. Only the courier surcharge comes from the owner's wallet up front.
export function delivery(d,p,s,standard){
  const a=d.property.accounts[p.id];
  if(!a)return standard;
  const b=a.business;
  if(!b.supply)return 0;
  const load=b.supply===1?standard:capacity(p,s);
  const qty=Math.min(capacity(p,s)-s.stock,load+skill(d,p.id,p.open,1)*3);
  const transport=Math.max(0,qty-standard-skill(d,p.id,p.open,1)*3)*(p.i?2:1);
  b.today.received+=qty;b.today.goods+=transport;a.overhead+=transport;
  return qty;
}
export function tradeHour(d,p,s,demand,hour){
  const a=d.property.accounts[p.id];
  if(!a)return;
  const id=p.id,b=a.business,t=b.today;
  work(d,id,hour);
  const cover=(p.i?3:1)*[1,2,4][a.team];
  t.cover+=cover;a.overhead+=cover;
  const care=skill(d,id,hour,2),clerks=skill(d,id,hour,1),sales=skill(d,id,hour,0);
  if(clerks&&s.stock<=2&&b.supply!==0&&t.received<capacity(p,s)+4){
    const qty=Math.min(2*clerks,capacity(p,s)-s.stock,capacity(p,s)+4-t.received);
    s.stock+=qty;t.received+=qty;
  }
  const lift=b.score>=88?1:b.score<45?-1:0;
  const walkIns=Math.max(1,demand+lift+(1-b.pricing)+Number(a.team===2)+Number(sales>0)+Number(care>1));
  const throughput=[1,3+level(p,s),5+level(p,s)][a.team]+sales+Number(care>0);
  const served=Math.min(walkIns,throughput),sold=Math.min(served,s.stock);
  const queue=walkIns-served,emptyShelf=served-sold;
  const revenue=sellingPrice(d,id)*sold,cost=(price(p,s)-p.margin)*sold;
  a.pending+=revenue;a.units+=sold;a.overhead+=cost;t.sales+=revenue;t.goods+=cost;
  serve(d,id,sold,emptyShelf,queue,care+sales);
  s.missed+=queue+emptyShelf;
  return served;
}
// Records retain active-play sales. Payroll follows the roster even
// when the owner advances the clock. Skips never mint listening sessions.
export function recordsHour(d,hour,closed){
  const a=d.property.accounts.records;
  if(!a)return;
  const b=a.business;
  if(!closed&&hour===9&&b.supply&&d.records.stock<=3){
    const fee=60;
    if(freeCash(d,'records')>=fee){
      d.records.till-=fee;d.records.stock+=3;b.today.received+=3;b.today.goods+=fee;
      log(d,b,'Three records delivered from the distributor.',fee);
    }else log(d,b,'Order held. Keep ₦60 in the till after payroll.');
  }
  if(hour>9&&hour<=22){
    work(d,'records',hour-1);
    if(!closed&&!d.records.stock)serve(d,'records',0,1,0,skill(d,'records',hour-1,2));
  }
}
export function recordSales(d,minute,dt,tick){
  const r=d.records,a=d.property.accounts.records;
  if(!a||!r.stock||minute<9*60||minute>=22*60)return false;
  const b=a.business,h=Math.floor(minute/60),before=r.stock,rate=sellingPrice(d,'records');
  const care=skill(d,'records',h,2),sales=skill(d,'records',h,0),clerk=skill(d,'records',h,1);
  const speed=clamp(1+(sales*.28+care*.14+clerk*.1)+(1-b.pricing)*.2+(b.score>=90?.1:b.score<45?-.15:0),.5,2);
  if(!tick(r,minute,dt*speed,rate))return false;
  const n=before-r.stock;
  if(n){b.today.sales+=rate*n;a.receipts+=rate*n;serve(d,'records',n,0,0,care+sales)}
  return true;
}

function settlePayroll(d,id,extra){
  const a=d.property.accounts[id],b=a.business,total=owing(b);
  // Earnings were expensed on the shift. Settlement only moves cash.
  if(id==='records')d.records.till-=total-extra;
  else a.balance-=total-extra;
  b.today.paid+=total;
  for(const e of b.staff){
    if(!e.earned)continue;
    log(d,b,person(id,e.i)+' · '+(e.left?'Final pay':'Wages paid'),e.earned);
    e.paid+=e.earned;e.earned=0;e.morale=Math.min(100,e.morale+(e.overdue?3:6));e.overdue=0;
  }
  b.staff=b.staff.filter(e=>!e.left);
  if(extra)log(d,b,'Owner paid the shortfall from the wallet.',extra);
}
export function closeShop(d,id){
  const a=d.property.accounts[id],b=a.business,r=b.today,day=d.property.day;
  if(id==='bakehouse'){
    const s=product(d,id);
    // Keep a small next-day supply. Unsold surplus is returned as waste.
    r.waste=Math.ceil(Math.max(0,s.stock-4)/(3+skill(d,id,19,1)*2));
    const fee=r.waste*2;
    s.stock-=r.waste;r.goods+=fee;a.overhead+=fee;
  }
  if(id!=='records'){
    a.receipts+=a.pending;
    a.balance+=a.pending-a.overhead;
    a.pending=a.units=a.overhead=0;
  }
  a.net=profit(r);a.lastUnits=r.units;
  a.costs+=r.goods+r.cover+r.payroll;
  if((day-1)%7===4&&owing(b)&&b.auto&&!payGap(d,id))settlePayroll(d,id,0);
  for(const e of b.staff){
    if(e.next!==null){e.late=e.next;e.next=null}
    if(e.left||!e.earned)continue;
    if(!e.overdue&&(day-1)%7===4){
      e.overdue=day;e.morale=Math.max(0,e.morale-18);
      log(d,b,person(id,e.i)+' · Friday pay is late. Please settle before Monday.',e.earned);
    }else if(e.overdue){
      e.morale=Math.max(0,e.morale-12);
      if(day-e.overdue>=3){
        e.left=true;b.retry[e.i]=day+7;change(b,-6);
        log(d,b,person(id,e.i)+' resigned over unpaid wages. Final pay is still due.',e.earned);
      }
    }
  }
  r.day=day;r.rating=b.score;
  b.days.unshift(r);b.days.length=Math.min(14,b.days.length);b.today=dayRow();
}

export function businessAction(d,id,request,cash,minute){
  const a=d.property.accounts[id],b=a?.business,p=shops[id];
  const fail=message=>({ok:false,message}),ok=(message,delta=0)=>({ok:true,message,delta:delta||0});
  if(!b||!p||!request)return fail('This business needs an owner.');
  const {type,i,choice}=request,day=d.property.day;
  if(type==='pay'){
    const due=owing(b),gap=payGap(d,id);
    if(!due||request.amount!==due||request.gap!==gap)return fail('Check the latest payroll figures.');
    if(gap>cash)return fail('You need more cash to cover the shortfall.');
    settlePayroll(d,id,gap);
    return ok('Payroll settled · ₦'+due,-gap);
  }
  if(type==='auto'&&typeof choice==='boolean'){
    b.auto=choice;
    return ok(choice?'Automatic payment on Friday nights.':'Pay staff manually before Friday closes.');
  }
  if(type==='pricing'||type==='supply'){
    if(![0,1,2].includes(choice)||type==='supply'&&id==='records'&&choice===2)return fail('Choose an available option.');
    b[type]=choice;
    return ok(type==='pricing'?'Price updated for the next customer.':'Delivery instruction saved for next opening.');
  }
  if(type==='reply'){
    const r=b.reviews.find(row=>row.key===request.key);
    if(!r||r.reply||r.stars>2||day>r.day+1||!['call','credit'].includes(choice))return fail('This feedback is closed.');
    const cost=choice==='call'?0:id==='showroom'?15:5;
    if(cost>cash)return fail('You need more cash for this credit.');
    expense(a,cost);change(b,cost?6:2);
    r.reply=cost?'Store credit issued':'Called to apologise';
    log(d,b,r.author+' · '+r.reply,cost);
    return ok(r.reply,-cost);
  }
  if(![0,1,2].includes(i))return fail('Select an applicant.');
  const e=b.staff.find(v=>v.i===i),name=person(id,i);
  if(type==='hire'){
    if(e||b.staff.length>=2||b.retry[i]>day)return fail('Check your roster and the applicant’s availability.');
    const base=p.rates[i];
    if(![base-1,base,base+1].includes(request.rate)||typeof request.late!=='boolean')return fail('Review the offer.');
    if(request.rate<base){
      b.retry[i]=day+2;
      log(d,b,name+' declined the offer. Available again on day '+b.retry[i]+'.');
      return ok('“I can’t take that rate. I need at least ₦'+base+' an hour.”');
    }
    b.staff.push({i,rate:request.rate,late:request.late,worked:0,next:null,start:day,check:0,hours:0,earned:0,paid:0,
      trained:false,left:false,morale:request.rate>base?88:70,overdue:0});
    log(d,b,name+' joined the '+(request.late?'closing':'opening')+' shift.');
    return ok('Hired '+name+' · ₦'+request.rate+' per hour.');
  }
  if(!e||e.left)return fail('This contract is no longer active.');
  if(type==='check'&&onDuty(id,e,day,minute/60)&&!e.overdue&&e.check!==day&&['thanks','push'].includes(choice)){
    e.check=day;e.morale=clamp(e.morale+(choice==='thanks'?4:-8),0,100);
    return ok(name+(choice==='thanks'?' appreciated the check-in.':' went back to work quietly.'));
  }
  if(type==='shift'&&typeof choice==='boolean'){
    if(e.worked===day){
      e.next=choice===e.late?null:choice;
      return ok(e.next===null?'Shift change cancelled.':'New rota starts tomorrow. Today’s hours stay as agreed.');
    }
    e.late=choice;return ok('Rota updated for the next trading hour.');
  }
  if(type==='raise'&&e.rate<p.rates[i]+2&&choice===e.rate+1){
    e.rate++;e.morale=Math.min(100,e.morale+12);
    log(d,b,name+' · Raise to ₦'+e.rate+' per hour.');
    return ok('New pay rate starts next hour.');
  }
  if(type==='train'&&!e.trained){
    const cost=p.rates[i]*10;
    if(cost>cash)return fail('Insufficient funds for training.');
    expense(a,cost);e.trained=true;e.morale=Math.min(100,e.morale+8);
    log(d,b,name+' finished on-the-job training.',cost);
    return ok('Training complete · '+roles[i],-cost);
  }
  if(type==='dismiss'){
    if(e.earned)return fail('Clear wages before ending the contract.');
    b.staff.splice(b.staff.indexOf(e),1);
    b.retry[i]=day+4;log(d,b,name+' · Contract ended with no wages owing.');
    return ok(name+' has left your team.');
  }
  return fail('Check the current contract.');
}
