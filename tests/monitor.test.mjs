import {test} from 'node:test';
import assert from 'node:assert/strict';
import {summarize} from '../public/monitor.mjs';
const row=frame=>({frame,physics:3,crowd:1,traffic:2,otherSimulation:.5,scene:4,render:5,calls:200,triangles:5555,steps:2,npcUpdates:4});
test('monitor preserves long stalls, reports interval-based FPS and nearest-rank p95',()=>{
 const frames=[row(420),...Array.from({length:19},()=>row(20))];
 const s=summarize(frames);
 assert.equal(s.seconds,.8);assert.equal(s.fps,25);assert.equal(s.p95,20);
 assert.equal(s.worst,420);assert.equal(s.over50,1);assert.equal(s.largestCPU,'render');
 assert.equal(frames[0].frame,420);
});
test('empty and single-frame samples',()=>{
 assert.equal(summarize([]),null);
 const s=summarize([row(50)]);
 assert.equal(s.fps,20);assert.equal(s.over50,0);assert.equal(s.p95,50);
});

import {resourceHistory} from '../public/monitor.mjs';
test('resource samples copy scalar counts, stop at 180 and clear with the session',()=>{
 const history=resourceHistory();
 const m={heapMiB:64,tiles:{resident:1,bytes:44},sections:{resident:4},garageModels:2};
 history.record(0,m);m.tiles.resident=3;history.record(4999,m);
 assert.equal(history.samples.length,1);
 assert.equal(history.samples[0].tiles,1);
 for(let i=1;i<=200;i++)history.record(i*5000,m);
 assert.equal(history.samples.length,180);
 assert.equal(history.samples[0].seconds,105);
 assert.equal(history.samples.at(-1).tiles,3);
 history.clear();assert.equal(history.samples.length,0);
 history.record(1000010,m);assert.equal(history.samples[0].seconds,0);
});
