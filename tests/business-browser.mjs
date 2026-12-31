import {seedJourney,startGame} from './welcome.mjs';
import {chromium} from 'playwright-core';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const touch=!!process.env.TOUCH;
const page=await browser.newPage({serviceWorkers:'block',hasTouch:touch,isMobile:touch,
  viewport:touch?{width:780,height:390}:{width:1140,height:795}});
const errors=[];
page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});
page.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,240));console.log(errors.at(-1))}});
const src=await readFile('public/game.js','utf8');
// Move between counters on an isolated save, skip background frames, and
// drive the normal game clock. All transactions use the public controls.
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:src.replace('function frame(time){','function frame(time){if(window.reading)return;')+`
window.storeVisit=(key,day,minute,render=false)=>{
  window.reading=true;
  const target=(day-life.district.property.day)*1440+minute-save.minute;
  if(target>0)elapse(target);
  const shop=key==='records';
  if(shop)player.position.set(stops.records.x,.55,stops.records.z);
  else player.position.set(key==='bakehouse'?-412:-616,.55,605.7);
  yaw=player.rotation.y=Math.PI;
  for(let i=0;i<15;i++){
    worldTime+=.04;
    growth.update(.04,worldTime,false);
    quay.update(.04,worldTime,save.minute,player.position);
  }
  followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
  hud();persist();
  if(render){
    for(let i=0;i<20;i++)district.sceneFrame(camera,.04);
    link.update(player.position,false,false,worldTime,save.minute,null,v,220);
    detailActors(camera,false,false,true);
    const day=lighting.update(save.minute,player.position,camera,false,0,0,false,null);
    weatherFx.update(.04,worldTime,weather,camera,player.position,yaw,false,0,false,day,renderer.getPixelRatio(),audioContext,true,crowd,null);
    renderer.render(scene,camera);
  }
  return [marketContact()?.id,...[0,1,2].map(i=>!!(shop?quay.employee(i):growth.employee(key,i))?.visible)];
};
`}));
const click=s=>touch?page.tap(s):page.click(s);
const act=id=>click('#islandContent [data-action="'+id+'"]');
const close=()=>click('#islandClose');
const shop=async id=>{await click('#islandButton');await act('myBusiness');await act('run-'+id)};
const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('lagos-run:island:1')));
const visit=(key='bakehouse',day=1,minute=510,render=false)=>page.evaluate(args=>window.storeVisit(...args),[key,day,minute,render]);
const talk=()=>touch?click('#touchTalk'):page.keyboard.press('e');
async function shot(name){
  const box=page.locator('#islandPhone');
  assert.ok(await box.evaluate(b=>b.open&&b.scrollWidth<=b.clientWidth+1),name+' fits');
  if(process.env.CAPTURE){
    await box.evaluate(b=>b.scrollTop=0);await page.mouse.move(1,1);
    await page.screenshot({path:'../business-'+name+(touch?'-touch':'')+'.jpg',quality:94});
  }
}
try{
  await seedJourney(page,0,true);
  await page.addInitScript(()=>{
    if(localStorage.getItem('shop-seed'))return;
    localStorage.setItem('shop-seed','true');
    localStorage.setItem('lagos-run:foundation',JSON.stringify({version:1,minute:510,completed:true,checkpoint:'done',lead:0,quay:true}));
    localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:13000,district:{development:{bakehouse:{built:1480,stock:4},showroom:{built:1930,stock:10}}}}));
  });
  await page.goto('http://localhost:3000/');await startGame(page);await visit('bakehouse',1,512,true);
  await click('#islandButton');await act('myBusiness');await act('lot-bakehouse');
  await act('reviewBuy');await act('confirm-buy');await act('manageShop');
  await act('employees');await act('applicant-0');await shot('interview');await act('opening');await act('offer-2');
  await act('employee-0');await act('train');await shot('employee');
  await close();
  assert.deepEqual(await visit(),['bakehouse',true,false,false]);
  await talk();await act('speak-0');await visit('bakehouse',1,512,true);await shot('counter');
  await act('staff-thanks');await close();
  assert.equal((await read()).district.property.accounts.bakehouse.business.staff[0].morale,82);
  console.log('Purchase, hire, training, rota and in-person check-in passed');
  assert.deepEqual(await visit('bakehouse',1,840),['bakehouse',false,false,false]);
  await shop('bakehouse');await act('customers');await shot('feedback');
  const first=page.locator('[data-action^="call-"]').first();
  await click('[data-action="'+await first.getAttribute('data-action')+'"]');await close();
  await shop('bakehouse');await act('inventory');await act('replenish');await act('supply-2');await shot('stock');
  await act('setPrices');await act('price-2');await close();
  await visit('bakehouse',2,630);
  await shop('bakehouse');await act('wages');await shot('payroll');
  await act('payReview');await act('payNow');await close();
  const paid=(await read()).district.property.accounts.bakehouse.business.staff[0];
  assert.ok(paid.paid>0);assert.equal(paid.earned,0);
  await visit('bakehouse',6,720);
  await shop('bakehouse');await shot('dashboard');await act('accounts');await shot('profit');await act('report-5');await shot('close');await close();
  const saved=await read();
  const b=saved.district.property.accounts.bakehouse.business;
  assert.ok(b.days[0].paid>0&&b.days.length===5);
  assert.equal(b.pricing,2);assert.equal(b.supply,2);
  await page.reload();await startGame(page);await visit('bakehouse',6,720);
  assert.deepEqual((await read()).district.property.accounts.bakehouse.business,b);
  for(const [key,rate] of [['records',3],['showroom',4]]){
    await click('#islandButton');await act('myBusiness');await act('businessMarket');
    await act('lot-'+key);await act('reviewBuy');await act('confirm-buy');await act('manageShop');
    await act('employees');await act('applicant-0');await act('opening');await act('offer-'+rate);await close();
    assert.deepEqual(await visit(key,6,730),[key,true,false,false]);
    await talk();await act('speak-0');await visit(key,6,730,true);await shot(key);
    await act('staff-thanks');await close();
    assert.equal((await read()).district.property.accounts[key].business.staff[0].morale,74);
  }
  assert.deepEqual(await visit('records',6,975),['records',false,false,false]);
  assert.deepEqual(await visit('showroom',6,975),['showroom',false,false,false]);
  await click('#islandButton');await act('myBusiness');await shot('shops');
  console.log('All three on-site employees, shift ends and shop switching passed');
  assert.deepEqual(errors,[]);
  console.log('Complaints, deliveries, prices, manual wages, Friday payroll, statement and reload passed',touch?'touch':'desktop');
}catch(e){
  console.log((await page.locator('#islandPhone').textContent()).slice(0,600));throw e;
}finally{await browser.close()}
