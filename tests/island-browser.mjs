import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:800,height:480}}),errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.readProfile=()=>[life.profile(driverId()).outfit,life.cash,life.trust,life.car(0).tuned,driverId()];
window.checkRide=()=>{
  if(chapter()!=='ride'||!atLookout)throw Error('Missing next job');
  exchangeVehicle();
  for(let i=0;i<4/fixedStep&&boarding;i++)simulation(fixedStep);
  keys.add('KeyW');
  for(let i=0;i<26/fixedStep&&courseRide&&courseResult!=='missed';i++)simulation(fixedStep);
  keys.clear();hud();
  return [travel,courseResult,chapter(),save.harbourTime>0];
};
window.islandCheck=()=>{
  const press=code=>{for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:code.length>1?code:'Key'+code}));};
  const steps=duration=>{for(let i=0;i<duration/fixedStep;i++)simulation(fixedStep);};
  const dist=()=>player.position.distanceTo(bay.position);
  function check(value,message){
    if(!value)throw Error(JSON.stringify({message,travel,mode,hint:accessHint,position:player.position,distance:dist(),speed:v.length(),bisi:bisi.avatar.position,near:nearbyPerson()?.name,duty:life.duty,damage:crashes.state(homeCar)?.damage}));
  }
  reset();steps(2);hud();
  check(get('objective').textContent==='Meet Bisi','intro');
  press('F');steps(2.1);press('E');
  check(!speech.hidden&&!offer.hidden,'offer');get('withBisi').click();
  check(life.duty?.plan==='ride','choose passenger');
  press('F');steps(1.67);
  check(boarding&&bisi.avatar.parent===boarding.frame,'paired entry');
  steps(2);check(travel==='car'&&bisi.avatar.parent===player&&!people().includes(bisi),'seated');
  press('J');check(radio.name.includes('Marina'),'station change');
  function driveRoute(){
  for(let i=0;i<20/fixedStep&&life.duty;i++){
    keys.clear();
    if(!passengerExit){
      if(dist()<2.4||v.length()**2/12>dist()-2)keys.add('KeyS');
      else if(v.length()<12)keys.add('KeyW');
    }
    simulation(fixedStep);
  }
  keys.clear();steps(.5);
  }
  driveRoute();
  check(!life.duty&&!bisi.riding&&bisi.avatar.parent===scene,'trip ended');
  check(life.trust===1&&life.cash===450,'reward');
  press('G');get('tune').click();get('fill').click();
  check(life.car(0).tuned&&life.car(0).fuel===100&&life.cash===100,'upgrade');
  press('G');reset();press('F');steps(2.2);press('E');get('express').click();
  check(life.duty?.plan==='express','choose express');press('F');steps(2.2);
  check(travel==='car'&&!bisi.riding,'solo trip');
  reset();check(!life.duty&&life.cash===100&&!bay.visible,'cancel');
  press('T');
  const oldMinute=save.minute;
  document.querySelector('[data-outfit="2"]').click();
  get('rest').click();
  check(life.profile(0).outfit===2&&Math.abs(dayMinute(save.minute-oldMinute)-480)<.01,'rest and outfit');
  get('closeClock').click();
  press('F');steps(2.2);press('T');
  get('swapLead').click();check(avatar===tare&&travel==='foot','switch to Tare');
  press('T');get('swapLead').click();check(avatar===tomi,'switch back');
  press('M');check(life.districts.size>0&&streetMap.open,'map');press('M');
  reset();
  player.position.copy(broadPoint(spawn,12.4,-10.55));
  life.consume(0,300,1);
  check(atPumps()&&carCanMove(player,currentSpec().style,player.position.x,player.position.z,yaw),'forecourt');
  press('E');check(life.cash===75&&life.car(0).fuel===100,'pump');
  press('T');document.querySelector('[data-weather="showers"]').click();get('closeClock').click();
  check(weather.mode==='showers','local weather');
  reset();press('F');steps(2.2);press('E');press('Digit2');
  check(life.duty?.plan==='express','keyboard offer');
  press('F');steps(2.2);driveRoute();
  check(!life.duty&&life.cash===775&&life.trust===2,'express arrival');
  reset();press('F');steps(2.2);
  const record=traffic.find(r=>r.space&&r.style==='car')??traffic.find(r=>r.style==='car');
  sitInCar(record);press('G');get('registerCar').click();
  check(life.registration?.style==='car'&&life.cash===575,'street registration');
  get('registeredCar').click();steps(.2);
  check(currentSpec().style==='car'&&!borrowed&&carIndex===2,'drive registered car');
  return {cash:life.cash,trust:life.trust,car:life.car(0)};
};
`}));
try{
  await seedJourney(page,0,false);
  await page.goto((process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000/')+'?start=afterrain');
  await startGame(page);
  console.log(await page.evaluate(()=>window.islandCheck()));
  await page.reload();
  await startGame(page);
  assert.deepEqual(await page.evaluate(()=>window.readProfile()),[2,575,2,true,0]);
  assert.deepEqual(await page.evaluate(()=>window.checkRide()),['bicycle','finished','city',true]);
  await page.keyboard.press('m');
  await page.click('#visitQuay');
  await page.click('#clockButton');
  await page.click('#profileName');
  await page.click('#swapLead');
  assert.equal(await page.evaluate(()=>window.readProfile()[4]),1);
  await page.reload();await startGame(page);
  assert.deepEqual(await page.evaluate(()=>window.readProfile()),[0,575,2,true,1]);
  assert.deepEqual(errors,[]);
}finally{console.log(errors);await browser.close();}
