import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const portrait={width:390,height:844},landscape={width:844,height:390};
const page=await browser.newPage({viewport:portrait,isMobile:true,hasTouch:true});
const errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.readPlay=()=>({time:worldTime,speed:v.length(),steer,yaw,lookYaw,amount:stick.amount,
  step:marinaJob.step,travel,gas:heldKey('KeyW'),boarding:!!boarding,view:yaw+lookYaw,
  fromDoor:player.position.distanceTo(trial.start),x:player.position.x,z:player.position.z,lift,crouching,prone});
`}));
const cdp=await page.context().newCDPSession(page);
const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
const read=()=>page.evaluate(()=>window.readPlay());
async function centre(id,selector){
  const {x,y,width,height}=await page.locator(selector).boundingBox();
  return {id,x:x+width/2,y:y+height/2};
}
async function frozen(){
  const before=await read();
  assert.equal(before.amount,0);
  assert.ok(!before.gas);
  await page.waitForTimeout(450);
  assert.equal((await read()).time,before.time);
}
try{
  await page.addInitScript(()=>localStorage.setItem('lagos:display',JSON.stringify({quality:'low'})));
  await page.goto(process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000/');
  await page.waitForSelector('#turnPhone[open]');
  assert.ok(await page.evaluate(()=>document.elementFromPoint(190,400).closest('#turnPhone')!==null));
  await page.setViewportSize(landscape);
  await page.waitForSelector('#start:enabled',{timeout:60000});
  await page.fill('#playerName','Chidi');await page.tap('#start');
  await page.waitForSelector('#touchJump:visible');
  const thumb=await centre(1,'#moveStick');
  const radius=(await page.locator('#moveStick').boundingBox()).width/2;
  const up={...thumb,y:thumb.y-.8*radius};
  await page.tap('#touchLow');
  assert.ok((await read()).crouching);
  await page.tap('#touchLow');
  await touch('touchStart',thumb);
  await touch('touchMove',up);
  await page.waitForSelector('#touchTalk:visible');
  await touch('touchEnd');
  await page.tap('#touchTalk');
  await page.waitForFunction(()=>window.readPlay().step==='papers');
  const speech=await page.locator('#speech').boundingBox();
  const talk=await page.locator('#touchTalk').boundingBox();
  assert.ok(speech.x+speech.width<talk.x);
  await page.tap('#touchTalk');
  await page.waitForFunction(()=>window.readPlay().step==='car');
  console.log('Met Kemi and collected the papers by touch');
  await touch('touchStart',thumb);
  await touch('touchMove',{...thumb,y:thumb.y+radius*.8});
  await page.waitForFunction(()=>window.readPlay().fromDoor<1.1);
  await touch('touchMove',{...thumb,x:thumb.x+radius*.75});
  await page.waitForSelector('#touchUse:visible');
  await touch('touchEnd');
  console.log('Walked out through the office door and approached the car');
  await page.tap('#touchUse');
  await page.waitForSelector('#touchGas:visible');
  assert.equal((await read()).travel,'car');
  await page.tap('#touchUse');
  await page.waitForSelector('#touchJump:visible');
  await page.waitForFunction(()=>window.readPlay().travel==='foot'&&!window.readPlay().boarding);
  const view=(await read()).view;
  const look={x:420,y:165,id:2};
  await touch('touchStart',thumb,look);
  await touch('touchMove',up,{...look,x:470});
  await page.waitForFunction(view=>Math.abs(window.readPlay().view-view)>.2&&window.readPlay().amount>.4,view);
  await touch('touchEnd');
  console.log('Entered and exited the car, then moved while swiping the view');
  await page.tap('#touchPause');
  await frozen();
  await page.tap('[data-open="openDisplay"]');
  await frozen();
  await page.tap('#closeDisplay');
  await page.tap('#touchPause');
  await page.tap('[data-open="mapButton"]');await page.tap('#visitBroad');
  await page.waitForSelector('#touchGas:visible');
  const gas=await centre(2,'#touchGas');
  const heading=(await read()).yaw;
  await touch('touchStart',thumb,gas);
  await touch('touchMove',{...thumb,x:thumb.x+radius*.78},gas);
  await page.waitForFunction(yaw=>{
    const s=window.readPlay();
    return s.speed>1&&Math.abs(s.steer)>.1&&Math.abs(s.yaw-yaw)>.001;
  },heading);
  await page.setViewportSize(portrait);
  await page.waitForSelector('#turnPhone[open]');
  await frozen();
  await touch('touchCancel');
  await page.setViewportSize(landscape);
  const at=(await read()).time;
  await page.waitForFunction(t=>window.readPlay().time>t,at);
  assert.equal((await read()).gas,false);
  assert.equal((await read()).amount,0);
  console.log('Steered while accelerating, rotated, paused and resumed with neutral input');
  assert.deepEqual(errors,[]);
}catch(error){
  console.error(await read().catch(()=>null),errors);
  throw error;
}finally{await browser.close();}
