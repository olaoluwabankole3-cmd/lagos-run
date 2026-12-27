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
  for(const r of [...police,...traffic])r.car.visible=false;
  const pos=player.position;
  yaw=spawn.yaw;
  const x=Math.sin(yaw),z=Math.cos(yaw);
  pos.set(spawn.x-x*9,0,spawn.z-z*9);
  player.rotation.set(0,yaw,0);
  const origin=pos.clone();
  life.profile(driverId()).energy=1;
  hud();
  window.street=()=>{
    const residents=crowd.filter(p=>p.role==='resident'&&!p.young&&p.socialId!==0&&!p.riding);
    const child=crowd.find(p=>p.young);
    for(const [i,p] of [...residents.slice(0,3),child].entries()){
      p.trait='direct';p.avatar.visible=true;p.mind.reporting=0;
      const side=[0,1.45,-1.45,2.55][i];
      p.avatar.position.set(pos.x-x*.92+z*side,0,pos.z-z*.92-x*side);
      p.avatar.rotation.y=p.yaw=yaw+Math.PI;
    }
    return child.name;
  };
  let max=0,minimum=99;
  const attackers=new Set();
  window.advance=(ticks,photo,full)=>{
    for(let i=0;i<ticks;i++){
      if(full)simulation(fixedStep,i%4===3?4*fixedStep:0);
      else{
        worldTime+=fixedStep;
        fightStep(fixedStep,i%4===3?4*fixedStep:0);
        walk(fixedStep,0,0,0,0,i%4===3?4*fixedStep:0);
        reactions.update(fixedStep,worldTime);
      }
      batonStep(fixedStep);
      let busy=0;
      for(const [p,f] of defenders){
        if(['counter','swing'].includes(f.move)){attackers.add(f.slot);busy++;}
        for(const q of partners)if(q!==p)minimum=Math.min(minimum,p.avatar.position.distanceTo(q.avatar.position));
      }
      max=Math.max(max,busy);
    }
    hud();
    let image;
    if(photo){
      blenderCity.updateDetail(pos);
      camera.position.set(origin.x-z*4.1+x*.6,2.2,origin.z+x*4.1+z*.6);
      camera.lookAt(origin.x-x*.75,1,origin.z-z*.75);camera.fov=47;camera.far=65;camera.updateProjectionMatrix();
      renderer.render(scene,camera);
      image=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
    }
    return {image,child:[...defenders.keys()].some(p=>p.young),max,minimum,attackers:[...attackers],spar,count:defenders.size,guard:hands.guard,
      exposure:!!batonOwner&&defenders.get(batonOwner)?.exposed>worldTime,armed:!!batonOwner,dropped:!!drop,
      state:hands.move,balance:hands.strain,ammo:hands.ammo,travel:pos.distanceTo(origin),
      parry:hands.parry,back:hands.back,hit:condition(avatar).hurt,notice:accessHint,
      actions:[...defenders.values()].map(f=>[f.slot,f.move,f.distanceToLead?.toFixed(2)])};
  };
};
`}));
try{
 await seedJourney(page,1);
 await page.goto(process.env.GAME_URL??'http://localhost:3033/');
 await startGame(page);
 await page.evaluate(()=>window.stage());
 const step=async(ticks,name,full=false)=>{
   const {image,...s}=await page.evaluate(args=>window.advance(...args),[ticks,!!name,full]);
   if(image)await writeFile('../'+name+'.jpg',Buffer.from(image,'base64'));
   if(!process.env.FILM)console.log(s);
   return s;
 };
 const key=k=>page.keyboard.press(k);
 if(process.env.TOUCH){await page.tap('#touchFight');await page.tap('#touchSpar');}
 else await key('5');
 let cdp;
 if(process.env.TOUCH){
   const box=await page.locator('#touchBlock').boundingBox();
   cdp=await page.context().newCDPSession(page);
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
 }else await page.keyboard.down('u');
 if(process.env.FILM){
   for(let i=0;i<56;i++){
     if(i===20){await page.keyboard.up('u');await key('n');}
     if(i===33){await page.keyboard.down('s');await key('o');await page.keyboard.up('s');}
     await step(8,'film19/'+String(i).padStart(3,'0'));
   }
 }else{
   const start=await step(8);
   assert.equal(start.count,3);
   const guard=await step(144,process.env.PHOTO?'guard19':null,true);
   assert.ok(guard.exposure);
   if(cdp)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   else await page.keyboard.up('u');
   if(process.env.TOUCH)await page.tap('#touchGrab');else await key('n');
   const drop=await step(32,process.env.PHOTO?'drop19':null,true);
   assert.ok(!drop.armed&&drop.dropped);
   const group=await step(510);
   assert.ok(group.spar&&group.max===1&&group.attackers.length>=2&&group.minimum>.66);
   await key('5');assert.equal((await step(4)).count,0);
   await page.evaluate(()=>window.stage());await key('5');
   await step(120);
   await page.keyboard.down('s');await key('o');await page.keyboard.up('s');
   const evade=await step(36);
   assert.ok(evade.back&&evade.travel>.8&&evade.parry>0);
   assert.equal((await step(3620)).spar,false);
   await page.evaluate(()=>{window.stage();window.street()});
   await key('k');
   const street=await step(30);
   assert.ok(street.count>=2&&!street.child&&street.armed);
   const damage=await step(460);
   assert.ok(damage.hit>0&&damage.max===1);
   console.log('Group combat passed');
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
