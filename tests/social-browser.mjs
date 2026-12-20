import {chromium} from 'playwright-core';
import {readFile} from 'node:fs/promises';
import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const phone=!!process.env.PHONE;
 const page=await browser.newPage(phone?{viewport:{width:667,height:320},isMobile:true,hasTouch:true}:{viewport:{width:960,height:560}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await seedJourney(page);
 await page.addInitScript(()=>localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:100})));
 const source=await readFile('public/game.js','utf8');
 await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
 window.visit=(minute,incident=false)=>{
   reset();parkCurrentVehicle();
   const vendor=crowd.find(p=>p.role==='vendor'),{x,z}=vendor;
   player.position.set(x+1.55,0,z-.37);save.minute=minute;
   life.activity(driverId(),'foot',6,12);
   if(incident)witness(crowd,vendor.avatar.position,worldTime,'takeover',true);
   talk();
   return life.cash;
 };
 window.wallet=()=>life.cash;
 `}));
 await page.goto('http://localhost:3000/');await startGame(page);
 await page.evaluate(()=>window.visit(530));
 const status=()=>page.locator('#standing').textContent();
 if(phone){
   const box=await page.locator('#speech').evaluate(el=>[el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight]);
   console.log('Landscape dialogue',box);
   if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/chat.jpg'});
   assert.equal(box[0],box[1]);
   await page.locator('#checkIn').tap();
 }else await page.keyboard.press('2');
 assert.equal(await status(),'Familiar');
 await page.locator('#askAround').click();
 assert.match(await page.locator('#dialogue').textContent(),/Bisi/);
 await page.evaluate(()=>window.visit(750));
 await page.locator('#checkIn').click();
 assert.equal(await status(),'Trusted');
 await page.reload();await startGame(page);
 const before=await page.evaluate(()=>window.visit(955));
 assert.equal(await status(),'Trusted');
 assert.match(await page.locator('#waterSale').textContent(),/₦5$/);
 if(phone)await page.locator('#waterSale').tap();else await page.keyboard.press('1');
 assert.equal(await page.evaluate(()=>window.wallet()),before-5);
 await page.evaluate(()=>window.visit(955,true));
 await page.reload();await startGame(page);
 await page.evaluate(()=>window.visit(955));
 assert.equal(await status(),'Wary');
 assert.equal(await page.locator('#waterSale').isVisible(),false);
 assert.match(await page.locator('#dialogue').textContent(),/driver/);
 await page.locator('#checkIn').click();
 assert.equal(await status(),'Met');
 assert.match(await page.locator('#waterSale').textContent(),/₦10$/);
 assert.deepEqual(errors,[]);
 console.log('Verified conversations, trust, discount, takeover memory and apology across reloads.');
}finally{await browser.close()}
