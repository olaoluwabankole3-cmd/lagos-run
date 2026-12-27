
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
const page=await browser.newPage({viewport:{width:1200,height:780}});
const errors=[];
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800))});
await page.route('**/portraits',r=>r.fulfill({contentType:'text/html',body:'<style>body{margin:0}</style><script type="importmap">{"imports":{"three":"/three.module.js"}}</script>'}));
await page.goto((process.env.GAME_URL||'http://localhost:3033')+'/portraits');
const result=await page.evaluate(async ()=>{
 const T=await import('/three.module.js');
 const {loadCharacter,characterClimate}=await import('/lead-character.js');
 const s=new T.Scene();
 const {marketLayout,streetMarket}=await import('/market.js');
 const {updateCrowd}=await import('/playground.js');
 const {giveRoutine,witness}=await import('/neighbours.mjs');
 const stall={s:.23118640959,c:-.9729094737};
 const sites=[{role:'vendor',stall,x:-146.282,z:-67.822,name:'Iya Bola',yaw:.233},{role:'customer',name:'Nneka',yaw:-1.8}];
 const layout=marketLayout(sites,()=>true);
 const crowd=[];
 for(const [i,id] of [2,5,0,1,6,4,9].entries()){
   const template=await loadCharacter({file:'/models/citizen-'+id+'.glb',name:'Citizen '+id});
   const avatar=template.userData.civilian({index:i+16});
   const site=sites[i];
   const p={poseTime:0,speed:1.18,phase:.61*(i+16),avatar,...site};
   avatar.position.set(p.x,0,p.z);avatar.rotation.y=p.yaw;
   s.add(avatar);site.person=p;crowd.push(p);giveRoutine(p,()=>false);
 }
 const market=streetMarket(layout);
 const point=(d,h,l)=>new T.Vector3(sites[0].x+stall.c*d+stall.s*l,h,sites[0].z-stall.s*d+stall.c*l);
 const player=point(0,0,6);
 const dt=1/30;
 let time=0,minGap=Infinity;
 const voices=new Set();
 function step(speaker=null){
   time+=dt;
   market.update(dt,time,840,player,speaker);
   updateCrowd(crowd,time,dt,()=>false,player,[],()=>0,840,speaker);
   const speaking=market.group.filter(p=>p.mind.line);
   if(speaking.length>1)throw Error('Overlapping speech');
   if(speaking.length)voices.add(speaking[0].name);
 }
 for(let i=0;i<2250;i++){
   step();
   for(const [j,a] of crowd.entries())for(const b of crowd.slice(j+1))
     minGap=Math.min(minGap,a.avatar.position.distanceTo(b.avatar.position));
 }
 const sales=market.people.map(p=>p.mind.purchases??0);
 step(market.group[0]);
 const interrupted=market.group.every(p=>!p.mind.line);
 witness(crowd,point(-3,0,2),time,'crash');
 for(let i=0;i<8;i++)step();
 const panic=crowd.map(p=>p.mind.activity);
 stall.broken=true;step();
 return {voices:[...voices],sales,minGap,interrupted,panic,closed:crowd.every(p=>!p.mind.errand&&!p.mind.offer&&!p.mind.line)};
});
console.log(result);
assert.deepEqual(errors,[]);
assert.equal(result.voices.length,3);
assert.ok(result.sales.every(n=>n>=1));
assert.ok(result.minGap>=.689);
assert.ok(result.interrupted&&result.closed);
assert.ok(result.panic.includes('flee'));
}finally{await browser.close()}
