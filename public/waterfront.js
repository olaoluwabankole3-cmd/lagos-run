import {clipInstances} from './render-budget.js';
import * as T from '/three.module.js';
import {sway} from './breeze.mjs';

// One shared mesh for a complete coconut palm and its underplanting.
export function palmGeometry(simple=false) {
  const sides=simple?7:14,steps=simple?14:36;
  const positions=[],colors=[],indices=[];
  let seed=8977;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const vertex=(point,tint,light=1)=>{
    colors.push(tint.r*light,tint.g*light,tint.b*light);
    return positions.push(...point)/3-1;
  };
  const tau=Math.PI*2;
  const center=u=>new T.Vector3(.56*u*u,5.85*u,.19*Math.sin(u*4));
  const ring=(p,r,color,previous)=>{
    const first=positions.length/3;
    for(let j=0;j<sides;j++) {
      const angle=j*tau/sides;
      const a=vertex([p.x+Math.cos(angle)*r,p.y,p.z+Math.sin(angle)*r],color,.78+random()*.32);
      const b=first+(j+1)%sides;
      if(previous!=null) {
        const c=previous+j,d=previous+(j+1)%sides;
        indices.push(c,a,b,b,d,c);
      }
    }
    return first;
  };
  let last;
  const stone=new T.Color(0x99897a),soil=new T.Color(0x382f23);
  for(const [y,r,tone] of [[0,.43,soil],[.07,.45,stone],[.61,.53,stone],[.63,.55,soil],[.70,.55,stone],[.70,.46,stone],[.63,.45,soil],[.63,.001,soil]])
    last=ring(new T.Vector3(0,y,0),r,tone,last);
  const trunkIndex=indices.length;
  const bark=new T.Color(0x715343),lightBark=new T.Color(0xb39b7b);
  last=null;
  for(let j=6;j<=51;j+=simple?5:1){
    const u=j/51,r=.137+.195*Math.exp(-10*u)+Math.pow(u,13)*.076;
    last=ring(center(u),r,lightBark.clone().lerp(bark,random()*.57),last);
    if(!simple)last=ring(center(u+.002),r+.012,bark,last);
  }
  const stem=center(1);
  for(let k=0;k<23;k++){
    const a=k*2.39996;
    const tilt=k/22;
    const length=1.95+Math.sin(tilt*2.77)*1.35+.45*random();
    const dir=new T.Vector3(Math.cos(a),0,Math.sin(a));
    const side=new T.Vector3(-dir.z,0,dir.x);
    const green=new T.Color(0x99ad4e).lerp(new T.Color(0x375122),Math.min(1,tilt*1.3));
    if(k>=21) green.setHex(0x927142);
    const point=t=>stem.clone().addScaledVector(dir,length*t*(.61+.44*tilt))
      .add(new T.Vector3(0,t*(2.7-tilt*3.66)-t*t*(.58+1.12*tilt),0));
    let prev;
    for(let j=0;j<=steps;j++){
      const t=j/steps,base=point(t);
      const r=.048*(1-t)+.005;
      const v=vertex(base.clone().addScaledVector(side,-r),green,1.34);
      vertex(base.clone().addScaledVector(side,r),green,1.34);
      if(j) indices.push(prev,prev+1,v,v,v+1,prev+1);
      prev=v;
      if(j<(simple?1:3)) continue;
      for(const sign of [-1,1]){
        if(random()<.043) continue;
        const size=(.45+.24*random())*Math.sin(.28+t*2.74)**.72;
        const leaf=point(t+.068).addScaledVector(side,size*sign*.77);
        leaf.y-=size*(.42+.69*random());
        const mid=base.clone().lerp(leaf,.54);
        mid.y+=.115;
        const strength=.48+.76*random();
        const c=vertex(base,green,.7*strength);
        if(simple){
          vertex(point(t+.105),green,1.1*strength);
          vertex(leaf,green,.82*strength);
          indices.push(c,c+1,c+2);
          continue;
        }
        vertex(point(t+.033),green,strength);
        vertex(mid,green,1.16*strength);
        vertex(mid.clone().addScaledVector(dir,.076),green,strength);
        vertex(leaf,green,.79*strength);
        indices.push(c,c+1,c+2,c+1,c+3,c+2,c+2,c+3,c+4);
      }
    }
  }
  const crownEnd=indices.length;
  const undergrowth=positions.length/3;
  for(let i=0;i<(simple?26:116);i++){
    const a=i*2.4,size=.35+random()*.61;
    const dir=new T.Vector3(Math.cos(a),0,Math.sin(a)),side=new T.Vector3(-dir.z,0,dir.x);
    const base=dir.clone().multiplyScalar(.12+.28*random());
    base.y=.61;
    const tint=new T.Color(i%8===0?0xaf4427:0x718d36).multiplyScalar(.54+random()*.75);
    const mid=base.clone().addScaledVector(dir,size*.28);
    mid.y+=size*.56;
    const tip=mid.clone().addScaledVector(dir,size*.36);
    tip.y+=size*(random()-.55);
    const c=vertex(base,tint,.32);
    vertex(mid.clone().addScaledVector(side,.063),tint,1.06);
    vertex(mid.clone().addScaledVector(side,-.063),tint,.81);
    vertex(tip,tint,1.3);
    indices.push(c,c+1,c+2,c+2,c+1,c+3);
  }
  // Tapered blades share the palm batch, with an extra joint on high detail.
  for(let i=0;i<(simple?54:184);i++){
    const a=i*2.39996,r=.23+.21*random(),h=.21+.39*random(),w=.009+.014*random();
    const x=Math.cos(a),z=Math.sin(a),lean=.08+.19*random();
    const tint=new T.Color(i%9?0x86a548:0xc5af66).multiplyScalar(.54+.58*random());
    const pair=(y,d,width,k)=>{
      for(const sign of [-1,1])vertex([x*d-sign*z*width,y,z*d+sign*x*width],tint,k);
    };
    const j=positions.length/3;
    pair(.65,r,w,.31);
    pair(.65+.63*h,r+.26*lean,w*.68,.78);
    vertex([x*(r+lean),.65+h,z*(r+lean)],tint,1.29);
    indices.push(j,j+1,j+2,j+2,j+1,j+3,j+2,j+3,j+4);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const grassWeight=new Float32Array(positions.length/3);
  grassWeight.fill(1,undergrowth);
  geometry.setAttribute('grassWeight',new T.BufferAttribute(grassWeight,1));
  geometry.userData.trunk=[trunkIndex,crownEnd];
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function dressWaterfront(scene,office,spawn,clear,register) {
  const geo=palmGeometry(),light=palmGeometry(true),batches=[];
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  sway(mat);
  const depth=sway(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}));
  const placements=[];
  function plant(p,scale,deck=false) {
    if(!deck&&!clear(p.x,p.z,.77)) return;
    const r=.54*scale;
    if(!deck) register(Array.from({length:8},(_,i)=>[p.x+r*Math.cos(i*Math.PI/4),p.z+r*Math.sin(i*Math.PI/4)]));
    placements.push(new T.Matrix4().makeRotationY(placements.length*2.4+.74)
      .scale(new T.Vector3(scale,scale,scale)).setPosition(p.x,p.y,p.z));
  }
  if(office){
    plant(office.point(21.15,-5.84),.72,true);
    plant(office.point(29.1,-5.53),.87,true);
    for(let i=0;i<15;i++) {
      const p=office.point(12.2+Math.sin(i*3)*1.45,-10-9.7*i);
      p.y=0;
      plant(p,.73+.43*(i%3)/2);
    }
  }
  const c=Math.cos(spawn.yaw),s=Math.sin(spawn.yaw);
  for(const side of [-8.2,6.6]) for(let i=-1;i<12;i++){
    const d=3+i*12.8+(side<0?3:0);
    plant({x:spawn.x-s*d+c*side,y:.015,z:spawn.z-c*d-s*side},.85+.27*Math.cos(i*4+side));
  }
  // Batch in small groups so off-camera streets are culled.
  for(let i=0;i<placements.length;i+=5){
    const tiles=placements.slice(i,i+5);
    const palms=new T.InstancedMesh(geo,mat,tiles.length);
    palms.customDepthMaterial=depth;
    palms.name='Lagos Island · coconut palms';
    tiles.forEach((matrix,index)=>palms.setMatrixAt(index,matrix));
    palms.castShadow=palms.receiveShadow=true;
    scene.add(palms);batches.push(palms);
  }
  return (compact,view)=>{
    for(const mesh of batches){
      mesh.geometry=compact?light:geo;
      clipInstances(mesh,view);
    }
  };
}

