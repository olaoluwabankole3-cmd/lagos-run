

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
 const {makeCar}=await import('/city.js'),{loadFleet}=await import('/fleet.js');
 (await import('/fleet.js')).configureFleet(mobile);
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
 r.setSize(384,216);r.toneMapping=T.ACESFilmicToneMapping;
 const s=new T.Scene(),cam=new T.PerspectiveCamera(36,16/9,.028,150);
 s.fog=new T.FogExp2(0x9cacc5,.028);
 const sun=new T.DirectionalLight(),hemi=new T.HemisphereLight();
 s.add(sun,hemi,sun.target);
 const {createDaylight}=await import('/daylight.js');
 const {createWeatherEffects}=await import('/weather-effects.js');
 const {waterClock}=await import('/water.js');
 const {HDRLoader}=await import('/HDRLoader.js');
 const light=createDaylight(s,r,sun,hemi,mobile),fx=createWeatherEffects(s,{software:mobile});
 const hdr=await new HDRLoader().loadAsync('/lagos-sky.hdr');hdr.mapping=T.EquirectangularReflectionMapping;light.setPanorama(hdr);
 const floor=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:0x484954}));
 floor.material.name='asphalt';floor.rotation.x=-Math.PI/2;floor.position.y=.08;s.add(floor);
 const key=new T.DirectionalLight(0xffe9cd,2.25);key.position.set(5,6,-3);s.add(key);
 const rim=new T.DirectionalLight(0xb4d9ff,2.7);rim.position.set(-4,3,2);s.add(rim);
 fx.addSurfaces(s);
 const cars=[];
 for(const id of ['range','car','g63','bus','supra','gtd','police']){
   await loadFleet(id);const model=makeCar(0xb72018,id);model.visible=false;s.add(model);cars.push(model);
 }
 const rain={rain:1,wetness:.91};
 const player=new T.Vector3(-147,0,-74);floor.position.x=player.x;floor.position.z=player.z;
 const beams=s.children.filter(o=>o.isSpotLight);
 const spray=s.getObjectByName('Tyre spray');
 const dt=1/30;
 const shot=(car,t,speed,steer)=>{
   const day=light.update(1160,player,cam,true,0,1,false,{speed,steer,pitch:.014,style:car.userData.fleet});
   fx.update(dt,t,rain,cam,player,0,true,Math.abs(speed),false,day,1,null,true,[],{axles:car.userData.axles,speed,slip:0});
   car.userData.weatherArt(dt,t,1,speed,true,1);
 };
 cam.position.set(.3,2.3,-3.1).add(player);cam.lookAt(player.clone().add(new T.Vector3(0,1.4,-.8)));
 const checks=[];
 for(const car of cars){
   car.visible=true;car.position.copy(player);
   for(let j=0;j<8;j++)shot(car,j*dt,15,-.7);
   const angle=beams[0].target.position.x;
   shot(car,.3,15,.7);
   const panes=new Set();
   car.traverse(o=>{if(o.material?.name==='Safety glazing')panes.add(o.material)});
   r.render(s,cam);
   const a=r.domElement.toDataURL();
   for(let j=0;j<7;j++)shot(car,.3+j*dt,15,.7);
   r.render(s,cam);
   checks.push({glass:panes.size,wet:car.userData.glassState.water,turn:beams[0].target.position.x-angle,
     active:spray.visible,changed:r.domElement.toDataURL()!==a});
   car.visible=false;
 }
 for(let i=0;i<30;i++)shot(cars[0],i*dt,0,0);
 return {checks,beams:beams.length,settled:!spray.visible};
},!!process.env.MOBILE);
assert.deepEqual(errors,[]);
assert.equal(result.beams,process.env.MOBILE?1:2);
assert.ok(result.settled);
for(const c of result.checks)assert.ok(c.glass&&c.wet>.4&&c.turn>0&&c.active&&c.changed,JSON.stringify(c));
console.log('Verified seven vehicle styles, wet glazing, beam tracking and spray decay.');
}finally{await browser.close()}
