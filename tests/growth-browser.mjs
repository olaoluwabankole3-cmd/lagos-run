import {seedJourney,startGame} from './welcome.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const touch=!!process.env.TOUCH;
const page=await browser.newPage({serviceWorkers:'block',hasTouch:touch,viewport:touch?{width:760,height:390}:{width:1120,height:630}});
const errors=[];
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.stack)});
page.on('console',e=>{if(e.type()==='error'){console.log(e.text().slice(0,700));errors.push(e.text().slice(0,300))}});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace('function frame(time){','function frame(time){if(window.manual)return;')+`
window.pauseForChecks=(fresh=false)=>{window.manual=true;if(fresh)save.minute=990;};
const advance=window.advanceGrowthTest=(n=3)=>{
  for(let i=0;i<n;i++){worldTime+=.05;growth.update(.05,worldTime,false)}
  hud();
};
window.inspect=(id,shot)=>{
  const p=projects.find(p=>p.id===id),s=development[id];
  advance(6);
  const clear=footSpaceIsFree(p.x,601,.55),door=marketContact()?.id;
  let image;
  if(shot){
    const offsets={
      site:[[-10.4,4.14,-8.1],[1.36,2.66,4.65]],
      frame:[[-13.4,7.8,-13.5],[0,7.4,6.3]],
      shell:[[12.5,5.35,-11.15],[0,6.06,6]],
      bakehouse:[[-9.05,3.12,-9.23],[1.64,3.72,2]],
      shelves:[[-3.65,1.78,1.36],[.1,1.46,6.55]],
      sports:[[10.1,6.32,-14.9],[-.4,7.69,.78]]
    };
    const xyz=([x,y,z])=>new T.Vector3(p.x+x,.55+y,601+z);
    const [eye,target]=offsets[shot];
    camera.position.copy(xyz(eye));camera.lookAt(xyz(target));camera.fov=62;camera.far=232;camera.updateProjectionMatrix();
    link.update(player.position,false,false,worldTime,save.minute,null,v,230);
    quay.update(0,worldTime,save.minute,player.position);
    for(let i=0;i<10;i++)blenderCity?.updateDetail(player.position,false,v,null);
    detailActors(camera,false,false);
    const day=lighting.update(save.minute,player.position,camera,false,0,0,false,null);
    weatherFx.update(.04,worldTime,weather,camera,player.position,yaw,false,0,false,day,renderer.getPixelRatio(),audioContext,true,crowd,null);
    renderer.render(scene,camera);image=renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1];
  }
  return {image,clear,door,day:orders.day,minute:save.minute,cash:life.cash,s,bag:life.district.bag,
    parcel:development.parcel,freight:life.district.mainland.load,route:district.lekkiGuide()?.id};
};
window.placeAt=(x,z)=>{
  player.position.set(x,.55,z);advance();
};
window.walkShop=(exit=false)=>{
 const p=player.position;
 yaw=exit?0:Math.PI;lookYaw=0;keys.add('KeyW');
 let i=0;
 while((exit?p.z>599:p.z<605.07)&&i++<6/fixedStep)simulation(fixedStep);
 keys.clear();
 for(i=0;i<50;i++)simulation(fixedStep);
 advance();
 return p.z;
};
window.moreDays=n=>{elapse(1440*n);persist();advance()};
window.untilClose=()=>{elapse(21*60-save.minute);persist();advance()};
window.checkShipment=()=>{
  growth.carry(avatar);
  const parcel=scene.children.find(child=>child.name==='Market Road consignment');
  const distance=parcel?.position.distanceTo(player.position);
  growth.carry(null);
  return distance>0&&distance<1.8&&!parcel.visible;
};
`}));
try{
 await seedJourney(page,0,true);
 const load=async fresh=>{
   if(fresh)await page.goto('http://localhost:3000/');else await page.reload();
   await startGame(page);await page.evaluate(f=>window.pauseForChecks(f),fresh);
 };
 await load(true);
 const click=selector=>touch?page.locator(selector).tap({timeout:15000}):page.locator(selector).click({timeout:15000});
 const act=id=>click('#islandContent [data-action="'+id+'"]');
 const use=()=>touch?click('#touchTalk'):page.keyboard.press('e');
 const visit=async id=>{await click('#mapButton');await click('#'+id);await page.evaluate(()=>window.advanceGrowthTest())};
 const wait=async()=>{await click('#clockButton');await click('#nextWorkday');await click('#closeClock')};
 const step=async(id,shot)=>{
   const {image,...s}=await page.evaluate(a=>window.inspect(...a),[id,process.env.CAPTURE&&shot]);
   if(image)await writeFile('../growth-'+shot+'.jpg',Buffer.from(image,'base64'));
   console.log(id,JSON.stringify(s));return s;
 };
 await visit('bakehouse');
 const day1=await step('bakehouse','site');
 assert.equal(day1.door,'bakehouse');assert.equal(day1.clear,false);
 await use();await act('findSupplier');
 assert.equal((await step('bakehouse')).route,'foodML0');
 await page.evaluate(()=>window.placeAt(-465,561));await use();await act('dispatch');
 assert.equal((await step('bakehouse')).parcel,'bakehouse');
 assert.ok(await page.evaluate(()=>window.checkShipment()));
 await visit('bakehouse');await use();await act('unload');await act('leaveVenue');
 const delivered=await step('bakehouse');
 assert.equal(delivered.cash,day1.cash+65);assert.equal(delivered.s.built-day1.s.built,150);
 assert.ok(await page.evaluate(()=>window.walkShop())<601);
 await wait();
 const frame=await step('bakehouse','frame');assert.equal(frame.day,2);
 await wait();await step('bakehouse','shell');
 await wait();await visit('bakehouse');
 const open=await step('bakehouse','bakehouse');assert.equal(open.day,4);
 assert.ok(open.clear);
 assert.ok(await page.evaluate(()=>window.walkShop())>604);
 await step('bakehouse','shelves');
 await use();await act('retail');await act('leaveVenue');
 const bread=await step('bakehouse');assert.deepEqual(bread.bag,['bread']);assert.equal(bread.cash,day1.cash+45);
 await load(false);await visit('showroom');
 const late=await step('showroom');assert.equal(late.day,4);assert.ok(!late.clear);
 assert.deepEqual(late.bag,['bread']);
 await page.evaluate(()=>window.moreDays(6));
 const flagship=await step('showroom','sports');assert.ok(flagship.clear&&flagship.s.capital===864);
 await page.evaluate(()=>window.placeAt(-563,561));await use();await act('dispatch');
 await visit('showroom');await use();await act('unload');await act('leaveVenue');
 assert.ok(await page.evaluate(()=>window.walkShop())>604);
 await use();await act('special');await act('leaveVenue');
 const packed=await step('showroom');assert.equal(packed.freight,'shirts');
 await page.evaluate(()=>window.placeAt(-443,561));await use();await act('marketSell');await act('leaveVenue');
 const paid=await step('bakehouse');assert.equal(paid.cash,packed.cash+210);assert.equal(paid.freight,null);
 await visit('showroom');
 assert.ok(await page.evaluate(()=>window.walkShop())>604);
 await page.evaluate(()=>window.untilClose());
 assert.ok((await step('showroom')).clear,'Never close the shutter on the player');
 assert.ok(await page.evaluate(()=>window.walkShop(true))<600);
 assert.equal((await step('showroom')).clear,false,'Close after the last player leaves');
 await visit('showroom');await use();await act('waitBranch');await act('leaveVenue');
 assert.ok((await step('showroom')).clear,'Open the door again next morning');
 assert.deepEqual(errors,[]);console.log('City development verified');
}finally{await browser.close()}
