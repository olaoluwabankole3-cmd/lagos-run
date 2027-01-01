import * as T from '/three.module.js';
import {grip,fingerPose} from '/hands.js';
import {setTask} from '/daily.js';
import {reachFor} from '/lead-character.js';

// Drive the same daily activities and skinned joints used on the street.
// The controls change real joint inputs, even while the clock is paused.
export function handStudio(){
  const $=id=>document.getElementById(id);
  const target=new T.Vector3(),center=new T.Vector3();
  const curls=[.24,.12,.23,.32,.41],inputs=[];
  let actor,elapsed=0,action='Bottle',side=1,cut=true;
  const buttons=['Thumb','Index','Middle','Ring','Little'];
  for(const [i,name] of buttons.entries()){
    const label=document.createElement('label'),range=document.createElement('input');
    label.textContent=name;range.type='range';range.min=0;range.max=100;
    range.value=Math.round(curls[i]*100);
    range.oninput=()=>{curls[i]=Number(range.value)/100};
    label.append(range);$('joints').append(label);inputs.push(range);
  }
  $('relax').onclick=()=>inputs.forEach((input,i)=>{curls[i]=0;input.value=0});
  $('curl').onclick=()=>inputs.forEach((input,i)=>{curls[i]=.94;input.value=94});
  $('switch').onclick=()=>{side*=-1;cut=true;$('switch').textContent=side===1?'Left hand':'Right hand'};
  function select(value){
    action=value;elapsed=.02;side=1;cut=true;
    $('switch').textContent='Left hand';
    const manual=value==='Pose';
    $('fingers').hidden=!actor||!manual;
    $('note').hidden=!!actor&&manual;
    $('playback').hidden=!!actor&&manual;
    if(actor){
      setTask(actor,null,0);
      actor.userData.animate(0,0,0,'Idle',0,true);
    }
  }
  return {
    get action(){return action},
    select,
    set(next){
      if(actor)setTask(actor,null,0);
      actor=next;
      if(actor)select(action);
      else{$('fingers').hidden=true;$('note').hidden=false}
    },
    tick(camera,time,dt,yaw){
      const manual=action==='Pose';
      const kind={Bottle:'drink',Phone:'phone',Umbrella:'umbrella'}[action];
      const animate=step=>{
        elapsed+=step;
        if(kind){
          const t=kind==='drink'?1.77-1.34*Math.cos(elapsed*1.15):elapsed;
          setTask(actor,{kind,index:0,open:1,start:0,end:kind==='drink'?5.9:t+8},t);
        }
        actor.userData.animate(time,0,step,'Idle');
        if(!kind){
          const goal=target.set(.245*side,1.31,-.48);
          reachFor(actor,side,goal,1,'support');
          const wrist=actor.getObjectByName(side===1?'wristR':'wristL');
          wrist.rotateX(.36);wrist.rotateY(side*-.16);
          if(manual)fingerPose(actor,side,curls);
          else{
            const t=(elapsed+.7)%3.2;
            const close=T.MathUtils.smoothstep(t,.28,.92)*(1-T.MathUtils.smoothstep(t,1.96,2.61));
            grip(actor,side,action==='Point'?'point':'fist',close);
          }
        }
      };
      if(cut){
        // Settle the approach before the first frame is displayed.
        for(let i=0;i<13;i++)animate(1/30);
      }else if(dt)animate(dt);
      const wrist=actor.getObjectByName(side===1?'wristR':'wristL');
      wrist.localToWorld(target.set(-side*.022,.093,0));
      if(kind==='phone')target.y+=.041;
      if(cut)center.copy(target);
      else center.lerp(target,1-Math.exp(-16*dt));
      cut=false;
      const d=(kind==='phone'?1.18:kind?.98:.81)*Math.max(1,.86/camera.aspect);
      const a=yaw*side;
      camera.position.set(Math.sin(a)*d,kind?.072:.109,-Math.cos(a)*d).add(center);
      camera.lookAt(center);
    }
  };
}
