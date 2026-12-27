import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:704,height:396}});
const errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace('function frame(time){','function frame(time){if(window.manual)return;')+`
window.postRecovery=()=>{
  const pos=player.position;
  const hurt=condition(avatar).hurt;
  const canAct=!changingPose();
  keys.add('ShiftLeft');
  const start=pos.clone();
  for(let i=0;i<48;i++)walk(fixedStep,1,0,0,0);
  keys.delete('ShiftLeft');
  const moved=pos.distanceTo(start);
  reset(true);
  return {hurt,moved,canAct,reset:condition(avatar).hurt};
};
window.impactLead=(speed,blockedStand=false)=>{
  window.manual=true;
  reset(true);
  for(const p of [...police,...traffic])p.car.visible=false;
  const pos=player.position;
  yaw=spawn.yaw;
  pos.set(spawn.x-Math.sin(yaw)*9,0,spawn.z-Math.cos(yaw)*9);
  player.rotation.set(0,yaw,0);
  const x=Math.sin(yaw),z=Math.cos(yaw);
  const box=vehicleFootprint(pos.x+x*2.66,pos.z+z*2.66,yaw,'car');
  const velocity={x:-x*speed,z:-z*speed};
  strikePeople(box,velocity,'car',0,traffic[0].car);
  if(!leadFall.reacting)throw Error('No pedestrian contact');
  const state=reactions.active.get(leadFall);
  const poses=new Set();
  let peak=0,angle=0,held=false;
  function tick(){
    worldTime+=fixedStep;
    advanceBody(condition(avatar),fixedStep,0);
    reactions.update(fixedStep,worldTime);
    poses.add(avatar.userData.motion);
    peak=Math.max(peak,pos.y);
    for(const joint of state.joints)angle=Math.max(angle,Math.abs(joint.bend));
    if(blockedStand&&state.stage==='rest'&&state.rest<1.8){
      parked.visible=true;parked.position.copy(pos);parked.rotation.y=yaw;
      if(state.rest>1.5)held=leadFall.reacting;
    }else parked.visible=false;
  }
  window.continueFall=(photo)=>{
    for(let i=0;i<10;i++)tick();
    let image;
    if(photo){
      blenderCity.updateDetail(pos);
      camera.position.set(pos.x-z*3.92+x*2.1,1.74,pos.z+x*3.92+z*2.1);
      camera.lookAt(pos.x,.87+.53*state.lift,pos.z);camera.fov=45;camera.far=65;camera.updateProjectionMatrix();
      renderer.render(scene,camera);
      image=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
    }
    return {image,done:!leadFall.reacting,peak,angle,held,poses:[...poses],hurt:condition(avatar).hurt};
  };
  return {fall:state.fall,joints:state.joints.length,lead:driverId()};
};
`}));
try{
 await seedJourney(page,1);
 await page.goto(process.env.GAME_URL??'http://localhost:3033/');
 await startGame(page);
 for(const speed of [1.8,8,12]){
   const launch=await page.evaluate(s=>window.impactLead(s,s===8),speed);
   console.log(launch);
   assert.equal(launch.lead,1);assert.equal(launch.fall,speed>2);assert.ok(launch.joints>=8);
   const capture=speed===12&&!!process.env.CAPTURE;
   let state;
   for(let i=0;i<135;i++){
     state=await page.evaluate(p=>window.continueFall(p),capture);
     if(capture)await writeFile(process.env.CAPTURE+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(state.image,'base64'));
     if(state.done)break;
   }
   delete state.image;console.log(state);
   assert.ok(state.done&&state.angle<=.58);
   if(speed===8)assert.ok(state.held);
   if(speed>2)assert.ok(state.peak>.12&&state.hurt>0&&['Prone','GoProne','Crouch','Idle'].every(p=>state.poses.includes(p)));
   else assert.equal(state.peak,0);
 }
 const control=await page.evaluate(()=>window.postRecovery());
 console.log(control);
 assert.ok(control.hurt>0&&control.canAct&&control.moved>.1&&control.reset===0);
 assert.deepEqual(errors,[]);
}finally{console.log(errors.slice(0,2));await browser.close()}
