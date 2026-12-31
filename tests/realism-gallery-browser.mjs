import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try{
 for(const [w,h] of [[1120,800],[390,844],[844,390]]){
   const page=await browser.newPage({viewport:{width:w,height:h},hasTouch:w<1000,isMobile:w<1000});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
   await page.goto(process.env.GALLERY||'http://localhost:3000/realism/');
   await page.waitForSelector('#stack img');
   await page.evaluate(()=>document.fonts.ready);
   if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'-'+w+'.jpg',type:'jpeg',quality:86});
   assert.equal(await page.evaluate(()=>document.body.scrollWidth),w);
   const controls=page.locator('#strip button');
   assert.equal(await controls.count(),8);
   for(let i=0;i<8;i++){
     const name=await controls.nth(i).innerText();
     await controls.nth(i).click();
     await page.waitForFunction(name=>document.querySelector('#title').textContent===name,name);
     assert.equal(await page.locator('#stack img').evaluateAll(imgs=>imgs.length===2&&imgs.every(i=>i.naturalWidth===1280)),true);
   }
   await page.locator('#split').press('End');
   assert.equal(await page.locator('#split').inputValue(),'100');
   const b=await page.locator('#split').boundingBox();
   if(w<1000)await page.touchscreen.tap(b.x+b.width*.31,b.y+b.height*.5);
   else await page.mouse.click(b.x+b.width*.31,b.y+b.height*.5);
   assert.ok(Math.abs(Number(await page.locator('#split').inputValue())-31)<2);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log('Gallery controls and eight pairs passed',w,h);
 }
}finally{await browser.close()}
