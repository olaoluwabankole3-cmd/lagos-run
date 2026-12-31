import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {seedJourney,startGame} from './welcome.mjs';
const touch=!!process.env.TOUCH;
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({isMobile:touch,hasTouch:touch,viewport:touch?{width:860,height:390}:{width:1024,height:576}});
 const errors=[];
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}});
 let code=await readFile(process.env.GAME_SRC||'public/game.js','utf8');
 if(process.env.PBR)code=code.replace('const software=Boolean(', 'const software=false&&Boolean(');
 await page.route('**/game.js',route=>route.fulfill({contentType:'text/javascript',body:code.replace('function frame(time){','function frame(time){if(window.freezeView)return;')+`
   window.setupView=()=>{
     window.freezeView=true;
     graphics.quality=${touch?"'auto'":"'high'"};applyGraphics();
     broadStreet();
     const baked=[tare,tomi,resident,...cast].map(model=>{
       let count=0;
       model.traverse(o=>{if(o.geometry?.attributes.color?.normalized&&o.material?.vertexColors)count++});
       return count;
     });
     return {lead:avatar.name,resolution:renderer.getPixelRatio(),baked};
   };
   window.survey=async (name,minute,eye,target,fov)=>{
     if(name==='range'){await loadFleet('range');setCar(3);}
     if(name==='guide'||name==='tare'||name==='street'||name==='pier')reset(false,true);else if(name==='port'||name==='water')reset(true);else broadStreet();
     Object.assign(weather,{mode:'dry',rain:0,wetness:0});
     const point=player.position;
     const at=(coords)=>name==='guide'?trial.guide.avatar.localToWorld(new T.Vector3(...coords)):
       new T.Vector3(...coords).applyAxisAngle(yAxis,yaw).add(point);
     const wet=name==='wet'?1:0;
     weather.wetness=wet;
     camera.position.copy(at(eye));camera.fov=fov;camera.updateProjectionMatrix();
     const aim=at(target);
     camera.lookAt(aim);camera.updateMatrixWorld();
     const view=detailActors(camera,compactView(),false,name==='guide');
     const visible=compactView()?view:null;
     for(let i=0;i<7;i++){blenderCity.updateDetail(point,compactView(),v,visible);await new Promise(resolve=>setTimeout(resolve,55));}
     waterClock.value=4;updatePalms?.(compactView(),visible);
     const day=lighting.update(minute,point,camera,travel==='car',yaw,0);
     weatherFx.update(0,4,weather,camera,point,yaw,travel==='car',0,false,day,renderer.getPixelRatio(),null,false,[],null);
     if(wet)reflectLagoon(fullEffects(),true,384);
     if(name==='water'||name==='pier')reflectLagoon(fullEffects(),false,384);
     if(travel==='car')carModel.userData.weatherArt?.(.05,0,0,0,true,lighting.headlightsOn?1:0);
     characterClimate(0,0,1,0,scene.environmentIntensity);
     illuminateShops?.(point);
     const render=(capture=true)=>{
       if(!film(fullEffects(),coast,.94,wet,{dt:0,cut:true,focus:aim.distanceTo(camera.position),aperture:name==='tare'?.8:0,blur:0}))renderView(false,aim);
       if(!capture){
         const gl=renderer.getContext();
         gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));return;
       }
       return renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1];
     };
     renderer.info.autoReset=false;renderer.info.reset();
     if(name==='guide'&&trial.guide.avatar.userData.outOfView)throw Error('Clerk culled at the counter');
     if(name==='range'&&carModel.userData.fleet!=='range')throw Error('Range Rover fallback');
     const image=render();
     const {calls,triangles}=renderer.info.render;
     const samples=[];
     for(let i=0;i<${process.env.BENCH?'5':'0'};i++){
       const begin=performance.now();
       render(false);
       samples.push(Math.round(performance.now()-begin));
     }
     return {image,stats:[name,calls,triangles,renderer.info.memory.textures,samples,renderer.getContext().getError()]};
   };
 `}));
 await seedJourney(page,1,true);
 await page.goto(process.env.GAME_URL||'http://localhost:3000/');
 await startGame(page);
 const state=await page.evaluate(()=>window.setupView());
 console.log(state);
 assert.equal(state.lead,'Tare Briggs');
 if(!process.env.GAME_SRC)assert.ok(state.baked.every(count=>count>0),'Missing contact bake on a character');
 for(const view of [
  ['car',935,[-3.5,1.18,-4.1],[0,.78,0],38],
  ['city',970,[.6,2.8,6.2],[0,1.45,-5],62],
  ['tare',970,[.32,1.65,-1.06],[0,1.54,0],34],
  ['street',790,[2,2.1,4],[0,1.55,-6],58],
  ['port',1040,[3,2.4,5],[0,1,-5],60],
  ['water',895,[2,1.58,-7],[-9,.8,-13],64],
  ['pier',1010,[2,1.72,2.7],[10,.64,-4],62],
  ['blue',1095,[1.9,1.13,4.9],[0,1.25,-6],56],
  ['guide',975,[-.38,1.67,-1.3],[0,1.56,0],34],
  ['wet',1030,[1.7,1.75,5.3],[0,1.25,-4],49],
  ['range',850,[-4.3,1.36,-5.26],[0,.93,0],39],
 ]){
   if(process.env.ONLY&&!process.env.ONLY.split(',').includes(view[0]))continue;
   const {image,stats}=await page.evaluate(args=>window.survey(...args),view);
   console.log(stats);
   if(process.env.SHOTS)await writeFile(process.env.SHOTS+'-'+view[0]+'.jpg',Buffer.from(image,'base64'));
   assert.ok(stats[1]>1&&stats[2]>10000&&image.length>8000);
   assert.equal(stats.at(-1),0);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
