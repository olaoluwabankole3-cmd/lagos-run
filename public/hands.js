import {MathUtils,Quaternion,Vector3} from '/three.module.js';
import {digits,dimensions} from './hand-mesh.js';

const {clamp,lerp,smoothstep}=MathUtils;
const rigs=new WeakMap();
const X=new Vector3(1,0,0),Y=new Vector3(0,1,0),Z=new Vector3(0,0,1);
const qa=new Quaternion(),qb=new Quaternion(),qc=new Quaternion();
const spread=[0,.094,.016,-.047,-.135];
const follow=[18,25,23,21,19];
const starts=[.22,.07,.1,.16,.22];
const sizes={drink:.035,carry:.035,receive:.035,offer:.035,eat:.045,umbrella:.021,
  torch:.027,handle:.017,baton:.023,tool:.019,steer:.019,shake:.027,pistol:.024};
const phoneAxis=new Quaternion().setFromAxisAngle(X,.22);
const gripAxis=new Quaternion().setFromAxisAngle(X,-Math.PI/2);
const free={mode:'rest',amount:0,radius:0};
function chain(actor,sign,profile){
  const [scale,width,thick]=dimensions(profile);
  const side=sign>0?'R':'L';
  const wrist=actor.getObjectByName('wrist'+side);
  const fingers=digits.map(([name,x,y,z,a,b,c,r])=>({
    joints:[1,2,3].map(i=>actor.getObjectByName(name+i+side)),
    x:x*thick*.001,y:y*scale*.001,z:z*width*.001,
    lengths:[a,b,c].map(d=>d*scale*.001),radius:r*width*.001,
    bend:new Float32Array(3),fan:new Float32Array(3),last:new Quaternion()
  }));
  return {sign,scale,width,thick,wrist,fingers,request:{...free},mode:'rest',amount:0};
}

// Angles are solved in the hand's transverse plane. Find the tangent from
// each successive joint to the handle enlarged by the local fleshy pad.
// The thumb approaches the same surface from the opposite direction.
function wrap(finger,thumb,h,radius,fire){
  let x=finger.x,y=finger.y,prev=0;
  const {bend,fan,lengths}=finger;
  const cx=.016*h.thick+radius,cy=.088*h.scale;
  for(let j=0;j<3;j++){
    const dx=cx-x,dy=cy-y;
    const clearance=radius+finger.radius*(j===0?.95:j===1?.87:.8);
    const distance=Math.max(.001,Math.hypot(dx,dy));
    const tangent=Math.asin(Math.min(1,clearance/distance));
    const segment=lengths[j];
    // When the previous joint is already touching, let the next pad
    // settle onto the far side of the arc instead of projecting straight.
    const edge=Math.acos(clamp((distance**2+segment**2-clearance**2)/(2*distance*segment),-1,1));
    const contact=Math.sqrt(Math.max(0,distance**2-clearance**2));
    const angleToSurface=lerp(edge,tangent,smoothstep(contact,0,segment*.57));
    let angle=Math.atan2(dx,dy)+(thumb?1:-1)*angleToSurface;
    if(thumb)angle=clamp(angle,j?prev-1.24:.45,j?prev:1.81);
    else angle=clamp(angle,prev,prev+[1.42,1.82,1.31][j]);
    if(fire!=null)angle=(.04+.42*fire)*(j+1);
    bend[j]=angle;
    fan[j]=thumb?[.25,-.17,-.28][j]:0;
    const reach=lengths[j]*Math.cos(fan[j]);
    x+=reach*Math.sin(angle);y+=reach*Math.cos(angle);
    prev=angle;
  }
}

