// Times in seconds. Resolve contact once, at extension, even on a slow frame.
export const moves={
  jab:[.17,.39,.068],cross:[.23,.53,.102],counter:[.34,.67,0],
  dodge:[.17,.39,.115],draw:[.29,.51,0],fire:[.04,.26,0],reload:[.97,1.23,0]
};
export function fighter(ammo=10){
  return {move:'',t:0,ready:0,guard:0,armed:0,ammo,energy:1,kick:0,shock:0,side:1,chain:0,stun:0};
}
export function begin(f,move,body,side=1){
  if(f.move||f.stun>0)return false;
  if(move==='jab'&&f.chain>0)move='cross';
  if(move==='fire'){
    if(!f.ammo)move='reload';
    else if(f.armed<.86)move='draw';
  }
  if(move==='reload'&&f.ammo===10)return false;
  const cost=moves[move][2];
  if(body.energy<cost)return false;
  body.energy-=cost;
  f.move=move;f.t=0;f.distance=1;f.height=1.44;f.side=side;f.chain=0;
  f.ready=1.7;
  f.gun=['fire','draw','reload'].includes(move);
  return true;
}
export function impact(f,blocked,side){
  f.shock=blocked?.34:1;f.hitSide=side;
  if(!blocked){f.move='';f.stun=.31;f.chain=0;f.guard=0;}
}
export function tickFight(f,dt,guard=false,player=true){
  const down=x=>Math.max(0,x-dt);
  f.stun=down(f.stun);f.ready=down(f.ready);f.chain=down(f.chain);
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
  if(f.t>=end){f.move='';if(move==='jab')f.chain=.48;}
  return event;
}
export function pose(f){
  const {move,t,guard,armed,kick,shock,hitSide}=f;
  const contact=moves[move]?.[0]||1;
  const phase=t/contact;
  const punch=['jab','cross','counter'].includes(move);
  const bell=x=>Math.sin(Math.PI*Math.max(0,Math.min(1,x)));
  return {distance:f.distance??1,height:f.height??1.44,guard,armed,kick,shock,hitSide:hitSide||1,
    weight:Math.min(1,f.ready*4),hand:move==='jab'?-1:1,
    reach:punch?bell((phase-.39)/1.22):0,wind:punch?bell(phase/.58):0,
    duck:move==='dodge'?f.side*bell(t/moves.dodge[1]):0,
    reload:move==='reload'?bell(t/moves.reload[1]):0};
}
export function facing(a,yaw,b,range,cosine=.77){
  const x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z);
  return d>.01&&d<=range&&Math.abs(b.y-a.y)<.54&&-Math.sin(yaw)*x-Math.cos(yaw)*z>=cosine*d;
}
