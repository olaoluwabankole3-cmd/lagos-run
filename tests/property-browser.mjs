import {seedJourney,startGame} from './welcome.mjs';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const touch=!!process.env.TOUCH;
const page=await browser.newPage({serviceWorkers:'block',hasTouch:touch,isMobile:touch,
  viewport:touch?{width:780,height:390}:{width:1160,height:795}});
const errors=[];
page.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,280));errors.push(m.text().slice(0,140))}});
page.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
const click=selector=>touch?page.tap(selector):page.click(selector);
const act=id=>click('#islandContent [data-action="'+id+'"]');
const close=()=>click('#islandClose');
async function inspect(name){
  assert.ok(await page.locator('#islandPhone').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
  if(process.env.CAPTURE){
    await page.locator('#islandPhone').evaluate(d=>d.scrollTop=0);
    await page.mouse.move(1,1);
    await page.screenshot({path:'../property-'+name+(touch?'-touch':'')+'.jpg',quality:94});
  }
}
const market=async()=>{await click('#islandButton');await act('property')};
async function days(n){
  await click('#clockButton');
  for(let i=0;i<n;i++)await click('#nextWorkday');
  await click('#closeClock');
}
const read=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('lagos-run:island:1')));
try{
  await seedJourney(page,0,true);
  await page.addInitScript(()=>{
    if(!localStorage.getItem('estate-seed')){
      localStorage.setItem('estate-seed','true');
      localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:11000}));
    }
  });
  await page.goto('http://localhost:3000/');
  await startGame(page);
  await market();await act('lot-flatML0');await act('reviewBuy');await act('cancelProperty');
  assert.equal((await read()).balance,11000);
  await act('reviewBuy');await act('confirm-buy');
  assert.equal((await read()).balance,9750);
  await act('lease');await act('quick');await close();
  await days(2);await market();await act('lot-flatML0');
  let d=await read();
  const home=d.district.property.accounts.flatML0;
  assert.ok(home.left===6&&home.balance>0);
  await inspect('lease');await act('collectIncome');
  assert.equal((await read()).balance,d.balance+home.balance);
  assert.equal(await page.locator('[data-action="collectIncome"]').count(),0);
  await act('renew');await close();
  console.log('Purchase, move-in, rent and notice passed');
  await days(4);await market();await act('tab-Homes');await inspect('market');
  await act('tab-Businesses');await act('lot-bakehouse');await act('reviewBuy');await act('confirm-buy');
  await act('staff');await act('full');await act('express');await close();
  await days(1);await market();await act('lot-bakehouse');await inspect('business');
  d=await read();
  const branch=d.district.property.accounts.bakehouse;
  assert.ok(branch.net>0&&branch.team===2);
  await act('statement');await inspect('statement');await act('backDetails');
  await act('collectIncome');await close();
  const saved=await read();
  await page.reload();await startGame(page);
  const reloaded=await read();
  assert.equal(reloaded.balance,saved.balance);
  assert.deepEqual(reloaded.district.property.accounts,saved.district.property.accounts);
  await days(1);await market();await inspect('owned');await act('lot-flatML0');
  await act('repair');await act('confirm-repair');
  await act('improve');await act('confirm-improve');
  await act('reviewSale');await inspect('sale');await act('confirm-sell');
  const final=await read();
  assert.ok(!final.district.mainland.owned.includes('flatML0'));
  assert.equal(final.district.property.accounts.flatML0,undefined);
  assert.ok(final.balance>saved.balance);
  assert.deepEqual(errors,[]);
  console.log('Staffing, express delivery, profit, reload, repairs and sale passed',touch?'touch':'desktop');
}finally{await browser.close()}
