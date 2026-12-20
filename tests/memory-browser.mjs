import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:760,height:360},isMobile:true,hasTouch:true});
 const cdp=await page.context().newCDPSession(page);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,250))});
 await seedJourney(page,0,true);
 const source=await readFile('public/game.js','utf8');
 await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
 const seenCars=new WeakSet();
 let built=0;
 window.swapCar=async index=>{
   await loadFleet(garage[index].style);
   setCar(index);
   if(!seenCars.has(homeCar)){seenCars.add(homeCar);built++}
   if(homeCar.parent!==player||crashes.state(homeCar))throw Error('Car failed to reset');
   await new Promise(requestAnimationFrame);
 };
 window.smash=()=>{
   const box=carAt(player,currentSpec().style);
   const hit={x:box.x-box.s*box.l,z:box.z-box.c*box.l,nx:box.s,nz:box.c,kind:'concrete'};
   crashes.react(homeCar,box,hit,{energy:100,absorbed:55,damageKJ:45},0,false);
   if(!crashes.state(homeCar)||!resources().fragments)throw Error('No impact damage');
 };
 window.runTicks=()=>{
   for(let i=0;i<3600;i++)simulation(tick,i%4===3?4*tick:0);
   return worldTime;
 };
 window.resources=()=>({
   damaged:Boolean(crashes.state(homeCar)),
   built,...renderer.info.memory,programs:renderer.info.programs.length,
   tiles:{...blenderCity.stream},sections:{...link.streaming},
   fragments:scene.getObjectByName('Collision fragments and scars').children.filter(o=>o.name!=='Tyre marks').length,
   lost:renderer.getContext().isContextLost()
 });
 `}));
 await page.goto('http://localhost:3000/');await startGame(page);
 const visit=async id=>{await page.tap('#mapButton');await page.tap(id);};
 async function settle(home){
   await page.waitForFunction(home=>{
     const {tiles,sections}=resources();
     return tiles.pending===0&&sections.queued===0&&(home?tiles.resident>0:tiles.resident===0&&sections.resident>0);
   },home,{timeout:60000});
   await page.evaluate(async()=>{for(let i=0;i<4;i++)await new Promise(requestAnimationFrame)});
 }
 async function sample(name){
   await cdp.send('HeapProfiler.collectGarbage');
   const mem=await cdp.send('Runtime.getHeapUsage');
   const s=await page.evaluate(()=>resources());
   const mib=Math.round((mem.usedSize+mem.backingStorageSize)/1048576);
   console.log(name,{built:s.built,geo:s.geometries,tex:s.textures,programs:s.programs,mib,tiles:s.tiles.resident,sections:s.sections.resident});
   assert.ok(!s.lost&&!s.tiles.failed);
   return {...s,mib};
 }
 await visit('#visitBroad');await settle(true);
 const garage=[];
 for(let i=0;i<5;i++){
   for(const id of [1,3,4,5,6,0])await page.evaluate(id=>swapCar(id),id);
   garage.push(await sample('garage '+i));
 }
 assert.equal(garage.at(-1).built,6);
 assert.ok(garage.at(-1).geometries<=garage[0].geometries+12);
 assert.ok(garage.at(-1).mib<=garage[0].mib+8);
 const trips=[];
 for(let i=0;i<Number(process.env.TRIPS||5);i++){
   await page.evaluate(()=>smash());
   await page.evaluate(()=>new Promise(requestAnimationFrame));
   await visit('#visitIkeja');await settle(false);
   const away=await sample('Ikeja '+i);
   assert.equal(away.fragments,0);
   assert.ok(away.damaged);
   await visit('#visitBroad');await settle(true);
   const home=await sample('Broad '+i);
   assert.equal(home.tiles.resident,garage.at(-1).tiles.resident);
   assert.equal(home.fragments,0);
   trips.push(home);
 }
 const first=trips[0],last=trips.at(-1);
 assert.ok(last.mib<=first.mib+12&&last.textures<=first.textures+8&&last.geometries<=first.geometries+30);
 let start;
 for(let i=1;i<=20;i++){
   const t=await page.evaluate(()=>runTicks());
   if(i===1)start=t;
   if(i%5===0){
     await page.evaluate(()=>new Promise(requestAnimationFrame));
     const s=await sample('simulation '+i*30+'s');
     assert.ok(t-start>=(i-1)*30-.01);
     assert.ok(s.mib<=last.mib+16&&s.textures<=last.textures+15);
   }
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
