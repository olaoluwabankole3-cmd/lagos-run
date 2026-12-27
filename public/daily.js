import * as T from '/three.module.js';
import {exchange,socialCue,subtitleTrack} from '/face.mjs';

// Stitched gores share a single geometry across the pedestrian pool.
let canopy;
function umbrella(index){
  if(!canopy){
    const points=[],colors=[];
    const vertex=(panel,u,r)=>{
      const angle=(panel+u)*Math.PI/4;
      const scallop=4*u*(1-u);
      const radius=.648*r*(1-.05*scallop);
      points.push(Math.cos(angle)*radius,-.277*r*r+.017*scallop*r,Math.sin(angle)*radius);
      const shade=(u===0||u===1)?.42:panel%2?.84:1;
      colors.push(shade,shade,shade);
    };
    for(let i=0;i<8;i++)for(let j=0;j<6;j++)for(let k=0;k<5;k++){
      for(const [x,y] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])vertex(i,(j+x)/6,(k+y)/5);
    }
    canopy=new T.BufferGeometry();
    canopy.setAttribute('position',new T.Float32BufferAttribute(points,3));
    canopy.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    canopy.computeVertexNormals();
  }
  const frame=new T.Group();frame.name='daily-umbrella';
  const color=[0x176561,0x992d38,0x233452,0xc88b25,0x443159][index%5];
  const top=new T.Mesh(canopy,new T.MeshStandardMaterial({color,vertexColors:true,side:T.DoubleSide,roughness:.39}));
  top.position.y=1.10;top.castShadow=true;
  const shaft=new T.Mesh(new T.CylinderGeometry(.008,.009,1.28,7),new T.MeshStandardMaterial({color:0x717981,metalness:.65}));
  shaft.position.y=.51;
  const grip=new T.Mesh(new T.CylinderGeometry(.021,.021,.23,8),new T.MeshStandardMaterial({color:0x211e1a}));
  frame.add(top,shaft,grip);
  return frame;
}

const props=new Map(),heldProps=new WeakMap();
const phrase=subtitleTrack('Hello? Yes, I am on my way. See you soon.');
const emergency=subtitleTrack('Please send help! There was a crash.');
const smooth=T.MathUtils.smoothstep;
const v=(...args)=>new T.Vector3(...args);
function prop(kind){
  if(!props.has(kind)){
    const group=new T.Group();group.name="daily-"+kind;
    const part=(geo,color,x,y,z,roughness=.6)=>{
      const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness}));
      mesh.position.set(x,y,z);group.add(mesh);return mesh;
    };
    if(kind==='phone'){
      part(new T.BoxGeometry(.012,.154,.076),0x151b24,0,0,0,.26);
      part(new T.BoxGeometry(.003,.143,.068),0x255671,-.006,0,0,.18);
      const lens=part(new T.CylinderGeometry(.008,.008,.003,10),0x4c5560,.007,.058,.02);
      lens.rotation.z=Math.PI/2;
    }else if(kind==='drink'){
      part(new T.CylinderGeometry(.033,.034,.15,14),0x89b8c8,0,0,0,.19);
      part(new T.CylinderGeometry(.014,.033,.036,14),0xb5d9db,0,.093,0,.18);
      part(new T.CylinderGeometry(.014,.014,.022,12),0xc1e8e8,0,.122,0);
      part(new T.CylinderGeometry(.034,.035,.057,14),0x14749b,0,.006,0);
      part(new T.CylinderGeometry(.0345,.035,.011,14),0xf1f6e8,0,.018,0);
    }else{
      // A wrapped bread roll. The top shortens after each bite.
      const roll=part(new T.SphereGeometry(.046,12,9),0xd98834,0,.035,0);
      roll.scale.set(1,1.72,.9);
      part(new T.CylinderGeometry(.048,.034,.09,9),0xe2c598,0,-.012,0);
      part(new T.CylinderGeometry(.049,.047,.014,9),0x8c472b,0,.026,0);
    }
    props.set(kind,group);
  }
  return props.get(kind).clone();
}

