import * as T from '/three.module.js';
import {airliner} from './ikeja.js';
import {hallZ,gateName,shuttlePose,arrival,turnaround} from './terminal.mjs';

const box=new T.BoxGeometry(),materials=new Map();
function piece(parent,x,y,z,w,h,d,color){
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.55}));
 const mesh=new T.Mesh(box,materials.get(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
}
const ink=0x172832,cream=0xf0e6cd,gold=0xfac34c,jade=0x006d5e;
const colors=[0xf0a016,0x2263bd,0x21aa84,0x973844,0x262c35];
function luggage(scene,n){
 const g=new T.Group();scene.add(g);g.visible=false;
 piece(g,0,.33,0,.41,.54,.28,colors[n%colors.length]);
 piece(g,0,.34,0,.07,.55,.29,cream);
 for(const k of [-1,1]){
   piece(g,k*.145,.05,0,.09,.1,.2,ink);
   piece(g,k*.085,.72,0,.025,.28,.025,ink);
 }
 piece(g,0,.87,0,.21,.04,.04,ink);
 return g;
}
export function terminalScenery(scene,section,solid,origin,person){
 const {block,sign}=section('Ikeja • Baggage and departure gates',405,-668);
 const b=(x,...args)=>block(x-origin,...args);
 const passengers=[],belts=[],airside=[],cases=[];
 for(const [i,z] of hallZ.entries()){
   for(const [dz,name,sub] of [[-17,'CLAIM  01','MATCH YOUR TAG'],[-11,'BAG DROP','CHECKED BAGS'],[13,'GATE  '+gateName(i),'BOARDING PASS']]){
     sign(-667.4-origin,3.68,z+dz,4.65,1.13,dz===13?jade:ink,name,sub,-Math.PI/2);
     b(-667.26,3.68,z+dz,.21,1.17,4.71,ink);
     for(const s of [-1,1])b(-667.25,4.86,z+dz+s*1.65,.043,1.25,.043,ink);
     const w=dz===-17?5:3.4;
     b(-666.7,.99,z+dz,2,.87,w,ink);solid(-666.7-origin,z+dz,2,w,.94);
     b(-666.7,1.42,z+dz,2.06,.12,w+.08,dz===13?jade:gold);
     if(dz!==13){
       for(let j=0;j<w/.22;j++)b(-666.7,1.51,z+dz-w/2+.1+j*.22,1.88,.08,.19,0x49515a);
     }else{
       b(-667.2,1.57,z+dz,.58,.13,.8,ink);b(-667.2,1.65,z+dz,.46,.04,.68,0x56f8ac);
       b(-661.2,2.65,z+dz,1.4,4.15,3.5,ink);solid(-661.2-origin,z+dz,1.4,3.5,4.15);
       b(-661.94,2.64,z+dz,.13,3.97,3.15,0x246076);
     }
   }
   for(const k of [-1,1]){
     b(-666.48,1.92,z+k*2,.22,.66,1.12,ink);
     b(-666.61,1.93,z+k*2,.06,.51,.98,0x2d92af);
   }
   for(let j=0;j<5;j++){
     const a=person((j+3*i)%8);scene.add(a);a.visible=false;
     passengers.push({a,i,z,j,bag:luggage(scene,j)});
   }
   belts.push([0,1,2].map(n=>luggage(scene,n)));
 }
 const personal=luggage(scene,0),checked=luggage(scene,0);
 const jet=airliner(),overflight=airliner();
 // Separate the through traffic vertically, above the 135 m player ceiling.
 for(const m of overflight.children){
   if(m.position.y<1.3)m.visible=false;
   if(m.material.color.getHex()===0x027b61)m.material.color.setHex(0xba4025);
 }
 const shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x09181b,transparent:true,depthWrite:false}));
 shadow.scale.set(3.8,14,1);
 scene.add(jet,overflight,shadow);
 const stairs=new T.Group(),loader=new T.Group();scene.add(stairs,loader);
 for(let n=0;n<12;n++){
   const h=(n+1)*.186;
   piece(stairs,0,h/2,-n*.34,1.58,h,.35,n%2?cream:0xb8ae9e);
   for(const k of [-1,1])if(n%3===0)piece(stairs,k*.77,h+.44,-n*.34,.05,.88,.05,ink);
 }
 for(const k of [-1,1])piece(stairs,k*.77,2.08,-1.86,.062,.062,4.34,gold).rotation.x=.5;
 piece(stairs,0,3.12,-4.07,1.26,1.91,.11,ink);
 piece(loader,0,1.37,0,1.44,.21,7.6,ink).rotation.x=.24;
 for(const k of [-1,1]){
   piece(loader,k*.68,1.54,0,.12,.15,7.6,gold).rotation.x=.24;
   piece(loader,k*.5,.55,2,.4,1,.92,ink);
 }
 for(let j=0;j<4;j++){
   const a=person(j+1);a.visible=false;scene.add(a);airside.push(a);
   cases.push(luggage(scene,j));
 }
 const wheels=jet.children.filter(m=>m.position.y<1.3);
 let held=false,time=0,clock=0,previous=0,dropTime=-10,pose=shuttlePose(0);
 const clamp=n=>Math.max(0,Math.min(n,1));
 function tick(dt,reserved){
   clock+=dt;
   held=reserved;
   if(!reserved)time=(time+dt)%turnaround;
   pose=shuttlePose(time);
   return pose;
 }
 function render(p,state,ride){
   const dt=Math.min(.15,clock-previous);previous=clock;
   const angle=clock*.071;
   overflight.position.set(-480+345*Math.cos(angle),172,328+345*Math.sin(angle));
   overflight.rotation.set(0,Math.PI-angle,-.17,'YXZ');
   overflight.visible=overflight.position.distanceToSquared(p)<510**2;
   shadow.visible=pose.h<13&&Math.hypot(p.x-pose.x,p.z-pose.z)<210;
   if(shadow.visible){
     shadow.position.set(pose.x,.64,pose.z);
     shadow.rotation.set(-Math.PI/2,pose.yaw,0,'YXZ');
     shadow.material.opacity=.38*(1-pose.h/13);
   }
   jet.visible=ride||Math.hypot(p.x-pose.x,p.z-pose.z)<440;
   if(jet.visible){
     jet.position.set(pose.x,.63+pose.h,pose.z);jet.rotation.set(pose.pitch,pose.yaw,pose.bank,'YXZ');
     for(const m of wheels)m.visible=pose.h<20;
   }
   const atStand=time<12||time>=arrival;
   stairs.visible=loader.visible=!held&&atStand&&Math.hypot(p.x+737,p.z-364)<175;
   const off=time>=arrival,elapsed=off?time-arrival:time;
   const detach=off?1-clamp(elapsed):clamp(elapsed-11);
   stairs.position.set(-729,.6,369.86+detach*7);
   loader.position.set(-743,.6,369.65+detach*7);
   for(const [j,a] of airside.entries()){
     const u=(elapsed-(off?1:0)-j*1.25)/4.1;
     a.visible=stairs.visible&&u>=0&&u<1;
     if(a.visible){
       const dist=(off?1-u:u)*7.5;
       a.position.set(-729,.62+clamp((dist-3.5)/4)*2.24,373.4-dist);
       a.rotation.y=off?Math.PI:0;a.userData.animate?.(clock,1.8,dt,'Walk');
     }
     const bag=cases[j],progress=(elapsed-(off?1:0)-j*1.27)/3.25;
     bag.visible=loader.visible&&progress>=0&&progress<1;
     if(bag.visible){
       const t=off?1-progress:progress;
       bag.position.set(-743,1.24+t*1.73,373.24-7.15*t);
       bag.children[0].material=materials.get(colors[ride&&j===0?state.tag:j]);
     }
   }
   for(const {a,i,z,j,bag} of passengers){
     const near=!ride&&Math.hypot(p.x+667,p.z-z)<32;
     a.visible=near;bag.visible=false;
     if(!near)continue;
     a.userData.underCover=true;
     // Travellers queue on the counter side of the aisle, leaving a clear path to every desk.
     const t=(clock+j*10+i*3)%50;
     const path=[[0,-659,-7],[5,-668.38,-7],[7,-668.38,-3],[11,-668.38,-3],
       [15,-668.38,-11],[18,-668.38,-11],[20,-669.1,-8],[26,-669.1,5],[30,-669.1,13],[31,-668.38,13],
       [33,-668.38,13],[35,-668.38,17],[39,-659,17],[50,-659,-7]];
     const k=path.findIndex(v=>v[0]>t),[ta,ax,az]=path[k-1],[tb,bx,bz]=path[k];
     const s=(t-ta)/(tb-ta),speed=Math.hypot(bx-ax,bz-az)/(tb-ta);
     a.position.set(ax+(bx-ax)*s,.58,z+az+(bz-az)*s);
     a.rotation.y=speed?Math.atan2(ax-bx,az-bz):-Math.PI/2;
     a.userData.animate?.(clock,Math.min(1.95,speed),dt);
     bag.visible=t<20;
     if(t<17)bag.position.set(a.position.x-.41,.59,a.position.z+.31);
     else if(t<18)bag.position.set(-668.79+(t-17)*1.49,.59+(t-17)*.96,z-11+.31*(18-t));
     else bag.position.set(-667.3+(t-18)*.76,1.55,z-11);
   }
   for(const [i,belt] of belts.entries())for(const [n,bag] of belt.entries()){
     bag.visible=!ride&&Math.hypot(p.x+667,p.z-hallZ[i])<32&&(state.stage==='claim'&&i!==state.from||n!==state.tag);
     if(bag.visible){
       const theta=clock*.66+n*2.0944;
       bag.position.set(-666.7+.61*Math.sin(theta),1.55,hallZ[i]-17+1.92*Math.cos(theta));
     }
   }
   personal.visible=state.stage==='drop'&&Math.hypot(p.x+669,p.z-hallZ[state.from])<20&&p.y<2;
   checked.visible=clock-dropTime<2;
   if(personal.visible){personal.position.set(p.x-.43,.59,p.z+.42);personal.children[0].material=materials.get(colors[state.tag]);}
   if(checked.visible){checked.position.x=-667.34+(clock-dropTime)*.7;}
 }
 return {tick,render,reset(){time=0;pose=shuttlePose(0);},get time(){return time;},get pose(){return pose;},
   drop(i,tag){dropTime=clock;checked.position.set(-667.34,1.55,hallZ[i]-11);checked.children[0].material=materials.get(colors[tag]);},
   blocks(x,z){return Math.abs(x+665)<14&&passengers.some(({a})=>a.visible&&Math.hypot(a.position.x-x,a.position.z-z)<.54);}};
}
