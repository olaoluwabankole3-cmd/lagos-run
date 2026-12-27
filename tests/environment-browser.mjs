import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:800,height:450}});
const errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace("function frame(time){","function frame(time){if(window.lockFrame)return;").replace('const impactTrial=false;', 'const impactTrial=true;')+`
window.checkScene=()=>{
  window.lockFrame=true;
  reset();
  const panel=panels[0];
  loadPanel(panel,{energy:28,fractured:false},{x:panel.x,z:panel.z,nx:Math.sin(spawn.yaw),nz:Math.cos(spawn.yaw)});
  const dent=panel.parts.some(([m])=>m.elements[14]<-.01);
  reset();
  const restored=panel.parts.every(([m])=>m.elements[14]===0);
  const p=new T.Vector3(-411,.06,477);
  const counts=[];
  for(const compact of [false,true]){
    drift.reset();
    if(!drift.splash(p,v,'wood',0x855333,.76))throw Error('Wood failed to enter water');
    for(let i=0;i<20;i++)drift.update(i*.06,p,v,true,compact,true);
    const meshes=drift.groups;
    counts.push(meshes.reduce((n,m)=>n+m.count,0));
    const first=meshes[0].instanceMatrix.array[12];
    drift.update(1.4,p,v,true,compact,true);
    if(first===meshes[0].instanceMatrix.array[12])throw Error('No drift');
    for(const m of meshes)for(let j=0;j<m.count;j++){
      const a=m.instanceMatrix.array;
      if(!openWater(a[16*j+12],a[16*j+14]))throw Error('Stranded debris');
    }
  }
  drift.update(2,p,v,false,true,false);
  return {dent,restored,counts,inland:drift.groups.some(m=>m.count)};
};
window.evalBroken=()=>panels[0].broken;
window.filmImpact=i=>{
  const at=(d,side=0)=>new T.Vector3(spawn.x-Math.sin(spawn.yaw)*d+side*Math.cos(spawn.yaw),0,spawn.z-Math.cos(spawn.yaw)*d-side*Math.sin(spawn.yaw));
  const pos=player.position;
  if(!i){
    reset();weather.wetness=weather.rain=0;
    for(const c of traffic)c.car.visible=false;
    pos.copy(at(14));v.set(-Math.sin(yaw)*17,0,-Math.cos(yaw)*17);
    renderer.shadowMap.autoUpdate=false;renderer.setPixelRatio(1);renderer.setSize(800,450);camera.aspect=800/450;
    blenderCity.updateDetail(pos);
  }
  for(let j=0;j<Math.round(1/(15*fixedStep));j++){
    worldTime+=fixedStep;setBreeze(worldTime,0,0,pos,1.63);
    drive(fixedStep,0,0,0,0);tickCoasting(fixedStep);
    crashes.update(fixedStep,carAt(player,garage[carIndex].style),v,pos.y);
  }
  const focus=at(Math.min(28,18+pos.distanceTo(at(14))*.64));focus.y=.91;
  camera.position.copy(at(30,4.8));camera.position.y=2.63;
  camera.lookAt(focus);camera.fov=54;camera.far=85;camera.updateProjectionMatrix();
  if(!window.exportFrames)return;
  renderer.render(scene,camera);
  return renderer.domElement.toDataURL('image/jpeg',.93).split(',')[1];
};
`}));
try{
  await seedJourney(page,0,false);
  await page.goto((process.env.LAGOS_TEST_URL??'http://localhost:3033')+'/?start=impact');
  await startGame(page);
  await page.evaluate(value=>window.exportFrames=value,!!process.env.CAPTURE);
  const result=await page.evaluate(()=>window.checkScene());
  console.log(result);
  assert.deepEqual(result,{dent:true,restored:true,counts:[54,27],inland:false});
  for(let i=0;i<(process.env.CAPTURE?36:12);i++){
    const image=await page.evaluate(i=>window.filmImpact(i),i);
    if(process.env.CAPTURE)await writeFile(process.env.CAPTURE+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(image,'base64'));
  }
  assert.ok(await page.evaluate(()=>window.evalBroken()));
  assert.deepEqual(errors,[]);
}finally{console.log(errors.slice(0,2));await browser.close()}
