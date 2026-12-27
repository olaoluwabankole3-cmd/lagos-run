import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:800,height:450}});
const errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source
 .replace('function frame(time){','function frame(time){if(window.manual)return;')
 .replace('  try{\n    if(drivingView)cockpit.reflect','  window.probe={...lensState,exposure:renderer.toneMappingExposure,fov:camera.fov};\n  try{\n    if(drivingView)cockpit.reflect')+`
window.rigFrame=(i)=>{
  if(!i){
    window.manual=true;
    reset();save.minute=975;Object.assign(weather,{mode:'dry',rain:0,wetness:0});
    graphics.quality='high';applyGraphics();renderer.setPixelRatio(.8);
    v.set(-Math.sin(yaw)*21,0,-Math.cos(yaw)*21);keys.add('KeyW');
  }
  runFrame(previous+1000/30);
  return {...window.probe,position:player.position.toArray(),image:renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]};
};
`}));
try{
 await seedJourney(page,0);
 await page.goto(process.env.GAME_URL??'http://localhost:3033/');
 await page.click('#openDisplay');
 for(const id of ['motionBlur','depthFocus'])await page.uncheck('#'+id);
 await page.click('#saveDisplay');
 const settings=await page.evaluate(()=>JSON.parse(localStorage.getItem('lagos:display')));
 assert.equal(settings.blur,false);assert.equal(settings.focus,false);
 await page.click('#openDisplay');
 for(const id of ['motionBlur','depthFocus'])await page.check('#'+id);
 await page.click('#saveDisplay');
 await startGame(page);
 let first;
 for(let i=0;i<6;i++){
   if(i===5)await page.emulateMedia({reducedMotion:'reduce'});
   const {image,...data}=await page.evaluate(i=>window.rigFrame(i),i);
   if(process.env.CAPTURE)await writeFile(process.env.CAPTURE+'/road'+i+'.jpg',Buffer.from(image,'base64'));
   if(!i)first=data;
   console.log(i,data.fov,data.focus,data.leadX,data.leadZ);
   assert.ok(data.focus>0&&data.exposure>0);
   if(i===4){
     assert.ok(data.fov>first.fov);
     assert.ok(Math.hypot(data.leadX,data.leadZ)>.1);
   }
   if(i===5)assert.ok(!data.roll&&!data.pitch&&!data.leadX&&!data.leadZ);
 }
 assert.deepEqual(errors,[]);
}finally{console.log(errors.slice(0,2));await browser.close()}
