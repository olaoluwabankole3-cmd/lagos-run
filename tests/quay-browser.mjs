import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({serviceWorkers:'block',viewport:{width:800,height:480}}),errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.castState=()=>({quay:quay.locals.map(p=>p.avatar.userData.citizen).filter(Number.isInteger).sort(),street:crowd.filter(p=>Number.isInteger(p.avatar.userData.citizen)).length});
const press=code=>{for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'Key'+code}));};
const steps=duration=>{for(let i=0;i<duration/fixedStep;i++)simulation(fixedStep);};
function check(ok,why){
  if(!ok)throw Error(JSON.stringify({why,pos:player.position,mode,contact:marketContact()?.title,order:life.district.order,wallet:life.cash,title:get('islandTitle').textContent,minute:save.minute}));
}
function walkTo(x,z){
  x+=centerX;z+=shoreZ;
  const p=player.position;
  yaw=Math.atan2(p.x-x,p.z-z);
  keys.add('KeyW');
  let i=0;
  while(Math.hypot(p.x-x,p.z-z)>.32&&i++<24/fixedStep)simulation(fixedStep);
  keys.clear();steps(.45);
  check(Math.hypot(p.x-x,p.z-z)<.86,'walking to '+x+','+z);
}
function act(id,done=true){
  if(!district.dialog.open)press('E');
  const b=get('islandContent').querySelector('[data-action="'+id+'"]');
  check(district.dialog.open&&b,id);
  b.click();if(done&&district.dialog.open)press('E');
}
window.checkQuay=part=>{
  if(part==='kitchen'){
    check(district.local()&&travel==='foot','spawn');
    const ada=quay.locals.find(a=>a.route);
    const spawn=player.position.clone();
    player.position.copy(ada.avatar.position);player.position.x+=.97;
    act('tip');check(district.guide()===stops.bank,'resident directions');
    player.position.copy(spawn);
    press('I');act('directory',false);act('call-bank',false);act('locate');
    check(district.guide()===stops.bank,'directory');
    walkTo(0,24.8);press('E');act('accept',false);check(district.guide()===stops.catch,'job');
  }
  if(part==='cash'){
    press('E');walkTo(0,10);walkTo(8,5.4);act('collect');
    check(district.guide()===stops.kitchen,'cooler');
  }
  if(part==='outfit'){
    walkTo(0,10);walkTo(0,25);act('deliver',false);
    check(life.cash===250&&life.district.orders===1,'earnings');
    act('meal');walkTo(0,15);walkTo(-15,15);walkTo(-15,25);
    act('deposit');check(life.cash===160&&life.district.savings===50,'deposit');
    walkTo(-15,15);walkTo(15,15);walkTo(15,25);act('buy');
    check(life.cash===40&&life.profile(0).outfit===4,'wear');
  }
  if(part==='ferry'){
    walkTo(15,15);walkTo(0,15);walkTo(0,-9);
    act('board');steps(9);check(crossing&&player.position.z<376,'sailing');
  }
  if(part==='return'){
    steps(12);check(!crossing&&marketContact()?.dock===0,'arrive marina');
    walkTo(0,-147);check(onBridge(player.position.x,player.position.z),'connected');
    walkTo(0,-136);act('board');steps(21);
    check(!crossing&&marketContact()?.dock===1&&life.district.rides===2,'arrive quay');
    save.minute=1320;quay.update(0,worldTime,save.minute,player.position);
    check(!footSpaceIsFree(centerX-15,405,.55),'closed shutter');
    const ada=quay.locals.find(a=>a.route);
    check(ada.route===ada.nightRoute&&ada.line===ada.late,'evening routine');
    player.position.set(centerX-15,.55,403.6);act('wait');
    check(save.minute===480&&footSpaceIsFree(centerX-15,405,.55),'open shutter');
    check(ada.route===ada.dayRoute&&ada.line===ada.early,'daytime routine');
    persist();
  }
  if(part==='saved')check(chapter()==='cloth'&&life.cash===40&&life.district.savings===50&&life.profile(0).outfit===4&&life.district.rides===2,'save');
  hud();
  return {part,cash:life.cash,position:player.position.toArray(),hint:get('actionHint').textContent};
};
`}));
try{
  await seedJourney(page,0,true);
  await page.goto((process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000/')+'?start=quay');
  await startGame(page);
  const residents=await page.evaluate(()=>window.castState());
  console.log(residents);
  assert.deepEqual(residents.quay,[0,0,1,1,1,2,2,3,4,4,5,6,6,7,7,8,8,9]); // The kitchen diners use cast 0 and 1.
  assert.ok(residents.street>0);
  for(const part of ['kitchen','cash','outfit','ferry','return','saved']){
    if(part==='saved'){
      await page.reload();
      await startGame(page);
    }
    console.log(await page.evaluate(part=>window.checkQuay(part),part));
    if(process.env.CAPTURE&&part!=='return'){
      await page.waitForTimeout(750);
      await page.screenshot({path:process.env.CAPTURE+'/'+part+'.jpg'});
    }
  }
  assert.deepEqual(errors,[]);
}finally{console.log(errors);await browser.close();}
