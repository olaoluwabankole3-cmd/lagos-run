import * as T from '/three.module.js';
import {mergeGeometries} from '/utils/BufferGeometryUtils.js';

// The cluster and console use separate textures updated on the same tick.
const themes={
 supra:['GR   /   SPORT','#ff633b'],gtd:['GTD   /   PERFORMANCE','#70beff'],
 range:['RANGE   /   TERRAIN','#bce1bc'],g63:['G 63   /   SPORT','#ff855d'],
 car:['CAMRY   /   ECO','#5ed6eb'],bus:['DANFO   /   LAGOS','#ffbf42'],
 police:['PATROL   /   UNIT 01','#9abaff']
};
function instruments(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=304;
 const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
 const aux=document.createElement('canvas');aux.width=512;aux.height=216;
 const display=new T.CanvasTexture(aux),g=aux.getContext('2d');
 display.colorSpace=T.SRGBColorSpace;
 function label(v,x,y,size,color='#edf4f6'){
   g.fillStyle=color;g.font='bold '+size+'px sans-serif';g.fillText(v,x,y);
 }
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const text=(v,x,y,n,color='#edf4f6')=>{
   c.fillStyle=color;c.font='bold '+n+'px sans-serif';c.textAlign='center';c.fillText(v,x,y);
 };
 function dial(x,value,max,step,label,accent){
   c.save();c.translate(x,151);
   const a=i=>Math.PI*(.76+1.48*i/max);
   const arc=(end,r,w,col)=>{
     c.beginPath();c.arc(0,0,r,a(0),a(end));c.lineWidth=w;c.strokeStyle=col;c.stroke();
   };
   arc(max,130,4,'#556269');arc(max,119,8,'#223237');
   if(value>0)arc(Math.min(value,max),119,8,accent);
   for(let i=0;i<=max*5/step;i++){
     const t=i*step/5,cs=Math.cos(a(t)),sn=Math.sin(a(t)),r=i%5?106:99;
     c.strokeStyle=i%5?'#829196':'#e6eae8';c.lineWidth=i%5?1.5:3;
     c.beginPath();c.moveTo(r*cs,r*sn);c.lineTo(112*cs,112*sn);c.stroke();
     if(!(i%5))text(t,82*cs,82*sn+6,17);
   }
   text(label,0,83,16,'#acc0c4');
   c.rotate(a(Math.min(value,max)));c.fillStyle='#ff653e';
   c.beginPath();c.moveTo(-13,-5);c.lineTo(110,0);c.lineTo(-13,5);c.fill();
   c.beginPath();c.arc(0,0,9,0,Math.PI*2);c.fillStyle='#bac2c6';c.fill();c.restore();
 }
 function paint({speed,style,minute,fuel,failed,brake,lights,top,drive}){
   const [title,color]=themes[style]??themes.car;
   const kmh=Math.round(Math.abs(speed)*3.6),bus=style==='bus';
   const limit=bus?160:top>175?360:280;
   const gear=drive?.gear??(speed<-.25?'R':kmh<1?'N':Math.min(bus?5:7,1+Math.floor(kmh/(bus?24:38))));
   const rpm=drive?drive.rpm/1000:failed||fuel===0?0:Math.min(7.6,.82+kmh/(typeof gear==='number'?7+gear*4.6:12));
   c.fillStyle='#070e13';c.fillRect(0,0,1024,304);
   dial(154,kmh,limit,limit===360?60:bus?20:40,'km/h',color);
   dial(870,rpm,8,1,'×1000 rpm',color);
   text(title,512,40,23,color);
   text(kmh,511,165,119);text('km/h',513,198,22);
   text(gear,343,143,53,color);
   if(lights)text('◀)))',677,83,21,'#74edb2');
   if(brake)text('BRAKE',676,143,20,'#ff7557');
   if(failed)text('ENGINE',676,187,20,'#ff7557');
   const stamp=n=>String(Math.floor(n)).padStart(2,'0');
   text(stamp(minute/60)+':'+stamp(minute%60),414,266,30);
   if(fuel!=null){
     text('FUEL',540,262,18,'#ccdadc');
     for(let i=0;i<10;i++){c.fillStyle=i<fuel/10?(fuel<=10?'#ff693a':color):'#28353b';c.fillRect(583+i*12,243,9,21)}
   }
   g.fillStyle='#0a141b';g.fillRect(0,0,512,216);
   label('LAGOS   /   NG',22,38,23,color);
   label(stamp(minute/60)+':'+stamp(minute%60),385,41,31);
   g.fillStyle='#344146';g.fillRect(20,58,472,2);
   label('GEAR',22,101,20,'#9eb1b4');label(gear,30,175,66,color);
   label(fuel==null?'VEHICLE':Math.ceil(fuel)+'%   FUEL',135,109,30);
   if(fuel!=null)for(let i=0;i<30;i++){
     g.fillStyle=i<fuel*.3?(fuel<10?'#ff7535':color):'#304146';
     g.fillRect(135+i*11,127,8,17);
   }
   label(failed?'ENGINE FAULT':brake?'BRAKE':lights?'LIGHTS ON':title,135,189,23,failed||brake?'#ff795a':color);
   display.needsUpdate=map.needsUpdate=true;
 }
 return {paint,map,display};
}
export function createCockpit(){
 const dash=new T.Group(),hub=new T.Group(),mirror=new T.Group();
 dash.name='Driver instruments';hub.name='Wheel controls';mirror.name='Rear-view mirror';
 const panel=instruments();
 const basic=opts=>new T.MeshBasicMaterial({...opts,toneMapped:false});
 const surface=(color,roughness=.7,metalness=.08)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const leather=surface(0x202329),steel=surface(0x90999f,.31,.65),black=surface(0x090c10),thread=surface(0xcb6231);
 const cube=new T.BoxGeometry();
 function part(parent,mat,x,y,z,w,h,d,angle=0,geometry=cube){
   const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.x=angle;
   parent.add(m);return m;
 }
 function screen(parent,map,x,y,z,w,h){
   const m=part(parent,basic({map}),x,y,z,w,h,1,0,new T.PlaneGeometry());return m;
 }
 // All coordinates relative to the steering column.
 part(dash,leather,.40,-.144,-.345,1.79,.37,.42);
 part(dash,black,.40,.03,-.435,1.77,.048,.42);
 part(dash,leather,.40,-.016,-.217,1.79,.054,.16);
 part(dash,thread,.40,-.018,-.135,1.76,.002,.004);
 part(dash,black,.408,-.188,-.135,.348,.53,.10,-.15);
 part(dash,steel,.408,.021,-.112,.311,.143,.031);
 part(dash,black,.408,.021,-.101,.308,.14,.025);
 screen(dash,panel.display,.408,.021,-.086,.29,.122);
 for(let i=0;i<48;i++)part(dash,black,.606+i*.012,.028,-.233,.006,.004,.04);
 for(const side of [-1,1]){

   part(dash,steel,.406+side*.852,-.072,.01,.022,.02,.62);
 }
 part(dash,steel,.40,-.046,-.134,1.66,.009,.009);
 part(dash,black,.40,-.068,-.134,1.66,.031,.01);
 for(const x of [-.323,.68,1.02]){
   part(dash,steel,x,.012,-.154,.176,.082,.037);
   part(dash,black,x,.012,-.132,.17,.075,.012);
   for(let i=-2;i<=2;i++)part(dash,leather,x,.012+i*.012,-.123,.164,.004,.012);
   part(dash,steel,x,.013,-.115,.043,.009,.009);
 }
 part(dash,black,0,.043,-.158,.492,.17,.091,-.21);
 part(dash,leather,0,.133,-.184,.51,.019,.166,-.08);
 screen(dash,panel.map,0,.043,-.108,.463,.137).rotation.x=-.21;
 for(const x of [.30,.408,.516]){
   for(const [z,r,mat] of [[-.076,.037,steel],[-.068,.032,black]]){
     part(dash,mat,x,-.142,z,1,1,1,Math.PI/2,new T.CylinderGeometry(r,r,.045,24));
   }
   part(dash,thread,x,-.12,-.043,.003,.013,.004);
 }
 for(const side of [-1,1]){
   part(hub,leather,side*.098,0,.016,.127,.048,.036);
   part(hub,steel,side*.103,-.026,.026,.095,.006,.012);
   for(let j=0;j<3;j++)part(hub,black,side*(.086+.018*j),.003,.037,.016,.027,.006);
   part(hub,steel,side*.034,-.106,.009,.018,.105,.014).rotation.z=side*.19;
 }
 part(hub,leather,0,0,.038,.087,.069,.034,0,new T.SphereGeometry(1,32,16));
 part(hub,steel,0,0,.072,1,1,1,0,new T.TorusGeometry(.021,.0025,8,28));
 part(hub,thread,0,.162,0,.015,.034,.04);
 for(const group of [dash,hub]){
   for(const mat of [leather,steel,black,thread]){
     const items=group.children.filter(o=>o.material===mat);
     const merged=mergeGeometries(items.map(o=>{o.updateMatrix();return o.geometry.clone().applyMatrix4(o.matrix)}));
     group.remove(...items);group.add(new T.Mesh(merged,mat));
   }
 }
 const target=new T.WebGLRenderTarget(384,112);
 target.texture.repeat.x=-1;target.texture.offset.x=1;
 part(mirror,black,0,.055,-.014,.021,.11,.018);
 part(mirror,leather,0,0,0,.254,.082,.021);
 const glass=screen(mirror,target.texture,0,0,.012,.241,.069);
 glass.material.toneMapped=true;
 const rear=new T.PerspectiveCamera(24,384/112,.16,100);
 const panes=new Map();
 const eye=new T.Vector3(),q=new T.Quaternion();
 let nextMirror=-1,nextPanel=-1,active=null,lastTime=-1;
 function close(){
   if(!active)return;
   for(const [m,opacity] of panes)m.opacity=opacity;
   panes.clear();
   dash.removeFromParent();hub.removeFromParent();mirror.removeFromParent();active=null;
 }
 function view(camera,model,info){
   const wheel=model.userData.wheel;
   if(active!==model||info.time<lastTime){
     close();active=model;
     model.traverse(o=>{
       const m=o.material;
       if(m?.name==='Safety glazing'&&!panes.has(m)){panes.set(m,m.opacity);m.opacity=.155}
     });
     model.add(dash,mirror);wheel.add(hub);
     nextMirror=nextPanel=-1;
   }
   lastTime=info.time;
   if(info.time>=nextPanel){panel.paint(info);nextPanel=info.time+.065}
   model.worldToLocal(wheel.getWorldPosition(dash.position));
   const origin=dash.position;
   eye.copy(origin);eye.z+=.458;eye.y+=.328;
   eye.x+=.011*info.steer;eye.z-=.018*info.inertia;
   mirror.position.copy(origin);mirror.position.add(new T.Vector3(.352,['gtd','police'].includes(info.style)?.361:.414,-.108));
   mirror.rotation.set(.06,-.50,0,'YXZ');
   camera.position.copy(model.localToWorld(eye));
   model.getWorldQuaternion(camera.quaternion);
   camera.quaternion.multiply(q.setFromEuler(new T.Euler(-.205-info.pitch,info.yaw-info.steer*.034,0,'YXZ')));
 }
 function reflect(renderer,scene,player,time,compact){
   if(!active||time<nextMirror)return;
   nextMirror=time+(compact?.14:.074);
   rear.position.copy(player.localToWorld(eye.set(0,1.37,1.25)));
   rear.quaternion.copy(player.getWorldQuaternion(q));rear.rotateY(Math.PI);rear.rotateX(-.07);
   const old=renderer.getRenderTarget(),visible=player.visible,shadow=renderer.shadowMap.autoUpdate;
   try{
     player.visible=false;renderer.shadowMap.autoUpdate=false;
     renderer.setRenderTarget(target);renderer.render(scene,rear);
   }finally{
     renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=shadow;player.visible=visible;
   }
 }
 return {view,close,reflect};
}
