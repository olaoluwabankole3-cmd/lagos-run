import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const origin=process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000';
const source=await readFile(new URL('../public/game.js',import.meta.url),'utf8');
const browser=await chromium.launch({
  executablePath:process.env.CHROMIUM??'/usr/bin/chromium',
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'],
});
try {
  const page=await browser.newPage({viewport:{width:1100,height:680}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/game.js',route=>route.fulfill({contentType:'text/javascript',body:source+`
export function verifyMovement() {
  for(let i=0;boarding&&i<600;i++)simulation(fixedStep);
  function key(code,down) {
    dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}));
  }
  function step() {
    walk(fixedStep,Number(heldKey('KeyW')),0,0,Number(heldKey('Space')));
    const pose=['root','spine03','lowerleg01L','lowerarm01L'].map(name=>
      avatar.getObjectByName(name)?.quaternion.toArray()??null);
    return {pose,motion:avatar.userData.motion,speed:v.length(),lift,xyz:player.position.toArray()};
  }
  function lane(wall) {
    const home=player.position.clone();
    for (let distance=0;distance<36;distance+=.5) {
      for (let angle=0;angle<Math.PI*2;angle+=Math.PI/12) {
        const x=home.x+Math.sin(angle)*distance,z=home.z+Math.cos(angle)*distance;
        if (!footSpaceIsFree(x,z,home.y)) continue;
        for(let heading=0;heading<Math.PI*2;heading+=Math.PI/6) {
          const span=wall?1.25:24;
          const openAt=t=>footSpaceIsFree(x-Math.sin(heading)*t,z-Math.cos(heading)*t,home.y);
          if (wall ? openAt(.75)||!openAt(.25) : !Array.from({length:97},(_,i)=>openAt(i*span/96)).every(Boolean)) continue;
          player.position.set(x,home.y,z);
          yaw=heading;
          const start=player.position.clone();
          v.set(0,0,0);
          lift=speedUp=0;
          resetFootMotion();
          return start;
        }
      }
    }
    throw new Error('Cannot find real city geometry for a movement test');
  }
  if(travel!=='foot') throw new Error('Character did not spawn on foot');
  const frames=count=>Array.from({length:count},step);
  lane(false);
  key('KeyZ',true); key('KeyZ',false);
  frames(25);
  const lowPose=avatar.userData.motion;
  const lowHead=avatar.getObjectByName('head').getWorldPosition(new T.Vector3()).y;
  key('KeyW',true);
  const sneakFrames=frames(42);
  key('KeyZ',true); key('KeyZ',false);
  const walkFrames=frames(38);
  key('KeyX',true); key('KeyX',false);
  const runFrames=frames(48);
  const standingHead=avatar.getObjectByName("head").getWorldPosition(new T.Vector3()).y;
  key('ShiftLeft',true);
  const sprintFrames=frames(43);
  key('Space',true);
  const jumpFrames=frames(Math.ceil((.15+jumpDuration+landDuration)/fixedStep));
  key('Space',false); key('ShiftLeft',false); key('KeyW',false);
  frames(45);
  key('Space',true); key('Space',false);
  const standingJump=frames(165);
  const rollStart=player.position.clone();
  key('KeyC',true); key('KeyC',false);
  const rollFrames=frames(Math.ceil((rollDuration+.2)/fixedStep));
  const rollTravel=player.position.distanceTo(rollStart);
  key('KeyL',true); key('KeyL',false);
  const descent=frames(140);
  const proneHead=avatar.getObjectByName('head').getWorldPosition(new T.Vector3()).y;
  const crawlStart=player.position.clone();
  key('KeyW',true);
  const crawlFrames=frames(145);
  const crawlTravel=player.position.distanceTo(crawlStart);
  key('KeyW',false);
  frames(60);
  key('KeyZ',true); key('KeyZ',false);
  const rising=frames(145);
  key('KeyZ',true); key('KeyZ',false);
  frames(46);
  // Reverse the transition midway, then check a single jump request
  // from fully prone waits for the stand-up before applying an impulse.
  const tap=code=>{key(code,true);key(code,false);};
  tap('KeyL');
  frames(58);
  tap('KeyL');
  const reversed=frames(100).at(-1).motion;
  tap('KeyL');
  frames(130);
  tap('Space');
  const queued=frames(286);
  const queuedLaunch=queued.findIndex(f=>f.lift>0);
  const afterLaunch=queued.at(-1).motion;
  const wallStart=lane(true);
  key('KeyL',true); key('KeyL',false);
  frames(130);
  const blockedCrawl=onFloor();
  key('KeyC',true); key('KeyC',false);
  const blockedRoll=frames(Math.ceil((rollDuration+.2)/fixedStep));
  return {reversed,queuedLaunch,afterLaunch,standingJump,descent,proneHead,crawlFrames,crawlTravel,rising,blockedCrawl,sneakFrames,lowPose,lowHead,standingHead,walkFrames,runFrames,sprintFrames,jumpFrames,rollFrames,rollTravel,
    blockedRoll,wallTravel:Math.hypot(player.position.x-wallStart.x,player.position.z-wallStart.z),
    wallSolid:!footSpaceIsFree(player.position.x,player.position.z,wallStart.y)};
}
`}));
  if(process.env.TOMI)await seedJourney(page);
  await page.goto(origin,{waitUntil:'domcontentloaded'});
  await startGame(page);
  if(process.env.TOMI) await page.keyboard.press('f');
  const result=await page.evaluate(async()=>(await import('/game.js')).verifyMovement());
  assert.equal(result.lowPose,'Crouch');
  assert.equal(result.reversed,'Idle');
  assert.ok(result.queuedLaunch>100&&result.queuedLaunch<130,result.queuedLaunch);
  assert.equal(result.afterLaunch,'Idle');
  assert.ok(result.standingHead>result.lowHead+.16);
  for(const [frames,name,min] of [
    [result.crawlFrames,'Crawl',.56],[result.sneakFrames,'Sneak',1],[result.walkFrames,'Walk',1.5],[result.runFrames,'Run',3.2],[result.sprintFrames,'Sprint',5.5],
  ]) {
    assert.ok(frames.at(-1).speed>min,name+' speed');
    assert.equal(frames.at(-1).motion,name);
    for(let joint=0;joint<4;joint++) {
      const poses=frames.slice(-15).map(frame=>frame.pose[joint]);
      assert.ok(poses.every(Boolean),name+' joint '+joint+' missing');
      assert.ok(poses.some(pose=>Math.hypot(...pose.map((value,i)=>value-poses[0][i]))>.015),
        name+' joint '+joint+' should move');
    }
  }
  assert.ok(result.jumpFrames.some(frame=>frame.motion==='Leap'&&frame.lift>.55&&frame.speed>5));
  assert.ok(result.standingJump.some(f=>f.motion==='Takeoff'&&f.lift===0));
  assert.ok(result.standingJump.some(f=>f.motion==='Jump'&&f.lift>.85));
  assert.equal(result.standingJump.at(-1).motion,'Idle');
  assert.ok(result.descent.some(f=>f.motion==='GoProne'));
  assert.equal(result.descent.at(-1).motion,'Prone');
  assert.ok(result.lowHead>result.proneHead+.5);
  assert.ok(result.crawlTravel>.55&&result.crawlTravel<.8);
  assert.ok(result.rising.some(f=>f.motion==='GoProne'));
  assert.equal(result.rising.at(-1).motion,'Crouch');
  assert.equal(result.blockedCrawl,false,'No room to lie down against a wall');
  assert.ok(result.jumpFrames.some(frame=>frame.motion==='Land'&&frame.lift===0));
  assert.ok(result.rollFrames.some(frame=>frame.motion==='Roll'&&Math.abs(frame.pose[0][3])<.48));
  assert.ok(result.rollTravel>1.8&&result.rollTravel<2.2,result.rollTravel);
  assert.ok(result.blockedRoll.some(frame=>frame.motion==='Roll'));
  assert.ok(result.wallTravel<.75 && !result.wallSolid,result.wallTravel);
  assert.equal(result.rollFrames.at(-1).motion,'Idle');
  assert.deepEqual(errors,[]);
  console.log('Animated crouch, sneak, walk, run, sprint, jump, landing, roll and crawl passed. The roll stopped at city geometry.');
} finally {
  await browser.close();
}
