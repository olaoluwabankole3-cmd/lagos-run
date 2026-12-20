import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import WebSocket from 'ws';
import {once} from 'node:events';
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
  while(Math.hypot(p.x-x,p.z-z)>.32&&i++<18/fixedStep)simulation(fixedStep);
  keys.clear();steps(.45);
  if(Math.hypot(p.x-x,p.z-z)>.86)throw Error(JSON.stringify({p,x,z}));
}
window.readRun=()=>({story:life.story,cash:life.cash,mode,stage:wanted.s.stage,heat,pos:player.position,crew:party.status(),contact:marketContact()?.id,objective:get('objective').textContent});
window.walkRoute=points=>{if(district.dialog.open)district.dialog.close();for(const point of points)walkTo(...point);hud();return window.readRun()};
window.returnForSales=()=>{
  get('islandButton').click();
  const choose=id=>get('islandContent').querySelector('[data-action='+id+']').click();
  choose('journal');choose('stallPin');
  openStreetMap();get('storyGo').click();
  if(district.pin!=='stall'||marketContact()?.dock!==0)throw Error('lost stall pin');
  talk();choose('board');steps(21);
  if(!district.local()||district.guide()!==stops.stall)throw Error('missing destination');
};
window.tryPatrol=()=>{reset();chase();chase();chase();steps(.25);hud();return window.readRun()};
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
async function print(){
  await tap('print');
  if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/print.jpg'});
  await page.evaluate(()=>new Promise(resolve=>{
    function tick(){
      const b=document.querySelector('[data-action=stamp]');
      if(!b)return resolve();
      const x=parseFloat(document.querySelector('.trackDye b').style.left);
      const band=parseFloat(document.querySelector('.trackDye i').style.left);
      if(x>band&&x<band+25)b.click();
      requestAnimationFrame(tick);
    }
    tick();
  }));
}
let peer;
try{
  await seedJourney(page,0,true);
  await page.addInitScript(()=>localStorage.setItem('lagos:display',JSON.stringify({quality:'low'})));
  await page.goto(url);
  await startGame(page);
  await visit('kitchen',[0,25]);await tap('accept');
  await visit('catch',[0,10],[8,5.4]);await tap('collect');
  await visit('kitchen',[0,10],[0,25]);await tap('deliver');await tap('invitation');await tap('trackStory');
  await visit('bank',[0,15],[-15,15],[-15,25]);await tap('ledger');
  await visit('catch',[-15,15],[0,10],[8,5.4]);await tap('receipt');
  await visit('kitchen',[0,10],[0,25]);await tap('share');
  await visit('bank',[0,15],[-15,15],[-15,25]);await tap('settle');
  await visit('cloth',[-15,15],[15,15],[15,25]);await print();
  assert.equal((await read()).story.stage,'menu');
  await visit('kitchen',[15,15],[0,15],[0,25]);await tap('menu');
  await visit('stall',[0,10],[-9,5.4]);await tap('launch');await tap('buyStall');await tap('paint1');
  await visit('cloth',[0,10],[15,15],[15,25]);await print();
  const before=await read();assert.equal(before.story.till,65);
  await page.reload();await startGame(page);
  const after=await read();assert.deepEqual(before.story,after.story);
  assert.equal(after.story.finish,1);assert.equal(after.cash,before.cash);
  await page.evaluate(()=>window.returnForSales());
  await visit('stall',[0,10],[-9,5.4]);await tap('collectSales');
  const collected=await read();assert.equal(collected.cash,after.cash+65);assert.equal(collected.story.till,0);
  await page.tap('#islandClose');
  await page.tap('#islandButton');await tap('journal');await tap('bonds');
  if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/bonds.jpg'});
  await page.tap('#islandBack');await tap('party');await tap('hostCrew');
  const code=await page.locator('.joinCode').innerText({timeout:5000});
  const address=new URL('/input?role=crew&join='+code,url);
  peer=new WebSocket(address);
  const [packet]=await once(peer,'message');assert.equal(JSON.parse(packet).type,'joined');
  const [pose]=await once(peer,'message');assert.equal(JSON.parse(pose).name,'Ada');
  peer.send(JSON.stringify({name:'Bayo',x:collected.pos.x+4,y:collected.pos.y,z:collected.pos.z,yaw:1,travel:'foot',lead:1}));
  await page.waitForFunction(()=>window.readRun().crew.includes('Bayo'),null,{timeout:5000});
  await page.waitForTimeout(550);
  await tap('leaveCrew');await page.tap('#islandClose');
  const patrol=await page.evaluate(()=>window.tryPatrol());
  assert.equal(patrol.heat,3);await page.tap('#islandButton');await tap('surrender');
  const fine=await read();assert.equal(fine.mode,'caught');assert.equal(fine.cash,collected.cash-75);
  assert.deepEqual(errors,[]);console.log('Phase 2 OK',fine);
}finally{
  if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/last.jpg'}).catch(()=>{});
  peer?.terminate();await browser.close();
}
