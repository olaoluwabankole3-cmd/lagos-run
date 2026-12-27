// Times in seconds. Resolve contact once, at extension, even on a slow frame.
export const moves={
  swing:[.46,.88,0],strip:[.19,.51,.065],
  grab:[.26,.59,.09],hold:[1.52,1.6,0],shove:[.21,.54,.07],trip:[.34,.74,.14],
  hook:[.285,.61,.13],body:[.22,.43,.08],riposte:[.136,.37,.06],
  jab:[.17,.39,.068],cross:[.23,.53,.102],counter:[.34,.67,0],
  dodge:[.17,.39,.115],draw:[.29,.51,0],fire:[.04,.26,0],reload:[.97,1.23,0]
};
export const styles=['Boxing','Pressure','Counter'];
export function strikeType(f){
  if(f.style===2&&f.parry>0)return 'riposte';
  if(f.style===1)return f.chain>0?'hook':'body';
  return f.chain>0?'cross':'jab';
}
export function fighter(ammo=10){
  return {style:0,parry:0,move:'',t:0,ready:0,guard:0,armed:0,ammo,energy:1,kick:0,shock:0,side:1,chain:0,stun:0};
}
export function begin(f,move,body,side=1){
  if(f.move||f.stun>0)return false;
  if(move==='jab')move=strikeType(f);
  if(move==='fire'){
    if(!f.ammo)move='reload';
    else if(f.armed<.86)move='draw';
  }
  if(move==='reload'&&f.ammo===10)return false;
  const cost=moves[move][2];
  if(body.energy<cost)return false;
  body.energy-=cost;
  f.parry=0;
  f.move=move;f.t=0;f.distance=1;f.height=1.44;f.side=side;f.chain=0;
  f.ready=f.team?Math.max(1.7,f.ready):1.7;
  f.gun=['fire','draw','reload'].includes(move);
  return true;
}
export function impact(f,blocked,side){
  if(blocked&&f.style===2)f.parry=.55;
  if(!blocked)f.parry=0;
  f.shock=blocked?.34:1;f.hitSide=side;
  if(!blocked){f.move='';f.stun=.31;f.chain=0;f.guard=0;}
}
export function tickFight(f,dt,guard=false,player=true){
  const down=x=>Math.max(0,x-dt);
  f.parry=down(f.parry);f.stun=down(f.stun);f.ready=down(f.ready);f.chain=down(f.chain);
  f.kick*=Math.exp(-dt*11);f.shock*=Math.exp(-dt*7);
  if(guard&&!f.move&&player){f.ready=.66;f.gun=false;}
  const held=guard&&!f.move&&!f.stun;
  f.guard+=((held?1:0)-f.guard)*-Math.expm1(-dt*16);
  f.armed+=((f.gun&&f.ready?1:0)-f.armed)*-Math.expm1(-dt*13);
  const move=f.move;
  if(!move)return;
  const [contact,end]=moves[move],before=f.t;
  f.t+=dt;
  let event;
  if(before<contact&&f.t>=contact){
    event=move;
    if(move==='draw'||move==='fire'){event='fire';f.ammo--;f.kick=Math.min(1.35,1+f.kick);}
    if(move==='reload')f.ammo=10;
  }
  if(f.t>=end){f.move='';if(move==='jab'||move==='body')f.chain=.48;}
  return event;
}
export function pose(f){
  const {move,t,guard,armed,kick,shock,hitSide}=f;
  const contact=moves[move]?.[0]||1;
  const phase=t/contact;
  const punch=['jab','cross','counter','body','hook','riposte','swing','strip'].includes(move);
  const bell=x=>Math.sin(Math.PI*Math.max(0,Math.min(1,x)));
  const hook=move==='swing'||move==='hook'||move==='counter'&&f.style===1;
  const grip=move==='grab'?bell(t/.52):move==='hold'?1:
    move==='trip'||move==='shove'?Math.max(0,1-Math.max(0,phase-1)*2.8):0;
  return {back:move==='dodge'&&f.back?bell(t/.39):0,strip:move==='strip'?bell(phase/2):0,style:f.style,grip,hook:hook?bell(phase/1.15):0,
    push:move==='shove'?bell(phase/2):0,turn:move==='trip'?f.side*bell(phase/2):0,
    low:move==='body'?bell(phase/2):0,
    distance:f.distance??1,height:f.height??1.44,guard,armed,kick,shock,hitSide:hitSide||1,
    weight:Math.min(1,f.ready*4),hand:move==='jab'||move==='body'?-1:1,
    reach:punch?bell((phase-.39)/1.22):0,wind:punch?bell(phase/.58):0,
    duck:move==='dodge'&&!f.back?f.side*bell(t/moves.dodge[1]):0,
    reload:move==='reload'?bell(t/moves.reload[1]):0};
}
export function facing(a,yaw,b,range,cosine=.77){
  const x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z);
  return d>.01&&d<=range&&Math.abs(b.y-a.y)<.54&&-Math.sin(yaw)*x-Math.cos(yaw)*z>=cosine*d;
}

// Integrate the push as short, swept steps. The first obstacle absorbs
// the remaining momentum. Do not snap a character to a blocked endpoint.
export function recoilStep(push,dt,probe){
  const speed=push.speed;
  const next=Math.max(0,speed-push.drag*dt);
  const span=(speed+next)*.5*Math.min(dt,speed/push.drag);
  const count=Math.ceil(span/.055);
  for(let i=0;i<count;i++){
    const x=push.x+push.dx*span/count,z=push.z+push.dz*span/count;
    const contact=probe(x,z);
    if(contact){
      push.speed=0;
      return {contact,speed:speed+(next-speed)*i/count};
    }
    push.x=x;push.z=z;
  }
  push.speed=next;
}

// Only one committed strike at a time. Partners wait their turn, including
// the recovery after a miss. Prefer a close fighter who hasn't just acted.
export function initiative(group,now){
  let best=null,score=-Infinity;
  for(const f of group){
    if(f.move==='counter'||f.move==='swing')return null;
    if(f.stun||f.retreat||f.push||f.held||f.next>now||f.distanceToLead>6||f.exposed>now)continue;
    const value=Math.min(4,now-f.last)-f.distanceToLead*.55-(f.blockedUntil>now?6:0);
    if(value>score){best=f;score=value;}
  }
  return best;
}
export function contactLoad(weapon,guard,energy,closing,injury){
  const force=(weapon?1.22:1)*Math.min(1.24,Math.max(.76,1+closing*.06));
  const cost=.065*force*(1+.6*injury);
  const blocked=guard&&energy>=cost;
  return {blocked,loss:blocked?cost:.13*force,speed:blocked?0:2.4+3.8*force,
    strain:force*(blocked?.12:.39)*(1+.45*injury)};
}
export function evasive(f){
  return f.move==='dodge'&&f.t>.065&&f.t<.32;
}
