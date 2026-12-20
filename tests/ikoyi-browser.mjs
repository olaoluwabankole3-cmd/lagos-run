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
window.readIkoyi=()=>({cash:life.cash,...life.district.ikoyi});
window.testIkoyi=()=>{
 const choose=id=>get('islandContent').querySelector('[data-action='+id+']').click();
 const check=(ok,label)=>{if(!ok)throw Error(label+' '+JSON.stringify([player.position,travel,marketContact()?.id,accessHint,window.readIkoyi()]))};
 const p=player.position;
 check(ikoyiDeck(p.x,p.z),'map');
 for(const z of [430.6,434,437.4])for(let x=-252;x<-222;x+=.2)check(carCanMove(player,'car',x,z,-Math.PI/2,true),'road '+x);
 visitStop(true);p.set(-191,.55,481);link.update(p,true,false);
 exchangeVehicle();check(!boarding&&accessHint.includes('hotel'),'locked');
 const start=life.cash;
 for(const s of ikoyiSites){
   p.set(s.x,.55,s.hotel?423:444);walkTo(s.x,s.z);
   check(marketContact()===s,s.title);
   talk();
   if(s.hotel)choose('ikoyiRest');
   else {choose('ikoyiOffer');choose('ikoyiCancel');choose('ikoyiOffer');choose('ikoyiBuy');choose('ikoyiRest');}
   choose('leaveVenue');
   walkTo(s.x,s.hotel?423:444);
 }
 check(life.cash===start-5700,'cash');
 for(const [x,r] of [[-191,vessels[2]],[-110,vessels[3]]]){
   p.set(x,.55,470);walkTo(x,481);
   check(hullCanMove(r,r.x,r.z,r.yaw)&&!hullCanMove(r,x,481,r.yaw),'hull');
   exchangeVehicle();steps(3);check(travel===r.style,'enter');
   exchangeVehicle();steps(3);check(travel==='foot'&&ikoyiDeck(p.x,p.z),'return');
 }
 const cars=traffic.filter(r=>r.route?.ikoyi);
 check(cars.length===2&&cars.every(r=>r.travel>r.offset+125),'traffic '+cars.map(r=>r.travel));
 persist();return window.readIkoyi();
};
`}));
try{
 await seedJourney(page,0,true);
 await page.addInitScript(()=>{if(!localStorage.getItem('ikoyiTest')){
   localStorage.setItem('ikoyiTest','1');localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:6000}));
 }});
 await page.goto('http://localhost:3000/');await startGame(page);
 const press=selector=>process.env.DESKTOP?page.click(selector):page.tap(selector);
 await press('#mapButton');await press('#visitIkoyi');
 if(process.env.CAPTURE){await page.waitForTimeout(1500);await page.screenshot({path:process.env.CAPTURE})}
 const r=await page.evaluate(()=>window.testIkoyi());console.log(r);
 await page.reload();await startGame(page);
 assert.deepEqual(await page.evaluate(()=>window.readIkoyi()),r);
 await press('#islandButton');await press('[data-action=ikoyi]');await press('[data-action=route-oryx]');
 assert.deepEqual(errors,[]);
}finally{console.log(errors);await browser.close()}
