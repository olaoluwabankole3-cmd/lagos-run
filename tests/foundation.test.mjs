import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createMarinaOffice} from '../public/marina-office.mjs';
import {
  cameraClearance, clockText, createMarinaJob, daylight, initialMinute,
  marinaReward, readFoundationSave, saveKey,
} from '../public/foundation.mjs';

test('a full day wraps and transitions from direct sunlight to night', () => {
  assert.equal(clockText(initialMinute), '16:20');
  assert.equal(clockText(25 * 60 + 3), '01:03');
  assert.equal(clockText(-1), '23:59');
  assert.equal(daylight(12 * 60).direct, 1);
  assert.equal(daylight(0).daylight, 0);
  assert.ok(daylight(6 * 60).daylight > daylight(5 * 60).daylight);
});

test('camera boom stops in front of thin scenery and can look above it', () => {
  const wall = (x, y) => x >= 1.37 && x < 1.56 && y < 2;
  const fraction = cameraClearance({x:0,y:1,z:0},{x:5,y:1,z:0},wall);
  assert.ok(fraction * 5 < 1.37 && fraction * 5 > 1.36);
  assert.equal(cameraClearance({x:0,y:3,z:0},{x:5,y:3,z:0},wall),1);
});

test('marina events respect order, resume the saved checkpoint and pay once', () => {
  const storage = new Map();
  const data = readFoundationSave({getItem:key=>storage.get(key)});
  const save = () => storage.set(saveKey, JSON.stringify(data));
  const job = createMarinaJob(data, save);
  assert.equal(job.start(), 'talk');
  assert.equal(job.dispatch({type:'car-parked'}), false);
  assert.equal(job.dispatch({type:'guide-spoken'}).step, 'papers');
  assert.equal(job.dispatch({type:'job-car-entered'}), false);
  assert.equal(job.dispatch({type:'papers-collected'}).step, 'car');
  assert.equal(job.dispatch({type:'job-car-entered'}).step, 'bridge');

  const loaded = readFoundationSave({getItem:key=>storage.get(key)});
  const continued = createMarinaJob(loaded, () => {});
  assert.equal(continued.start(true), 'bridge');
  assert.deepEqual(continued.dispatch({type:'car-parked'}), {step:'done',paid:true});
  assert.equal(continued.cash, marinaReward);
  assert.equal(continued.dispatch({type:'car-parked'}), false);
  continued.start();
  continued.dispatch({type:'guide-spoken'});
  continued.dispatch({type:'papers-collected'});
  continued.dispatch({type:'job-car-entered'});
  assert.deepEqual(continued.dispatch({type:'car-parked'}), {step:'done',paid:false});
  assert.equal(continued.cash, marinaReward);
});

test('invalid save data falls back and unavailable storage remains playable', () => {
  assert.equal(readFoundationSave({getItem:()=>'{'}).minute,initialMinute);
  assert.equal(readFoundationSave({getItem:()=>'{"version":9,"minute":3}'}).checkpoint,null);
  assert.equal(readFoundationSave({getItem(){throw new Error('blocked');}}).completed,false);
});

test('dispatch crossing is walkable while adjacent rail, solid walls and counter block movement', () => {
  const layout=JSON.parse(readFileSync(new URL('../public/marina-office.json',import.meta.url)));
  const office=createMarinaOffice(layout,.536);
  const localCheck=(method,t,s,...args)=>{
    const point=office.point(t,s);
    return office[method](point.x,point.z,...args);
  };
  for(let s=-3.50;s>=-5.60;s-=.06) {
    assert.equal(localCheck('blocks',23.74,s,.34),false);
    if(s<-3.44) assert.equal(localCheck('supports',23.74,s,.34),true);
  }
  assert.equal(localCheck('blocks',22.32,-3.77,.34),true);
  assert.equal(localCheck('blocks',24.80,-4.5,.34),true);
  assert.equal(localCheck('blocks',26.11,-5.85,.34),true);
  assert.equal(localCheck('canCollect',25.2,-5.6),true);
  assert.equal(localCheck('canCollect',25.8,-4.38),false);
  assert.equal(localCheck('canTalk',25.2,-4.38),false);
  // Both older checkpoints represent a delivery already past the paperwork stage.
  for(const checkpoint of ['car','bridge']) {
    const previous=readFoundationSave({getItem:()=>JSON.stringify({version:1,minute:initialMinute,checkpoint,completed:false})});
    assert.equal(createMarinaJob(previous,()=>{}).start(true),checkpoint);
  }
});

test('sun and moon hand off through twilight without a visible direction jump',()=>{
  let last=daylight(0);
  for(let m=1;m<=1440;m++){
    const now=daylight(m);
    assert.equal(now.direct*now.moon,0);
    for(const key of ['direct','daylight','moon','warmth','mist']){
      assert.ok(now[key]>=0&&now[key]<=1);
      assert.ok(Math.abs(now[key]-last[key])<.04);
    }
    last=now;
  }
  assert.deepEqual(last,daylight(0));
  assert.ok(daylight(365).mist>.95);
  assert.ok(daylight(1080).mist<.01);
  assert.equal(daylight(0).moon,1);
});
