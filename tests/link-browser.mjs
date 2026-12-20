import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage(process.env.DESKTOP?{viewport:{width:1100,height:650}}:{viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.stack)});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.linkState=()=>({cash:life.cash,paid:life.linkPaid,z:player.position.z,stage:linkStage,travel,wear:crashes.state(carModel)?.damage});
window.runLink=returning=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify(window.linkState()))};
 const step=()=>simulation(fixedStep);
 const wait=()=>{for(let i=0;i<3/fixedStep;i++)step()};
 const p=player.position;
 if(returning){
   exchangeVehicle();wait();check(travel==='foot','exit');exchangeVehicle();wait();check(travel==='car','enter');
   yaw=0;settleCar();
 }else{
   check(Math.abs(p.z-228)<1,'map');
   for(const spec of garage.filter(Boolean)){
     for(let z=198;z<640;z+=.5)for(const dx of [-3,3]){
       check(carCanMove(player,spec.style,linkX+dx,z,Math.PI,true),'lane '+[spec.style,dx,z]);
     }
   }
   check(!carCanMove(player,'car',linkX+8,350,0,true),'rail');
   check(!footSpaceIsFree(linkX+25,551,.55),'shop');
   check(!hullCanMove(vessels[0],linkX,400,0),'water');
 }
 const target=returning?211:604;
 for(let i=0;i<50/fixedStep;i++){
   const distance=(target-p.z)*(returning?-1:1);
   keys.clear();
   if(distance<1&&v.length()<.4)break;
   const desired=Math.min(24,Math.sqrt(Math.max(0,distance-.6)*13));
   if(v.length()<desired)keys.add('KeyW');else if(v.length()>desired+.2)keys.add('KeyS');
   step();
 }
 keys.clear();wait();hud();
 check(Math.abs(p.z-target)<4&&!crashes.state(carModel),'crossing');
 check(life.linkPaid,'payment');
 return window.linkState();
};
`}));
try{
 await seedJourney(page,0,true);
 await page.goto('http://localhost:3000');await startGame(page);
 const press=selector=>process.env.DESKTOP?page.click(selector):page.tap(selector);
 await press('#mapButton');await press('#visitLink');
 if(process.env.CAPTURE){await page.waitForTimeout(1500);await page.screenshot({path:process.env.CAPTURE+'/bridge.jpg'})}
 const before=await page.evaluate(()=>window.linkState());
 const after=await page.evaluate(()=>window.runLink(false));console.log(after);
 assert.equal(after.cash,before.cash+300);
 if(process.env.CAPTURE){await page.waitForTimeout(1800);await page.screenshot({path:process.env.CAPTURE+'/city.jpg'})}
 const back=await page.evaluate(()=>window.runLink(true));console.log(back);
 assert.equal(back.cash,after.cash);
 await page.reload();await startGame(page);
 const saved=await page.evaluate(()=>window.linkState());
 assert.ok(saved.paid&&saved.cash===after.cash);
 assert.deepEqual(errors,[]);
}finally{console.log(errors);await browser.close()}
