import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const phone=!!process.env.PHONE;const page=await browser.newPage(phone?{viewport:{width:820,height:380},isMobile:true,hasTouch:true}:{viewport:{width:1100,height:650}}),errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,260));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.driveSetup=()=>{
  reset();save.minute=902;Object.assign(weather,{mode:'dry',rain:0,wetness:0});
};
window.driverCheck=()=>({driving:driverCamera&&canDriveView(),near:camera.near,travel,
    mirror:!!carModel.getObjectByName('Rear-view mirror')?.children.some(n=>n.material.map?.isRenderTargetTexture),
    panel:carModel.getObjectByName('Driver instruments')?.children.find(n=>n.material.map?.isCanvasTexture)?.material.map.version??0,
    horn:hornHeld,audio:audioContext?.state,
    inside:camera.position.distanceTo(player.position)<2.4,
    glass:(()=>{let g;carModel.traverse(o=>{if(o.material?.name==='Safety glazing')g=o.material.opacity});return g})()});
`}));
try{
 await seedJourney(page,1);
 await page.goto(process.env.LAGOS_TEST_URL??'http://localhost:3033/');
 await startGame(page);
 await page.evaluate(()=>window.driveSetup());
 const tick=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
 const toggle=async()=>{
   if(!phone)return page.keyboard.press('v');
   await page.locator('#touchPause').tap();await page.locator('#touchCockpit').tap();
 };
 await toggle();await tick();
 const inside=await page.evaluate(()=>window.driverCheck());
 console.log(inside);
 if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/inside'+Number(phone)+'.jpg'});
 assert.ok(inside.driving&&inside.inside&&inside.glass<.2);
 assert.ok(inside.mirror&&inside.panel>0);
 if(phone){
   const bounds=await page.locator('#touchHorn').boundingBox();
   assert.ok(bounds&&bounds.y>=0&&bounds.x>=0);
   await page.mouse.move(bounds.x+bounds.width/2,bounds.y+bounds.height/2);await page.mouse.down();
 }else await page.keyboard.down('h');
 await tick();
 const honking=await page.evaluate(()=>window.driverCheck());
 assert.ok(honking.horn&&honking.audio==='running');
 if(phone)await page.mouse.up();else await page.keyboard.up('h');
 await page.keyboard.down('w');await tick();await tick();await page.keyboard.up('w');
 const moving=await page.evaluate(()=>window.driverCheck());
 assert.ok(!moving.horn&&moving.panel>inside.panel);
 await toggle();await tick();
 const outside=await page.evaluate(()=>window.driverCheck());
 console.log(outside);
 assert.ok(!outside.panel&&!outside.mirror);
 assert.ok(!outside.driving&&!outside.inside&&outside.glass>.25&&outside.near===.14);
 assert.deepEqual(errors,[]);
}finally{console.log(errors.slice(0,2));await browser.close()}