function pose(h,request,palms,clock,dt,snap,phase){
  const {sign,fingers}=h,{mode,radius,amount}=request;
  h.mode=mode;h.amount=amount;
  const offset=sign>0?2:0;
  for(let i=0;i<5;i++){
    const f=fingers[i],{bend,fan,joints}=f;
    const thumb=i===0;
    const intent=palms[offset+(i===1?1:0)];
    const breathe=.018*Math.sin(2.55*clock+.71*i+sign)+.027*Math.sin(phase+.34*i);
    let curl=clamp(intent+breathe,0,1);
    if(mode==='manual')curl=request.curls[i];
    if(mode==='open')curl=lerp(curl,.018,amount);
    if(mode==='fist')curl=lerp(curl,.985,amount);
    if(mode==='point')curl=lerp(curl,i===1?.012:i===0?.42:.85,amount);
    if(mode==='pistol'&&i===1)curl=.12;
    const fold=starts[i]+curl*(1.47-starts[i]);
    // Absolute phalanx angles. The DIP follows the middle joint, with
    // less excursion. Ring and little finger close early during a grasp.
    bend[0]=thumb?.46+curl*1.04:fold;
    bend[1]=thumb?.34+curl*.68:fold+.07+curl*1.58;
    bend[2]=thumb?.28+curl*.34:bend[1]+.044+curl*1.07;
    fan[0]=fan[1]=fan[2]=spread[i]*(1-curl)*(mode==='open'?1.7:1);
    if(thumb){
      const oppose=smoothstep(curl,.38,.975);
      bend[0]=lerp(bend[0],1.13,oppose);
      bend[1]=lerp(bend[1],.93,oppose);
      bend[2]=lerp(bend[2],.23,oppose);
      fan[0]=.75-.36*curl;fan[1]=.36-.69*curl;fan[2]=.21-1.19*curl;
    }
    const a=bend[0],b=bend[1],c=bend[2],s=fan[0],t=fan[1],u=fan[2];
    if(radius>0){
      wrap(f,thumb,h,radius,mode==='pistol'&&i===1?request.pull??0:null);
    }else if(mode==='phone'){
      if(thumb){bend.set([.73,.18,-.17]);fan.set([.94,-.15,-.58])}
      else{
        bend[0]=.048;
        bend[1]=.077;
        bend[2]=i===4?.45:.164;
        fan[0]=fan[1]=fan[2]=spread[i]*.67;
      }
    }else if(mode==='pinch'){
      if(thumb){bend.set([.96,.42,-.1]);fan.set([.29,.06,.025])}
      else if(i===1){bend.set([-.055,1.89,3.26]);fan.fill(0)}
    }else if(mode==='sleeve'){
      if(thumb){bend.set([1.24,.75,.015]);fan.set([.27,.23,.34])}
      else{bend.set([.038,.12,.19]);fan.fill(0)}
    }else if(mode==='support'){
      bend.set(thumb?[.32,.28,.22]:[.061,.13,.29]);
    }
    const rate=snap?1:1-Math.exp(-follow[i]*dt);
    const w=amount??1;
    for(let j=0;j<3;j++){
      const angle=lerp(j===0?a:j===1?b:c,bend[j],w);
      const fanAngle=lerp(j===0?s:j===1?t:u,fan[j],w);
      qa.setFromAxisAngle(Z,sign*angle).multiply(qb.setFromAxisAngle(X,fanAngle));
      if(thumb)qa.multiply(qb.setFromAxisAngle(Y,-sign*(1.14+.31*curl)));
      // Convert the desired wrist-space rotation to the parent's local frame.
      if(j)qc.copy(f.last).invert().multiply(qa);else qc.copy(qa);
      f.last.copy(qa);
      joints[j].quaternion.slerp(qc,rate);
    }
  }
}

