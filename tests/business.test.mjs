import test from 'node:test';
import assert from 'node:assert/strict';
import {islandLife} from '../public/island.mjs';
import {sale,listing,available,portfolio} from '../public/property.mjs';
import {shops,owing,profit,product,till,payGap,freeCash,onDuty} from '../public/business.mjs';

function fixture(id='bakehouse',stock=12,balance=20000){
  let data=JSON.stringify({balance,district:{development:{bakehouse:{built:1480,stock},showroom:{built:1930,stock}}}});
  const storage={getItem:()=>data,setItem:(_,v)=>data=v};
  let life=islandLife(storage),minute=0;
  const f={
    get life(){return life},get d(){return life.district},get a(){return this.d.property.accounts[id]},
    get b(){return this.a.business},get s(){return product(this.d,id)},get day(){return this.d.property.day},
    get cash(){return life.cash},get till(){return till(this.d,id)},get due(){return owing(this.b)},
    reload(){life.save();life=islandLife(storage)},
    advance(n){life.develop(minute,n);minute=(minute+n)%1440},
    days(n=1){this.advance(1440*n-minute)},
    act(action){return life.trade('property/'+action,id,minute,0)},
    do(type,params={}){return life.manage(id,{type,...params},minute)},
    hire(i=0,late=false,rate=shops[id].rates[i]){return this.do('hire',{i,late,rate})},
    pay(){return this.do('pay',{amount:this.due,gap:payGap(this.d,id)})}
  };
  assert.ok(f.act('buy').ok);
  return f;
}
test('old saves keep deeding, stock, till, and an unfinished trading day without free wages',()=>{
  const stored={district:{records:{owned:true,sold:4,stock:2,till:90},development:{bakehouse:{built:1480,stock:8}},
    property:{accounts:{bakehouse:{owned:true,units:3,pending:60,overhead:46}}}}};
  const g=islandLife({getItem:()=>JSON.stringify(stored),setItem(){}});
  const shops=g.district.property.accounts;
  assert.equal(shops.records.receipts,180);
  assert.equal(freeCash(g.district,'records'),90);
  assert.equal(shops.bakehouse.business.today.sales,60);
  g.develop(1380,60);
  assert.equal(shops.bakehouse.net,10);
  assert.equal(shops.bakehouse.balance,10);
  assert.equal(shops.bakehouse.business.days[0].waste,2);
  assert.equal(shops.bakehouse.business.days[0].units,3);
});
test('applications are shop-specific, low offers expire, two real appointments fit the rota',()=>{
  const f=fixture();
  assert.equal(f.life.manage('records',{type:'hire',i:0,rate:3,late:false}).ok,false);
  assert.equal(f.life.manage('flatML0',{type:'auto',choice:true}).ok,false);
  assert.equal(f.hire(3,false,3).ok,false);
  assert.ok(f.hire(0,false,1).ok);assert.equal(f.b.staff.length,0);
  f.reload();assert.equal(f.hire().ok,false);f.days(2);
  assert.ok(f.hire().ok);assert.equal(f.hire().ok,false);
  assert.ok(f.hire(2,true,4).ok);assert.equal(f.hire(1).ok,false);
  f.advance(13*60);
  assert.equal(f.b.staff[0].hours,6);
  assert.equal(f.b.staff[1].hours,0);
  f.days();
  assert.equal(f.b.staff[1].hours,0); // Wednesday rest day
  f.days();
  assert.equal(f.b.staff[1].hours,6);
  assert.equal(f.b.staff[1].earned,24);
  assert.ok(!onDuty('bakehouse',f.b.staff[0],7,9));
});
for(const [id,shop] of Object.entries(shops)){
  test(id+' · sum of hourly wages equals manual payment, never a second expense',()=>{
    const f=fixture(id);f.hire();f.advance((shop.open+2)*60);
    assert.equal(f.due,shop.rates[0]*2);
    f.do('raise',{i:0,choice:shop.rates[0]+1});
    f.advance(60);f.reload();
    const accrued=f.due;
    assert.equal(accrued,3*shop.rates[0]+1);
    assert.equal(f.do('pay',{amount:accrued-1,gap:accrued}).ok,false);
    const cash=f.cash;
    assert.ok(f.pay().ok);assert.equal(f.cash,cash-accrued);assert.equal(f.due,0);
    assert.equal(f.pay().ok,false);
    assert.equal(f.b.today.payroll,accrued);assert.equal(f.b.today.paid,accrued);
    f.days();assert.equal(f.a.net,profit(f.b.days[0]));
    assert.equal(f.a.receipts-f.a.expenses-f.a.costs,f.a.net);
  });
}
test('closed hours, individual shift changes and weekly rest days limit pay',()=>{
  const f=fixture();f.hire();
  f.advance(7*60);assert.equal(f.due,0);
  f.advance(60);assert.equal(f.due,2);
  assert.ok(f.do('check',{i:0,choice:'thanks'}).ok);
  assert.equal(f.do('check',{i:0,choice:'push'}).ok,false);
  f.do('shift',{i:0,choice:true});
  assert.equal(f.b.staff[0].next,true);
  f.reload();f.advance(6*60);
  assert.equal(f.due,12);
  f.days();assert.equal(f.b.staff[0].hours,6);
  assert.equal(f.b.staff[0].late,true);
  f.advance(14*60);assert.equal(f.b.staff[0].hours,6);
  f.advance(60);assert.equal(f.b.staff[0].hours,7);
});
test('Friday settles salaries from cash after closing, even through multi-day skips',()=>{
  const f=fixture('showroom');f.hire();f.days(4);
  assert.equal(f.due,96);
  f.reload();f.days();
  assert.equal(f.b.days[0].paid,120);
  assert.equal(f.due,0);
  assert.equal(f.till,f.b.days.reduce((n,r)=>n+profit(r),0));
  f.reload();assert.ok(!f.pay().ok);
  assert.equal(f.b.staff[0].paid,120);
});
test('late wages survive dismissal attempts, block emptying the till and can be cured',()=>{
  const f=fixture('records');f.hire();f.days(5);
  assert.equal(f.b.staff[0].overdue,5);
  assert.equal(f.do('dismiss',{i:0}).ok,false);
  f.life.tradeTime(700,100);
  const reserved=f.due;
  assert.equal(portfolio(f.d).collect,Math.max(0,f.till-reserved));
  assert.equal(sale(f.d,listing('records')).remainder,f.till-reserved);
  if(f.till<=reserved)assert.equal(f.life.trade('takings','records',700,0).ok,false);
  const cash=f.cash,before=f.till;
  assert.ok(f.pay().ok);
  assert.equal(f.cash+f.till,cash+before-reserved);
  assert.equal(f.b.staff[0].overdue,0);assert.ok(f.do('dismiss',{i:0}).ok);
  assert.equal(f.hire().ok,false);
});
test('a missed payday leads to resignation and an enforceable final wage claim',()=>{
  const f=fixture('records');f.hire();f.days(8);f.reload();
  assert.ok(f.b.staff[0].left);const amount=f.due;
  f.days(3);assert.equal(f.due,amount);
  assert.ok(f.pay().ok);assert.equal(f.b.staff.length,0);
  assert.equal(f.pay().ok,false);
});
test('collecting at the record counter or by phone protects the same salary reserve',()=>{
  const f=fixture('records');f.hire();
  f.advance(630);f.life.tradeTime(630,60);
  const due=f.due,takings=f.till;
  assert.equal(available(f.d,listing('records')),takings-due);
  assert.equal(f.life.trade('takings','records',630,0).delta,takings-due);assert.equal(f.till,due);
  assert.equal(f.act('collect').ok,false);assert.ok(f.pay().ok);assert.equal(f.till,0);
});
test('switching to premium pricing raises unit margin but weak service loses customers',()=>{
  const standard=fixture('showroom',16),premium=fixture('showroom',16),busy=fixture('showroom',16);
  premium.do('pricing',{choice:2});busy.do('pricing',{choice:0});
  for(const f of [standard,premium,busy])f.advance(12*60);
  assert.ok(premium.b.score<standard.b.score);
  assert.ok(busy.b.today.units>standard.b.today.units);
  assert.equal(premium.b.today.sales-premium.b.today.goods,premium.b.today.units*20);
  assert.equal(busy.b.today.sales-busy.b.today.goods,busy.b.today.units*12);
  assert.equal(premium.b.reviews[0].kind,'price');
});
test('staff training and checkout coverage affect the same demand and shelf counts',()=>{
  const lean=fixture('showroom',16),trained=fixture('showroom',16);
  for(const f of [lean,trained]){
    f.act('lean');f.do('pricing',{choice:0});f.do('supply',{choice:0});
  }
  trained.hire();
  assert.equal(trained.do('train',{i:0}).delta,-40);
  assert.equal(trained.do('train',{i:0}).ok,false);
  for(const f of [lean,trained]){
    f.advance(12*60);assert.equal(f.s.stock+f.b.today.units,16);
    assert.equal(f.s.missed,f.b.today.queue+f.b.today.lost);
  }
  assert.ok(trained.b.today.units>lean.b.today.units);
  assert.ok(trained.b.today.queue<lean.b.today.queue);
  assert.ok(lean.b.reviews.some(v=>v.kind==='queue'));
});
test('when stock sells out, a complaint can be answered once and costs flow through to close',()=>{
  const f=fixture('bakehouse',0);f.do('supply',{choice:0});f.advance(10*60);
  const r=f.b.reviews[0],score=f.b.score;
  assert.equal(r.kind,'stock');
  assert.ok(f.b.today.lost>0);
  assert.equal(f.do('reply',{key:r.key,choice:'credit'}).delta,-5);
  assert.equal(f.b.score,score+6);f.reload();
  assert.equal(f.do('reply',{key:r.key,choice:'credit'}).ok,false);
  assert.equal(f.a.expenses,5);f.days();assert.equal(f.a.net,-31);
  f.days();const last=f.b.reviews[0];f.days(2);
  assert.equal(f.do('reply',{key:last.key,choice:'call'}).ok,false);
});
test('inventory orders respect capacity, arrival, payment and supplier terms',()=>{
  const f=fixture('bakehouse',0);
  f.do('supply',{choice:2});
  f.advance(419);assert.equal(f.s.stock,0);
  f.advance(1);assert.equal(f.s.stock,16);
  assert.equal(f.b.today.goods,5);
  assert.equal(f.act('express').ok,false);
  const r=fixture('records');
  r.do('supply',{choice:1});
  r.life.tradeTime(720,150);
  assert.equal(r.s.stock,3);
  assert.equal(r.s.till,135);
  r.advance(540);assert.equal(r.s.till,75);assert.equal(r.s.stock,6);
  r.days();assert.equal(r.b.days[0].goods,60);assert.equal(r.a.net,75);
});
test('a sale settles accrued expenses once and cannot leave an employee paid by the next owner',()=>{
  const f=fixture('bakehouse',12);f.hire();f.advance(660);
  const before=f.cash,deal=sale(f.d,listing('bakehouse'));
  assert.equal(deal.wages,8);
  assert.equal(deal.remainder,f.a.pending-f.a.overhead-8);
  assert.ok(f.act('sell').ok);
  assert.equal(f.cash,before+deal.net);
  assert.equal(f.do('pay',{amount:8,gap:8}).ok,false);
  f.reload();assert.ok(f.act('buy').ok);assert.equal(f.due,0);
  assert.equal(f.b.staff.length,0);
});
test('an unaffordable payment or training has no partial side effects',()=>{
  const f=fixture('records',0,750);f.hire();f.advance(660);
  const before=JSON.stringify(f.b);
  assert.equal(f.pay().ok,false);
  assert.equal(f.do('train',{i:0}).ok,false);
  assert.equal(f.cash,0);assert.equal(JSON.stringify(f.b),before);
});
test('the same 22 trading days produce identical books at any frame rate and after reloads',()=>{
  const f=fixture('showroom'),g=fixture('showroom');
  for(const r of [f,g]){
    r.hire(0);r.hire(2,true);
    r.do('supply',{choice:2});r.do('pricing',{choice:2});
  }
  f.days(22);
  for(let i=0;i<22*24;i++){
    g.advance(12.25);g.advance(47.75);
    if(i%7===0)g.reload();
  }
  assert.deepEqual(f.a,g.a);assert.deepEqual(f.s,g.s);
  assert.equal(f.b.days.length,14);assert.ok(f.b.reviews.length<=10&&f.b.events.length<=20);
  assert.equal(f.a.balance-f.due,f.a.receipts-f.a.costs);
});
test('payday can be manual without consuming payroll reserves or the player wallet',()=>{
  const f=fixture('showroom');f.hire(1);f.do('auto',{choice:false});
  const cash=f.cash;
  f.days(5);
  assert.equal(f.cash,cash);
  assert.equal(f.b.days[0].paid,0);
  assert.equal(f.b.staff[0].overdue,5);
  const total=f.due;
  assert.equal(total,90);
  assert.equal(f.act('collect').delta,f.a.drawn);
  assert.equal(f.till,total);
  f.reload();assert.equal(f.b.auto,false);
  assert.equal(f.pay().delta,0);
  assert.equal(f.till,0);assert.equal(f.due,0);
});
test('activating a stock clerk helps the delivery and arranging a return limits bread waste',()=>{
  const early=fixture('bakehouse',0),late=fixture('bakehouse',0);
  early.hire(1);late.hire(1,true);
  early.advance(420);late.advance(420);
  assert.equal(early.s.stock,14);assert.equal(late.s.stock,11);
  for(const f of [early,late]){f.advance(780);f.s.stock=16;f.days()}
  assert.equal(early.b.days[0].waste,4);
  assert.equal(late.b.days[0].waste,3);
});
test('existing owners retain the active record clock while prices and customer trust change it',()=>{
  const f=fixture('records');
  f.do('pricing',{choice:2});
  f.life.tradeTime(670,45);assert.equal(f.s.sold,0);
  f.life.tradeTime(670,12);assert.equal(f.s.sold,1);
  assert.equal(f.till,50);assert.equal(f.b.today.sales,50);
  assert.equal(f.b.reviews[0].kind,'price');
  f.reload();
  f.life.tradeTime(1320,500);assert.equal(f.s.sold,1);
  f.days();assert.equal(f.b.days[0].sales,50);
  assert.equal(f.a.receipts,50);
});
