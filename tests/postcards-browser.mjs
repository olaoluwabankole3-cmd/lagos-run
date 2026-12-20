import {startGame} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const origin=process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000';
const source=await readFile(new URL('../public/game.js',import.meta.url),'utf8');
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try {
  const errors=[];
  const page=await browser.newPage({viewport:{width:1050,height:628},acceptDownloads:true});
  page.on('pageerror',e=>{errors.push(e.message);console.warn(e.message);});
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text().slice(0,360));});
  await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
    export function boardBoat(){
      reset(true);
      player.position.set(-451.7,bridgeDeckHeight,211.8);
      exchangeVehicle();
      return travel;
    }
    export function photoState(){
      return {time:worldTime,active:photoMode,count:album.count,cash:album.payout};
    }
  `}));
  const shot=async name=>{
    if(process.env.SCREENSHOT_DIR) await page.screenshot({path:process.env.SCREENSHOT_DIR+'/lagos-'+name+'.jpg',quality:94});
  };
  await page.goto(origin);
  await page.locator('#start:enabled').waitFor({timeout:55000});
  await page.click('#openDisplay');
  await page.selectOption('#graphicsQuality','low');
  await page.click('#saveDisplay');
  await startGame(page);
  await page.evaluate(async()=>{window.check=await import('/game.js');});
  const state=()=>page.evaluate(()=>window.check.photoState());
  async function capture(name,index){
    await page.keyboard.press('b');
    await page.waitForSelector('#photoTools:visible');
    const before=await state();
    assert.ok(before.active);
    await page.evaluate(async()=>{for(let i=0;i<8;i++) await new Promise(requestAnimationFrame);});
    const file=page.waitForEvent('download');
    await page.click('#savePhoto');
    const capture=await file;
    const png=await readFile(await capture.path());
    assert.ok(png.length>30000);
    if(process.env.SCREENSHOT_DIR) await capture.saveAs(process.env.SCREENSHOT_DIR+'/lagos-'+name+'.png');
    const after=await state();
    assert.equal(before.time,after.time);
    assert.equal(after.count,index);
    console.log(name,png.length,after);
    if(index===3) {
      await page.click('#openAlbum');
      await shot('album');
      assert.equal(await page.locator('#postcards img').count(),3);
      await page.click('#closeAlbum');
    }
    await page.keyboard.press('Escape');
    assert.equal((await state()).active,false);
  }
  await capture('face',1);
  await page.keyboard.press('z');
  await page.waitForTimeout(1300);
  await shot('sneak');
  await page.keyboard.press('m');
  await page.click('#visitBroad');
  await capture('broad',2);
  assert.equal(await page.evaluate(()=>window.check.boardBoat()),'boat');
  await capture('lagoon',3);
  assert.equal((await state()).cash,500);
  await page.reload();
  await startGame(page);
  await page.click('#clockButton');
  assert.equal(await page.locator('#walletReadout').textContent(),'₦500');
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
