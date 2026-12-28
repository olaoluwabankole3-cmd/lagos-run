import * as T from '/three.module.js';
import {palmGeometry} from '/waterfront.js';
import {coast} from '/daylight.js';
import {surface} from '/division.js';
import {exchange} from '/face.mjs';

// +Z faces the street. Gate travel, posts and collision use the same metres.
export function compound({central,officer,car,shadow,click,world,daylight}){
  const room=new T.Scene(),lens=new T.PerspectiveCamera(55,1,.06,130);
  const day=daylight(),night=day<.38;
  room.fog=new T.FogExp2(night?0x1b2c43:0xd6d5c9,.016);
  room.background=coast.reflectionSky.value||world.environment||room.fog.color;
  room.backgroundIntensity=.045+day*.92;room.backgroundBlurriness=.035;
  room.environment=world.environment;room.environmentIntensity=.08+.27*day;
  const sun=new T.DirectionalLight(0xffe3b5,2.4*day);
  sun.position.set(-9,14,-4);
  const ambient=new T.HemisphereLight(0xd4e7ff,0xf9ce9c);room.add(sun,ambient);
  const front=new T.Group(),left=new T.Group(),right=new T.Group();
  room.add(front);front.add(left,right);
  const steel=0x223034,green=central?0x125042:0x1c424b,white=0xf7efdb,
    ochre=0xecad39,glass=0x324957,wall=central?0xe0dccd:0xe8cfa2,brick=0xe4c4a6,red=0xa63628;
  const batches=new Map(),cube=new T.BoxGeometry(),dummy=new T.Object3D(),solids=[];
  const finishes=new Map();
  function finish(color){
    if(finishes.has(color))return finishes.get(color);
    const m=new T.MeshStandardMaterial({color,roughness:color===glass?.16:.8,metalness:color===glass?.54:.04});
    if(color===wall||color===brick||color===green){
      m.map=m.bumpMap=surface(color===brick?'brick_wall_005':'white_plaster_02');m.bumpScale=.015;
      m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
        #include <uv_vertex>
        vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vMapUv=uv*.55*(abs(normal.x)>.5?size.zy:(abs(normal.y)>.5?size.xz:size.xy));
        vBumpMapUv=vMapUv;
      `)};
    }
    if(color===0xffefb4)m.emissive.setHex(0xffda83).multiplyScalar(night?2:.3);
    finishes.set(color,m);return m;
  }
  function box(x,y,z,w,h,d,c,parent=room,rz=0,ry=0){
    if(!batches.has(parent))batches.set(parent,new Map());
    const batch=batches.get(parent);
    if(!batch.has(c))batch.set(c,[]);
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,ry,rz);dummy.updateMatrix();
    batch.get(c).push(dummy.matrix.clone());
  }
  function block(x,z,w,d,h,c,parent=room){
    solids.push([x,z,w/2+.33,d/2+.33]);box(x,h/2,z,w,h,d,c,parent);
  }
  function sign(text,x,y,z,w,h,parent=room,bg='#133834',ink='#fff7dc'){
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=Math.round(1024*h/w);
    const g=canvas.getContext('2d'),H=canvas.height;
    g.fillStyle=bg;g.fillRect(0,0,1024,H);g.strokeStyle='#d3af68';g.lineWidth=3;g.strokeRect(6,6,1012,H-12);
    g.font='bold '+Math.floor(H*.63)+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;
    g.fillText(text,512,H*.54,968);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    mesh.position.set(x,y,z);parent.add(mesh);
  }
  const ground=new T.PlaneGeometry(48,40);
  const road=surface('road-color');road.repeat.set(6,5);
  const paving=new T.Mesh(ground,new T.MeshStandardMaterial({map:road,roughness:.85}));
  paving.rotation.x=-Math.PI/2;room.add(paving);
  // Static ground shadows keep the louvres and fence legible on low-end phones.
  const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=1280;
  const g=canvas.getContext('2d');g.translate(768,640);g.scale(32,32);
  g.fillStyle='#101b2b';
  function shade(x,z,w,d,h){
    const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,u=h*9/14,v=h*4/14;
    g.beginPath();for(const p of [[a,c],[b,c],[b+u,c+v],[b+u,e+v],[a+u,e+v],[a,e]])g.lineTo(...p);
    g.closePath();g.fill();
  }
  const entry=central?-1.8:2.35;
  const title=central?'BROAD STREET':'OLD MARINA';
  const levels=central?3:2,H=levels*3.5;
  block(0,-12,26,6,H,wall);shade(0,-12,26,6,H);
  box(0,.52,-8.95,26,1.04,.19,central?green:brick);
  for(let level=0;level<levels;level++){
    const y=level*3.5;
    box(0,y+3.43,-9.06,26.5,.23,1.1,central?green:white);
    for(let i=-5;i<=5;i++){
      const x=i*2.32;
      if(Math.abs(x-entry)<2.48)continue;
      box(x,y+1.94,-8.91,1.96,1.86,.18,steel);
      box(x,y+1.94,-8.79,1.78,1.69,.08,(night&&(i+level)%3===0)?0xffefb4:glass);
      for(const k of [-1,0,1])box(x+k*.46,y+1.94,-8.73,.046,1.73,.04,white);
      for(let j=0;j<(central?2:7);j++)box(x,y+1.18+j*(central?.97:.25),-8.68,1.84,.044,.11,steel);
      box(x,y+2.94,-8.64,2.09,.11,.79,white);
      if((i+level)%3===0){
        box(x,.72+y,-8.68,.94,.51,.41,white);
        for(let k=0;k<9;k++)box(x-.35+k*.064,.72+y,-8.46,.032,.34,.03,steel);
      }
    }
  }
  if(central){
    for(let i=-5;i<=5;i++)box(entry+i*.42,6.93,-8.57,.2,7,.87,i%2?green:steel);
    for(const side of [-1,1])box(entry+side*2.4,5.44,-8.49,.37,10.88,1.3,white);
    box(0,H+.39,-11.8,26.45,.72,6.57,wall);
    sign('N I G E R I A   P O L I C E   F O R C E',entry,7.6,-7.77,6.9,.79);
  }else{
    for(const s of [-1,1]){
      const roof=new T.Mesh(new T.BoxGeometry(27.5,.17,4.65),finish(0x953d29));
      roof.rotation.x=s*.36;roof.position.set(0,H+.84,-12+s*2.09);room.add(roof);
    }
    box(0,7.12,-7.78,27.55,.17,.23,red);
    box(entry,4.2,-8.77,4.86,6.2,.63,brick);
    for(let i=-4;i<=4;i++)box(entry+.49*i,5.83,-8.35,.24,1.95,.27,white);
    box(-8,7.32,-12,3.6,.52,3.6,steel);
    const tank=new T.Mesh(new T.CylinderGeometry(1.23,1.23,2.1,24),finish(steel));tank.position.set(-8,8.52,-12);room.add(tank);
  }
  for(const side of [-1,1]){
    const x=entry+side*2.18;block(x,-6.85,.43,.45,3.3,central?green:brick);
    box(x,.31,-6.85,.55,.61,.57,steel);
    box(entry+side*.68,1.44,-8.27,1.32,2.88,.11,glass);
    box(entry+side*.11,1.26,-8.17,.05,.63,.12,ochre);
  }
  box(entry,3.33,-7.72,5.62,.32,2.99,green);
  shade(entry,-7.72,5.62,2.99,3.33);
  sign(title+'  DIVISION',entry,3.46,-6.19,5.61,.74);
  sign('RECEPTION',entry,2.65,-8.12,2.07,.39);
  for(let i=-4;i<=4;i++)box(entry+.4*i,.017,-5.75,.25,.018,.76,white);
  const bay=central?8:-8;
  for(const dx of [-1.89,1.89])box(bay+dx,.01,-4,.077,.018,6.6,white);
  block(bay,-4,2.24,4.98,.01,steel);
  car.position.set(bay,.026,-4);car.rotation.y=Math.PI;room.add(car);
  const pad=shadow(3.4,6.7,.86);pad.position.set(bay,.04,-4);room.add(pad);
  const palms=new T.InstancedMesh(palmGeometry(true),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}),6);
  for(const [i,[x,z,size]] of [[-11.92,-4,1.15],[11.91,-4,.94],[-10,3.86,.76],[10.2,3.82,.87],[-16.7,1,1.73],[16.7,-3,1.58]].entries()){
    dummy.position.set(x,0,z);dummy.scale.setScalar(size);dummy.rotation.set(0,2.1*i,0);dummy.updateMatrix();
    palms.setMatrixAt(i,dummy.matrix);solids.push([x,z,.56*size+.31,.56*size+.31]);
    shade(x,z,.24,.24,5.68*size);
    const contact=shadow(1.96*size,1.96*size,.7);contact.position.set(x,.04,z);room.add(contact);
  }
  room.add(palms);
  const booth=central?-1:1,b=booth*4;
  // Boundary walls with capped posts and steel pickets.
  for(const side of [-1,1]){
    block(14*side,-1.7,.26,15.6,2.58,wall);
    for(let k=0;k<6;k++)box(side*13.92,1.38,6-k*3,.45,2.76,.48,green);
    block(side*8.2,6,11.6,.31,.81,central?wall:brick,front);
    if(side!==booth)box(side*8.2,1.91,6,11.6,.08,.09,steel,front);
    else box(side*9.65,1.91,6,8.7,.08,.09,steel,front);
    for(let i=0;i<72;i++){
      const x=side*(2.46+i*.16);
      if(side===booth&&i<18)continue;
      box(x,1.48,6,.038,1.47,.044,steel,front);shade(x,6,.045,.045,2.19);
    }
    for(let i=0;i<=4;i++){
      const x=side*(2.55+2.84*i);
      block(x,6,.46,.54,2.55,green,front);
      box(x,2.59,6,.6,.1,.68,white,front);
      box(x,2.74,6,.21,.21,.24,0xffefb4,front);
    }
    shade(side*8.2,6,11.6,.31,.81);
  }
  block(b,4.1,2.56,2.51,1.11,green,front);
  for(const s of [-1,1])for(const t of [-1,1])box(b+s*1.19,1.99,4.1+t*1.17,.13,1.88,.13,white,front);
  box(b,2.91,4.1,3,.24,2.96,steel,front);
  box(b,1.95,3,2.4,1.75,.1,wall,front);shade(b,4.1,3,2.96,2.9);
  sign('SECURITY',b,2.89,5.61,2.52,.43,front);
  sign('STOP   •   CHECK IN',b,.54,6.18,2.29,.43,front,'#932f21');
  sign('NIGERIA POLICE  /  '+title,-booth*5.48,1.45,6.34,5.35,.71,front);
  const guard=officer(0);front.add(guard);guard.position.set(b-booth*.32,0,4.91);guard.rotation.y=Math.PI;
  const guardLight=new T.PointLight(0xffce87,night?27:4,7);guardLight.position.set(b,2.55,5.47);front.add(guardLight);
  const porch=new T.PointLight(0xffdd94,night?44:5,9);porch.position.set(entry,2.93,-6.39);room.add(porch);
  for(const s of [-1,1]){
    const leaf=central&&s===1?right:left;
    for(const y of [.18,1.15,2.12])box(s*1.2,y,6.38,2.4,.09,.085,steel,leaf);
    for(let i=0;i<15;i++)box(s*(.07+i*.16),1.15,6.38,.049,2.02,.07,steel,leaf);
    box(s*1.2,.61,6.38,2.39,.89,.07,green,leaf);
    for(let j=0;j<8;j++)box(s*(.15+j*.3),.82,6.43,.29,.12,.02,j%2?white:red,leaf);
    box(s*1.2,.012,8.45,2.39,.019,.16,white);
  }
  const lamp=new T.Mesh(new T.SphereGeometry(.126,12,8),new T.MeshBasicMaterial());
  lamp.position.set(booth*2.55,2.76,6.19);front.add(lamp);
  // The far kerb and shopfronts are seen on the walk back to the street.
  box(0,.07,18.85,48,.14,2.34,wall);
  for(let i=-21;i<=21;i++){
    box(i,.088,17.62,.98,.176,.18,i%2?white:steel);
    if(i%4===0)box(i,.012,14.1,1.97,.021,.104,white);
  }
  for(let i=-3;i<=3;i++){
    const x=6*i,levels=2+Math.abs(i+(central?1:0))%3;
    box(x,levels*1.55,23.02,5.98,levels*3.1,6,i%2?wall:brick);
    for(let k=0;k<levels;k++){
      for(const side of [-1,1]){
        box(x+side*1.4,k*3.1+1.57,19.91,2.05,1.83,.15,glass);
        box(x+side*1.4,k*3.1+1.57,19.82,.06,1.85,.07,white);
      }
      box(x,k*3.1+2.91,19.74,5.97,.22,.93,k===0?(i%2?red:green):white);
    }
  }
  for(const x of [-11,8]){
    box(x,3.6,17.9,.13,7.2,.13,steel);
    box(x,7.2,16.94,.1,.1,2,steel);
    box(x,7.13,15.92,.42,.12,.78,0xffefb4);
  }
  // Continue the street beyond both shoulders of the vehicle inspection bay.
  for(const side of [-1,1]){
    for(let k=0;k<5;k++){
      const x=side*21,z=3+k*3.6,h=6+(k%3)*2;
      box(x,h/2,z,5,h,3.58,k%2?wall:brick);
      for(let j=1;j<h;j+=3){
        box(side*18.46,j+.56,z,.12,1.6,2.23,glass);
        box(side*18.29,j+1.46,z,.51,.12,2.61,white);
      }
    }
    box(side*15.4,.58,7.25,6.6,1.16,.3,wall);
  }
  const pole=-booth*5.4;
  block(pole,-6,.09,.09,7,steel);
  const flag=new T.Mesh(new T.PlaneGeometry(2,1,24,2),new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true}));
  const cloth=flag.geometry.attributes.position,colors=[];
  for(let i=0;i<cloth.count;i++)colors.push(...new T.Color(Math.abs(cloth.getX(i))<.334?white:0x008751).toArray());
  flag.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));flag.position.set(pole+1,6.36,-6);room.add(flag);
  for(const [parent,group] of batches)for(const [color,list] of group){
    const mesh=new T.InstancedMesh(cube,finish(color),list.length);
    list.forEach((m,i)=>mesh.setMatrixAt(i,m));parent.add(mesh);
  }
  const shadowMap=new T.CanvasTexture(canvas);shadowMap.colorSpace=T.SRGBColorSpace;
  const baked=new T.Mesh(ground,new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity:.16+.42*day,depthWrite:false}));
  baked.rotation.x=-Math.PI/2;baked.position.y=.027;room.add(baked);
  const walker=officer(1);room.add(walker);
  const route=[[booth*7,1],[booth*7,-3.3],[0,-3.3],[-booth*5,1],[0,2.1]];
  const contact=shadow(1,1.25,.59);room.add(contact);
  let outbound,hero,time,pace,opening,hold,progress,delay,next,pause,speech,line,expiry;
  function quiet(){speech?.stop();speech=null}
  function enter(actor,returning){
    outbound=returning;
    const light=daylight(),dark=light<.38;
    room.background=coast.reflectionSky.value||room.fog.color;
    room.backgroundIntensity=.036+light*.82;
    room.environmentIntensity=.08+.27*light;
    room.fog.color.setHex(dark?0x1b2c43:0xd6d5c9);
    ambient.intensity=.51+light*1.67;sun.intensity=2.38*light;
    guardLight.intensity=dark?27:6;porch.intensity=dark?44:7;
    baked.material.opacity=.16+.42*light;
    finish(0xffefb4).emissive.setHex(0xffda83).multiplyScalar(dark?2:.3);
    if(actor){hero=actor;room.add(hero);hero.visible=true;hero.rotation.set(0,returning?Math.PI:0,0);
    hero.position.set(returning?entry:0,0,returning?-6.55:10.7);}
    time=pace=hold=progress=delay=expiry=0;opening=false;line='';
    walker.position.set(route[0][0],0,route[0][1]);next=1;pause=.6;
    left.position.x=right.position.x=0;front.visible=!returning;
  }
  function zone(){
    const {x,z}=hero.position;
    if(z>11.86)return 'street';
    if(Math.abs(x-entry)<1.76&&z<-6.26)return 'lobby';
    if(Math.abs(x)<3.25&&Math.abs(z-6.38)<3.31)return 'security';
    if(hero.position.distanceTo(walker.position)<2.25)return 'patrol';
    return '';
  }
  function say(who,text){
    quiet();line=text;expiry=time+3.4;speech=exchange(who,hero,text,'','');
  }
  function interact(){
    const where=zone();
    if(where==='street')return {leave:true};
    if(where==='lobby')return {inside:true};
    if(where==='patrol')say(walker,'Reception is under the green canopy. Use the front gate to leave.');
    if(where==='security'&&!delay&&!opening&&progress===0){
      delay=.88;click(540,.09,.16);
      say(guard,hero.position.z>6.38?'Good day. Please wait for the gate to open.':'You’re clear to leave. Safe journey.');
    }
  }
  function clear(x,z){
    if(Math.abs(x)>13.41||z>13||z< -7.75)return false;
    if(solids.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d))return false;
    if(Math.abs(z-6.38)<.42){
      const gap=central?progress*2.54:progress*5.03;
      if(central?Math.abs(x)+.34>gap:x<2.74-gap)return false;
    }
    return Math.hypot(x-walker.position.x,z-walker.position.z)>.72;
  }
  function frame(dt,dx,dz,fast){
    time+=dt;speech?.tick(dt);if(time>expiry&&speech)quiet();
    const p=hero.position;
    if(outbound){dx=-dx;dz=-dz}
    if(!opening&&progress>0&&Math.abs(p.z-6.38)<1.2&&Math.abs(p.x)<2.45){
      opening=true;hold=4;delay=0;
    }
    if(delay>0&&(delay-=dt)<=0){delay=0;opening=true;hold=4;click(210,.16,.25)}
    if(opening&&progress>=1){
      if(Math.abs(p.z-6.38)<1.64&&Math.abs(p.x)<3)hold=4;
      else if((hold-=dt)<=0){opening=false;click(260,.18,.22)}
    }
    progress=T.MathUtils.clamp(progress+(opening?1:-1)*dt/(central?1.97:3.14),0,1);
    left.position.x=-progress*(central?2.54:5.03);right.position.x=progress*2.54;
    lamp.material.color.setHex(progress===1?0x30ff89:progress>0||delay?0xffbe42:0xfc2712);
    const length=Math.hypot(dx,dz);
    pace=T.MathUtils.damp(pace,length?(fast?4.1:2.3):0,12,dt);
    function turn(a,target){
      const delta=target-a.rotation.y;
      a.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-10*dt));
    }
    const px=p.x,pz=p.z;
    if(length){
      turn(hero,Math.atan2(-dx,-dz));
      const steps=Math.ceil(pace*dt/.08);
      for(let i=0;i<steps;i++){
        const x=p.x+dx/length*pace*dt/steps,z=p.z+dz/length*pace*dt/steps;
        if(clear(x,p.z))p.x=x;
        if(clear(p.x,z))p.z=z;
      }
    }
    const speed=Math.hypot(p.x-px,p.z-pz)/Math.max(dt,.001);
    hero.userData.animate(time,speed,dt,speed>.1?fast?'Run':'Walk':'Idle');
    contact.position.set(p.x,.041,p.z);
    const w=walker.position,[tx,tz]=route[next],distance=Math.hypot(w.x-tx,w.z-tz);
    const near=w.distanceTo(p)<1.45;
    let stride=0;
    if(distance<.08){pause=1.25+next*.26;next=(next+1)%route.length}
    else if(near||pause>0){
      pause-=dt;turn(walker,near?Math.atan2(w.x-p.x,w.z-p.z):Math.PI+.51*Math.sin(time*1.65));
    }else{
      turn(walker,Math.atan2(w.x-tx,w.z-tz));
      stride=Math.min(1.33,distance*2.6)*Math.max(0,Math.cos(walker.rotation.y-Math.atan2(w.x-tx,w.z-tz)));
      w.x+=(tx-w.x)*stride*dt/distance;w.z+=(tz-w.z)*stride*dt/distance;
    }
    walker.userData.animate(time,stride,dt,stride>.12?'Walk':'Idle');
    if(!outbound)turn(guard,Math.PI+T.MathUtils.clamp(Math.atan2(guard.position.x-p.x,Math.max(1,p.z-4.77)),-.92,.92));
    guard.userData.animate(time,0,dt,'Idle');
    for(let i=0;i<cloth.count;i++){
      const u=cloth.getX(i)+1;
      cloth.setZ(i,u*(.125*Math.sin(u*4-time*3.6)+.05*Math.sin(u*8-time*5)));
    }
    cloth.needsUpdate=true;flag.geometry.computeVertexNormals();
    front.visible=outbound?p.z<6.84:p.z>5.89;
    if(outbound)turn(guard,Math.atan2(guard.position.x-p.x,guard.position.z-p.z));
    lens.aspect=innerWidth/innerHeight;lens.updateProjectionMatrix();
    const approach=T.MathUtils.smoothstep(p.z,4,10.7);
    if(outbound){
      lens.position.set(p.x*.97-.48,2.22,Math.max(-8.02,p.z-4.24));
      lens.lookAt(p.x,1.22,p.z+2.59);
    }else{
      lens.position.set(p.x*.92+.73*(1-approach),2.54,p.z+4.57+1.06*approach);
      lens.lookAt(p.x,1.65+.62*approach,p.z-2.36);
    }

    const spot=zone(),text=spot==='security'?(progress===1?'Gate open · Proceed':delay?'Checking access…':opening?'Opening gate…':progress?'Closing gate…':'Check in at security'):
      spot==='patrol'?'Ask for directions':spot==='street'?'Return to street':spot==='lobby'?'Enter reception':'';
    return {action:spot==='security'&&(opening||delay||progress>0)?'':text,line:time<expiry?line:
      spot==='security'&&text!=='Check in at security'?text:outbound?(p.z>6.38?'Continue to the street':'Walk to the centre gate to leave'):p.z>6?'Approach the security checkpoint':
      'Reception '+(entry>0?'ahead to the right':'ahead to the left')+' · Street behind you'};
  }
  return {room,lens,walker,frame,enter,zone,interact,quiet};
}
