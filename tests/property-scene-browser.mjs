import {chromium} from 'playwright-core';
import {readFile,writeFile} from 'node:fs/promises';
import {seedJourney,startGame} from './welcome.mjs';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({serviceWorkers:'block',viewport:{width:1120,height:630}});
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))});
const src=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:src.replace('function frame(time){','function frame(time){if(window.surveying)return;')+`
import {offer as mortgageQuote} from './banking.mjs';
window.housing=(photo)=>{
  window.surveying=true;
  const d=life.district;
  const requireOK=result=>{if(!result.ok)throw Error(result.message)};
  const act=(id,key)=>requireOK(life.trade('property/'+key,id,save.minute,driverId()));
  const walkIn=(x,z)=>{
    player.position.set(x,.55,z);yaw=player.rotation.y=Math.PI;
    for(let i=0;i<16;i++){worldTime+=.04;growth.update(.04,worldTime,false)}
  };
  const capture=(x,y,z,tx,ty,tz)=>{
    if(!photo)return;
    camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.fov=61;camera.far=220;camera.updateProjectionMatrix();
    link.update(player.position,false,false,worldTime,save.minute,null,v,220);
    quay.update(0,worldTime,save.minute,player.position);
    detailActors(camera,false,false);
    const day=lighting.update(save.minute,player.position,camera,false,0,0,false,null);
    weatherFx.update(.04,worldTime,weather,camera,player.position,yaw,false,0,false,day,renderer.getPixelRatio(),audioContext,true,crowd,null);
    renderer.render(scene,camera);
    return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1];
  };
  save.minute=570;
  const homes=[['flatML0',-454,608],['flatML1',-574,608],['coral',-309,546],['palm',-195,546],
    ['iroko',-163,454],['cove',-137,454],['suite',-442.85,428]];
  for(const [id] of homes){act(id,'buy');act(id,'improve');act(id,'quick')}
  walkIn(-454,596.9);
  const board=capture(-456,2.17,593.65,-452.9,2.95,600.5);
  elapse(6*1440);
  for(const [id,x,z] of homes){
    walkIn(x,z);
    if(!d.property.accounts[id].left)throw Error(id+' vacant');
    if(life.trade('rest',id==='coral'||id==='palm'?id+'Home':id,570,driverId()).ok)throw Error('Tenant was displaced');
  }
  walkIn(-454,603.5);
  const inside=capture(-458.6,2.12,601.94,-452.8,2.12,608.44);
  act('bakehouse','buy');act('bakehouse','full');walkIn(-412,604.7);
  const retail=capture(-408.55,2.78,602.36,-412.57,2.13,607.83);
  // Wait for the Yaba tenant to move out, then fund a new purchase.
  const id='flatML0';
  act(id,'renew');elapse(d.property.accounts[id].left*1440);
  act(id,'sell');
  const config={home:id,down:50};
  requireOK(life.bank({type:'sign',...config,key:mortgageQuote(d,config).key}));
  act(id,'quick');
  elapse(21*1440);
  if(d.mainland.owned.includes(id)||!d.bank.holds[id])throw Error('Bank failed to take possession');
  walkIn(-454,608);
  if(life.trade('rest',id,570,driverId()).ok)throw Error('Former owner kept access');
  walkIn(-454,596.9);
  const bank=capture(-456,2.17,593.65,-452.9,2.95,600.5);
  return {board,inside,retail,bank};
};
`}));
try{
 await seedJourney(page,0,true);
 await page.addInitScript(()=>localStorage.setItem('lagos-run:island:1',JSON.stringify({balance:36000})));
 await page.goto('http://localhost:3000/');await startGame(page);
 const shots=await page.evaluate(p=>window.housing(p),!!process.env.CAPTURE);
 for(const [name,data] of Object.entries(shots))if(data)await writeFile('../property-'+name+'.jpg',Buffer.from(data,'base64'));
 assert.deepEqual(errors,[]);console.log('Seven rental interiors, tenant rights, staffed branch and repossession passed');
}finally{await browser.close()}
