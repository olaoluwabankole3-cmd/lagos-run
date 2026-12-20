import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
const page=await browser.newPage({viewport:{width:1200,height:780}});
const errors=[];
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800))});
await page.route('**/portraits',r=>r.fulfill({contentType:'text/html',body:'<style>body{margin:0}</style><script type="importmap">{"imports":{"three":"/three.module.js"}}</script>'}));
await page.goto((process.env.GAME_URL||'http://localhost:3033')+'/portraits');
await page.evaluate(async mobile=>{
 document.body.innerHTML=`
 <style>
 @font-face{font-family:Anton;src:url(/anton.ttf)}
 body{background:#091f22;color:#fff9e9;font-family:sans-serif}
 footer{position:absolute;bottom:0;right:0;width:480px;height:260px;box-sizing:border-box;padding:40px}
 strong{display:block;font:76px/1.35 Anton;transform:skew(-7deg)}
 span{color:#f6bb56}
 small{font:bold 13px sans-serif;letter-spacing:3px;color:#bfd3c8}
 </style>
 <footer><small>LAGOS ISLAND &nbsp; / &nbsp; NIGERIA</small><strong>LAGOS <span>RUN</span></strong>
 <small id="label"></small></footer>`;
 await document.fonts.ready;
 const T=await import('/three.module.js');
 const {loadCharacter,characterClimate}=await import('/lead-character.js');
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 r.setSize(1200,780);document.body.append(r.domElement);
 r.toneMapping=T.ACESFilmicToneMapping;
 const s=new T.Scene(),cam=new T.OrthographicCamera(-.16,.16,.17333,-.17333,.01,5);
 const sun=new T.DirectionalLight(0xffeddb,3.4),hemi=new T.HemisphereLight(0xc4dafe,0x887869,1.6);
 sun.position.set(-.6,.7,-.8);s.add(sun,hemi);
 const actors=[];
 for(const [i,id] of ['tare','tomi','resident',...Array.from({length:10},(_,i)=>(mobile?'lite-':'citizen-')+i)].entries()){
   const model=await loadCharacter({file:'/models/'+id+'.glb',name:i<3?id:'Citizen '+(i-3)},mobile);
   const actor=i<3?model:model.userData.civilian({index:i});
   actors.push(actor);
   if(i>=3){
     const eyes=person=>{
       let uniform;
       person.traverse(o=>{if(o.material?.userData.attention)uniform=o.material.userData.attention.value});
       return uniform;
     };
     const other=model.userData.civilian({index:i+1});
     const a=eyes(actor),b=eyes(other);
     if(!a||!b||a===b)throw Error(id+' missing independent gaze');
     const initial=a.slice();
     let closed=false;
     for(let t=0;t<6;t+=.025){
       other.userData.animate(t,0,.025);
       if(b[2]>.95)closed=true;
     }
     if(!closed||!b[0]||a.some((v,j)=>v!==initial[j]))throw Error(id+' blink or gaze failed');
   }
 }
 window.draw=(night=false,speaking=false)=>{
  document.querySelector('#label').textContent=(speaking?'VOICE   /   12.3   /   ':'CAST   /   12.2   /   ')+(mobile?'MOBILE':'DESKTOP')+'   /   '+(night?'RAIN':'DAY');
  r.setScissorTest(true);
  sun.intensity=night?.22:3.4;hemi.intensity=night?.66:1.6;
  characterClimate(1,0,1,night?.6:0,night?.06:.34);
  for(const [i,actor] of actors.entries()){
    const face=actor.userData.face;
    if(!face)throw Error('Missing facial rig '+i);
    if(speaking)face.track={time:night?.2:2.9};
    s.add(actor);actor.userData.animate(1,0,speaking?.1:.016);
    if(speaking&&!(face.mouth.value[night?1:0]>.7))throw Error('Missing speech pose '+i);
    const head=actor.getObjectByName('head').getWorldPosition(new T.Vector3());
    head.y+=i===4?.024:.063;
    cam.position.set(head.x+(night?.43:0),head.y,head.z-1.2);cam.lookAt(head);
    const x=i%5*240,y=520-Math.floor(i/5)*260;
    r.setViewport(x,y,240,260);r.setScissor(x,y,240,260);
    r.setClearColor(night?0x172439:0x456060);r.render(s,cam);s.remove(actor);
  }
  return r.info.memory;
 };
},!!process.env.MOBILE);
for(const night of [false,true]){
 const mem=await page.evaluate(([n,v])=>window.draw(n,v),[night,!!process.env.SPEECH]);
 assert.ok(mem.geometries>=13);
 if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+(night?'-night':'-day')+'.png'});
}
assert.deepEqual(errors,[]);
}finally{await browser.close()}
