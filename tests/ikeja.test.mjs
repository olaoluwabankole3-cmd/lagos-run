import test from 'node:test';
import assert from 'node:assert/strict';
import {runs,stopped,curb,airportPose,airportLap,ikejaState,payRide,inIkeja} from '../public/ikeja.mjs';
import {districtState,trade,linkDeck} from '../public/quay.mjs';
import {venueAt} from '../public/lekki.mjs';
test('Airport bays require low speed, correct side and direction',()=>{
 for(const job of runs){
   const yaw=job.dir<0?0:Math.PI;
   for(const drop of [true,false]){
     const p=curb(job,drop);
     assert.ok(stopped(job,drop,p,yaw,.35));
     assert.ok(!stopped(job,!drop,p,yaw,0));
     assert.ok(!stopped(job,drop,p,yaw+Math.PI,0));
     assert.ok(!stopped(job,drop,p,yaw,1));
     assert.ok(!stopped(job,drop,{x:-700,z:p.z},yaw,0));
   }
 }
});
test('Only completed trips earn once, including separate clean and pass bonuses',()=>{
 const d=districtState();
 const f={phase:'drive',job:runs[0],clean:false};
 assert.equal(payRide(d.ikeja,f),0);
 f.phase='complete';
 assert.equal(payRide(d.ikeja,f),210);
 assert.equal(payRide(d.ikeja,f),0);
 assert.ok(!trade(d,'pass','village',600,349).ok);
 assert.equal(trade(d,'pass','village',600,350).delta,-350);
 assert.ok(!trade(d,'pass','village',600,350).ok);
 const v=districtState(JSON.parse(JSON.stringify(d))).ikeja;
 assert.equal(payRide(v,{phase:'complete',job:runs[1],clean:true}),340);
 assert.deepEqual(v,{flights:0,pass:true,clean:1,fares:2,stays:0});
 assert.deepEqual(ikejaState({pass:1,fares:-3,clean:2}),{flights:0,pass:false,clean:0,fares:0,stays:0});
});
test('Both hotels charge per stay and Allen Avenue uses food bag capacity',()=>{
 const d=districtState();
 assert.equal(trade(d,'rest','palmAir',800,85).delta,-85);
 assert.ok(!trade(d,'rest','gra',800,124).ok);
 assert.equal(trade(d,'rest','gra',800,125).delta,-125);
 assert.equal(d.ikeja.stays,2);
 d.bag=Array(8).fill('water');
 assert.ok(!trade(d,'fish','allen',600,50).ok);
 assert.ok(!trade(d,'rest','international',600,200).ok);
});
test('Airport Road joins Surulere and supports traffic through both bends',()=>{
 for(let x=-700;x<=-600;x+=.1)assert.ok(linkDeck(x,580,1.5));
 for(let t=0;t<airportLap;t+=.2){
   const p=airportPose(t),next=airportPose(t+.2);
   assert.ok(inIkeja(p.x,p.z,3)&&Math.hypot(p.x-next.x,p.z-next.z)<.201);
 }
 assert.equal(venueAt(-418,368),'Domestic Terminal');
 assert.equal(venueAt(-478,515),'Computer Village');
});
