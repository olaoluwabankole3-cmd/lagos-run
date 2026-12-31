import {clipInstances} from './render-budget.js';
import {sway} from './breeze.mjs';
import {palmGeometry} from './waterfront.js';
import * as T from '/three.module.js';
import {mainlandLand,stopsML,markets,flats,towns,mainlandSites} from './mainland.mjs';

export function buildMainland(scene,section,solid,origin,person){
 const {block,sign}=section('Mainland • Market Road',580,-512);
 const b=(x,...a)=>block(x-origin,...a);
 const wall=(x,z,w,d,h,c,kind)=>{
   b(x,.55+h/2,z,w,h,d,c);solid(x-origin,z,w,d,h,kind);
 };
 const sand=0xc6a47c,cream=0xf3dfb5,ink=0x213133,blue=0x245375,red=0xb93b20,green=0x176053,yellow=0xffbe36;
 const people=[],lights=[];
 for(const [x,z,w,d] of mainlandLand)b(x,-.25,z,w,1.56,d,sand);
 b(-500,.54,580,254,.03,16,0x434243);
 for(let x=-618;x<-374;x+=7)b(x,.563,580,3,.015,.15,yellow);
 for(const z of [572.25,587.75])b(-501,.565,z,253,.02,.16,cream);
 for(const z of [570.95,589.05])wall(-383.5,z,21,.42,1.1,ink);
 for(const z of [514.3,645.7])wall(-512,z,235,.5,1,cream);
 for(const z of [542.5,617.5])wall(-629.7,z,.55,57,1,cream);
 for(const z of [542.5,617.5])wall(-394.3,z,.55,57,1,cream);
 for(const z of [570.6,589.4])wall(-399,z,.34,.34,7,ink);
 b(-399,7.44,580,.42,.43,19,ink);
 sign(-398.76-origin,6.64,580,13,2.4,green,'MAINLAND','YABA     /     SURULERE',Math.PI/2);
 // Planted kerbs leave the crossing and the station approach clear.
 const palms=[];
 for(const {x} of stopsML)for(const k of [-1,1])for(const offset of [8,28,44]){
   for(const z of [569.2,591.2]){
     const a=x+k*offset;
     palms.push(new T.Matrix4().makeRotationY(a*z).setPosition(a,.55,z));
     solid(a-origin,z,1.45,1.45,5,'tree');
     b(a,.85,z,2.1,.59,2.1,0x635e50);b(a,1.17,z,1.96,.07,1.96,0x3a6140);
   }
 }
 const foliage=new T.InstancedMesh(palmGeometry(true),sway(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})),palms.length);
 palms.forEach((m,i)=>foliage.setMatrixAt(i,m));scene.add(foliage);
 for(const z of [570,590])for(let x=-627;x<-395;x+=2){
   if(stopsML.some(s=>Math.abs(s.x-x)<4))continue;
   b(x,.613,z,1.98,.15,.24,x%4===-1?ink:cream);
 }
 for(const {x,i} of stopsML){
   for(const k of [-1,1]){
     const a=x+k*17;
     wall(a,591,.16,.16,5.9,ink);
     b(a,6.37,590,.17,.14,2,ink);
     b(a,6.25,588.94,.59,.19,1.1,cream);
     sign(a-origin,4.37,590.83,3.6,1.37,i?blue:green,towns[i].toUpperCase(),'MARKET ROAD');
     b(a,4.37,591,3.64,1.4,.2,i?blue:green);
     for(let j=0;j<3;j++){
       const px=x+k*(19+10*j);
       b(px,1.25,556,6,1.42,1.2,0x865632);
       solid(px-origin,556,6,1.2,1.42);
       for(let row=0;row<3;row++)for(let col=0;col<6;col++)
         b(px+col-2.5,2.2+.37*row,556,.9,.35,.91,[green,red,cream,yellow,blue][(j+col+row)%5]);
     }
   }
 }
 // Isolated right of way, with the platforms on the south side.
 solid(-512-origin,527.5,235,26.6,3.5,'metal');
 b(-512,.55,539,234,.045,3.6,0x514b47);
 for(let x=-627;x<-395;x+=1.1)b(x,.6,539,.24,.1,2.8,0x695343);
 for(const z of [538.15,539.85])b(-512,.69,z,234,.12,.11,ink);
 for(let x=-624;x<-398;x+=15){
   b(x,3.35,536,.18,5.8,.18,ink);b(x,6,538, .12,.16,4.1,ink);
 }
 b(-512,5.94,539,234,.055,.06,ink);
 for(const {x,i} of stopsML){
   const accent=i?blue:green;
   b(x,.55,545,104,.06,8,0xbdb4a0);
   b(x,.59,541.35,104,.025,.38,yellow);
   for(const k of [-1,1]){
     wall(x+k*6.7,546,.28,.28,4,accent);
     wall(x+k*9,545,3,1,.55,0x775434);
     for(let j=0;j<5;j++){
       const a=x+k*(5+j*10);
       wall(a,525,9.7,17,9+((i+j)%3)*3,[0xc26e43,cream,0x739b93][j%3]);
       for(let y=2;y<9+((i+j)%3)*3;y+=3){
         b(a,y,533.56,7.7,1.56,.15,ink);
         for(let q=-3;q<=3;q+=2)b(a+q,y,533.7,.19,1.65,.21,cream);
       }
       b(a,10+((i+j)%3)*3,525,10,.5,17.7,red);
     }
   }
   b(x,4.61,545,16,.32,5,accent);
   sign(x-origin,4.43,547.7,11.9,1.85,red,towns[i].toUpperCase(),'M1    •    MARKET SHUTTLE',0);
   for(let j=-4;j<=4;j++)b(x,.578,580+j*1.65,3.75,.02,.75,cream);
   for(const k of [-1,1])for(let j=0;j<4;j++){
     const a=x+k*(11+j*10),color=[accent,red,yellow,blue][(j+i+(k===1?1:0))%4];
     wall(a,554,9.5,.3,3.15,0x986141);
     for(const side of [-1,1])wall(a+side*4.55,558,.14,.14,3.15,ink);
     wall(a,558,8.75,1.32,.9,0x8f5d35);
     for(let n=-5;n<=5;n++){
       b(a+n*.86,3.94,557,.862,.16,7.2,n%2?color:cream,.12);
       b(a+n*.86,3.28,560.53,.856,.5,.14,n%2?color:cream);
       for(let h=0;h<=Math.abs(n+j)%3;h++)b(a+n*.76,1.57+h*.21,558,.72,.21,1,[yellow,red,green,blue,cream][(n+5+j+h)%5]);
     }
     if(!j){
       const site=k===1?markets[i]:mainlandSites.find(s=>s.i===i&&s.kind==='food');
       sign(a-origin,3.58,560.64,8.5,1.45,accent,site.title.toUpperCase(),site.goods||'HOT FOOD   /   TAKEAWAY',0);
       const clerk=person(5+i+(k+1));scene.add(clerk);clerk.position.set(a,.55,556.65);clerk.rotation.y=Math.PI;
       people.push(clerk);solid(a-origin,556.65,.65,.65,1.8);
     }
   }
   for(const side of [-1,1]){
     wall(x+side*48,568,.22,.22,6.3,ink);
     b(x+side*48,6.8,569.1,.16,.17,2.4,ink);
     b(x+side*48,6.68,570,.65,.18,1.24,cream);
   }
   // Open central apartment and four walk-up blocks around its courtyard.
   for(let j=-2;j<=2;j++){
     const a=x+j*21,c=[0xbd653b,0xe9bf72,accent,0xc66a51,0x91aa86][j+2],w=j?16:26;
     const stories=2+(i+j+2)%3;
     // The two outer plots are built and occupied by the simulation.
     if(j===(i?-2:2))continue;
     if(j)wall(a,612,w,22,4,c);
     else{
       b(a,.55,612,w,.06,22,cream);
       wall(a,623,w,.35,4,c);
       for(const k of [-1,1]){
         wall(a+k*13,612,.36,22,4,cream);
         wall(a+k*7.45,601,11.1,.38,4,c);
         wall(a+k*7,610,4,1.4,.67,accent);
         b(a+k*7,1.55,610.6,4,.84,.23,accent);
         wall(a+k*7,608,3,1.2,.48,0x77422e);
         wall(a+k*7,618,4,4,.62,0x593e2e);
         b(a+k*7,1.26,618,4,.22,4,cream);
         b(a+k*7,1.47,619,3.6,.18,1,c);
       }
       b(a,4.64,600,10,.25,4,accent);
       sign(a-origin,4.24,597.86,9,1.6,accent,flats[i].title.toUpperCase(),'FLATS   /   ENQUIRIES INSIDE');
       const lamp=new T.PointLight(0xffd9a2,42,12,1.6);lamp.position.set(a,3.7,608);scene.add(lamp);lights.push(lamp);
     }
     b(a,4.55+stories*1.6,612,w,stories*3.2,22,c);
     for(let n=0;n<=stories;n++){
       const y=n?3+n*3.2:2.5;
       for(const k of [-1,1]){
         b(a+k*w*.26,y,600.74,w*.3,1.6,.2,ink);
         b(a+k*w*.26,y,600.6,.12,1.6,.22,cream);
         b(a+k*w*.32,y-.74,600.33,1,.52,.71,0xc9c6af);
       }
       if(n){
         b(a,y-1.55,600,w+1,.22,2.6,cream);
         b(a,y-.6,598.86,w,.11,.09,ink);
         for(let q=-w/2;q<=w/2;q++)b(a+q,y-1.04,598.86,.07,.94,.08,ink);
       }
     }
     for(const side of [-1,1])for(const dz of [-7,-2,3,8]){
       for(let n=0;n<=stories;n++){
         const y=n?3+n*3.2:2.5;
         b(a+side*(w/2+.06),y,612+dz,.14,1.58,2.45,ink);
         b(a+side*(w/2+.14),y,612+dz,.16,1.62,.13,cream);
       }
     }
     b(a,4.85+stories*3.2,612,w+1,.62,23,0x7c4231);
     b(a,6.23+stories*3.2,615,3.5,2.2,3.5,ink);
   }
 }
 const train=new T.Group(),doors=[],cube=new T.BoxGeometry(),materials=new Map();
 function part(x,y,z,w,h,d,color){
   if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.38,metalness:.26}));
   const m=new T.Mesh(cube,materials.get(color));m.position.set(x,y,z);m.scale.set(w,h,d);train.add(m);return m;
 }
 part(0,.92,0,14,.35,2.8,ink);part(0,3.93,0,14.3,.27,2.94,cream);
 part(0,2.45,-1.36,14,2.76,.1,blue);
 for(const k of [-1,1]){
   part(6.95*k,2.44,0,.14,2.78,2.74,red);
   part(4*k,1.56,1.36,6,.96,.14,cream);
   part(4*k,2,1.43,6,.23,.08,red);
   part(4*k,2.82,1.33,6,1.35,.12,ink);
   part(4*k,3.58,1.36,6,.44,.14,red);
   for(let j=1;j<=7;j+=2)part(j*k,2.83,1.4,.12,1.42,.13,cream);
   const leaf=new T.Group();train.add(leaf);
   for(const [y,h] of [[1.58,1],[3.59,.48]])leaf.add(part(0,y,1.56,1,h,.14,red));
   for(const edge of [-.46,.46])leaf.add(part(edge,2.72,1.56,.08,1.32,.14,red));
   doors.push(leaf);
 }
 scene.add(train);
 function move(x,door){
   train.position.set(x,0,539);
   doors.forEach((d,i)=>d.position.x=(i?1:-1)*(.5+door));
 }
 move(stopsML[0].x,0);
 return {move,update(p,time,view){
   foliage.visible=Math.hypot(p.x+512,p.z-580)<300;
   if(foliage.visible)clipInstances(foliage,view);
   train.visible=Math.hypot(train.position.x-p.x,p.z-539)<180;
   for(const a of people){a.visible=a.position.distanceToSquared(p)<45**2;if(a.visible)a.userData.animate?.(time,0,0);}
   for(const l of lights)l.visible=l.position.distanceToSquared(p)<12**2;
 }};
}
