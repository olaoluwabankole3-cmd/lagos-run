import {chromium} from 'playwright-core';
import {readFile} from 'node:fs/promises';
import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:812,height:375},isMobile:true,hasTouch:true}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await seedJourney(page);
 await page.addInitScript(()=>localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:100})));
 const source=await readFile('public/game.js','utf8');
 await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
 window.shower=(stage)=>{
   const vendor=market.vendor;
   if(stage==='rain'){
     reset();parkCurrentVehicle();
     player.position.set(vendor.x+2.8,0,vendor.z-2);save.minute=1120;
     Object.assign(weather,{mode:'rain',rain:0,wetness:0});
   }
   if(stage==='dry')weather.mode='dry';
   if(stage==='crash')witness(crowd,vendor.avatar.position,worldTime,'crash');
   const seconds=stage==='rain'?5:stage==='dry'?8:.31;
   for(let i=0;i<seconds/fixedStep;i++)simulation(fixedStep);
   const near=[vendor,...market.people,...market.group];
   return {rain:weather.rain,wet:weather.wetness,water:near.map(p=>p.avatar.userData.damp?.value),
     gear:near.filter(p=>p.avatar.getObjectByName('daily-umbrella')?.visible).map(p=>p.name),
     lamps:coast.lamps.value.map(p=>p.w)};
 };
 `}));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
 await page.goto(process.env.LAGOS_TEST_URL??'http://localhost:3000/');
 await startGame(page);
 const wet=await page.evaluate(()=>window.shower('rain'));
 console.log(wet);
 assert.ok(wet.gear.length&&wet.rain>.98);
 assert.ok(wet.water.every(Number.isFinite));
 assert.ok(Math.max(...wet.water)-Math.min(...wet.water)>.1);
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
 const incident=await page.evaluate(()=>window.shower('crash'));
 assert.equal(incident.gear.length,0);assert.ok(incident.lamps.some(v=>v>.25));
 const dry=await page.evaluate(()=>window.shower('dry'));
 assert.ok(!dry.gear.length&&!dry.rain&&dry.wet>0&&dry.water.some(w=>w>.1));
 assert.deepEqual(errors,[]);
 console.log('Rain, gear, lamp pools, interruptions and residual moisture verified.');
}finally{await browser.close()}
