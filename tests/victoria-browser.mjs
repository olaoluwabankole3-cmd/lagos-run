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
window.readVI=()=>({cash:life.cash,...life.district.vi});
window.testVI=()=>{
 const p=player.position;
 const check=(ok,label)=>{if(!ok)throw Error(label+' '+JSON.stringify([p,travel,marketContact()?.id,accessHint,window.readVI(),get('islandFeedback').textContent]))};
 const choose=id=>{const button=get('islandContent').querySelector('[data-action='+id+']');check(button,id);button.click()};
 check(viDeck(p.x,p.z),'map');
 for(const z of [576,580,584])for(let x=-147;x<-107;x+=.25)check(carCanMove(player,'car',x,z,-Math.PI/2,true),'junction '+x);
 visitStop(true);
 const start=life.cash;
 for(const id of ['arc','crest','exchange','pepper','tide','pulse']){
   const s=viSites.find(a=>a.id===id),outside=s.z<580?569:591;
   p.set(s.x,.55,outside);link.update(p,true,false);
   walkTo(s.x,s.z);check(marketContact()===s,id);talk();
   if(s.car!=null){
     choose('offerVI');choose('cancelVI');choose('offerVI');choose('collectVI');
     check(carIndex===s.car&&parked.visible&&parked.position.x===s.x+10,'valet');
     choose('leaveVenue');walkTo(s.x,outside);walkTo(s.x+8,outside);
     exchangeVehicle();steps(4);check(travel==='car','enter '+id);
     exchangeVehicle();steps(4);check(travel==='foot','out '+id);
     continue;
   }
   if(id==='exchange')choose('acceptVI');
   if(s.gain){
     if(id==='pepper')choose('contractVI');
     life.profile(driverId()).energy=.1;choose('orderVI');check(life.profile(driverId()).energy>.5,'meal');
   }
   if(id==='pulse'){
     check(life.cash===start-670,'balance');
     const fleet=traffic.filter(r=>r.route?.vi);
     check(fleet.length===5&&fleet.every(r=>r.travel>r.offset+60),'traffic '+fleet.map(r=>r.travel-r.offset));
     if(get('islandContent').querySelector('[data-action=waitVI]'))choose('waitVI');
     choose('playVI');
     const pad=get('islandContent').querySelector('[data-action=beatPad]');
     for(let i=0;i<12;i++)setTimeout(()=>pad.click(),(i+3)*600);
     return;
   }
   choose('leaveVenue');walkTo(s.x,outside);
 }
};
`}));
try{
 await seedJourney(page,0,true);
 await page.addInitScript(()=>{if(!localStorage.getItem('viTest')){
   localStorage.setItem('viTest','1');localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:1500}));
 }});
 await page.goto('http://localhost:3000/');await startGame(page);
 const press=selector=>process.env.DESKTOP?page.click(selector):page.tap(selector);
 await press('#mapButton');await press('#visitVI');
 if(process.env.CAPTURE){await page.waitForTimeout(1500);await page.screenshot({path:process.env.CAPTURE})}
 await page.evaluate(()=>window.testVI());
 await page.waitForSelector('[data-action=playVI]');
 const r=await page.evaluate(()=>window.readVI());console.log(r);assert.ok(r.best>=9);
 await page.reload();await startGame(page);
 assert.deepEqual(await page.evaluate(()=>window.readVI()),r);
 await press('#islandButton');await press('[data-action=victoria]');await press('[data-action=route-arc]');
 assert.deepEqual(errors,[]);
}finally{console.log(errors);await browser.close()}
