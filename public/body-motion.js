import {Color,BufferAttribute,MathUtils,Matrix4,Vector3,Quaternion} from '/three.module.js';
import {trimScan,dimensions} from './hand-mesh.js';

// Relative soft tissue response of each scan.
const definitionById=[.94,.56,.41,.56,.7,.49,.58,.62,.72,.4,1,.65,.92];
const s=MathUtils.smoothstep,clamp=MathUtils.clamp,live=new WeakMap();
const v=()=>new Vector3();

// Fit a small signed displacement to each vertex once, before the geometry
// is shared with other skins and lower levels of detail. Do not change UVs,
// vertex order, bone lengths or the actor's reach.
export function anatomy(mesh,id){
  const g=mesh.geometry,sk=mesh.skeleton;
  if(!sk||!g.attributes.skinWeight||g.attributes.tissue)return;
  const definition=definitionById[id];
  const a=g.attributes.position;
  const packed=new Int16Array(a.count*4);
  if(/Tripo|Lagos citizen|skin and|pigment/i.test(mesh.material.name))trimScan(mesh,id,packed);
  const inv=sk.boneInverses,bind=mesh.bindMatrix;
  const joint=name=>sk.bones.findIndex(b=>b.name===name);
  const relative=name=>new Matrix4().multiplyMatrices(inv[joint(name)],bind);
  const origin=name=>v().setFromMatrixPosition(relative(name).invert());
  const center=origin('root');
  const meters=v().setFromMatrixColumn(relative('root'),0).length();
  const limbs=['L','R'].map((side,j)=>{
    const arm=origin('upperarm01'+side),elbow=origin('lowerarm01'+side);
    const thigh=origin('upperleg01'+side),knee=origin('lowerleg01'+side);
    const hand=origin('wrist'+side),foot=origin('foot'+side);
    const segment=(base,end,radius,zone,amount,peak)=>{
      const axis=end.clone().sub(base);
      return {base,axis,inv:1/axis.lengthSq(),radius,zone,amount,peak};
    };
    return {sign:j?1:-1,foot,
      bands:[segment(arm,elbow,.126,1+j,.009,.54),segment(elbow,hand,.082,1+j,.004,.31),
        segment(thigh,knee,.158,3+j,.008,.51),segment(knee,foot,.118,5+j,.005,.32)]};
  });
  const p=v(),d=v(),u=v();
  const skirt=id===2||id===9;
  for(let i=0;i<a.count;i++){
    p.fromBufferAttribute(a,i);
    const right=p.x>center.x;
    const {sign,foot,bands}=limbs[+right];
    const y=(p.y-center.y)*meters;
    const lateral=Math.abs(p.x-center.x)*meters;
    if(y>.624)continue;
    d.set(0,0,0);
    let zone=0;
    if(y<-.818){
      // The original boots were almost 36 cm long. Taper toward the ankle
      // so cuffs stay attached and the contact surface stays at the same height.
      const w=1-s(y,-.914,-.818);
      if(id===10||id===4||id===2||id===9){
        p.x+=(foot.x-p.x)*w*(id===10?.19:.064);
        p.z+=(foot.z-p.z)*w*(id===10?.16:.06);
        a.setXYZ(i,p.x,p.y,p.z);
      }
      continue;
    }
    if(!packed[i*4+3]){
      for(let k=0;k<4;k++){
        const part=bands[k];
        if(k<2?lateral<.135:y>.06||skirt&&y<-.11)continue;
        u.copy(p).sub(part.base);
        const f=u.dot(part.axis)*part.inv;
        if(f<=0||f>=1)continue;
        u.addScaledVector(part.axis,-f);
        const r=u.length()*meters;
        if(r>part.radius||r<.0001)continue;
        const belly=(1-s(Math.abs(f-part.peak),.04,.48))*s(f,0,.18)*(1-s(f,.81,1))*
          (1-s(r,part.radius*.72,part.radius));
        if(belly<.001)continue;
        // Elbow flexion shortens the biceps belly. Triceps respond more
        // weakly on the opposite side. Calves load during push-off.
        const front=.5-.5*u.z*meters/r;
        const bias=k===0?.22+.78*front:k===3?1.18-.62*front:.76;
        d.copy(u).multiplyScalar(belly*bias*definition*part.amount/r);
        zone=part.zone;
        break;
      }
      if(zone===0&&y>.13&&y<.55&&lateral<.229){
        const chest=s(y,.13,.31)*(1-s(y,.41,.55))*(1-s(lateral,.153,.229));
        d.set(.004*sign*s(lateral,0,.10),.0017,p.z<center.z?-.006:.002).multiplyScalar(chest/meters);
        zone=11;
      }
    }
    if(!zone)continue;
    const j=i*4;
    for(let k=0;k<3;k++)packed[j+k]=clamp(Math.round(d.getComponent(k)*131068),-32767,32767);
    packed[j+3]=zone*128;
  }
  g.setAttribute('tissue',new BufferAttribute(packed,4,false));
}

