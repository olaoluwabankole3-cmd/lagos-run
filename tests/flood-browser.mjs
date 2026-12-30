import {seedJourney,startGame} from './welcome.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const touch=!!process.env.TOUCH;
const page=await browser.newPage({hasTouch:touch,viewport:touch?{width:760,height:390}:{width:1120,height:630}});
const errors=[];
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.stack)});
page.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(0,700));errors.push(e.text().slice(0,300))}});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace('function frame(time){','function frame(time){if(window.manual)return;')+`
window.ready=()=>{window.manual=true;save.minute=990;};
const xyz=(x,y,z)=>new T.Vector3(centerX+x,quayHeight+y,shoreZ+z);
window.runFlood=(n,shot,where)=>{
 if(where)player.position.copy(xyz(where[0],0,where[1]));
 for(let i=0;i<n;i++){
   worldTime+=.05;
   advanceWeather(weather,.05,.065,player.position.x,player.position.z,save.minute,flood.squall);
   setBreeze(worldTime,weather.rain,weather.wetness,player.position,.66);
   flood.tick(.05,worldTime,player.position,0,weather.rain,true);
   quay.shops.update(.05,save.minute,player.position);
   quay.update(.05,worldTime,save.minute,player.position);
 }
 hud();
 const e=flood.active;
 let image;
 if(shot){
   const views={
    shelter:[[-1.42,1.74,10.3],[-6,1.54,17.1]],
    tree:[[5.17,2.35,15.4],[11.55,1.37,13.18]],
    quay:[[-2.19,2.14,1.5],[.48,.74,12]],
    jetty:[[.45,1.63,9.32],[6.42,1.03,6.76]],
    rescue:[[.47,1.41,5.55],[4,1.33,11.3]]};
   const [eye,target]=views[shot];
   camera.position.copy(xyz(...eye));camera.lookAt(xyz(...target));camera.fov=60;camera.far=110;camera.updateProjectionMatrix();
   const day=lighting.update(990,player.position,camera,false,0,weather.rain,false,null);quay.cull(null);detailActors(camera,false,false);
   weatherFx.update(.04,worldTime,weather,camera,player.position,yaw,false,0,false,day,renderer.getPixelRatio(),audioContext,true,crowd,null);
   if(shot==='quay'||shot==='jetty')reflectLagoon(true,true,512);
   renderer.render(scene,camera);image=renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1];
 }
 const who=a=>[a.position.x-centerX,a.position.z-shoreZ].map(x=>+x.toFixed(2));
 return {image,stage:e?.stage,grid:e?.grid,age:e?.age,pump:e?.pumping,called:e?.called,guide:e?.guided,safe:e?.out,
  level:e?.level,water:flood.depth(player.position),rain:weather.rain,road:flood.streetDepth(flood.road),
  stall:quay.commerce.stores.get(venues[0]).outage,lights:quay.shops.rooms[0].level,
  block:quay.blocked(centerX+11.1,shoreZ+14,.2),worker:who(flood.crew),
  queueStopped:quay.commerce.customers.filter(c=>c.store.outage).every(c=>c.speed===0),
  stopped:e?.people.filter(n=>n.done&&n.p.speed===0).length,
  clear:quay.stands(player.position.x,player.position.z,.3),
  action:flood.action(player.position),people:e?.people.map(n=>[n.p.name,...who(n.p.avatar),n.path.length])};
};
window.poolCheck=(level,capture,duringWorks=false)=>{
 reset();
 if(!duringWorks)elapse(1440*4);
 weather.rain=weather.wetness=1;
 for(const a of [...traffic,...police])a.car.visible=false;
 const p=trafficPose(localRoute,52);
 player.position.set(p.x,0,p.z);yaw=p.yaw;player.rotation.y=yaw;
 v.set(-Math.sin(yaw)*9,0,-Math.cos(yaw)*9);
 flood.street.level=level;
 for(let i=0;i<15;i++)drive(1/120,0,0,0,0,0);
 const speed=v.length(),grade=springs.grade;
 let image;
 if(capture){
   const offset=(x,y,z)=>new T.Vector3(x,y,z).applyAxisAngle(new T.Vector3(0,1,0),yaw).add(player.position);
   camera.position.copy(offset(3.8,1.65,7));camera.lookAt(offset(0,1.1,-1));
   camera.far=175;camera.updateProjectionMatrix();
   flood.tick(.05,worldTime,player.position,speed,1,false);
   for(let i=0;i<18;i++)blenderCity?.updateDetail(player.position,false,v,null);
   updatePalms?.(false,null);
   const day=lighting.update(990,player.position,camera,true,yaw,1,false,null);quay.cull(null);detailActors(camera,false,false);
   weatherFx.update(.04,worldTime,weather,camera,player.position,yaw,true,speed,false,day,renderer.getPixelRatio(),audioContext,true,crowd,null);
   renderer.render(scene,camera);image=renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1];
 }
 player.position.set(0,0,0);
 const r=traffic.find(a=>a.route===localRoute&&a.style==='car');
 r.car.position.set(p.x,0,p.z);r.car.rotation.y=yaw;r.car.visible=true;
 r.actualSpeed=5;r.travel=52;r.shift=0;r.releaseAt=0;r.stationary=false;
 // Compare both surfaces on a green approach, clear of the signal queue.
 for(worldTime=0;worldTime<28;worldTime++)if(signalGap(r.route,52,worldTime,5,2.4)>9)break;
 const gap=driverView(r,0);
 if(gap<5)throw Error('Road test requires a clear approach: '+gap);
 for(let t=0;t<4;t++)moveTraffic(r,.05);
 return {speed,grade,shift:r.shift,npc:r.actualSpeed,cruise:r.speed,gap,image};
};
window.liveCheck=()=>{
   for(let i=0;i<20;i++)simulation(1/120,0);
   return flood.active.age>0&&weather.rain>0;
};
window.restartFlood=(rebuild=false)=>{
 if(rebuild)elapse(1440*4);
 reset(true);player.position.copy(xyz(0,0,9));weather.mode='rain';
 return quay.blocked(centerX+11.1,shoreZ+14,.2);
};
`}));
try{
 await seedJourney(page,0,true);await page.goto('http://localhost:3000/');await startGame(page);
 await page.evaluate(()=>window.ready());
 const click=selector=>touch?page.locator(selector).tap({timeout:9500}):page.locator(selector).click({timeout:9500});
 const use=()=>touch?click('#touchTalk'):page.keyboard.press('e');
 const step=async(n,shot,where)=>{
   const {image,...s}=await page.evaluate(a=>window.runFlood(...a),[n,process.env.CAPTURE&&shot,where]);
   if(image)await writeFile('../flood-'+shot+'.jpg',Buffer.from(image,'base64'));
   console.log(JSON.stringify(s));return s;
 };
 if(touch)await click('#mapButton');else await page.keyboard.press('m');
 await click('#respondFlood');
 assert.ok(await page.evaluate(()=>window.liveCheck()));
 const alarm=await step(16);
 await use();
 const start=await step(80,null,[-5.4,14]);
 await use();
 const search=await step(170,'tree',[11.1,14]);
 const visit=await step(95,'jetty',[0,7]);
 await step(80,'rescue');
 const high=await step(130,'quay',[-1.52,15.35]);
 await use();
 const active=await step(35,'shelter');
 const idle=await step(250);
 const drained=await step(320);
 const done=await step(790);
 assert.ok(alarm.action==='Call 112'&&start.called&&search.guide);
 assert.ok(search.clear);
 assert.equal(high.action,'Start pump');
 assert.ok(visit.queueStopped&&!visit.grid&&visit.block&&visit.stall&&visit.lights<.01);
 assert.ok(visit.water>.07&&high.road>.03&&high.level>visit.level&&active.pump);
 assert.ok(idle.stopped===7&&idle.safe===7&&drained.level<high.level);
 assert.ok(!done.stage&&!done.stall&&done.lights>.98);
 assert.equal(await page.evaluate(()=>window.restartFlood()),true);
 assert.equal(await page.evaluate(()=>window.restartFlood(true)),false);
 const natural=await step(550);assert.ok(natural.stage);
 const cleared=await step(3600);assert.ok(!cleared.stage);
 const broken=await page.evaluate(()=>window.poolCheck(0,false,true));
 const dry=await page.evaluate(()=>window.poolCheck(0,false));
 const {image,...wet}=await page.evaluate(flag=>window.poolCheck(.285,flag),!!process.env.ROAD);
 if(image)await writeFile('../flood-street.jpg',Buffer.from(image,'base64'));
 console.log({broken,dry,wet});
 assert.ok(broken.speed<dry.speed&&broken.npc<dry.npc&&broken.shift<dry.shift);
 assert.ok(Math.abs(broken.grade-dry.grade)>.0001);
 assert.ok(wet.speed<dry.speed&&wet.npc<dry.npc);
 assert.deepEqual(errors,[]);console.log('Flood response verified');
}finally{await browser.close()}
