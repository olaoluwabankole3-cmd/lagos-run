import * as T from '/three.module.js';
import {airliner} from './ikeja.js';
import {makeHelicopter} from './playground.js';
import {addresses} from './ikeja.mjs';
import {viSites} from './victoria.mjs';
import {ikoyiSites} from './lekki.mjs';
import {guidance,target,flightStep,newFlight} from './flight.mjs';

// Ground-level collision outlines leave doorways open. Include the upper floors
// and the airside obstacles separately so a pilot cannot cut through the roof.
const obstacles=[
 [-732,468,7,7,42],[-737,364,15,14,9],[-737,427,15,14,9],
 [-252,370,9,2,55],[-512,525,115,9,18],[-512,539,115,2,7],
 ...addresses.map((a,i)=>[a.x+4*Math.sign(a.x+700),a.z,12,21,[11,15,30,41,23,19][i]]),
 ...viSites.map((a,i)=>[a.x,a.z<580?551:609,18,14,[46,83,59,29,40,50][i]]),
 ...ikoyiSites.map((a,i)=>[a.x,a.hotel?408:457,14,11,[35,50,10,14][i]]),
 ...[-454,-574].map(x=>[x,612,51,11,21]),
 ...[-106,-60,-26,26,60,106].flatMap(x=>[551,613].map(z=>[x-252,z,13,16,32]))
];
export function blockedAir(f,solid){
 const jet=f.type==='jet',sn=Math.sin(f.yaw),cs=Math.cos(f.yaw);
 const points=jet?[[0,0],[0,-11],[0,10],[-10.5,2],[10.5,2],[-7,1],[7,1]]:[[0,0],[3,0],[-3,0],[0,4],[0,-3]];
 for(const [a,b] of points){
   const x=f.x+cs*a+sn*b,z=f.z-sn*a+cs*b;
   if(obstacles.some(([cx,cz,w,d,h])=>f.h<h&&Math.abs(x-cx)<=w&&Math.abs(z-cz)<=d))return true;
   if(x< -717&&x> -780&&z>320&&z<491)continue;
   if(f.h<3||solid(x,f.h+1,z,1))return true;
 }
 return false;
}

