import {wind,gust,dustLevel,fragmentResponse} from './breeze.mjs';
import * as T from '/three.module.js';
import {splitPane,wheelDamage,clamp,surfaces,surfaceFor,edgeContact} from '/impacts.mjs';

const tau=Math.PI*2, random=Math.random;
function canvasMap(draw) {
  const c=document.createElement('canvas');c.width=c.height=256;
  draw(c.getContext('2d'));
  return new T.CanvasTexture(c);
}
function fissures(light) {
  return canvasMap(ctx=>{
    ctx.translate(128,128);
    ctx.strokeStyle=light?'#e3f8ff':'#170f0a';
    for(let i=0;i<17;i++){
      let a=i*tau/17+random()*.21,x=0,y=0;
      for(let k=0;k<5+random()*5;k++){
        ctx.beginPath();ctx.moveTo(x,y);
        const turn=a+random()*1.14-.57;
        x+=Math.cos(turn)*12;y+=Math.sin(turn)*12;ctx.lineTo(x,y);
        ctx.lineWidth=(10-k)*.25;ctx.stroke();
        if(random()<.4) {
          ctx.beginPath();ctx.moveTo(x,y);ctx.lineWidth=.84;
          ctx.lineTo(x+18*Math.cos(a+1),y+18*Math.sin(a+1));ctx.stroke();
        }
      }
    }
  });
}

// Body meshes share source buffers across cars. Deform a private copy in
// chassis space, leaving the wheels, suspension and projection shadow alone.
function damagedFinish(source,crackMap) {
  const finish=source.clone();
  const glass=source.name==='Safety glazing';
  finish.customProgramCacheKey=()=>source.customProgramCacheKey()+'-crash-'+glass;
  finish.onBeforeCompile=shader=>{
    source.onBeforeCompile(shader);
    shader.uniforms.fractureWeb={value:crackMap};
    shader.vertexShader='attribute float stress; varying float vStress; varying vec3 vPanel;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vStress=stress; vPanel=position;');
    const effect=glass?`
      vec2 uvHit=vec2(vPanel.x-.13,(vPanel.y-1.19)*1.78)*.84+.5;
      float split=texture2D(fractureWeb,uvHit).a;
      if(vStress>.19+split*.075)discard;
      outgoingLight=mix(outgoingLight,vec3(.81,.92,1.),split*smoothstep(.005,.065,vStress)*.94);
    `:`
      vec3 scuffPos=floor(vPanel*vec3(6.,85.,6.));
      float streak=fract(sin(dot(scuffPos,vec3(11.,61.7,28.3)))*4317.);
      float bare=smoothstep(.09,.29,vStress)*smoothstep(.78,.99,streak);
      outgoingLight=mix(outgoingLight,vec3(.075+.08*streak),bare*.63);
      outgoingLight*=1.-.39*smoothstep(.06,.61,vStress);
    `;
    shader.fragmentShader='varying float vStress; varying vec3 vPanel; uniform sampler2D fractureWeb;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',effect+'\n#include <opaque_fragment>');
  };
  finish.roughness=glass?.35:.56;finish.clearcoat=.18;
  return finish;
}
function crumple(model,box,hit,work,state,crackMap){
  const cx=(hit.x-box.x)*box.c-(hit.z-box.z)*box.s;
  const cz=(hit.x-box.x)*box.s+(hit.z-box.z)*box.c;
  const nx=hit.nx*box.c-hit.nz*box.s,nz=hit.nx*box.s+hit.nz*box.c;
  const crush=clamp(Math.sqrt(work)*.042,0,.77);
  const lateral=Math.abs(nx);
  const radius=.68+crush*1.64;
  const p=new T.Vector3();
  const panels=model.children.slice();
  if(model.userData.doorPivot){
    for(const side of [-1,1]){
      const pivot=model.userData.doorPivot(side);
      if(!pivot)continue;
      pivot.traverse(o=>{
        if(o.isMesh)panels.push(o);
      });
    }
  }
  for(const mesh of panels){
    if(!mesh.isMesh||mesh.userData.isContactShadow||!mesh.geometry.attributes.position)continue;
    mesh.updateMatrix();
    const local=mesh.matrix.clone();
    for(let group=mesh.parent;group!==model;group=group.parent){
      group.updateMatrix();local.premultiply(group.matrix);
    }
    const inverse=local.clone().invert();
    const orig=state.meshes.get(mesh)?.geo??mesh.geometry;
    const src=orig.attributes.position;
    let edit=state.meshes.get(mesh);
    for(let i=0;i<src.count;i++){
      p.fromBufferAttribute(src,i).applyMatrix4(local);
      const dist=Math.hypot(p.x-cx,p.z-cz,.94*(p.y-.68));
      if(dist>=radius)continue;
      if(!edit) {
        edit={geo:orig,mat:mesh.material};
        state.meshes.set(mesh,edit);
        mesh.geometry=orig.clone();
        if(['Automotive paint','Safety glazing'].includes(edit.mat.name)){
          mesh.geometry.setAttribute('stress',new T.BufferAttribute(new Float32Array(src.count),1));
          mesh.material=damagedFinish(edit.mat,crackMap);
        }
      }
      const attr=mesh.geometry.attributes.position;
      const prev=new T.Vector3().fromBufferAttribute(attr,i).applyMatrix4(local);
      const flex=1-T.MathUtils.smoothstep(dist,.06,radius);
      const buckle=Math.sin(18*p.z+11*p.x+5*p.y);
      // Keep the outer sill attached to the door and protect the cabin.
      const cabin=1-T.MathUtils.smoothstep(Math.abs(p.z),.68,1.8);
      const room=.84-.58*lateral-.155*cabin;
      const depth=Math.min(crush*flex*(.91+.09*buckle)*(1-.3*lateral),Math.max(0,room-prev.distanceTo(p)));
      prev.x+=nx*depth;prev.z+=nz*depth;
      prev.y+=depth*(.16+.18*buckle)*(p.y>.54?1:-.42);
      const stress=mesh.geometry.attributes.stress;
      if(stress)stress.setX(i,prev.distanceTo(p));
      prev.applyMatrix4(inverse);
      attr.setXYZ(i,prev.x,prev.y,prev.z);
    }
    if(edit){
      const geo=mesh.geometry;
      geo.attributes.position.needsUpdate=true;
      if(geo.attributes.stress)geo.attributes.stress.needsUpdate=true;
      geo.computeVertexNormals();geo.computeBoundingSphere();geo.computeBoundingBox();
      if(work>28&&edit.mat.isMeshPhysicalMaterial&&mesh.material===edit.mat){
        mesh.material=edit.mat.clone();
        mesh.material.onBeforeCompile=edit.mat.onBeforeCompile;
        mesh.material.customProgramCacheKey=edit.mat.customProgramCacheKey;
        mesh.material.roughness=.56;mesh.material.clearcoat=.18;
      }
    }
  }
}

