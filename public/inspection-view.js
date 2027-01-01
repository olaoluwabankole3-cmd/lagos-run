import {holdProp} from '/hands.js';
import * as T from '/three.module.js';
import {reachFor} from '/lead-character.js';
import {inspection} from '/inspection.mjs';
import {exchange} from '/face.mjs';

export function roadside(scene,point,yaw,title){
  const root=new T.Group();scene.add(root);root.position.copy(point);root.rotation.y=yaw;
  const cube=new T.BoxGeometry(),paint=new Map();
  function part(x,y,z,w,h,d,color){
    if(!paint.has(color))paint.set(color,new T.MeshStandardMaterial({color}));
    const m=new T.Mesh(cube,paint.get(color));m.scale.set(w,h,d);m.position.set(x,y,z);root.add(m);
  }
  part(0,1.85,0,.085,3.7,.085,0x414846);
  part(0,.22,0,.44,.44,.44,0x313539);
  part(0,3.52,0,.23,.22,.56,0xe1ded3);
  for(const s of [-1,1])part(0,3.51,s*.28,.17,.14,.04,0x171c1f);
  const c=document.createElement('canvas');c.width=512;c.height=256;
  const g=c.getContext('2d');g.fillStyle='#103836';g.fillRect(0,0,512,256);
  g.strokeStyle='#ffe2a0';g.lineWidth=9;g.strokeRect(7,7,498,242);
  g.textAlign='center';g.fillStyle='#fff7df';g.font='bold 52px Arial';g.fillText(title.toUpperCase(),256,67,465);
  g.fillStyle='#ffd67c';g.font='bold 62px Arial';g.fillText('POLICE CHECK',256,144,465);
  g.font='bold 41px Arial';g.fillText('SLOW   •   60 km/h',256,215);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const face=new T.MeshBasicMaterial({map});
  for(const s of [-1,1]){
    const board=new T.Mesh(new T.PlaneGeometry(1.81,.91),face);
    board.position.set(0,2.27,s*.052);board.rotation.y=s<0?Math.PI:0;root.add(board);
  }
  const light=new T.Mesh(new T.SphereGeometry(.061,8,6),new T.MeshBasicMaterial());
  light.position.set(0,3.23,.088);root.add(light);
  return {point,root,flash:active=>light.material.color.setHex(active?0x54ff98:0xff9a35)};
}

