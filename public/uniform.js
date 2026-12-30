import * as T from '/three.module.js';

// Tailoring coordinates in metres, reconstructed from the two rest-pose atlases.
// Keeping them before skinning makes stitching move with shoulders and hips.
const cloth=new Map();
function tailoring(name,blue,team){
  const key=name+blue;
  if(cloth.has(key))return cloth.get(key);
  const c=document.createElement('canvas');c.width=c.height=1024;
  const g=c.getContext('2d');
  const base=team==='FIRE'?'#2a3036':team==='DOCTOR'?'#e5edef':team==='NURSE'?'#298694':team==='EMS'?'#087363':team?'#e6701e':blue?'#6898b4':'#242d39',edge=blue?'#92b2c7':'#3b4553';
  function rect(x,y,w,h,fill){g.fillStyle=fill;g.fillRect(x,y,w,h);}
  function shape(points,fill){
    g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fillStyle=fill;g.fill();
    g.strokeStyle='#0e1d2877';g.lineWidth=3;g.stroke();
  }
  function stud(x,y,r=6){
    g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle='#0e1115';g.fill();
    rect(x-3,y-4,5,3,'#9b9b91');
  }
  rect(0,0,1024,1024,base);
  rect(487,0,43,1024,'#00000025');rect(489,0,3,1024,edge);
  for(let i=0;i<7;i++)stud(507,184+i*112,8);
  for(let i of [-1,1]){
    g.save();g.translate(512,0);g.scale(i,1);
    shape([[49,314],[204,314],[204,448],[127,476],[49,448]],base);
    shape([[46,306],[208,306],[208,352],[127,374],[46,352]],edge);
    rect(49,314,153,3,'#fff4');rect(112,376,29,85,'#0002');stud(127,349);
    shape([[6,163],[85,50],[132,102],[94,219]],edge);
    shape([[136,106],[308,88],[308,141],[146,149],[123,130]],'#141c26');
    stud(147,129,9);
    for(let j=0;j<2;j++)rect(193+j*19,102,7,42,'#d6c18b');
    g.restore();
  }
  rect(304,248,166,46,'#0d1825');rect(563,248,156,46,'#0d1825');
  g.fillStyle='#ffffff';g.font='bold 29px sans-serif';g.textAlign='center';
  g.fillText(name,387,281,155);g.fillText(team||'POLICE',641,281,141);
  rect(0,824,1024,200,'#1b2029');
  rect(0,798,1024,80,'#111418');rect(0,804,1024,4,'#404045');
  rect(462,801,88,68,'#af9257');rect(470,810,72,50,'#1b2124');rect(504,831,43,8,'#bd9c53');
  for(let x of [224,357,651,797])rect(x,794,29,92,'#262e34');
  if(team){
    for(const y of (team==='DOCTOR'||team==='NURSE')?[]:[495,644]){
      rect(0,y,1024,78,'#d5f13a');rect(0,y+15,1024,48,'#eaf1e1');
    }
    rect(293,94,440,127,'#172634');g.fillStyle='#ffffff';g.font='900 94px Arial';g.fillText(team,513,191,420);
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;cloth.set(key,tex);return tex;
}
function beret(actor,tomi){
  const head=actor.getObjectByName('head');
  if(!head)return;
  const group=new T.Group(),dark=new T.MeshStandardMaterial({color:0x101724,roughness:.94});
  const piece=(geometry,material,x,y,z)=>{
    const m=new T.Mesh(geometry,material);m.position.set(x,y,z);group.add(m);return m;
  };
  piece(new T.CylinderGeometry(.104,.097,.036,26),dark,0,0,0).scale.z=1.14;
  const crown=piece(new T.SphereGeometry(1,28,14),dark,.018,.032,.002);
  crown.scale.set(.126,.064,.129);crown.rotation.z=-.25;
  const badge=new T.MeshStandardMaterial({color:0xe1bb66,roughness:.36,metalness:.25});
  piece(new T.SphereGeometry(1,12,10),badge,-.045,.035,-.106).scale.set(.016,.021,.006);
  piece(new T.BoxGeometry(.039,.005,.006),badge,-.045,.012,-.106);
  actor.add(group);
  group.position.set(0,tomi?1.78:1.784,-.064);
  group.rotation.z=-.06;actor.updateMatrixWorld(true);head.attach(group);
}
export function uniform(actor,role=0){
  const tomi=!Number.isInteger(actor.userData.citizen);
  const blue=role===0||role===3;
  const team=role===6?'EMS':role===7?'RECOVERY':role===8?'DOCTOR':role===9?'NURSE':role===10?'FIRE':role===11?'RESCUE':role===12?'WORKS':'';
  const patch=tailoring(team||['OKAFOR','ADEYEMI','BELLO','UDOH','DANLADI','BALOGUN'][role%6],blue,team);
  actor.traverse(n=>{
    if(!n.isMesh||!n.material)return;
    const m=n.material;
    if(tomi&&/shoes/i.test(m.name)){m.color.setHex(0x35383c);return;}
    if(!/Lagos citizen|work shirt/i.test(m.name))return;
    const shader=m.onBeforeCompile;
    const key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'-police-'+tomi+blue+team;
    m.onBeforeCompile=function(s,r){
      shader.call(this,s,r);
      s.uniforms.sewn={value:patch};
      s.vertexShader='varying vec3 pattern;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        pattern=position*${tomi?'.76':'.92'}+vec3(0.,${tomi?'.84':'.93'},0.);
      `);
      s.fragmentShader='varying vec3 pattern; uniform sampler2D sewn;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        {float ax=abs(pattern.x), y=pattern.y;
        float yTailor=y+max(0.,ax-.21)*.76;
        bool torso=ax<.218 && y<1.555 && y>1.;
        bool sleeve=ax>=.218 && ax<.45 && yTailor>1.324 && y>1.14;
        vec3 dyed=diffuseColor.rgb;
        bool exposed=dyed.r>1.28*dyed.g && dyed.b<.99*dyed.g && (ax>.219||y>1.4);
        if(y<1.53&&ax<.25&&(ax>.076||y<1.465))exposed=false;
        if(y>1.25&&dyed.g>dyed.b*2.8&&dyed.g>.18)exposed=false;
        if(y<1.27&&ax>.188&&dyed.r>1.4*dyed.g)exposed=true;
        bool pants=y<=1.016 && (ax<.26||y<.83);
        if(${tomi?'true':'((torso||sleeve)&&!exposed)||pants'}){
          vec3 linen=texture2D(sewn,vec2(.5-pattern.x/.76,(y-.86)/.76)).rgb;
          float folds=clamp(.68+.58*sqrt(max(0.,dot(diffuseColor.rgb,vec3(.3,.6,.1)))),.65,1.4);
          vec3 tint=${blue?'vec3(.14,.31,.46)':'vec3(.018,.026,.041)'};
          if(pants)tint=y<.145?vec3(.009):vec3(.012,.019,.028);
          if(ax<.205 && y>.945 && pattern.z<${tomi?'0.':'.11'})tint=linen;
          if(y> .968 && y<1.024 && ax<.205 && pattern.z>.11)tint=vec3(.007);
          if(ax>.252 && ax<.309 && yTailor>1.402&&yTailor<1.444)
            tint=abs(ax-.28)<.013?vec3(.85):vec3(.006,.22,.107);
          ${team?`if(!pants&&y>1.03&&y<1.55&&ax<.22)tint=pattern.z>.11?texture2D(sewn,vec2(.5+pattern.x/.76,(y-.86)/.76)).rgb:linen;
          if(sleeve)tint=${role===10?'vec3(.036,.042,.046)':role===8?'vec3(.85,.9,.93)':role===9?'vec3(.03,.22,.34)':role===6?'vec3(.004,.16,.11)':'vec3(.85,.22,.018)'};
          if(y>.35&&y<.397&&ax<.23)tint=vec3(.72,.81,.58);`:''}
          diffuseColor.rgb=tint*folds;}
        }
      `);
    };
    m.needsUpdate=true;
  });
  if(!team)beret(actor,tomi);
  if(role===10||role===12){
    const head=actor.getObjectByName('head');
    if(!head)return;
    const gear=new T.Group();actor.add(gear);
    const shell=new T.MeshStandardMaterial({color:0xffb620,roughness:.38});
    const helmet=new T.Mesh(new T.SphereGeometry(1,20,12,0,Math.PI*2,0,1.64),shell);
    helmet.scale.set(.131,.136,.149);gear.add(helmet);
    const rim=new T.Mesh(new T.CylinderGeometry(.148,.16,.022,22),shell);
    rim.scale.z=1.21;gear.add(rim);
    const visor=new T.Mesh(new T.BoxGeometry(.196,.074,.029),new T.MeshStandardMaterial({color:0x24343b}));
    visor.position.set(0,-.045,-.135);gear.add(visor);
    if(role===12){visor.visible=false;gear.scale.set(.96,.84,.9)}
    gear.position.set(0,role===12?1.736:1.705,-.048);actor.updateMatrixWorld(true);head.attach(gear);
    if(role===12)return;
    const tank=new T.Mesh(new T.CylinderGeometry(.101,.101,.48,14),new T.MeshStandardMaterial({color:0xdfc05f}));
    actor.add(tank);tank.position.set(0,1.29,.185);
    actor.getObjectByName('spine03')?.attach(tank);
  }
}
