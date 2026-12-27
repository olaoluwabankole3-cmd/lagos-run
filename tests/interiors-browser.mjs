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
window.rooms=()=>{
  window.manual=true;visitStop(true);
  const pos=player.position,shops=quay.shops;
  const place=(x,z)=>{pos.set(centerX+x,quayHeight,shoreZ+z);yaw=Math.PI;player.rotation.set(0,yaw,0);v.set(0,0,0);walkSpeed=0;};
  const clock=m=>{save.minute=m;quay.update(0,worldTime,m,pos);};
  const advance=n=>{
    for(let i=0;i<n;i++){
      worldTime+=fixedStep;
      shops.update(fixedStep,save.minute,pos);
      fightStep(fixedStep,fixedStep);walk(fixedStep,0,0,0,0);
      crashes.update(fixedStep,null,v,0);
    }
  };
  const check=(ok,why)=>{if(!ok)throw Error(why)};
  for(const q of shops.rooms){
    const {x,z,v}=q;
    const solid=()=>quay.blocked(centerX+x,shoreZ+z,.34);
    place(x,z-4);clock(940);
    check(solid(),v.id+' shut');
    place(x,z-1.6);advance(25);
    check(q.gap>0&&q.gap<q.w,v.id+' sliding');
    place(x,z);advance(240);
    check(!solid(),v.id+' clear');
    place(x,z+1);clock(1379);check(!solid(),v.id+' exit');
    place(x,z-3);clock(1381);check(solid(),v.id+' locked');
    place(q.sx,z+.92);clock(940);
    check(shopSwitch()===q&&q.circuits.length,v.id+' switch');
    hud();check(get("touchTalk").textContent==="Lights",v.id+" prompt");get("touchTalk").click();advance(55);
    check(!q.light&&q.circuits.every(c=>c.light.intensity<.2),v.id+' off');
    talk();advance(55);
    check(q.light&&q.circuits.every(c=>c.light.intensity>10),v.id+' on');
    place(x,z+4);advance(230);check(solid(),v.id+' return');
  }
  const q=shops.rooms.find(q=>q.v===records);
  const [chair,pane]=shops.props.filter(p=>p.room===q);
  window.shot=(kind)=>{
    place(q.x,q.z+1.3);clock(990);advance(90);
    player.visible=false;
    const outside=kind==='front';
    if(outside){place(q.x,q.z-4);advance(248);}
    q.light=kind!=='dark';advance(70);
    camera.position.set(centerX+q.x,quayHeight+1.56,shoreZ+q.z+(outside?-5.3:.29));
    camera.lookAt(centerX+q.x,quayHeight+1.43,shoreZ+q.z+(outside?0:6));camera.fov=outside?59:69;camera.far=155;camera.updateProjectionMatrix();
    lighting.update(990,pos,camera,false,yaw,0,false,null);
    quay.cull(null);
    renderer.render(scene,camera);player.visible=true;
    return renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1];
  };
  window.checkObjects=()=>{
    const face=p=>place(p.x-centerX,p.z-shoreZ-.81);
    face(chair);clock(940);life.profile(driverId()).energy=1;
    check(reachProp()?.panel===chair,'chair reach');
    command('grab');advance(145);
    check(chair.z>chair.home.z+.55&&!quay.blocked(chair.home.x,chair.home.z,.1)&&quay.blocked(chair.x,chair.z,.1),'chair movement');
    const breakIt=p=>{
      face(p);life.profile(driverId()).energy=1;
      for(let i=0;i<3&&!p.broken;i++){command('jab');advance(73);}
      check(p.broken&&!quay.blocked(p.x,p.z,.14),'break '+p.kind);
    };
    breakIt(pane);breakIt(chair);resetCrashes();
    check(!chair.broken&&!pane.broken&&chair.z===chair.home.z,'reset');
    return 'push, fracture and reset passed';
  };
  return shops.rooms.map(q=>q.v.name);
};
`}));
try{
 await seedJourney(page,1,true);
 await page.goto(process.env.GAME_URL||'http://localhost:3033/');
 await startGame(page);
 console.log(await page.evaluate(()=>window.rooms()));
 if(process.env.CAPTURE)for(const kind of ['front','inside','dark']){
   const data=await page.evaluate(k=>window.shot(k),kind);
   await writeFile('../shop-'+kind+'.jpg',Buffer.from(data,'base64'));
 }
 console.log(await page.evaluate(()=>window.checkObjects()));
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
