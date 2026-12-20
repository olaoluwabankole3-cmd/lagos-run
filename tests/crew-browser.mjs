import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const source=await readFile('public/game.js','utf8');
const errors=[];
async function join(name,lead,code){
  const page=await browser.newPage({viewport:{width:780,height:380},isMobile:true,hasTouch:true});
  page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack);});
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
  await seedJourney(page,lead,true);
  await page.addInitScript(()=>localStorage.setItem('lagos:display',JSON.stringify({quality:'low'})));
  // Isolate the network and renderer from local vehicle physics. The sender
  // stays paused on the phone while we vary its reported mode of travel.
  await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source.replace("travel:crossing?'ferry':travel,yaw","travel:window.reportMode||travel,yaw")+`
    window.shiftPeer=(style,n)=>{window.reportMode=style;player.position.set(centerX+n,.55,shoreZ+15);};
    window.readPeer=()=>{
      const group=scene.getObjectByName('Crew • remote presence');
      return {status:party.status(),x:party.point?.x,visible:group.visible,
        actor:group.getObjectByName('Civilian')?.userData.motion,count:group.children.length};
    };
  `}));
  await page.goto(process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000/');
  await startGame(page,name);
  await page.tap('#islandButton');await page.tap('[data-action=party]');
  if(code){
    await page.fill('[aria-label="Invite code"]',code);
    await page.tap('[data-action=joinCrew]');
  }else await page.tap('[data-action=hostCrew]');
  return page;
}
try{
  const host=await join('Lola',0);
  const code=await host.locator('.joinCode').innerText({timeout:8000});
  await host.tap('#islandClose');
  const guest=await join('Dayo',1,code);
  await guest.waitForFunction(()=>window.readPeer().status.includes('Lola'),null,{timeout:9000});
  let i=0;
  for(const style of ['foot','motorbike','bicycle','boat','jetski','car','foot']){
    const n=3+ ++i*.25;
    await guest.evaluate(([style,n])=>window.shiftPeer(style,n),[style,n]);
    await host.waitForFunction(x=>window.readPeer().x===x,-411+n,{timeout:9000});
    await host.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const result=await host.evaluate(()=>window.readPeer());
    console.log(style,result);assert.equal(result.visible,true);
    assert.equal(result.count,style==='foot'?2:3);
    if(style!=='foot')assert.equal(result.actor,'Ride');
    if(process.env.CAPTURE&&['foot','bicycle'].includes(style))await host.screenshot({path:process.env.CAPTURE+'/peer-'+style+'.jpg'});
  }
  await guest.tap('[data-action=leaveCrew]');
  await host.waitForFunction(()=>window.readPeer().x==null,null,{timeout:5000});
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
