import test from 'node:test';
import assert from 'node:assert/strict';
import {islandLife} from '../public/island.mjs';
import {runLimit,priceOfFlat,airQuest} from '../public/dead-air.mjs';

function fixture(stored={story:{stage:'done'},district:{orders:1}}){
  let state=JSON.stringify(stored);
  return ()=>islandLife({getItem:()=>state,setItem:(_,s)=>{state=s;}});
}
test('New chapter waits for Opening night and ignores stale property flags',()=>{
  const life=fixture({air:{stage:'done',partner:'efe',spawn:true,owned:true}})();
  assert.equal(life.air.owned,false);assert.equal(life.air.spawn,false);
  assert.equal(life.airAction('track','phone',0).ok,false);
  assert.equal(life.airAction('buyFlat','flat',0).ok,false);
});
for(const [partner,asked,fee,rep] of [['fola',false,900,45],['fola',true,1000,45],['efe',true,700,57]]){
  test('Reload through the '+partner+' handover · ₦'+fee,()=>{
    const load=fixture();
    const act=(key,site,option)=>load().airAction(key,site,1,option).ok;
    assert.ok(act('track','phone'));assert.equal(airQuest(load().air)[0],'fola');
    assert.ok(!act('takeJob','efe'));assert.ok(act('takeJob','fola',asked));
    assert.ok(act('pause','phone'));assert.ok(!act('getReel','efe'));
    assert.ok(act('track','phone'));assert.ok(act('getReel','efe'));
    assert.ok(!act('restore','studio',[1,2,0]));assert.ok(!act('restore','studio',[2,0,0]));
    assert.ok(act('restore','studio',[2,0,1]));
    assert.ok(act('reroute','studio'));assert.equal(airQuest(load().air)[0],'efe');
    if(partner==='fola')assert.ok(act('reroute','efe'));
    assert.ok(act('handover',partner));assert.ok(!act('handover',partner));
    assert.equal(load().cash,fee);assert.equal(load().profile(1).reputation,rep);
    assert.equal(load().profile(0).reputation,50);
    assert.ok(!act('buyFlat','inside'));assert.ok(act('buyFlat','flat'));
    assert.ok(!act('buyFlat','flat'));assert.equal(load().cash,fee-priceOfFlat(load().air));
    assert.ok(act('paintHome','inside',2));assert.ok(!act('paintHome','inside',-1));
    assert.ok(act('spawn','inside'));assert.equal(load().air.spawn,true);
    assert.equal(load().air.palette,2);
    const life=load();life.profile(1).energy=0;
    assert.ok(life.airAction('rest','inside',1).ok);assert.equal(load().profile(1).energy,1);
    assert.ok(!act('rest','flat'));
  });
}
test('Late or interrupted reel deliveries cannot pay, and a successful run pays exactly once',()=>{
  const load=fixture({story:{stage:'done'},air:{stage:'done',partner:'efe'}});
  const life=load(),act=(key,site)=>life.airAction(key,site,0).ok;
  assert.ok(!act('buyFlat','flat'));
  assert.ok(!act('dispatch','fola'));assert.ok(act('dispatch','efe'));
  assert.ok(!act('dispatch','efe'));assert.equal(load().run,null);
  assert.ok(life.tickRun(runLimit));assert.ok(!act('finishRun','studio'));assert.equal(life.cash,0);
  assert.ok(act('dispatch','efe'));life.tickRun(6);
  assert.ok(!act('finishRun','efe'));assert.ok(act('finishRun','studio'));
  assert.ok(!act('finishRun','studio'));assert.equal(load().cash,100);
  assert.ok(act('dispatch','efe'));life.cancelRun();assert.ok(!act('finishRun','studio'));
  assert.equal(load().air.jobs,1);
});
