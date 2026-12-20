import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const source=await readFile('public/game.js','utf8');
 for(const mobile of [true,false]){
  const page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1440,height:900},deviceScaleFactor:2,isMobile:mobile,hasTouch:mobile});
  // Use the real graphics setup with synthetic hints. Snapshot before asset
  // streaming to isolate initial budgets from the adaptive frame controller.
  const body=source.replace(/const software=Boolean\(gpu .*?;/,'const software=false;')
    .replace("floatColor:!!probe.getExtension('EXT_color_buffer_float')","floatColor:true")
    .replace('renderer.setSize(innerWidth,innerHeight);',`renderer.setSize(innerWidth,innerHeight);
     window.initialBudget={profile,tier:pressure(),width:renderer.domElement.width,ratio:renderer.getPixelRatio()};`);
  await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body}));
  await page.addInitScript(()=>{
     const n=Number(location.hash.slice(1));
     Object.defineProperty(navigator,'hardwareConcurrency',{configurable:true,value:n});
     Object.defineProperty(navigator,'deviceMemory',{configurable:true,value:8});
   });
  for(const cores of [4,8]){
   await page.goto('http://localhost:3000/?profile='+cores+'#'+cores,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.initialBudget);
   const data=await page.evaluate(()=>initialBudget);
   console.log(data.profile.label,data.tier,data.width);
   assert.equal(data.profile.label,(cores===4?'Light ':'Enhanced ')+(mobile?'mobile':'desktop'));
   assert.equal(data.tier,cores===4?2:0);
   assert.ok(cores===4?data.ratio<1:data.ratio>1);
  }
  await page.close();
 }
}finally{await browser.close()}
