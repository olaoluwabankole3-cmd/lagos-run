import {startGame} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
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
window.readRun=()=>({story:life.air,minute:save.minute,cash:life.cash,mode,stage:wanted.s.stage,heat,pos:player.position,crew:party.status(),contact:marketContact()?.id,objective:get('objective').textContent});
window.walkRoute=points=>{if(district.dialog.open)district.dialog.close();for(const point of points)walkTo(...point);hud();return window.readRun()};
`}));
const url=process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000/';
const read=()=>page.evaluate(()=>window.readRun());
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
    localStorage.setItem('lagos-run:foundation',JSON.stringify({version:1,minute:990,completed:true,checkpoint:'done',lead:0,quay:true}));
    localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:-250,district:{orders:1},story:{stage:'done',choice:'share'}}));
  });
  await page.goto(url);await startGame(page,'Kola');
  await page.tap('#islandButton');await tap('journal');await tap('trackAir');
  await page.reload();await startGame(page,'Kola');
  await visit('fola',[0,13.6],[-28.1,13.6],[-28.1,29],[-25.6,29]);
  await capture('fola');await tap('pressFola');await capture('player');await tap('negotiate');await tap('continueAir');
  await visit('efe',[-22.95,29],[-22.95,33.2],[0,33.2],[22.95,33.2],[22.95,29],[25.6,29]);
  await capture('efe');await tap('hearEfe');await tap('getReel');await tap('continueAir');
  const toDesk=[[22.95,29],[22.95,33.2],[0,33.2],[0,37]];
  await visit('studio',...toDesk);
  await tap('clip0');await tap('clip2');await tap('clip1');
  assert.equal((await read()).story.stage,'mix');
  await capture('desk');
  for(const n of [2,0,1])await tap('clip'+n);
  await tap('chooseAir');assert.equal((await read()).story.stage,'air');
  await visit('efe',[0,33.2],[22.95,33.2],[22.95,29],[25.6,29]);
  await tap('handover');assert.equal((await read()).cash,700);
  await tap('continueAir');
  await visit('efe');await tap('dispatch');
  await visit('studio',...toDesk);assert.equal((await read()).cash,800);
  await tap('continueAir');
  await visit('flat',[0,33.2],[-18.2,33.2],[-18.2,38.6]);
  await tap('buyFlat');await tap('continueAir');
  await visit('inside',[-18.2,45]);
  await tap('paintHome2');await tap('spawn');
  const t=(await read()).minute;
  await tap('rest');assert.equal((await read()).minute,(t+480)%1440);
  await tap('continueAir');await capture('home');
  await page.reload();await startGame(page,'Kola');
  const after=await read();console.log(after);
  assert.equal(after.contact,'inside');assert.equal(after.cash,150);
  assert.equal(after.story.palette,2);assert.equal(after.story.partner,'efe');
  await page.evaluate(()=>window.walkRoute([[-18.2,38]]));await capture('door');
  assert.deepEqual(errors,[]);
}finally{await capture('last');await browser.close();}
