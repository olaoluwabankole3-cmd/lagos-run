import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:1024,height:580}});
const errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace('const impactTrial=false;', 'const impactTrial=true;')+`
window.impactWeather=weather;
window.testShop=()=>{
  reset();
  for(const item of traffic)item.car.visible=false;
  // Approach an actual stall on the side of the road.
  for(const p of streetProps.filter(o=>o.scope==='stall')){
    for(const side of [1,-1]){
      const distance=p.d+4.1;
      yaw=Math.atan2(p.s*side,p.c*side);
      const position=player.position;
      position.set(p.x+p.s*side*distance,0,p.z+p.c*side*distance);
      if(!carCanMove(player,garage[carIndex].style,position.x,position.z,yaw,true))continue;
      const original=new Map([...p.faces].map(([m])=>[m,m.geometry]));
      v.set(-Math.sin(yaw)*16,0,-Math.cos(yaw)*16);
      for(let i=0;i<24&&!p.broken;i++){
        worldTime+=fixedStep;
        drive(fixedStep,0,0,0,0);
      }
      const gone=[...p.faces].every(([m,list])=>list.every(i=>{
        const idx=m.geometry.index;
        return idx.getX(i)===idx.getX(i+1)&&idx.getX(i)===idx.getX(i+2);
      }));
      const broken=p.broken&&!cityBlocked(p.x,p.z,.1);
      const onlyOne=streetProps.filter(o=>o.broken).length===1;
      reset();
      if(!broken)continue;
      return {onlyOne,gone,restored:[...original].every(([m,g])=>m.geometry===g)&&cityBlocked(p.x,p.z,.1)};
    }
  }
  throw Error('No accessible stall');
};
window.impactTest=({speed=0,type,ticks=90,photo=false})=>{
  reset();
  const panel=panels[0];
  const pos=player.position,at=(d,side=0)=>new T.Vector3(spawn.x-Math.sin(spawn.yaw)*d+side*Math.cos(spawn.yaw),0,spawn.z-Math.cos(spawn.yaw)*d-side*Math.sin(spawn.yaw));
  const citizen=crowd[0],person=type==='person',base=person||type==='car'?6:type==='drive'?0:20;
  pos.copy(at(base));v.set(-Math.sin(yaw)*speed,0,-Math.cos(yaw)*speed);
  if(type!=='drive')for(const c of traffic)c.car.visible=false;
  const target=traffic[0];
  if(type==='city'||type==='prop'){
    // Find a real collision along the road, without planting a trial wall.
    let found=false;
    outer:for(let d=-45;d<=62;d+=3)for(const direction of [-1,1]){
      yaw=spawn.yaw-direction*Math.PI/2;
      for(let n=0;n<28;n+=.125){
        const point=at(d,n*direction);
        const box=vehicleFootprint(point.x,point.z,yaw,garage[carIndex].style);
        const velocity={x:-speed*box.s,z:-speed*box.c};
        const hit=sceneryHit(box,velocity);
        if(!hit)continue;
        if(n>2&&(type==='prop'?hit.prop:hit.lot&&hit.kind==='masonry')&&
          -(velocity.x*hit.nx+velocity.z*hit.nz)>speed*.8){
          found=true;
          pos.copy(at(d,(n-1.7)*direction));
          player.rotation.y=yaw;
          v.set(velocity.x,0,velocity.z);
          break outer;
        }
        break;
      }
    }
    if(!found)throw Error('No clear approach to '+type);
  }
  const origin=pos.clone();
  if(type==='car'){
    target.car.visible=true;target.car.position.copy(at(12));target.car.rotation.y=yaw;target.actualSpeed=0;
  }
  if(type==='concrete')panel.setSurface('concrete');
  if(person)citizen.avatar.position.copy(at(base+3.1,.14));
  if(type==='drive')keys.add('KeyW');
  let maxLift=0,contactSpeed=0,seen=false,hitFrame=0,maxEngine=0;
  for(let i=0;i<ticks;i++){
    if(type==='drive')simulation(fixedStep);
    else{
      worldTime+=fixedStep;
      drive(fixedStep,0,0,0,0);tickCoasting(fixedStep);
      reactions.update(fixedStep,worldTime);
      crashes.update(fixedStep,carAt(player,garage[carIndex].style),v,pos.y);
    }
    maxLift=Math.max(maxLift,citizen.avatar.position.y);
    if(!seen&&(citizen.reacting||crashes.state(carModel))){
      seen=true;hitFrame=i;contactSpeed=v.length();
    }
  }
  keys.delete('KeyW');
  const state=crashes.state(carModel);
  let restartSpeed=0;
  if(engineFailed(state)){
    v.set(0,0,0);
    for(let i=0;i<40;i++)drive(fixedStep,1,0,0,0);
    restartSpeed=v.length();
    for(let i=0;i<40;i++)drive(fixedStep,0,1,0,0);
    restartSpeed=Math.max(restartSpeed,v.length());
  }
  const out={type,speed,restartSpeed,end:v.length(),damage:state?.damage??0,mesh:state?.meshes.size??0,broken:panel.broken,
    panels:panels.length,people:reactions.active.size,travel:pos.distanceTo(origin),hitFrame,contactSpeed,maxLift,
    npcEnd:citizen.avatar.position.y,targetMotion:target.car.position.distanceTo(at(12)),
    targetDamage:crashes.state(target.car)?.damage??0,open:!cityBlocked(panel.x,panel.z,.08),engine:state?.engine};
  if(photo){
    blenderCity.updateDetail(pos);
    const ahead=pos.distanceTo(at(0));
    const eye=at(ahead+(person?2:4.6),person?3.95:5.1);eye.y=person?1.39:2.55;
    const focus=at(ahead+1.2);focus.y=person?1.16:.82;
    camera.position.copy(eye);camera.lookAt(focus);camera.fov=person?62:46;camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    out.image=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
  }
  if(type==='concrete')panel.setSurface('masonry');
  return out;
};
`}));
try {
  await seedJourney(page,0,false);
  await page.goto((process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000')+'/?start=impact',{waitUntil:'domcontentloaded'});
  await startGame(page);
  const check=async(type,speed,ticks,tag)=>{
    const {image,...data}=await page.evaluate(args=>window.impactTest(args),{type,speed,ticks,photo:Boolean(process.env.CAPTURE&&tag)});
    if(image)await writeFile(process.env.CAPTURE+'/'+tag+'.jpg',Buffer.from(image,'base64'));
    console.log(tag??type,JSON.stringify(data,(_,v)=>typeof v==='number'?+v.toFixed(3):v));
    return data;
  };
  const stall=await page.evaluate(()=>window.testShop());
  console.log('Market stall',stall);
  assert.deepEqual(stall,{gone:true,restored:true,onlyOne:true});
  // Broad Street now starts with a wet road. Set traction explicitly so
  // the dry approach and the material checks have a repeatable baseline.
  await page.evaluate(()=>Object.assign(window.impactWeather,{mode:'dry',rain:0,wetness:1}));
  const wet=await check('drive',0,350,'wet');
  await page.evaluate(()=>{window.impactWeather.wetness=0;});
  const normal=await check('drive',0,350,'approach');
  assert.ok(wet.broken&&wet.hitFrame>normal.hitFrame&&wet.travel<normal.travel);
  const slow=await check('wall',5,120,'slow');
  const fast=await check('wall',20,52,'broken');
  const cement=await check('concrete',18,40,'concrete');
  const bump=await check('person',2,80);
  const medium=await check('person',6,45);
  const hard=await check('person',16,50,'flight');
  const down=await check('person',9,157,'ground');
  const recovered=await check('person',9,820);
  const rearEnd=await check('car',15,36,'cars');
  const city=await check('city',21,20);
  const wreck=await check('city',34,16);
  assert.ok(wreck.damage===1&&wreck.restartSpeed===0);
  const prop=await check('prop',14,27);
  const clean=await check('wall',0,5);
  assert.ok(normal.broken&&normal.travel>26);
  assert.ok(slow.damage>0&&fast.damage>slow.damage&&fast.mesh>0);
  assert.ok(!slow.broken&&!slow.open&&fast.broken&&fast.open);
  assert.ok(!cement.broken&&cement.damage>fast.damage&&cement.end<4);
  assert.ok(bump.maxLift===0&&hard.maxLift>medium.maxLift&&medium.maxLift>0);
  assert.ok(hard.contactSpeed>13&&hard.people===1);
  assert.ok(down.people===1&&recovered.people===0&&recovered.npcEnd===0);
  assert.ok(rearEnd.targetMotion>.1&&rearEnd.targetDamage>0);
  for(const contact of [city,prop])assert.ok(contact.damage>0&&contact.travel<2.3&&contact.end<contact.speed*.6);
  assert.ok(clean.damage===0&&!clean.open&&!clean.broken);
  for(const kind of ['concrete','wood','metal','plaster','glass','masonry']){
    await page.keyboard.press('n');
    assert.match(await page.locator('#phase').textContent(),new RegExp(kind,'i'));
    const run=await check('drive',0,347,kind==='glass'?'glass':null);
    assert.equal(run.broken,kind!=='concrete');
  }
  await page.keyboard.press('r');
  assert.equal(await page.locator('#objective').textContent(),'Drive straight ahead');
  assert.deepEqual(errors,[]);
}finally{if(errors.length)console.log(errors);await browser.close();}
