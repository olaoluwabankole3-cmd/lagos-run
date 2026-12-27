import {test} from 'node:test';
import assert from 'node:assert/strict';
import {motors,transmission} from '../public/drivetrain.mjs';
for(const [style,p] of Object.entries(motors)){
 test(style+' idle, acceleration, gear cut, braking, reverse and shutdown',()=>{
   const step=transmission(),tick=(speed,controls={})=>step(1/60,{style,speed,...controls});
   assert.equal(tick(0).rpm,p.idle);
   assert.equal(tick(0).gear,'N');
   let shifts=0;
   for(let i=1;i<300;i++){
     const s=tick(i*.1,{gas:1});
     assert.ok(s.rpm<=p.limit&&s.rpm>=p.idle);
     if(s.shift){assert.equal(s.shift,1);assert.equal(s.cut,1);shifts++}
   }
   assert.ok(shifts>0);
   for(let i=299;i>0;i--)assert.ok(tick(i*.1,{brake:1}).shift<=0);
   assert.equal(tick(-2,{brake:1}).gear,'R');
   assert.equal(tick(-2,{brake:1}).braking,false);
   assert.equal(tick(0,{hand:1}).slip,0);
   assert.ok(tick(8,{lateral:3}).slip>.5);
   for(let i=0;i<120;i++)tick(0,{dead:true});
   assert.ok(tick(0,{dead:true}).rpm<1);
   assert.equal(step(.1,{}),null);
   assert.equal(tick(0).rpm,p.idle);
 });
}
test('lift off produces a single overrun event on a loaded sports engine',()=>{
 const step=transmission();
 for(let i=0;i<60;i++)step(1/60,{style:'supra',speed:11,gas:1});
 const lift=()=>step(1/60,{style:'supra',speed:11});
 assert.ok(lift().pop>0);
 assert.equal(lift().pop,0);
});
