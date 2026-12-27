import * as T from '/three.module.js';
import {wind,gust} from './breeze.mjs';

// Locally recycle fallen leaves, wood and loose bottles. Never move a piece
// through a bank, dock or deck, even during a fast wake.
export function lagoonDrift(scene,openWater){
  const material=new T.MeshStandardMaterial({roughness:.71,side:T.DoubleSide});
  const leaf=new T.BufferGeometry();
  leaf.setAttribute('position',new T.Float32BufferAttribute([0,0,-.5,-.5,.09,0,0,-.03,0,.5,.08,0,0,.1,.5],3));
  leaf.setIndex([0,1,2,2,3,0,1,4,2,2,4,3]);leaf.computeVertexNormals();
  const bottle=new T.LatheGeometry([[0,-.5],[.42,-.48],[.5,-.4],[.5,.2],[.18,.34],[.18,.5],[0,.5]].map(p=>new T.Vector2(...p)),8);
  bottle.rotateX(Math.PI/2);
  const groups=[leaf,new T.BoxGeometry(),bottle].map((geo,i)=>{
    const mesh=new T.InstancedMesh(geo,material,54);
    mesh.name=['Lagoon leaves','Driftwood','Floating bottles'][i];
    mesh.count=0;mesh.frustumCulled=false;scene.add(mesh);return mesh;
  });
  const pieces=[],dummy=new T.Object3D(),tint=new T.Color();
  let seed=99,next=0,last=-1;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function reset(){
    pieces.length=0;next=0;last=-1;
    for(const mesh of groups)mesh.count=0;
  }
  // Transfer broken wood and fallen leaves to the same bounded pool.
  function splash(q,v,kind,color,length){
    if(!openWater(q.x,q.z))return false;
    if(kind==='wood'||kind==='tree'||kind==='leaf'){
      if(pieces.length>=54)pieces.pop();
      pieces.unshift({type:kind==='leaf'?0:1,x:q.x,z:q.z,vx:v.x*.32,vz:v.z*.32,
        spin:rand()*6,a:Math.atan2(v.x,v.z),length:Math.min(1.4,Math.max(.16,length)),color});
    }
    return true;
  }
  function update(time,p,velocity,afloat,compact,nearWater){
    if(time<last)reset();
    if(time<next)return;
    const dt=last<0?0:Math.min(.16,time-last);
    next=time+(compact?.048:.025);last=time;
    for(const mesh of groups)mesh.count=0;
    if(!nearWater)return;
    const limit=compact?27:54;
    for(let i=pieces.length-1;i>=0;i--){
      const o=pieces[i];
      if(i>=limit||(o.x-p.x)**2+(o.z-p.z)**2>44**2)pieces.splice(i,1);
    }
    for(let tries=0;pieces.length<limit&&tries<8;tries++){
      const angle=rand()*Math.PI*2,r=7+rand()*34;
      const x=p.x+Math.sin(angle)*r,z=p.z+Math.cos(angle)*r;
      if(!openWater(x,z))continue;
      const type=rand()<.73?0:rand()<.78?1:2;
      pieces.push({type,x,z,vx:0,vz:0,spin:rand()*6,a:rand()*6,length:type===1?.34+rand()*.48:type===2?.27:.15+rand()*.17,
        color:type===1?0x865330:type===2?0x628e89:rand()<.5?0xb3963a:0x788238});
    }
    const [wx,wz]=wind.flow.value;
    for(const o of pieces){
      const dx=o.x-p.x,dz=o.z-p.z,r=Math.hypot(dx,dz);
      const push=afloat&&r<5?(1-r/5)*Math.min(7,velocity.length()*.58+1.4):0;
      const drag=1-Math.exp(-dt*3.1),sail=gust(o.x,o.z,time)*(o.type===0?.14:.067);
      o.vx+=drag*(wx*sail+.08+push*dx/Math.max(.2,r)-o.vx);
      o.vz+=drag*(wz*sail+.11*Math.sin(.14*o.x+time*.33)+push*dz/Math.max(.2,r)-o.vz);
      const x=o.x+o.vx*dt,z=o.z+o.vz*dt;
      if(openWater(x,z)){o.x=x;o.z=z}else{o.vx*=-.6;o.vz*=-.6}
      const wave=2.4*time+.33*o.x+.27*o.z;
      o.a+=dt*(.14*Math.sin(o.spin+time*.36)+push*.46);
      dummy.position.set(o.x,.045+.013*Math.sin(wave)+push*.012,o.z);
      dummy.rotation.set(.08*Math.cos(wave),o.a,.085*Math.sin(wave+o.spin)+push*.052,'YXZ');
      dummy.scale.set(o.type===0?o.length*.45:.088,o.type===0?.052:.078,o.length);
      dummy.updateMatrix();
      const mesh=groups[o.type],i=mesh.count++;
      mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,tint.setHex(o.color));
    }
    for(const mesh of groups)if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
  }
  return {reset,update,groups,splash};
}
