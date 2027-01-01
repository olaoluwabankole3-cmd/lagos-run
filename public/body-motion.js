import {BufferAttribute,BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial,MathUtils,Matrix3,Matrix4,Vector3,Quaternion} from '/three.module.js';

// Measurements in the source hand frame, in metres. The uploaded people
// share joint names, but differ in the length, angle and spread of the palm.
// Projected length, transverse span, natural finger flexion, muscle definition.
const fit=[
  [.243,.099,.18,.94],[.208,.095,.29,.56],[.153,.11,.42,.41],
  [.19,.108,.22,.56],[.25,.101,.13,.7],[.222,.099,.20,.49],
  [.15,.102,.46,.58],[.218,.11,.28,.62],[.2,.104,.23,.72],
  [.16,.107,.42,.4],[.225,.153,.34,1],[.209,.13,.32,.65],[.204,.13,.33,.92]
];
const s=MathUtils.smoothstep,clamp=MathUtils.clamp,live=new WeakMap();
const v=()=>new Vector3();

// Fit a small signed displacement to each vertex once, before the geometry
// is shared with other skins and lower levels of detail. Do not change UVs,
// vertex order, bone lengths or the actor's reach.
export function anatomy(mesh,id){
  const g=mesh.geometry,sk=mesh.skeleton;
  if(!sk||!g.attributes.skinWeight||g.attributes.tissue)return;
  const [length,span,rest,definition]=fit[id];
  const a=g.attributes.position;
  const packed=new Int16Array(a.count*4);
  const inv=sk.boneInverses,bind=mesh.bindMatrix;
  const joint=name=>sk.bones.findIndex(b=>b.name===name);
  const relative=name=>new Matrix4().multiplyMatrices(inv[joint(name)],bind);
  const origin=name=>v().setFromMatrixPosition(relative(name).invert());
  const center=origin('root');
  const meters=v().setFromMatrixColumn(relative('root'),0).length();
  const limbs=['L','R'].map((side,j)=>{
    const wrist=relative('wrist'+side);
    const axes=new Matrix3().setFromMatrix4(wrist).invert();
    const arm=origin('upperarm01'+side),elbow=origin('lowerarm01'+side);
    const thigh=origin('upperleg01'+side),knee=origin('lowerleg01'+side);
    const hand=origin('wrist'+side),foot=origin('foot'+side);
    const segment=(base,end,radius,zone,amount,peak)=>{
      const axis=end.clone().sub(base);
      return {base,axis,inv:1/axis.lengthSq(),radius,zone,amount,peak};
    };
    return {sign:j?1:-1,wrist,axes,foot,
      bands:[segment(arm,elbow,.126,1+j,.009,.54),segment(elbow,hand,.082,1+j,.004,.31),
        segment(thigh,knee,.158,3+j,.008,.51),segment(knee,foot,.118,5+j,.005,.32)]};
  });
  const p=v(),d=v(),q=v(),u=v();
  const fingers=id===10?new Uint8Array(a.count):null;
  const skirt=id===2||id===9;
  for(let i=0;i<a.count;i++){
    p.fromBufferAttribute(a,i);
    const right=p.x>center.x;
    const {sign,wrist,axes,foot,bands}=limbs[+right];
    const y=(p.y-center.y)*meters;
    const lateral=Math.abs(p.x-center.x)*meters;
    if(y>.624)continue;
    d.set(0,0,0);
    let zone=0,index=0;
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
    if(lateral>.365&&y>-.32){
      q.copy(p).applyMatrix4(wrist);
      if(q.y>-.022&&Math.hypot(q.x,q.z)<.176){
        const t=s(q.y,-.022,.074);
        const scale=1+t*clamp((.176+.018*definition)/length-1,-.19,.10);
        const narrow=1+t*clamp(.099/span-1,-.21,.035);
        const progress=q.y/length;
        // The scans already have some curl. Take the excess out of the
        // fingertips before posing them, leaving the opposing thumb free.
        const unbend=s(progress,.58,1.03)*(id===10?(right?.004:.049):id===5?.018:.012);
        u.set(q.x*(narrow-1)+sign*unbend,q.y*(scale-1),q.z*(narrow-1)+unbend*.49).applyMatrix3(axes);
        if(fingers&&progress>.57&&(right?q.x>-.028||progress>.845||q.z<-.041:q.x<.021||progress>.785)){
          // Several triangles on the scan run across the gaps between
          // fingertips. Fit the outer finger pads in the two wrist frames.
          const distance=q.y*scale;
          const lateral=q.z*narrow+unbend*.49+.39*distance-(right?.009:0);
          const digit=lateral>.03?1:lateral>.004?2:lateral>-.020?3:4;
          fingers[i]=progress>.735?5:digit;
          const center=.043-.025*(digit-1);
          const seam=s(progress,.575,.735);
          const offset=padOffset(digit-1,s(progress,.56,.9));
          const dx=-sign*offset-(q.x*narrow+sign*unbend);
          u.add(d.set(dx*seam*.86,0,(center-lateral)*seam*.86).applyMatrix3(axes));
          d.set(0,0,0);
        }
        p.add(u);
        a.setXYZ(i,p.x,p.y,p.z);
        const knuckle=.445*length;
        if(q.y>knuckle){
          // Bend around the palm instead of scaling along a single ray.
          // Integral of the rolling tangent along a constant-curvature arc.
          const reach=clamp((progress-.445)/.555,0,1.1);
          const angle=reach*1.54;
          const radius=.555*length*scale/1.54;
          const inward=radius*(1-Math.cos(angle));
          const shorten=radius*(Math.sin(angle)-angle);
          const across=(.94*q.z-sign*q.x*.26+rest*q.y)/span;
          d.set(-sign*inward*.985,shorten,-inward*.17).applyMatrix3(axes);
          zone=7+(right?2:0);
          const lead=s(across,-.19,.30);
          index=Math.round(127*(fingers?MathUtils.lerp(lead,fingers[i]===1?1:.06,s(progress,.58,.71)):lead));
        }
      }
    }
    if(!zone){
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
    packed[j+3]=zone*128+index;
  }
  if(fingers&&g.index){
    for(const side of ['L','R'])fingerPads(sk.getBoneByName('wrist'+side),side==='R');
    // A value of five marks the ends replaced by the pads. Preserve the
    // index count and vertex order used to match precomputed detail levels.
    g.userData.fitFingers=faces=>{
      for(let i=0;i<faces.length;i+=3){
        const a=fingers[faces[i]],b=fingers[faces[i+1]],c=fingers[faces[i+2]];
        if(a===5||b===5||c===5||(a&&b&&c&&(a!==b||a!==c)))faces[i+1]=faces[i+2]=faces[i];
      }
    };
    g.userData.fitFingers(g.index.array);
  }
  g.setAttribute('tissue',new BufferAttribute(packed,4,false));
}

// The scanned fingertips touch each other. Close the cut ends with rounded
// pads whose centres follow the two wrist frames, including in a tight grip.
const padOffset=(digit,f)=>MathUtils.lerp([-.006,-.018,-.029,-.032][digit],[-.023,-.029,-.031,-.031][digit],f);
function fingerPads(wrist,right){
  const position=[],color=[],tissue=[],faces=[],bend=[];
  const steps=12;
  for(let digit=0;digit<4;digit++){
    const end=[.198,.199,.186,.165][digit],r=[.011,.011,.010,.009][digit];
    const first=position.length/3;
    for(let j=0;j<=18;j++){
      const y=.076+(end-.076)*j/18;
      const progress=y/.194;
      const f=s(progress,.56,.9);
      const c=.043-.025*digit+(right?.009:0)-.011*(1-s(y,.084,.135));
      const rise=clamp((progress-.445)/.555,0,1.1);
      const radius=.194*.555/1.54,turn=rise*1.54;
      const curl=radius*(1-Math.cos(turn));
      const tip=Math.sqrt(Math.max(0,1-clamp((y-end+r)/r,0,1)**2));
      const width=tip*Math.min(1,j*.45)*r*(1.24-.23*f);
      const up=MathUtils.lerp(-.022,padOffset(digit,f),s(y,.076,.14));
      for(let k=0;k<steps;k++){
        const angle=k*2*Math.PI/steps;
        const radial=width*Math.cos(angle),x=up+radial;
        const z=c-.39*y+width*Math.sin(angle);
        position.push((right?-1:1)*x,y,z);
        const nail=s(y,end-.021,end-.014)*(1-s(y,end-.004,end))*s(-Math.cos(angle),.6,.83);
        const light=.91+.08*Math.cos(angle)+.032*Math.sin(j*1.7);
        color.push(.199*light+.096*nail,.074*light+.054*nail,.044*light+.044*nail);
        bend.push((right?-1:1)*turn);
        tissue.push((right?-1:1)*(curl*.985+radial*(Math.cos(turn)-1))*131068,
          (radius*(Math.sin(turn)-turn)-radial*Math.sin(turn))*131068,-curl*.17*131068,
          (right?9:7)*128+(digit?8:127));
        if(j){
          const a=first+j*steps+k,b=first+j*steps+(k+1)%steps;
          if(right)faces.push(a-steps,b-steps,b,b,a,a-steps);
          else faces.push(a-steps,a,b,b,b-steps,a-steps);
        }
      }
    }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(position,3));
  g.setAttribute('color',new Float32BufferAttribute(color,3));
  g.setAttribute('tissue',new BufferAttribute(new Int16Array(tissue),4));
  g.setAttribute('bend',new Float32BufferAttribute(bend,1));
  g.setIndex(faces);
  g.computeVertexNormals();
  const mat=new MeshStandardMaterial({vertexColors:true,roughness:.72});
  mat.name='Distal finger pads';
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float bend;\n'+shader.vertexShader.replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      int pad=int(tissue.w/128.)-7;
      float turn=bend*mix(palms[pad],palms[pad+1],mod(tissue.w,128.)/127.);
      objectNormal.xy=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*objectNormal.xy;
    `);
  };
  motionSurface(mat);
  wrist.add(new Mesh(g,mat));
}

export function motionSurface(mat){
  mat.userData.movingBody=true;
  const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'-body-132';
  mat.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    const rig=live.get(this);
    shader.uniforms.flex=rig.flex;
    shader.uniforms.palms=rig.palms;
    shader.uniforms.loadPose=rig.loadPose;
    shader.vertexShader='attribute vec4 tissue; uniform vec4 flex,palms; uniform vec3 loadPose;\n'+shader.vertexShader.replace('#include <morphtarget_vertex>',`
      #include <morphtarget_vertex>
      int zone=int(tissue.w/128.);
      if(zone>0){
        float contraction;
        if(zone<=4)contraction=flex[zone-1];
        else if(zone<=6)contraction=loadPose[zone-5];
        else if(zone<=9)contraction=mix(palms[zone-7],palms[zone-6],mod(tissue.w,128.)/127.);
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
