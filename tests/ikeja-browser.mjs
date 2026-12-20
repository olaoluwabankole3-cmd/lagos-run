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
window.airRead=()=>({cash:life.cash,...life.district.ikeja,bag:life.district.bag});
window.approachAirport=()=>{
 for(let i=0;i<10/fixedStep;i++){
   const distance=player.position.z-530;
   keys.clear();
   if(distance<1&&v.length()<.4)break;
   const desired=Math.min(9,Math.sqrt(Math.max(0,distance-.6)*13));
   if(v.length()<desired)keys.add('KeyW');else if(v.length()>desired+.2)keys.add('KeyS');
   simulation(fixedStep);
 }
 keys.clear();steps(1);hud();return nearestFare()?.id;
};
window.cancelAirport=()=>{
 steps(4.8);
 if(fare?.phase!=='drive')throw Error('Pickup control failed');
 reset();
 if(fare||life.district.ikeja.fares)throw Error('Cancel fare');
};
window.airTest=()=>{
 const p=player.position;
 const check=(ok,label)=>{if(!ok)throw Error(label+' '+JSON.stringify([p,travel,mode,marketContact()?.id,accessHint,fare?.phase,yaw,window.airRead()]))};
 const choose=id=>{const b=get('islandContent').querySelector('[data-action='+id+']');check(b,id);b.click()};
 check(inIkeja(p.x,p.z),'map');
 for(const z of [576,580,584])for(let x=-674;x<-614;x+=.5)check(carCanMove(player,'car',x,z,Math.PI/2,true),'junction '+x);
 const cash=life.cash;check(Math.abs(p.x+690)<1&&Math.abs(p.z-557)<1,'arrival view');
 visitStop(true);
 for(const s of addresses){
   const start=s.x>-700?-684:-716;
   p.set(start,.55,s.z);link.update(p,true,false);
   walkTo(s.x,s.z);
   check(marketContact()===s,s.id);
   talk();
   if(s.kind==='hotel')choose('airportRest');
   if(s.kind==='store')choose('airportPass');
   if(s.kind==='food')choose('airportFood');
   choose('leaveVenue');
   walkTo(start,s.z);
 }
 check(life.cash===cash-596,'shops');
 reset();
 for(const job of runs){
   p.set(job.x,.55,job.from.z);yaw=job.dir<0?0:Math.PI;settleCar();
   steps(.25);hud();check(nearestFare()===job,'pickup');
   talk();check(fare?.phase==='approach','boarding');steps(4.5);
   check(fare?.phase==='drive'&&fare.actor.parent===player,'seated');
   exchangeVehicle();check(!boarding,'locked');
   for(let i=0;i<40/fixedStep;i++){
     const d=(job.to.z-p.z)*job.dir;
     keys.clear();
     if(d<1&&v.length()<.4||fare?.phase!=='drive')break;
     const desired=Math.min(18,Math.sqrt(Math.max(0,d-.6)*13));
     if(v.length()<desired)keys.add('KeyW');else if(v.length()>desired+.2)keys.add('KeyS');
     simulation(fixedStep);
   }
   keys.clear();steps(5);hud();
   check(!fare&&Math.abs(p.z-job.to.z)<3.5,'arrival');
 }
 check(life.cash===cash-596+650,'payout');
 check(traffic.filter(r=>r.route?.airport&&r.travel>r.offset+50).length===4,'traffic');
 persist();return window.airRead();
};
`}));
try{
 await seedJourney(page,0,true);
 await page.addInitScript(()=>{if(!localStorage.getItem('airTest')){
   localStorage.setItem('airTest','1');localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:1000}));
 }});
 await page.goto('http://localhost:3000/');await startGame(page);
 const press=selector=>process.env.DESKTOP?page.click(selector):page.tap(selector);
 await press('#mapButton');await press('#visitIkeja');
 if(process.env.CAPTURE){await page.waitForTimeout(1400);await page.screenshot({path:process.env.CAPTURE})}
 assert.equal(await page.evaluate(()=>window.approachAirport()),'depart');
 if(process.env.DESKTOP)await page.keyboard.press('e');else await press('#touchTalk');
 await page.evaluate(()=>window.cancelAirport());
 await press('#mapButton');await press('#visitIkeja');
 const r=await page.evaluate(()=>window.airTest());console.log(r);
 await page.reload();await startGame(page);
 assert.deepEqual(await page.evaluate(()=>window.airRead()),r);
 await press('#islandButton');await press('[data-action=ikeja]');await press('[data-action=route-depart]');
 assert.deepEqual(errors,[]);
}finally{console.log(errors);await browser.close()}
