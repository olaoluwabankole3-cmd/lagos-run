import {clipInstances} from './render-budget.js';
import * as T from '/three.module.js';
import {sway} from './breeze.mjs';
import {palmGeometry} from './waterfront.js';
import {addresses,ikejaLand,runs} from './ikeja.mjs';

export function airliner(){
 const jet=new T.Group(),paint=new T.MeshStandardMaterial({color:0xeceeea,roughness:.32}),
   green=new T.MeshStandardMaterial({color:0x027b61}),dark=new T.MeshStandardMaterial({color:0x192631});
 function part(geo,mat,x,y,z,w,h,d){
   const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);jet.add(m);return m;
 }
 const sphere=new T.SphereGeometry(1,24,14),cube=new T.BoxGeometry();
 part(sphere,paint,0,3.2,0,1.7,1.7,16);
 part(sphere,dark,0,3.87,-13,.96,.37,1.7);
 part(sphere,green,0,3.08,0,1.73,.55,15.5);
 for(const side of [-1,1]){
   part(cube,paint,side*7,2.84,1,14,.28,3.6).rotation.y=-side*.36;
   part(cube,green,side*13.45,3.37,3.51,.16,1.22,2.3).rotation.z=-side*.35;
   part(cube,green,side*3,3.44,12.4,6.9,.19,1.89).rotation.y=-side*.39;
   part(sphere,paint,side*5.8,1.85,-.9,1,1,2.15);
   part(sphere,dark,side*5.8,1.87,-2.48,.77,.77,.29);
   for(let j=-6;j<=6;j++)part(sphere,dark,side*1.56*Math.sqrt(1-(j*1.6/16)**2),3.79,j*1.6,.12,.17,.23);
   part(cube,dark,side*1.65,1.15,2,.34,2,.33);
   part(sphere,dark,side*1.65,.45,2,.47,.48,.48);
 }
 part(cube,green,0,5.36,12.6,.3,5.6,3.3).rotation.x=.45;
 part(cube,dark,0,1.14,-9,.42,2,.52);
 return jet;
}
export function buildIkeja(scene,section,solid,origin,person){
 const {block,sign}=section('Ikeja • Airport Road',490,-711);
 const b=(x,...args)=>block(x-origin,...args);
 const wall=(x,z,w,d,h,c,kind)=>{
   b(x,.55+h/2,z,w,h,d,c);solid(x-origin,z,w,d,h,kind);
 };
 const slate=0x1b303a,white=0xf1eadc,green=0x006453,gold=0xffbc39,glass=0x204456,road=0x343d43;
 const actors=[],lights=[],trees=[],jets=[];
 for(const [x,z,w,d] of ikejaLand)b(x,-.25,z,w,1.56,d,0xbeb6a6);
 for(const z of [320.3,659.7])wall(-711,z,137,.5,1,white);
 wall(-779.6,490,.5,339,1,white);
 for(const [a,end] of [[320,571],[589,660]])wall(-642.3,(a+end)/2,.5,end-a,1,white);
 for(const z of [571,589])wall(-636,z,13,.35,1.1,slate);
 b(-700,.54,490,28,.04,336,road);
 b(-662,.54,580,64,.035,17,road);
 for(const x of [-713.6,-706.8,-700,-693.2,-686.4]){
   for(let z=328;z<656;z+=7)if(Math.abs(z-580)>11)b(x,.576,z,.145,.015,x===-700?7:3.6,x===-700?gold:white);
 }
 for(let x=-681;x<-630;x+=6)b(x,.575,580,3,.015,.14,white);
 for(const z of [403,487,564,648])for(let i=-9;i<=9;i++)b(-700+i*1.45,.58,z,.77,.019,3,white);
 for(const {x,from,to,dir} of runs)for(const place of [from,to]){
   for(const k of [-1,1])b(x+k*2.8,.596,place.z,.17,.03,10,gold);
   for(const k of [-1,1])b(x,.596,place.z+k*5,5.6,.03,.17,gold);
   b(x,.6,place.z+dir*3,1.7,.026,.28,white);
   for(const k of [-1,1])b(x+k*.44,.6,place.z+dir*3.45,.19,.03,1.3,white,0,-dir*k*.77);
   const px=x-dir*5.1,pz=place.z+5;
   wall(px,pz,.16,.16,3.6,slate,'metal');
   for(const side of [-1,1])sign(px-origin,3.52,pz+side*.11,4.7,1.55,green,place===from?'PICK UP':'DROP OFF',place===from?to.title.toUpperCase():place.title.toUpperCase(),side>0?0:Math.PI);
 }
 for(const z of [571,589])wall(-658,z,.4,.4,7,slate);
 b(-658,7.38,580,.42,.4,18.5,slate);
 sign(-657.77-origin,6.65,580,13.6,2.46,green,'IKEJA','AIRPORT   →      /      ←   GRA',Math.PI/2);
 for(const z of [344,407,482,555,643]){
   for(const k of [-1,1]){
     const x=-700+k*15;
     wall(x,z,.23,.23,7.2,slate,'metal');
     b(x-k*1.58,7.67,z,3.35,.17,.22,slate);b(x-k*3,7.49,z,1.22,.22,.56,white);
   }
 }
 for(const [i,a] of addresses.entries()){
   const dir=a.x>-700?1:-1,x=a.x+4*dir,z=a.z,front=x-12*dir,face=-dir*Math.PI/2;
   const terminal=a.kind==='terminal',c=[green,0x194c77,0x905037,0x402840,0x134270,0xb84420][i];
   b(x,.55,z,24,.06,42,white);wall(x+12*dir,z,.32,42,5,c);
   for(const k of [-1,1]){
     wall(x,z+k*21,24,.35,5,white);
     wall(front,z+k*11.75,.34,18.5,5,glass);
     for(let j=2.5;j<21;j+=2)b(front,3,z+j*k,.61,5,.18,white);
     wall(front-dir*3,z+8*k,.46,.46,5,c);
     for(const q of [-6,3]){
       wall(x+dir*q,z+k*12,1.4,6,.72,terminal?slate:c);
       b(x+dir*(q+.58),1.65,z+k*12,.21,.83,6,c);
       if(terminal)for(let j=-2;j<=2;j++)b(x+dir*q,1.34,z+k*12+j,.96,.17,.92,0x43717b);
     }
     if(a.kind==='store')for(let j=0;j<5;j++){
       const p=z+k*(4+j*2.8);wall(x+dir*9,p,1.8,2.5,1.1,slate);
       b(x+dir*9,2.4,p,.14,1.3,2.1,0x4b98b4);
     }
   }
   wall(x,z,1.4,8,1.03,c);b(x,1.64,z,1.54,.16,8.3,gold);
   wall(x+dir*3.6,z,.16,9,3.9,slate);
   sign(x+dir*3.47-origin,3.48,z,8.9,1.49,c,terminal?"CHECK IN":a.title.toUpperCase(),terminal?a.title.toUpperCase():a.sub.toUpperCase(),face);
   b(x,5.7,z,25,.46,43,white);b(front-dir*2,5.48,z,5,.39,39,c);
   sign(front-dir*4.54-origin,5.12,z,15.5,2.18,c,a.title.toUpperCase(),a.sub.toUpperCase(),face);
   const floors=[1,2,6,9,4,3][i];
   for(let j=0;j<floors;j++){
     const y=7.64+j*3.6;
     b(x,y,z,23,3.6,41,glass);
     b(x,y+1.75,z,25,.38,43,white);
     for(let k=-19;k<=19;k+=2)b(front,y,z+k,1.32,3.52,.23,terminal?white:c);
     for(const side of [-1,1])for(let k=-10;k<=10;k+=2)b(x+k,y,z+side*20.6,.18,3.51,.38,c);
   }
   b(x,6.7+floors*3.6,z,18,1.5,35,c);
   const clerk=person(i);clerk.position.set(x+dir*1.65,.58,z);clerk.rotation.y=dir*Math.PI/2;scene.add(clerk);actors.push(clerk);
   solid(clerk.position.x-origin,z,.61,.61,1.82);
   const lamp=new T.PointLight(0xffe5bc,62,13,1.72);lamp.position.set(a.x,4.25,z);scene.add(lamp);lights.push(lamp);
 }
 // Secured apron. The shuttle uses the north stand at z=364.
 solid(-748-origin,406,62,169,3,'metal');
 b(-748,.55,406,62,.065,167,0x737d80);
 b(-768,.59,406,19,.025,164,road);
 for(let z=329;z<485;z+=8){
   b(-768,.62,z,.37,.03,4,white);
   for(const k of [-1,1])b(-768+k*9,.66,z,.29,.15,.49,gold);
   b(-717,1.8,z,.19,2.5,.19,slate);
 }
 for(const y of [.96,1.87,2.86])b(-717,y,406,.15,.09,168,slate);
 for(const z of [427]){
   const jet=airliner();scene.add(jet);jet.position.set(-737,.6,z);jet.rotation.y=-Math.PI/2;jets.push(jet);
   b(-728,.61,z,21,.03,.27,gold);
 }
 b(-732,15,468,7,29,7,white);
 b(-732,29,468,14,1,14,slate);
 b(-732,32,468,12,5,12,glass);
 b(-732,35,468,14,.77,14,white);
 b(-732,38,468,.38,7,.38,slate);b(-732,41.5,468,.66,.66,.66,0xff3322);
 for(const x of [-716,-684])for(const z of [337,393,417,463,494,544,559,596,640]){
   trees.push(new T.Matrix4().makeRotationY(z).setPosition(x,.55,z));solid(x-origin,z,1.4,1.4,5,'tree');
   b(x,.86,z,2,.65,2,slate);b(x,1.2,z,1.84,.08,1.84,0x36592e);
 }
 const palms=new T.InstancedMesh(palmGeometry(true),sway(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})),trees.length);
 trees.forEach((m,i)=>palms.setMatrixAt(i,m));scene.add(palms);
 return (p,time,view)=>{
   palms.visible=Math.hypot(p.x+700,p.z-490)<330;
   if(palms.visible)clipInstances(palms,view);
   for(const jet of jets)jet.visible=p.distanceToSquared(jet.position)<185**2;
   for(const a of actors){a.visible=a.position.distanceToSquared(p)<42**2;if(a.visible)a.userData.animate?.(time,0,0);}
   for(const l of lights)l.visible=l.position.distanceToSquared(p)<13**2;
 };
}
