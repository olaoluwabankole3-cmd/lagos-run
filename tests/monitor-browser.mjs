import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage(process.env.DESKTOP?{viewport:{width:1000,height:600}}:{viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const desktop=!!process.env.DESKTOP;
const press=sel=>desktop?page.click(sel):page.tap(sel);
async function settings(){
 if(desktop){await press('#clockButton');await press('#worldDisplay');}
 else {await press('#touchPause');await press('[data-open="openDisplay"]');}
}
async function resume(){
 await press('#saveDisplay');
 if(await page.locator('#clockDialog').isVisible())await page.keyboard.press('Escape');
}
async function capture(name){
 await page.waitForFunction(()=>document.querySelector('#perfRate').textContent.includes('FPS'));
 await page.evaluate(async()=>{for(let i=0;i<20;i++)await new Promise(requestAnimationFrame);});
 if(process.env.SHOTS)await page.screenshot({path:'../monitor/'+name+'.jpg'});
 await settings();
 const download=page.waitForEvent('download');
 await press('#perfSave');
 const data=JSON.parse(await readFile(await (await download).path(),'utf8'));
 console.log(name,data.device,data.summary);
 assert.ok(data.device.npcs>0);assert.ok(data.summary.calls>0&&data.summary.triangles>0&&data.summary.samples>=15&&data.summary.steps>0&&data.summary.npcUpdates>0);
 assert.ok(data.summary.cpu.physics>0&&data.summary.cpu.render>0);
 await press('#perfClear');assert.ok(await page.isDisabled('#perfSave'));
 await resume();
}
try{
 await seedJourney(page,0,true);
 await page.goto('http://localhost:3000/');await startGame(page);
 assert.ok(await page.isHidden('#perfPanel'));
 if(desktop)await page.keyboard.press('F3');
 else {await settings();await press('#perfToggle');await resume();}
 await capture('quay');
 await press('#mapButton');await press('#visitFlight');await press('[data-action="leaveVenue"]');
 await settings();await press('#perfClear');await resume();
 await capture('airport');
 if(process.env.DRIVE){
   await press('#mapButton');await press('#visitBroad');
   await settings();await press('#perfClear');await resume();
   await page.keyboard.down('w');
   await capture('drive');
   await page.keyboard.up('w');
 }
 await page.keyboard.press('F3');assert.ok(await page.isHidden('#perfPanel'));
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
