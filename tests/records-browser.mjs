import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({serviceWorkers:'block',viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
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
window.storeTest=()=>{
 const choose=id=>get('islandContent').querySelector('[data-action='+id+']').click();
 const check=(x,msg)=>{if(!x)throw Error(msg+' '+JSON.stringify({pos:player.position,shop:life.district.records,cash:life.cash,pin:district.pin}))};
 const clock=t=>{save.minute=t;quay.update(0,worldTime,t,player.position,true)};
 visitStop(true);clock(960);
 get('islandButton').click();choose('records');choose('locate');
 check(district.guide()===stops.records,'tracking');
 const route=[];
 for(let n=0;n<12;n++){
   const next=cornerTo(stops.records);
   route.push([next.x-centerX,next.z-shoreZ]);
   walkTo(...route.at(-1));
   if(next===stops.records)break;
 }
 check(quay.inRecords(player.position.x,player.position.z)&&marketContact()?.id==='records','interior');
 walkTo(20.5,43.5);check(marketContact()?.id==='listen','shelf');
 talk();check(radio.name==='Lagoon Sessions'&&!life.district.records.vinyl,'preview');
 walkTo(18.2,46);
 const before=life.cash;
 talk();choose('vinyl');check(radio.name==='Lagoon Sessions','playback');
 choose('viewDeed');choose('cancelDeed');check(life.cash===before-60,'cancel');
 choose('viewDeed');choose('deed');
 check(life.district.records.owned&&life.cash===before-810,'purchase');
 district.dialog.close();life.tradeTime(save.minute,136);
 talk();choose('takings');choose('stock');district.dialog.close();
 check(life.cash===before-735&&life.district.records.stock===6,'till');
 clock(1350);walkTo(18.2,38.5);clock(1350);
 check(quay.blocked(stops.records.x,shoreZ+40,.34),'closed door');
 talk();choose('wait');
 check(!quay.blocked(stops.records.x,shoreZ+40,.34),'reopened');
 walkTo(18.2,42);hud();
 check(get('objective').textContent==='Lagoon Records','shop HUD');
 persist();
 return {route,cash:life.cash};
};
window.readShop=()=>life.district.records;
`}));
try{
 await seedJourney(page,0,true);
 await page.addInitScript(()=>{if(!localStorage.getItem('records-seeded')){
   localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:1000}));
   localStorage.setItem('records-seeded','1');
 }});
 await page.goto('http://localhost:3000/');await startGame(page);
 console.log(await page.evaluate(()=>window.storeTest()));
 if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/shop.jpg'});
 await page.reload();await startGame(page);
 const r=await page.evaluate(()=>window.readShop());
 assert.ok(r.owned&&r.vinyl&&r.sold===3&&r.till===0&&r.stock===6);
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
