import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({hasTouch:!!process.env.TOUCH,viewport:{width:704,height:396}});
const errors=[];
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.stack)});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace('function frame(time){','function frame(time){if(window.manual)return;')+`
window.stage=(solo=false)=>{
  window.manual=true;
  reset(true);
  for(const r of [...police,...traffic])r.car.visible=false;
  const pos=player.position;
  yaw=spawn.yaw;
  const x=Math.sin(yaw),z=Math.cos(yaw);
  pos.set(spawn.x-x*9,0,spawn.z-z*9);
  player.rotation.set(0,yaw,0);
  const origin=pos.clone();
  const p=crowd.find(p=>!p.young&&p.role==='resident'&&p.avatar.userData.react);
  p.avatar.visible=!solo;p.trait='direct';
  p.avatar.position.set(pos.x-x*.92,0,pos.z-z*.92);p.avatar.rotation.y=p.yaw=yaw+Math.PI;
  life.profile(driverId()).energy=1;
  hud();
  window.liveFight=(ticks)=>{
    for(let i=0;i<ticks;i++)simulation(fixedStep,i%4===3?4*fixedStep:0);
    return {hit:condition(p.avatar).hurt,hurt:condition(avatar).hurt,reacting:!!p.reacting,
      guarding:!!p.defending,ammo:hands.ammo,move:hands.move,incident:p.mind.incident?.kind};
  };
  window.stepFight=(ticks,photo=false)=>{
    for(let i=0;i<ticks;i++){
      worldTime+=fixedStep;
      fightStep(fixedStep,fixedStep);
      walk(fixedStep,0,0,0,0);
      reactions.update(fixedStep,worldTime);
      updateShots(scene,shots,fixedStep,blocked,()=>false);
    }
    weaponArt();hud();
    let image;
    if(photo){
      blenderCity.updateDetail(pos);
      camera.position.set(origin.x-z*3.05-x*.9,1.52,origin.z+x*3.05-z*.9);
      camera.lookAt(origin.x-x*.48,1.07,origin.z-z*.48);camera.fov=42;camera.far=65;camera.updateProjectionMatrix();
      renderer.render(scene,camera);
      image=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
    }
    return {image,move:hands.move,ammo:hands.ammo,kick:hands.kick,guard:hands.guard,enemy:defenders.get(p)?.move,
      hurt:condition(avatar).hurt,hit:condition(p.avatar).hurt,gun:pistol.visible,d:pos.distanceTo(origin),shock:hands.shock};
  };
  return [driverId(),combatAllowed(),inReach(pos,yaw,p.avatar.position,1.09),p.name];
};
`}));
try{
 await seedJourney(page,1);
 await page.goto(process.env.GAME_URL??'http://localhost:3033/');
 await startGame(page);
 console.log(await page.evaluate(()=>window.stage()));
 const step=async(n,name)=>{
   const {image,...state}=await page.evaluate(args=>window.stepFight(...args),[n,!!name]);
   if(image)await writeFile('../'+name+'.jpg',Buffer.from(image,'base64'));
   console.log(state);return state;
 };
 if(process.env.LIVE){
   const live=async n=>{
     const state=await page.evaluate(n=>window.liveFight(n),n);
     console.log(state);return state;
   };
   await page.keyboard.press('k');
   const jab=await live(36);
   assert.ok(jab.hit>0&&jab.guarding&&jab.incident==='alarm');
   await page.keyboard.press('k');
   assert.equal((await live(16)).move,'cross');
   const clash=await live(88);
   assert.ok(clash.hurt>0&&clash.hit===jab.hit);
   await page.evaluate(()=>window.stage());
   await page.keyboard.press('q');
   const shot=await live(41);
   assert.ok(shot.ammo===9&&shot.reacting);
   assert.deepEqual(errors,[]);
 }else if(process.env.CAPTURE){
   for(let i=0;i<90;i++){
     if(i===6)await page.keyboard.press('k');
     if(i===13)await page.keyboard.down('u');
     if(i===25)await page.keyboard.up('u');
     if(i===26)await page.keyboard.press('o');
     if(i===33)await page.evaluate(()=>window.stage(true));
     if([37,47].includes(i))await page.keyboard.press('q');
     if(i===54)await page.keyboard.press('y');
     await step(8,'film17/'+String(i).padStart(3,'0'));
   }
   assert.deepEqual(errors,[]);
 }else if(process.env.TOUCH){
   await page.tap('#touchFight');
   await page.tap('#touchPunch');
   const box=await page.locator('#touchBlock').boundingBox();
   const cdp=await page.context().newCDPSession(page);
   await step(22);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
   assert.ok((await step(101)).guard>.9);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   await page.tap('#touchDodge');
   assert.ok((await step(49)).d>.92);
   await page.tap('#touchFire');
   assert.equal((await step(65)).ammo,9);
   await page.tap('#touchReload');
   assert.equal((await step(152)).ammo,10);
   await page.tap('#touchFight');
   assert.ok(await page.isVisible('#touchJump'));
   assert.deepEqual(errors,[]);
   console.log('Touch controls passed');
 }else{
 await page.keyboard.press('k');
 const hit=await step(22,'punch');
 await page.keyboard.down('u');
 const block=await step(101,'block');
 await page.keyboard.up('u');
 await page.keyboard.press('o');
 const dodge=await step(49);
 await page.keyboard.press('q');
 const shot=await step(37,'gun');
 await step(32);
 await page.keyboard.press('y');
 const reload=await step(152);
 assert.ok(hit.hit>0&&block.guard>.9&&block.shock>0&&block.hurt===0);
 assert.ok(dodge.d>.92&&shot.ammo===9&&shot.kick>.6&&shot.gun&&reload.ammo===10);
 assert.deepEqual(errors,[]);
 }
}finally{await browser.close()}
