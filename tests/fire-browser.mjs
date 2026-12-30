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
window.runFire=(n,shot,where)=>{
 if(where)player.position.copy(xyz(where[0],0,where[1]));
 for(let i=0;i<n;i++){
  worldTime+=.05;
  quay.shops.update(.05,save.minute,player.position);
  updateAid(.05);fireStep(.05);
  life.recover(driverId(),condition(avatar),.05,0);
  quay.update(.05,worldTime,save.minute,player.position);
 }
 hud();
 const e=brigade.active;
 let image;
 if(shot){
  const cams={
    crowd:[[7.4,2.6,11.9],[.4,1.48,19.9]],
    kitchen:[[-2.64,1.79,20.72],[1.8,1.43,26.55]],
    hose:[[2.99,1.81,20.48],[.76,1.42,25.34]],
    crew:[[-1,2.5,10.1],[-4.2,1.16,15.7]]};
  const [eye,target]=cams[shot];
  camera.position.copy(xyz(...eye));camera.lookAt(xyz(...target));camera.fov=60;camera.far=120;camera.updateProjectionMatrix();
  lighting.update(990,player.position,camera,false,0,0,false,null);quay.cull(null);
  renderer.render(scene,camera);image=renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1];
 }
 return {image,door:e?.room?.t,lights:e?.room?.light,phase:e?.phase,called:e?.called,guided:e?.guided,out:e?.out,age:e?.fire.age,peak:e?.fire.peak,
  engine:brigade.engine?.visible,crew:brigade.crew.map(a=>[a.visible,a.position.x-centerX,a.position.z-shoreZ]),
  fire:e?.fire.cells.filter(c=>c.lit).length,people:e?.people.map(n=>[n.p.name,n.p.avatar.position.x-centerX,n.p.avatar.position.z-shoreZ]),
  smoke:e?.breath.dose,injury:life.profile(driverId()).health.injury,closed:quay.commerce.stores.get(venues[0]).evacuating};
};
window.testRoad=capture=>{
 reset();
 const r=traffic.find(a=>a.route===localRoute&&a.style==='car');
 const p=trafficPose(localRoute,52);
 r.car.position.set(p.x,0,p.z);r.car.rotation.y=p.yaw;r.car.visible=true;r.travel=52;
 reportImpact(r.car,14);
 let flames=false,hose=false,checked=false,handedOff=false,image;
 for(let i=0;i<1500;i++){
   worldTime+=.05;updateAid(.05);fireStep(.05);
   if(capture&&brigade.active?.jet&&!image){
     camera.position.copy(attending.offset(1,-10)).y+=3.9;camera.lookAt(attending.offset(4).add(new T.Vector3(0,1,0)));
     camera.far=165;camera.updateProjectionMatrix();
     lighting.update(990,player.position,camera,false,0,0,false,null);
     renderer.render(scene,camera);image=renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1];
   }
   if(brigade.active){flames=true;hose||=!!brigade.active.jet;if(brigade.active.checking>0){
       if(brigade.active.fire.cells.some(c=>c.lit))throw Error('unsafe driver check');
       checked=true;
     }
     if(attending.index)throw Error('premature ambulance')}
   else if(attending?.handoff&&attending.index>=1){handedOff=true;break}
 }
 reset();
 return {result:[flames,hose,checked,handedOff,brigade.engine.visible],image};
};
window.cloth=()=>brigade.alertShop(venues[1]);
`}));
try{
 await seedJourney(page,0,true);await page.goto('http://localhost:3000/');await startGame(page);
 await page.evaluate(()=>window.ready());
 const click=selector=>touch?page.locator(selector).tap({timeout:6500}):page.locator(selector).click({timeout:6500});
 const step=async(n,shot,where)=>{
   const {image,...s}=await page.evaluate(a=>window.runFire(...a),[n,process.env.CAPTURE&&shot,where]);
   if(image)await writeFile('../fire-'+shot+'.jpg',Buffer.from(image,'base64'));
   console.log(JSON.stringify(s));return s;
 };
 if(touch)await click('#mapButton');else await page.keyboard.press('m');
 await click('#respondFire');
 const alarm=await step(20);
 assert.ok(alarm.closed&&alarm.door===1&&!alarm.lights);
 if(touch)await click('#touchTalk');else await page.keyboard.press('e');
 assert.ok((await step(60,null,[0,16.5])).called);
 if(touch)await click('#touchTalk');else await page.keyboard.press('e');
 const evac=await step(48,'crowd',[1,12]);assert.ok(evac.guided&&evac.engine);
 await step(15,'crew');await step(14,'kitchen');
 await step(1,null,[0,23.6]);
 const hot=await step(62);await step(1,'hose',[0,10]);assert.ok(hot.peak>=2&&hot.smoke>.2&&hot.injury>0);
 let clear=await step(158,null,[0,10]);
 for(let j=0;j<14&&clear.out<4;j++){
   assert.ok(clear.closed);
   clear=await step(40);
 }
 assert.equal(clear.out,4);assert.equal(clear.fire,0);
 const done=await step(630);assert.ok(!done.phase&&!done.engine&&!done.closed);
 assert.ok(await page.evaluate(()=>window.cloth()));assert.equal((await step(850)).out,2);
 const {result,image}=await page.evaluate(flag=>window.testRoad(flag),!!process.env.CAPTURE);
 if(image)await writeFile('../fire-road.jpg',Buffer.from(image,'base64'));
 assert.deepEqual(result,[true,true,true,true,false]);
 assert.deepEqual(errors,[]);console.log('Fire response verified');
}finally{await browser.close()}
