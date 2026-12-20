import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:724,height:270},isMobile:true,hasTouch:true,ignoreHTTPSErrors:!!process.env.TEST_PROXY});
 const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 await page.goto(process.env.GAME_URL||'http://127.0.0.1:3033/');
 const full=()=>page.waitForFunction(()=>!!document.fullscreenElement);
 const normal=()=>page.waitForFunction(()=>!document.fullscreenElement);
 await page.tap('#titleFull');
 await full();
 await page.tap('#titleFull');
 await normal();
 console.log('Title screen toggle passed');
 await page.reload();
 await page.fill('#playerName','Ada');
 await page.tap('#start',{timeout:65000});
 await page.waitForSelector('#intro',{state:'hidden'});
 await full();
 console.log('Start game entered full screen');
 await page.tap('#touchPause');
 assert.equal(await page.textContent('#touchFull'),'Exit full screen');
 await page.tap('#touchFull');
 await normal();
 assert.deepEqual(errors,[]);
 console.log('Exit through pause menu passed');
}finally{await browser.close()}
