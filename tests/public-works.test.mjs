import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceWorks,readRecovery,bulletin,shift,stage,pending,report,roadDip} from '../public/public-works.mjs';
import {readFoundationSave} from '../public/foundation.mjs';

test('repairs follow shifts, including skipped lunches and midnight',()=>{
 const b=readRecovery();
 assert.equal(b.day,1);
 assert.equal(stage(b,'quay'),-1);
 assert.equal(report(b,'quay'),true);
 assert.equal(shift(420),true);assert.equal(shift(720),false);
 assert.equal(shift(780),true);assert.equal(shift(1080),false);
 assert.equal(advanceWorks(b,690,120),810);
 assert.equal(b.quay,60);
 assert.match(bulletin(b,'quay',750),/13:00/);
 assert.equal(advanceWorks(b,1050,720),330);
 assert.equal(b.day,2);assert.equal(b.quay,90);
 assert.equal(advanceWorks(b,330,90),420);
 assert.equal(stage(b,'quay'),1);
 assert.equal(b.road,-1);
});
test('clock jumps match continuous play and the sites can stop independently',()=>{
 const b=readRecovery({road:0,quay:0}),c={...b};
 let minute=1020;
 for(let i=0;i<19560;i++)minute=advanceWorks(b,minute,.125);
 assert.equal(advanceWorks(c,1020,19560/8),minute);
 assert.deepEqual(c,b);
 assert.equal(report(b,'road'),false);
 advanceWorks(b,420,180,true,false);
 assert.equal(b.road-b.quay,180);
 advanceWorks(b,420,180,false,true);
 assert.equal(b.road,b.quay);
 assert.match(bulletin(b,'road',500,true),/On hold/);
});
test('jobs complete over multiple days, clear only when ready and can recur',()=>{
 const b=readRecovery({road:0,quay:0});
 advanceWorks(b,420,1440*2);
 assert.equal(stage(b,'road'),4);
 assert.equal(stage(b,'quay'),4);
 advanceWorks(b,420,180);
 assert.equal(pending(b,'quay'),false);assert.equal(pending(b,'road'),true);
 advanceWorks(b,600,210);
 assert.equal(stage(b,'road'),5);
 assert.equal(report(b,'road'),true);
 assert.equal(stage(b,'road'),0);
 assert.equal(stage(b,'quay'),5);
});
test('version-one progress survives a reload and rejects invalid damage',()=>{
 const raw={version:1,minute:684,completed:true};
 const load=()=>readFoundationSave({getItem:()=>JSON.stringify(raw)});
 assert.deepEqual(load().reconstruction,{day:1,quay:-1,road:-1});
 raw.reconstruction={day:4,quay:260.8,road:534};
 assert.deepEqual(load().reconstruction,raw.reconstruction);
 raw.reconstruction={day:-1,quay:'NaN',road:9e13};
 assert.deepEqual(load().reconstruction,{day:1,quay:-1,road:1530});
 assert.equal(load().completed,true);
});
test('graded pavement transmits progressively less shock to individual wheels',()=>{
 const at=s=>roadDip(s,2.03,1.65);
 assert.equal(at(-1),0);assert.equal(at(0),-.069);
 assert.equal(roadDip(0,.47,1.65),0);
 assert.ok(Math.abs(at(1))>Math.abs(at(2))&&Math.abs(at(2))>Math.abs(at(3)));
 assert.equal(at(4),0);assert.equal(at(5),0);
});
