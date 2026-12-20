import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage(process.env.DESKTOP?{viewport:{width:1000,height:600}}:{viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.checkControls=()=>{
 for(let i=0;i<4.6/fixedStep;i++)simulation(fixedStep);
 return {air:pilot.state.airborne,height:pilot.state.h};
};
window.airStatus=()=>({cash:life.cash,flights:life.district.ikeja.flights,mode:pilot.state?.type,desk:marketContact()?.id});
window.flyCourse=(fail=false)=>{
 const f=pilot.state;
 for(let i=0;!f.result&&i<110/fixedStep;i++){
   const [x,z,h]=flightTarget(f),distance=Math.hypot(f.x-x,f.z-z),jet=f.type==='jet',final=!h;
   const power=jet?(f.landed?-1:f.airborne?0:1):final&&distance<2?0:1;
   const aim=final?(jet?Math.max(-2,(f.z-450)*.29):distance>7?35:-2):h;
   const lift=fail?0:aim-f.h-f.climb*.48>1?1:aim-f.h-f.climb*.48< -1?-1:0;
   for(const [key,on] of [['KeyW',power>0],['KeyS',power<0],['Space',lift>0],['ShiftLeft',lift<0]])pilot.action(key,on,key);
   simulation(fixedStep);
 }
 hud();return {...window.airStatus(),x:f.x,z:f.z,h:f.h,result:f.result,gate:f.stage};
};
`}));
try{
 await seedJourney(page,0,true);
 await page.goto('http://localhost:3000/');await startGame(page);
 const press=selector=>process.env.DESKTOP?page.click(selector):page.tap(selector);
 await press('#mapButton');await press('#visitFlight');
 const state=()=>page.evaluate(()=>window.airStatus());
 const start=await state();
 for(const type of ['jet','heli']){
   if(type==='heli'){if(process.env.DESKTOP)await page.keyboard.press('e');else await press('#touchTalk');}
   await press('[data-action='+type+']');await press('[data-action=launchFlight]');
   assert.equal((await state()).mode,type);
   if(process.env.CAPTURE)await page.screenshot({path:process.env.CAPTURE+'/'+type+'.jpg'});
   if(type==='jet'){
     const r=await page.evaluate(()=>window.flyCourse(true));console.log(r);
     assert.equal(r.result,'Runway overrun');assert.equal(r.cash,start.cash);
     await press('#flyRetry');
   }
   if(type==='jet'){
     const cdp=await page.context().newCDPSession(page);
     if(process.env.DESKTOP){
       await page.keyboard.down('w');await page.keyboard.down('Space');
     }else{
       const touchPoints=[];
       for(const selector of ['#flyPower','[data-fly=Space]']){
         await page.waitForSelector(selector,{state:"visible"});
         const box=await page.locator(selector).boundingBox();
         touchPoints.push({x:box.x+box.width/2,y:box.y+box.height/2,id:touchPoints.length+1});
         await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints});
       }
     }
     const status=await page.evaluate(()=>window.checkControls());console.log('Takeoff controls',status);
     assert.ok(status.air&&status.height>1);
     if(process.env.DESKTOP){await page.keyboard.up('w');await page.keyboard.up('Space');}
     else await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   }
   const r=await page.evaluate(()=>window.flyCourse());console.log(r);
   assert.equal(r.result,'success');
   await press('#flyReturn');
   assert.equal((await state()).desk,'domestic');
 }
 const end=await state();
 assert.equal(end.cash-start.cash,1030);assert.equal(end.flights,2);
 await page.reload();await startGame(page);assert.equal((await state()).cash,end.cash);
 assert.deepEqual(errors,[]);
}finally{console.log(errors);await browser.close()}
