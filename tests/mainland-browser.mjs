import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage(process.env.DESKTOP?{serviceWorkers:'block',viewport:{width:1000,height:600}}:{serviceWorkers:'block',viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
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
window.readML=()=>({cash:life.cash,...life.district.mainland,bag:life.district.bag});
window.callML=()=>{
 visitStop(true);player.position.set(-574,.55,543);
 link.update(player.position,true,false);talk();
 get('islandContent').querySelector('[data-action=railRide]').click();
 steps(7);
 if(!crossing?.rail||crossing.elapsed>=0||player.position.x!==-574)throw Error('Waiting platform');
 steps(15.5);hud();followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
 if(Math.abs(player.position.x+514)>1)throw Error('Return midpoint');
};
window.finishML=()=>{
 steps(9);
 if(crossing||marketContact()!==stopsML[0])throw Error('Return station');
};
window.testML=()=>{
 const p=player.position;
 const check=(ok,label)=>{if(!ok)throw Error(label+' '+JSON.stringify([p,travel,marketContact()?.id,accessHint,window.readML(),get('islandFeedback').textContent]))};
 const choose=id=>{const button=get('islandContent').querySelector('[data-action='+id+']');check(button,id);button.click()};
 check(mainlandDeck(p.x,p.z),'map');
 for(const z of [576,580,584])for(let x=-404;x<-368;x+=.25)check(carCanMove(player,'car',x,z,Math.PI/2,true),'junction '+x);
 const cash=life.cash;
 visitStop(true);p.set(-454,.55,565);link.update(p,true,false);
 for(const {x,i} of stopsML){
   if(i)walkTo(x,565);
   walkTo(x+11,565);walkTo(x+11,561);
   check(marketContact()===markets[i],'vendor');talk();
   if(i)choose('marketSell');
   choose('marketBuy');choose('leaveVenue');
   walkTo(x+11,565);walkTo(x,565);walkTo(x,543);
   check(marketContact()===stopsML[i],'platform');talk();choose('railRide');
   steps(7.5);hud();check(crossing?.rail&&Math.abs(p.x+514)<1,'midpoint');
   steps(8);check(!crossing&&marketContact()===stopsML[1-i],'arrival');
 }
 walkTo(-454,565);walkTo(-443,565);walkTo(-443,561);
 talk();choose('marketSell');choose('leaveVenue');
 check(life.cash===cash+185,'profit');
 for(const {x,i} of stopsML){
   p.set(x-11,.55,565);walkTo(x-11,561);talk();choose('marketFood');choose('leaveVenue');
   p.set(x,.55,594);walkTo(x,608);check(marketContact()===flats[i],'flat');
   talk();choose('flatOffer');choose('flatCancel');choose('flatOffer');choose('flatConfirm');choose('flatRest');choose('leaveVenue');
   walkTo(x,594);
 }
 check(life.cash===cash+185-2700-42,'cash');
 const fleet=traffic.filter(r=>r.route?.mainland);
 check(fleet.length===4&&fleet.every(r=>r.travel>r.offset+60),'traffic '+fleet.map(r=>r.travel-r.offset));
 persist();return window.readML();
};
`}));
try{
 await seedJourney(page,0,true);
 await page.addInitScript(()=>{if(!localStorage.getItem('mlTest')){
   localStorage.setItem('mlTest','1');localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:3000}));
 }});
 await page.goto('http://localhost:3000/');await startGame(page);
 const press=selector=>process.env.DESKTOP?page.click(selector):page.tap(selector);
 await press('#mapButton');await press('#visitMainland');
 if(process.env.CAPTURE){await page.waitForTimeout(1500);await page.screenshot({path:process.env.CAPTURE})}
 const r=await page.evaluate(()=>window.testML());console.log(r);
 await page.reload();await startGame(page);
 assert.deepEqual(await page.evaluate(()=>window.readML()),r);
 await page.evaluate(()=>window.callML());
 if(process.env.RAIL)await page.screenshot({path:process.env.RAIL});
 await page.evaluate(()=>window.finishML());
 await press('#islandButton');await press('[data-action=mainland]');await press('[data-action=route-rail0]');
 assert.deepEqual(errors,[]);
}finally{console.log(errors);await browser.close()}
