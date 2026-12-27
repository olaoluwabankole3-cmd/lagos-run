import {motors} from './drivetrain.mjs';

// A four-stroke cycle spans two crank revolutions. Build a bank of band-limited
// pulse trains once, including uneven exhaust spacing on the cross-plane V8s.
function cycle(ctx,p){
  const re=new Float32Array(97),im=new Float32Array(97);
  for(let n=1;n<re.length;n++){
    for(let i=0;i<p.cyl;i++){
      const angle=2*Math.PI*n*(i+(p.cyl===8?[0,.13,0,-.1,0,.1,0,-.13][i]:0))/p.cyl;
      const amplitude=(1+p.rough*Math.sin(4*i+1)+(i%2?.12:-.12))/(1+(n/(p.cyl*2.7))**1.55);
      re[n]+=amplitude*Math.cos(angle);im[n]+=amplitude*Math.sin(angle);
    }
  }
  return ctx.createPeriodicWave(re,im);
}
export function roadAudio(ctx){
  const waves={};
  const filter=(type,hz,q)=>{
    const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=q;return f;
  };
  const gain=(dest,level=0)=>{
    const g=ctx.createGain();g.gain.value=level;g.connect(dest);return g;
  };
  const cabin=filter('lowpass',18000,.5);
  const exterior=gain(cabin,1);
  cabin.connect(ctx.destination);
  const mix=gain(exterior,0);
  const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
  const samples=noise.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  function layer(kind,type,hz,q,dest=mix){
    const osc=kind==='noise'?ctx.createBufferSource():ctx.createOscillator();
    if(kind==='noise'){osc.buffer=noise;osc.loop=true}
    else osc.type=kind;
    const tone=filter(type,hz,q),level=gain(dest);
    osc.connect(tone).connect(level);osc.start(0,Math.random());
    return {osc,tone,level:level.gain};
  }
  const exhaust=layer('sine','lowpass',420,.86),block=layer('sine','bandpass',130,1.2);
  const air=layer('noise','bandpass',700,.65),road=layer('noise','bandpass',350,.75);
  const hiss=layer('noise','highpass',2900,.65),rubber=layer('noise','bandpass',1200,6);
  const squeal=layer('sine','lowpass',2400,.5);
  const hornWave=ctx.createPeriodicWave(new Float32Array(7),Float32Array.of(0,.68,1,.41,.14,.16,.08));
  function horn(style,volume=1,at=ctx.currentTime){
    const p=motors[style]??motors.car;
    const pair=p.horn.map((hz,i)=>{
      const osc=ctx.createOscillator(),g=gain(exterior),t=at+i*.008;
      osc.setPeriodicWave(hornWave);osc.frequency.setValueAtTime(hz*.956,t);
      osc.frequency.setTargetAtTime(hz,t,.012);
      g.gain.setTargetAtTime(.082*volume,t,.012);
      osc.connect(g);osc.start(t);
      return {osc,g,t,hz};
    });
    return (time=ctx.currentTime)=>{
      for(const {osc,g,t,hz} of pair){
        const end=Math.max(time,t+.085);
        g.gain.setTargetAtTime(0,end,.033);osc.frequency.setTargetAtTime(.967*hz,end,.03);
        osc.stop(end+.19);
      }
    };
  }
  function burst(t,hz,level,decay){
    const source=ctx.createBufferSource(),g=gain(mix),tone=filter('bandpass',hz,.78);
    source.buffer=noise;source.connect(tone).connect(g);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.004);
    g.gain.exponentialRampToValueAtTime(.0001,t+decay);
    source.start(t,.47);source.stop(t+decay);
  }
  let style,release;
  function update(s,inside,pressed,t=ctx.currentTime){
    const set=(param,v,tau=.038)=>param.setTargetAtTime(v,t,tau);
    const seal=inside&&s?s.p.seal:0;
    set(cabin.frequency,seal?3000-2650*seal:18000,.086);
    set(exterior.gain,1-seal*.62,.085);
    set(mix.gain,s?1:0,.033);
    if(release&&(!pressed||style!==s?.style)){release(t);release=null}
    if(!s)return;
    const {p,rpm,load,cut,roll,slip,wet}=s;
    if(style!==s.style){
      style=s.style;
      exhaust.osc.setPeriodicWave(waves[style]??=cycle(ctx,p));
    }
    if(pressed&&!release)release=horn(style,1,t);
    const rev=rpm/p.limit,alive=s.dead?0:1,fire=rpm*p.cyl/120;
    const flutter=Math.sin(t*15)*.009*(1-load);
    set(exhaust.osc.frequency,Math.max(1,rpm/120*(1+flutter)),.019);
    set(exhaust.tone.frequency,p.tone*(210+rev*620+load*1180),.031);
    set(exhaust.level,alive*(.073+.065*rev+.123*load)*(1-.67*cut),.017);
    set(block.osc.frequency,Math.max(10,fire*.5));
    set(block.tone.frequency,Math.max(45,fire*.5));
    set(block.level,alive*(.023+load*.04+rev*.019));
    set(air.tone.frequency,360+rev*1430);
    set(air.level,alive*(.008+.043*load+.012*p.rough));
    set(road.tone.frequency,180+roll*460);
    set(road.level,roll*(.083+wet*.024));
    set(hiss.level,roll*(.009+wet*.065));
    set(rubber.level,slip*(.27-.15*wet));
    set(rubber.tone.frequency,720+slip*710+Math.sin(t*21)*65);
    set(squeal.osc.frequency,850+slip*390+Math.sin(t*36)*44);
    set(squeal.level,slip**2*.035*(1-.78*wet));
    if(s.shift)burst(t,155,.19,.16);
    if(s.pop){burst(t+.03,214,s.pop*.65,.22);burst(t+.098,405,s.pop*.22,.14)}
  }
  // Share one positional engine across nearby traffic, even on crowded streets.
  const pan=ctx.createStereoPanner?.();
  pan?.connect(exterior);
  const passing=layer('sine','lowpass',650,.65,pan??exterior);
  let passingStyle;
  function pass(record,listener,velocity,cameraRight){
    const t=ctx.currentTime;
    if(!record){
      passing.level.setTargetAtTime(0,t,.1);
      return;
    }
    const {car,style,actualSpeed}=record,p=motors[style]??motors.car;
    const dx=car.position.x-listener.x,dz=car.position.z-listener.z;
    const distance=Math.max(1,Math.hypot(dx,dz)),yaw=car.rotation.y;
    const closing=((velocity.x+actualSpeed*Math.sin(yaw))*dx+(velocity.z+actualSpeed*Math.cos(yaw))*dz)/distance;
    const doppler=343/(343-Math.max(-65,Math.min(65,closing)));
    if(passingStyle!==style){
      passingStyle=style;
      passing.osc.setPeriodicWave(waves[style]??=cycle(ctx,p));
    }
    const ratio=p.gears.find(limit=>actualSpeed<limit*.68)??p.gears.at(-1);
    const rpm=Math.max(p.idle,p.limit*actualSpeed/ratio);
    passing.osc.frequency.setTargetAtTime(doppler*rpm/120,t,.07);
    passing.level.setTargetAtTime(.088*Math.max(0,1-distance/33)**2,t,.066);
    pan?.pan.setTargetAtTime((cameraRight.x*dx+cameraRight.z*dz)/distance,t,.042);
  }
  return {update,horn,exterior,pass,cabin};
}
