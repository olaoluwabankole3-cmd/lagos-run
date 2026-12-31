import {chromium} from 'playwright-core';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {seedJourney,startGame} from './welcome.mjs';

const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const touch=!!process.env.TOUCH;
const page=await browser.newPage({serviceWorkers:'block',hasTouch:touch,isMobile:touch,
  viewport:touch?{width:780,height:390}:{width:1140,height:780}});
const errors=[];
page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});
page.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,300));console.log(errors.at(-1))}});
const source=await readFile('public/game.js','utf8');
// The test harness only positions the player, advances game time and skips
// background draws. All job actions use the ordinary game controls.
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace('function frame(time){','function frame(time){if(window.pauseRender)return;')+`
window.staffVisit=key=>{
  const p=stops[key];
  player.position.set(p.x,.55,p.z);yaw=player.rotation.y=Math.PI;
  quay.update(0,worldTime,save.minute,player.position);
  followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);hud();
  return [marketContact()?.id,workSite()];
};
window.staffWait=n=>{elapse(1440*n-save.minute+570);persist();quay.update(0,worldTime,save.minute,player.position);hud()};
window.staffState=()=>({pin:district.pin,day:orders.day,minute:save.minute,career:life.district.career,savings:life.district.savings});
`}));
const click=s=>touch?page.tap(s):page.click(s);
const act=key=>click('#islandContent [data-action="'+key+'"]');
const phone=async()=>{await click('#islandButton');await act('careers')};
const close=()=>click('#islandClose');
const state=()=>page.evaluate(()=>window.staffState());
const visit=async key=>{
  assert.deepEqual(await page.evaluate(k=>window.staffVisit(k),key),[key,key]);
  if(touch)await click('#touchTalk');else await page.keyboard.press('e');
};
const days=n=>page.evaluate(n=>window.staffWait(n),n);
async function shot(name){
  const box=page.locator('#islandPhone');
  assert.ok(await box.evaluate(b=>b.open&&b.scrollWidth<=b.clientWidth+1),name+' fits');
  if(process.env.CAPTURE){
    await box.evaluate(b=>b.scrollTop=0);
    await page.mouse.move(1,1);
    await page.waitForTimeout(550);
    await page.screenshot({path:'../career-'+name+(touch?'-touch':'')+'.jpg',quality:94});
  }
}
try{
  await seedJourney(page,0,true);
  await page.goto('http://localhost:3000/');
  await startGame(page);
  await phone();await shot('vacancies');
  await act('vacancy-cloth');await act('applyWork');
  await act('answer-1');await act('answer-2');
  assert.equal((await state()).career.application,null);
  await act('vacancy-cloth');
  assert.ok(await page.isDisabled('[data-action=applyWork]'));
  await close();await days(2);
  await visit('cloth');await act('staffDesk');await act('applyWork');
  await shot('interview');
  await act('answer-0');await act('answer-0');await shot('offer');
  await act('acceptWork');await shot('contract');
  console.log('Interview, feedback and offer passed');
  for(let i=0;i<3;i++){
    if(i){await days(1);await visit('cloth');await act('staffDesk')}
    await act('clockIn');
    if(!i)await shot('team');
    await act('help');await act('toFloor');
    assert.equal((await state()).pin,'dyeRack');
    await visit('dyeRack');
    if(!i)await shot('ticket');
    const signs=await page.locator('.printTicket b').allTextContents();
    assert.equal(signs.length,3);
    for(const symbol of signs)await act('stamp-'+['◇','☼','≋'].indexOf(symbol));
    await act('toBoss');
    assert.equal((await state()).pin,'cloth');
    await visit('cloth');await act('staffDesk');
    await act('own');
    if(!i){
      await shot('shift');await act('team');await shot('relationships');
      await page.evaluate(()=>window.pauseRender=true);
    }
    assert.equal((await state()).career.earned.length,i+1);
    await close();
  }
  await phone();await act('review');await shot('promotion');
  await act('promotionTalk');await act('takePromotion');
  assert.equal((await state()).career.job.level,1);
  await close();await days(1);
  await phone();await act('payslips');await act('slip-0');await shot('salary');
  const paid=await state();
  assert.equal(paid.savings,435);
  await close();
  console.log('Three shifts, teamwork, promotion and payday passed');
  await page.reload();await startGame(page);
  assert.deepEqual((await state()).career,paid.career);
  await days(3);await phone();assert.equal((await state()).career.job.strikes,1);await close();
  await days(1);await phone();await shot('warning');
  await act('checkInTalk');await shot('meeting');await act('support');
  assert.equal((await state()).career.job.strikes,2);
  assert.match((await state()).career.files.cloth.memory,/opening list/);
  await close();
  await days(1);await phone();await act('workRecord');await shot('record');
  const lost=await state();
  assert.equal(lost.career.job,null);
  assert.ok(lost.savings>=435);
  assert.equal(lost.career.files.cloth.dismissals,1);
  assert.deepEqual(errors,[]);
  console.log('Persistence, warnings and dismissal passed',touch?'touch':'desktop');
}catch(e){
  console.log((await page.locator('#islandPhone').textContent()).slice(0,640));
  console.log(await state().catch(()=>null));
  throw e;
}finally{await browser.close()}
