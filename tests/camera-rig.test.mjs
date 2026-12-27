import test from 'node:test';
import assert from 'node:assert/strict';
import {cameraRig,overhead} from '../public/camera-rig.mjs';
const origin={x:0,y:0,z:0};
const view={position:origin,velocity:origin,mode:'foot',yaw:0,day:1,focus:7,cover:0,enabled:true};
test('overhead cover distinguishes the road from the space below it',()=>{
  assert.equal(overhead(origin,false,null,null,null,0),0);
  assert.equal(overhead(origin,true,null,null,null,0),1);
  assert.equal(overhead(origin,false,4,null,null,0),.88);
  assert.equal(overhead({...origin,y:5},false,4,origin,null,.2),0);
  assert.ok(overhead(origin,false,null,origin,null,1)>.5);
});
test('eyes adapt gradually to a roof and recover faster on exit at 30 and 120 Hz',()=>{
  const gains=[30,120].map(hz=>{
    const rig=cameraRig();
    const sample=cover=>rig.step(1/hz,{...view,cover}).gain;
    assert.equal(sample(0),1);
    const first=sample(1);
    for(let i=1;i<hz-1;i++)sample(1);
    const dark=sample(1);
    assert.ok(dark>first&&first<1.05);
    for(let i=0;i<hz;i++)sample(0);
    assert.ok(sample(0)<1.01);
    return dark;
  });
  assert.ok(Math.abs(gains[0]-gains[1])<.00001);
});
test('landing impulse, focus pull and bank settle, cuts and reduced motion clear residual shake',()=>{
  const rig=cameraRig(),step=o=>({...rig.step(1/60,{...view,...o})});
  step();rig.contact(0,true);
  const a=step({focus:2});
  assert.ok(a.rise<-.01&&a.focus>2&&a.focus<7);
  for(let i=0;i<60;i++)step();
  assert.ok(Math.abs(step().rise)<.00001);
  const turn=step({vehicle:true,velocity:{...origin,x:5}});
  assert.ok(turn.roll>0&&turn.leadX>0);
  assert.equal(step({mode:'driver',cockpit:true}).roll,0);
  rig.contact(6,false);assert.equal(step({enabled:false}).rise,0);
  assert.ok(step({position:{...origin,x:40}}).cut);
});