export function aviation(scene,solid,settle,exit){
 const plane=airliner(),heli=makeHelicopter();
 // Give the player aircraft distinct navigation lights, rotor and gear.
 const unit=new T.BoxGeometry(),lens=new T.SphereGeometry(1,10,8);
 const metal=new T.MeshStandardMaterial({color:0x20373d,metalness:.5,roughness:.36});
 const stripeMat=new T.MeshStandardMaterial({color:0x078266});
 function piece(parent,geo,material,x,y,z,w,h,d){
   const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
 }
 const tail=new T.Group();tail.position.set(.2,.58,4.25);heli.add(tail);
 for(let j=0;j<3;j++)piece(tail,unit,metal,0,0,0,.08,1.68,.12).rotation.x=j*Math.PI/3;
 piece(heli,unit,metal,0,1.18,0,.17,.7,.17);
 piece(heli,lens,stripeMat,0,.15,1.18,.95,.62,1.04);
 const gear=plane.children.filter(m=>m.position.y<1.3);
 for(const k of [-1,1]){
   const light=new T.MeshBasicMaterial({color:k<0?0xff3322:0x37ff9c});
   piece(plane,lens,light,k*13.67,3.91,3.5,.17,.14,.22);
   piece(plane,lens,metal,k*5.8,1.85,.75,.71,.71,.33);
   piece(plane,unit,stripeMat,k*6.8,3,2.57,10,.056,.38).rotation.y=-k*.36;
   piece(heli,lens,light,k*1.12,-.3,.13,.11,.11,.11);
   piece(heli,lens,metal,k*.97,.22,.09,.26,.52,.83);
   piece(heli,unit,stripeMat,k*.64,.31,3.84,1.28,.08,.44);
 }
 const shadow=new T.Mesh(new T.CircleGeometry(1,36),new T.MeshBasicMaterial({color:0x08171c,transparent:true,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.visible=false;scene.add(shadow);
 plane.scale.setScalar(.77);
 const ring=new T.Mesh(new T.TorusGeometry(1,.035,8,64),new T.MeshBasicMaterial({color:0xffca4b,fog:false}));
 const pad=new T.Group(),mat=new T.MeshBasicMaterial({color:0xffdc69});
 const circle=new T.Mesh(new T.RingGeometry(7.6,8,64),mat);circle.rotation.x=-Math.PI/2;pad.add(circle);
 for(const x of [-1.8,0,1.8]){
   const stripe=new T.Mesh(new T.BoxGeometry(x?.8:3.6,.03,x?6:.8),mat);
   stripe.position.x=x;pad.add(stripe);
 }
 pad.position.set(-738,.66,395);
 scene.add(plane,heli,ring,pad);plane.visible=heli.visible=ring.visible=false;
 const panel=document.getElementById('flightPanel'),get=id=>document.getElementById(id);
 const held=new Map();
 let f,model,rotor=0;
 const action=(code,down,id)=>{
   if(!down){held.delete(id);return;}
   if(!f)return;
   if(code==='KeyR'){exit();return;}
   if(code==='KeyE'){if(!f.result)f.assist=!f.assist;return;}
   if(code==='KeyT'){if(f.result)start(f.type);return;}
   held.set(id,code);
 };
 for(const button of panel.querySelectorAll('button')){
   button.onpointerdown=e=>{
     e.preventDefault();button.setPointerCapture(e.pointerId);action(button.dataset.fly,true,e.pointerId);
   };
   button.onlostpointercapture=button.onpointercancel=button.onpointerup=e=>held.delete(e.pointerId);
 }
 function update(){
   const jet=f.type==='jet';
   model.position.set(f.x,f.h+(jet?.63:1.87),f.z);
   model.rotation.set(f.pitch,f.yaw,f.roll,'YXZ');
   if(!jet){heli.userData.spin(rotor);tail.rotation.x=rotor*35;}
   else for(const wheel of gear)wheel.visible=f.h<18||f.stage===f.route.gates.length;
   shadow.visible=f.h<32&&f.x< -718&&f.x> -779&&f.z>325&&f.z<486;
   shadow.material.opacity=.48*(1-f.h/32);
   shadow.position.set(f.x,.695,f.z);shadow.rotation.z=f.yaw;
   shadow.scale.set(jet?4:1.41,jet?11:2.7,1);
   const [x,z,h]=target(f);
   ring.visible=!!h&&!f.result;ring.position.set(x,h+1,z);
   ring.scale.setScalar(jet?22:16);
   ring.rotation.y=Math.atan2(f.x-x,f.z-z);
 }
 function start(type){
   f=newFlight(type);held.clear();
   model=type==='jet'?plane:heli;plane.visible=model===plane;heli.visible=model===heli;
   document.body.classList.add('airborne');panel.hidden=false;panel.classList.remove('finished');
   get('flyPower').textContent=type==='jet'?'Power':'Forward';
   get('flyBrake').textContent=type==='jet'?'Brake':'Reverse';
   update();
 }
 function stop(){
   held.clear();shadow.visible=plane.visible=heli.visible=ring.visible=false;panel.hidden=true;
   document.body.classList.remove('airborne');f=null;
 }
 function step(dt){
   if(f.result)return;
   const values=[...held.values()],key=(a,b)=>Number(values.includes(a)||values.includes(b));
   const power=key('KeyW','ArrowUp')-key('KeyS','ArrowDown');
   const steer=key('KeyA','ArrowLeft')-key('KeyD','ArrowRight');
   const lift=key('Space','KeyZ')-key('ShiftLeft','ShiftRight');
   flightStep(f,dt,{power,steer,lift},state=>blockedAir(state,solid));
   rotor+=dt;update();
   if(f.result==='success')f.prize=settle(f);
 }
 function display(touch){
   const jet=f.type==='jet',final=f.stage===f.route.gates.length;
   const {distance,delta,h}=guidance(f);
   const up=touch?'Climb':'Space',down=touch?'Down':'Shift',gas=touch?'Power':'W',brake=touch?'Brake':'S';
   let detail=(jet?'Cruise':'Fly forward')+' · Aim for '+h+' m altitude';
   if(jet&&!f.airborne&&!f.landed)detail='Hold '+gas+' + '+up+' to take off';
   else if(!jet&&!f.airborne)detail='Hold '+up+' to lift off';
   else if(final&&jet)detail=f.landed?'Hold '+brake+' to stop':f.assist?'Release power · Hold '+down+' to land':'Line up north · 17–26 m/s · Sink under 4 m/s';
   else if(final)detail=distance>8?'Return to the H · Stay above 30 m':'Release forward · Hold '+down+' to land';
   else if(jet&&f.speed<19)detail='Stall · Add power now';
   else {
     const diff=h-f.h;
     const cue=diff>6?up+' to climb':diff< -6?down+' to descend':'Hold altitude';
     detail=(jet?'':(touch?'Forward':'W')+' · ')+cue+' · '+h+' m';
   }
   const set=(id,s)=>{if(get(id).textContent!==s)get(id).textContent=s;};
   set('phase',f.route.title.toUpperCase()+'   /   ₦'+f.route.pay);
   set('objective',f.result?(f.prize?'Landed · +₦'+f.prize:f.result):final?(jet?'Runway 36':'Ikeja helipad'):'Gate '+(f.stage+1)+' / '+f.route.gates.length+' · '+Math.round(distance)+' m');
   set('detail',f.result?'Retry or return to the terminal':detail);
   get('progress').style.width=100*f.stage/f.route.gates.length+'%';
   set('flyAssist',f.assist?'Assist on':'Manual');
   get('flyRetry').hidden=!f.result;get('flyAssist').hidden=!!f.result;
   set('altitude',Math.round(f.h)+' m');set('airspeed',Math.round(f.speed*3.6)+' km/h');
   set('vertical',(f.climb>0?'+':'')+f.climb.toFixed(1)+' m/s');
   get('bearing').style.transform='rotate('+(-delta)+'rad)';
   panel.classList.toggle('finished',!!f.result);
   for(const b of panel.querySelectorAll('[data-hold]'))b.classList.toggle('held',[...held.values()].includes(b.dataset.fly));
 }
 return {start,stop,step,display,action,clear:()=>held.clear(),get state(){return f;}};
}
