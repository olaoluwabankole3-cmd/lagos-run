import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {seedJourney} from './welcome.mjs';
const url=process.env.GAME_URL||'http://127.0.0.1:3033/';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const ctx=await browser.newContext({viewport:{width:780,height:330},isMobile:true,hasTouch:true,ignoreHTTPSErrors:!!process.env.TEST_PROXY});
 const errors=[];
 ctx.on('weberror',e=>{console.log(e.error().message);errors.push(e.error().message)});
 let p=await ctx.newPage();
 await p.goto(url);
 await p.tap('#offlineButton');
 await p.tap('#offlineAction');
 await p.waitForFunction(()=>document.querySelector('#offlineProgress').value>0);
 await p.tap('#offlineAction');
 await p.waitForFunction(()=>document.querySelector('#offlineAction').textContent==='Resume download');
 await p.tap('#offlineAction');
 await p.waitForFunction(()=>document.querySelector('#offlineAction').textContent!=='Pause download',null,{timeout:240000});
 console.log(await p.textContent('#offlineText'));
 assert.equal(await p.textContent('#offlineButton'),'Offline ready');
 await p.close();
 await ctx.setOffline(true);
 p=await ctx.newPage();
 p.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')console.log('failed',r.url().slice(0,110))});
 await seedJourney(p,0,true);
 await p.goto(url);
 await p.waitForFunction(()=>document.body.dataset.offlineReady==='yes');
 await p.fill('#playerName','Ada');
 await p.tap('#start',{timeout:70000});
 await p.waitForSelector('#intro',{state:'hidden'});
 console.log('Cold offline launch passed');
 for(const target of ['#visitBroad','#visitIkeja']){
   await p.tap('#mapButton');await p.tap(target);
   await p.waitForFunction(place=>document.querySelector('#districtName').textContent.includes(place),target==='#visitIkeja'?'IKEJA':'LAGOS ISLAND');
   console.log(target,await p.textContent('#districtName'));
 }
 await p.tap('#mapButton');await p.tap('#bakehouse');
 await p.waitForFunction(()=>document.querySelector('#objective').textContent==='Sabo Bakehouse');
 await p.tap('#touchTalk');
 await p.waitForSelector('#islandContent [data-action="findSupplier"]');
 console.log('Offline construction site and shipment directions passed');
 await p.tap('#islandContent [data-action="propertyLink"]');
 await p.waitForSelector('#islandPhone.realty');
 assert.equal(await p.textContent('#islandTitle'),'Sabo Bakehouse');
 await p.tap('#islandContent [data-action="backMarket"]');
 await p.tap('#islandContent [data-action="lot-flatML0"]');
 assert.equal(await p.textContent('#islandTitle'),'Sabo Court');
 await p.tap('#islandContent [data-action="finance"]');
 await p.tap('#islandContent [data-action="schedule"]');
 assert.equal(await p.locator('.bankTable tbody tr').count(),10);
 console.log('Offline property desk and mortgage schedule passed');
 assert.deepEqual(await p.evaluate(async()=>{
   const response=await fetch('/tare-race.mp3',{headers:{Range:'bytes=0-99'}});
   return [response.status,(await response.arrayBuffer()).byteLength];
 }),[206,100]);
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
