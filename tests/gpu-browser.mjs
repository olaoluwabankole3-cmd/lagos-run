import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,250))});
 await seedJourney(page,0,true);
 // Retain access to the weak cache in the test build only.
 const budget=await readFile('public/render-budget.js','utf8');
 await page.route('**/render-budget.js',r=>r.fulfill({contentType:'text/javascript',body:budget+`
 window.restoreBatch=o=>{if(batches.has(o))clipInstances(o,null)};
 `}));
 const source=await readFile('public/game.js','utf8');
 await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
 window.compareFrame=()=>new Promise(resolve=>{
   const render=renderer.render;
   renderer.render=function(s,c){
     if(s!==scene||c!==camera)return render.call(this,s,c);
     renderer.render=render;
     const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
     function draw(){
       render.call(renderer,s,c);
       const pixels=new Uint8Array(w*h*4);
       gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
       return {pixels,tri:renderer.info.render.triangles,calls:renderer.info.render.calls};
     }
     const clipped=draw();
     // Replay the very same camera and actors before the next simulation step.
     facadeRuns?.restore();
     scene.traverse(o=>window.restoreBatch(o));
     const hidden=[];
     blenderCity.city.traverse(o=>{
       if(o.isMesh&&/^Game /.test(o.material.name)&&!o.layers.isEnabled(0)){
         hidden.push(o);o.layers.enable(0);
       }
     });
     const full=draw();
     for(const o of hidden)o.layers.disable(0);
     let changed=0;
     for(let i=0;i<full.pixels.length;i+=4){
       if([0,1,2].some(j=>Math.abs(full.pixels[i+j]-clipped.pixels[i+j])>2))changed++;
     }
     resolve({before:full.tri,after:clipped.tri,calls:[full.calls,clipped.calls],changed,pixels:w*h});
   };
 });
 `}));
 await page.goto('http://localhost:3000/');await startGame(page);
 for(const zone of ['quay','airport','broad']){
   if(zone!=='quay'){
     await page.tap('#mapButton');await page.tap(zone==='airport'?'#visitFlight':'#visitBroad');
     if(zone==='airport')await page.tap('[data-action="leaveVenue"]');
   }
   await page.evaluate(async()=>{for(let i=0;i<12;i++)await new Promise(requestAnimationFrame)});
   const data=await page.evaluate(()=>window.compareFrame());
   console.log(zone,JSON.stringify(data));
   assert.ok(data.after>0&&data.after<data.before&&data.calls[1]<=data.calls[0]);
   assert.ok(data.changed<data.pixels*.0005);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
