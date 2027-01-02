import {startGame} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:800,height:480}}),errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,260));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.checkAccess=({kind,lead,photos,fleet})=>{
  const frames={};
  const press=()=>{for(const name of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(name,{code:'KeyF'}));};
  function check(condition,msg){if(!condition)throw Error(kind+' '+msg+' '+travel+' '+accessHint);}
  avatar.removeFromParent();
  avatar=lead==='tomi'?tomi:tare;
  const same=avatar,shirt=[];
  avatar.traverse(n=>{if(n.isMesh&&n.visible)shirt.push([n,n.material]);});
  reset();
  const sample=(name,stage,side=-1)=>{
    if(!photos)return;
    const p=stage.localToWorld(new T.Vector3(0,1,kind==='bus'?-1:0));
    blenderCity.updateDetail(p);
    camera.position.copy(stage.localToWorld(new T.Vector3(side*4.25,1.63,2.06)));
    camera.lookAt(p);camera.fov=39;camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    frames[name]=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
  };
  const run=(photo=false)=>{
    press();check(boarding,'no transition');
    const b=boarding;
    press();check(boarding===b,'duplicate transition');
    let opened=false;
    let last=0;
    for(let i=0;i<1200&&boarding;i++){
      simulation(fixedStep);
      check(avatar===same&&avatar.visible&&scene.getObjectById(avatar.id)===same,'lost lead');
      check(shirt.every(([n,m])=>n.visible&&m===n.material),'clothing changed');
      const elapsed=b.clock-b.approach;
      const open=b.model.userData.doorPivot?.(b.side).rotation.y;
      if(Math.abs(open)>.99)opened=true;
      if(photo&&elapsed>0){
        for(const [tag,t] of [['open',.39],['pull',.41+b.transfer*.69],['half',b.transfer+b.duration*.51]]){
          if(last<t&&elapsed>=t&&(tag==='half'||tag==='open'&&b.car||tag==='pull'&&b.transfer))sample(tag,b.frame,b.side);
        }
        last=elapsed;
      }
    }
    check(!boarding,'timeout');
    if(b.car)check(opened&&b.model.userData.doorPivot(b.side).rotation.y===0,'door');
    return b;
  };
  let r,arrival;
  if(kind==='own'){
    run();check(travel==='foot','did not exit');
  }else{
    parkCurrentVehicle();
    if(kind==='bicycle'||kind==='motorbike'){
      r=cycles.find(c=>c.style===kind);
      player.position.copy(r.model.localToWorld(new T.Vector3(.92,0,.24)));
    }else if(kind==='boat'||kind==='jetski'){
      r=vessels.find(c=>c.style===kind);
      const end=nearestLanding(r.model.position);
      check(end,'no dock');
      player.position.copy(end);
    }else{
      r=kind==='parked'?traffic.find(c=>c.space&&c.style==='car'):kind==='police'?police[0]:traffic.find(c=>c.style===kind&&!c.space);
      if(!r.space){
        r.car.visible=true;
        r.car.position.set(spawn.x-12*Math.sin(spawn.yaw),0,spawn.z-12*Math.cos(spawn.yaw));
        r.car.rotation.set(0,spawn.yaw,0);
        r.actualSpeed=6;
      }
      for(const car of traffic)if(car!==r)car.car.visible=false;
      player.position.copy(r.car.localToWorld(boardingSpot(r.style,-1)));
    }
    player.rotation.set(0,yaw,0);
    check(vehicleAtHand()?.record===r,'wrong vehicle '+vehicleAtHand()?.type);
  }
  arrival=run(true);
  check(travel===(arrival.car?'car':kind),'did not board');
  check(avatar===same&&player.getObjectById(avatar.id)===avatar,'not riding');
  if(['car','bus','police'].includes(kind)){
    check(mode==='chase'&&heat===(kind==='police'?2:1),'missing response to takeover');
    check(!r.occupied&&crowd.some(p=>p.avatar===r.driver)&&r.driver.parent===scene,'lost driver');
    check(carModel===r.car&&!traffic.includes(r)&&!police.includes(r),'wrong car');
  }
  if(kind==='own'||kind==='parked')check(mode==='free','unexpected pursuit');
  sample('ride',player,arrival.side);
  if(fleet){
    check(arrival.model.userData.fleet===fleet,'missing recovered vehicle');
    const model=arrival.model;
    const box=arrival.car?carAt(player,currentSpec().style):footprint(player.position.x,player.position.z,yaw,vessel.halfWidth,vessel.halfLength);
    const shell=model.getObjectByName('body');
    const original=shell.geometry;
    const atNose={x:box.x-box.s*box.l,z:box.z-box.c*box.l,nx:box.s,nz:box.c};
    crashes.damage(model,box,atNose,73);
    check(shell.geometry!==original&&crashes.state(model).damage>0,'body impact');
    if(arrival.car){
      crashes.repair(model);
      const door=model.getObjectByName('door-left');
      const skin=door.geometry;
      crashes.damage(model,box,{x:box.x-box.w*box.c+box.s*model.userData.seat.z,z:box.z+box.w*box.s+box.c*model.userData.seat.z,nx:box.c,nz:-box.s},128);
      check(door.geometry!==skin,'side impact');
    }
    crashes.repair(model);
    check(original===shell.geometry&&!crashes.state(model),'repair');
    if(arrival.car){
      const wheel=carModel.getObjectByName('front-left');
      const start=wheel.rotation.x;
      carModel.userData.driveArt(.05,6,.6,1);
      check(wheel.rotation.x!==start&&wheel.parent.rotation.y<0,'steering or rolling');
      check(!!carModel.userData.seat,'no cockpit');
    }else{
      arrival.model.userData.turnControls(.7);
      check(arrival.model.getObjectByName('motor').rotation.y<0,'motor steering');
    }
  }
  const hip=player.worldToLocal(avatar.getObjectByName('root').getWorldPosition(new T.Vector3())).toArray();
  const start=player.position.clone();
  if(kind!=='parked'){
    keys.add('KeyW');
    let pedalDifference=0;
    for(let i=0;i<42;i++){
      simulation(fixedStep);
      if(kind==='bicycle'){
        const leg=avatar.userData.muscles.flex.value;
        pedalDifference=Math.max(pedalDifference,Math.abs(leg[2]-leg[3]));
      }
    }
    if(kind==='bicycle'){
      check(pedalDifference>.015,'legs stayed locked together');
      check(condition(avatar).effort>.03,'no effort while pedalling');
    }
    keys.delete('KeyW');
    check(player.position.distanceTo(start)>.02,'stationary');
  }
  v.set(0,0,0);
  run();check(travel==='foot'&&avatar.parent===player,'did not step down');
  if(r?.car)check(r.stationary&&traffic.includes(r)&&r.car.visible,'lost car');
  if(kind==='car'){
    run();check(borrowed===r&&crowd.length===initialCrowdSize+1,'reentry');
    v.set(0,0,0);press();reset();check(!boarding&&traffic.includes(r)&&r.occupied&&r.driver.parent===r.car&&crowd.length===initialCrowdSize,'reset');
  }
  return {kind,lead,hip,frames};
};
`}));
try{
  await page.goto(process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000/');
  await startGame(page);
  if(process.env.FLEET){
    for(const [slot,fleet] of [[3,'range'],[4,'g63'],[5,'camry'],[6,'danfo'],[null,'boat']]){
      if(slot){
        await page.evaluate(()=>document.getElementById('garageButton').click());
        await page.click('[data-car="'+slot+'"]');
        await page.waitForSelector('#garage',{state:'hidden'});
      }
      const {frames,hip}=await page.evaluate(args=>window.checkAccess(args),{kind:slot?'own':'boat',lead:'tare',photos:!!process.env.CAPTURE,fleet});
      console.log(fleet,hip);
      for(const [name,data] of Object.entries(frames))await writeFile(process.env.CAPTURE+'/'+fleet+'-'+name+'.jpg',Buffer.from(data,'base64'));
    }
  }else for(const lead of ['tomi','tare'])for(const kind of ['own','bicycle','motorbike','boat','jetski','car','bus','parked','police']){
    try{
      const {frames,hip}=await page.evaluate(args=>window.checkAccess(args),{kind,lead,photos:!!process.env.CAPTURE&&lead==='tomi'&&!['parked','police'].includes(kind)});
      console.log(lead,kind,hip.map(t=>t.toFixed(2)));
      for(const [name,data] of Object.entries(frames))await writeFile(process.env.CAPTURE+'/'+kind+'-'+name+'.jpg',Buffer.from(data,'base64'));
    }catch(e){errors.push(e.message.slice(0,235));}
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
