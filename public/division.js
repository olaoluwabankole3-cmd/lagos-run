import * as T from '/three.module.js';
import {exchange} from '/face.mjs';
import {setTask} from '/daily.js';

const surfaces=new Map();
export function surface(name){
  if(!surfaces.has(name)){
    const base=document.createElement('canvas');base.width=base.height=2;
    const ctx=base.getContext('2d');
    ctx.fillStyle=({'road-color':'#79746f',brick_wall_005:'#9b6451',wood_table_001:'#825138',white_plaster_02:'#eeeae0',
      interior_tiles:'#dfdbcc',brown_floor_tiles:'#bb9074'})[name];
    ctx.fillRect(0,0,2,2);
    const map=new T.Texture(base);map.needsUpdate=true;
    new T.ImageLoader().load('/'+name+'.jpg',image=>{
      map.dispose();map.image=image;map.needsUpdate=true;
    });
    map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    surfaces.set(name,map);
  }
  return surfaces.get(name);
}
export function divisionScene({central,officer,visitor,shadow,vehicle,life,garage,click}){
  const cells=central?5.95:0,office=central?-7.85:0,deskX=central?5.35:0,deskZ=central?.65:0;
  let ox=0,oz=0;
  const room=new T.Scene(),lens=new T.PerspectiveCamera(56,1,.06,42);
  room.background=new T.Color(0xaacfdd);
  room.add(new T.HemisphereLight(0xfff6dc,0x87979a,central?1.62:1.42));
  const sun=new T.DirectionalLight(central?0xfff2da:0xffdcab,2.1);
  sun.position.set(-5,6,2);room.add(sun);
  const accents=[0x17473f,0x234967],ink=0x1a292d,cream=0xe0d9c1,oak=0x895031,metal=0x455157,gold=0xf2ae43;
  const cube=new T.BoxGeometry(),paint=new Map(),solids=[],batches=new Map();
  const cutaway=new T.Group(),partition=new T.Group(),bars=new T.Group();
  room.add(cutaway,partition,bars);
  function box(x,y,z,w,h,d,color,parent=null){
    if(!paint.has(color)){
      const timber=color===oak||color===0x613a27;
      const map=timber?surface('wood_table_001'):color===cream?surface('white_plaster_02'):
        color===accents[0]?surface(central?'white_plaster_02':'brick_wall_005'):null;
      const tint=timber?(color===oak?0xffedcf:0xb99175):color===accents[0]&&!central?0xfff6e9:color;
      const m=new T.MeshStandardMaterial({color:tint,roughness:color===gold?.32:.71,metalness:color===gold?.47:0});
      if(map){
        m.map=m.bumpMap=map;m.bumpScale=.017;
        // Convert the unit box UVs to metres, including the batched walls.
        m.onBeforeCompile=shader=>{
          shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
            #include <uv_vertex>
            mat3 basis=mat3(modelMatrix);
            #ifdef USE_INSTANCING
              basis*=mat3(instanceMatrix);
            #endif
            vec3 metres=vec3(length(basis[0]),length(basis[1]),length(basis[2]));
            vec2 span=abs(normal.x)>.5?metres.zy:(abs(normal.y)>.5?metres.xz:metres.xy);
            vMapUv=uv*span*.52;
            vBumpMapUv=vMapUv;
          `);
        };
      }
      if(color===0xfffadb||color===0xabe1ef)m.emissive.setHex(color);
      paint.set(color,m);
    }
    const mesh=new T.Mesh(cube,paint.get(color));
    mesh.position.set(x+ox,y,z+oz);mesh.scale.set(w,h,d);
    if(parent)parent.add(mesh);
    else{
      if(!batches.has(color))batches.set(color,[]);
      mesh.updateMatrix();batches.get(color).push(mesh.matrix);
    }
    return mesh;
  }
  function solid(x,z,w,d,h,color,parent){
    solids.push({x:x+ox,z:z+oz,w:w/2,d:d/2});
    return box(x,h/2,z,w,h,d,color,parent);
  }
  function sign(text,x,y,z,w,h,bg='#12302f',fg='#fff7dc',parent=room){
    const c=document.createElement('canvas');c.width=768;c.height=Math.round(768*h/w);
    const ctx=c.getContext('2d'),texture=new T.CanvasTexture(c);
    texture.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}));
    mesh.position.set(x+ox,y,z+oz);parent.add(mesh);
    function print(label){
      ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);
      ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold '+Math.floor(c.height*.66)+'px Arial';ctx.fillText(label,384,c.height*.54,713);texture.needsUpdate=true;
    }
    print(text);return print;
  }
  box(0,.72,-7,20,1.44,.24,accents[0]);
  box(0,1.9,-7.14,20,3.8,.3,cream);
  box(0,1.48,-6.96,20,.05,.1,gold);
  box(0,-.09,0,20,.16,14,0xaeb1a7);
  const floor=surface(central?'interior_tiles':'brown_floor_tiles');
  floor.repeat.set(5,5);
  const tiles=new T.Mesh(new T.PlaneGeometry(14,14),new T.MeshStandardMaterial({
    map:floor,bumpMap:floor,bumpScale:.008,roughness:.44
  }));
  tiles.rotation.x=-Math.PI/2;tiles.position.set(-3,0,0);room.add(tiles);
  // Bake the light passing through the west louvres once per floor plan.
  const mask=document.createElement('canvas');mask.width=mask.height=1024;
  const g=mask.getContext('2d');g.scale(1024/14,1024/14);g.translate(10,7);
  g.fillStyle=central?'#0b293637':'#31221d33';g.fillRect(-10,-7,14,14);
  g.save();g.transform(1,-.32,0,1,-10,0);g.filter='blur(4px)';
  const light=g.createLinearGradient(0,0,11,0);
  light.addColorStop(0,'#ffecd2a8');light.addColorStop(1,'#ffdb9800');g.fillStyle=light;
  for(const z of [1,4.8])for(let j=0;j<8;j++)for(let k=0;k<3;k++)
    g.fillRect(.1+k*3.47,z+j*.31,3.34,.25);
  g.restore();
  for(const [x,z,w,d] of [[-10,0,.14,14],[0,-7,20,.14],[deskX-4.9,deskZ+1.78,4.38,.86],
    [deskX-5,deskZ-.28,4.96,.22],[office+1.3,-5.27,2.36,.94],[office+1.3,-2,4.66,.14],
    [cells-6,-2,7.55,.08],[-8.83,3.2,1.4,.6],...(central?[[-6.64,2.1,2.65,.6],[-6.64,4.05,2.65,.6]]:[])]){
    g.fillStyle='#0e121416';
    for(let i=1;i<=13;i++)g.fillRect(x-w/2-i*.038,z-d/2-i*.038,w+i*.076,d+i*.076);
  }
  const cast=new T.CanvasTexture(mask);cast.colorSpace=T.SRGBColorSpace;
  const wash=new T.Mesh(tiles.geometry,new T.MeshBasicMaterial({map:cast,transparent:true,depthWrite:false}));
  wash.rotation.x=-Math.PI/2;wash.position.set(-3,.004,0);room.add(wash);
  const bay=new T.Mesh(new T.PlaneGeometry(6,14),new T.MeshStandardMaterial({
    color:0x87877f,map:surface('white_plaster_02'),roughness:.84
  }));
  bay.rotation.x=-Math.PI/2;bay.position.set(7,0,0);room.add(bay);
  for(const x of [4.1,9.74])for(let j=0;j<13;j++)
    box(x,.009,-6.6+j*.57,.14,.016,.54,j%2?ink:gold);
  for(let j=0;j<5;j++)box(7.03,.006,-6.9+j*3.2,5.98,.008,.012,metal);
  for(const x of [-9.84,9.84])box(x,.085,0,.08,.17,14,metal);
  for(const z of [1,4.8]){
    box(-9.83,2.3,z,.08,1.83,2.54,0xabe1ef);
    for(let k=-5;k<=5;k++)box(-9.74,2.3+k*.17,z,.14,.04,2.58,metal);
    for(const k of [-1,0,1])box(-9.71,2.3,z+1.26*k,.09,1.9,.07,ink);
  }



  for(const x of [-10,10]){
    box(x,1.8,0,.2,3.7,14,cream);
    box(x,.65,0,.24,1.3,14,ink);
  }
  for(const x of [-8,-4,.6,6,8.6]){
    box(x,2.32,-6.95,2.23,1.47,.08,0xabe1ef);
    for(let j=-4;j<=4;j++)box(x+j*.256,2.32,-6.87,.028,1.54,.041,metal);
    for(const h of [1.57,2.27,3.07])box(x,h,-6.85,2.31,.054,.06,ink);
  }
  for(const x of [-6,0,6]){
    const light=new T.PointLight(x===6?0xbce1ff:central?0xdbeaff:0xffdfae,16,8);
    light.position.set(x,3.2,-.5);room.add(light);
    box(x,3.38,-.55,2.55,.085,.48,0xfffadb,cutaway);
  }
  // Ceiling beams, window louvres, evidence lockers and the interview recorder.
  box(0,3.82,-1.5,21,.15,14,cream);
  for(const x of [-9,-2,3.66,9.52])box(x,3.61,-1.4,.29,.28,13,0x91876e);
  for(const x of [-8,-4,.6,6,8.6]){
    for(let k=0;k<6;k++)box(x,1.7+.23*k,-6.8,2.28,.043,.1,0x798681);
  }
  for(let i=0;i<4;i++){
    const x=3.96+i*.59;
    solid(x,-6.4,.57,.68,1.95,metal);
    box(x,1,-6.04,.518,1.8,.045,0x657472);
    box(x+.14,.99,-6,.047,.165,.041,ink);
    for(let j=0;j<4;j++)box(x,1.54+.062*j,-6,.36,.018,.028,ink);
  }
  ox=office;
  box(2.51,1.66,-6.78,1.18,1.2,.045,oak);
  for(let j=0;j<5;j++){
    const x=2.17+(j%3)*.34,y=1.89-.49*Math.floor(j/3);
    box(x,y,-6.74,.29,.4,.012,cream);
    for(let n=0;n<6;n++)box(x,y+.13-n*.034,-6.72,.21,.009,.015,metal);
  }
  box(1.82,.884,-5.13,.05,.012,.03,0xd34230);
  ox=0;
  const fan=new T.Group();cutaway.add(fan);fan.position.set(.5,3.08,2);
  for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3;
    box(Math.sin(a)*.5,0,Math.cos(a)*.5,.15,.035,1,ink,fan).rotation.y=a;
  }
  box(.5,3.35,2,.08,.53,.08,metal);
  // A timber slat wall separates the report desk from the secure corridor.
  ox=deskX;oz=deskZ;
  solid(-4.9,1.78,4.4,.86,1.04,oak);
  box(-4.9,1.055,1.78,4.54,.08,.99,ink);
  for(let i=0;i<33;i++)box(-6.98+.13*i,.51,2.226,.048,.98,.042,0x613a27);
  sign('RECEPTION',-4.9,.64,2.26,2.35,.36);
  solid(-5,-.28,4.96,.22,2.96,accents[0],partition);
  if(central)for(let i=0;i<31;i++)box(-7.28+i*.16,1.5,-.149,.04,2.9,.06,0x285d50,partition);
  const name=sign('',-5,2.34,-.095,4.24,.45,'#12302f','#fff7dc',partition);
  sign('N I G E R I A   P O L I C E   F O R C E',-5,1.94,-.09,3.23,.25,'#17332d','#ffc96e',partition);
  const desk=(x,z)=>{
    box(x,1.38,z,.72,.44,.073,ink);box(x,1.13,z,.085,.21,.1,metal);
    for(let i=0;i<5;i++)box(x+.84+.03*Math.sin(i),1.11+i*.033,z,.63,.031,.36,i%2?cream:0xa88150);
  };
  desk(-6.21,1.73);
  // Recessed trim, counter rail and service window fittings.
  for(const y of [.09,.986])box(-4.9,y,2.25,4.39,.037,.043,gold);
  for(const x of [-7.4,-2.6]){
    box(x,1.49,-.095,.12,2.98,.16,oak,partition);
    box(x,1.5,.001,.035,2.91,.04,gold,partition);
  }
  for(const y of [1.76,2.595])box(-5,y,-.066,4.26,.019,.048,gold,partition);
  box(-6.21,1.106,1.52,.52,.023,.19,metal);
  box(-6.21,1.253,1.792,.12,.27,.07,metal);
  box(-6.21,1.12,1.82,.39,.047,.23,metal);
  for(let j=0;j<7;j++)box(-6.21,1.53-j*.012,1.769,.45,.005,.008,metal);
  box(-3.57,1.11,1.85,.42,.028,.52,0x612b23);
  box(-3.57,1.128,1.85,.38,.011,.49,cream);
  for(let i=0;i<12;i++)box(-3.57,1.135,1.66+i*.032,.31,.002,.004,metal);
  box(-3.27,1.196,1.62,.12,.2,.12,ink);
  for(let i=0;i<4;i++)box(-3.31+i*.026,1.316,1.62,.013,.098,.014,i===2?gold:metal);
  box(-4.07,1.196,2.05,.89,.202,.08,ink);
  sign('DUTY OFFICER',-4.07,1.199,2.096,.85,.168,'#172121','#edcf89');
  for(const x of [-6.99,-3.02]){
    box(x,.96,.34,.042,1.92,.042,gold);
    box(x,.048,.34,.31,.096,.31,metal);
    for(let j=0;j<18;j++)box(x+.018+j*.023,1.63,.34+.03*Math.sin(j*.6),.024,.55,.04,j>=6&&j<12?0xffffff:0x008752);
  }

  const people=[],spawn=(x,z,yaw,staff=true)=>{
    const actor=staff?officer(people.length):visitor(people.length);room.add(actor);
    actor.visible=true;actor.position.set(x+ox,0,z+oz);actor.rotation.y=yaw;
    people.push(actor);return actor;
  };
  const clerk=spawn(-4.62,.71,Math.PI);
  ox=oz=0;
  const patrol=spawn(central?-4.46:-1.73,central?1:-.82,0);
  function bench(x,z,w){
    solids.push({x:x+ox,z:z+oz,w:w/2,d:.32});
    box(x,.438,z,w,.087,.58,oak);
    for(const side of [-1,1])box(x+side*(w/2-.19),.21,z,.07,.43,.49,metal);
    for(let j=0;j<3;j++)box(x,.68+j*.163,z-.3,w,.122,.073,oak);
  }
  bench(-8.83,3.2,1.4);const waiting=spawn(-8.86,3.21,Math.PI,false);
  // Two barred cells. The duty officer controls the unoccupied cell only.
  const gate=new T.Group();bars.add(gate);
  if(central){
    bench(-6.64,2.1,2.65);bench(-6.64,4.05,2.65);
    for(const x of [-3.25,3.69]){
      solid(x,2.42,.48,.48,3.65,cream);
      box(x,.66,2.42,.53,1.32,.53,accents[0]);
      box(x,1.33,2.42,.55,.05,.55,gold);
      sign(x<0?'← INTERVIEW':'RELEASE →',x,1.74,2.68,.47,.13);
    }
  }
  ox=cells;
  for(const x of [-9.79,-6,-2.25])solid(x,-4.48,.16,4.96,3.25,metal);
  for(const [i,x] of [-7.9,-4.12].entries()){
    bench(x,-6.28,2.73);
    for(let j=-9;j<=9;j++){
      const moving=!i&&Math.abs(j)<=4;
      box(x+j*.2,1.52,-2+(moving?.08:0),.047,3.04,.047,ink,moving?gate:bars);
    }
    for(const y of [.09,1.1,2.86]){
      if(i)box(x,y,-2,3.75,.08,.08,ink,bars);
      else{
        box(x,y,-1.92,1.8,.08,.08,metal,gate);
        for(const s of [-1,1])box(x+s*1.39,y,-2,1.01,.08,.08,ink,bars);
      }
    }
    sign(i?'02   /   OCCUPIED':'01   /   HOLDING',x,2.72,-1.85,2.45,.33,'#212c2c','#fbd280',cutaway);
  }
  solid(-4.12,-2,3.74,.1,.08,ink);
  for(const s of [-1,1])solid(-7.9+s*1.39,-2,1.01,.11,.07,ink);
  const detainee=spawn(-4.12,-6.22,Math.PI,false);
  ox=office;
  const door=new T.Group();room.add(door);
  solid(-1.02,-4.5,.15,4.92,3.18,cream);
  solid(3.64,-4.5,.18,4.92,3.18,cream);
  solid(-.15,-2,1.8,.17,3.1,cream,cutaway);
  solid(3,-2,1.34,.17,3.1,cream,cutaway);
  box(1.54,1.48,-1.91,1.62,2.96,.1,oak,door);
  box(1.54,1.72,-1.84,1.11,.51,.046,0x55737a,door);
  box(2.13,1.1,-1.8,.08,.34,.09,gold,door);
  sign('INTERVIEW  /  01',1.4,2.79,-1.76,3.36,.4,'#183932','#fff1cf',cutaway);
  solid(1.3,-5.27,2.36,.94,.79,oak);
  box(1.27,.814,-5.25,.45,.018,.35,cream);box(1.82,.84,-5.16,.2,.08,.1,ink);
  bench(1.28,-6.33,.75);
  const detective=spawn(1.28,-6.29,Math.PI);

  box(.64,.892,-5.11,.74,.18,.078,ink);
  sign('INVESTIGATOR',.64,.89,-5.065,.72,.153,'#13201d','#ffda81');
  ox=0;
  for(const x of [5.2,8.92])box(x,.018,-3.12,.1,.02,7.05,gold);
  for(let i=0;i<13;i++)box(5.3+i*.29,.055,.47,.28,.11,.19,i%2?ink:gold);
  sign('VEHICLE IMPOUND',7,2.75,-6.74,4.7,.51);
  solid(6.84,1.87,3.8,.78,1.04,ink);
  box(6.84,1.06,1.87,3.96,.08,.85,oak);desk(5.8,1.82);
  sign('VEHICLE RELEASE',6.84,.62,2.29,3,.36,'#ffbc57','#182d32');
  const attendant=spawn(7.21,1.02,Math.PI);
  for(const x of [-.99,.99])box(x,.033,5.94,.09,.04,1.9,gold);
  box(0,.012,6,1.9,.02,1.65,ink);
  for(let i=0;i<3;i++)for(const side of [-1,1])box(.17*side,.04,5.56+i*.37,.45,.018,.08,gold).rotation.y=side*.51;
  for(const [color,matrices] of batches){
    const group=new T.InstancedMesh(cube,paint.get(color),matrices.length);
    matrices.forEach((m,i)=>group.setMatrixAt(i,m));room.add(group);
  }
  const shade=shadow();room.add(shade);
  for(const a of people){
    if(a===waiting||a===detainee||a===detective){
      const contact=shadow();a.add(contact);contact.position.y=.023;
    }
  }
  for(const [x,z,w,d] of [[deskX-4.9,deskZ+1.78,5.7,1.96],[6.84,1.87,5.1,1.87],[office+1.3,-5.27,3.4,1.9],[deskX-5,deskZ-.28,6.32,1.39]]){
    const pad=shadow(w,d);pad.position.set(x,.019,z);room.add(pad);
  }
  let id,hero,time=0,pace=0,pass=false,open=false,interview=0,held=null,notice='',until=0;
  const pos=()=>hero.position;
  const ticket=()=>life.towTicket(id);
  let speech=null,speaker=null,focus=0;
  function quiet(){
    speech?.stop();speech=speaker=null;
  }
  function say(line,seconds=4){
    quiet();notice=line;until=time+seconds;
    speaker=line.startsWith('Investigator')?detective:line.startsWith('Yard')?attendant:
      line.startsWith('Custody')||line.startsWith('Duty')?patrol:clerk;
    speech=exchange(speaker,hero,line.split(' · ').at(-1),'','');
  }
  function enter(index,title,actor,released){
    id=index;hero=actor;room.add(hero);hero.visible=true;
    hero.position.set(released?cells-7.9:0,0,released?-4.22:4.56);hero.rotation.set(0,released?Math.PI:0,0);
    time=pace=interview=focus=0;pass=open=released;gate.position.x=released?1.87:0;door.position.x=0;
    cutaway.visible=!released;name(title.toUpperCase()+' DIVISION');

    if(held)held.removeFromParent();
    const t=ticket();held=t?vehicle(t.car):null;
    if(held){held.position.set(7.04,0,-3.31);held.rotation.y=Math.PI+.2;room.add(held);}
    say(released?'Custody officer · Your release is signed. Follow the corridor to reception.':central?'Desk officer · Welcome to Broad Street. Check in straight ahead.':'Desk officer · Welcome. The reception desk is on your left.');
  }
  function clear(x,z){
    if(Math.abs(x)>9.53||Math.abs(z)>6.58)return false;
    if(Math.abs(z+2)<.39){
      if(Math.abs(x-cells+7.9)<1.2&&x-cells>-9.09+gate.position.x)return false;
      if(x-office>.37&&x-office<2.68&&x-office<2.65+door.position.x)return false;
    }
    if(x>5.04&&x<9.13&&z<.73)return false;
    if(Math.abs(x-patrol.position.x)<.58&&Math.abs(z-patrol.position.z)<.59)return false;
    return !solids.some(s=>Math.abs(x-s.x)<s.w+.32&&Math.abs(z-s.z)<s.d+.32);
  }
  function zone(){
    const {x,z}=pos();
    if(z>5.18&&Math.abs(x)<1.65)return 'exit';
    if(z-deskZ>2.18&&z-deskZ<3.98&&Math.abs(x-deskX+4.9)<2.43)return 'reception';
    if(z>2.2&&z<3.91&&Math.abs(x-6.84)<2.03)return 'yard';
    if(z<-.36&&z>-1.81&&Math.abs(x-cells+7.9)<1.57)return 'gate';
    if(z<-.42&&z>-1.84&&Math.abs(x-cells+4.12)<1.6)return 'visitor';
    if(z<-2.45&&x-office>-.92&&x-office<3.55)return 'statement';
    if(z<-.27&&z>-1.8&&x-office>.21&&x-office<2.9)return 'door';
    if(pos().distanceTo(patrol.position)<1.92)return 'guard';
    return '';
  }
  function prompt(){
    const t=ticket();
    return {exit:'Leave station',reception:'Speak to reception',gate:open?'Close cell':'Request access',
      visitor:'Ask about visits',guard:'Ask for directions',statement:interview===1?'Sign statement':'Speak to investigator',
      door:'Open interview room',yard:t?.verified?'Collect · '+(Date.now()<t.until?'₦50':'Free'):'Ask about vehicle'}[zone()]||'';
  }
  function interact(){
    const t=ticket();
    switch(zone()){
      case 'exit':return {leave:true};
      case 'reception':
        pass=true;if(t&&!t.verified)interview=0;
        if(t){
          life.verifyCar(id);
          say('Desk officer · ID verified. Collect your '+garage[t.car].name+' at the yellow counter.',6);
        }else say('Desk officer · Visitor pass issued. Check in at Interview 01 or inspect the empty cell.',5);
        break;
      case 'gate':
        if(!pass)say('Custody officer · Please collect a visitor pass at reception first.');
        else{open=!open;click(820,.19,.34);say(open?'Custody officer · Cell one is clear. Mind the step.':'Custody officer · Gate secured.');}
        break;
      case 'visitor':say('Custody officer · Cell two is occupied. Visits are supervised.');break;
      case 'door':say('Interview 01 · Step inside and speak to the investigator.');break;
      case 'statement':
        if(!pass)say('Investigator · Please check in at the front desk first.');
        else if(interview===0){
          interview=1;say(t?'Investigator · Confirm your ownership statement to waive the early collection fee.':'Investigator · Review the visitor statement, then sign to complete your interview.',7);
        }else{
          if(t&&!t.verified){
            say('Investigator · Please get the release record from reception first.');break;
          }
          if(interview===1&&t?.verified)life.statement(id,t.car);
          interview=2;say('Investigator · Statement recorded.'+(t?.verified?' Take your clearance to vehicle release.':' You’re free to go.'));
        }
        break;
      case 'yard':
        if(!t)say('Yard officer · We have no vehicle registered to you here.');
        else if(!t.verified)say('Yard officer · Take your ID to reception first.');
        else if(life.reclaim(id,t.car))return {leave:true,car:t.car};
        else say('Yard officer · Free in '+Math.ceil((t.until-Date.now())/1000)+'s. A signed statement also clears the fee.');
        break;
      case 'guard':say(central?'Duty officer · Interviews on the left. Cells behind reception. Vehicle release on the right.':'Duty officer · Cells to the west. Interviews straight ahead. Vehicle release on the right.');break;
    }
  }
  function frame(dt,dx,dz,fast){
    time+=dt;fan.rotation.y=time*2.45;
    speech?.tick(dt);
    if(time>=until&&speech)quiet();
    const h=pos(),length=Math.hypot(dx,dz);
    pace=T.MathUtils.damp(pace,Math.min(1,length)*(fast?3.6:2.28),11,dt);
    let moved=0;
    if(length){
      const yaw=Math.atan2(-dx,-dz)-hero.rotation.y;
      hero.rotation.y+=Math.atan2(Math.sin(yaw),Math.cos(yaw))*(1-Math.exp(-15*dt));
      const n=Math.ceil(pace*dt/.09);
      for(let j=0;j<n;j++){
        const x=h.x+dx*pace*dt/length/n,z=h.z+dz*pace*dt/length/n;
        if(clear(x,h.z)){moved+=Math.abs(x-h.x);h.x=x;}
        if(clear(h.x,z)){moved+=Math.abs(z-h.z);h.z=z;}
      }
    }
    if(!length&&speaker&&h.distanceTo(speaker.position)<3.6){
      const face=Math.atan2(h.x-speaker.position.x,h.z-speaker.position.z)-hero.rotation.y;
      hero.rotation.y+=Math.atan2(Math.sin(face),Math.cos(face))*(1-Math.exp(-8*dt));
    }
    hero.userData.animate(time,moved?pace:0,dt,moved?fast?'Run':'Walk':'Idle');
    shade.position.set(h.x,.024,h.z);
    const inside=h.z<-1.54;
    cutaway.visible=!inside;
    partition.visible=h.z>deskZ+.15;
    bars.visible=!inside||h.x-cells>-2.2||h.x-cells<-9.79;
    const slide=Math.abs(h.x-office-1.55)<1.64&&Math.abs(h.z+2)<1.73;
    door.position.x=T.MathUtils.damp(door.position.x,slide?-1.72:0,6,dt);
    door.visible=!inside;
    gate.position.x=T.MathUtils.damp(gate.position.x,open?1.87:0,5,dt);
    const route=Math.sin(.51*time),aim=(central?1.12:-1.67)+route*1.02;
    const walking=Math.hypot(h.x-patrol.position.x,h.z-aim)>.92&&!(speaker===patrol&&patrol.position.distanceTo(h)<2);
    if(walking)patrol.position.z=T.MathUtils.damp(patrol.position.z,aim,4,dt);
    const heading=walking?(Math.cos(.51*time)>0?Math.PI:0):Math.atan2(patrol.position.x-h.x,patrol.position.z-h.z);
    const turn=heading-patrol.rotation.y;
    patrol.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-6*dt));
    for(const [i,a] of people.entries()){
      a.userData.underCover=a.position.z< -1.54;
      if(a===patrol){a.userData.animate(time,walking?.6:0,dt,walking?'Walk':'Idle');continue;}
      const seated=a===waiting||a===detective||a===detainee;
      const at=a.position.distanceTo(h)<3.45;
      const phase=(time+i*3.4)%23;
      const call=!at&&phase<6&&a!==detainee&&speaker!==a;
      const look=at?Math.atan2(h.x-a.position.x,h.z-a.position.z):0;
      a.rotation.y=T.MathUtils.damp(a.rotation.y,Math.PI+T.MathUtils.clamp(look,-.54,.54),5,dt);
      setTask(a,{seated,kind:call?'phone':'shop',wait:true,start:0,end:6,
        receive:!seated&&at?.53*Math.max(0,Math.sin(time*2)):0,till:new T.Vector3(a.position.x,1.12,a.position.z+.6)},phase);
      a.userData.animate(time+i,0,dt,'Idle');
    }
    lens.aspect=innerWidth/innerHeight;lens.updateProjectionMatrix();
    const close=T.MathUtils.smoothstep(-h.z,1.35,3.4);
    const speaking=!length&&speaker&&speaker.position.distanceTo(h)<3.3;
    focus=T.MathUtils.damp(focus,speaking?1:0,4,dt);
    const shift=h.x>1.55?-1.12:1.12;
    lens.position.set(h.x*.94+focus*shift,2.95+close*.61-focus*1.14,h.z+4.04-focus*1.88);
    lens.lookAt(h.x,1.04+focus*.18,h.z-.96);
    return {action:prompt(),line:time<until?notice:
      ticket()?'Impounded · '+garage[ticket().car].name+(ticket().verified?' · Vehicle release →':' · Check in at reception'):
      central?'← Interview 01   ·   Cells behind reception   ·   Vehicle release →':'← Holding cells   ·   Interview 01   ·   Vehicle release →'};
  }
  return {room,lens,enter,frame,interact,zone,quiet};
}
