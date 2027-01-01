// Temporary audition track. Piper en_US Bryce medium, public domain training data.
// Each cue is an audio sample offset in seconds and its aligned IPA sound.
export const raceLine='You took bets before the race. Now you want the only recording. That costs extra.';
const sounds=[[0.0, "^"], [0.139, "j"], [0.197, "u"], [0.244, "ː"], [0.279, " "], [0.348, "t"], [0.383, "ˈ"], [0.43, "ʊ"], [0.476, "k"], [0.546, " "], [0.662, "b"], [0.731, "ˈ"], [0.801, "ɛ"], [0.882, "t"], [0.929, "s"], [1.033, " "], [1.207, "b"], [1.3, "ɪ"], [1.347, "f"], [1.451, "ˌ"], [1.533, "ɔ"], [1.591, "ː"], [1.637, " "], [1.695, "ð"], [1.73, "ə"], [1.776, " "], [1.834, "ɹ"], [1.881, "ˈ"], [1.95, "e"], [2.032, "ɪ"], [2.113, "s"], [2.276, "."], [2.392, "$"], [2.45, "_"], [2.61, "^"], [2.703, "n"], [2.784, "ˈ"], [2.888, "a"], [2.981, "ʊ"], [3.062, " "], [3.144, "j"], [3.213, "u"], [3.237, "ː"], [3.271, " "], [3.33, "w"], [3.376, "ˈ"], [3.434, "ɒ"], [3.492, "n"], [3.527, "t"], [3.608, " "], [3.724, "ð"], [3.782, "ɪ"], [3.84, "ʲ"], [3.91, " "], [3.98, "ˈ"], [4.026, "ə"], [4.096, "ʊ"], [4.165, "n"], [4.223, "l"], [4.316, "i"], [4.374, " "], [4.467, "ɹ"], [4.549, "ɪ"], [4.63, "k"], [4.7, "ˈ"], [4.758, "ɔ"], [4.827, "ː"], [4.885, "d"], [4.955, "ɪ"], [5.013, "ŋ"], [5.106, "."], [5.176, "$"], [5.21, "_"], [5.37, "^"], [5.533, "ð"], [5.626, "a"], [5.719, "t"], [5.812, " "], [5.928, "k"], [5.997, "ˈ"], [6.079, "ɒ"], [6.125, "s"], [6.195, "t"], [6.264, "s"], [6.357, " "], [6.473, "ˈ"], [6.531, "ɛ"], [6.601, "k"], [6.636, "s"], [6.694, "t"], [6.798, "ɹ"], [6.914, "ə"], [6.973, "."], [7.077, "$"]];
const smooth=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
const rest=[0,0,0,0];
// Jaw opening, lip rounding, width and visible upper teeth.
function shape(sound){
  if('bmp'.includes(sound))return rest;
  if('uʊw'.includes(sound))return [.36,.9,-.9,.05];
  if('ɔɒ'.includes(sound))return [.79,.78,-.56,.24];
  if('aæ'.includes(sound))return [1,.04,.35,.53];
  if('iɪjeɛ'.includes(sound))return ['eɛ'.includes(sound)?.61:.34,0,.9,.88];
  if('fv'.includes(sound))return [.14,0,.28,1];
  if('stð'.includes(sound))return [.23,.04,.45,.96];
  if('ɹ'.includes(sound))return [.29,.53,-.38,.15];
  if('ə'.includes(sound))return [.52,.18,.06,.39];
  if('ndlkŋ'.includes(sound))return [.34,.05,.14,.55];
  return rest;
}
const keys=sounds.filter(([,s])=>!'ˈˌʲː'.includes(s)).map(([t,s],i,list)=>{
  // Centre each target inside its sound, slightly ahead of the audible peak.
  const next=list[i+1]?.[0]??7.123;
  // Carry part of the previous shape through short word boundaries.
  // Silence before a bilabial must still allow a full seal.
  if(s===' '&&next-t<.16&&!['b','m','p'].includes(list[i+1]?.[1])){
    const before=shape(list[i-1][1]),after=shape(list[i+1][1]);
    return [t+(next-t)*.42,before.map((v,j)=>(v*.55+after[j]*.45)*(j===0?.54:.72))];
  }
  return [t+Math.min(.064,(next-t)*.5),shape(s)];
});
export function mouthAt(t,out){
  sampleKeys(keys,t+.035,out);
}
// Subtitle-only performances use a compact pronunciation approximation. Keep
// recorded dialogue on its own audio clock, including when playback stalls.
const phones={sh:'s',ch:'s',th:'ð',ph:'f',ng:'ŋ',oo:'u',ou:'aʊ',ow:'aʊ',ee:'i',
  ea:'i',ay:'e',ai:'e',oa:'ɔ',oi:'ɔɪ',oy:'ɔɪ',qu:'kw',ck:'k',er:'əɹ',
  a:'æ',e:'ɛ',i:'ɪ',o:'ɒ',u:'ʊ',r:'ɹ',y:'j',c:'k',g:'k',z:'s',x:'ks',d:'d',h:'ə'};
