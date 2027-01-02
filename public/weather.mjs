const clamp01=value=>Math.max(0,Math.min(1,value));

export function readWeather(value) {
  return {
    mode: ['rain','showers'].includes(value?.mode)?value.mode:'dry',
    rain: Number.isFinite(value?.rain)?clamp01(value.rain):0,
    wetness: Number.isFinite(value?.wetness)?clamp01(value.wetness):0,
  };
}

function approach(value,target,delta) {
  return value<target?Math.min(target,value+delta):Math.max(target,value-delta);
}

export function advanceWeather(weather,dt,drying=.065,x=0,z=0,minute=0,squall=0) {
  const local=weather.mode==='showers'?showerAt(x,z,minute):weather.mode==='rain'?1:0;
  weather.rain=approach(weather.rain,Math.max(local,clamp01(squall)),dt*.38);
  weather.wetness=approach(weather.wetness,weather.rain,dt*(weather.rain>=weather.wetness?.15:drying));
}

export function weatherLabel({mode,rain,wetness}) {
  if(mode==='showers')return rain>.53?'Heavy showers':rain>.05?'Light showers':wetness>.15?'Damp roads':'Clear between showers';
  if(mode==='rain') return rain<.16?'Rain moving in':'Rain';
  if(rain>.13) return 'Rain easing';
  if(wetness>.08) return 'Roads drying';
  return 'Dry';
}

export function roadResponse(wetness) {
  const wet=clamp01(wetness);
  return {
    traction:1-.19*wet,
    braking:1-.34*wet,
    cornering:1-.24*wet,
    lateralGrip:1-.48*wet,
    slip:1+.6*wet,
  };
}

// Braking still permits the existing reverse input once speed falls away.
export function stepCarSpeed(speed,dt,gas,brake,hand,acceleration,top,response) {
  const engine=acceleration*gas*response.traction;
  const braking=brake*(speed>1?10.2*response.braking:6);
  const drag=.3*(1-gas)*(1-brake)*speed;
  return Math.max(-7,Math.min(top,speed+(engine-braking-drag-hand*1.20*speed)*dt));
}

// A moving shower band. The same field drives the atlas, sky and local grip.
// Its phase repeats over a full day, including the midnight boundary.
export function showerAt(x,z,minute) {
  const phase=minute*Math.PI/60;
  const wave=Math.cos(.006*x+.0038*z+phase+.53*Math.sin(.012*z-phase));
  const density=clamp01((wave-.12)/.78);
  return density*density*(3-2*density);
}

export function boatMotion(x,z,yaw,t,rain,speed,shelter){
  const strength=(.031+.19*rain)*(1-.78*clamp01(shelter));
  const a=x*.33+z*.27+2.3*t,b=x*.65-z*.18-t*1.77;
  const dx=strength*(.33*Math.cos(a)+.21*Math.cos(b));
  const dz=strength*(.27*Math.cos(a)-.06*Math.cos(b));
  const s=Math.sin(yaw),c=Math.cos(yaw);
  return {
    heave:strength*(Math.sin(a)+.33*Math.sin(b)),
    pitch:-dx*s-dz*c+.039*clamp01(speed/13),
    roll:dx*c-dz*s,
  };
}

// Soaked cloth retains water after a shower. Shelter prevents fresh exposure.
export function fabricStep(value,rain,dt){
  const target=clamp01(rain);
  return value+(target-value)*(1-Math.exp(-dt*(target>value?.29:.042)));
}
export function streetRain(p,rain,dt,interacting){
  const m=p.mind;
  const seed=Math.floor(p.phase*100+.5);
  const carries=!p.young&&(p.role==='vendor'||(seed%5)<3);
  const delay=.32+(seed%13)*.13;
  if(rain>.24+(seed%4)*.06)m.shower=Math.min(delay,(m.shower||0)+dt);
  else if(rain<.14)m.shower=0;
  if(m.shower>=delay)m.coverHold=1.6+seed%3;
  else m.coverHold=Math.max(0,(m.coverHold||0)-dt);
  const allowed=!interacting&&!p.reacting&&!p.riding&&!m.offer&&
    !['flee','watch','dodge','reporting','shopping','leaving'].includes(m.activity);
  const target=allowed&&carries&&m.coverHold>0;
  m.open=allowed?approach(m.open||0,target?1:0,dt*(target?1.42:2)):0;
  m.hurry=!carries&&allowed&&rain>.44&&m.shower>=delay;
  m.moisture=fabricStep(m.moisture||0,rain*(1-.9*m.open),dt);
  if(p.avatar.userData.damp){
    p.avatar.userData.damp.value=m.moisture;
    p.avatar.userData.damp.rain=rain;
  }
}
