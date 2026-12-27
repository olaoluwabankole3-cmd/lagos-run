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
  x+=centerX;z+=shoreZ;
  const p=player.position;
  yaw=Math.atan2(p.x-x,p.z-z);lookYaw=0;
  keys.add('KeyW');
  let i=0;
  while(Math.hypot(p.x-x,p.z-z)>.32&&i++<18/fixedStep)simulation(fixedStep);
  keys.clear();steps(.45);
  if(Math.hypot(p.x-x,p.z-z)>.86)throw Error(JSON.stringify({p,x,z}));
}
window.readFood=()=>({cash:life.cash,bag:life.district.bag});
window.foodTest=()=>{
 const choose=id=>{const el=get('islandContent').querySelector('[data-action='+id+']');if(!el)throw Error(id+' '+get('islandContent').innerText+' '+marketContact()?.id);el.click()};
 const check=(ok,msg)=>{if(!ok)throw Error(msg+JSON.stringify(window.readFood()))};
 visitStop(true);save.minute=960;quay.update(0,worldTime,960,player.position,true);
 const start=life.cash;
 const customers=()=>{for(let i=0;i<320;i++)quay.update(.05,worldTime+i*.05,save.minute,player.position,true)};customers();
 walkTo(0,25);talk();choose('moi');choose('meal');district.dialog.close();
 check(life.cash===start-62,'lunch');
 walkTo(0,13.6);walkTo(0,9);
 get('islandButton').click();choose('bag');choose('martPin');
 check(district.guide()===stops.mart,'pin');
 const route=[];
 for(let n=0;n<14;n++){
   const next=cornerTo(stops.mart);
   route.push([next.x-centerX,next.z-shoreZ]);
   walkTo(...route.at(-1));if(next===stops.mart)break;
 }
 check(marketContact()?.id==='mart','counter');
 walkTo(25.2,43);talk();choose('water');choose('zobo');choose('undo');choose('browse');
 walkTo(29.3,44.9);talk();choose('bread');choose('browse');
 check(life.cash===start-62,'unpaid');
 walkTo(27.3,47);talk();choose('checkout');choose('browse');
 check(life.cash===start-90&&life.district.bag.length===3,'sale');
 life.activity(driverId(),'foot',6,11);
 const before=life.profile(driverId()).energy;
 get('islandButton').click();choose('bag');choose('use-water');district.dialog.close();
 check(life.profile(driverId()).energy>before,'drink');
 walkTo(27.3,38);customers();save.minute=1350;quay.update(0,worldTime,1350,player.position,true);
 check(quay.blocked(stops.mart.x,shoreZ+40,.34),'closed');talk();choose('wait');
 check(!quay.blocked(stops.mart.x,shoreZ+40,.34),'open');
 const sales=quay.locals.filter(p=>p.stages).map(p=>[p.name,p.purchases,p.state,p.avatar.position]);
 check(sales.length===6&&sales.every(a=>a[1]>0),'customers '+JSON.stringify(sales));
 persist();return {route,sales,...window.readFood()};
};
`}));
try{
 await seedJourney(page,0,true);
 await page.addInitScript(()=>{if(!localStorage.getItem('foodSetup')){localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:500}));localStorage.setItem('foodSetup','1')}});
 await page.goto('http://localhost:3000/');await startGame(page);
 const result=await page.evaluate(()=>window.foodTest());console.log(result);
 await page.reload();await startGame(page);
 assert.deepEqual(await page.evaluate(()=>window.readFood()),{bag:['moi','bread'],cash:result.cash});
 const press=selector=>process.env.DESKTOP?page.click(selector):page.tap(selector);
 await press('#islandButton');await press('[data-action=bag]');
 await page.waitForSelector('[data-action=use-bread]');
 await press('[data-action=martPin]');
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
