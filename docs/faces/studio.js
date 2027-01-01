import * as T from '/three.module.js';
import {loadCharacter,characterClimate} from '/lead-character.js';
import {performance as playLine,raceLine,exchange} from '/face.mjs';
const cast=[
 [10,'Tare Briggs','Old Marina'],[5,'Kemi','Dispatch desk'],[0,'Dele','Market regular'],
 [2,'Sade','Sade’s Kitchen'],[3,'Kunle','Ferry landing'],[4,'Chidi','Fish market'],
 [1,'Ada','Quay Bank visitor'],[6,'Imani','Produce stalls'],[7,'Nuru','Market regular'],
 [8,'Ife','Ferry passenger'],[9,'Ayo','Ayo Adire'],[11,'Tomi Adebayo','Workshop'],[12,'Resident','Àjàlá Quay']
];
const $=id=>document.getElementById(id),stage=$('stage');
const compact=matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<650;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(25,1,.025,20);
const target=new T.Vector3();
const sun=new T.DirectionalLight(0xffdfc6,2.35),rim=new T.DirectionalLight(0xe3ebff,3.3);
sun.position.set(3,3.1,-3);rim.position.set(-2,2,3);
scene.add(sun,rim,new T.HemisphereLight(0xdfe9ff,0x9f7862,1.8));
const selected=(button,on)=>button.setAttribute('aria-pressed',String(on));
const slug=name=>name.split(' ')[0].toLowerCase();
let renderer,actor,index=0,ticket=0,portrait=true,yaw=-.19,angle=yaw,start=0,time=0,last=0;
let delivery,comparison=false;
const cache=new Map();
function frameFit(){
  if(!renderer)return;
  const w=stage.clientWidth,h=stage.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt((compact?540000:1320000)/(w*h))));
  renderer.setSize(w,h,false);camera.aspect=w/h;
  camera.updateProjectionMatrix();
}
function setup(){
  renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-label','Drag horizontally to rotate the character');
  stage.prepend(canvas);
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=e.clientX};
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return;
    angle+=(e.clientX-start)*.009;start=e.clientX;
  };
  new ResizeObserver(frameFit).observe(stage);
  frameFit();
}
function framing(close){
  portrait=close;
  selected($('close'),close);selected($('wide'),!close);
}
$('close').onclick=()=>framing(true);$('wide').onclick=()=>framing(false);
function stop(){
  delivery?.stop();delivery=null;$('line').textContent='';
  if(actor)actor.userData.face.expression='Natural';
}
function perform(next){
  if(!actor)return;
  stop();
  const face=actor.userData.face;
  const tare=cast[index][0]===10;
  for(const b of $('actions').children)selected(b,b.dataset.expression===next);
  if(next==='Talk'&&tare){
    delivery=playLine(actor);
    $('line').textContent=raceLine;
  }else if(next==='Talk'||next==='Listen'){
    const speaking=next==='Talk',partner={userData:{}};
    const phrase=speaking?'Good morning! Welcome back to the island. How have you been?':'Did you see what happened near the bridge?';
    delivery=exchange(speaking?actor:partner,speaking?partner:actor,phrase,speaking?'Trusted':'Wary');
    $('line').textContent=speaking?phrase:'Listening · “'+phrase+'”';
  }else face.expression=next;
  $('hint').textContent=delivery?'':'Drag to rotate';
}
for(const [value,text] of [['Natural','At rest'],['Smile','Smile'],['Doubt','Doubt'],['Focus','Focus'],['Talk','Speak'],['Listen','Listen']]){
  const button=document.createElement('button');button.textContent=text;button.dataset.expression=value;
  button.onclick=()=>perform(value);$('actions').append(button);
}
function release(model){
  const assets=new Set();
  model.traverse(o=>{
    if(!o.isMesh)return;
    assets.add(o.geometry);assets.add(o.material);
    if(o.skeleton)assets.add(o.skeleton);
    for(const x of Object.values(o.material))if(x?.isTexture)assets.add(x);
  });
  for(const item of assets)item.dispose();
}
async function show(id){
  const request=++ticket;
  stop();
  if(actor)scene.remove(actor);
  actor=null;
  index=(id+cast.length)%cast.length;
  const [i,name,role]=cast[index];
  $('name').textContent=name;$('role').textContent=role;
  $('count').textContent=String(index+1).padStart(2,'0')+' / '+cast.length;
  $('note').textContent=i===10?'Speak plays Tare’s temporary voice track. Listen shows a silent reaction.':'Speak and Listen use silent dialogue animation.';
  history.replaceState(null,'','#'+slug(name));
  const list=$('cast'),card=list.children[index];
  for(const b of list.children)selected(b,card===b);
  list.scrollLeft=card.offsetLeft-list.firstChild.offsetLeft+(card.offsetWidth-list.clientWidth)*.5;
  if(comparison){
    document.querySelector('#new img').src='/faces/'+i+'-after.webp';
    document.querySelector('#old img').src='/faces/'+i+'-before.webp';
    return;
  }
  $('hint').textContent='Loading '+name+'…';
  try{
    if(!renderer)setup();
    const file=['tare','tomi','resident'][i-10]??(compact?'lite-':'citizen-')+i;
    let model=cache.get(i);
    if(!model){
      model=await loadCharacter({file:'/models/'+file+'.glb',name:i<10?'Citizen '+i:name},compact);
      if(request!==ticket){release(model);return}
      if(cache.size>=2){
        const [key,first]=cache.entries().next().value;release(first);cache.delete(key);
      }
      cache.set(i,model);
    }
    actor=model;scene.add(actor);
    yaw=angle=-.19;
    actor.rotation.y=yaw;
    actor.userData.animate(time,0,.016,'Idle');
    actor.getObjectByName('head').getWorldPosition(target);
    target.y+=i===1?.055:.052;
    perform('Natural');
  }catch(error){
    if(request!==ticket)return;
    console.error(error);tab(true);
    $('explain').textContent='Live 3D could not load. These are stills from both versions. Drag the divider to compare, or select Live 3D to try again.';
  }
}
function tab(compare){
  comparison=compare;
  $('compare').hidden=!compare;
  $('angle').hidden=$('acting').hidden=$('hint').hidden=compare;
  $('explain').hidden=!compare;
  selected($('still'),compare);selected($('live'),!compare);
  show(index);
}
$('live').onclick=()=>tab(false);$('still').onclick=()=>tab(true);
$('split').oninput=e=>{
  const value=e.target.value;
  $('compare').style.setProperty('--cut',value+'%');
  e.target.setAttribute('aria-valuetext',value+' percent before');
};
$('prev').onclick=()=>show(index-1);$('next').onclick=()=>show(index+1);
cast.forEach(([i,name],idx)=>{
  const b=document.createElement('button'),img=new Image();
  img.src='/faces/'+i+'-small.webp';img.alt='';
  b.append(img,name.split(' ')[0]);b.onclick=()=>show(idx);$('cast').append(b);
});
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;
  if(comparison||!actor||document.hidden)return;
  time+=dt;
  if(delivery){
    delivery.tick(dt);
    if(delivery.done||(delivery.track&&delivery.track.time>=delivery.track.duration))perform('Natural');
    else if(delivery.silent)$('note').textContent='Audio unavailable. Showing Tare’s timed lip movement.';
  }
  yaw=T.MathUtils.damp(yaw,angle,19,dt);
  actor.rotation.y=yaw;
  actor.userData.animate(time,0,dt,'Idle');
  characterClimate(time,0,1,0,.32);
  const d=(portrait?.845:2.18)*Math.max(1,(portrait?.86:.78)/camera.aspect);
  const y=target.y-(portrait?0:.293);
  camera.position.set(target.x,y,target.z-d);
  camera.lookAt(target.x,y,target.z);
  renderer.render(scene,camera);
}
index=Math.max(0,cast.findIndex(([,name])=>'#'+slug(name)===location.hash));
tab(new URLSearchParams(location.search).has('compare'));
requestAnimationFrame(frame);