// Lagoon terns circle over the tide, folding their outer wings on the
// upstroke. A passing hull disturbs nearby birds, including during a glide.
export function lagoonBirds(scene){
  const count=11,flock=new T.Group();
  flock.name='Marina • terns';scene.add(flock);
  const body=new T.SphereGeometry(1,9,7),bill=new T.ConeGeometry(.031,.145,6).rotateX(-Math.PI*.5);
  const chalk=new T.MeshStandardMaterial({color:0xede8dd,side:T.DoubleSide,roughness:.91});
  const slate=new T.MeshStandardMaterial({color:0x35404b,side:T.DoubleSide});
  const amber=new T.MeshStandardMaterial({color:0xe98626});
  function wing(points){
    const wing=new T.BufferGeometry();
    wing.setAttribute('position',new T.Float32BufferAttribute(points,3));
    wing.setIndex([0,1,2,0,2,3]);wing.computeVertexNormals();
    return wing;
  }
  const upper=wing([0,0,-.1,.29,.032,-.13,.32,0,.045,0,0,.125]);
  const tip=wing([0,.032,-.13,.37,0,.107,.25,0,.129,.01,0,.045]);
  const tail=wing([0,0,.1,.086,0,.36,0,.018,.265,-.086,0,.36]);
  function part(parent,geometry,mat,x,y,z,sx=1,sy=1,sz=1){
    const m=new T.Mesh(geometry,mat);parent.add(m);
    m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m;
  }
  const birds=Array.from({length:count},(_,i)=>{
    const bird=new T.Group();flock.add(bird);
    part(bird,body,chalk,0,0,0,.069,.072,.217);
    part(bird,body,slate,0,.065,-.172,.058,.056,.081);
    part(bird,bill,amber,0,.06,-.29);
    part(bird,tail,chalk,0,0,0);
    const wings=[-1,1].map(side=>{
      const arm=part(bird,upper,chalk,0,0,0,side);
      const hand=part(arm,tip,slate,.29,0,0);
      return {arm,hand,side};
    });
    return {bird,wings,lift:0,radius:11+i*1.68,phase:i*2.4};
  });
  return (time,dt,player,speed)=>{
    flock.visible=Math.hypot(player.x+452,player.z-232)<146;
    if(!flock.visible)return;
    birds.forEach(({bird,wings,radius:r,phase},i)=>{
      const theta=time*5.2/r+phase,x=-452+Math.cos(theta)*r,z=233+Math.sin(theta)*r;
      const near=Math.hypot(player.x-x,player.z-z)<10&&speed>3;
      const state=birds[i];
      state.lift=T.MathUtils.damp(state.lift,near?1:0,near?2.7:.48,dt);
      const wave=time*22+phase;
      const flap=Math.max(state.lift,T.MathUtils.smoothstep(Math.sin(.88*time+phase),-.1,.55));
      const y=2.7+(i%4)*1.13+1.66*Math.sin(theta*2)+state.lift*3.1;
      bird.position.set(x,y-.042*flap*Math.sin(wave),z);
      bird.rotation.set(.15*Math.cos(theta*2)+.18*state.lift,Math.PI-theta,-Math.atan(2.76/r),'YXZ');
      for(const {arm,hand,side} of wings){
        arm.rotation.z=side*(.13+Math.sin(wave)*flap*.61);
        hand.rotation.z=-.15-flap*Math.cos(wave)*.53;
      }
    });
  };
}
