import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const touch=!!process.env.TOUCH;
const page=await browser.newPage({hasTouch:touch,viewport:touch?{width:760,height:390}:{width:1056,height:594}});
const errors=[];
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.stack)});
page.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(0,250));errors.push(e.text())}});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace('function frame(time){','function frame(time){if(window.manual)return;')+`
window.approach=(id,flag)=>{
  window.manual=true;reset();
  const base=id?marina:spawn;
  yaw=base.yaw;player.rotation.y=yaw;
  player.position.copy(broadPoint(base,id?5:20,0));player.position.y=groundHeight(player.position.x,player.position.z);
  if(flag)checks.report(carModel.userData.registration,worldTime);
  for(let j=0;j<18;j++)scanRegistration(.02);
  hud();
  return [checks.current,canInspect(),get('actionHint').textContent,player.position.toArray(),readers[id].point.toArray(),get('touchTalk').hidden];
};
window.waitForPhase=(phase,extra=0)=>{
  for(let j=0;j<600&&stationSet.zone()!==phase;j++)stationSet.frame(.05,0,0,false);
  for(let j=0;j<extra;j++)stationSet.frame(.05,0,0,false);
  stationFrame(.04);return stationSet.zone();
};
window.runThrough=()=>{
  reset();yaw=spawn.yaw;
  for(let i=0;i<230&&mode==='free';i++){
    player.position.copy(broadPoint(spawn,i*.35,0));
    v.set(-21*Math.sin(yaw),0,-21*Math.cos(yaw));
    scanRegistration(1/60);
  }
  return window.outcome();
};
window.outcome=()=>[mode,travel,carModel.parent===player,police.filter(u=>u.car.visible).length,!!custodyView,!!divisionView];
window.shot=()=>{stationFrame(.001);return renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]};
`}));
try{
 await seedJourney(page,1,true);await page.goto(process.env.GAME_URL||'http://localhost:3000/');
 await startGame(page);
 async function shot(id){if(process.env.CAPTURE)await writeFile('../inspection-'+id+'.jpg',Buffer.from(await page.evaluate(()=>window.shot()),'base64'))}
 async function action(id='stationAction'){if(touch)await page.locator('#'+id).tap({timeout:4000});else await page.keyboard.press(id==='stationExit'?'Escape':'e')}
 async function phase(id,n=0){assert.equal(await page.evaluate(([p,n])=>window.waitForPhase(p,n),[id,n]),id)}
 await page.evaluate(()=>window.approach(0,false));
 const speeding=await page.evaluate(()=>window.runThrough());console.log('Drive through',speeding);
 assert.ok(speeding[0]==='chase'&&speeding[3]>0);
 for(const [id,flag] of [[0,false],[1,true],[0,true]]){
   const scan=await page.evaluate(([i,f])=>window.approach(i,f),[id,flag]);console.log(scan);assert.ok(scan[1]);
   await action('touchTalk');await phase('papers',10);
   if(!flag){
     await page.waitForLoadState('networkidle');
     await shot('papers');
   }
   await action();
   if(!flag){await phase('cleared');await action();assert.deepEqual((await page.evaluate(()=>window.outcome())).slice(0,3),['free','car',true]);continue}
   await phase('consent');await action();
   await phase('cabin',92);
   if(id)await shot('search');
   await phase('detained');await action(id?'stationExit':'stationAction');
   const end=await page.evaluate(()=>window.outcome());console.log(end);
   assert.ok(id?end[0]==='chase'&&end[3]>=1:end[4]);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
