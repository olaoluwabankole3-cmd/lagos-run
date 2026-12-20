import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage(process.env.DESKTOP?{viewport:{width:1000,height:600}}:{viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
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
window.readSuite=()=>({home:life.district.suite,site:marketContact()?.id,cash:life.cash,p:player.position});
window.suiteTest=()=>{
 const choose=id=>get('islandContent').querySelector('[data-action='+id+']').click();
 const check=(ok,label)=>{if(!ok)throw Error(label+' '+JSON.stringify(window.readSuite()))};
 visitStop(true);save.minute=960;quay.update(0,worldTime,960,player.position,true);
 const X=stops.suite.x-centerX;
 get('islandButton').click();choose('suiteListing');choose('suitePin');
 check(district.guide()===stops.suite,'pin');
 const route=[];
 for(let n=0;n<12;n++){
   const next=cornerTo(stops.suite);
   route.push([next.x-centerX,next.z-shoreZ]);
   walkTo(...route.at(-1));if(next===stops.suite)break;
 }
 check(marketContact()?.id==='suite','entry');
 const cash=life.cash;
 talk();choose('suiteOffer');choose('suiteCancel');choose('tour');
 check(life.cash===cash,'cancel');
 const clear=()=>quay.stands(stops.suite.x-3.87,shoreZ+45.73,.3);
 check(clear(),'open floor');
 talk();choose('suiteOffer');choose('suiteBuy');choose('suiteWake');
 for(const id of ['bar','lounge','gallery'])choose(id);
 choose('suiteClose');
 check(!clear()&&life.cash===cash-1915,'upgrades');
 walkTo(X,45.6);walkTo(X+5.2,45.7);
 check(marketContact()?.id==='suiteBed','bedroom');
 life.activity(driverId(),'foot',6,11);talk();choose('suiteRest');
 check(save.minute===0&&life.profile(driverId()).energy===1,'rest');
 district.dialog.close();save.minute=990;persist();
 return {route,cash:life.cash};
};
window.captureRoom=()=>{
 const cx=stops.suite.x;
 quay.update(0,worldTime,990,player.position,true);
 camera.position.set(cx+.85,quayHeight+1.65,shoreZ+42);
 camera.lookAt(cx-4.6,quayHeight+1.27,shoreZ+48);
 camera.fov=62;camera.updateProjectionMatrix();
 lighting.update(990,player.position,camera,false,yaw,0,false);
 renderer.render(scene,camera);
 return renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1];
};
`}));
try{
 await seedJourney(page,0,true);
 await page.addInitScript(()=>{if(!localStorage.getItem('suite-seeded')){
   localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:2400}));
   localStorage.setItem('suite-seeded','1');
 }});
 await page.goto('http://localhost:3000/');await startGame(page);
 const result=await page.evaluate(()=>window.suiteTest());console.log(result);
 await page.reload();await startGame(page);
 const r=await page.evaluate(()=>window.readSuite());
 console.log(r);
 assert.ok(r.home.owned&&r.home.spawn&&r.home.fitted.length===3&&r.site==='suiteBed'&&r.cash===result.cash);
 if(process.env.CAPTURE)await writeFile(process.env.CAPTURE+'/lounge.jpg',Buffer.from(await page.evaluate(()=>window.captureRoom()),'base64'));
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
