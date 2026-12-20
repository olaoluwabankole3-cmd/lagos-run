import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const desktop=!!process.env.DESKTOP;
 const page=await browser.newPage(desktop?{viewport:{width:1000,height:600}}:{viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))});
 const press=sel=>desktop?page.click(sel):page.tap(sel);
 const settings=async()=>{
   await press(desktop?'#clockButton':'#touchPause');
   await press(desktop?'#worldDisplay':'[data-open="openDisplay"]');
 };
 await seedJourney(page,0,true);
 const extended=!!process.env.EXTENDED;
 if(extended){
   const src=await readFile('public/game.js','utf8');
   await page.route('**/game.js',route=>route.fulfill({contentType:'text/javascript',body:src+`
     window.simulateSession=()=>{
       trialDevice.update(0,false);
       for(let t=0;t<=602100;t+=t<302000?20:50)trialDevice.update(t,true);
     };
   `}));
 }
 await page.goto('http://localhost:3000/');
 await startGame(page);
 await settings();
 assert.match(await page.textContent('#deviceProfile'),/Software rendering/);
 if(extended){
   await press('#deviceLong');
   await page.waitForFunction(()=>document.querySelector('#deviceStatus').textContent.includes('10:00'));
   await page.evaluate(()=>simulateSession());
 }else{
 await press('#deviceStart');
 await page.waitForFunction(()=>document.querySelector('#deviceStatus').textContent.includes('28 s'),null,{timeout:20000});
 await settings();
 assert.match(await page.textContent('#deviceStart'),/Cancel/);
 const paused=await page.textContent('#deviceStatus');
 await page.waitForTimeout(1300);
 assert.equal(await page.textContent('#deviceStatus'),paused);
 await press('#closeDisplay');
 if(desktop)await press('#closeClock');
 }
 await page.waitForFunction(()=>localStorage.getItem('lagos:device-test:1'),null,{timeout:65000});
 await settings();
 const download=page.waitForEvent('download');
 await press('#deviceSave');
 const result=JSON.parse(await readFile(await (await download).path(),'utf8'));
 console.log(result.summary,result.advice);
 assert.ok(result.end.readyMs>0);
 if(extended){
   assert.equal(result.minutes.length,10);
   assert.equal(result.changePct,-60);
   assert.equal(result.quality,'low');
   await press('#deviceApply');
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('lagos:display')).quality),'low');
 }
 assert.ok(result.summary.seconds>=30&&result.summary.frames>1&&result.summary.fps>0);
 assert.equal(result.end.mobile,!desktop);
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
