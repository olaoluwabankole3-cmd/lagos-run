import {seedJourney,startGame} from './welcome.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const touch=!!process.env.TOUCH;
const page=await browser.newPage({serviceWorkers:'block',hasTouch:touch,viewport:touch?{width:760,height:390}:{width:1120,height:630}});
const errors=[];
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.stack)});
page.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(0,700));errors.push(e.text().slice(0,300))}});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace('function frame(time){','function frame(time){if(window.manual)return;')+`
window.ready=(fresh=false)=>{window.manual=true;if(fresh)save.minute=990;};
window.waitForCrews=()=>{
  weather.mode='dry';
  for(let i=0;i<2350;i++){
    worldTime+=.05;
    advanceWeather(weather,.05,.065,player.position.x,player.position.z,save.minute,flood.squall);
    setBreeze(worldTime,weather.rain,weather.wetness,player.position,.66);
    flood.tick(.05,worldTime,player.position,0,weather.rain,true);
    quay.shops.update(.05,save.minute,player.position);
    quay.update(.05,worldTime,save.minute,player.position);
    elapse(.015);
  }
  const shoulder=repairs.road.point(3.84,1.1);
  const home=player.position.clone();
  player.position.copy(shoulder);
  repairs.update(.05,worldTime,save.minute,player.position);
  if(!repairs.hold('road')||repairs.blocks(shoulder.x,shoulder.z,.34))throw Error('Unsafe barrier deployment');
  player.position.copy(home);
  const parkedAt=parked.position.clone(),visible=parked.visible;
  parked.position.copy(shoulder);parked.visible=true;
  repairs.update(.05,worldTime,save.minute,player.position);
  if(!repairs.hold('road'))throw Error('Cordon would trap parked car');
  parked.position.copy(parkedAt);parked.visible=visible;
  repairs.update(.05,worldTime,save.minute,player.position);
  if(repairs.hold('road')||!repairs.blocks(shoulder.x,shoulder.z,.34))throw Error('Missing cordon');
  persist();
  return !flood.active&&jobOpen('road')&&jobOpen('quay');
};
window.checkSite=(steps,shot,read)=>{
  const site=repairs.road;
  const point=(x,y,z)=>new T.Vector3(centerX+x,quayHeight+y,shoreZ+z);
  const offset=(x,y,z)=>site.point(x,z).add(new T.Vector3(0,y,0));
  if(read)player.position.copy(point(8.13,0,15.5));
  for(let i=0;i<steps;i++){
    worldTime+=.05;
    flood.tick(.05,worldTime,player.position,0,0,false);
    quay.update(.05,worldTime,save.minute,player.position);
    repairs.update(.05,worldTime,save.minute,player.position);
  }
  hud();
  const b=site.point(3,1.4),d=site.point(2.03,1.65);
  const act=repairs.crew?.filter(a=>a.visible)||[];
  const who=act.map(a=>[a.position.x,a.position.z].map(n=>+n.toFixed(3)));
  let image;
  if(shot){
   const views={
     crew:[point(7.38,1.92,12.25),point(10.79,1.16,14.35)],
     restored:[point(5.45,2.03,13.3),point(11.54,1.68,13.82)],
     road:[offset(.66,2.09,7.88),offset(2.42,1.13,1.63)],
     roller:[offset(5.68,1.72,-3.78),offset(3.48,1.02,.28)],
     open:[offset(.66,2.09,7.88),offset(2.42,1.13,1.63)]};
   const [eye,target]=views[shot];
   camera.position.copy(eye);camera.lookAt(target);camera.fov=55;camera.far=180;camera.updateProjectionMatrix();
   for(let i=0;i<14;i++)blenderCity?.updateDetail(player.position,false,v,null);
   updatePalms?.(false,null);
   const day=lighting.update(save.minute,player.position,camera,false,0,0,false,null);
   quay.cull(null);detailActors(camera,false,false);
   weatherFx.update(.04,worldTime,weather,camera,player.position,yaw,false,0,false,day,renderer.getPixelRatio(),audioContext,true,crowd,null);
   renderer.render(scene,camera);image=renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1];
  }
  const room=quay.shops.rooms.find(r=>r.z===20);
  const citizen=quay.locals.find(n=>n.name==='Nuru');
  return {image,orders,minute:save.minute,who,backup:room.backup,detour:citizen.route!==citizen.dayRoute&&citizen.route!==citizen.nightRoute,block:quay.blocked(centerX+11.1,shoreZ+14,.2),
   diverts:repairs.zone(d.x,d.z),dip:repairs.dip(d.x,d.z),fenced:!!repairs.contact({x:b.x,z:b.z,c:site.c,s:site.s,w:.45,l:1}),
   at:player.position.toArray(),near:repairs.nearby(player.position),notice:notice.textContent,
   clear:footSpaceIsFree(player.position.x,player.position.z,player.position.y)};
};
`}));
try{
 const click=selector=>touch?page.locator(selector).tap({timeout:14000}):page.locator(selector).click({timeout:14000});
 const visit=async id=>{await click('#mapButton');await click(id)};
 const wait=async(id='#nextWorkday')=>{await click('#clockButton');await click(id);await click('#closeClock')};
 const check=async(steps=4,shot,read=false)=>{
   const {image,...s}=await page.evaluate(a=>window.checkSite(...a),[steps,process.env.CAPTURE&&shot,read]);
   if(image)await writeFile('../rebuild-'+shot+'.jpg',Buffer.from(image,'base64'));
   console.log(JSON.stringify(s));return s;
 };
 await seedJourney(page,0,true);await page.goto('http://localhost:3000/');await startGame(page);
 await page.evaluate(()=>window.ready(true));
 await visit('#respondFlood');
 assert.ok(await page.evaluate(()=>window.waitForCrews()));
 const initial=await check();
 assert.ok(initial.block&&initial.fenced&&initial.dip<0);
 await wait('#waitWorld');
 const night=await check();assert.equal(night.who.length,0);
 await wait();
 await visit('#workQuay');
 const crew=await check(45,'crew');
 assert.ok(crew.backup&&crew.detour&&crew.clear&&crew.block&&crew.orders.day===2&&crew.who.length===2);
 const closer=await check(24,null,true);
 assert.equal(closer.near,'quay');
 assert.notDeepEqual(crew.who,closer.who);
 if(touch)await click('#touchTalk');else await page.keyboard.press('e');
 assert.match((await check()).notice,/cutting/);
 await visit('#workRoad');
 const road=await check(27,'road');
 assert.ok(road.diverts===1&&road.fenced&&road.clear&&road.who.length===2);
 await wait('#waitWorld');
 const roller=await check(40,'roller');
 assert.ok(!roller.block&&Math.abs(roller.dip)<Math.abs(road.dip));
 assert.notDeepEqual(roller.who,(await check(12)).who);
 await page.reload();await startGame(page);await page.evaluate(()=>window.ready());
 await visit('#workQuay');
 const after=await check();
 assert.equal(after.orders.day,2);assert.ok(!after.block&&after.fenced);
 assert.ok(Math.abs(after.orders.quay-roller.orders.quay)<1);
 await wait();await wait();
 const restored=await check(15,'restored');
 assert.equal(restored.orders.day,4);assert.equal(restored.who.length,0);
 assert.ok(restored.fenced&&!restored.block&&!restored.backup&&!restored.detour);
 await wait('#waitWorld');await visit('#workRoad');
 const done=await check(5,'open');
 assert.ok(!done.fenced&&!done.diverts&&!done.dip&&!done.who.length);
 assert.deepEqual(errors,[]);console.log('Reconstruction verified');
}finally{await browser.close()}
