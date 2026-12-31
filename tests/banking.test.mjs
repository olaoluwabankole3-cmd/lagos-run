import test from 'node:test';
import assert from 'node:assert/strict';
import {islandLife} from '../public/island.mjs';
import {listing,account,sale,valuation,properties} from '../public/property.mjs';
import {offer,baseRate,totalDebt,alertText,limit} from '../public/banking.mjs';
import {due,payoff,schedule} from '../public/credit.mjs';

const house='flatML0';
function fixture(balance=5000,district){
  let saved=JSON.stringify({balance,district});
  const storage={getItem:()=>saved,setItem:(_,v)=>saved=v};
  let game=islandLife(storage);
  return {
    get life(){return game},get d(){return game.district},get b(){return game.district.bank},
    reload(){game.save();game=islandLife(storage)},
    act(id,action){return game.trade('property/'+action,id,600,0)},
    bank(type,data){return game.bank({type,...data})},
    pay(l,amount,source='wallet'){return this.bank('pay',{source,id:l.id,amount})},
    open(config={}){
      const q=offer(this.d,config);
      assert.ok(q.ok,q.message);
      const result=this.bank('sign',{...config,key:q.key});
      assert.ok(result.ok,result.message);
      return this.b.loans.at(-1);
    },
    days(n=1){game.develop(0,n*1440)}
  };
}
test('old balances, branch and phone share one ledger without overdrafts',()=>{
  const f=fixture(175,{savings:3000,suite:{owned:true}});
  assert.equal(f.d.savings,3000);
  assert.equal(f.b.score,660);
  assert.equal(totalDebt(f.d),0);
  for(const amount of [0,-1,200,1.3,NaN,Infinity,'1',undefined])
    assert.equal(f.bank('deposit',{amount}).ok,false);
  assert.equal(f.bank('withdraw',{amount:3001}).ok,false);
  assert.equal(f.b.history.length,0);
  assert.ok(f.bank('deposit',{amount:175}).ok);
  assert.ok(f.life.trade('withdraw','bank',600,0).ok);
  assert.equal(f.life.cash,50);
  assert.ok(f.life.trade('deposit','bank',600,0).ok);
  assert.ok(f.bank('withdraw',{amount:175}).ok);
  f.days();f.reload();
  assert.equal(f.d.savings,3000+f.b.earned);
  assert.equal(f.life.cash,175);
  assert.equal(f.d.suite.owned,true);
  assert.equal(f.b.history.length,4+Number(!!f.b.earned));
});
test('credit tiers, available income, term and deposit constrain approval',()=>{
  const f=fixture(50);
  for(const config of [{amount:700},{weeks:5},{home:'records'},{home:'missing'},{home:house,down:0},{amount:200,weeks:6},{home:'cove'}])
    assert.equal(offer(f.d,config).ok,false);
  f.b.score=610;
  assert.equal(offer(f.d,{home:house}).ok,false);
  assert.ok(offer(f.d,{home:house,down:35}).ok);
  f.b.score=530;
  assert.equal(offer(f.d,{home:house,down:50}).ok,false);
  const fair=offer(f.d,{amount:200}).loan.rate;
  f.b.score=760;
  assert.ok(offer(f.d,{amount:200}).loan.rate<fair);
  assert.ok(offer(f.d,{amount:700}).ok);
  const q=offer(f.d,{home:house});
  assert.ok(q.ok);
  assert.equal(f.bank('sign',{home:house,key:q.key}).ok,false);
  assert.equal(f.life.cash,50);
  assert.equal(account(f.d,house),undefined);
  assert.equal(f.b.score,760);
  assert.equal(f.b.loans.length,0);
});
test('signatures are single use and an old quote cannot silently change',()=>{
  const f=fixture(),config={amount:200},q=offer(f.d,config);
  f.days();
  assert.equal(f.bank('sign',{...config,key:q.key}).ok,false);
  const l=f.open(config);
  assert.equal(f.life.cash,5200);
  assert.equal(offer(f.d,config).ok,false);
  assert.equal(f.pay(l,200).delta,-200);
  assert.equal(f.life.cash,5000);
  assert.equal(f.b.score,657);
  assert.equal(f.pay(l,1).ok,false);
  assert.equal(f.bank('sign',{...config,key:q.key}).ok,false);
});
test('every eligible offer amortises to the exact illustrated final payment through rate changes and reloads',()=>{
  let count=0;
  const configs=[200,400,700].flatMap(amount=>[2,4].map(weeks=>({amount,weeks})));
  for(const p of properties.filter(p=>!p.shop))
    for(const down of [20,35,50])for(const weeks of [6,10])configs.push({home:p.id,down,weeks});
  for(const config of configs){
    const f=fixture(10000,{bank:{score:790}});
    const quote=offer(f.d,config);
    if(!quote.ok)continue;
    count++;
    const rate=baseRate(f.d);
    f.open(config);
    let interest=0;
    const rows=schedule(quote.loan,1);
    for(const row of rows){
      f.days(7);f.reload();
      assert.equal(row.day,f.d.property.day);
      const l=f.b.loans[0];
      assert.equal(l.rate,quote.loan.rate);
      assert.equal(due(l),row.amount);
      assert.equal(l.interest,row.charges);
      interest+=row.charges;
      assert.ok(f.pay(l,row.amount).ok);
      assert.equal(l.principal,row.balance);
      assert.equal(l.charges,interest);
      assert.equal(l.paid+l.principal,l.original+interest);
    }
    assert.notEqual(baseRate(f.d),rate);
    assert.equal(f.b.onTime,rows.length);
    assert.equal(f.b.closed,1);
    assert.equal(totalDebt(f.d),0);
    assert.equal(f.life.cash,10000-quote.price-interest);
    if(config.home)assert.equal(account(f.d,config.home).finance,interest);
  }
  assert.ok(count>25);
});
test('extra principal reduces interest without moving the next bill or charging unearned interest',()=>{
  const f=fixture(),l=f.open(),initial=schedule(l,1);
  for(const [amount,source] of [[0],[-1],[401],[12,'savings'],[5,'other'],[1.2]])assert.equal(f.pay(l,amount,source).ok,false);
  f.days(3);
  const interest=l.interest;
  assert.equal(interest,3);
  assert.ok(f.pay(l,103).ok);
  assert.equal(l.next,8);
  assert.equal(l.principal,300);
  const rows=schedule(l,4);
  assert.ok(rows.reduce((t,r)=>t+r.charges,0)+interest<initial.reduce((t,r)=>t+r.charges,0));
  assert.ok(f.pay(l,payoff(l)).ok);
  assert.equal(f.life.cash,5000-interest);
  assert.equal(f.b.onTime,0);
});
test('midnight gives collateral priority, debits only available savings and retries the open amount',()=>{
  const f=fixture(4000,{savings:80});
  const p=f.open({amount:200,auto:true}),m=f.open({home:house,down:50,auto:true});
  f.days(7);
  assert.equal(f.life.cash,4200-625);
  assert.equal(f.d.savings,0);
  assert.equal(due(m),0);
  assert.equal(m.paid,m.instalment);
  assert.equal(p.paid,80-m.paid);
  assert.equal(due(p),p.instalment-p.paid);
  assert.equal(f.b.onTime,1);
  assert.ok(f.bank('deposit',{amount:100}).ok);
  f.days();
  assert.equal(due(p),0);
  assert.equal(f.b.onTime,2);
  assert.equal(f.b.missed,0);
  assert.equal(f.d.savings,180+f.b.earned-m.paid-p.paid);
});
test('a rent mandate directs only new net rent to the bank before debt service',()=>{
  const f=fixture(),l=f.open({home:house,auto:true});
  assert.ok(f.act(house,'quick').ok);
  const a=account(f.d,house);
  f.days(2);
  const retained=a.balance,capacity=limit(f.d);
  assert.ok(retained>0&&capacity>150);
  assert.ok(f.bank('sweep',{id:l.id}).ok);
  f.days(5);
  assert.equal(a.balance,retained);
  assert.equal(a.drawn,a.receipts-a.costs-retained);
  assert.equal(f.d.savings+l.paid,a.drawn+f.b.earned);
  assert.ok(l.paid>0);
  assert.equal(f.act(house,'sell').ok,false);
  assert.ok(f.b.loans.includes(l));
});
test('mortgage funds go to the seller and settlement removes the lien exactly once',()=>{
  const f=fixture(),l=f.open({home:house});
  assert.equal(f.life.cash,4750);
  assert.equal(account(f.d,house).basis,1250);
  assert.ok(f.d.mainland.owned.includes(house));
  assert.equal(f.act(house,'buy').ok,false);
  assert.equal(offer(f.d,{home:house}).ok,false);
  f.days(5);
  const deal=sale(f.d,listing(house));
  assert.equal(deal.mortgage,payoff(l));
  assert.ok(f.act(house,'sell').ok);
  assert.equal(f.life.cash,4750+deal.gross-deal.fee-deal.mortgage);
  assert.equal(totalDebt(f.d),0);
  assert.equal(f.act(house,'sell').ok,false);
  f.reload();
  assert.ok(!account(f.d,house));
  assert.equal(f.b.loans.length,0);
});
test('partial arrears, grace, a single late charge and a cure move the deadline correctly',()=>{
  const f=fixture(),l=f.open({home:house});
  f.days(7);
  assert.equal(due(l),106);
  assert.ok(f.pay(l,56).ok);
  f.days(2);
  assert.equal(f.b.missed,0);
  assert.equal(due(l),50);
  f.days(1);
  assert.equal(due(l),51);
  assert.equal(f.b.missed,1);
  assert.equal(l.fees,1);
  f.days(4);
  assert.match(alertText(f.d),/Final notice.*day 22/);
  assert.equal(l.fees,1);
  assert.equal(due(l),157);
  f.pay(l,51);
  assert.match(alertText(f.d),/day 29/);
  assert.equal(f.b.onTime,0);
  f.pay(l,due(l));
  assert.equal(f.b.onTime,1);
  f.days(7);
  assert.ok(account(f.d,house));
  assert.equal(f.b.defaults,0);
});
test('hardship defers arrears once without wiping fees or missing the next due date',()=>{
  const f=fixture(),l=f.open({home:house});
  const request=()=>f.bank('extend',{id:l.id});
  assert.equal(request().ok,false);
  f.days(16);
  const balance=payoff(l),score=f.b.score;
  assert.ok(request().ok);
  assert.equal(payoff(l),balance);
  assert.equal(due(l),0);
  assert.equal(l.next,24);
  assert.equal(f.b.score,score);
  const rows=schedule(l,f.d.property.day);
  assert.equal(rows.length,10);
  assert.ok(rows.reduce((n,r)=>n+r.amount,0)>balance);
  f.reload();
  for(const row of rows){
    f.days(7);
    const v=f.b.loans[0];
    assert.equal(request().ok,false);
    assert.equal(row.amount,due(v));
    assert.ok(f.pay(v,row.amount).ok);
  }
  assert.ok(f.d.mainland.owned.includes(house));
  assert.equal(f.b.defaults,0);
  assert.equal(f.b.loans.length,0);
});
test('unsecured default freezes interest and cannot take a home or charge the wallet',()=>{
  const f=fixture();
  f.act(house,'buy');
  const l=f.open({amount:200,weeks:2}),cash=f.life.cash;
  f.days(21);
  assert.ok(l.collection);
  const balance=payoff(l),score=f.b.score;
  assert.equal(f.b.defaults,1);
  assert.equal(offer(f.d).ok,false);
  f.days(30);
  f.reload();
  assert.equal(f.life.cash,cash);
  assert.ok(account(f.d,house));
  assert.equal(totalDebt(f.d),balance);
  assert.equal(f.b.score,score);
  assert.ok(f.pay(f.b.loans[0],balance).ok);
  assert.equal(f.b.onTime,0);
  const recovered=f.b.score;
  f.days(6);
  assert.equal(f.b.score,recovered);
  f.days(1);
  assert.equal(f.b.score,recovered+8);
});
test('auction settles once at day 22 and returns surplus, resetting only the mortgaged suite',()=>{
  const f=fixture();
  f.act(house,'buy');
  f.open({home:'suite'});
  f.d.suite.fitted=['bar'];f.d.suite.spawn=true;
  f.days(20);f.reload();
  assert.equal(f.d.suite.spawn,true);
  assert.match(alertText(f.d),/day 22/);
  const l=f.b.loans[0];
  f.days(1);
  const auction=Math.floor(valuation(f.d,listing('suite'))*.9);
  const refund=auction-Math.ceil(auction*.04)-payoff(l);
  assert.ok(refund>0);
  assert.equal(f.d.savings,refund);
  assert.equal(f.b.defaults,1);
  assert.deepEqual(f.d.suite,{owned:false,spawn:false,fitted:[]});
  assert.equal(f.b.holds.suite.until,25);
  assert.equal(totalDebt(f.d),0);
  assert.match(alertText(f.d),/repossessed/);
  assert.ok(account(f.d,house));
  assert.equal(f.act('suite','buy').ok,false);
  assert.equal(offer(f.d,{home:'suite'}).ok,false);
  f.reload();f.days(3);
  assert.equal(f.b.defaults,1);
  assert.equal(f.d.savings,refund+f.b.earned);
  assert.equal(f.b.holds.suite,undefined);
  assert.ok(f.act('suite','buy').ok);
});
test('tenant stays through a bank sale, and uncollected rent enters settlement once',()=>{
  const f=fixture(),l=f.open({home:house});
  f.days(18);assert.ok(f.act(house,'quick').ok);
  f.days(2);
  const a=account(f.d,house);
  const tenant=a.tenant;
  assert.ok(a.left>3);
  f.days();
  const gross=Math.floor(valuation(f.d,listing(house))*.9);
  assert.equal(f.d.savings,gross-Math.ceil(gross*.04)+a.balance-payoff(l));
  assert.ok(a.balance>0);
  f.reload();
  const h=f.b.holds[house];
  assert.equal(h.tenant,tenant);
  assert.equal(h.until,22+a.left);
  assert.equal(h.leaseEnd,h.until);
  assert.equal(f.act(house,'collect').ok,false);
  f.days(a.left);
  assert.equal(f.b.holds[house],undefined);
});
test('negative equity must be covered on resale and a forced sale leaves a repayable shortfall',()=>{
  const f=fixture(250),l=f.open({home:house});
  const p=listing(house);
  f.days(20);
  f.d.property.units[house].condition=0;
  f.d.property.areas[p.town]=[720];
  assert.ok(sale(f.d,p).net<0);
  assert.equal(f.act(house,'sell').ok,false);
  assert.equal(f.b.loans.length,1);
  f.days();
  const gross=Math.floor(valuation(f.d,p)*.9),balance=payoff(l)-gross+Math.ceil(gross*.04);
  assert.equal(f.life.cash,0);
  assert.equal(f.b.deficit,balance);
  assert.ok(balance>0);
  assert.equal(f.bank('shortfall',{amount:1}).ok,false);
  const g=fixture(1250,f.d);
  assert.equal(g.b.deficit,balance);
  assert.equal(offer(g.d,{amount:200}).ok,false);
  assert.equal(g.bank('shortfall',{amount:balance+1}).ok,false);
  assert.ok(g.bank('shortfall',{amount:100}).ok);
  g.reload();
  assert.equal(totalDebt(g.d),balance-100);
  assert.ok(g.bank('shortfall',{amount:balance-100}).ok);
  assert.equal(totalDebt(g.d),0);
  assert.equal(g.life.cash,1250-balance);
});
test('many midnights, one-day waits and reloading are financially identical',()=>{
  function simulate(step){
    const f=fixture(6000,{savings:1200});
    f.open({home:house,down:50,auto:true});
    f.open({amount:200,auto:true});
    for(let n=0;n<84;n+=step){f.days(step);f.reload()}
    assert.ok(f.b.history.length<=48);
    return {savings:f.d.savings,bank:f.b,cash:f.life.cash,day:f.d.property.day};
  }
  assert.deepEqual(simulate(1),simulate(84));
});
test('invalid, duplicate and orphaned loans cannot charge a player or manufacture deeds',()=>{
  const f=fixture();
  const l=f.open({home:house});
  f.b.loans.push({...l,id:77,home:'suite'},{...l,id:88});
  f.b.holds[house]={until:8};
  f.b.history.push({text:7});
  f.reload();
  assert.equal(f.b.loans.length,1);
  assert.equal(f.b.holds[house],undefined);
  assert.equal(f.b.history.length,1);
  assert.equal(f.d.suite.owned,false);
});
test('loan qualifications return only after full debt-free weeks following repossession',()=>{
  const f=fixture();
  f.open({home:house});f.days(21);
  const score=f.b.score;
  assert.equal(score,512);
  f.days(6);f.reload();
  assert.equal(f.b.score,score);
  f.days(8);
  assert.equal(f.b.score,528);
  assert.equal(offer(f.d,{amount:200}).ok,false);
  f.days(7);
  assert.equal(offer(f.d,{amount:200}).ok,true);
  assert.equal(offer(f.d,{home:house,down:50}).ok,false);
});
test('a deposit at the end of grace cannot erase a late mark on the next midnight run',()=>{
  const f=fixture(),l=f.open({auto:true});
  f.days(9);
  assert.equal(f.b.missed,0);
  const bill=due(l);
  f.bank('deposit',{amount:bill+10});
  f.days(1);
  assert.equal(f.b.missed,1);
  assert.equal(l.paid,bill+Math.ceil(bill*.02));
  assert.equal(due(l),0);
  assert.equal(f.b.onTime,0);
});
test('two secured loans have independent deadlines and only the delinquent deed is taken',()=>{
  const f=fixture(10000,{bank:{score:800}});
  f.open({home:house,down:50});
  const l=f.open({home:'suite',down:50});
  assert.equal(offer(f.d,{home:'flatML1',down:50}).ok,false);
  for(let i=1;i<=3;i++){
    f.days(7);
    assert.ok(f.pay(l,due(l)).ok);
  }
  assert.ok(!account(f.d,house));
  assert.ok(account(f.d,'suite'));
  assert.equal(f.b.loans.length,1);
  assert.equal(f.b.loans[0].home,'suite');
  assert.equal(f.b.defaults,1);
});
