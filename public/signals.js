import * as T from '/three.module.js';
import {lightAt} from '/traffic.mjs';
import {registerSignal} from '/streets.js';
export function buildLights(scene,junctions){
  const housing=[],poles=[],lines=[],lamps=[],dummy=new T.Object3D();
  function add(list,x,y,z,yaw,w,h,d){
    dummy.position.set(x,y,z);dummy.rotation.set(0,yaw,0);dummy.scale.set(w,h,d);dummy.updateMatrix();
    list.push(dummy.matrix.clone());
  }
  for(const j of junctions.values())for(const arm of j.arms){
    const {dx,dz,width,line}=arm,angle=Math.atan2(dx,dz),side=width*.5+.32;
    const x=j.x+dx*line+dz*side,z=j.z+dz*line-dx*side;
    registerSignal(x,z);
    add(poles,x,1.81,z,angle,.11,3.62,.11);
    add(housing,x,.31,z,angle,.23,.62,.23);
    add(housing,x,3.47,z,angle,.55,1.43,.32);
    add(lines,j.x+dx*line+dz*width*.25,.122,j.z+dz*line-dx*width*.25,angle,width*.48,.012,.21);
    for(let i=0;i<3;i++){
      add(lamps,x+dx*.176,3.9-i*.43,z+dz*.176,angle,.164,.164,.04);
      add(housing,x+dx*.25,4.09-i*.43,z+dz*.25,angle,.39,.038,.24);
    }
  }
  if(!lamps.length)return ()=>{};
  function batch(list,mat,geo=new T.BoxGeometry()){
    const group=new T.InstancedMesh(geo,mat,list.length);
    list.forEach((m,i)=>group.setMatrixAt(i,m));
    scene.add(group);return group;
  }
  batch(poles,new T.MeshStandardMaterial({color:0x585f59}));
  batch(housing,new T.MeshStandardMaterial({color:0x191e20}));
  batch(lines,new T.MeshStandardMaterial({color:0xeee6ca}));
  const lights=batch(lamps,new T.MeshBasicMaterial({toneMapped:false}),new T.SphereGeometry(1,12,7));
  const colors=['red','amber','green'],lit=[0xff2014,0xffaf00,0x00ff80].map(x=>new T.Color(x)),off=new T.Color(0x272c27);
  let last=-1;
  return time=>{
    if(Math.floor(time)===last)return;
    last=Math.floor(time);let i=0;
    for(const j of junctions.values())for(const arm of j.arms){
      const color=lightAt(time+j.phase,arm.axis);
      colors.forEach((key,k)=>lights.setColorAt(i++,key===color?lit[k]:off));
    }
    lights.instanceColor.needsUpdate=true;
  }
}

export function buildStop(scene,{x,z,yaw},name){
  const sign=new T.Group(),c=Math.cos(yaw),s=Math.sin(yaw);
  sign.position.set(x+c*2.26-s*3,0,z-s*2.26-c*3);
  sign.rotation.y=yaw;
  registerSignal(sign.position.x,sign.position.z);
  const post=new T.Mesh(new T.CylinderGeometry(.051,.061,2.7,10),new T.MeshStandardMaterial({color:0x41433e}));
  post.position.y=1.35;
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#142333';ctx.fillRect(0,0,512,256);
  ctx.fillStyle='#ffc531';ctx.fillRect(8,8,496,137);
  ctx.textAlign='center';ctx.font='900 102px sans-serif';ctx.fillStyle='#142333';ctx.fillText('DANFO',256,113);
  ctx.fillStyle='white';ctx.font='bold 64px sans-serif';ctx.fillText(name,256,225,470);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const board=new T.Mesh(new T.BoxGeometry(1.42,.71,.065),new T.MeshStandardMaterial({map}));
  board.position.y=2.64;sign.add(post,board);scene.add(sign);
}
