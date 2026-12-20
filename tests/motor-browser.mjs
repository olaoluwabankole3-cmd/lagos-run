import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage(process.env.DESKTOP?{viewport:{width:1100,height:650}}:{viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.readFinish=()=>{
 const colors=new Set();carModel.traverse(o=>{if(o.material?.name==='Automotive paint')colors.add(o.material.color.getHexString())});
 return [life.car(carIndex).finish,...colors];
};
window.driveIn=()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify({p:player.position,cash:life.cash,hint:accessHint,wear:crashes.state(carModel)?.damage}))};
 reset();openStreetMap();get('visitMotor').click();
 check(player.position.distanceTo(broadPoint(spawn,2,-11.3))<.1,'map');
 const blocked=[];
 for(const spec of garage.filter(Boolean)){
   for(let t=2;t<37;t+=.25){
     const p=broadPoint(spawn,t,-11.3);
     if(!carCanMove(player,spec.style,p.x,p.z,spawn.yaw,true)){blocked.push([spec.style,t]);break;}
   }
 }
 check(!blocked.length,'route '+JSON.stringify(blocked));
 const rollTo=point=>{
   keys.add('KeyW');
   for(let i=0;i<8/fixedStep&&player.position.distanceTo(point)>2.15;i++)simulation(fixedStep);
   keys.clear();v.set(0,0,0);
 };
 const start=life.cash;
 life.consume(0,5000,1);rollTo(forecourt);
 check(atPumps(),'pump');
 openGarage();get('topup').click();get('closeGarage').click();
 check(life.cash===start-7&&life.car(0).fuel>74,'partial');
 talk();check(life.cash===start-32&&life.car(0).fuel===100,'tank');
 rollTo(works.origin);check(atBay(),'workshop');
 const box=carAt(player,currentSpec().style);
 crashes.damage(carModel,box,{x:box.x-2*box.s,z:box.z-2*box.c,nx:box.s,nz:box.c},87);
 const quote=repairQuote(crashes.state(carModel).damage);
 v.x=2;talk();check(!garageDialog.open,'moving');v.set(0,0,0);hud();
 return [start,quote];
};
window.invoice=()=>[life.cash,!!crashes.state(carModel),window.readFinish()];
`}));
try{
 await seedJourney(page,0,true);
 await page.addInitScript(()=>{if(!localStorage.getItem('motorSeed')){
   localStorage.setItem('motorSeed','1');localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:500}));
 }});
 await page.goto('http://localhost:3000');await startGame(page);
 const [cash,quote]=await page.evaluate(()=>window.driveIn());console.log({cash,quote});
 const press=selector=>process.env.DESKTOP?page.click(selector):page.tap(selector);
 if(process.env.CAPTURE){await page.waitForTimeout(1300);await page.screenshot({path:process.env.CAPTURE});}
 if(process.env.DESKTOP)await page.keyboard.press('e');else await press('#touchTalk');
 assert.ok(await page.isDisabled('[data-finish="1"]'));
 await press('#repair');await press('[data-finish="1"]');
 assert.deepEqual(await page.evaluate(()=>window.invoice()),[cash-32-quote-90,false,[1,'008e89']]);
 await page.reload();await startGame(page);
 assert.deepEqual(await page.evaluate(()=>window.readFinish()),[1,'008e89']);
 assert.deepEqual(errors,[]);
}finally{console.log(errors);await browser.close()}