// Activity time advances with simulation time, never with the render rate.
export function streetBreak(p,time,speed,interacting){
  const m=p.mind;
  if(!m||interacting||p.reacting||p.riding)return null;
  if(['dodge','flee','watch'].includes(m.activity)){
    const start=m.activity==='dodge'?m.startled:m.incident?.at;
    if(start!=null&&time-start<1.6)return {kind:'brace',start:start+p.phase% .23,watch:m.activity==='watch',side:p.phase%2<1?-1:1,guard:Math.floor(p.phase*11)%3};
    return null;
  }
  if(m.activity==='reporting')return {kind:'phone',urgent:true,start:time,end:m.reporting};
  if(m.offer)return {...m.offer,start:time-m.offer.elapsed};
  if(m.purchase?.end>time)return m.purchase;
  if(m.open>0)return {kind:'umbrella',open:m.open,index:Math.floor(p.phase*10),start:0};
  if(m.hurry&&speed>.24)return {kind:'shield',start:0};
  if(speed>.18||p.young)return null;
  if(!['waiting','lunch','off duty','resting'].includes(m.activity)||p.waiting)return null;
  if(m.activity==='waiting'&&(!m.rest||m.rest-time<.1))return null;
  const lunch=m.activity==='lunch';
  const key=m.activity==='waiting'?m.rest:Math.floor((time+p.phase*3)/(lunch?12:24));
  if(m.pauseKey!==key||m.pauseType!==m.activity){
    m.pauseKey=key;m.pauseType=m.activity;
    const n=Math.floor(p.phase*17)+m.visits+Math.floor(key);
    const kind=lunch?(n%2?'eat':'drink'):['phone','drink',null,null][n%4];
    const available=m.activity==='waiting'?m.rest-time:9;
    m.breakPlan=kind&&available>3.2?{kind,start:time,end:time+Math.min(available-.08,kind==='phone'?8:5.9)}:null;
  }
  return m.breakPlan?.end>time?m.breakPlan:null;
}

export function setTask(actor,plan,time){
  const old=actor.userData.daily;
  if(!plan){
    const item=heldProps.get(actor);
    if(item)item.visible=false;
    if(old)actor.userData.daily=null;
    return;
  }
  if(plan.urgent&&old?.urgent)plan.start=old.start;
  plan.elapsed=time-plan.start;
  actor.userData.daily=plan;
}

// Alternating, non-overlapping turns. End only the tracks owned by this pair.
export function smallTalk(a,b,lines){
  let turn=null,index=0,pause=.35;
  return (dt,enabled)=>{
    if(!enabled||[a,b].some(actor=>{
      const cue=socialCue(actor);
      return cue&&cue.track!==turn?.track;
    })){
      turn?.stop();turn=null;pause=.35;return;
    }
    if(turn){
      turn.tick(dt);
      if(turn.track.time>=turn.track.duration){turn=null;pause=.38}
    }else if((pause-=dt)<=0){
      const first=index%2===0;
      turn=exchange(first?a:b,first?b:a,lines[index%lines.length],'Trusted');
      index++;
    }
  };
}

export function tableRoutine(a,b){
  const chat=smallTalk(a,b,['Did you try the plantain?','Yes! Sade always gets it right.','Shall we walk down to the ferry?','Let me finish my food first.']);
  let elapsed=0;
  return (dt,visible)=>{
    if(visible)elapsed+=dt;
    const cycle=elapsed%82;
    const t=cycle%24;
    chat(dt,visible&&t>=10&&t<21);
    for(const [i,actor] of [a,b].entries()){
      if(cycle>=72){
        // Alternate callers. Shift over the feet before pushing up, and
        // lower the hips before sliding back onto the seat.
        const caller=i===Math.floor(elapsed/82)%2;
        const rise=caller?smooth(cycle,72.2,73.56)*(1-smooth(cycle,80.2,81.65)):0;
        const kind=caller&&cycle>=73.6&&cycle<80?'phone':null;
        setTask(actor,visible?{seated:true,rise,kind,start:73.6,end:80}:null,cycle);
        continue;
      }
      const start=i?3.7:.3;
      const kind=t>=start&&t<start+5.9?((i+Math.floor(elapsed/24))%2?'drink':'eat'):null;
      setTask(actor,visible?{seated:true,kind,start,end:start+5.9}:null,t);
    }
  };
}

