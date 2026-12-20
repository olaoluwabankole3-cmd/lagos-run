import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage(process.env.DESKTOP?{viewport:{width:1000,height:600}}:{viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
const steps=duration=>{for(let i=0;i<duration/fixedStep;i++)simulation(fixedStep);};
function walkTo(x,z){
  const p=player.position;
  yaw=Math.atan2(p.x-x,p.z-z);lookYaw=0;
  keys.add('KeyW');
  let i=0;
  while(Math.hypot(p.x-x,p.z-z)>.32&&i++<48/fixedStep)simulation(fixedStep);
  keys.clear();steps(.45);
  if(Math.hypot(p.x-x,p.z-z)>.86)throw Error(JSON.stringify({p,x,z,near:crowd.filter(a=>a.avatar.position.distanceTo(p)<2).map(a=>a.name)}));
}
window.walkDesk=z=>{walkTo(-670,z);return marketContact()?.id};
window.trip=seconds=>{steps(seconds);return {...life.passenger,h:player.position.y,on:!!crossing?.shuttle,phase:link.terminal.pose.phase};};
`}));
try{
 await seedJourney(page,0,true);
 await page.goto('http://localhost:3000/');await startGame(page);
 const press=selector=>process.env.DESKTOP?page.click(selector):page.tap(selector);
 const choose=id=>press('[data-action="'+id+'"]');
 const walk=async z=>{
   const id=await page.evaluate(z=>window.walkDesk(z),z);
   if(process.env.DESKTOP)await page.keyboard.press("e");else await press("#touchTalk");
   return id;
 };
 const trip=t=>page.evaluate(t=>window.trip(t),t);
 await press('#mapButton');await press('#visitFlight');
 await choose('checkIn');await choose('leaveVenue');
 assert.equal((await trip(0)).stage,"drop");
 await page.waitForFunction(()=>document.getElementById("objective").textContent==="Bag drop");
 if(process.env.SHOTS)await page.screenshot({path:"../terminal/hall.jpg"});
 assert.equal(await walk(381),'gate0');
 assert.equal(await page.locator('[data-action="scanPass"]').count(),0);
 await choose('leaveVenue');
 assert.equal(await walk(357),'drop0');
 await choose('tagBag');assert.equal((await trip(2.1)).stage,'gate');
 assert.equal(await walk(381),'gate0');await choose('scanPass');
 assert.ok((await trip(4)).on);
 if(process.env.SHOTS)await page.screenshot({path:'../terminal/boarding.jpg'});
 assert.ok((await trip(40)).h>70);
 console.log(await trip(72));
 assert.equal((await trip(0)).stage,'claim');
 assert.equal(await walk(423),'claim1');await choose('bag1');
 assert.equal((await trip(0)).stage,'claim');
 await page.reload();await startGame(page);
 await press('#mapButton');await press('#visitFlight');await choose('leaveVenue');
 assert.equal(await walk(423),'claim1');await choose('bag0');
 assert.equal((await trip(0)).total,1);
 assert.deepEqual(errors,[]);console.log('Passenger trip passed');
}finally{await browser.close();}
