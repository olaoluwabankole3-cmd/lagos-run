import {acoustics,storms} from './soundscape.mjs';
import {voiceCue} from './street-voices.js';

export function citySound(ctx,road,url){
  const beds=['street','lagoon','market','yard','night'];
  const decoded=new Map(),levels=new Map(),spoken=new Map();
  const gain=(out,value=0)=>{
    const g=ctx.createGain();g.gain.value=value;g.connect(out);return g;
  };
  const room=ctx.createBiquadFilter();
  room.frequency.value=16000;room.Q.value=-3;room.connect(road.exterior);
  const bus=gain(room);
  // Tap exterior audio before cabin filtering. Return straight to the cabin
  // filter so delayed copies never feed themselves or include the radio.
  const echo=gain(road.cabin);
  for(const [delay,level,hz] of [[.041,.32,4500],[.084,.21,2400],[.148,.13,1550],[.233,.07,950]]){
    const d=ctx.createDelay(.3),tone=ctx.createBiquadFilter();
    d.delayTime.value=delay;tone.frequency.value=hz;
    road.exterior.connect(d).connect(tone).connect(gain(echo,level));
  }
  const ready=Promise.all([...beds,'storm','voices'].map(async name=>{
    try{
      const r=await fetch(url('/ambience/'+name+'.mp3'));
      if(!r.ok)return;
      const buffer=await ctx.decodeAudioData(await r.arrayBuffer());
      decoded.set(name,buffer);
      if(!beds.includes(name))return;
      const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true;
      src.playbackRate.value=.961+Math.random()*.078;
      const level=gain(bus);levels.set(name,level);
      src.connect(level);src.start(0,Math.random()*buffer.duration);
    }catch{ /* Partial downloads should never prevent play. */ }
  }));
  const strike=storms();
  const voices=new Map();
  let next=-1,last=-1,flash=-10,muted=true;
  function play(name,at,pan,level,rate,offset=0,length){
    const source=ctx.createBufferSource(),amp=gain(bus,level),panner=ctx.createStereoPanner?.();
    source.buffer=decoded.get(name);source.playbackRate.value=rate;
    if(panner){source.connect(panner).connect(amp);panner.pan.value=pan}
    else source.connect(amp);
    source.start(at,offset,length);
    return {source,amp,panner};
  }
  function frame(time,state,axis,people,quiet){
    const now=ctx.currentTime;
    if(!state){
      if(!muted){bus.gain.setTargetAtTime(0,now,.025);echo.gain.setTargetAtTime(0,now,.04)}
      muted=true;next=-1;
      return 0;
    }
    if(time<last){next=-1;flash=-10;spoken.clear();strike(time,0)}
    last=time;
    if(time>=next){
      next=time+.115;muted=false;
      const input=state(),{x,z,indoors,rain}=input;
      const mix=acoustics(input);
      bus.gain.setTargetAtTime(mix.room*(quiet?.32:1),now,.12);
      room.frequency.setTargetAtTime(indoors?950:16000,now,.1);
      echo.gain.setTargetAtTime(mix.echo,now,.064);
      for(const [name,level] of levels)level.gain.setTargetAtTime(mix[name],now,.41);
      const bolt=strike(time,rain);
      if(bolt&&decoded.has('storm')){
        flash=time;
        play('storm',now+bolt.delay,bolt.pan,bolt.level,bolt.rate);
      }
      if(!quiet&&decoded.has('voices')){
        for(const p of people){
          if(p.reacting||p.riding||!p.mind||!p.avatar.visible)continue;
          const dx=p.avatar.position.x-x,dz=p.avatar.position.z-z;
          if(dx*dx+dz*dz>225)continue;
          const lane=p.role==='customer'||p.role==='vendor'?'stall':'street';
          if(voices.has(lane))continue;
          const cue=voiceCue(p);
          if(!cue||spoken.get(cue)>time)continue;
          const sound=play('voices',now,0,0,1,cue[0],cue[1]);
          spoken.set(cue,time+18);
          voices.set(lane,{...sound,p,cue,scripted:!!p.mind.line});
          sound.source.onended=()=>voices.delete(lane);
        }
      }
      for(const {p,panner,amp,scripted,cue} of voices.values()){
        const dx=p.avatar.position.x-x,dz=p.avatar.position.z-z,d=Math.hypot(dx,dz);
        panner?.pan.setTargetAtTime((dx*axis.x+dz*axis.z)/Math.max(d,1),now,.052);
        const interrupted=scripted&&voiceCue(p)!==cue;
        amp.gain.setTargetAtTime(quiet||interrupted||p.reacting||p.riding?0:.73*Math.max(0,1-d/16)/(1+.16*d),now,.019);
      }
    }
    return Math.exp(-Math.max(0,time-flash)*7)*.24;
  }
  return {ready,frame,decoded};
}
