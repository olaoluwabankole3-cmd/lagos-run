import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({hasTouch:!!process.env.TOUCH,viewport:process.env.TOUCH?{width:704,height:396}:{width:1056,height:594}});
const errors=[];
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.stack)});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace('function frame(time){','function frame(time){if(window.manual)return;')+`
window.setup=()=>{
  window.manual=true;
  window.check=(x,z,action=false)=>{
    if(x!=null)avatar.position.set(x,0,z);
    if(action)stationAction();
    if(!divisionView)return [mode,travel,carIndex,life.cash];
    stationFrame(.05);
    return [stationSet.zone(),get('stationAction').textContent,get('stationLine').textContent,avatar.position.toArray()];
  };
  window.walkStation=(dx,dz,n)=>{
    for(let i=0;i<n;i++)stationSet.frame(.05,dx,dz,false);
    return avatar.position.toArray();
  };
  window.currentRoom=()=>stationSet.room;
  window.shot=()=>{for(let j=0;j<18;j++)stationSet.frame(.05,0,0,false);stationFrame(.05);return renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]};
  window.arrest=()=>{
    reset();chase(2);endPursuit(true);
    for(let i=0;i<47;i++)custodyFrame(.1);
    return [life.bail,life.custody.station,life.towTicket(0)?.car,life.cash];
  };
  window.release=()=>{discharge(true);for(let i=0;i<20&&custodyView;i++)custodyFrame(.1);return window.check()};
};
`}));
try{
 await seedJourney(page,1,true);
 await page.addInitScript(()=>{localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:500,district:{orders:1}}))});
 await page.goto(process.env.GAME_URL||'http://localhost:3000/');
 await startGame(page);await page.evaluate(()=>window.setup());
 const check=async(...args)=>{const result=await page.evaluate(a=>window.check(...a),args);console.log(result);return result};
 async function shot(id){if(process.env.CAPTURE)await writeFile('../station-'+id+'.jpg',Buffer.from(await page.evaluate(()=>window.shot()),'base64'))}
 await page.keyboard.press('m');await page.locator('#visitPort').click({timeout:6000});
 await check();
 if(process.env.CAPTURE)await page.waitForFunction(()=>{
   let ready=true;
   window.currentRoom().traverse(o=>{
     if(o.material?.bumpMap?.image?.width<=2)ready=false;
   });
   return ready;
 });
 async function checkpoint(name,x){
   const walk=(dz,n)=>page.evaluate(([dz,n])=>window.walkStation(0,dz,n),[dz,n]);
   await shot(name+'-exterior');
   assert.ok((await walk(-1,53))[2]>6.38);
   assert.equal((await check())[0],'security');
   if(process.env.TOUCH)await page.locator('#stationAction').tap();
   else await page.keyboard.press('e');
   await walk(0,94);
   assert.ok((await walk(-1,8))[2]<6.38);
   await walk(0,110);
   assert.ok((await walk(1,10))[2]>6.38);
   await walk(-1,75);
   await check();await shot(name+'-court');
   assert.equal((await check(x,-6.63,true))[0],x>0?'':'reception');
   await check(0,5.65,true);
   assert.equal((await check())[0],'lobby');
   await check(0,3.8);
   await shot(name+'-return');
   assert.ok((await walk(-1,37))[2]<6.38);
   assert.equal((await check(null,null,true))[0],'security');
   await walk(0,90);
   assert.ok((await walk(-1,28))[2]>7);
   await check(x,-6.63,true);
 }
 await checkpoint('marina',2.35);
 await shot('entry');
 if(process.env.TOUCH){
   const stick=page.locator('#moveStick');
   await stick.waitFor({state:'visible',timeout:3000});
   const b=await stick.boundingBox();
   await page.mouse.move(b.x+b.width/2,b.y+b.height/2);
   await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+1);
   assert.ok((await check())[3][2]<4.56);await page.mouse.up();
 }
 await page.keyboard.down('w');assert.ok((await check())[3][2]<4.56);await page.keyboard.up('w');
 assert.equal((await check(-7.9,-1,true))[0],'gate');
 assert.ok((await page.evaluate(()=>window.walkStation(0,-1,16)))[2]>-2);
 await check(-4.5,3);
 if(process.env.TOUCH)await page.locator('#stationAction').tap();
 else await page.keyboard.press('e');
 await shot('reception');
 await check(-7.9,-1,true);await shot('gate');
 assert.ok((await page.evaluate(()=>window.walkStation(0,-1,28)))[2]<-2.5);
 await check(1.4,-.7);assert.ok((await page.evaluate(()=>window.walkStation(0,-1,33)))[2]<-3);
 await check(1.4,-3.9,true);await shot('interview');
 await page.keyboard.press('Escape');
 await page.keyboard.press('e');
 assert.equal(await page.evaluate(()=>!document.getElementById('stationHud').hidden),true);
 await page.keyboard.press('Escape');
 await page.keyboard.press('m');await page.locator('#visitCentral').click({timeout:6000});
 await check();await checkpoint('broad',-1.8);
 await page.keyboard.press('Escape');
 const booking=await page.evaluate(()=>window.arrest());console.log(booking);
 assert.equal(booking[2],0);
 console.log(await page.evaluate(()=>window.release()));
 await check(6.7,3,true);await shot('yard');
 await check(0,5);await shot('central');
 await check(.85,3.65,true);await shot('central-desk');
 assert.equal((await check(-1.95,-1,true))[0],'gate');
 assert.ok((await page.evaluate(()=>window.walkStation(0,-1,16)))[2]>-2);
 await check(-1.95,-1,true);await shot('central-cells');
 assert.ok((await page.evaluate(()=>window.walkStation(0,-1,28)))[2]<-2.5);
 await check(-6.3,-.7);assert.ok((await page.evaluate(()=>window.walkStation(0,-1,33)))[2]<-3);
 await check(-6.1,-3.9,true);await check(-6.1,-3.9,true);
 const out=await check(6.7,3,true);
 assert.deepEqual(out.slice(0,3),['free','car',0]);
 assert.equal(out[3],booking[3]-booking[0]);
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
