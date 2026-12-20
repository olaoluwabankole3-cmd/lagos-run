import test from 'node:test';
import assert from 'node:assert/strict';
import {districtState,trade} from '../public/quay.mjs';
import {islandLife} from '../public/island.mjs';

test('Eko House protects the wallet and requires ownership',()=>{
 const d=districtState();
 const use=(action,cash=5000)=>trade(d,action,'suite',0,cash);
 for(const k of ['wake','rest','bar','gallery','lounge'])assert.equal(use(k).ok,false);
 assert.equal(use('purchase',1499).ok,false);
 assert.equal(use('purchase',1500).delta,-1500);
 assert.equal(use('purchase').ok,false);
 assert.equal(use('bar',139).ok,false);
 assert.equal(use('bar',140).delta,-140);
 assert.equal(use('bar').ok,false);
 assert.deepEqual(d.suite.fitted,['bar']);
});
test('Invalid home data cannot enable spawn or duplicate furniture',()=>{
 const suite={spawn:true,fitted:['bar','bar','unknown']};
 assert.deepEqual(districtState({suite}).suite,districtState().suite);
 suite.owned=true;
 assert.deepEqual(districtState({suite}).suite.fitted,['bar']);
});
test('Only one apartment can be selected on a save',()=>{
 let raw;
 const storage={getItem:()=>raw,setItem:(_,v)=>raw=v};
 const life=islandLife(storage,()=>2000);
 life.story.stage='done';
 Object.assign(life.air,{partner:'efe',stage:'done',owned:true,spawn:true});
 for(const k of ['purchase','wake'])assert.ok(life.trade(k,'suite',0,0).ok);
 assert.equal(life.air.spawn,false);
 assert.equal(islandLife(storage).district.suite.spawn,true);
 assert.ok(life.airAction('spawn','inside',0).ok);
 assert.equal(life.air.spawn,true);
 assert.equal(islandLife(storage).district.suite.spawn,false);
});
