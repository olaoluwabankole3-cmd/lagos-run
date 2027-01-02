// Lengths in metres relative to the rig's pelvis. Each scan is a single
// surface in its own bind scale. A long, flared garment needs a different
// anchor line, compliance and sleeve length from a tucked vest.
//                    hem   sleeve  lower hem   give   absorbency
export const cuts=[
  [.015,.56,-.85,.72,.90], // Dele
  [.13,.45,-.85,.30,.80], // Ada
  [-.01,.70,-.68,.93,.78], // Sade, peplum and wrap skirt
  [-.19,.58,-.85,1,.85], // Kunle, kaftan
  [.09,.57,-.84,.38,.64], // Chidi, coverall
  [.105,1.03,-.80,.63,.84], // Kemi
  [.023,.39,-.86,.54,.83], // Imani
  [-.022,.64,-.39,.74,.84], // Nuru
  [-.084,.64,-.82,.94,.85], // Ife
  [-.43,.70,-.43,1,.82], // Ayo, adire dress
  [.094,0,-.84,.38,1], // Tare
  [.065,1.93,-.86,.49,.74], // Tomi
  [.111,0,-.86,.36,.91] // Resident
];
const sat=x=>Math.min(1,Math.max(0,x));
const limit=(x,r)=>Math.min(r,Math.max(-r,x));
const relax=(x,target,rate,dt)=>x+(target-x)*-Math.expm1(-rate*dt);
export function fabricState(id){
  return {
    id,heat:0,sweat:0,stain:0,skin:0,upper:0,lower:0,air:0,priorSpeed:0,ready:false,
    // Four damped degrees of freedom: lateral swing, drag, lift, opposing
    // left and right folds. Keep velocity as the pose or wind changes.
    move:new Float32Array(4),velocity:new Float32Array(4),drive:new Float32Array(4),
    water:new Float32Array(4),load:new Float32Array(4),rain:{value:0},film:{value:0}
  };
}
export function changeFabric(s){
  s.upper=s.lower=s.stain=0;
  s.water[0]=s.water[1]=s.water[3]=s.rain.value=0;
}
export function advanceFabric(s,dt,input){
  if(!(dt>0))return;
  const {speed=0,turn=0,effort=0,phase=0,windX=0,windZ=0,rain=0,splash=0,
    shelter=0,umbrella=0,airSpeed=0,compression=0,landing=0,breath=0,far=false}=input;
  const cut=cuts[s.id],cover=1-sat(shelter),stride=Math.sin(2*Math.PI*phase);
  const motion=sat(Math.abs(speed)/6),shade=sat(umbrella);
  const side=windX*cover,drag=windZ*cover+speed+airSpeed;
  const flow=sat(Math.hypot(side,drag)*.116);
  const wet=sat(rain)*cover;
  const top=wet*(1-.95*shade);
  const bottom=Math.max(wet*(1-.64*shade)*(.54+.28*flow),sat(splash));
  const work=sat(Math.max(effort,motion*.95));
  // Exertion raises skin temperature before perspiration appears. The
  // shirt wicks moisture and dries more slowly than exposed skin.
  s.heat=relax(s.heat,work,work>s.heat?.31:.115+.07*flow,dt);
  const sweat=sat((s.heat-.21)/.66)*(1-.74*top);
  s.sweat=relax(s.sweat,sweat,sweat>s.sweat?.38:.13+.13*flow+.87*top,dt);
  s.stain=relax(s.stain,s.sweat*cut[4],s.sweat*cut[4]>s.stain?.16:.035+.035*flow,dt);
  s.upper=relax(s.upper,top,top>s.upper?.59*cut[4]:.039+.033*flow,dt);
  s.lower=relax(s.lower,bottom,bottom>s.lower?splash>.2?.83:.29:.028+.027*flow,dt);
  s.skin=relax(s.skin,top,top>s.skin?1.55:.18+.15*flow,dt);
  s.water[0]=s.upper;s.water[1]=s.lower;s.water[2]=s.skin;s.water[3]=s.stain;
  s.rain.value=.63*s.upper+.37*s.lower;
  s.film.value=s.sweat;
  s.air=(s.air+dt*(1+flow*1.72))%(Math.PI*2/1.3);
  const load=s.load;
  load[0]=s.sweat;load[1]=relax(load[1],compression,12,dt);load[2]=breath;load[3]=s.air;
  const accel=s.ready?limit((speed-s.priorSpeed)/dt,26):0;
  s.ready=true;s.priorSpeed=speed;
  const damp=sat(s.rain.value+.36*s.stain);
  const give=cut[3]*(1-.62*damp)*(1-.28*load[1]);
  const target=s.drive;
  target[0]=give*limit(side*.0056+turn*.014+stride*.014*motion,.052);
  target[1]=give*limit(drag*.0055+accel*.00145,.060);
  target[2]=give*(motion*(.004+.013*Math.abs(stride))+.007*flow-.01*damp-.025*landing);
  target[3]=give*limit(.024*motion*stride+.008*turn+.006*side,.045);
  const {move,velocity}=s;
  if(far){
    move.set(target);velocity.fill(0);return;
  }
  // Semi-implicit integration with bounded substeps. After a tab stalls,
  // allow moisture to evolve but never inject a giant frame of acceleration.
  const span=Math.min(dt,.25),steps=Math.ceil(span*100),h=span/steps;
  const mass=.79+.46*cut[3]+damp*.73;
  for(let i=0;i<4;i++){
    const freq=(i===3?27:i===2?22:15)/Math.sqrt(mass);
    const drag=2*freq*(.49+.28*damp);
    let x=move[i],v=velocity[i];
    for(let j=0;j<steps;j++){
      v+=h*(freq*freq*(target[i]-x)-drag*v);
      x+=h*v;
    }
    velocity[i]=v;move[i]=limit(x,.078);
  }
}
