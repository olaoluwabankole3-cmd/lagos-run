import {startGame} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({serviceWorkers:'block',viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
const steps=duration=>{for(let i=0;i<duration/fixedStep;i++)simulation(fixedStep);};
function walkTo(x,z){
  x+=centerX;z+=shoreZ;
  const p=player.position;
  yaw=Math.atan2(p.x-x,p.z-z);lookYaw=0;
  keys.add('KeyW');
  let i=0;
  while(Math.hypot(p.x-x,p.z-z)>.32&&i++<36/fixedStep)simulation(fixedStep);
  keys.clear();steps(.45);
  if(Math.hypot(p.x-x,p.z-z)>.86)throw Error(JSON.stringify({p,x,z}));
}
window.talkTime=()=>[avatar.userData.face?.track?.time,Array.from(avatar.userData.face?.mouth.value??[])];window.readRun=()=>({story:life.air,minute:save.minute,cash:life.cash,mode,stage:wanted.s.stage,heat,pos:player.position,crew:party.status(),contact:marketContact()?.id,objective:get('objective').textContent});
window.walkRoute=points=>{if(district.dialog.open)district.dialog.close();for(const point of points)walkTo(...point);hud();return window.readRun()};
`}));
const url=process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000/';

const tap=id=>page.tap('[data-action="'+id+'"]',{timeout:8000});
async function visit(id,...points){
  const state=await page.evaluate(points=>window.walkRoute(points),points);
  console.log(id,state.contact,state.story.stage,state.cash,state.objective);
  assert.equal(state.contact,id);
  await page.tap('#touchTalk',{timeout:8000});
}
async function capture(name){
  if(!process.env.CAPTURE)return;
  await page.waitForTimeout(450);
  await page.screenshot({path:process.env.CAPTURE+'/'+name+'.jpg',quality:93});
}
try{
  await page.addInitScript(()=>{
    if(localStorage.getItem('lagos-run:foundation'))return;
    localStorage.setItem('lagos:display',JSON.stringify({quality:'low'}));
    localStorage.setItem('lagos-run:foundation',JSON.stringify({version:1,minute:990,completed:true,checkpoint:'done',lead:1,quay:true}));
    localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:-250,district:{orders:1},story:{stage:'done',choice:'share'}}));
  });
  await page.goto(url);await startGame(page,'Kola');
  await page.tap('#islandButton');await tap('journal');await tap('trackAir');
  await page.reload();await startGame(page,'Kola');
  await visit('fola',[0,13.6],[-28.1,13.6],[-28.1,29],[-25.6,29]);
  await capture('fola');
  await tap('pressFola');
  await page.waitForFunction(()=>window.talkTime()[0]>0 && window.talkTime()[1][0]>.1);
  await capture('player');
  await tap('negotiate');
  const [time,shape]=await page.evaluate(()=>window.talkTime());
  assert.equal(time,undefined);
  assert.deepEqual(shape,[0,0,0,0]);
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
