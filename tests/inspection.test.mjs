import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registration,reader,screening,inspection} from '../public/inspection.mjs';
const sample={id:'A',site:0,now:0,range:14,height:0,speed:7,alignment:.93,visible:true,damage:0};
test('Plate identities survive a driver change and separate identical vehicles',()=>{
  const ids=['personal','traffic','patrol'].flatMap(g=>Array.from({length:100},(_,i)=>registration(g,i)));
  assert.equal(new Set(ids).size,300);
});
test('Reader needs a visible plate on this deck and consistent identity',()=>{
  const r=reader();
  for(const d of [{visible:false},{height:3},{alignment:.4},{range:36}])assert.equal(r({...sample,...d},1),false);
  assert.equal(r(sample,.12),false);assert.equal(r({...sample,id:'B'},.1),false);
  assert.equal(r({...sample,id:'B'},.1),true);
});
test('Only a sustained departure after a warning dispatches police',()=>{
  const c=screening();
  assert.equal(c.scan({...sample,speed:18},.2).reason,'Speed check');
  for(let i=0;i<20;i++)assert.ok(!c.scan({...sample,speed:0},.1).dispatch);
  for(let i=0;i<7;i++)c.scan({...sample,range:26,departing:true},.1);
  assert.ok(c.current.dispatch);
});
test('Warnings do not convict, cleared plates get a grace period, new theft reports override it',()=>{
  const c=screening();c.scan(sample,.2);c.close(0);
  assert.equal(c.scan(sample,.5),undefined);
  c.report('A',2);assert.equal(c.scan({...sample,now:3},.2).reason,'Reported stolen');
  c.clear();assert.equal(c.scan({...sample,now:185},.2).reason,'');
  c.clear();assert.equal(c.scan({...sample,id:'B',damage:.55},.2).reason,'Visible damage');
});
test('Inspection waits for the officer, papers and consent. A damaged car alone is cleared',()=>{
  for(const unauthorised of [true,false]){
    const t=inspection({damage:.6,unauthorised});
    t.advance(8,false);assert.equal(t.s.phase,'approach');
    t.advance(1,true);t.advance(10,true);assert.equal(t.s.phase,'papers');
    t.action();t.advance(3,true);assert.equal(t.s.phase,'consent');
    t.action();t.advance(2,true);assert.equal(t.s.phase,'cabin');
    t.advance(4,true);t.advance(1,true);assert.equal(t.s.phase,unauthorised?'detained':'cleared');
    t.action();assert.equal(t.s.phase,unauthorised?'surrender':'leave');
  }
});
import {identified} from '../public/pursuit.mjs';
test('Matching saloons can be distinguished by plate after losing sight',()=>{
 const car={mode:'car',label:'Saloon',plate:'ABC'};
 assert.equal(identified(car,{...car,plate:'DEF'},3,18),false);
 assert.equal(identified(car,{...car,label:'Blue saloon'},3,18),true);
});
test('An extremely fast drive-through is caught even before a full stop timer',()=>{
 const c=screening();let alerted=false;
 for(let i=0;i<86;i++){
   const dx=i-27,range=Math.hypot(dx,3);
   const state=c.scan({...sample,range,speed:60,departing:dx>0,visible:range<29},1/60);
   if(state?.dispatch){alerted=true;break}
 }
 assert.ok(alerted);
});
