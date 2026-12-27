import {chromium} from 'playwright-core';
import {readFile} from 'node:fs/promises';
import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:960,height:560}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await seedJourney(page);
 await page.addInitScript(()=>localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:100})));
 const source=await readFile('public/game.js','utf8');
 await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
 window.findVendor=()=>{
   reset();parkCurrentVehicle();
   const {x,z}=crowd.find(p=>p.role==='vendor');
   player.position.set(x+1.55,0,z-.37);save.minute=970;
   yaw=Math.atan2(1.55,-.37);player.rotation.y=yaw;
   life.activity(driverId(),'foot',6,12);
   cameraPosition.copy(player.position).add(new T.Vector3(3,1.8,1.5));
 };
 window.streetCheck=()=>{
   reset();parkCurrentVehicle();
   const vendor=crowd.find(p=>p.role==='vendor'),driver=crowd.find(p=>p.role==='conductor');
   const {x,z}=vendor;
   player.position.set(x+1.55,0,z-.37);save.minute=970;
   const step=n=>{for(let i=0;i<n;i++)simulation(fixedStep)};
   step(30);
   life.activity(driverId(),'foot',6,11);const before=life.cash;
   talk();const speaker=get('speaker').textContent;
   waterSale.click();waterSale.click();
   const after=life.cash,energy=life.profile(driverId()).energy;
   step(Math.round(1.8/fixedStep));const sip=!!avatar.getObjectByName("daily-drink")?.visible;
   speech.hidden=true;
   let faced=false;const history=new Set();
   for(let i=0;i<36;i++){step(Math.round(.5/fixedStep));history.add(customer.mind.activity);
    if(customer.mind.activity==='shopping'){
     const toward=(a,b)=>{const p=a.avatar.position,q=b.avatar.position;return Math.cos(a.yaw-Math.atan2(p.x-q.x,p.z-q.z))>.96};
     if(toward(customer,vendor)&&toward(vendor,customer))faced=true;
    }
   }
   const states=[vendor.mind.activity,driver.mind.activity];
   const marketCheck={sales:market.sales,group:market.group.length,activity:market.people.map(p=>p.mind.activity)};
   witness(crowd,{x:x+1,y:0,z},worldTime,'crash',true);
   step(5);const panic=vendor.mind.activity;
   save.minute=1260;step(Math.round(5/fixedStep));
   return {marketCheck,sip,faced,speaker,before,after,energy,history:[...history],states,panic,closed:onDuty(vendor,save.minute),current:vendor.mind.activity};
 };
 `}));
 await page.goto(process.env.LAGOS_TEST_URL??'http://localhost:3000/');await startGame(page);
 await page.evaluate(()=>window.findVendor());
 await page.keyboard.press('e');
 await page.waitForSelector('#waterSale:visible',{timeout:5000});
 if(process.env.CAPTURE)await page.evaluate(()=>new Promise(resolve=>{let frames=16;function next(){if(--frames)requestAnimationFrame(next);else resolve()}next()}));
 if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/vendor.jpg'});
 await page.locator('#waterSale').click();
 assert.equal(await page.locator('#waterSale').isVisible(),false);
 const result=await page.evaluate(()=>window.streetCheck());
 console.log(result);assert.equal(result.marketCheck.group,3);assert.ok(result.marketCheck.sales>=1);assert.ok(result.sip);assert.ok(result.faced);assert.equal(result.speaker,'Iya Bola');assert.equal(result.after,result.before-10);assert.equal(result.energy,1);
 assert.deepEqual(result.states,['selling','calling']);assert.ok(result.history.includes('shopping'));
 assert.equal(result.panic,'flee');assert.equal(result.closed,false);assert.deepEqual(errors,[]);
}finally{await browser.close()}