export function articulate(actor,profile,rig){
  const hands=[chain(actor,-1,profile),chain(actor,1,profile)];
  rigs.set(actor,hands);
  return (time,dt,stride,task,cue,fight,snap)=>{
    if(!snap&&!task&&!cue&&!fight&&(actor.userData.outOfView||actor.userData.distantPose))return;
    for(let i=0;i<2;i++){
      const h=hands[i],r=h.request;
      let mode='rest',amount=1;
      if(fight){
        mode=fight.armed>.3&&i?'pistol':fight.grip>.2?'handle':'rest';
        r.pull=fight.kick;
      }else if(task?.kind==='shop'){
        if(i&&task.carry){mode=task.stock==='vinyl'?'sleeve':'support';amount=task.carry}
        else if(!i&&(task.pay||task.receive)){mode='pinch';amount=task.pay||task.receive}
        else if(task.raised||task.flinch)mode='open';
      }else if(i&&task?.kind){
        const {kind,elapsed=0}=task;
        if(sizes[kind]||kind==='phone')mode=kind;
        if(kind==='offer')amount=1-smoothstep(elapsed,.68,.96);
        if(kind==='receive')amount=smoothstep(elapsed,.4,.82);
        if(kind==='umbrella')amount=smoothstep(task.open,0,.45);
        if(['drink','phone','eat'].includes(kind))amount=(task.handoff?1:smoothstep(elapsed,.03,.34))*(1-smoothstep(elapsed,task.end-task.start-.42,task.end-task.start));
        if(kind==='shield'||kind==='brace')mode='open';
      }else if(cue&&i&&cue.track.greeting){
        const t=cue.track.time;
        mode=cue.track.contact?'shake':'open';
        amount=smoothstep(t,.42,.98)*(1-smoothstep(t,1.32,1.78));
      }else if(cue?.speaking&&cue.track.direction&&h.sign===cue.track.side){
        mode='point';const t=cue.track.time;amount=smoothstep(t,.19,.6)*(1-smoothstep(t,1.08,1.65));
      }
      r.mode=mode;r.amount=amount;r.radius=sizes[mode]||0;
      pose(h,r,rig.palms.value,time,dt,snap,(stride??0)*Math.PI*2+i*Math.PI);
    }
  };
}

// Tasks which solve an arm after the mixer (riding, tools and handovers)
// submit the final contact in the same frame as the object.
export function grip(actor,side,mode,amount=1,radius=sizes[mode]||0){
  const h=rigs.get(actor)?.[+(side>0)];
  if(!h)return;
  const request=h.request;
  request.mode=mode;request.amount=amount;request.radius=radius;
  pose(h,request,actor.userData.muscles.palms.value,0,0,true,0);
}
export function fingerPose(actor,side,curls){
  const h=rigs.get(actor)[+(side>0)];
  pose(h,{mode:'manual',amount:1,curls},actor.userData.muscles.palms.value,0,0,true,0);
}
export function handCenter(actor,side,mode,out,r=sizes[mode]||0){
  const h=rigs.get(actor)[+(side>0)];
  if(mode==='pinch')return out.set(-side*.034*h.scale,.103*h.scale,.032*h.width);
  if(mode==='sleeve')return out.set(-side*.032,.081*h.scale,.026*h.width);
  if(mode==='support')return out.set(-side*.016*h.thick,.083*h.scale,0);
  if(mode==='phone')return out.set(-side*.023,.111*h.scale,.003);
  return out.set(-side*(.016*h.thick+r),.088*h.scale,0);
}
export function turnWrist(wrist,rotation,weight=1){
  const local=wrist.parent.getWorldQuaternion(qc).invert().multiply(rotation);
  wrist.quaternion.slerp(local,weight);
}
export function holdProp(actor,object,mode,weight=1,side=1){
  const h=rigs.get(actor)?.[+(side>0)];
  if(!h)return;
  const rotation=object.parent.getWorldQuaternion(qa).multiply(object.quaternion).multiply(mode==='phone'?phoneAxis:gripAxis);
  turnWrist(h.wrist,rotation,weight);
  handCenter(actor,side,mode,object.position);
  object.parent.worldToLocal(h.wrist.localToWorld(object.position));
}
export function palmPosition(actor,side,mode,target,radius){
  const h=rigs.get(actor)?.[+(side>0)];
  if(!h)return false;
  h.wrist.localToWorld(handCenter(actor,side,mode,target,radius));
  return true;
}
