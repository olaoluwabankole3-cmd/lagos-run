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
window.stage=()=>{
  window.manual=true;reset(true);
  const panes=panels.filter(p=>p.kind==='glass').sort(bySpawn);
  const pane=panes.find(p=>[.65,1.3].every(d=>!blocked(p.x+p.s*d,p.z+p.c*d,.37)&&!touchesCar(p.x+p.s*d,p.z+p.c*d,.37)));
  if(!pane)return [panels.length,panes.length];
  const bench=panels[panels.indexOf(pane)+1];
  const pos=player.position;
  let p;
  window.place=b=>{
    p=b?bench:pane;
    yaw=Math.atan2(p.s,p.c);
    pos.set(p.x+.71*p.s,0,p.z+.71*p.c);player.rotation.set(0,yaw,0);
    life.profile(driverId()).energy=1;
  };
  window.place(false);
  window.step=(n,photo)=>{
    for(let i=0;i<n;i++){
      worldTime+=fixedStep;fightStep(fixedStep,fixedStep);walk(fixedStep,0,0,0,0);
      crashes.update(fixedStep,null,v,0);
    }
    let image;
    if(photo){
      blenderCity.updateDetail(pos);
      camera.position.set(p.x-2.23*p.c+2.10*p.s,1.43,p.z+2.23*p.s+2.10*p.c);
      camera.lookAt(p.x+.22*p.s,.98,p.z+.22*p.c);camera.fov=44;camera.far=135;camera.updateProjectionMatrix();
      lighting.update(990,pos,camera,false,yaw,0,false,null);
      renderer.render(scene,camera);
      image=renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1];
    }
    return {image,wear:p.wear,broken:p.broken,blocked:blocked(p.x,p.z,.25),move:hands.move,visible:p.group.visible};
  };
  window.extra=()=>{
    window.place(false);
    const person=crowd.find(q=>q.role==='resident'&&!q.young);
    person.avatar.position.copy(pos);
    pos.x+=p.s;pos.z+=p.c;
    const f={push:{x:person.avatar.position.x,z:person.avatar.position.z,dx:-p.s,dz:-p.c,speed:3.55,drag:5.1},stun:0,hitSide:1};
    for(let i=0;i<60&&f.push;i++)stagger(person,f,fixedStep);
    const shoved=p.broken;
    resetCrashes();
    const shoot=b=>{
      window.place(b);
      makeShot(scene,pos,yaw,shots);updateShots(scene,shots,.024,shotBlocked,()=>false);
      const result={clear:shots.length>0,broken:p.broken};
      while(shots.length)scene.remove(shots.pop().pulse);
      return result;
    };
    const over=shoot(true),direct=shoot(false);
    resetCrashes();window.place(false);
    const testCar=()=>{
      const velocity={x:-p.s*8,z:-p.c*8};
      const box=footprint(p.x+2.07*p.s,p.z+2.07*p.c,yaw,.77,2);
      const hit=streetContact(box,velocity);
      if(hit?.panel!==p)return false;
      hit.resistance=resistance(p);
      const event=resolveImpact(velocity,1400,hit);
      loadPanel(p,event,hit);crashes.react(null,box,hit,event,0,true);
      return event.fractured&&!blocked(p.x,p.z,.2);
    };
    const car=testCar();
    resetCrashes();
    lowerHands();
    pos.set(p.x+.389*p.s,0,p.z+.389*p.c);
    v.set(-6*p.s,0,-6*p.c);walkSpeed=6;
    walk(fixedStep,1,0,0,0);
    return {shoved,over,direct,car,sprint:p.broken};
  };
  window.restoreProps=()=>{resetCrashes();return [pane,bench].every(q=>!q.broken&&!q.wear&&q.group.visible&&blocked(q.x,q.z,.2))};
  return {count:panes.length,x:p.x,z:p.z,bench:bench.bench,can:combatAllowed(),distance:reachProp()?.distance};
};
`}));
try{
 await seedJourney(page,1);
 await page.goto(process.env.GAME_URL??'http://localhost:3033/');
 await startGame(page);
 const info=await page.evaluate(()=>window.stage());console.log(info);assert.ok(info.bench&&info.distance);
 const step=async(n,name)=>{
   const {image,...state}=await page.evaluate(([n,draw])=>window.step(n,draw),[n,!!name]);
   if(image)await writeFile('../'+name+'.jpg',Buffer.from(image,'base64'));
   return state;
 };
 for(const b of [false,true]){
   await page.evaluate(b=>window.place(b),b);
   const name=b?'bench':'glass';
   if(process.env.FILM){
     let state;
     for(let j=0;j<40;j++){
       if(j===5||j===16)await page.keyboard.press(b?'n':'k');
       state=await step(8,'film21/'+String(j+(b?40:0)).padStart(3,'0'));
     }
     assert.ok(state.broken&&!state.blocked);
     continue;
   }
   for(let i=0;i<3;i++){
     await page.keyboard.press(b?'n':'k');
     const state=await step(53,process.env.CAPTURE&&name+i);console.log(state);
     if(i===0)assert.ok(!state.broken&&state.blocked&&state.wear>0);
     await step(26);
     if(state.broken){assert.ok(!state.blocked&&!state.visible);break;}
     assert.ok(i<2);
   }
 }
 assert.ok(await page.evaluate(()=>window.restoreProps()));
 const extra=await page.evaluate(()=>window.extra());
 console.log(extra);
 assert.deepEqual(extra,{car:true,sprint:true,shoved:true,over:{clear:true,broken:false},direct:{clear:false,broken:true}});
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