// Keep the live vehicle (damage, glass, finish, plate and occupants) for the whole stop.
export function inspectVehicle({compound,model,driver,officer,caseData,click}){
  const {room,lens}=compound;
  const check=inspection(caseData),s=check.s;
  const parent=model.parent;
  const origin=model.position.clone(),angle=model.rotation.clone(),wasVisible=model.visible;
  const savedDriver=driver.visible;
  const group=new T.Group();room.add(group);group.add(model);
  const rider=driver.parent===model;
  const wasParent=driver.parent;
  if(!rider&&wasParent){group.add(driver);driver.visible=true}
  const z=10.8;group.position.z=z;
  model.visible=true;model.position.set(0,.029,0);model.rotation.set(0,0,0);
  model.userData.driveArt?.(0,0,0,1);
  const a=officer;room.add(a);a.visible=true;
  a.position.set(-2.1,0,7.18);a.rotation.y=Math.PI;
  const lamp=new T.SpotLight(0xfff3cf,0,4,.49,.47);
  room.add(lamp,lamp.target);
  const hand=a.getObjectByName('wristR'),point=new T.Vector3();
  const torch=new T.Mesh(new T.CylinderGeometry(.032,.024,.18,10),new T.MeshStandardMaterial({color:0x222b30}));
  const form=new T.Mesh(new T.BoxGeometry(.195,.013,.26),new T.MeshStandardMaterial({color:0xeae4c9}));
  room.add(torch,form);
  const seat=model.userData.seat?.z??(caseData.bus?-1.55:.16);
  const stop=[-1.56,z+seat],rear=z+(caseData.bus?3.32:3.02);
  const path={
    approach:[stop],
    rear:[[-1.72,rear],[0,rear]],
    cabin:[[2.19,rear],[2.19,z+seat+.41]],
    return:[[2.19,rear],[-1.74,rear],stop]
  };
  const lines={
    approach:'Please stay in your vehicle.',
    papers:'Good day. May I see your licence and vehicle papers?',
    verify:'Checking the registration with dispatch…',
    consent:caseData.reason==='Visible damage'?'I need to check the damage and the passenger compartment.':'Please unlock the passenger door for a vehicle search.',
    rear:'Checking the rear plate and bodywork.',
    cabin:'Inspecting the passenger compartment.',
    return:'Please wait while I finish the report.',
    detained:caseData.reason==='Reported stolen'?'The vehicle was reported taken. Switch off the engine and step out.':'These papers do not match the driver. Switch off the engine and step out.',
    cleared:caseData.damage>.38?'Papers cleared. Have that damage repaired before your next trip.':
      caseData.reason==='Speed check'?'Your papers are in order. Keep to 60 km/h here, please.':'Everything checks out. Safe journey.'
  };
  const labels={papers:'Show papers',consent:'Unlock door',cleared:'Continue',detained:'Surrender'};
  const camera=new T.Vector3(-5,2.6,z+5),target=new T.Vector3();
  let phase='',index=0,time=0,speech=null,door=0;
  function frame(dt){
    time+=dt;
    if(s.phase!==phase){
      phase=s.phase;index=0;speech?.stop();speech=null;
      if(labels[phase])speech=exchange(a,driver,lines[phase]);
      if(phase==='verify'||phase==='return')click(860,.1,.09);
    }
    const route=path[phase],waypoint=route?.[index],p=a.position;
    let speed=0,heading=Math.atan2(p.x,p.z-z-seat);
    if(waypoint){
      const dx=waypoint[0]-p.x,dz=waypoint[1]-p.z,d=Math.hypot(dx,dz);
      if(d<.052)index++;
      else{
        heading=Math.atan2(-dx,-dz);
        speed=Math.min(1.55,d*5)*Math.max(0,Math.cos(heading-a.rotation.y));
        p.x+=dx/d*speed*dt;p.z+=dz/d*speed*dt;
      }
    }
    const turn=heading-a.rotation.y;
    a.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-9*dt));
    const searching=!waypoint&&phase==='cabin';
    const swing=searching&&s.elapsed<2.32?1:0;
    if(swing&&door===0)click(225,.09,.22);
    door=T.MathUtils.damp(door,swing,6,dt);if(door<.009)door=0;
    model.userData.door?.(1,door*.84);
    a.userData.animate(time,speed,dt,speed>.12?'Walk':'Idle');
    const rearCheck=phase==='rear'&&!waypoint;
    const examining=searching||rearCheck;
    const paperwork=phase==='verify';
    const blend=examining||paperwork?T.MathUtils.smoothstep(s.elapsed,0,.38):0;
    a.rotation.x=-blend*(paperwork?.075:.16);
    torch.visible=examining;form.visible=paperwork;
    if(hand&&blend){
      point.set(.2,paperwork?1.19:1.06,-.45);
      a.localToWorld(point);
      const mode=paperwork?'pinch':'torch';
      reachFor(a,1,point,blend,mode);
      form.rotation.set(.28,a.rotation.y,.02,'YXZ');
      torch.position.copy(point);
    }else point.set(p.x,1.25,p.z);

    lamp.intensity=searching?9*door:phase==='rear'&&!waypoint?5:0;
    lamp.target.position.set(0,searching?.73:.56,searching?z+seat+.23*Math.sin(3*time):z+2.18);
    torch.lookAt(lamp.target.position);torch.rotateX(Math.PI/2);
    if(hand&&blend){
      if(paperwork){
        // Present the sheet by its near edge, with the finger pads on
        // opposite faces. The local X axis of the pinch is the normal.
        form.rotateZ(Math.PI/2);
        holdProp(a,form,'pinch',blend);
        form.rotateZ(-Math.PI/2);
        form.translateZ(-.105);
      }else{
        holdProp(a,torch,'torch',blend);
        point.copy(torch.position);
      }
    }
    lamp.position.copy(point).lerp(lamp.target.position,.19);
    speech?.tick(dt);
    if(!waypoint)check.advance(dt,true);
    // Orbit behind the boot, never through the cabin.
    const theta=T.MathUtils.clamp(p.x*.72,-1.27,1.27);
    target.set(Math.sin(theta)*5.1,2.21,z+1.4+Math.cos(theta)*5.05);
    camera.lerp(target,1-Math.exp(-3.4*dt));lens.position.copy(camera);
    lens.aspect=innerWidth/innerHeight;lens.updateProjectionMatrix();
    lens.lookAt(p.x*.43,1.05,z+.44*(p.z-z));
    return {line:lines[phase],action:labels[phase]||''};
  }
  function quiet(){
    speech?.stop();model.userData.door?.(1,0);a.rotation.x=0;
    room.remove(group,lamp,lamp.target,torch,form);
    for(const item of [form,torch]){item.geometry.dispose();item.material.dispose()}
    lamp.dispose();
    parent.add(model);model.position.copy(origin);model.rotation.copy(angle);model.visible=wasVisible;
    if(!rider&&wasParent)wasParent.add(driver);
    driver.visible=savedDriver;
  }
  return {room,lens,frame,quiet,zone:()=>s.phase,abandon:check.abandon,
    interact(){check.action();return {leave:['leave','surrender'].includes(s.phase),surrender:s.phase==='surrender'}}};
}