const common={the:'ðə',you:'ju',your:'jɔɹ',to:'tu',i:'aɪ',a:'ə',my:'maɪ',of:'əv',
  are:'aɹ',have:'hæv',one:'wən',we:'wi',me:'mi',do:'du',who:'hu',they:'ðe',is:'ɪs',
  now:'naʊ',know:'nɔ',come:'kəm',for:'fɔɹ',lagos:'lekɒs',time:'taɪm',no:'nɔ'};
function pronunciation(word){
  if(Object.hasOwn(common,word))return common[word];
  let result='';
  for(let i=0;i<word.length;i++){
    const pair=phones[word.slice(i,i+2)];
    if(i+1<word.length&&pair){result+=pair;i++;continue}
    const c=word[i];
    if((c==='e'&&i===word.length-1&&word.length>3)||c===word[i-1])continue;
    result+=phones[c]??c;
  }
  return result;
}
export function subtitleTrack(text,tone=''){
  const words=text.toLowerCase().normalize('NFD').replace(/\p{M}|['’]/gu,'')
    .replace(/₦\s*(\d+)/g,'$1 naira').replace(/\d/g,n=>'zero one two three four five six seven eight nine'.split(' ')[n])
    .match(/[a-z]+|[,;:.!?…]/g)??[];
  const poses=[[0,rest]],beats=[];
  let t=.095;
  for(const word of words){
    if(!/[a-z]/.test(word)){
      poses.push([t+.045,rest]);t+=/[,;:]/.test(word)?.17:.32;
      poses.push([t,rest]);continue;
    }
    let stressed=false;
    for(const sound of pronunciation(word)){
      const vowel='aæeɛiɪɒɔuʊə'.includes(sound);
      const duration=vowel?(stressed?.094:.125):'bmp'.includes(sound)?.088:.063;
      if(vowel&&!stressed){beats.push(t+.055);stressed=true}
      const pose=shape(sound);
      poses.push([t+duration*.38,pose]);
      if('bmp'.includes(sound))poses.push([t+duration*.82,rest]);
      t+=duration;
    }
    t+=.037;
  }
  poses.push([t+.04,rest]);
  const wary=tone==='Wary'||/crash|wrong|watch|stop|space|running|worry|careful/i.test(text);
  const warm=!wary&&(tone==='Trusted'||/thank|welcome|good|great|happy|friend|!|here you go/i.test(text));
  return {time:0,duration:t+.25,wary,warm,question:text.includes('?'),beats,
    sample(time,out){sampleKeys(poses,time+.024,out)}};
}
function sampleKeys(list,time,out){
  let lo=0,hi=list.length-1;
  while(hi-lo>1){
    const mid=(lo+hi)>>1;
    if(list[mid][0]<=time)lo=mid;else hi=mid;
  }
  const [start,a]=list[lo],[end,b]=list[hi];
  const f=smooth(.5+(time-(start+end)*.5)/Math.min(.125,end-start));
  for(let j=0;j<4;j++)out[j]=a[j]+(b[j]-a[j])*f;
}
// Keep live actor references out of cloneable Three.js userData.
const partners=new WeakMap();
export const socialCue=actor=>partners.get(actor);
export function exchange(actor,listener,text,tone='',action='',audience=[]){
  const face=actor?.userData.face,other=listener?.userData.face;
  const track=subtitleTrack(text,tone);
  const recording=action==='recording'?face?.track:null;
  if(recording){
    track.beats=[.19,.46,.82,1.3,1.55,1.96,2.9,3.2,3.45,4.06,4.36,4.79,5.64,6.08,6.54];
    track.duration=7.13;
  }
  track.greeting=action==='greeting';
  track.direction=/\b(look for|follow|behind|beside|near|road|bridge|street|go to)\b/i.test(text);
  track.side=text.length%2?1:-1;
  if(track.greeting)track.duration=Math.max(2.1,track.duration);
  if(face&&!recording)face.track=track;
  if(other)other.listening=track;
  if(face&&other){
    partners.set(actor,{peer:listener,track,speaking:true});
    partners.set(listener,{peer:actor,track,speaking:false});
  }
  for(const witness of audience){
    if(!witness.userData.face)continue;
    witness.userData.face.listening=track;
    partners.set(witness,{peer:actor,track,speaking:false});
  }
  let stopped=false;
  return {track,tick(dt){
    if(stopped)return;
    track.time=recording?recording.time:track.time+dt;
    if(track.time>=track.duration||(recording&&face.track!==recording))this.stop();
  },stop(){
    stopped=true;
    if(face?.track===track){face.track=null;face.mouth.value.fill(0)}
    if(other?.listening===track)other.listening=null;
    for(const witness of audience){
      if(witness.userData.face?.listening===track)witness.userData.face.listening=null;
    }
    for(const who of [actor,listener,...audience])if(partners.get(who)?.track===track)partners.delete(who);
  }};
}
export function performance(actor){
  const face=actor.userData.face;
  if(!face)return null;
  const audio=new Audio('/tare-race.mp3');
  let silent=false,elapsed=0,stopped=false;
  const track={get time(){return silent?elapsed:audio.currentTime}};
  const clear=()=>{if(face.track===track){face.track=null;face.mouth.value.fill(0)}};
  const stop=()=>{stopped=true;audio.pause();clear()};
  const fallback=()=>{if(!stopped)silent=true};
  audio.onerror=fallback;
  audio.onended=stop;
  audio.play().catch(fallback);
  face.track=track;
  return {stop,audio,get silent(){return silent},get done(){return stopped},
    tick(dt){if(silent&&!stopped&&(elapsed+=dt)>7.13)stop()}};
}
// A fast sweep down, a short seal, then a slower opening. Timings are
// deterministic for replay, with different intervals for each person.
export function blinkAt(clock,seed=0){
  const period=10.4+.46*Math.sin(seed*4.21);
  const phase=((clock+seed*.63)%period+period)%period;
  function stroke(start,amplitude=1){
    const t=phase-start;
    if(t<0||t>.225)return 0;
    return amplitude*smooth(t/.064)*(1-smooth((t-.108)/.117));
  }
  const pair=5.23+.42*Math.cos(seed*3.54);
  return stroke(1.62+.32*Math.sin(seed))+stroke(pair)+
    (Math.cos(seed*5)>.4?stroke(pair+.324,.86):0)+stroke(8.93+.27*Math.sin(seed*2.31));
}
export function streetExpression(activity){
  switch(activity){
    case 'dodge':case 'flee':return 'Alert';
    case 'reporting':case 'watch':return 'Focus';
    case 'looking':case 'avoiding':return 'Doubt';
    case 'recognising':return 'Smile';
    default:return 'Natural';
  }
}
export function facialRig(){
  const mouth={value:new Float32Array(4)},mood={value:new Float32Array(4)},gaze={value:new Float32Array(2)};
  let clock=0,settling=0,breathing=false,alarm=0;
  return {mouth,mood,gaze,seed:0,lid:{value:0},cloth:{value:new Float32Array(3)},marks:{value:new Float32Array(4)},nod:0,expression:'Natural',track:null,
    update(dt,speed,turn,blink,body){
      const pain=body?.pain??0,shock=body?.flinch??0,side=body?.impactSide??1;
      const tired=body?.fatigue??0;
      if(body)this.marks.value.set(body.marks);
      if(!this.track&&breathing){mouth.value.fill(0);breathing=false;}
      clock+=dt;
      if(this.track||this.listening||this.expression!=='Natural'||speed>3||pain||tired||shock>.002)settling=1.1;
      else if(this.background&&settling<=0){
        // No speech scan on idle extras. Keep a little life between exchanges.
        const breath=Math.sin(clock*1.64+this.seed);
        mood.value[0]=.07*breath;
        mood.value[1]=.048*Math.sin(clock*.85+this.seed);
        mood.value[2]=.046*breath;
        mood.value[3]=.03-.022*breath;
        gaze.value[0]=.0004*breath;
        gaze.value[1]=-.00023*breath;
        this.nod=0;
        return blink;
      }
      else settling-=dt;
      const line=this.track?.sample?this.track:null;
      const listening=!this.track&&this.listening;
      const t=line?null:this.track?.time;
      if(line)line.sample(line.time,mouth.value);
      if(t!=null)mouthAt(t,mouth.value);
      const focus=this.expression==='Focus'||speed>3;
      const happy=this.expression==='Smile',doubt=this.expression==='Doubt';
      const beat=(at,d)=>Math.exp(-(((t-at)/d)**2));
      let brow=t!=null?.73*beat(.83,.24)+.94*beat(2.9,.33)-.78*beat(5.96,.46):doubt?.86:focus?-.68:happy?.48:.09*Math.sin(clock*1.55);
      let smile=t!=null?.29*beat(6.55,.35)-.22:doubt?-.29:happy?1:focus?-.25:0;
      let asym=doubt?1:t!=null?.76*beat(3.72,.94):.06;
      let squint=happy?.4:focus?.45:t!=null?.51*beat(5.96,.61):0;
      let nod=0,lookX=0,lookY=0;
      if(line||listening){
        const cue=line||listening,at=cue.time;
        const pulse=(center,width)=>Math.exp(-(((at-center)/width)**2));
        const question=cue.question?pulse(cue.duration-.47,.34):0;
        let accent=0;
        for(let i=0;i<cue.beats.length;i+=3)accent+=pulse(cue.beats[i],.155);
        brow=(cue.wary?-.55:cue.warm?.18:.04)+.35*accent+.58*question;
        smile=cue.wary?-.42:cue.warm?.68:.06;
        asym=.35*question+.16*accent;
        squint=cue.wary?.37:cue.warm?.24:.04;
        nod=.034*accent-.041*question;
        const bias=Math.sin(this.seed*3.12),shift=.085*bias;
        const reply=smooth((at-.08-shift)/.29);
        const listenMouth=pulse(.61+shift,.19)+.79*pulse(2.02+shift,.24);
        if(listening){
          brow*=.68;smile*=.57*reply;
          nod=.054*pulse(.81+shift,.18)-.022*pulse(1.07+shift,.19);
          lookY=-.00192*listenMouth;
          lookX=.14-.31*pulse(1.27+shift,.26);
        }else{
          lookX=-.12+.27*pulse(.86+shift,.22)+.33*pulse(2.44,.19);
          lookY=-.0014*pulse(1.43,.15);
          smile*=.82+.18*pulse(.56,.25);
        }
        asym+=bias*(.11+.1*accent);
        // A listener can blink in the short pause following the speaker's emphasis.
        if(listening&&cue.duration>1.35)blink=Math.max(blink,blinkAt(at+.56-shift));
        squint*=.89+.11*reply;
      }
      // Near misses interrupt a greeting. Release tension over several
      // frames after the turn, without interrupting an active voice track.
      const startled=this.expression==='Alert';
      alarm+=((startled?1:0)-alarm)*(1-Math.exp(-dt*(startled?23:6)));
      if(alarm>.002){
        brow+=(.91-brow)*alarm;
        smile+=(-.42-smile)*alarm;
        squint*=1-alarm;
        nod-=.053*alarm;
        if(!this.track){
          mouth.value[0]=.25*alarm;
          mouth.value[2]=.18*alarm;
          breathing=true;
        }
      }
      // Preserve speech visemes. Idle exhales part the lips after a wince.
      if(pain||tired||shock>.002){
        brow-=.97*pain+.23*tired;
        smile=smile*(1-pain)-.79*pain-.16*tired;
        squint=Math.max(squint,.88*pain+.13*tired);
        asym+=side*.59*pain;
        nod+=.054*tired+.068*pain-.095*shock;
        if(!this.track){
          mouth.value[0]=Math.min(.54,.38*shock+.12*pain+.31*tired*(1-body.air));
          mouth.value[2]=.56*pain;
          mouth.value[3]=.64*pain;
          breathing=true;
        }
      }
      this.nod+=(nod-this.nod)*(1-Math.exp(-dt*13));
      const f=1-Math.exp(-dt*10),m=mood.value;
      m[0]+=(brow-m[0])*f;
      m[1]+=(smile-m[1])*(1-Math.exp(-dt*8.8));
      m[2]+=(asym-m[2])*f;
      m[3]+=(squint-m[3])*(1-Math.exp(-dt*14));
      const phase=(clock+this.seed)%6.3,look=(line||listening) ? lookX:t!=null?(.25-.53*beat(2.48,.26)):phase<1.8?.02:phase<2.38?-.59:phase<4.6?.12:phase<5.3?.66:.04;
      const g=gaze.value,rate=1-Math.exp(-dt*33);
      g[0]+=(Math.max(-1,Math.min(1,look+turn*.62))*.0042-g[0])*rate;
      g[1]+=((line||listening?lookY:t!=null?-.0016*beat(2.51,.3):phase>4.6&&phase<5.3?-.0015:0)-g[1])*rate;
      return Math.max(blink,.105*m[3],Math.min(1,3.6*shock+.16*pain));
    }};
}
