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
  x+=linkX;
  const p=player.position;
  yaw=Math.atan2(p.x-x,p.z-z);lookYaw=0;
  keys.add('KeyW');
  let i=0;
  while(Math.hypot(p.x-x,p.z-z)>.32&&i++<48/fixedStep)simulation(fixedStep);
  keys.clear();steps(.45);
  if(Math.hypot(p.x-x,p.z-z)>.86)throw Error(JSON.stringify({p,x,z,near:crowd.filter(a=>a.avatar.position.distanceTo(p)<2).map(a=>a.name)}));
}
window.lekkiRead=()=>({cash:life.cash,estate:life.district.lekki,bag:life.district.bag,outfit:life.profile(0).outfit});
window.secondRoute=()=>{
 visitStop(true);player.position.set(linkX+23,.55,605);link.update(player.position,true,false);
 const choose=id=>get('islandContent').querySelector('[data-action='+id+']').click();
 const check=(ok,label)=>{if(!ok)throw Error(label+' '+JSON.stringify(window.lekkiRead()))};
 const before=life.cash;
 talk();choose('pack');check(district.lekkiGuide().id==='palm','second order');
 walkTo(0,605);walkTo(0,575);walkTo(57,575);walkTo(57,572);
 check(blocked(linkX+57,570,.34),'locked gate');
 talk();choose('handover');check(life.cash===before+130,'payout');
 talk();choose('visit');steps(1.6);walkTo(57,546);
 check(marketContact()?.id==='palmHome','palm villa');
 walkTo(57,575);walkTo(0,575);walkTo(-57,575);steps(1.6);
 check(blocked(linkX+57,570,.34),'tour expired');
 check(!blocked(linkX-57,570,.34),'owner access after reload');
 walkTo(-60,575);for(const model of ['car','bus'])for(let z=575;z>=557;z-=.25)check(carCanMove(player,model,linkX-57,z,0,true),'driveway '+model+' '+z);
 hud();return window.lekkiRead();
};
window.lekkiTest=()=>{
 const choose=id=>{const a=get('islandContent').querySelector('[data-action='+id+']');if(!a)throw Error(id+' '+get('islandContent').innerText);a.click()};
 const check=(ok,label)=>{if(!ok)throw Error(label+' '+JSON.stringify([player.position,marketContact()?.id,window.lekkiRead()]))};
 visitStop(true);player.position.set(linkX,.55,605);link.update(player.position,true,false);
 const cash=life.cash;
 get('islandButton').click();choose('lekki');choose('route-market');
 check(district.lekkiGuide()?.id==='market','directions');
 walkTo(-23,605);check(marketContact()?.id==='market','pantry');
 talk();choose('pantry-bread');choose('leaveVenue');
 walkTo(-15.5,605);walkTo(-15.5,619);walkTo(-23,619);
 talk();choose('printBuy');choose('leaveVenue');
 check(life.cash===cash-140,'mall');
 walkTo(-15.5,619);walkTo(-15.5,605);walkTo(23,605);
 check(marketContact()?.id==='grill','grill');
 life.activity(driverId(),'foot',6,10);talk();choose('grillMeal');
 check(life.profile(driverId()).energy===1,'suya');
 choose('pack');
 check(district.lekkiGuide()?.id==='coral','delivery');
 walkTo(0,605);walkTo(0,575);walkTo(-57,575);walkTo(-57,572);
 check(blocked(linkX-57,570,.34),'closed');
 talk();choose('handover');check(life.cash===cash-25,'fee');
 talk();choose('visit');steps(1.45);
 check(!blocked(linkX-57,570,.34),'open');
 walkTo(-57,546);
 check(marketContact()?.id==='coralHome','villa');
 talk();choose('offerVilla');choose('cancelVilla');check(life.cash===cash-25,'cancel');
 choose('offerVilla');choose('deed');choose('sleepVilla');choose('leaveVenue');
 check(life.cash===cash-1825,'purchase');
 followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);persist();return window.lekkiRead();
};
`}));
try{
 await seedJourney(page,0,true);
 await page.addInitScript(()=>{if(!localStorage.getItem('lekkiTest')){
   localStorage.setItem('lekkiTest','1');localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:2200}));
 }});
 await page.goto('http://localhost:3000/');await startGame(page);
 const r=await page.evaluate(()=>window.lekkiTest());console.log(r);
 if(process.env.CAPTURE){await page.waitForTimeout(1600);await page.screenshot({path:process.env.CAPTURE+'/villa.jpg'})}
 await page.reload();await startGame(page);
 assert.deepEqual(await page.evaluate(()=>window.lekkiRead()),r);
 console.log(await page.evaluate(()=>window.secondRoute()));
 const press=selector=>process.env.DESKTOP?page.click(selector):page.tap(selector);
 await press('#islandButton');await press('[data-action=lekki]');await press('[data-action=route-grill]');
 assert.deepEqual(errors,[]);
}finally{console.log(errors);await browser.close()}
