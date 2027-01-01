import {chromium} from 'playwright-core';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const ids=(process.env.IDS||'10,5,7,3,0,1,2,4,6,8,9,11,12').split(',').map(Number);
const mobile=!!process.env.MOBILE;
try{
 const page=await browser.newPage({viewport:{width:900,height:700}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,950))});
 await page.route('**/portraits',r=>r.fulfill({contentType:'text/html',body:'<link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/three.module.js"}}</script>'}));
 await page.goto((process.env.GAME_URL||'http://localhost:3000')+'/portraits');
 await page.evaluate(async ({mobile,ids})=>{
   const T=await import('/three.module.js');
   const {loadCharacter,characterClimate}=await import('/lead-character.js');
   const {exchange}=await import('/face.mjs');
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(25,1.25,.02,10);
   const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
   renderer.toneMapping=T.ACESFilmicToneMapping;
   renderer.setSize(mobile?500:900,mobile?400:720);
   renderer.setClearColor(0x233033);
   const sun=new T.DirectionalLight(0xffdfc6,2.35),rim=new T.DirectionalLight(0xe3ebff,3.3),sky=new T.HemisphereLight(0xdfe9ff,0x9f7862,1.8);
   sun.position.set(3,3.1,-3);rim.position.set(-2,2,3);
   scene.add(rim,sun,sky);
   const actors={};
   for(const i of ids){
     const id=['tare','tomi','resident'][i-10]??(mobile?'lite-':'citizen-')+i;
     const model=await loadCharacter({name:i>=10?id:'Citizen '+i,file:'/models/'+id+'.glb'},mobile);
     actors[i]=i<10?model.userData.civilian({index:3+i}):model;
   }
   const head=new T.Vector3();
   window.draw=(i,pose)=>{
     const actor=actors[i],face=actor.userData.face;
     const close=pose!=='cloth',blink=pose==='blink';
     face.expression=pose==='smile'?'Smile':'Natural';
     const listener={userData:{}};
     const line=pose==='talk'?exchange(actor,listener,'Thank you, my friend!', 'Trusted'):null;
     if(line)line.tick(.37);
     const update=face.update;
     if(blink)face.update=()=>1;
     for(let k=0;k<18;k++)actor.userData.animate((i===3||i===0||i===6||i===9?.44:1)+k/60,0,1/60);
     characterClimate(1,0,1,0,.32);
     actor.rotation.y=pose==='side'?.89:pose==='front'?0:-.19;
     scene.add(actor);
     actor.getObjectByName('head').getWorldPosition(head);
     head.y+=close?(i===1?.033:.048):-.24;
     camera.position.copy(head);camera.position.z-=close?.78:1.72;
     camera.lookAt(head);
     renderer.render(scene,camera);
     const stats={error:renderer.getContext().getError(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
        fibres:!!actor.getObjectByName('Groom'),expression:Array.from(face.mood.value),pose:Array.from(face.cloth?.value??[])};
     scene.remove(actor);line?.stop();face.update=update;
     return {stats,jpeg:renderer.domElement.toDataURL('image/jpeg',.96).split(',')[1]};
   };
 },{mobile,ids});
 for(const i of ids){
   for(const pose of (process.env.POSES||'natural,talk,cloth,blink').split(',')){
     const {stats,jpeg}=await page.evaluate(([i,p])=>window.draw(i,p),[i,pose]);
     assert.deepEqual(errors,[]);
     assert.equal(stats.error,0);
     assert.ok(stats.triangles>10000&&jpeg.length>10000);
     if(!process.env.BASELINE){
       assert.equal(stats.pose.length,3);
       assert.equal(stats.fibres,i!==2&&i<=10);
       assert.ok(stats.pose.every(Number.isFinite));
       if(pose==='smile'||pose==='talk')assert.ok(stats.expression[1]>.25);
     }
     if(process.env.SHOTS)await writeFile(process.env.SHOTS+'-'+i+'-'+pose+'.jpg',Buffer.from(jpeg,'base64'));
   }
   console.log('Passed',i);
 }
}finally{await browser.close()}
