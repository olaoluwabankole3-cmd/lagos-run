import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const phone=!!process.env.PHONE;const page=await browser.newPage(phone?{viewport:{width:820,height:380},isMobile:true,hasTouch:true}:{viewport:{width:1100,height:650}}),errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,260));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.channel=async()=>{
 await soundscape.ready;
 reset();parkCurrentVehicle();
 const test=vessels.slice(0,2).map(record=>{
   const blocks=[];
   for(let x=-432;x<=-390;x++)if(!hullCanMove(record,x,477,-Math.PI/2))blocks.push(x);
   return blocks;
 });
 vessel=vessels[0];travel='boat';yaw=-Math.PI/2;
 player.position.set(-430,.06,477);player.rotation.y=yaw;
 player.add(vessel.model);vessel.model.position.set(0,0,0);vessel.model.rotation.set(0,0,0);
 vessel.model.userData.label.visible=false;vessel.model.add(avatar);riderPose(avatar,travel,1,-1,vessel.model);
 return {test,count:soundscape.decoded.size};
};
`}));
try{
 await seedJourney(page,1);await page.goto(process.env.LAGOS_TEST_URL??'http://localhost:3033/');await startGame(page);
 const result=await page.evaluate(()=>window.channel());
 console.log(result);
 await page.waitForTimeout(2700);
 if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/span.jpg'});
 assert.equal(result.count,7);
 assert.deepEqual(result.test,[[],[]]);assert.deepEqual(errors,[]);
}finally{console.log(errors.slice(0,2));await browser.close()}
