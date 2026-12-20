import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {seedJourney,startGame} from './welcome.mjs';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:760,height:360}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
 const code=await readFile('public/game.js','utf8');
 await page.route('**/game.js',route=>route.fulfill({contentType:'text/javascript',body:code+`
   window.measureLight=(minute,rain,quality)=>{
     graphics.quality=quality;applyGraphics();
     save.minute=minute;weather.rain=rain;weather.mode=rain?'rain':'dry';
     lighting.update(minute,player.position,camera,true,yaw,rain);
     return {beam:coast.groundSun.value.toArray(),sun:sun.intensity,head:scene.getObjectByName('Player vehicle headlight').visible,
       shadows:renderer.shadowMap.enabled,fog:scene.fog.color.getHex()};
   };
 `}));
 await seedJourney(page,0,true);
 await page.goto(process.env.GAME_URL||'http://localhost:3033/');await startGame(page);
 await page.tap('#mapButton');await page.tap('#visitBroad');
 for(const [minute,rain,quality] of [[480,0,'auto'],[720,0,'low'],[990,0,'auto'],[720,1,'auto'],[1075,0,'auto'],[1290,0,'auto'],[990,0,'high']]){
   const light=await page.evaluate(args=>window.measureLight(...args),[minute,rain,quality]);
   console.log(minute,rain,quality,light);
   assert.equal(light.shadows,quality==='high');
   if(minute===480)assert.ok(light.beam[0]<0);
   if(minute===990)assert.ok(light.beam[0]>0);
   if(rain||minute>=1075)assert.ok(light.head&&light.sun<1);
   if(minute===1290||light.shadows)assert.equal(light.beam[2],0);
   else if(!rain&&minute<1075)assert.equal(light.beam[2],1);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+minute+'-'+rain+'-'+quality+'.jpg'});
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
