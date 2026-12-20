import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage(process.env.DESKTOP?{viewport:{width:1000,height:600}}:{viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const desktop=!!process.env.DESKTOP;
const urls=[];
page.on('request',req=>{if(req.url().includes('/models/'))urls.push(new URL(req.url()).pathname);});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.streamState=()=>{
 const signs=scene.getObjectByName('Ikeja • Airport Road');
 return {tiles:blenderCity.stream,sections:link.streaming,airport:signs.visible&&signs.children.length>0,
   textures:renderer.info.memory.textures,at:player.position.toArray()};
};
`}));
const state=()=>page.evaluate(()=>streamState());
const visit=async id=>{await page.click('#mapButton');await page.click(id);};
const wait=fn=>page.waitForFunction(fn,null,{timeout:60000});
try{
 await seedJourney(page,0,true);
 // Compare identical view distances even when the automatic controller would downshift mid-trip.
 if(desktop)await page.addInitScript(()=>localStorage.setItem('lagos:display',JSON.stringify({quality:'low'})));
 await page.goto('http://localhost:3000/');await startGame(page);
 await visit('#visitBroad');
 await wait(()=>streamState().tiles.resident>0&&streamState().tiles.pending===0);
 const home=await state();console.log('Broad',home);
 assert.ok(urls.includes(desktop?'/models/world/core.glb':'/models/performance/mobile-core.glb')&&!urls.includes('/models/lagos-island.glb'));
 assert.ok(home.tiles.resident<24&&!home.airport);
 for(let i=0;i<2;i++){
   await visit('#visitIkeja');
   await wait(()=>streamState().airport&&streamState().tiles.resident===0&&streamState().sections.queued===0);
   const away=await state();console.log('Ikeja',away);
   assert.ok(away.sections.resident>0&&away.tiles.released>0);
   await visit('#visitBroad');
   await wait(()=>!streamState().airport&&streamState().tiles.resident>0&&streamState().tiles.pending===0);
   const back=await state();console.log('Returned',back);
   assert.ok(back.sections.released>0&&back.tiles.loaded>away.tiles.loaded);
   assert.equal(back.tiles.failed,0);
   assert.equal(back.tiles.resident,home.tiles.resident);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
