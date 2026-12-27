import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {seedJourney,startGame} from './welcome.mjs';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:760,height:360}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1500))});
 const code=await readFile('public/game.js','utf8');
 await page.route('**/game.js',route=>route.fulfill({contentType:'text/javascript',body:code.replace('monitor.finish();','monitor.finish();if(window.snap){window.image=renderer.domElement.toDataURL("image/jpeg",.95);window.snap=false;}')+`
   window.measureLight=(minute,rain,quality)=>{
     graphics.quality=quality;applyGraphics();
     save.minute=minute;weather.wetness=1;weather.rain=rain;weather.mode=rain?'rain':'dry';
     lighting.update(minute,player.position,camera,true,yaw,rain);
     return {lunar:coast.lunar.value,mist:lighting.mist,shadowStrength:sun.shadow.intensity,beam:coast.groundSun.value.toArray(),sun:sun.intensity,head:scene.getObjectByName('Player vehicle headlight').visible,
       shadows:renderer.shadowMap.enabled,fog:scene.fog.color.getHex()};
   };
 `}));
 await seedJourney(page,0,true);
 await page.goto(process.env.GAME_URL||'http://localhost:3033/');await startGame(page);
 await page.tap('#mapButton');await page.tap('#visitBroad');
 for(const [minute,rain,quality] of [[375,0,'auto'],[480,0,'auto'],[720,0,'low'],[990,0,'auto'],[720,1,'auto'],[1075,0,'auto'],[1290,0,'auto'],[375,0,'high'],[720,0,'high'],[990,0,'high'],[1075,0,'high'],[1290,0,'high']]){
   const light=await page.evaluate(args=>window.measureLight(...args),[minute,rain,quality]);
   console.log(minute,rain,quality,light);
   assert.equal(light.shadows,quality==='high');
   if(minute===375)assert.ok(light.mist>.9&&light.lunar===0);
   if(minute===1290)assert.ok(light.lunar>.95&&light.shadowStrength>0);
   if(minute===480)assert.ok(light.beam[0]<0);
   if(minute===990)assert.ok(light.beam[0]>0);
   if(rain||minute>=1075)assert.ok(light.head&&light.sun<1);
   if(minute===1290||light.shadows)assert.equal(light.beam[2],0);
   else if(!rain&&minute>=480&&minute<1075)assert.equal(light.beam[2],1);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   if(process.env.SHOTS){
     await page.evaluate(()=>{window.snap=true});
     await page.waitForFunction(()=>!window.snap);
     const jpeg=await page.evaluate(()=>window.image.split(',')[1]);
     await writeFile(process.env.SHOTS+'/'+minute+'-'+rain+'-'+quality+'.jpg',Buffer.from(jpeg,'base64'));
   }
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
