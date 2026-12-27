// Tuned approximations. Ratios describe road speed in m/s at redline.
const profile=(idle,limit,cyl,gears,horn,tone,seal,rough,burble=0)=>
  ({idle,limit,cyl,gears,horn,tone,seal,rough,burble});
export const motors={
  supra:profile(780,7000,6,[14,22,31,39,50,59,69,82],[420,510],1.2,.46,.08,.75),
  gtd:profile(890,7650,8,[17,27,37,48,61,74,88,103],[390,485],1.6,.36,.34,1),
  range:profile(680,6500,6,[13,20,29,38,48,58,69,84],[355,445],.8,.78,.12),
  g63:profile(720,6300,8,[12,19,27,34,42,50,58,66,78],[335,422],1.18,.62,.42,.55),
  car:profile(720,6200,4,[14,23,34,45,55,68,81],[440,550],.86,.57,.13),
  bus:profile(825,4200,4,[8,14,21,29,39],[305,375],.72,.19,.55),
  police:profile(760,6600,6,[15,24,34,45,57,71],[405,502],1.02,.49,.18)
};
const unit=x=>Math.max(0,Math.min(1,x));
const ease=(a,b,dt,t)=>a+(b-a)*(1-Math.exp(-dt/t));
export function transmission(){
  let previous,gear=0,rpm=0,load=0,lock=0,pulse=0,phase=0,lastThrottle=0;
  return function step(dt,{style,speed=0,gas=0,brake=0,hand=0,lateral=0,wet=0,dead=false}){
    const p=motors[style];
    if(!p){previous=null;return null}
    const speedAbs=Math.abs(speed),reverse=speed<-.22;
    const throttle=dead?0:unit(reverse?brake:gas);
    const fresh=style!==previous;
    if(fresh){
      previous=style;rpm=dead?0:p.idle;gear=1;load=lock=pulse=phase=0;lastThrottle=throttle;
      while(gear<p.gears.length&&speedAbs>p.gears[gear-1]*.87)gear++;
    }
    lock=Math.max(0,lock-dt);
    pulse*=Math.exp(-dt/.085);
    const prior=gear;
    if(reverse)gear=-1;
    else if(speedAbs<.22&&!gas)gear=0;
    else if(gear<1)gear=1;
    else if(!lock&&!dead){
      if(!brake&&!hand&&gear<p.gears.length&&speedAbs>p.gears[gear-1]*(.5+.44*Math.max(load,throttle)))gear++;
      else if(gear>1&&speedAbs<p.gears[gear-2]*(.33+.34*throttle))gear--;
    }
    const shift=gear>0&&prior>0&&gear!==prior?Math.sign(gear-prior):0;
    if(shift){pulse=shift;lock=style==='bus'?.5:.32}
    const cut=Math.max(0,pulse);
    const overrun=!dead&&p.burble&&lastThrottle>.55&&throttle<.15&&rpm>p.limit*.49;
    const pop=p.burble*(overrun?.9:shift>0&&load>.72?.62:0);
    lastThrottle=throttle;
    load=ease(load,throttle*(1-cut),dt,.084);
    const wheelRPM=speedAbs*p.limit/(reverse?16:p.gears[Math.max(0,gear-1)]);
    const target=dead?0:Math.min(p.limit,Math.max(p.idle+load*1080,wheelRPM+load*145)+Math.max(0,-pulse)*310);
    rpm=ease(rpm,target,dt,dead?.18:shift?.064:.098);
    phase=(phase+dt*(18+rpm*.0025))%(2*Math.PI);
    const roll=unit(speedAbs/28)**.68;
    const slip=unit((Math.abs(lateral)-.36)/3.6+hand*.83+(!reverse&&brake>.85?.13:0))*unit(speedAbs/5);
    const shake=dead?0:(.00034+load*.00165)*(1+p.rough)*Math.sin(phase*2);
    return {style,p,rpm,gear:gear<0?'R':gear||'N',shift,load,cut,pop,roll,slip,wet,dead,
      braking:!!(hand||(speed>.22&&brake)||(reverse&&gas)),shake,kick:pulse*.009};
  };
}
