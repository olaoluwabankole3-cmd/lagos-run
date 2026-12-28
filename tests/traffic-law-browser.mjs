import {seedJourney,startGame} from './welcome.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const touch=!!process.env.TOUCH;
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({hasTouch:touch,viewport:touch?{width:760,height:390}:{width:1080,height:605}});
const errors=[];
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.stack)});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,250))});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace("accumulator+=travel===","accumulator+=window.manual?0:travel===")+`
window.testSignal=()=>{
 reset();window.manual=true;accumulator=0;
 const {junction:j,arm:a}=localRoute.lights[0];
 const place=(gap,phase,speed=0)=>{
   worldTime=56+phase-j.phase-a.axis*14;
   const d=a.line+carAt(player,currentSpec().style).l+gap;
   yaw=Math.atan2(a.dx,a.dz);player.rotation.y=yaw;
   player.position.set(j.x+a.dx*d+a.dz*1.45,0,j.z+a.dz*d-a.dx*1.45);
   v.set(-a.dx*speed,0,-a.dz*speed);
   changeLights(worldTime);roadRules(1/60,0);hud();
   followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
   return get('roadLaw').textContent;
 };
 window.place=place;
 window.tickets=()=>[life.cash,life.tickets.map(t=>t.kind)];
 window.parkTest=()=>{
   reset();const bay=busBays[0];player.position.set(bay.x,0,bay.z);
   yaw=bay.yaw;player.rotation.y=yaw;
   const plate=carModel.userData.registration;
   leaveCar();mountAvatarOnFoot();laws.park(parked.position,plate);parkingCar=parked;
   for(let i=0;i<1210;i++)roadRules(1/60,0);
   hud();return window.tickets();
 };
 return [a.name,place(8,16),player.position.toArray(),life.cash];
};
`}));
try{
 await seedJourney(page,0,true);
 await page.addInitScript(()=>localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:400,district:{orders:1}})));
 await page.goto('http://localhost:3000/');await startGame(page);
 const initial=await page.evaluate(()=>window.testSignal());console.log(initial);
 assert.match(initial[1],/RED/);
 async function capture(name){
   if(process.env.CAPTURE){
     await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
     await page.screenshot({path:'../traffic-'+name+'.jpg',quality:90});
   }
 }
 await capture('signal');
 const status=await page.evaluate(()=>{
   window.place(.07,16,10);window.place(-.09,16.017,10);
   return window.tickets();
 });
 assert.deepEqual(status[1],['red']);
 assert.deepEqual((await page.evaluate(()=>window.parkTest()))[1],['red','parking']);
 await page.keyboard.press('m');
 const click=async selector=>touch?page.locator(selector).first().tap():page.locator(selector).first().click();
 await click('#tickets summary');await capture('tickets');
 await click('#ticketRows button');
 assert.deepEqual(await page.evaluate(()=>window.tickets()),[initial[3]-50,['parking']]);
 assert.deepEqual(errors,[]);console.log('Traffic fines and wallet verified');
}finally{await browser.close()}
