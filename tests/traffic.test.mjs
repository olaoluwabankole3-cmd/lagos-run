import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ahead,bayOffset,crossroads,lightAt,movePace,signalGap} from '../public/traffic.mjs';

test('cross traffic receives two seconds of clearance in each phase',()=>{
  for(let i=0;i<28;i++){
    const pair=[lightAt(i,0),lightAt(i,1)];
    assert.ok(pair.includes('red'));
    assert.equal(pair.every(c=>c==='red'),[12,13,26,27].includes(i));
  }
});
test('both directions respect stop lines, allowing a committed driver through amber',()=>{
  const nodes=[[-50,0],[0,0],[50,0],[0,-50],[0,50]];
  const route={distance:100,segments:[0,1].map(i=>({a:nodes[i],b:nodes[i+1],from:i*50,to:i*50+50}))};
  const lights=crossroads(nodes,[['primary','A',9,[0,1,2]],['secondary','B',8,[3,1,4]]],[route]);
  assert.equal(lights.size,1);
  for(const start of [0,100]){
    assert.equal(signalGap(route,start+33,0,6,2),9);
    assert.equal(signalGap(route,start+33,14,6,2),Infinity);
    assert.equal(signalGap(route,start+33,23,6,2),9);
    assert.equal(signalGap(route,start+41,23,6,2),Infinity);
    assert.equal(signalGap(route,start+45,0,6,2),Infinity);
  }
});
test('drivers detect crossing vehicles and people but ignore adjacent lanes and traffic behind',()=>{
  const car={x:0,z:0,c:1,s:0,w:1,l:2};
  assert.equal(ahead(car,{...car,z:-10}),6);
  assert.equal(ahead(car,{...car,z:-10,x:2.6}),Infinity);
  assert.equal(ahead(car,{...car,z:5}),Infinity);
  assert.equal(ahead(car,{...car,z:-10,x:2.6,c:0,s:1}),7);
  assert.equal(ahead(car,{...car,z:-5,w:.34,l:.34}),2.66);
});
test('braking respects the gap across variable frame times and buses accelerate slower',()=>{
  for(const dt of [.016,.05,.12]){
    let gap=14,v=8;
    for(let i=0;i<6/dt;i++){
      v=movePace(v,9,gap,dt,false);gap-=v*dt;
      assert.ok(gap>=-1e-8);
    }
    assert.ok(gap<.001);
    assert.ok(movePace(0,9,Infinity,dt,true)<movePace(0,9,Infinity,dt,false));
  }
  assert.equal(bayOffset(39,[39,103]),1.85);
  assert.equal(bayOffset(56,[39,103]),0);
});

import {scheduledStep,trafficStride,walkerStride,panelLookup} from '../public/traffic.mjs';

test('staggered simulation preserves elapsed time when the player approaches',()=>{
  for(const stride of [1,2,3,4,10,16]){
    const counts=Array(120).fill(0);
    for(let slot=0;slot<stride;slot++){
      const state={};
      let total=0;
      for(let i=0;i<120;i++){
        const dt=scheduledStep(state,1/120,stride,slot,i);
        if(dt)counts[i]++;
        assert.ok(dt<=stride/120+1e-9);
        total+=dt;
      }
      total+=scheduledStep(state,1/120,1,slot,120);
      assert.ok(Math.abs(total-121/120)<1e-9);
      assert.equal(state.pendingTime,0);
    }
    assert.ok(counts.every(n=>n===1));
  }
});

test('close traffic, conversations and emergency reactions get full-rate updates',()=>{
  assert.deepEqual([2,44,50,120].map(d=>trafficStride(d*d)),[1,1,2,4]);
  const mind={activity:'walking',think:5};
  assert.deepEqual([2,22,50,120].map(d=>walkerStride(d*d,mind,false)),[1,3,10,16]);
  assert.equal(walkerStride(20000,mind,true),1);
  for(const urgent of [{think:0},{activity:'flee'},{activity:'dodge'}])
    assert.equal(walkerStride(20000,urgent,false),1);
});

test('panel lookup matches full scans across negative cells, fractures and resets',()=>{
  const panels=[{x:-16,z:32},{x:-.2,z:1},{x:4,z:6}];
  const near=panelLookup(panels);
  for(const broken of [false,true,false]){
    panels[0].broken=panels[1].broken=broken;
    for(let x=-24;x<15;x+=.5)for(let z=-9;z<40;z+=.5)
      assert.equal(near(x,z),panels.some(p=>!p.broken&&Math.abs(x-p.x)<6&&Math.abs(z-p.z)<6));
  }
});
