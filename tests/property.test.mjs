import test from 'node:test';
import assert from 'node:assert/strict';
import {islandLife} from '../public/island.mjs';
import {districtState,trade} from '../public/quay.mjs';
import {sale,valuation,properties,account,listing,rent,serviceFee,portfolio,term} from '../public/property.mjs';

function fixture(balance=22000,district){
  let value=JSON.stringify({balance,district});
  const storage={getItem:()=>value,setItem:(_,v)=>value=v};
  let game=islandLife(storage);
  return {
    get life(){return game},get d(){return game.district},
    reload(){game.save();game=islandLife(storage)},
    act(id,action){return game.trade('property/'+action,id,600,0)},
    days(n=1){game.develop(0,n*1440)}
  };
}
test('old saves recover existing deeds, never manufacture unowned rent and retain furniture',()=>{
 const d=districtState({suite:{owned:true,fitted:['bar']},records:{owned:true,till:90,stock:2},
   mainland:{owned:['flatML1']},lekki:{owned:['coral']},ikoyi:{owned:['iroko']},
   property:{accounts:{flatML0:{balance:5000},showroom:{owned:true,balance:9000}}}});
 assert.deepEqual(portfolio(d),{count:5,assets:7900,collect:90,basis:7900});
 assert.deepEqual(d.suite.fitted,['bar']);assert.equal(d.records.stock,2);
 assert.equal(account(d,'flatML0'),undefined);
});
test('a single price, wallet and deed cover walk-in and remote purchases across districts',()=>{
 const f=fixture();
 f.days(6);
 for(const p of properties){
   const site=p.book==='lekki'?p.id+'Home':p.id;
   const price=valuation(f.d,p);
   assert.ok(!trade(f.d,'property/buy',p.id,600,price-1).ok);
   const cost=f.life.cash;
   const result=f.life.trade(p.id==='suite'?'purchase':'deed',site,600,0);
   assert.ok(result.ok,p.title);assert.equal(f.life.cash,cost-price);
   assert.ok(!f.act(p.id,'buy').ok);
   f.reload();
   assert.equal(account(f.d,p.id).basis,price);
   const proceeds=sale(f.d,p).net;
   assert.equal(f.act(p.id,'sell').delta,proceeds);
   assert.ok(proceeds<price&&!f.act(p.id,'sell').ok);
   assert.ok(!f.life.trade('rest',site,600,0).ok);
 }
 assert.equal(portfolio(f.d).count,0);
});
test('a rental earns nothing while vacant, then pays net once a full day after move-in',()=>{
 const f=fixture(),p=listing('suite');
 f.act(p.id,'buy');f.life.trade('wake','suite',0,0);
 assert.ok(f.d.suite.spawn);
 assert.ok(f.act(p.id,'market').ok);
 assert.ok(!f.d.suite.spawn&&!f.life.trade('rest','suite',600,0).ok);
 f.days();assert.equal(account(f.d,p.id).tenant,null);
 f.days();f.reload();
 const a=account(f.d,p.id),daily=a.asking-serviceFee(f.d,p);
 assert.equal(a.left,term);assert.equal(a.balance,0);
 assert.ok(!f.act(p.id,'sell').ok&&!f.act(p.id,'withdraw').ok);
 f.days();
 assert.equal(a.balance,daily);
 assert.equal(f.act(p.id,'collect').delta,daily);
 f.reload();assert.ok(!f.act(p.id,'collect').ok);
 assert.ok(f.act(p.id,'renew').ok);
 f.days(term-1);
 assert.equal(account(f.d,p.id).balance,daily*(term-1));
 assert.ok(f.life.trade('rest','suite',600,0).ok);
 assert.ok(f.act('suite','repair').ok);
 assert.equal(f.d.property.units.suite.condition,100);
});
test('premium rent takes longer to fill, unlisted homes stay vacant and repairs gate reletting',()=>{
 const f=fixture(),p=listing('flatML0');
 f.act(p.id,'buy');f.act(p.id,'premium');f.days(3);
 const a=account(f.d,p.id);
 assert.equal(a.left,0);
 assert.ok(f.act(p.id,'withdraw').ok);
 f.days(3);assert.equal(a.balance,0);
 const u=f.d.property.units[p.id];u.condition=54;
 assert.ok(!f.act(p.id,'quick').ok);
 f.act(p.id,'repair');
 const before=rent(f.d,p);
 assert.ok(f.act(p.id,'improve').ok);
 assert.ok(rent(f.d,p)>before&&!f.act(p.id,'improve').ok);
 f.act(p.id,'quick');f.days();assert.equal(a.left,term);
 f.days(term);assert.ok(a.balance>0);
});
test('nightly prices rise and fall, regional trade and storm closures change the index',()=>{
 const f=fixture(),g=fixture();
 f.d.lekki.deliveries=18;
 f.days(4);g.life.develop(0,1440*4,true);
 const index=(game,key)=>game.d.property.areas[key].at(-1);
 assert.ok(index(f,'Lekki')>index(g,'Lekki'));
 assert.ok(index(f,'Àjàlá Quay')>index(g,'Àjàlá Quay'));
 const changes=[];
 for(let i=0;i<35;i++){const prior=index(f,'Yaba');f.days();changes.push(index(f,'Yaba')-prior)}
 assert.ok(changes.some(n=>n>0)&&changes.some(n=>n<0));
 assert.ok(changes.every(n=>Math.abs(n)<=38));assert.equal(f.d.property.areas.Yaba.length,8);
});
test('empty shelves cost wages, express restocking brings sales and losses roll over',()=>{
 const f=fixture(),id='showroom';
 assert.ok(!f.act(id,'buy').ok);
 f.days(7);f.act(id,'buy');
 const a=account(f.d,id);
 f.d.development[id].stock=0;
 f.life.develop(540,900);
 assert.equal(a.lastUnits,0);assert.equal(a.net,-72);assert.equal(a.balance,-72);
 assert.ok(!f.act(id,'collect').ok);assert.equal(f.act(id,'express').delta,-48);
 f.act(id,'lean');f.life.develop(540,900);
 assert.equal(a.lastUnits,12);
 assert.equal(a.balance,12*16-36-72);
 assert.equal(f.act(id,'collect').delta,84);f.reload();
 assert.equal(account(f.d,id).balance,0);
});
test('no retroactive takings, no duplicate till and no free stock from resale',()=>{
 const f=fixture();f.days(8);
 assert.ok(f.act('records','buy').ok);
 f.life.tradeTime(630,46);
 assert.equal(f.act('records','collect').delta,45);
 assert.ok(!f.life.trade('takings','records',640,0).ok);
 assert.equal(sale(f.d,listing('records')).stock,20);
 f.act('bakehouse','buy');
 const a=account(f.d,'bakehouse');assert.equal(a.balance+a.pending,0);
 f.life.develop(480,60);
 const total=sale(f.d,listing('bakehouse')).net;
 assert.equal(f.act('bakehouse','sell').delta,total);
 f.days(2);assert.ok(!f.act('bakehouse','collect').ok);
});
test('leased homes and managed branches yield the same ledger after time skips, smaller steps and reloads',()=>{
 const f=fixture(),g=fixture();
 for(const run of [f,g]){
   run.days(6);run.act('flatML1','buy');run.act('flatML1','market');
   run.act('bakehouse','buy');run.act('bakehouse','full');
 }
 f.days(15);
 for(let i=0;i<15*1440;i+=12){
   g.life.develop(i%1440,12);
   if(i%156===0)g.reload();
 }
 assert.deepEqual(g.d.property,f.d.property);
 assert.deepEqual(g.d.development,f.d.development);
});
