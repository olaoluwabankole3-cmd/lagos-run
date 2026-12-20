import {startGame} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:800,height:480}}),errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,260));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.checkDispatch=()=>{
  const step=seconds=>{for(let i=0;i<seconds/fixedStep;i++)simulation(fixedStep)};
  const check=(test,label)=>{if(!test)throw Error(label+' '+JSON.stringify({mode,heat,units:police.map(u=>[u.car.visible,u.beat?.travel,u.actualSpeed]),pending:desk.pending,notice:notice.textContent}))};
  reset();worldTime=0;resumePatrol=0;
  step(.25);
  const start=police.filter(u=>u.beat).map(u=>u.car.position.clone());
  step(3);
  check(start.length===2&&start.some((p,i)=>p.distanceTo(police[i].car.position)>3),'roaming patrols');
  check(heat===0&&mode==='free','peaceful patrol');
  const location=crowd.find(p=>p.role==='vendor').avatar.position.clone();
  streetIncident(location,'crash');
  check(desk.pending===1&&!notice.hidden,'no witness');
  const caller=notice.textContent;
  openStreetMap();
  check(get('storyGo').hidden&&get('visitBroad').disabled,'pending travel lock');
  streetMap.close();retryCheckpoint();check(desk.pending===1,'premature reset');
  for(const u of police)if(u.beat)u.car.position.x+=240;
  step(.5);check(heat===0&&crowd.some(p=>p.mind.activity==='reporting'),'call in progress');
  step(2);check(heat===1&&mode==='chase','delayed response');
  const units=police.filter(u=>u.car.visible).length;
  check(units>=3&&police.some(u=>u.car.visible&&u.car.position.distanceTo(location)<65),'no nearby response');
  check(police.every(u=>!u.beat),'patrol still following normal route');
  chase(2);step(.2);check(heat===3&&helicopter.visible,'air support');
  chase(2);step(.2);check(heat===5&&get('phase').textContent.includes('★★★★★'),'five stars');
  endPursuit(true);check(mode==='caught'&&!helicopter.visible&&heat===0,'surrender');
  reset();step(.5);check(police.some(u=>u.beat)&&notice.hidden,'patrol restart');
  return {caller,units};
};
`}));
try{
  await page.goto('http://localhost:3000/');
  await startGame(page);
  console.log(await page.evaluate(()=>window.checkDispatch()));
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
