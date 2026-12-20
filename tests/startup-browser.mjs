import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const page=await browser.newPage(process.env.DESKTOP?{viewport:{width:1100,height:650}}:{viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 if(process.env.THROTTLE){
   const cdp=await page.context().newCDPSession(page);
   await cdp.send('Network.enable');
   await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:1250000,uploadThroughput:500000});
 }
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await page.addInitScript(()=>performance.setResourceTimingBufferSize(1500));
 async function visit(first){
   await page.goto(process.env.URL||'http://localhost:3000/',{waitUntil:'domcontentloaded'});
   await page.waitForSelector('#start:enabled',{timeout:150000});
   assert.ok(await page.isHidden('#cityLoading'));
   const report=await page.evaluate(()=>{
     const entries=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')];
     const sum=key=>entries.reduce((n,e)=>n+e[key],0);
     return {ms:Math.round(performance.now()),requests:entries.length,bytes:sum('transferSize'),encoded:sum('encodedBodySize'),
       cached:entries.filter(e=>e.transferSize===0).length,
       large:entries.filter(e=>e.encodedBodySize>90000).map(e=>[new URL(e.name).pathname,e.encodedBodySize,e.transferSize]).sort((a,b)=>b[1]-a[1])};
   });
   if(first)console.table(report.large);
   delete report.large;console.log(report);
   return report;
 }
 const cold=await visit(true),warm=await visit(false);
 await page.fill('#playerName','Ada');await page.click('#start');await page.waitForSelector('#intro',{state:'hidden'});
 assert.deepEqual(errors,[]);
 if(!process.env.BASELINE){
   assert.ok(warm.bytes<cold.bytes*.05&&warm.cached>=70);
   if(!process.env.DESKTOP)assert.ok(cold.bytes<26000000);
 }
}finally{await browser.close()}
