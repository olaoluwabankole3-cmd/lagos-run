import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:820,height:400},hasTouch:true,isMobile:true}),errors=[];
page.on('pageerror',e=>errors.push(e.stack));
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.checkResponse=()=>{
  const result=[];
  const check=(value,msg)=>{if(!value)throw Error(msg+' '+JSON.stringify(result));};
  function tickFor(n){
    for(let i=0;i<n*60&&mode==='chase';i++)pursuit(1/60,player.position);
    result.push([mode,wanted.s.stage,heat,police.filter(u=>u.car.visible).length,Math.round(player.position.distanceTo(police[0].car.position))]);
  }
  reset();
  chase();
  tickFor(.25);
  check(police.some(u=>u.car.visible),'dispatch');
  openStreetMap();
  check(get('storyGo').hidden&&get('visitBroad').disabled,'fast travel');
  streetMap.close();
  const origin=player.position.clone();
  player.position.set(centerX,.55,shoreZ+10);
  tickFor(2);
  check(wanted.s.stage==='search'&&lastSeen.distanceTo(origin)<1,'search');
  player.position.copy(origin);
  tickFor(.3);
  check(wanted.s.stage==='chase','sighting');
  player.position.set(centerX,.55,shoreZ+10);
  tickFor(7);
  check(mode==='free'&&heat===0&&!police.some(u=>u.car.visible),'clear');
  reset();chase();chase();chase();
  check(helicopter.visible,'air support');
  life.trade('accept','kitchen',960,0);life.trade('collect','catch',960,0);life.trade('deliver','kitchen',960,0);
  const before=life.cash;
  // Isolate arrest range from traffic routing by placing a unit beside a stationary car.
  const unit=police[0];
  unit.car.position.copy(player.position).add(new T.Vector3(3*Math.cos(yaw),0,-3*Math.sin(yaw)));
  unit.car.visible=true;unit.car.rotation.y=unit.yaw=yaw+Math.PI;
  tickFor(2);
  check(unit.detail&&unit.driver.parent===scene&&mode==='chase','officer at the vehicle');
  tickFor(5);
  check(mode==='caught'&&life.cash===Math.max(0,before-150),'arrest');
  return result;
};
`}));
try{
  await seedJourney(page,0,false);
  await page.goto(process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000/');
  await startGame(page);
  console.log(await page.evaluate(()=>window.checkResponse()));
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
