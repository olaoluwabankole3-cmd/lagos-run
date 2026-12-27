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
 const {exchange}=await import('/face.mjs');
 const {tableRoutine,smallTalk,setTask,streetBreak}=await import('/daily.js');
 function check(ok,message){if(!ok)throw Error(message)}
 const scene=new T.Scene();
 const actors=[];
 for(const i of [1,0,4]){
   const model=await loadCharacter({file:'/models/'+(mobile?'lite-':'citizen-')+i+'.glb',name:'Citizen '+i},mobile);
   const a=model.userData.civilian({index:57+actors.length});actors.push(a);scene.add(a);
 }
 const [a,b,c]=actors;
 a.position.z=1;b.position.z=-1;b.rotation.y=Math.PI;
 const face=a=>a.userData.face;
 const pos=(a,id)=>a.getObjectByName(id).getWorldPosition(new T.Vector3());
 const meal=tableRoutine(a,b);
 const turns=new Set();
 const dt=1/30;
 for(let i=0;i<720;i++){
   meal(dt,true);
   for(const x of [a,b]){
     x.userData.animate(i*dt,0,dt);
     const hip=pos(x,'upperleg01R').lerp(pos(x,'upperleg01L'),.5);
     check(Math.abs(hip.y-.552)<.012,'Unseated hip '+hip.y);
     const ankle=pos(x,'footL');
     check(ankle.y>.03&&ankle.y<.17,'Floating foot '+ankle.y);
     if(face(x).track)turns.add(x);
   }
   check(!(face(a).track&&face(b).track),'Overlapping speech');
   if(i===40||i===150){
     const who=i===40?a:b;
     const item=who.getObjectByName(i===40?'daily-eat':'daily-drink');
     check(item?.visible,'Missing meal prop');
     check(pos(who,'head').distanceTo(item.getWorldPosition(new T.Vector3()))<.31,'Missed mouth');
     check(face(who).mouth.value[0]>.07,'Missing mouth response');
   }
 }
 check(turns.size===2,'Expected two speakers');
 // Advance to the call after the third meal cycle.
 meal(48,true);
 let maximum=0,previous=.552;
 for(let i=0;i<299;i++){
   meal(dt,true);
   a.userData.animate(72+i*dt,0,dt);
   const hip=pos(a,'upperleg01R').lerp(pos(a,'upperleg01L'),.5);
   check(Math.abs(hip.y-previous)<.055,'Sudden hip movement');
   check(pos(a,'footR').y<.17,'Foot lifted off floor');
   maximum=Math.max(maximum,hip.y);previous=hip.y;
   if(i===100)check(a.getObjectByName('daily-phone')?.visible,'Missing table call');
 }
 check(maximum>.8&&Math.abs(previous-.552)<.01,'Did not stand and return');
 meal(0,false);
 for(const x of [a,b]){
   x.userData.animate(25,0,dt);
   check(pos(x,'root').y>.79,'Did not release chair');
 }
 const p={avatar:c,phase:0,mind:{activity:'lunch',visits:0}};
 check(streetBreak(p,0,0,false)?.kind==='drink','Missing lunch drink');
 check(streetBreak(p,12,0,false)?.kind==='eat','Missing lunch food');
 p.mind.activity='reporting';p.mind.reporting=20;
 for(let i=0;i<50;i++){
   const time=15+i*dt;
   setTask(c,streetBreak(p,time,0,false),time);c.userData.animate(time,0,dt);
 }
 const phone=c.getObjectByName('daily-phone');
 check(phone?.visible&&phone.getWorldPosition(new T.Vector3()).distanceTo(pos(c,'head'))<.2,'Phone not at ear');
 setTask(c,streetBreak(p,17,0,true),17);
 check(!phone.visible,'Phone stuck on interruption');
 c.userData.animate(17,0,dt);
 check(face(c).mouth.value[0]===0,'Mouth stuck after call');
 const chat=smallTalk(a,b,['Hello there!','Good afternoon.']);
 chat(.4,true);
 const player=exchange(c,a,'Where is the ferry?');
 chat(dt,true);
 check(face(a).listening===player.track&&!face(a).track,'Ambient chat interrupted player');
 player.stop();
 return turns.size;
},!!process.env.MOBILE);
assert.equal(result,2);
assert.deepEqual(errors,[]);
console.log('Checked seats, props, meal cycle, both speakers, phone and player interruption.');
}finally{await browser.close()}
