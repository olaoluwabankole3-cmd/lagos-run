import {seedJourney,startGame} from './welcome.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:1080,height:605}});
const errors=[];
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.stack)});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,250))});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace("accumulator+=travel===","accumulator+=window.manual?0:travel===").replace('camera.lookAt(cameraAim);','camera.lookAt(cameraAim);if(window.view&&attending){camera.position.copy(attending.offset(-1,-8)).y+=4.35;camera.lookAt(attending.offset(3).add(new T.Vector3(0,1,0)))}')+`
window.checkQueue=()=>{
 reset();window.manual=true;accumulator=0;
 const [lead,follower]=traffic.filter(a=>a.route===localRoute&&a.style==='car');
 for(const a of [...traffic,...police])a.car.visible=false;
 function place(r,at){
   const p=trafficPose(localRoute,at);
   r.travel=at;r.car.position.set(p.x,0,p.z);r.car.rotation.y=p.yaw;r.car.visible=true;
 }
 place(lead,80);place(follower,74);
 player.position.set(0,0,0);
 reportImpact(lead.car,6);
 const stop=driverView(follower,1/60);
 place(follower,66);
 const shift=diversionFor(follower,trafficPose(localRoute,66));
 place(follower,74);
 lead.car.visible=false;incidents.delete(lead);
 return [stop,shift,driverView(follower,1/60)>1];
};
window.checkAid=()=>{
 reset();window.manual=true;accumulator=0;
 const state=carAt(player,currentSpec().style);
 crashes.damage(carModel,state,{kind:'concrete',x:state.x-state.s*2,z:state.z-state.c*2,nx:state.s,nz:state.c},550);
 const before=engineFailed(crashes.state(carModel));
 v.set(0,0,0);
 for(let n=0;n<44*60;n++){worldTime+=1/60;updateAid(1/60)}
 const fixed=crashes.state(carModel);
 const outcome=[before,engineFailed(fixed),fixed.damage>0,!!attending];
 reset();return outcome;
};
window.startCrash=()=>{
 reset();window.manual=true;window.view=true;accumulator=0;
 const r=traffic.find(a=>a.route===localRoute&&a.style==='car');
 const car=r.car,p=trafficPose(localRoute,52);
 car.position.set(p.x,0,p.z);car.rotation.y=p.yaw;car.visible=true;r.travel=52;
 const shape=carAt(car,r.style),mass=massOf(r.style);
 player.position.copy(car.position).add(new T.Vector3(0,0,10).applyAxisAngle(new T.Vector3(0,1,0),p.yaw));
 const hit={body:car,mesh:car,style:r.style,shape,mass,velocity:{x:0,z:0},x:p.x+shape.s*2,z:p.z+shape.c*2,nx:shape.s,nz:shape.c,kind:'vehicle'};
 impulseOther(hit,resolveImpact({x:-shape.s*17,z:-shape.c*17},mass,hit,hit.velocity),mass);
 window.stepAid=n=>{
   for(let i=0;i<n;i++){worldTime+=1/60;tickCoasting(1/60);updateAid(1/60)}
   return [incidents.size,attending?.kind,attending?.last,!!truck?.root.visible,driverOut(),car.rotation.x,car.visible,attending?.range];
 };
 function driverOut(){return r.driver.parent===scene&&r.driver.visible}
 return incidents.get(r)?.kind;
};
`}));
try{
 await seedJourney(page,0,true);await page.goto('http://localhost:3000/');await startGame(page);
 assert.equal(await page.evaluate(()=>window.startCrash()),'medical');
 const seen=new Set();
 for(let i=0;i<85;i++){
   const state=await page.evaluate(()=>window.stepAid(60));
   if(i%3===0)console.log(i,state);
   const name=state[4]&&state[2]==='work'?'paramedic':state[5]>.09&&state[2]==='return'?'tow':null;
   if(name&&!seen.has(name)){
     assert.ok(state[3]);seen.add(name);
     if(process.env.CAPTURE){
       await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
       await page.screenshot({path:'../incident-'+name+'.jpg',quality:92});
     }
   }
   if(!state[0]){assert.ok(!state[6]);seen.add('clear');break}
 }
 assert.equal(seen.size,3);
 assert.deepEqual(await page.evaluate(()=>window.checkAid()),[true,false,true,false]);
 const queue=await page.evaluate(()=>window.checkQueue());console.log('Queue, shift and reopening',queue);
 assert.ok(queue[0]<.5&&queue[1]<0&&queue[2]);
 assert.deepEqual(errors,[]);console.log('Emergency response and roadside repairs verified');
}finally{await browser.close()}
