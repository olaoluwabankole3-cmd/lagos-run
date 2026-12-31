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
    await page.screenshot({path:'../bank-'+name+(touch?'-touch':'')+'.jpg',quality:94});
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
    if(!localStorage.getItem('bank-seed')){
      localStorage.setItem('bank-seed','true');
      localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:1200}));
    }
  });
  await page.goto('http://localhost:3000/');
  await startGame(page);
  const bank=async()=>{await click('#islandButton');await act('bank')};
  const state=async()=>(await read()).district.bank;
  await bank();await act('transfer');
  await page.fill('#bankAmount','');
  await page.locator('#bankAmount').pressSequentially('150');
  assert.equal(await page.inputValue('#bankAmount'),'150');
  await act('confirmTransfer');
  assert.equal((await read()).balance,1050);
  await act('apply');await act('amount-700');
  assert.ok(await page.isDisabled('[data-action=reviewLoan]'));
  await act('amount-200');await act('reviewLoan');await act('cancelLoan');
  assert.equal((await state()).loans.length,0);
  await act('mortgages');await act('lot-flatML0');await act('finance');
  await inspect('quote');await act('schedule');
  assert.equal(await page.locator('.bankTable tbody tr').count(),10);
  await inspect('plan');await act('backTerms');await act('reviewLoan');
  await act('autopay-true');await inspect('agreement');await act('signLoan');
  const first=(await state()).loans[0];
  assert.ok(first.auto&&first.home==='flatML0');
  assert.equal((await read()).balance,800);
  await act('backBank');await inspect('home');await close();
  console.log('Transfer, refusal, cancellation, schedule and mortgage signed');
  await days(7);await market();await act('lot-flatML0');await act('manageMortgage');
  assert.equal((await state()).loans[0].paid,first.instalment);
  await act('toggleAuto');await act('repay');
  await page.fill('#bankAmount','35');await act('confirmTransfer');
  assert.equal((await read()).balance,765);
  await act('backBank');await act('credit');await inspect('score');await close();
  const saved=await state();
  await page.reload();await startGame(page);
  assert.deepEqual(await state(),saved);
  console.log('Autopay, partial payment and reload passed');
  await days(7);
  await click('#clockButton');await click('#bankNotice');await act('debt-1');
  await act('extend');await act('confirmExtend');
  assert.equal((await state()).loans[0].next,22);
  await close();await days(14);
  await bank();await act('debt-1');await inspect('notice');
  assert.match(await page.textContent('#islandContent'),/Final notice.*day 36/);
  assert.equal(await page.locator('[data-action=extend]').count(),0);
  await close();await days(6);
  await click('#clockButton');
  assert.match(await page.textContent('#nextWorkday'),/Risk losing Sabo Court/);
  await click('#nextWorkday');await click('#closeClock');
  assert.equal((await state()).loans.length,0);
  assert.ok((await state()).holds.flatML0);
  await bank();await act('ledger');await inspect('auction');
  await close();await market();await act('lot-flatML0');await inspect('held');
  assert.equal(await page.locator('[data-action=finance]').count(),0);
  await close();await bank();
  await act('apply');await act('amount-200');
  assert.match(await page.textContent('#islandContent'),/Rebuild your credit/);
  assert.ok(await page.isDisabled('[data-action=reviewLoan]'));
  await close();
  await days(14);
  assert.ok((await state()).score>=530);
  await bank();await act('apply');await act('amount-200');await act('reviewLoan');await act('signLoan');
  assert.equal((await read()).balance,965);
  await act('repay');await act('source-savings');await act('confirmTransfer');
  assert.equal((await state()).loans.length,0);
  assert.equal((await read()).balance,965);
  assert.deepEqual(errors,[]);
  console.log('Rescheduling, final warning, bank sale, credit recovery and personal loan payoff passed',touch?'touch':'desktop');
}finally{await browser.close()}
