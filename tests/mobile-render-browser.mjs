import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:740,height:360},deviceScaleFactor:2});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,300));});
let source=await readFile('public/game.js','utf8');
// Optional shader compatibility check only. This does not emulate GPU speed.
if(process.env.CHECK_GPU_PATH)source=source.replace(/const software=Boolean\(gpu .*?;/,'const software=false;');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.readRender=()=>{
  let triangles=0;
  avatar.traverseVisible(o=>{if(o.isMesh&&o.layers.test(camera.layers))triangles+=o.geometry.index.count/3;});
  return {triangles,ratio:renderer.getPixelRatio(),far:camera.far,fx:fullEffects(),shadow:renderer.shadowMap.enabled,
    time:worldTime,photo:photoMode,tier:pressure(),quality:graphics.quality||'auto'};
};`}));
const read=()=>page.evaluate(()=>readRender());
async function setQuality(q){
  await page.tap('#touchPause');
  await page.tap('[data-open="openDisplay"]');
  await page.selectOption('#graphicsQuality',q);
  await page.tap('#saveDisplay');
  await page.waitForFunction(quality=>readRender().quality===quality&&readRender().far===(quality==='low'?118:readRender().tier===3?124:160),q);
  return read();
}
try{
  await page.goto(process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000/');
  await page.waitForSelector('#start:enabled',{timeout:60000});
  await page.fill('#playerName','Amaka');await page.tap('#start');
  await page.waitForFunction(()=>readRender().time>.3);
  const start=await read();
  assert.ok(start.triangles>0&&start.triangles<35000);
  assert.ok(!start.fx&&!start.shadow&&start.ratio<=1.12);
  const low=await setQuality('low');
  assert.ok(low.ratio<=.56&&low.triangles===start.triangles);
  const auto=await setQuality('auto');
  assert.ok(auto.ratio>low.ratio);
  await page.tap('#touchPause');await page.tap('[data-open="photoButton"]');
  await page.waitForFunction(()=>readRender().photo&&readRender().triangles>60000);
  const photo=await read();
  assert.ok(photo.ratio>=1.2&&photo.shadow);
  await page.tap('#endPhoto');
  await page.waitForFunction(n=>!readRender().photo&&readRender().triangles===n,start.triangles);
  assert.deepEqual(errors,[]);
  console.log({start,low,auto,photo});
}finally{console.log(errors);await browser.close();}