// Slice street props once at bumper height, so the contact matches the
// imported Blender mesh even where a single tile holds hundreds of props.
function propIndex(){
  const cells=new Map(),size=8;
  const cell=n=>Math.floor(n/size);
  function add(mesh,bounds){
    const label=mesh.material.name,kind=surfaceFor(label);
    if(!label||mesh.userData.hasPropHull||mesh.isInstancedMesh||!(/metalwork|hardwood|paintwork|tree trunks|market crate|steel|seat base|timber slats|powdercoat|dark iron|glazing/i.test(label)))return;
    const y=/Landing/.test(label)?1.18:.68;
    if(y<bounds.min.y||y>bounds.max.y)return;
    const g=mesh.geometry,attr=g.attributes.position,index=g.index;
    const a=new T.Vector3(),b=a.clone(),c=a.clone();
    const verts=new Float32Array(attr.count*3);
    for(let i=0;i<attr.count;i++)a.fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld).toArray(verts,i*3);
    function cut(u,v){
      const t=(y-u.y)/(v.y-u.y);
      return [u.x+(v.x-u.x)*t,u.z+(v.z-u.z)*t];
    }
    for(let i=0;i<(index?.count??attr.count);i+=3){
      if(mesh.userData.propFaces?.has(i))continue;
      a.fromArray(verts,3*(index?index.getX(i):i));
      b.fromArray(verts,3*(index?index.getX(i+1):i+1));
      c.fromArray(verts,3*(index?index.getX(i+2):i+2));
      const ab=(a.y<y)!==(b.y<y),bc=(b.y<y)!==(c.y<y);
      if(!ab&&!bc)continue;
      const p=ab?cut(a,b):cut(a,c),q=bc?cut(b,c):cut(a,c);
      if((p[0]-q[0])**2+(p[1]-q[1])**2<.0004)continue;
      const seg={p,q,kind,w:Math.min(p[0],q[0]),e:Math.max(p[0],q[0]),n:Math.min(p[1],q[1]),s:Math.max(p[1],q[1])};
      for(let x=cell(seg.w);x<=cell(seg.e);x++)for(let z=cell(seg.n);z<=cell(seg.s);z++){
        const k=x*65536+z;
        if(!cells.has(k))cells.set(k,[]);
        cells.get(k).push(seg);
      }
    }
  }
  function contact(box,v){
    const r=Math.hypot(box.w,box.l)+.04;
    let best=null,score=-Infinity;
    for(let x=cell(box.x-r);x<=cell(box.x+r);x++)for(let z=cell(box.z-r);z<=cell(box.z+r);z++){
      const segments=cells.get(x*65536+z);
      if(!segments)continue;
      for(const s of segments){
        if(box.x<s.w-r||box.x>s.e+r||box.z<s.n-r||box.z>s.s+r)continue;
        const hit=edgeContact(box,s.p,s.q,.03);
        if(!hit)continue;
        const closing=-(hit.nx*v.x+hit.nz*v.z);
        if(closing>score){score=closing;best={...hit,kind:s.kind,prop:true};}
      }
    }
    return best;
  }
  return {add,contact};
}

