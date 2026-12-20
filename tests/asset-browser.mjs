import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage(process.env.DESKTOP?{viewport:{width:1000,height:600}}:{viewport:{width:844,height:390},isMobile:true,hasTouch:true}),errors=[];
page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack);});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const desktop=!!process.env.DESKTOP;
const urls=[];
page.on('request',req=>{if(req.url().includes('/models/'))urls.push(new URL(req.url()).pathname);});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.checkAssets=async()=>{
  await Promise.all(['range','g63'].map(loadFleet));
  const count=model=>{
    let faces=0;
    model.traverseVisible(o=>{if(o.isMesh&&o.geometry.index)faces+=o.geometry.index.count/3;});
    return faces;
  };
  const results=[];
  for(const kind of ['range','g63','car','bus','boat']){
    const model=kind==='boat'?makeVessel(vessels.find(v=>v.style==='boat')):makeCar(0x676767,kind);
    const view={position:new T.Vector3()};
    const before=count(model),body=model.getObjectByName('body'),original=body.geometry;
    vehicleDetail(model,view,8);
    const near=count(model);
    view.position.z=12;
    vehicleDetail(model,view,8);
    const medium=count(model);
    restoreVehicles();
    const restored=body.geometry===original&&count(model)===before;
    const dent=body.geometry=body.geometry.clone();
    vehicleDetail(model,view,8);
    const keepsDent=body.geometry===dent;
    restoreVehicles();
    results.push({kind,before,near,medium,restored,keepsDent});
  }
  return results;
};
`}));
try{
 await seedJourney(page,1,true);
 await page.goto('http://localhost:3000/');await startGame(page);
 const results=await page.evaluate(()=>window.checkAssets());
 console.table(results);
 for(const r of results){
   assert.equal(r.before,r.near);
   assert.ok(r.medium<r.before*.8&&r.medium>0);
   assert.ok(r.restored&&r.keepsDent);
 }
 for(const id of ['camry','range','g63','danfo','boat']){
   assert.ok(urls.includes('/models/performance/'+(desktop?'':'mobile-')+id+'.glb'));
   assert.ok(urls.includes('/models/performance/'+id+'.bin'));
   assert.ok(!urls.includes('/models/drive-'+id+'.glb'));
 }
 assert.ok(urls.includes('/models/performance/actors.bin')&&!urls.includes('/models/actor-lod.bin'));
 if(!desktop)for(const id of ['tare','resident','core']){
   assert.ok(urls.includes('/models/performance/mobile-'+id+'.glb'));
   assert.ok(!urls.includes('/models/'+(id==='core'?'world/':'')+id+'.glb'));
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