export function motionSurface(mat,profile){
  mat.userData.movingBody=true;
  const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'-body-133';
  mat.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    const rig=live.get(this);
    shader.uniforms.flex=rig.flex;
    shader.uniforms.loadPose=rig.loadPose;
    shader.uniforms.cuffTone={value:new Color(dimensions(profile)[3]).multiplyScalar(1.29)};
    shader.fragmentShader='varying float wristMix; uniform vec3 cuffTone;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,cuffTone,wristMix);
      roughnessFactor=mix(roughnessFactor,.61,wristMix);
    `);
    shader.vertexShader='varying float wristMix; attribute vec4 tissue; uniform vec4 flex; uniform vec3 loadPose;\n'+shader.vertexShader.replace('#include <morphtarget_vertex>',`
      #include <morphtarget_vertex>
      int zone=int(tissue.w/128.);
      wristMix=mod(tissue.w,128.)/127.;
      if(zone>0){
        float contraction;
        if(zone<=4)contraction=flex[zone-1];
        else if(zone<=6)contraction=loadPose[zone-5];
        else contraction=loadPose.z;
        transformed+=tissue.xyz*(contraction/131068.);
      }
    `);
  };
}

export function movementLayer(actor,seed){
  const bone=name=>actor.getObjectByName(name);
  const rig={flex:{value:new Float32Array(4)},palms:{value:new Float32Array(4)},loadPose:{value:new Float32Array(3)}};
  actor.traverse(o=>{if(o.material?.userData.movingBody)live.set(o.material,rig)});
  const sides=['L','R'].map(side=>({
    clavicle:bone('clavicle'+side),upper:bone('upperarm01'+side),
    elbow:bone('lowerarm01'+side),hand:bone('wrist'+side),knee:bone('lowerleg01'+side)
  }));
  const spine=bone('spine03'),root=bone('root'),head=bone('head');
  const saved=[root,spine,head,...sides.flatMap(a=>[a.clavicle,a.upper,a.elbow,a.hand])].map(b=>[b,new Quaternion()]);
  let dirty=false,offset=0;
  const rootRest=v();
  const flex=rig.flex.value,load=rig.loadPose.value,palms=rig.palms.value;
  const variation=Math.sin(seed*3.31);
  const damp=MathUtils.damp;
  return {
    restore(){
      if(!dirty)return;
      root.position.copy(rootRest);
      for(const [b,q]of saved)b.quaternion.copy(q);
      dirty=false;
    },
    pose(time,dt,name,stride,turn,snap,allow){
      const active=allow&&['Idle','Walk','Sneak','Run','Sprint','Crouch','Pivot'].includes(name);
      offset=snap?0:damp(offset,active?1:0,13,dt);
      if(offset<.001||!active)return;
      dirty=true;
      rootRest.copy(root.position);
      for(const [b,q] of saved)q.copy(b.quaternion);
      const rest=stride==null;
      const t=time+seed;
      const cycle=rest?0:stride*Math.PI*2;
      const swing=rest?0:Math.sin(cycle-.44);
      const beat=rest?.63*Math.sin(t*1.1)+.37*Math.sin(t*.58+.7):Math.sin(2*cycle-.3);
      const run=name==='Sprint'||name==='Run';
      const shift=rest?(.009+.003*variation)*beat:.003*swing;
      root.position.x+=offset*shift;
      root.rotateZ(-offset*shift*.93);
      spine.rotateY(offset*(rest?.018*beat:.033*Math.sin(cycle-.69)+.012*variation*swing));
      spine.rotateZ(offset*shift*1.37);
      head.rotateZ(-offset*shift*.59);
      head.rotateY(offset*(rest?-.011*beat:-.014*Math.sin(cycle-.81)));
      for(let i=0;i<2;i++){
        const a=sides[i],sign=i?1:-1;
        const follow=rest?.22*Math.sin(t*1.31+i+.47):Math.sin(cycle-.94)*sign;
        a.clavicle.rotateX(offset*(.014*beat+sign*.022*swing));
        a.clavicle.rotateZ(offset*(.013*follow+.016*variation));
        a.upper.rotateZ(-sign*offset*(.044+.009*variation+.014*beat));
        a.elbow.rotateX(offset*(.035+.029*follow));
        a.hand.rotateZ(sign*offset*(.045+.062*follow));
        a.hand.rotateX(offset*((run?.093:.069)*follow-.022*turn));
      }
    },
    resolve(dt,name,stride,body,cue,task,fight,snap){
      const rate=snap?1:1-Math.exp(-16*dt);
      const running=name==='Run'||name==='Sprint';
      const t=cue?.track.time??0;
      const grip=Boolean(fight||name==='Ride');
      for(let i=0;i<2;i++){
        const {elbow,knee}=sides[i],sign=i?1:-1;
        const phase=stride==null?0:(stride+.5*i)%1;
        const active=stride!=null&&name!=='Crawl';
        const drive=active?Math.max(0,Math.sin(phase*Math.PI*2)):0;
        const strength=(grip?.74:running?.54:.065)+.31*Math.sqrt(Math.max(0,1-elbow.quaternion.w**2))+.12*body.effort;
        let curl=fight?.88-.24*(fight.armed||0)-.26*(fight.grip||0):grip?.79:running?.46:.12+.078*drive+.035*variation;
        let point=0;
        if(task&&!fight){
          const {kind,elapsed=0}=task;
          if(kind==='shop'){
            curl+=i?.47*(task.carry||0):.28*Math.max(task.pay||0,task.receive||0);
          }else if(i){
            if(kind==='umbrella')curl=.12+.6*s(task.open,0,.48);
            else if(kind==='carry'||kind==='drink')curl=.59;
            else if(kind==='offer')curl=.1+.5*(1-s(elapsed,.67,1));
            else if(kind==='receive')curl=.1+.5*s(elapsed,.56,.9);
            else if(kind==='phone'||kind==='eat')curl=.43;
            else if(kind==='shield'||kind==='brace')curl=.025;
          }
        }
        if(cue&&!fight&&!(i&&task?.kind==='umbrella')){
          if(cue.track.greeting&&sign===1)curl=cue.track.contact&&t>.87&&t<1.48?.35:.016;
          else if(cue.speaking&&cue.track.side===sign){
            point=cue.track.direction?s(t,.21,.62)*(1-s(t,1.03,1.65)):0;
            curl=.035+point*.81;
          }
        }
        flex[i]+=(clamp(strength+.24*curl,0,1)-flex[i])*rate;
        flex[i+2]+=(clamp(.055+.61*drive+.28*Math.sqrt(Math.max(0,1-knee.quaternion.w**2))+(name==='Crouch'?.43:0),0,1)-flex[i+2])*rate;
        load[i]+=((active?s(phase,.14,.36)*(1-s(phase,.37,.59)):.055)-load[i])*rate;
        palms[2*i]+=(curl-palms[2*i])*rate;
        palms[2*i+1]+=(curl*(.81-.79*point)-palms[2*i+1])*rate;
      }
      load[2]=body.air*(.53+.47*body.effort);
    },
    rig
  };
}
