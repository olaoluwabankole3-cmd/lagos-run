import {startGame,seedJourney} from './welcome.mjs';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:640,height:360}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
const wait=async fn=>{for(let i=0;i<14;i++){if(await page.evaluate(fn))return;await page.evaluate(()=>window.advanceTraffic(.25))}throw Error(String(fn))};
const capture=async name=>{if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/'+name+'.jpg'})};
try{
  await seedJourney(page,0,false);
  const src=await readFile('public/game.js','utf8');
  await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:src.replace('const trafficTrial=false;', 'const trafficTrial=true;')+'\nwindow.advanceTraffic=(seconds)=>{for(let i=0;i<seconds/fixedStep;i++)simulation(fixedStep);hud()}'}));
  await page.goto((process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000')+'/?start=traffic',{waitUntil:'domcontentloaded'});
  await startGame(page);
  await page.evaluate(()=>window.advanceTraffic(3));
  await wait(()=>document.querySelector('#actionHint').textContent.includes('Take over Toyota'));
  await capture('street');
  await page.keyboard.press('f');
  await page.evaluate(()=>window.advanceTraffic(.2));
  await wait(()=>document.querySelector('#actionHint').textContent.includes('Taking over'));
  await page.evaluate(()=>window.advanceTraffic(4));
  await wait(()=>document.querySelector('#rideMode').textContent==='Toyota Camry LE');
  await capture('driving');
  await page.keyboard.down('w');
  await page.evaluate(()=>window.advanceTraffic(.85));
  await wait(()=>Number(document.querySelector('#speed').textContent)>7);
  await page.keyboard.up('w');
  await page.keyboard.down('s');
  await page.evaluate(()=>window.advanceTraffic(.4));
  await wait(()=>Number(document.querySelector('#speed').textContent)<4);
  await page.keyboard.up('s');
  await page.evaluate(()=>window.advanceTraffic(.2));
  await page.keyboard.press('f');
  await page.evaluate(()=>window.advanceTraffic(.2));
  await wait(()=>document.querySelector('#rideMode').textContent==='On foot');
  await page.keyboard.press('r');
  // If the takeover triggered a pursuit, R first surrenders and then retries.
  if(await page.locator('#phase').textContent()==='SURRENDERED')await page.keyboard.press('r');
  await page.evaluate(()=>window.advanceTraffic(3));
  await wait(()=>document.querySelector('#actionHint').textContent.includes('Take over Toyota'));
  assert.deepEqual(errors,[]);
  console.log('Verified live traffic, F takeover, accelerate, brake, exit and reset');
}catch(e){
  console.log(errors,await page.locator('#rideMode').innerText(),await page.locator('#actionHint').innerText());
  await capture('fail');throw e;
}finally{await browser.close();}
