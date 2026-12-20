import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
const page=await browser.newPage({viewport:{width:1200,height:780}});
const errors=[];
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800))});
await page.route('**/portraits',r=>r.fulfill({contentType:'text/html',body:'<style>body{margin:0}</style><script type="importmap">{"imports":{"three":"/three.module.js"}}</script>'}));
await page.goto((process.env.GAME_URL||'http://localhost:3033')+'/portraits');
const result=await page.evaluate(async mobile=>{
 const T=await import('/three.module.js');
 const {loadCharacter,characterClimate}=await import('/lead-character.js');
 const {exchange,socialCue}=await import('/face.mjs');
 const player=new T.Group(),world=new T.Scene();
 world.add(player);
 const actor=await loadCharacter({name:'Tare Briggs',file:'/models/tare.glb'},mobile);
 player.add(actor);player.rotation.y=-Math.PI/2;
 const wrist=a=>a.getObjectByName('wristR').getWorldPosition(new T.Vector3());
 const gaps=[];
 for(let i=0;i<12;i++){
   const id=i===10?'tomi':i===11?'resident':(mobile?'lite-':'citizen-')+i;
   const template=await loadCharacter({file:'/models/'+id+'.glb',name:i<10?'Citizen '+i:id},mobile);
   const npc=template.userData.civilian({index:i});
   npc.position.x=.95;npc.rotation.y=Math.PI/2;world.add(npc);
   for(const [distance,clear,expect] of [[.95,true,true],[1.9,true,false],[.95,false,false]]){
     npc.position.x=distance;
     const turn=exchange(npc,actor,'Good to see you!','Trusted','greeting');
     turn.track.clear=clear;
     const dt=i%2?1/30:1/60;
     const tick=t=>{
       turn.tick(dt);
       actor.userData.animate(t,0,dt,'Idle');
       npc.userData.animate(t,0,dt);
     };
     for(let t=0;t<1.04;t+=dt)tick(t);
     const gap=wrist(npc).distanceTo(wrist(actor));
     if(!Number.isFinite(gap)||turn.track.contact!==expect||(expect?gap<.18||gap>.27:gap<.3))
       throw Error(id+' unexpected greeting distance '+gap+' clear='+clear);
     if(expect)gaps.push(gap);
     turn.stop();
     if(socialCue(actor)||socialCue(npc))throw Error('Stale partner');
     for(let t=1.05;t<2.05;t+=dt)tick(t);
     if(wrist(actor).y>1.1||wrist(npc).y>1.15)throw Error(id+' arm failed to relax');
   }
   world.remove(npc);
 }
 return gaps;
},!!process.env.MOBILE);
assert.equal(result.length,12);
assert.deepEqual(errors,[]);
console.log('Verified 12 greetings, blocked and distant alternatives, and release.');
}finally{await browser.close()}