export function dailyRig(actor,reach){
  const bone=name=>actor.getObjectByName(name);
  const root=bone('root'),head=bone('head'),spine=bone('spine03');
  const limbs=['L','R'].map(side=>['upperleg01','lowerleg01','foot','upperarm01','lowerarm01','wrist'].map(id=>bone(id+side)));
  const joints=[root,head,spine,...limbs.flat()];
  if(joints.some(b=>!b))return null;
  const saved=joints.map(b=>[b,new T.Quaternion()]);
  const origin=v(),items=new Map();
  let applied=false,mouth=false,held;
  const world=p=>actor.localToWorld(p);
  const local=b=>actor.worldToLocal(b.getWorldPosition(v()));
  const face=actor.userData.face;
  function bottle(p){
    if(!items.has('drink')){
      const obj=prop('drink');actor.add(obj);items.set('drink',obj);
    }
    held=items.get('drink');held.visible=true;heldProps.set(actor,held);
    held.position.copy(p);held.rotation.set(0,0,0);held.scale.setScalar(1);
  }
  return {
    alignGrip(){
      if(held?.visible&&held.name==='daily-umbrella')
        held.position.copy(local(limbs[1][5])).add(v(-.032,.01,-.07));
    },
    restore(){
      if(!applied)return;
      for(const [b,q] of saved)b.quaternion.copy(q);
      root.position.copy(origin);
      if(held)held.visible=false;
      if(mouth)face.mouth.value.fill(0);
      mouth=applied=false;
    },
    pose(plan){
      if(!plan)return;
      origin.copy(root.position);
      for(const [b,q] of saved)q.copy(b.quaternion);
      applied=true;
      const rotation=actor.getWorldQuaternion(new T.Quaternion());
      const direction=p=>p.applyQuaternion(rotation);
      const rise=plan.rise??0;
      const {kind,elapsed:t}=plan;
      if(kind==='restrain'||kind==='cuff'){
        const held=kind==='restrain',blend=smooth(t,0,.48),back=smooth(t,.58,1.58);
        head.rotateX(-.26*blend);
        spine.rotateX(-(held?.14:.2)*back);
        for(const [i,[,,,upper,lower,hand]] of limbs.entries()){
          const side=i?1:-1;
          const goal=held?world(v(.37*side,1.66,-.22).lerp(v(.082*side,1.02,.27),back)):
            plan.targets[i].clone();
          const weight=held?blend:smooth(t,1.05+i*.18,1.7+i*.18)*(1-smooth(t,2.52,3.1));
          reach(upper,lower,hand,goal,direction(v(side*.8,-.64,.35)),weight);
        }
        return;
      }
      if(kind==='umbrella'||kind==='shield'){
        const [,,,upper,lower,hand]=limbs[1];
        const shield=kind==='shield',blend=shield?1:smooth(plan.open,0,.48);
        spine.rotateX(-.065*blend);
        head.rotateX(-.09*blend);
        const wrist=local(hand);
        const target=shield?v(.06,1.67,-.24):v(.29,1.22+.012*Math.sin(t*3),-.26);
        const palm=hand.getWorldQuaternion(new T.Quaternion());
        reach(upper,lower,hand,world(wrist.lerp(target,blend)),direction(v(.62,-1,.23)));
        if(shield){hand.rotateX(-.81*blend);return}
        const fingers=v(-.42,.12,-.9).normalize();
        const turn=new T.Quaternion().setFromUnitVectors(v(0,-1,0),fingers).slerp(new T.Quaternion(),1-blend);
        hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert()
          .multiply(rotation).multiply(turn).multiply(rotation.clone().invert()).multiply(palm));
        if(!items.has(kind)){
          const frame=umbrella(plan.index);items.set(kind,frame);actor.add(frame);
        }
        held=items.get(kind);heldProps.set(actor,held);held.visible=true;
        held.position.copy(local(hand)).add(fingers.multiplyScalar(.078));
        held.rotation.set(.12+.022*Math.sin(t*1.8),0,.19+.03*Math.sin(t*1.1));
        const spread=.055+.945*smooth(plan.open,.31,1);
        held.scale.set(spread,smooth(plan.open,0,.36),spread);
        return;
      }
      if(kind==='brace'){
        const blend=smooth(t,0,.15)*(1-smooth(t,plan.watch?.62:.38,1.46));
        spine.rotateX(-blend*(plan.watch?.08:.29));
        spine.rotateZ(plan.side*blend*.115);
        head.rotateX(-blend*.15);
        for(const [i,[,,,upper,lower,hand]] of limbs.entries()){
          const side=i?1:-1;
          const guard=plan.side===side&&plan.guard!==0;
          const aim=guard?v(side*.17,plan.watch?1.25:plan.guard===1?1.36:1.54,-.31):v(side*.38,1.12,-.19);
          const rest=[upper,lower,hand].map(b=>b.quaternion.clone());
          reach(upper,lower,hand,world(aim),direction(v(side*.65,-1,.4)));
          if(guard)hand.rotateX(-.84);
          for(const [j,b] of [upper,lower,hand].entries())b.quaternion.slerp(rest[j],1-blend*(guard?.85:.23));
        }
        return;
      }
      if(kind==='carry'||kind==='offer'||kind==='receive'){
        const [,,,upper,lower,hand]=limbs[1];
        const giving=kind==='offer',carrying=kind==='carry';
        const out=carrying?0:smooth(t,.07,.66)*(1-smooth(t,.87,1.47));
        const grip=carrying?1:giving?1-smooth(t,.84,1.45):smooth(t,.1,.66);
        const wrist=local(hand);
        const target=v(.25,1.10,-.24);
        if(!carrying){
          const midpoint=actor.worldToLocal(plan.peer.clone()).multiplyScalar(.5);
          midpoint.y=(giving?1.19:1.09)/actor.scale.y;
          midpoint.z+=.083;midpoint.x+=.046;
          target.lerp(midpoint,out);
        }
        const palm=hand.getWorldQuaternion(new T.Quaternion());
        reach(upper,lower,hand,world(wrist.lerp(target,grip)),direction(v(.47,-1,.16)));
        const bend=new T.Quaternion().setFromAxisAngle(direction(v(1,0,0)),1.87*grip);
        hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(bend).multiply(palm));
        if(carrying||giving===(t<.76)){
          bottle(local(hand).add(v(-.046,giving?-.05:.05,-.083)));
          if(carrying)held.scale.setScalar(1-smooth(t,7.48,8));
          if(giving)held.scale.setScalar(smooth(t,0,.18));
        }
        return;
      }
      if(plan.seated){
        const mid=local(limbs[0][0]).lerp(local(limbs[1][0]),.5);
        const weightShift=smooth(rise,0,.78);
        const hip=world(v(0,T.MathUtils.lerp(.552/actor.scale.y,mid.y,smooth(rise,.18,1)),-.31*weightShift));
        const delta=root.parent.worldToLocal(hip).sub(root.parent.worldToLocal(world(mid)));
        root.position.add(delta);
        spine.rotateX(-.105*(1-rise)-.32*Math.sin(Math.PI*rise));
        for(const [i,[thigh,shin,foot,upper,lower,hand]] of limbs.entries()){
          const side=i?1:-1;
          reach(thigh,shin,foot,world(v(side*.149,.097,-.37)),direction(v(side*.08,.69,-1)));
          reach(upper,lower,hand,world(v(side*(.19+.08*rise),.76+.19*rise,-.26-.12*weightShift)),direction(v(side*.36,-1,.15)));
          const pose=hand.getWorldQuaternion(new T.Quaternion());
          const turn=new T.Quaternion().setFromAxisAngle(direction(v(1,0,0)),1.01*(1-rise));
          hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(turn).multiply(pose));
        }
      }
      if(kind==='shop'){
        const shock=plan.flinch||0,scan=plan.inspect||0,carry=plan.carry||0;
        const transfer=plan.pay||plan.receive||0;
        head.rotateY(shock*T.MathUtils.clamp(plan.look??0,-.86,.86)+(plan.wait?.11*Math.sin(t*1.6):0));
        head.rotateX(-.24*scan-.17*transfer-.22*shock);
        spine.rotateX(-.13*(plan.pick||0)-.19*transfer-.22*shock);
        spine.rotateZ(shock*.11*(plan.side||1));
        for(const [i,[,,,upper,lower,hand]] of limbs.entries()){
          const side=i?1:-1;
          const raised=plan.raised||0;
          const weight=Math.max(i?carry:transfer,shock,raised);
          if(!weight)continue;
          const aim=v(.26*side,(i?1.152:1.01)/actor.scale.y,-.29);
          if(i&&carry){
            aim.lerp(v(.094,1.35,-.42),scan);
            if(plan.pick)aim.lerp(actor.worldToLocal(plan.shelf.clone()).add(v(.033,-.018,.102)),plan.pick);
          }else if(!i&&transfer){
            aim.lerp(actor.worldToLocal(plan.till.clone()).add(v(0,.018,.096)),transfer);
          }
          if(shock)aim.lerp(v(side*.195,(plan.seated?1.06:1.52)-(i&&carry?.33:0),-.28),shock);
          if(raised)aim.lerp(v(side*.34,1.68+.024*Math.sin(17*t+side),-.24),raised);
          const palm=hand.getWorldQuaternion(new T.Quaternion());
          reach(upper,lower,hand,world(local(hand).lerp(aim,weight)),direction(v(side*.67,-1,.26)));
          const axis=direction(v(1,0,0));
          const turn=new T.Quaternion().setFromAxisAngle(axis,weight*(1.59+shock*.48+scan*.4));
          hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(turn).multiply(palm));
        }
        return;
      }
      if(!kind||(!plan.paid&&(face?.track||face?.listening)))return;
      const call=kind==='phone',drink=kind==='drink';
      const pulse=(a,b,c,d)=>smooth(t,a,b)*(1-smooth(t,c,d));
      const lift=call?smooth(t,0,.67):pulse(.36,1.12,1.65,2.32)+pulse(3,3.76,4.26,4.98);
      const weight=smooth(t,0,.36)*(1-smooth(t,plan.end-plan.start-.56,plan.end-plan.start));
      if(!weight)return;
      head.rotateX((drink?.18:call?-.04:-.076)*lift*weight);
      head.rotateZ((call?-.085:.026)*lift*weight);
      const eye=local(head);
      const [,,,upper,lower,hand]=limbs[1];
      const target=call?eye.clone().add(v(.145,-.109,-.033)):
        eye.clone().add(v(.085,drink?-.106:-.209,drink?-.198:-.156));
      const rest=v(.254,plan.seated?.84+.31*rise:1.15,-.28-.31*rise);
      const wrist=local(hand).lerp(rest.lerp(target,lift),weight);
      const palm=hand.getWorldQuaternion(new T.Quaternion());
      if(plan.seated)palm.premultiply(new T.Quaternion().setFromAxisAngle(direction(v(1,0,0)),-1.01*weight*(1-rise)));
      reach(upper,lower,hand,world(wrist),direction(call?v(.4,-1,-.65):v(.65,-1,.12)));
      const tilt=call?-.15:drink?1.54*lift:.47*lift;
      const axis=v(call?-.23:-.4,call?.92:drink?.73:.86,call?-.24:-.5).normalize();
      const fingers=drink?axis.clone().lerp(v(-.81,.31,-.5),lift).normalize():axis;
      const turn=new T.Quaternion().setFromUnitVectors(v(0,-1,0),fingers).slerp(new T.Quaternion(),1-weight);
      hand.quaternion.copy(hand.parent.getWorldQuaternion(new T.Quaternion()).invert()
        .multiply(rotation).multiply(turn).multiply(rotation.clone().invert()).multiply(palm));
      if(!items.has(kind)){const obj=prop(kind);actor.add(obj);items.set(kind,obj)}
      held=items.get(kind);held.visible=true;heldProps.set(actor,held);
      held.position.copy(local(hand)).add(axis.multiplyScalar(.088));
      if(call)held.position.y+=.022*lift;
      else{
        held.position.x-=.024*lift;
        held.position.y-=(drink?.013:.044)*lift;
        held.position.z+=(drink?.004:.029)*lift;
      }
      held.rotation.set(tilt,0,call?.15:.23);
      held.scale.setScalar(smooth(weight,0,.55));
      if(face){
        mouth=true;
        if(call&&t>.68)(plan.urgent?emergency:phrase).sample(t-.68,face.mouth.value);
        if(!call){
          const chew=drink?0:pulse(1.62,1.88,2.65,2.99)+pulse(4.21,4.46,5.11,5.42);
          face.mouth.value[0]=lift*(drink?.13:.32)+chew*(.1+.09*Math.sin(t*19));
          face.mouth.value[1]=drink?lift*.66:0;
          if(!drink)held.children[0].scale.y=1.72-.32*smooth(t,1.55,1.86)-.3*smooth(t,4.19,4.47);
        }
      }
    }
  };
}
