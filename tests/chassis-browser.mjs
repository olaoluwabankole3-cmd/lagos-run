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
window.chassis=async(capture)=>{
  const frames={};
  function sample(name){
    if(!capture)return;
    const p=player.localToWorld(new T.Vector3(0,.82,-.45));
    blenderCity?.updateDetail(p);
    camera.position.copy(player.localToWorld(new T.Vector3(-5.1,1.55,-4.6)));
    camera.lookAt(p);camera.fov=36;camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    frames[name]=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
  }
  await Promise.all(['range','g63'].map(loadFleet));
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  const results=[];
  for(const index of [0,1,3,4,5,6]){
    reset();setCar(index);
    const wheels=carModel.userData.axles,style=currentSpec().style;
    check(new Set(wheels.map(w=>w.index)).size===4,style+' wheel layout');
    const left=wheels.find(w=>w.index===0);
    check(left.x<0&&left.z<0,style+' placement '+JSON.stringify([left.x,left.z]));
    const box=carAt(player,style);
    const strike=(w,work)=>crashes.damage(carModel,box,{x:box.x+w.x*box.c+w.z*box.s,z:box.z-w.x*box.s+w.z*box.c,nx:box.c,nz:-box.s,kind:'concrete'},work);
    const rear=wheels.find(w=>w.index===2).hub.children[0];
    const front=left.hub.children[0];
    const origin=rear.rotation.x;
    carModel.userData.driveArt(.05,10,0,0,1);
    check(rear.rotation.x===origin&&front.rotation.x!==origin,style+' rear lock');
    if(index===0)sample('before');
    strike(left,130);
    if(index===0||index===3)sample(style);
    const wear=crashes.state(carModel);
    check(wear.tyres[0]===1&&left.hub.scale.y<.8&&wear.meshes.size,style+' tyre and dent');
    refreshWorkshop();check(get('serviceInfo').textContent.includes('Front left flat'),style+' diagnostics');
    results.push([style,wear.meshes.size,!!wear.shattered]);
    if(index===0){
      const wallet=life.cash;
      get('repair').click();check(life.cash===wallet-75,'repair debit');
    }else crashes.repair(carModel);
    check(!crashes.state(carModel)&&left.hub.scale.y===1&&left.hub.position.y===left.y,style+' repair');
  }
  reset();setCar(0);
  v.set(-Math.sin(yaw)*18,0,-Math.cos(yaw)*18);
  for(let i=0;i<.2/fixedStep;i++)drive(fixedStep,0,0,0,1);
  const trails=scene.getObjectByName('Tyre marks');
  check(trails.count>=4&&springs.pitch<0,'drift marks and brake dive');
  const r=traffic.find(t=>!t.stationary&&t.car.visible);
  const box=carAt(r.car,r.style);
  crashes.damage(r.car,box,{x:box.x,z:box.z,nx:0,nz:1,kind:'concrete'},550);
  const at=r.travel;moveTraffic(r,.05);
  check(r.actualSpeed===0&&r.travel===at,'wreck still drives');
  reset();check(!trails.count&&!crashes.state(r.car),'reset');
  return {results,frames};
};
`}));
try{
  await page.addInitScript(()=>localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:300})));
  await page.goto('http://localhost:3000/');
  await startGame(page);
  const {results,frames}=await page.evaluate(capture=>window.chassis(capture),!!process.env.CAPTURE);
  console.log(results);
  for(const [key,frame] of Object.entries(frames))await writeFile(process.env.CAPTURE+'/'+key+'.jpg',Buffer.from(frame,'base64'));
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
