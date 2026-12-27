// Short-term condition belongs to one rig. Stamina is owned by the save.
const bodies=new WeakMap();
const sat=x=>Math.max(0,Math.min(1,x));
export function condition(actor){
  if(!bodies.has(actor))bodies.set(actor,{hurt:0,side:1,trip:0,lock:0,effort:0,phase:0,air:0,energy:1,
    fatigue:0,pain:0,flinch:0,ribs:0,ribSide:1,impactSide:1,rest:0,marks:new Float32Array(4)});
  return bodies.get(actor);
}
export function clearCondition(actor){bodies.delete(actor)}
export function strike(body,speed,side,trip=true){
  const severity=sat((speed-2.4)/14);
  body.hurt=sat(body.hurt+severity*(1-body.hurt*.65));
  body.side=Math.sign(side)||1;
  body.effort=Math.max(body.effort,.25+.65*severity);
  if(trip&&body.lock<=0){
    body.trip=.46+.24*severity;
    body.lock=1.3;
  }
}
// Combat effort outlasts the last animation. Hits, bruises and garment wear
// have different lifetimes. The first two channels belong to the cheeks.
export function exert(b,amount){
  b.fatigue=sat(b.fatigue+amount*(1-.32*b.fatigue));
  b.rest=0;
}
export function reactToBlow(b,zone,side,power,practice=false){
  const load=sat(power),guard=zone==='guard',face=zone==='face';
  exert(b,load*(guard?.08:.22));
  b.impactSide=side<0?-1:1;
  const force=load*(guard?.2:practice?.54:1);
  b.flinch=Math.max(b.flinch,force);
  b.pain=Math.max(b.pain,force);
  if(!face&&!guard&&force>=b.ribs){b.ribs=force;b.ribSide=b.impactSide;}
  if(practice||guard)return;
  const i=side<0?0:1;
  if(face)b.marks[i]=sat(b.marks[i]+load*.74);
  else b.marks[i+2]=sat(b.marks[i+2]+load*.87);
}
export function changeShirt(b,index){
  if(b.outfit!==index)b.marks.fill(0,2);
  b.outfit=index;
}
export function advanceBody(b,dt,speed){
  const load=sat((Math.abs(speed)-1.4)/4.7);
  b.hurt=Math.max(0,b.hurt-dt*(load>.4?.009:.029));
  b.trip=Math.max(0,b.trip-dt);
  b.lock=Math.max(0,b.lock-dt);
  b.pain=Math.max(0,b.pain-dt*.82);
  b.flinch*=Math.exp(-12*dt);
  b.ribs=Math.max(0,b.ribs-dt*.31);
  b.rest+=dt;
  if(b.rest>1.2)b.fatigue=Math.max(0,b.fatigue-dt*(load>.3?.022:.072));
  for(let i=0;i<2;i++)if(b.marks[i])b.marks[i]=Math.max(0,b.marks[i]-dt*.008);
  const target=sat(load+.93*b.fatigue+.31*b.pain+.42*(1-b.energy)+.25*b.hurt);
  b.effort+=(target-b.effort)*-Math.expm1(-dt*(target>b.effort?.71:.24));
  b.effort=Math.max(b.effort,.74*b.fatigue);
  b.phase=(b.phase+dt*(.24+.52*b.effort+.11*b.fatigue))%1;
  // Short inhale, longer release.
  b.air=.5-.5*Math.cos(Math.PI*(b.phase<.39?b.phase/.39:(1-b.phase)/.61));
}
export function mobility(b){
  return (1-.14*b.fatigue)*(1-.42*b.hurt)*(1-.21*sat((.33-b.energy)/.33))*(1-.77*sat(b.trip/.32));
}
export function stumble(b){
  return Math.sin(Math.PI*sat(b.trip/.7));
}
// Limited angular impulses travel from the torso through each limb.
export function integrateJoint(j,dt,shock,parent,grounded){
  const displacement=parent*.38-j.bend;
  j.rate+=shock*j.twist+(j.spring*displacement-(j.damping+(grounded?9:0))*j.rate)*dt;
  j.bend+=j.rate*dt;
  if(Math.abs(j.bend)>j.limit){
    j.bend=Math.sign(j.bend)*j.limit;
    j.rate*=-.16;
  }
}
