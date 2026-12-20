import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await seedJourney(page,0,true);
 const source=await readFile('public/game.js','utf8');
 await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
 window.measureStreet=()=>{
   const times=[],start=worldTime;
   for(let batch=0;batch<11;batch++){
     const t=performance.now();
     for(let i=0;i<240;i++)simulation(tick,i%4===3?4*tick:0);
     if(batch>1)times.push(performance.now()-t);
   }
   return {seconds:worldTime-start,medianMs:times.sort((a,b)=>a-b)[4],times,
     valid:traffic.every(r=>Number.isFinite(r.car.position.x+r.car.position.z))&&crowd.every(p=>Number.isFinite(p.avatar.position.x+p.avatar.position.z))};
 };`}));
 await page.goto('http://localhost:3000/');await startGame(page);
 for(const zone of ['quay','airport','broad']){
   if(zone!=='quay'){
     await page.tap('#mapButton');await page.tap(zone==='airport'?'#visitFlight':'#visitBroad');
     if(zone==='airport')await page.tap('[data-action="leaveVenue"]');
   }
   const result=await page.evaluate(()=>window.measureStreet());
   console.log(zone,result.medianMs,result.valid);
   assert.ok(result.valid&&Math.abs(result.seconds-22)<.001);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
