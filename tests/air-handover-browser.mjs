// Check the second ending with keyboard controls, resuming from the restored tape.
import {startGame} from './welcome.mjs';
import {chromium} from 'playwright-core';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:1024,height:600}});
const errors=[];
page.on('pageerror',e=>errors.push(e.stack));
try{
  await page.addInitScript(()=>{
    localStorage.setItem('lagos-run:foundation',JSON.stringify({version:1,minute:1110,completed:true,lead:1,checkpoint:'done'}));
    localStorage.setItem('lagos-run:island:1',JSON.stringify({district:{orders:1},story:{stage:'done'},air:{stage:'deal',active:true,asked:true}}));
  });
  const source=await readFile('public/game.js','utf8');
  await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
    window.approach=()=>{
      const point=stops.fola;
      player.position.set(point.x,quayHeight,point.z);
      quay.update(0,worldTime,save.minute,player.position);
      hud();return marketContact()?.id;
    };
    window.snapshot=()=>({air:life.air,cash:life.cash,rep:life.profile(driverId()).reputation});
  `}));
  await page.goto(process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000/');
  await startGame(page,'Ejiro');
  assert.equal(await page.evaluate(()=>window.approach()),'fola');
  const key=code=>page.keyboard.press(code);
  await key('e');await page.waitForSelector('[data-action=handover]');
  await key('Escape');await page.waitForSelector('#islandPhone',{state:'hidden'});
  const start=await page.evaluate(()=>window.snapshot());
  assert.equal(start.air.partner,null);
  await key('e');await page.waitForSelector('[data-action=handover]');
  await key('1');await page.waitForSelector('[data-action=homePin]');
  await key('2');
  const end=await page.evaluate(()=>window.snapshot());
  assert.equal(end.cash-start.cash,1000);
  assert.equal(end.rep-start.rep,-5);assert.equal(end.air.partner,'fola');
  await key('e');await page.waitForSelector('[data-action=dispatch]');
  assert.equal(await page.locator('[data-action=handover]').count(),0);
  assert.deepEqual(errors,[]);console.log('Fola handover, keyboard controls and repeat work passed.');
}finally{await browser.close();}
