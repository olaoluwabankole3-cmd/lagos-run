import {startGame} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const origin=process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000';
const source=await readFile(new URL('../public/game.js',import.meta.url),'utf8');
const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM??'/usr/bin/chromium',
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'],
});
const page=await browser.newPage({viewport:{width:1120,height:700}});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('console',message=>{if(message.type()==='error') errors.push(message.text());});
await page.route('**/game.js',route=>route.fulfill({contentType:'text/javascript',body:source+`
export function inspectFoundation() {
  return {
    y:player.position.y, yaw, lift, travel, camera:camera.position.toArray(),
    blocked:isCameraSolid(camera.position.x,camera.position.y,camera.position.z),
    minute:save.minute, sunlight:sun.intensity, lamp:scene.getObjectByName('Player vehicle headlight').visible, step:marinaJob.step, cash:marinaJob.cash,
    targetDistance:player.position.distanceTo(trial.finish), speed:v.length(),
    bay:trial.bay.visible, position:player.position.toArray(), weather:{...weather}, fog:scene.fog.density,
    indoors:office?.containsRoom(player.position.x,player.position.z)??false,
    cameraIndoors:office?.containsRoom(camera.position.x,camera.position.z)??false,
    papers:dispatchPapers?.visible,
    servicePath:[[23.76,-5.56],[23.75,-4.0],[23.75,-2.78]].map(args=>office?.point(...args)),
  };
}
export function measureServiceBrake() {
  const initialPosition=player.position.clone(),speed=v.clone(),rotation=player.rotation.clone(),oldSteer=steer;
  const forward=new T.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const open=point=>Array.from({length:81},(_,i)=>point.clone().addScaledVector(forward,i*.225))
    .every(({x,z})=>carCanMove(player,garage[carIndex].style,x,z,yaw));
  const start=[0,-3,-8,-13].flatMap(back=>[0,-1.25,1.25].map(side=>
    initialPosition.clone().addScaledVector(forward,back).addScaledVector(right,side))).find(open);
  if(!start) throw new Error('No clear 18-metre braking lane near the checkpoint');
  const actualWetness=weather.wetness;
  const stop=wetness=>{
    weather.wetness=wetness;
    player.position.copy(start);
    v.copy(forward).multiplyScalar(50/3.6);
    let ticks=0;
    while(v.length()>.55&&ticks<300) {
      drive(fixedStep,0,1,0,0);
      ticks++;
    }
    return {distance:player.position.distanceTo(start),ticks,wetness};
  };
  try {
    return {dry:stop(0),wet:stop(actualWetness)};
  } finally {
    weather.wetness=actualWetness;
    player.position.copy(initialPosition);
    v.copy(speed);
    player.rotation.copy(rotation);
    steer=oldSteer;
  }
}

`}));
async function setUp() {
  await page.evaluate(async()=>{window.inspectFoundation=(await import('/game.js')).inspectFoundation;});
}
const state=()=>page.evaluate(()=>window.inspectFoundation());
const wait=callback=>page.waitForFunction(callback,{},{timeout:45000});
async function walkTo(where,tolerance=.20) {
  await page.evaluate(async ({where,tolerance})=>{
    const active=new Set();
    const key=(code,down)=>{
      if(active.has(code)===down) return;
      if(down) active.add(code);
      else active.delete(code);
      window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
    };
    const expires=performance.now()+18500;
    try {
      while(performance.now()<expires) {
        const {position:[x,,z],yaw}=window.inspectFoundation();
        if(Math.hypot(x-where.x,z-where.z)<tolerance) return;
        const target=Math.atan2(x-where.x,z-where.z);
        const delta=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw));
        key('KeyD',delta<-.08);
        key('KeyA',delta>.08);
        key('KeyW',Math.abs(delta)<.21);
        await new Promise(requestAnimationFrame);
      }
      throw new Error('Player could not walk to '+JSON.stringify(where)+' from '+JSON.stringify(window.inspectFoundation()));
    } finally {
      for(const code of [...active]) key(code,false);
    }
  },{where,tolerance});
}

