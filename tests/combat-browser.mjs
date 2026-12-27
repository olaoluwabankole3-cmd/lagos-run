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
  window.barrier=()=>{
    parked.add(homeCar);parked.visible=true;parked.position.set(pos.x-x*2.8,0,pos.z-z*2.8);
    parked.rotation.y=yaw+Math.PI/2;
  };
  window.sideBarrier=()=>{
    const path=new T.Vector3(-x,0,-z).applyAxisAngle(new T.Vector3(0,1,0),-1.13);
    parked.add(homeCar);parked.visible=true;
    parked.position.copy(p.avatar.position).addScaledVector(path,2.08);
    parked.rotation.y=yaw-1.13+Math.PI/2;
  };
  window.byWall=()=>{
    const b=p.avatar.position;
    for(let n=0;n<48;n++){
      const angle=n*Math.PI/24,s=Math.sin(angle),c=Math.cos(angle);
      for(let d=2;d<25;d+=.1){
        const px=origin.x-s*d,pz=origin.z-c*d;
        if(!blocked(px,pz,.34))continue;
        const sample=t=>obstacle(p,px+s*t,pz+c*t);
        if(sample(0)!=='wall'||sample(.5)||sample(1)||sample(1.42))break;
        b.set(px+s*.5,0,pz+c*.5);
        pos.set(px+s*1.42,0,pz+c*1.42);
        player.rotation.y=yaw=angle;p.avatar.rotation.y=p.yaw=angle+Math.PI;
        if(inReach(pos,yaw,b,.99))return true;
        pos.copy(origin);break;
      }
    }
    return false;
  };
  window.liveFight=(ticks)=>{
    for(let i=0;i<ticks;i++)simulation(fixedStep,i%4===3?4*fixedStep:0);
    return {cheek:condition(p.avatar).marks[0],pain:condition(avatar).pain,hit:condition(p.avatar).hurt,hurt:condition(avatar).hurt,reacting:!!p.reacting,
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
    return {image,gap:p.avatar.position.distanceTo(pos),grip:!!clinch,fall:!!p.reacting,style:hands.style,
      wall:blocked(p.avatar.position.x,p.avatar.position.z,.33),contact:touchesCar(p.avatar.position.x,p.avatar.position.z,.32),move:hands.move,ammo:hands.ammo,kick:hands.kick,guard:hands.guard,enemy:defenders.get(p)?.move,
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
 if(process.env.BARRIER){
   const key=code=>page.keyboard.press(code);
   assert.ok(await page.evaluate(()=>window.byWall()));
   await key('n');assert.ok((await step(45)).grip);
   await key('k');
   const wall=await step(72);
   assert.ok(wall.gap>1&&wall.gap<1.55&&!wall.wall&&wall.hit>0);
   await page.evaluate(()=>{window.stage();window.sideBarrier()});
   await key('n');assert.ok((await step(45)).grip);
   await key('o');
   const trip=await step(92);
   assert.ok(!trip.fall&&!trip.contact&&!trip.grip&&trip.gap>.92);
   await page.evaluate(()=>window.stage());
   await key('n');
   const held=await page.evaluate(()=>window.liveFight(44));
   assert.equal(held.move,'hold');
   await key('o');
   assert.ok((await page.evaluate(()=>window.liveFight(58))).reacting);
   assert.deepEqual(errors,[]);
   console.log('Wall, obstructed trip and live grapple passed');
 }else if(process.env.FILM){
   for(let i=0;i<72;i++){
     if(i===0)await page.evaluate(()=>window.barrier());
     if(i===33)await page.evaluate(()=>window.stage());
     if(i===4||i===37)await page.keyboard.press('n');
     if(i===16)await page.keyboard.press('k');
     if(i===49)await page.keyboard.press('o');
     await step(8,'film18/'+String(i).padStart(3,'0'));
   }
   assert.deepEqual(errors,[]);
 }else if(process.env.GRAPPLE){
   const key=code=>page.keyboard.press(code),reset=()=>page.evaluate(()=>window.stage());
   await key('n');
   assert.equal((await step(51,'grip18')).move,'hold');
   await key('k');
   const shoved=await step(104);
   assert.ok(!shoved.grip&&shoved.gap>1.85);
   await reset();
   await page.evaluate(()=>window.barrier());
   await key('n');await step(40);await key('k');
   const stopped=await step(74,'impact18');
   assert.ok(stopped.gap<1.6&&!stopped.contact&&stopped.hit>0);
   await reset();
   await key('n');await step(45);await key('o');
   assert.ok((await step(67,'trip18')).fall);
   await reset();
   await key('n');assert.equal((await step(222)).grip,false);
   await reset();
   await key('4');await key('k');assert.equal((await step(36)).move,'body');
   await key('k');assert.equal((await step(20)).move,'hook');
   await reset();
   await key('4');await key('4');await key('k');await step(32);
   await page.keyboard.down('u');await step(94);await page.keyboard.up('u');
   await key('k');assert.equal((await step(6)).move,'riposte');
   assert.deepEqual(errors,[]);
   console.log('Grappling and styles passed');
 }else if(process.env.LIVE){
   const live=async n=>{
     const state=await page.evaluate(n=>window.liveFight(n),n);
     console.log(state);return state;
   };
   await page.keyboard.press('k');
   const jab=await live(36);
   assert.ok(jab.hit>0&&jab.cheek>0&&jab.guarding&&jab.incident==='alarm');
   await page.keyboard.press('k');
   assert.equal((await live(16)).move,'cross');
   const clash=await live(88);
   assert.ok(clash.hurt>0&&clash.pain>0&&clash.hit<jab.hit&&clash.hit>jab.hit-.03);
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
   await page.tap('#touchStyle');
   assert.equal((await step(1)).style,1);
   await page.tap('#touchGrab');
   assert.equal((await step(45)).move,'hold');
   await page.tap('#touchGrab');
   assert.ok(!(await step(2)).grip);
   await page.evaluate(()=>window.stage());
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
