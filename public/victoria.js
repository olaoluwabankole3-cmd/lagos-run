import * as T from '/three.module.js';
import {viSites,viLand,clubOpen,viLight} from './victoria.mjs';
import {makeCar} from './city.js';

export function buildVictoria(scene,section,solid,origin,person){
 const {block,sign}=section('Victoria Island • Exchange Boulevard',580);
 const b=(x,...args)=>block(x-origin,...args);
 const wall=(x,z,w,d,h,c,kind)=>{
   b(x,.55+h/2,z,w,h,d,c);solid(x-origin,z,w,d,h,kind);
 };
 const ink=0x182938,ivory=0xeee2c9,brass=0xc8954b,stone=0xb6b4ac,glass=0x204759;
 const lamps=[],staff=[],signals=[],cars=[],panels=[];
 const glow=new T.BoxGeometry();
 function strip(x,y,z,w,h,d,color){
   const mesh=new T.Mesh(glow,new T.MeshBasicMaterial({color}));
   mesh.position.set(x,y,z);mesh.scale.set(w,h,d);scene.add(mesh);return mesh;
 }
 for(const [x,z,w,d] of viLand)b(x,-.25,z,w,1.55,d,stone);
 b(-30,.54,580,202,.03,18,0x343c42);
 for(const z of [571,589])wall(-122.5,z,17,.32,1,ink);
 for(const z of [520.3,639.7])wall(-18,z,191,.45,1,ink);
 for(const z of [545.5,614.5])wall(-113.7,z,.4,51,1,ink);
 wall(77.7,580,.4,120,1,ink);
 for(const z of [571.35,588.65])b(-29,.56,z,200,.02,.14,ivory);
 for(let x=-128;x<69;x+=6)if(Math.min(Math.abs(x+47),Math.abs(x-11))>4)b(x,.56,580,3,.02,.14,brass);
 for(const x of [-47,11]){
   b(x,.54,580,12,.022,118,0x444b4d);
   for(let i=-6;i<=6;i++)b(x,.574,580+i*1.34,3,.015,.72,ivory);
   for(const s of [-1,1]){
     const a=x-s*7,z=580+s*9.6;
     wall(a,z,.22,.22,4,ink,'metal');
     b(a,4.4,z,.49,1.36,.74,ink);
     b(x-s*2.7,.578,580+s*4.51,.21,.014,8.67,ivory);
     for(const [n,color] of ['red','amber','green'].entries()){
       const lamp=strip(a-.26*s,4.82-.42*n,z,.1,.31,.34,0x19212a);
       signals.push({lamp,x,color});
     }
     for(let i=0;i<6;i++)b(x,.57,580+s*(15+i*8),.14,.02,4,ivory);
   }
 }
 for(const z of [570,590])wall(-109,z,.31,.31,7,ink);
 b(-109,7.35,580,.41,.35,20,ink);
 sign(-109-origin-.22,6.7,580,13,2.4,0x104d49,'VICTORIA ISLAND','EXCHANGE BOULEVARD    ↑',-Math.PI/2);
 for(const [i,s] of viSites.entries()){
   const {x,color:c}=s,dir=s.z<580?1:-1,z=580-dir*29,front=z+dir*14,face=dir>0?0:Math.PI;
   const club=s.id==='pulse',dealer=s.car!=null;
   b(x,.54,z,36,.056,28,club?ink:ivory);
   wall(x,z-dir*14,36,.32,4.6,c);
   for(const k of [-1,1]){
     wall(x+k*18,z,.34,28,4.6,ink);
     wall(x+k*10,front,16,.31,4.6,glass);
     for(let j=2;j<=18;j+=2)b(x+k*j,2.86,front,.15,4.64,.46,brass);
     for(let j=-12;j<=12;j+=3)b(x+k*18.2,2.84,z+j,.18,3.7,2.78,glass);
     wall(x+k*6,front+dir*2,.36,.36,4.6,c);
     for(const j of [-9,1,9]){
       if(dealer&&k===1&&j>0)continue;
       const a=x+k*10,t=z+dir*j;
       wall(a,t,3.5,1.25,.8,club?0xb52d68:c);
       b(a,1.66,t-dir*.5,3.5,.7,.22,c);
       wall(a,t+dir*2,2,1,.59,ink);
       b(a,1.18,t+dir*2,2.1,.09,1.1,brass);
       b(a,4.43,t,.08,1.45,.08,ink);b(a,3.74,t,.85,.24,.85,0xffdb9b);
     }
     wall(x+k*17,580-dir*11,4,1.5,.59,ink);
     b(x+k*17,1.43,580-dir*11,3.84,.67,1.44,0x376144);
   }
   wall(x,z-dir*1.7,7,1.1,1,club?0xac317b:c);
   b(x,1.62,z-dir*1.7,7.2,.16,1.22,brass);
   sign(x-origin,3.47,z-dir*4.1,7.6,1.5,c,s.title.toUpperCase(),s.sub.toUpperCase(),face);
   b(x,3.47,z-dir*4.22,7.7,1.62,.2,ink);
   wall(x,z-dir*4.22,7.7,.2,3.45,ink);
   b(x,5.26,z,37,.39,29,ivory);
   b(x,5.15,front+dir*1.8,13,.46,4,c);
   sign(x-origin,4.92,front+dir*3.84,12,1.95,c,s.title.toUpperCase(),s.sub.toUpperCase(),face);
   const floors=[11,22,15,6,9,12][i],high=floors*3.35;
   b(x,5.4+high/2,z,34,high,26,glass);
   for(let j=0;j<floors;j++){
     const y=5.5+j*3.35;
     b(x,y,z,35,.41,27,i%2?ink:stone);
     for(const k of [-1,1]){
       b(x+k*17.12,y+1.6,z,.26,2.65,25,i%2?0x213e4c:0x366074);
       b(x,y+1.55,z+k*13.1,33,.12,.27,brass);
       b(x+((j*7+i*5)%15-7)*2,y+1.68,z+k*13.14,1.76,2.27,.16,0xe6b572);
     }
   }
   for(const k of [-1,1]){
     for(let a=-16;a<=16;a+=2)b(x+a,5.4+high/2,z+k*13.3,.15,high,.45,i%2?brass:stone);
     for(let a=-12;a<=12;a+=3)b(x+k*17.4,5.4+high/2,z+a,.45,high,.19,stone);
   }
   b(x,5.65+high,z,35,.64,27,c);b(x,7.3+high,z,24,3.1,17,ink);
   if(dealer){
     const model=makeCar(i?0x43678a:0xc81823,i?'gtd':'supra');
     model.position.set(x+10,.77,z+5);model.rotation.y=Math.PI/2;
     scene.add(model);cars.push(model);wall(x+10,z+5,5.6,2.7,.22,ink);
     solid(x+10-origin,z+5,5.1,2.4,1.55);
     for(const k of [-1,1])b(x+10+k*1.68,.566,568,.12,.025,5.7,brass);
     b(x+10,.566,565.5,3.4,.025,.12,brass);
   }
   if(club)for(let j=-3;j<=3;j++){
     panels.push(strip(x+j*1.2,.59,z-7,1.14,.035,6,0x8948bf));
     panels.push(strip(x+j*1.2,3.8,front-.3,1.12,.15,.18,0xff4594));
   }
   const agent=person(i+1);agent.position.set(x,.57,z-dir*2.84);agent.rotation.y=dir>0?Math.PI:0;
   scene.add(agent);staff.push(agent);
   const l=new T.PointLight(club?0xff4499:0xffdaae,42,12,1.6);l.position.set(x,3.9,s.z);scene.add(l);lamps.push(l);
 }
 return (p,time,minute)=>{
   for(const a of staff){a.visible=a.position.distanceToSquared(p)<34**2;if(a.visible)a.userData.animate?.(time,0,0);}
   for(const a of cars)a.visible=a.position.distanceToSquared(p)<50**2;
   for(const a of lamps)a.visible=a.position.distanceToSquared(p)<12**2;
   for(const {lamp,x,color} of signals){
     lamp.visible=lamp.position.distanceToSquared(p)<140**2;
     lamp.material.color.setHex(viLight(x,time)===color?({red:0xff2510,amber:0xffaf00,green:0x36ff89})[color]:0x19212a);
   }
   panels.forEach((a,i)=>{
     a.visible=clubOpen(minute)&&a.position.distanceToSquared(p)<65**2;
     if(a.visible)a.material.color.setHSL((time*.31+i*.09)%1,.88,.5);
   });
 };
}
