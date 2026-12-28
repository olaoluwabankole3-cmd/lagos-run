import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const touch=!!process.env.TOUCH;
const page=await browser.newPage({hasTouch:touch,viewport:touch?{width:760,height:390}:{width:1080,height:605}});
const errors=[];
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.stack)});
page.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(0,350));errors.push(e.text().slice(0,350))}});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace('function frame(time){','function frame(time){if(window.manual)return;')+`
window.injure=()=>{
  window.manual=true;reset();
  const b=condition(avatar);strike(b,15,1,false);life.recover(driverId(),b,.01,0);
  window.stepWard=(n,x=0,z=0)=>{
    for(let j=0;j<n;j++)stationSet.frame(.05,x,z,false);
    stationFrame(.01);
    return [stationSet.zone(),get('stationLine').textContent,avatar.position.toArray(),life.cash,life.profile(driverId()).health];
  };
  window.shot=()=>{stationFrame(.016);return renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1]};
  window.checkExit=()=>[divisionView===null,avatar.parent===player];
};
`}));
try{
 await seedJourney(page,1,true);
 await page.addInitScript(()=>{localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:500,district:{orders:1}}))});
 await page.goto('http://localhost:3000/');await startGame(page);await page.evaluate(()=>window.injure());
 const step=async(...args)=>{const result=await page.evaluate(a=>window.stepWard(...a),args);console.log(...result);return result};
 async function shot(id){if(process.env.CAPTURE)await writeFile('../hospital-'+id+'.jpg',Buffer.from(await page.evaluate(()=>window.shot()),'base64'))}
 const click=id=>touch?page.locator('#'+id).tap({timeout:6000}):page.locator('#'+id).click({timeout:6000});
 await page.keyboard.press('m');await click('callEMS');
 assert.equal((await step(28))[0],'arrival');await shot('ambulance');
 await step(75);await shot('unload');await step(56);await shot('transfer');
 assert.equal((await step(120))[0],'care');await shot('care');
 const post=await step(128);assert.ok(post[4].treated&&post[4].transport===35);
 await step(56,0,1);await step(54,1,0);await shot('desk');
 await click('stationAction');
 const paid=await step(1);assert.equal(paid[3],post[3]-post[4].care-35);assert.equal(paid[4].care,0);
 await click('stationExit');assert.deepEqual(await page.evaluate(()=>window.checkExit()),[true,true]);
 await page.keyboard.press('m');await click('viCare');await step(12);await shot('entry');
 await step(14,0,-1);await step(21,1,0);await step(50,0,-1);
 const ward=await step(35,1,0);assert.equal(ward[0],'rest');
 await click('stationAction');await step(38);await shot('ward');
 const rested=await step(75);assert.ok(rested[4].injury<ward[4].injury);
 await click('stationExit');
 await page.evaluate(()=>window.injure());await page.keyboard.press('m');await click('islandCare');
 const walkIn=await step(98,0,-1);assert.equal(walkIn[0],'doctor');
 await click('stationAction');const followup=await step(170);
 assert.ok(followup[4].treated&&followup[4].care>0&&!followup[4].transport);
 await click('stationExit');assert.deepEqual(errors,[]);
}finally{await browser.close()}
