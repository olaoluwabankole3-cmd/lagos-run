import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const page=await browser.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.stack));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,1200));});
 await page.route('**/after',r=>r.fulfill({contentType:'text/html',body:'<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>'}));
 await page.goto((process.env.GAME_URL||'http://localhost:3033')+'/after');
 await page.evaluate(async mobile=>{
   const T=await import('/three.module.js');
   const {loadCharacter,characterClimate}=await import('/lead-character.js');
   const {condition,exert,reactToBlow,clearCondition}=await import('/condition.mjs');
   const {fighter,pose,impact,tickFight}=await import('/combat.mjs');
   const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
   renderer.setSize(864,486);renderer.toneMapping=T.ACESFilmicToneMapping;
   const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,16/9,.01,8);
   scene.background=new T.Color(0x223236);
   const key=new T.DirectionalLight(0xffe2bd,3.2),fill=new T.HemisphereLight(0xd3eaff,0x936349,1.74);
   const rim=new T.DirectionalLight(0xffca91,3.3);
   key.position.set(-.7,.85,-.8);rim.position.set(.74,.41,.6);scene.add(key,fill,rim);
   let a,b,f,time;
   window.cast=async id=>{
     if(a)scene.remove(a);
     const model=await loadCharacter({file:'/models/'+id+'.glb',name:id},mobile);
     a=id.includes('-')?model.userData.civilian({index:2,street:true}):model;
     scene.add(a);b=condition(a);f=fighter();time=0;
     a.userData.animate(0,0,.01);
   };
   window.view=(frame,wide,draw=true)=>{
     if(frame===10||frame===39){
       const side=frame===10?-1:1;
       reactToBlow(b,'face',side,.93);impact(f,false,side);
     }
     if(frame===58||frame===77){
       reactToBlow(b,'torso',frame===58?-1:1,.96);impact(f,false,1);exert(b,.16);
     }
     if(frame<85){f.ready=Math.min(.72,(85-frame)/24);tickFight(f,1/24);a.userData.fight=pose(f);}
     else delete a.userData.fight;
     for(let i=0;i<3;i++){
       time+=1/72;
       a.userData.animate(time,0,1/72);
     }
     characterClimate(time,0,1,0,.32);
     const y=(wide?1.38:1.705)*a.scale.y;
     const d=wide?1.96:.79;
     cam.position.set(-d*.16,y+.03,-d);cam.lookAt(0,y,0);
     if(draw)renderer.render(scene,cam);
     const face=a.userData.face;
     return {image:draw&&renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1],
       marks:[...face.marks.value],pain:face.mood.value[3],jaw:face.mouth.value[0],fatigue:b.fatigue};
   };
   window.resetBody=()=>{clearCondition(a);b=condition(a);};
 },!!process.env.MOBILE);
 for(const id of process.env.FILM||process.env.FAST?["tare"]:['tare','tomi',process.env.MOBILE?'lite-4':'citizen-4']){
   await page.evaluate(id=>window.cast(id),id);
   for(let i=0;i<=(process.env.FILM?155:108);i++){
     const draw=!!process.env.FILM||[3,14,32,48,68,98].includes(i);
     const {image,...state}=await page.evaluate(([i,d])=>window.view(i,i>=51,d),[i,draw]);
     if(i===14)assert.ok(state.pain>.38&&state.marks[0]>.55);
     if(i===96)assert.ok(state.marks[3]>.65&&state.jaw>0&&state.fatigue>.5);
     if(draw){
       const name=process.env.FILM?'film20/'+String(i).padStart(3,'0'):id+i;
       await writeFile('../'+name+'.jpg',Buffer.from(image,'base64'));
     }
   }
   await page.evaluate(()=>window.resetBody());
   assert.deepEqual((await page.evaluate(()=>window.view(170,true))).marks,[0,0,0,0]);
   console.log(id,'passed');
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
