import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({hasTouch:!!process.env.TOUCH,viewport:{width:704,height:396}});
const errors=[];
page.on('pageerror',e=>{console.log(e.stack);errors.push(e.stack)});
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace('function frame(time){','function frame(time){if(window.manual)return;')+`
window.prepare=()=>{
  window.manual=true;visitStop(true);save.minute=960;
  const lifeShop=quay.commerce;
  const pos=player.position;
  pos.set(centerX+9,quayHeight,shoreZ+34);
  player.visible=false;
  quay.update(0,worldTime,save.minute,pos);
  lifeShop.reset();
  const [first,second,titi]=lifeShop.customers;
  const till=first.store;
  window.runShop=(frames,alarm,shot)=>{
    if(alarm)streetIncident(first.avatar.position,'alarm',2);
    for(let i=0;i<frames;i++){
      worldTime+=.05;
      quay.shops.update(.05,save.minute,pos);
      quay.update(.05,worldTime,save.minute,pos);
    }
    for(const p of quay.locals)if(p.shop&&p.avatar.visible){
      const head=p.avatar.getObjectByName('head');
      if(head&&!head.getWorldPosition(new T.Vector3()).toArray().every(Number.isFinite))throw Error(p.name+' invalid head pose');
    }
    let image;
    if(shot){
      const at=(x,y,z)=>new T.Vector3(centerX+x,quayHeight+y,shoreZ+z);
      const cams={
        browse:[at(28.55,1.62,47.15),at(30,1.3,45.73)],
        queue:[at(25.39,1.72,46.83),at(28.78,1.18,47.04)],
        cash:[at(27.41,1.84,48.01),at(29.12,1.34,48.35)],
        shock:[at(26.11,1.64,46.84),at(28.72,1.21,47.75)],
        meal:[at(-2.37,1.43,22.06),at(-4.71,1.02,23.41)]};
      const [eye,target]=cams[shot];
      camera.position.copy(eye);camera.lookAt(target);camera.fov=54;camera.far=100;camera.updateProjectionMatrix();
      lighting.update(960,pos,camera,false,0,0,false,null);quay.cull(null);
      renderer.render(scene,camera);image=renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1];
    }
    return {image,line:till.line.map(c=>c.name),cash:first.cash.visible,note:first.cash.position.toArray(),held:first.carry,
      handGap:first.item.position.distanceTo(first.avatar.getObjectByName('wristR').getWorldPosition(new T.Vector3())),
      seat:!!titi.avatar.userData.daily?.seated,shock:first.avatar.userData.daily?.flinch||0,
      shopper:lifeShop.customers.map(p=>[p.name,p.state,p.purchases,+p.t.toFixed(2),+(p.avatar.position.x-centerX).toFixed(2),+(p.avatar.position.z-shoreZ).toFixed(2)]),
      balance:life.cash};
  };
};
`}));
try{
 await seedJourney(page,1,true);
 await page.goto(process.env.GAME_URL||'http://localhost:3000/');
 await startGame(page);await page.evaluate(()=>window.prepare());
 async function run(frames,alarm=false,shot){
   const {image,...s}=await page.evaluate(a=>window.runShop(...a),[frames,alarm,process.env.CAPTURE&&shot]);
   if(image)await writeFile('../shopping-'+shot+'.jpg',Buffer.from(image,'base64'));
   console.log(s);return s;
 }
 const browse=await run(49,false,'browse');
 const queue=await run(78,false,'queue');
 const pay=await run(19,false,'cash');
 const stop=await run(13,true,'shock');
 const meal=await run(165,false,'meal');
 const later=await run(144);
 const repeat=await run(800);
 const verify=await run(1200);
 assert.ok(browse.held&&browse.handGap<.18);
 assert.deepEqual(queue.line,['Yemi','Bola']);
 assert.ok(pay.cash&&stop.shock>0&&stop.cash);
 assert.deepEqual(stop.note,pay.note);
 assert.equal(stop.shopper[0][2],pay.shopper[0][2]);
 assert.equal(meal.shopper[0][2],1);
 assert.notDeepEqual(stop.shopper[3],pay.shopper[3]);
 assert.ok(meal.seat);
 assert.ok(later.shopper.every(p=>p[2]>=1)&&repeat.shopper.every(p=>p[2]>=2));
 assert.ok(verify.shopper.every((p,i)=>p[2]>repeat.shopper[i][2]));
 assert.equal(repeat.balance,browse.balance);assert.deepEqual(errors,[]);
}finally{await browser.close()}
