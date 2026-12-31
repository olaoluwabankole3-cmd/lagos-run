import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({serviceWorkers:'block',viewport:{width:858,height:505}}),errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.stageCheck=part=>{
  function check(value,msg){
    if(!value)throw Error(JSON.stringify({msg,pos:player.position,mode,travel,stage:marinaJob.step,id:chapter(),prompt:get('guideKey').textContent,hint:get('actionHint').textContent,rate:v.length()}));
  }
  const hold=(code,time,until=()=>false)=>{
    if(code)keys.add('Key'+code);
    for(let i=0;i<time/fixedStep&&!until();i++)simulation(fixedStep);
    keys.clear();hud();
  };
  const press=code=>{for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'Key'+code}));hud();};
  hud();
  if(part==='start'){
    check(chapter()==='dispatch'&&marinaJob.step==='talk'&&travel==='foot','first job');
    check(get('detail').textContent.includes('Adé')&&get('guideKey').textContent.includes('Walk'),'tutorial');
    hold('W',4,()=>nearbyPerson()===trial.guide);hold('',.25);
    press('E');check(marinaJob.step==='papers'&&get('dialogue').textContent.includes('Adé'),'met Kemi');
    press('E');check(marinaJob.step==='car','papers collected');
  }
  if(part==='drive'){
    check(marinaJob.step==='car'&&travel==='foot','checkpoint');
    press('F');hold('',3.2);check(marinaJob.step==='bridge'&&travel==='car','enter');
    hold('W',7,()=>player.position.distanceTo(trial.finish)<7.5);
    hold('S',2,()=>save.completed);
    if(!save.completed&&player.position.distanceTo(trial.finish)>2.7){
      hold('W',3,()=>player.position.distanceTo(trial.finish)<2.5);
      hold('S',2,()=>save.completed);
    }
    check(save.completed&&life.cash===250&&chapter()==='market'&&!marinaJob.step,'car delivered');
    press('M');check(get('storyTitle').textContent.includes('Fresh catch'),'next mission on map');
    get('storyGo').click();press('E');get('islandContent').querySelector('[data-action=board]')?.click();
    check(crossing,'embark');hold('',21);check(district.local()&&save.quay&&get('objective').textContent==='Find Sade','new district');
  }
  if(part==='resume')check(district.local()&&life.cash===250&&chapter()==='market','market checkpoint');
  return {part,id:chapter(),stage:marinaJob.step,objective:get('objective').textContent};
};
`}));
try{
  const base=process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000/';
  await page.goto(base+'?start=quay');
  await page.waitForSelector('#start:enabled',{timeout:60000});
  assert.equal(await page.locator('#intro form button').count(),1);
  assert.equal(await page.locator('#start').textContent(),'Start game');
  await page.fill('#playerName','   ');await page.click('#start');
  assert.ok(await page.locator('#intro').isVisible());
  await page.fill('#playerName','Adé');await page.press('#playerName','Enter');
  for(const step of ['start','drive','resume']){
    if(step!=='start'){
      await page.goto(base+'?start=afterrain&step='+step);
      await page.waitForSelector('#start:enabled',{timeout:60000});
      assert.equal(await page.locator('#start').textContent(),'Continue');
      assert.equal(await page.inputValue('#playerName'),'Adé');
      await page.click('#start');
    }
    console.log(await page.evaluate(step=>window.stageCheck(step),step));
  }
  assert.deepEqual(errors,[]);
}finally{console.log(errors);await browser.close();}