try {
  await page.goto(origin);
  const resume=page.getByRole('button',{name:'Continue'});
  assert.equal(await resume.isVisible(),false);
  await startGame(page);
  await setUp();
  await wait(()=>window.inspectFoundation().travel==='foot');
  assert.equal((await state()).indoors,false);
  assert.equal((await state()).papers,true);
  await page.keyboard.press('e');
  assert.equal((await state()).step,'talk');
  if(await page.locator('#speech').isVisible()) await page.keyboard.press('e');
  const day=await state();
  await page.getByRole('button',{name:'World clock',exact:true}).click();
  await page.getByRole('button',{name:'Wait 6 hours'}).click();
  await page.getByRole('button',{name:'Close world clock'}).click();
  await wait(()=>window.inspectFoundation().sunlight<.35);
  const night=await state();
  assert.ok(night.minute-day.minute>=359);
  assert.ok(day.sunlight-night.sunlight>1);
  if(process.env.SCREENSHOT_DIR) await page.screenshot({path:process.env.SCREENSHOT_DIR+'/Marina night.jpg'});
  for(let i=0;i<2;i++) {
    await page.getByRole('button',{name:'World clock',exact:true}).click();
    await page.getByRole('button',{name:'Wait 6 hours'}).click();
    await page.getByRole('button',{name:'Close world clock'}).click();
  }
  const before=await state();
  await page.mouse.move(620,310);
  await page.mouse.down({button:'right'});
  await page.mouse.move(805,350,{steps:6});
  await page.mouse.up({button:'right'});
  await wait(()=>window.inspectFoundation().camera.every(Number.isFinite)&&!window.inspectFoundation().blocked);
  const orbit=await state();
  assert.equal(orbit.yaw,before.yaw);
  assert.ok(Math.hypot(...orbit.camera.map((v,i)=>v-before.camera[i]))>.6);
  await page.keyboard.press('v');
  await page.keyboard.press('Space');
  await wait(()=>window.inspectFoundation().lift>.40);
  await wait(()=>window.inspectFoundation().lift===0);
  await page.keyboard.down('w');
  await wait(()=>document.querySelector('#actionHint').textContent.includes('Talk to Kemi'));
  await page.keyboard.up('w');
  await page.keyboard.press('e');
  await wait(()=>window.inspectFoundation().step==='papers');
  assert.equal(await page.locator('#speaker').textContent(),'Kemi');
  assert.equal((await state()).indoors,true);
  await wait(()=>window.inspectFoundation().cameraIndoors&&!window.inspectFoundation().blocked);
  if(process.env.SCREENSHOT_DIR) await page.screenshot({path:process.env.SCREENSHOT_DIR+'/Dispatch office.jpg'});
  await page.reload();
  await resume.click({timeout:55000});
  await setUp();
  await wait(()=>window.inspectFoundation().step==='papers'&&window.inspectFoundation().indoors);
  assert.equal((await state()).papers,true);
  await page.keyboard.press('e');
  await wait(()=>window.inspectFoundation().step==='car'&&!window.inspectFoundation().papers);
  const path=(await state()).servicePath;
  await walkTo(path[0],.24);
  await walkTo(path[1],.22);
  await walkTo(path[2],.27);
  assert.equal((await state()).indoors,false);

  await page.reload();
  await resume.click({timeout:55000});
  await setUp();
  await wait(()=>window.inspectFoundation().step==='car'&&window.inspectFoundation().travel==='foot'&&!window.inspectFoundation().papers);
  await page.keyboard.press('f');
  await wait(()=>window.inspectFoundation().step==='bridge'&&window.inspectFoundation().bay);
  assert.equal((await state()).cash,0);
  await page.reload();
  await resume.click({timeout:55000});
  await setUp();
  await wait(()=>window.inspectFoundation().travel==='car'&&window.inspectFoundation().bay);
  if(process.env.LAGOS_TEST_RAIN) {
    const measure=()=>page.evaluate(async()=> (await import('/game.js')).measureServiceBrake());
    const choose=async name=>{
      await page.getByRole('button',{name:'World clock',exact:true}).click();
      await page.getByRole('button',{name,exact:true}).click();
      await page.getByRole('button',{name:'Close world clock'}).click();
    };
    await choose('Rain');
    const ramp=await state();
    assert.ok(ramp.weather.rain<.5&&ramp.weather.wetness<.2,'Rain should transition rather than snap');
    await wait(()=>window.inspectFoundation().weather.wetness>.98);
    const {dry,wet}=await measure();
    assert.ok(dry.distance>2&&wet.distance>dry.distance*1.30&&wet.ticks>dry.ticks,JSON.stringify({dry,wet}));
    assert.ok((await state()).fog>ramp.fog+.004);
    await page.reload();
    await resume.click({timeout:55000});
    await setUp();
    const saved=await state();
    assert.ok(saved.weather.mode==='rain'&&saved.weather.wetness>.96);
    if(process.env.SCREENSHOT_DIR) await page.screenshot({path:process.env.SCREENSHOT_DIR+'/Rain on Marina Bridge.jpg'});
    console.log('50 km/h braking comparison from the same position in the same car',JSON.stringify({dry,wet}));
  }
  await page.keyboard.down('w');
  await wait(()=>window.inspectFoundation().targetDistance<18&&window.inspectFoundation().speed>5);
  if(process.env.LAGOS_TEST_RAIN&&process.env.SCREENSHOT_DIR)
    await page.screenshot({path:process.env.SCREENSHOT_DIR+'/Wet delivery in motion.jpg'});
  await page.keyboard.up('w');
  await page.keyboard.down('s');
  await wait(()=>window.inspectFoundation().speed<1.2);
  await page.keyboard.up('s');
  if((await state()).cash!==250) {
    await page.keyboard.down('w');
    await wait(()=>window.inspectFoundation().targetDistance<2.35);
    await page.keyboard.up('w');
    await page.keyboard.down('s');
    await wait(()=>window.inspectFoundation().cash===250);
    await page.keyboard.up('s');
  }
  assert.equal((await state()).cash,250);
  if(process.env.SCREENSHOT_DIR) await page.screenshot({path:process.env.SCREENSHOT_DIR+'/Marina delivery complete.jpg'});
  await page.reload();
  await resume.click({timeout:55000});
  await page.keyboard.press('m');await page.click('#visitBroad');
  await setUp();
  assert.equal((await state()).cash,250);
  for(let i=0;i<2;i++) {
    await page.getByRole('button',{name:'World clock',exact:true}).click();
    await page.getByRole('button',{name:'Wait 6 hours'}).click();
    await page.getByRole('button',{name:'Close world clock'}).click();
  }
  await wait(()=>window.inspectFoundation().lamp);
  assert.deepEqual(errors,[]);
  console.log('Browser verified: free look, jump and landing, day/night with motor lights, walk-in dispatch office, papers, three checkpoint reloads, parking completion, and persistent wallet.');
} finally {
  if(errors.length) console.error(errors);
  await browser.close();
}
