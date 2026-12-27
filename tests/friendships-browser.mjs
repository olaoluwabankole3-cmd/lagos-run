import {chromium} from 'playwright-core';
import {readFile} from 'node:fs/promises';
import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const page=await browser.newPage({serviceWorkers:'block',viewport:{width:960,height:560}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await seedJourney(page);
 await page.addInitScript(()=>localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:100})));
 const source=await readFile('public/game.js','utf8');
 await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
 window.jettyChat=(wait)=>{
   reset();parkCurrentVehicle();save.minute=970;
   const [a,b]=market.group;
   player.position.set(a.x+2,0,a.z+4);
   const lines=new Set();
   for(let i=0;wait&&i<25/fixedStep&&!social.canHelp(a);i++){
     simulation(fixedStep);
     for(const p of market.group)if(p.mind.line)lines.add(p.name);
   }
   player.position.copy(a.avatar.position);player.position.z+=.59;
   speech.hidden=true;talk();
   return {lines:[...lines],score:social.relation(a,b),name:get('speaker').textContent,
     text:get('dialogue').textContent,action:checkIn.textContent};
 };
 `}));
 await page.goto(process.env.LAGOS_TEST_URL??'http://localhost:3000/');await startGame(page);
 const first=await page.evaluate(()=>window.jettyChat(true));console.log(first);
 assert.equal(first.lines.length,3);assert.equal(first.score,-1);
 assert.equal(first.name,'Kemi');assert.match(first.action,/Talk it out/);
 await page.locator('#checkIn').click();
 assert.match(await page.locator('#dialogue').textContent(),/talk to him/);
 await page.reload();await startGame(page);
 const next=await page.evaluate(()=>window.jettyChat(false));console.log(next);
 assert.equal(next.score,1);assert.match(next.text,/listening/);
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