export function createCrashEffects(scene,city,route,context,output,splash){
  const props=propIndex();
  const states=new Map(), marks=[],chips=[],puffs=[],surfacesInScene=[];
  const cracks=[fissures(false),fissures(true)];
  const fog=canvasMap(ctx=>{
    const radial=ctx.createRadialGradient(128,128,0,128,128,126);
    radial.addColorStop(0,'#fff');radial.addColorStop(.48,'#ffffff65');radial.addColorStop(1,'#ffffff00');
    ctx.fillStyle=radial;ctx.fillRect(0,0,256,256);
  });
  const fragment=new T.DodecahedronGeometry(1),block=new T.BoxGeometry(),plane=new T.PlaneGeometry();
  const sheet=new T.TetrahedronGeometry(1);
  const effects=new T.Group();effects.name='Collision fragments and scars';scene.add(effects);
  const ray=new T.Raycaster(),pt=new T.Vector3();
  let kick=0,age=0,noise;
  for(const root of [city,route]){
    if(!root)continue;
    root.updateMatrixWorld(true);
    root.traverse(mesh=>{
      if(!mesh.isMesh||mesh.isSkinnedMesh) return;
      const bounds=new T.Box3().setFromObject(mesh);
      props.add(mesh,bounds);
      if(bounds.max.y>.21&&bounds.min.y<3.4)surfacesInScene.push({mesh,bounds});
    });
  }
  function refine(hit,floor){
    if(hit.panel||hit.body||hit.kind==='person'||hit.kind==='water'||hit.kind==='tree')return;
    const pos=pt.set(hit.x,floor+.76,hit.z);
    ray.set(pos.clone().add(new T.Vector3(hit.nx,0,hit.nz).multiplyScalar(1.1)),new T.Vector3(-hit.nx,0,-hit.nz));
    ray.far=2.05;
    const candidates=surfacesInScene.filter(s=>s.bounds.distanceToPoint(pos)<1.2&&s.mesh.visible).map(s=>s.mesh);
    const found=ray.intersectObjects(candidates,false).find(o=>Math.abs(o.face?.normal.y??1)<.97);
    if(!found)return;
    const m=found.object.material;
    hit.kind=surfaceFor((Array.isArray(m)?m[found.face.materialIndex]:m)?.name,hit.kind);
    hit.point=found.point;
    hit.surface=found.object;
  }
  function free(list,i){
    const obj=list.splice(i,1)[0].obj;
    obj.removeFromParent();
    obj.material.dispose();
    if(obj.userData.unique) obj.geometry.dispose();
  }
  function smoke(x,y,z,color,size,life,opacity=.54,dust=false){
    if(puffs.length>=24)free(puffs,0);
    const obj=new T.Sprite(new T.SpriteMaterial({map:fog,color,transparent:true,depthWrite:false,opacity}));
    obj.scale.setScalar(size);obj.position.set(x,y,z);
    effects.add(obj);puffs.push({obj,size,life,t:0,opacity,dust,drift:.6+random()*.6});
  }
  function exhaust(car,length,style){
    const bus=style==='bus';
    car.localToWorld(pt.set(-.59,.28,length+.09));
    smoke(pt.x,pt.y,pt.z,bus?0x77736c:0xc6c2b9,bus?.24:.16,bus?.48:.31,bus?.21:.14);
  }
  function debris(hit,floor,energy,panel){
    const mat=surfaces[hit.kind],steel=['metal','vehicle'].includes(hit.kind);
    const shards=panel?.kind==='glass'?splitPane(panel.w,panel.height,
      (hit.x-panel.x)*panel.c-(hit.z-panel.z)*panel.s,hit.point?.y??.85):null;
    const count=shards?.length??panel?.parts?.length??(panel?.faces?Math.ceil(clamp(panel.width*panel.height*9,5,42)):panel?45:Math.ceil(clamp(Math.sqrt(energy)*2,3,24)));
    const glass=hit.kind==='glass',wood=hit.kind==='wood';
    for(let i=0;i<count;i++){
      if(chips.length>=115)free(chips,0);
      const foliage=hit.kind==='tree'&&i%3!==0;
      const spark=steel&&!panel&&i%3===0;
      const color=new T.Color(foliage?0x68853a:mat.tint).multiplyScalar(.65+random()*.7);
      const material=spark?new T.MeshBasicMaterial({color:0xffb445}):new T.MeshStandardMaterial({
        color,metalness:steel?.6:.05,roughness:glass?.08:.83,transparent:glass,opacity:glass?.71:1});
      const obj=new T.Mesh(glass?sheet:spark||wood||panel?block:fragment,material);
      const r=panel?.115+random()*.112:.018+random()*clamp(.015*Math.sqrt(energy),.02,.125);
      if(foliage)obj.scale.set(.047,.009,.14);
      else if(spark)obj.scale.set(.012,.012,.17);
      else if(panel?.faces&&wood)obj.scale.set(3*r,.32*r,.66*r);
      else if(panel?.faces)obj.scale.set(.6*r,.49*r,.41*r);
      else if(panel&&!glass)obj.scale.set(2.2*r,r,.85*r);
      else if(wood)obj.scale.set(.41*r,.55*r,3.3*r);
      else obj.scale.set(r,.72*r,glass?.16*r:r*.87);
      const f=panel?-.65+random()*.86:.11+random()*.32;
      const speed=clamp(Math.sqrt(energy)*.42,1,8);
      const across=(random()-.5)*speed,along=f*speed;
      const sx=hit.nx,sz=hit.nz;
      const v=new T.Vector3(sx*along+sz*across,random()*speed*.84+.44,sz*along-sx*across);
      if(panel?.parts){
        const [matrix,tint]=panel.parts[i];
        obj.material.color.copy(tint);
        matrix.decompose(obj.position,obj.quaternion,obj.scale);
        obj.position.applyQuaternion(panel.group.quaternion).add(panel.group.position);
        obj.quaternion.copy(panel.group.quaternion);
        const side=(obj.position.x-hit.x)*sz-(obj.position.z-hit.z)*sx;
        const falloff=1/(1+.72*Math.abs(side));
        const push=-speed*(.57+random()*.96)*falloff;
        const spread=speed*(.21+random()*.54)*Math.sign(side||random()-.5)*falloff;
        v.set(sx*push+sz*spread,v.y*falloff,sz*push-sx*spread);
      }else if(shards){
        const triangle=shards[i];
        const u=triangle.reduce((sum,q)=>sum+q[0]/3,0);
        const y=triangle.reduce((sum,q)=>sum+q[1]/3,0);
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(triangle.flatMap(([x,h])=>[x-u,h-y,0]),3));
        geo.computeVertexNormals();
        obj.geometry=geo;obj.userData.unique=true;
        material.side=T.DoubleSide;material.depthWrite=false;
        obj.position.set(panel.x+panel.c*u,floor+y,panel.z-panel.s*u);
        obj.scale.setScalar(.995);obj.rotation.y=panel.group.rotation.y;
        const fall=1/(1+Math.hypot(obj.position.x-hit.x,obj.position.z-hit.z,y-(hit.point?.y??.85)));
        v.multiplyScalar(fall);
        v.x-=sx*speed*fall*.55;v.z-=sz*speed*fall*.55;
      }else if(panel){
        const side=(random()-.5)*panel.width;
        obj.position.set(panel.x+panel.c*side,floor+r+random()*(panel.height-r),panel.z-panel.s*side);
      }else obj.position.set(hit.point?.x??hit.x,hit.point?.y??floor+.52+random()*.45,hit.point?.z??hit.z);
      if(hit.glazing){
        obj.position.y=floor+1.03+random()*.24;
        const span=(random()-.5)*.68;
        obj.position.x+=sz*span;obj.position.z-=sx*span;
        obj.scale.multiplyScalar(.42);
      }
      if(!shards&&!panel?.parts)obj.rotation.set(random()*tau,random()*tau,random()*tau);
      effects.add(obj);
      if(foliage){obj.position.y=floor+3+random()*2;v.multiplyScalar(.52)}
      const kind=foliage?'leaf':hit.kind;
      chips.push({obj,v,kind,response:fragmentResponse(kind),shard:!!shards,boards:panel?.bench||panel?.chair||panel?.rails,flat:panel?.parts&&panel.kind!=='masonry',floor:floor+(shards?.007+random()*.009:(panel?.bench||panel?.chair||panel?.rails)?Math.min(...obj.scale)*.5:panel?.parts?Math.min(obj.scale.x,obj.scale.y)*.51:spark?.03:r*.62),spin:(random()-.5)*21,t:0,life:spark?.15+random()*.24:panel?35:8+random()*7});
    }
    if(shards&&panel.frame){
      debris({...hit,kind:'metal'},floor,Math.min(7,energy*.44),
        {kind:'metal',group:panel.group,parts:panel.frame,rails:true});
    }
    if(energy>8&&!glass){
      for(let i=0;i<4;i++)smoke(hit.x+random()-.5,floor+.51+random()*.5,hit.z+random()-.5,steel?0x84776d:mat.tint,.5+random(),1.1+random()*.7,.54*(1-.93*wind.wet.value),true);
    }
  }

  function scar(hit,floor,energy){
    const {nx,nz,kind}=hit;
    if(kind==='water'||kind==='person'||hit.body)return;
    const center=hit.point??new T.Vector3(hit.x,floor+.73,hit.z);
    const r=clamp(.032*Math.sqrt(energy),.09,.95);
    const glass=kind==='glass';
    const brittle=['glass','masonry','plaster','stone','concrete'].includes(kind);
    const broken=energy>surfaces[kind].breakKJ*.32;
    const count=broken?12:3;
    const yaw=Math.atan2(nx,nz);
    const group=hit.panel?.group??effects;
    const add=(geo,mat,dx,dy,d)=>{
      if(marks.length>=260)free(marks,0);
      const obj=new T.Mesh(geo,mat);
      obj.position.set(center.x+nx*d+nz*dx,center.y+dy,center.z+nz*d-nx*dx);
      obj.rotation.y=yaw;
      if(group!==effects){
        group.updateMatrixWorld();
        group.worldToLocal(obj.position);
        obj.rotation.y-=group.rotation.y;
      }
      group.add(obj);marks.push({obj});
      return obj;
    };
    if(brittle){
      const web=add(plane,new T.MeshBasicMaterial({map:cracks[+glass],transparent:true,depthWrite:false,
        side:T.DoubleSide,opacity:.94}),0,0,.022);
      web.scale.setScalar(Math.min(2.35,r*4.55));
      web.rotation.z=random()*3;
      if(glass)return;
    }
    // Jagged exposed aggregate and cavity, with a contrasting rim.
    const color=surfaces[kind].tint;
    for(let j=0;j<count;j++){
      const a=j/count*tau,edge=j<count-1;
      const size=r*(edge?.18+random()*.39:.86);
      const paint=new T.Color(color).multiplyScalar(edge?.4+random()*.69:.19);
      const piece=add(fragment,new T.MeshStandardMaterial({color:paint,roughness:.93}),edge?r*.67*Math.cos(a):0,
        edge?r*.5*Math.sin(a):0,edge?.037:.016);
      piece.scale.set(size,size*(brittle?.79:.37),edge?size*.23:.029);
      piece.rotation.z=a;
    }
  }
  function play(kind,energy){
    const ctx=context();
    if(!ctx||ctx.state!=='running'||energy<.22)return;
    if(!noise) {
      noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.68),ctx.sampleRate);
      const a=noise.getChannelData(0);
      for(let i=0;i<a.length;i++)a[i]=2*random()-1;
    }
    const t=ctx.currentTime;
    const weight=clamp(Math.sqrt(energy)/12,.045,1);
    const pitch=({glass:5300,metal:2050,vehicle:1150,wood:630,person:135,water:680,rubber:215})[kind]??415;
    for(const high of [false,true]){
      const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
      src.buffer=noise;filter.type=high?'bandpass':'lowpass';filter.frequency.value=high?pitch:112;
      filter.Q.value=high?1.9:1;
      gain.gain.setValueAtTime(weight*(high?.24:.64),t);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.11+weight*(high?.51:.32));
      src.connect(filter).connect(gain).connect(output?.()??ctx.destination);src.start();src.stop(t+.67);
    }
  }
  function poseHubs(model,state,pitch=0,roll=0,lift=null){
    for(const w of model.userData.axles??[]){
      const wear=state?.tyres?.[w.index]??0;
      const flat=clamp((wear-.42)/.58);
      // Take up body travel at each corner and lower a deflated wheel.
      w.hub.position.y=w.y+w.z*pitch-w.x*roll-w.radius*flat*.24+
        (lift==null?0:(w.travel??0)-lift);
      w.hub.scale.y=1-flat*.24;
      w.hub.rotation.z=-roll+Math.sign(w.x)*wear*.145;
    }
  }
  // A bounded ring of rubber streaks, shared by all four contact patches.
  const traces=new T.InstancedMesh(plane,new T.MeshBasicMaterial({
    color:0x151617,transparent:true,opacity:.53,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2
  }),320);
  traces.name='Tyre marks';traces.count=0;traces.frustumCulled=false;effects.add(traces);
  const stamp=new T.Object3D(),last=Array.from({length:4},()=>new T.Vector3());
  let dustDelay=0,sideIndex=0;
  let head=0,mask=0,previous=null,smokeDelay=0;
  function trails(model,pos,yaw,speed,slip,hand,wet,dt){
    if(previous!==model){mask=0;previous=model}
    const wear=states.get(model),s=Math.sin(yaw),c=Math.cos(yaw);
    smokeDelay-=dt;dustDelay-=dt;
    const amount=dustLevel(speed,slip,hand,wet);
    const rear=model.userData.axles?.find(w=>w.index===2+sideIndex%2);
    if(rear&&amount>.05&&dustDelay<=0&&pos.y<.25){
      const x=pos.x+rear.x*c+rear.z*s,z=pos.z-rear.x*s+rear.z*c;
      smoke(x,pos.y+.19,z,0xb89b74,.29+.38*amount,.54+.58*amount,.32*amount,true);
      sideIndex++;dustDelay=.045+.17*(1-amount)**2;
    }
    for(const w of model.userData.axles??[]){
      const i=w.index,flag=1<<i;
      const locked=hand&&i>=2||wear?.tyres?.[i]>=.94;
      if(Math.abs(speed)<4||(!locked&&Math.abs(slip)<3.7)){mask&=~flag;continue}
      const x=pos.x+w.x*c+w.z*s,z=pos.z-w.x*s+w.z*c;
      const y=pos.y+(pos.y===0?.132:.024);
      const p=last[i],dx=x-p.x,dz=z-p.z,len=Math.hypot(dx,dz);
      if(mask&flag&&Math.abs(y-p.y)<.08&&len<3){
        if(len<.28)continue;
        stamp.position.set((x+p.x)/2,y,(z+p.z)/2);
        stamp.rotation.set(-Math.PI/2,Math.atan2(dx,dz),0,'YXZ');
        stamp.scale.set(.19,len+.028,1);stamp.updateMatrix();
        traces.setMatrixAt(head,stamp.matrix);head=(head+1)%320;
        traces.count=Math.min(traces.count+1,320);
        traces.instanceMatrix.needsUpdate=true;
        if(smokeDelay<=0&&Math.abs(speed)>7){
          smoke(x,y+.08,z,wet>.5?0xb9cbd2:0x96928c,.38,.65);smokeDelay=.083;
        }
      }
      p.set(x,y,z);mask|=flag;
    }
  }
  function damage(model,box,hit,work){
    if(work<.32||!model)return;
    let state=states.get(model);
    if(!state){state={damage:0,engine:0,pull:0,meshes:new Map(),cool:0};states.set(model,state);}
    const longitudinal=(hit.x-box.x)*box.s+(hit.z-box.z)*box.c;
    const nearEngine=model.userData.fleet==='boat'||model.userData.fleet==='danfo'?longitudinal>.65:longitudinal<-.65;
    const side=(hit.x-box.x)*box.c-(hit.z-box.z)*box.s;
    if(hit.kind!=='person')wheelDamage(state,model.userData.axles,side,longitudinal,work);
    if(state.tyres)poseHubs(model,state);
    state.damage=clamp(state.damage+work/436);
    state.engine=clamp(state.engine+work/(nearEngine?330:925));
    state.pull=clamp(state.pull+side*work*.00048,-.12,.12);
    crumple(model,box,hit,work,state,cracks[1]);
    if(work>52&&!state.shattered&&model.userData.axles){
      for(const [mesh,original] of state.meshes){
        if(original.mat.name!=='Safety glazing')continue;
        const stress=mesh.geometry.attributes.stress;
        if(stress?.array.some(depth=>depth>.19)){
          state.shattered=true;
          const floor=model.getWorldPosition(pt).y;
          debris({...hit,kind:'glass',x:hit.x+hit.nx*.07,z:hit.z+hit.nz*.07,glazing:true},floor,work*.42);
          break;
        }
      }
    }
  }
  function contactEffect(hit,load,fractured){
    const energy=load*(fractured?9:3);
    play(hit.kind,energy);
    if(fractured&&hit.kind==='glass'){
      const ctx=context();
      if(ctx?.state==='running')for(let i=0;i<7;i++){
        const t=ctx.currentTime+.06+i*.073+random()*.05;
        const tone=ctx.createOscillator(),gain=ctx.createGain();
        tone.frequency.value=2320+random()*3610;
        gain.gain.setValueAtTime(.013*(1-i*.1),t);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.12);
        tone.connect(gain).connect(output?.()??ctx.destination);tone.start(t);tone.stop(t+.13);
      }
    }
    const floor=hit.panel.level??0;
    if(!fractured)scar(hit,floor,energy);
    if(fractured||load>.4&&hit.kind!=='glass')debris(hit,floor,energy,fractured?hit.panel:null);
    kick=Math.max(kick,Math.min(.065,.032*load));age=0;
  }
  function react(model,box,hit,result,floor,local){
    const {energy,fractured,damageKJ}=result;
    if(energy<.13)return;
    const absorbed=result.absorbed;
    damage(model,box,hit,damageKJ);
    if(local) {
      kick=Math.max(kick,Math.min(.24,Math.sqrt(damageKJ)*.011));age=0;
      play(hit.kind,absorbed);
    }
    if(hit.kind!=='person'&&absorbed>.65){
      if(!fractured)scar(hit,floor,absorbed);
      debris(hit,floor,absorbed,fractured?hit.panel:null);
    }
  }
  // A chunk caught by the front bumper leaves with the bumper's velocity
  // plus a small rebound. Pieces above it bounce across the bonnet or roof.
  function deflect(p,hull,velocity,y){
    const q=p.obj.position;
    const x=q.x-hull.x,z=q.z-hull.z;
    if(Math.abs(x)>4||Math.abs(z)>4||q.y<y-.2)return;
    const a=x*hull.c-z*hull.s,b=x*hull.s+z*hull.c;
    const pad=Math.min(.17,p.obj.scale.y*.48);
    const side=hull.w+pad-Math.abs(a),end=hull.l+pad-Math.abs(b);
    if(side<=0||end<=0)return;
    const top=y+pad+(.93+.57*clamp((1.65-Math.abs(b))*1.6));
    if(q.y>=top)return;
    const v=p.v;
    if(q.y>top-.18){
      q.y=top;
      if(v.y<0)v.y*=-.29;
      v.x+=(velocity.x-v.x)*.08;v.z+=(velocity.z-v.z)*.08;
    }else{
      const ux=side<end?Math.sign(a)*hull.c:Math.sign(b)*hull.s;
      const uz=side<end?-Math.sign(a)*hull.s:Math.sign(b)*hull.c;
      const overlap=Math.min(side,end)+.005;
      q.x+=overlap*ux;q.z+=overlap*uz;
      const closing=(velocity.x-v.x)*ux+(velocity.z-v.z)*uz;
      if(closing<=0)return;
      const kick=Math.min(3,closing*.21);
      v.x+=ux*closing*1.12;v.z+=uz*closing*1.12;
      v.y+=kick;
    }
    p.sleep=false;
  }
  function update(dt,hull,velocity,level){
    age+=dt;kick*=Math.exp(-dt*8);
    for(const [model,s] of states){
      if(s.engine<.44||!model.parent)continue;
      s.cool-=dt;
      if(s.cool<=0){
        s.cool=.12;
        model.localToWorld(pt.set(random()*.45-.24,.97,model.userData.fleet==='boat'?3.21:model.userData.fleet==='danfo'?1.79:-1.56));
        smoke(pt.x,pt.y,pt.z,s.engine>.82?0x363436:0x989491,.41,1.6);
      }
    }
    for(let i=puffs.length-1;i>=0;i--){
      const p=puffs[i],u=(p.t+=dt)/p.life;
      if(u>=1){free(puffs,i);continue;}
      const q=p.obj.position;
      const carry=dt*p.drift*gust(q.x,q.z,wind.clock.value)*(.15+.48*u);
      q.y+=dt*(p.dust?.42*(1-u):1.1);
      q.x+=wind.flow.value[0]*carry;q.z+=wind.flow.value[1]*carry;
      p.obj.scale.setScalar(p.size*(1+2.3*u));p.obj.material.opacity=p.opacity*(1-u);
    }
    for(let i=chips.length-1;i>=0;i--){
      const p=chips[i],{obj,v}=p;
      p.t+=dt;
      if(p.t>p.life){free(chips,i);continue;}
      if(!p.sleep){
        const {drag,gravity}=p.response;
        const g=gust(obj.position.x,obj.position.z,wind.clock.value);
        const blend=1-Math.exp(-drag*dt);
        v.x+=(wind.flow.value[0]*g-v.x)*blend;
        v.z+=(wind.flow.value[1]*g-v.z)*blend;
        v.y=(v.y-gravity*dt)*(1-blend);
        obj.position.addScaledVector(v,dt);
      }
      if(hull)deflect(p,hull,velocity,level);
      if(p.sleep)continue;
      if(p.settle)obj.quaternion.slerp(p.settle,1-Math.exp(-10*dt));
      else {obj.rotation.x+=p.spin*dt;obj.rotation.z+=p.spin*.63*dt;}
      let ground=p.floor;
      if(p.boards){
        // Test the lowest end of a rotating rail, not just its centre.
        obj.updateMatrix();
        const e=obj.matrix.elements,{x,y,z}=obj.scale;
        ground+=.5*(Math.abs(e[1])+Math.abs(e[5])+Math.abs(e[9])-Math.min(x,y,z));
        if(obj.position.y<=ground&&!p.settle){
          p.settle=new T.Quaternion().setFromEuler(new T.Euler(
            z<y&&z<x?Math.PI/2:0,obj.rotation.y,x<y&&x<=z?Math.PI/2:0,'YXZ'));
        }
      }
      if(obj.position.y<=ground&&v.y<0){
        if(p.floor<.4&&splash?.(obj.position,v,p.kind,obj.material.color.getHex(),Math.max(...obj.scale))){
          free(chips,i);continue;
        }
        obj.position.y=ground;v.y*=-p.response.bounce;v.x*=p.response.slide;v.z*=p.response.slide;p.spin*=.56;
        if(v.y<.19&&ground-p.floor<.018){
          p.sleep=true;obj.position.y=p.floor;
          if(p.shard)obj.rotation.set(Math.PI/2,obj.rotation.y,0,'YXZ');
          else if(p.boards)obj.quaternion.copy(p.settle);
          else {obj.rotation.x=0;obj.rotation.z=p.flat?Math.PI/2:0;}}
      }
    }
  }
  function repair(model){
    poseHubs(model,null);
    for(const [mesh,{mat,geo}] of states.get(model)?.meshes??[]){
      mesh.geometry.dispose();mesh.geometry=geo;
      if(mesh.material!==mat){mesh.material.dispose();mesh.material=mat;}
    }
    states.delete(model);
  }
  // Detach only the visual debris. Damage, fractured panels and tyre wear
  // remain authoritative when a driver returns to the district.
  let priorX=Infinity,priorZ=Infinity;
  function trimEffects(position,far){
    if((priorX-position.x)**2+(priorZ-position.z)**2<32**2)return;
    priorX=position.x;priorZ=position.z;
    const limit=(far+48)**2;
    for(const pool of [puffs,chips,marks]){
      for(let i=pool.length-1;i>=0;i--){
        const obj=pool[i].obj;
        const p=obj.parent===effects?obj.position:obj.getWorldPosition(pt);
        if((p.x-priorX)**2+(p.z-priorZ)**2>limit)free(pool,i);
      }
    }
  }
  return {contactEffect,exhaust,trimEffects,poseHubs,trails,propContact:props.contact,refine,react,damage,update,repair,state:model=>states.get(model),
    shake(camera,amount=1){
      if(kick<.0001)return;
      const pulse=amount*kick;
      camera.translateX(Math.sin(53*age)*pulse*.54);
      camera.translateY(Math.sin(36*age)*pulse*.7);
      camera.rotateZ(Math.sin(29*age)*pulse*.16);
    },
    reset(){
      for(const model of states.keys())repair(model);
      for(const pool of [puffs,chips,marks])while(pool.length)free(pool,pool.length-1);
      traces.count=head=mask=0;previous=null;smokeDelay=dustDelay=sideIndex=0;
      kick=0;
    }};
}
