// Simulated Lagos registrations. The vehicle keeps its number when the driver changes.
export function registration(group,index){
  const prefix={personal:'EKO',traffic:'KJA',patrol:'NPF'}[group];
  return prefix+' '+String(101+index%899).padStart(3,'0')+' '+String.fromCharCode(65+Math.floor(index/899)%26)+'L';
}

// Accumulate a readable run of observations, not a single proximity hit.
export function reader(){
  let plate='',exposure=0,miss=0;
  return ({id,range,height,alignment,visible,speed},dt)=>{
    if(id!==plate){plate=id;exposure=miss=0}
    if(!id||range>28||height>1.7||alignment<.56||!visible){
      miss+=dt;if(miss>.16)exposure=0;
      return false;
    }
    miss=0;exposure+=dt;
    return exposure>=(speed>27?.24:.16);
  };
}

export function screening(){
  const file=new Map(),passes=new Map();
  let read=reader(),stop=null,readingSite;
  function report(id,now){file.set(id,now+180)}
  function clear(){stop=null;read=reader()}
  function reset(){clear();file.clear();passes.clear()}
  function scan(data,dt){
    const {id,site,now,speed,range,damage,departing}=data;
    if(site!==readingSite||(stop&&stop.id!==id))clear();
    readingSite=site;
    const key=id+'@'+site;
    const hit=file.get(id)>now;
    if(!stop){
      if(!read(data,dt)||(!hit&&speed<=16.67&&passes.get(key)>now))return;
      stop={id,site,peak:0,reason:'',warned:0,retreat:0,min:range};
    }
    const s=stop;
    s.min=Math.min(s.min,range);
    if(data.visible&&range<29&&data.height<=1.7){
      const previous=s.reason;
      s.peak=Math.max(s.peak,speed);
      if(hit)s.reason='Reported stolen';
      else if(s.peak>16.67)s.reason='Speed check';
      else if(damage>.38)s.reason='Visible damage';
      if(previous!==s.reason)s.warned=0;
    }
    // Reversing to line up or ordinary braking is not flight.
    s.retreat=departing&&speed>5&&range>s.min+3?s.retreat+dt:0;
    if(s.reason)s.warned+=dt;
    // Keep a braking window at normal speeds. A vehicle already observed
    // crossing the entire zone at high speed cannot outrun a fixed timer.
    const passedAtSpeed=s.peak>27&&range>29&&speed>27&&s.min<9;
    if(s.reason&&s.reason!=='Visible damage'&&(s.warned>1.25||passedAtSpeed)&&s.retreat>.28&&range>s.min+10){
      s.dispatch=true;
    }else if((range>34&&!s.reason)||range>52)clear();
    return stop;
  }
  function close(now){
    if(stop)passes.set(stop.id+'@'+stop.site,now+45);
    clear();
  }
  return {scan,report,clear,close,reset,get current(){return stop}};
}

// The officer has to reach each inspection point before the next action.
export function inspection({reason,unauthorised=false,damage=0}){
  const flagged=reason==='Reported stolen'||unauthorised;
  const search=flagged||damage>.38||reason==='Speed check';
  const s={phase:'approach',elapsed:0,reason,search};
  function change(phase){s.phase=phase;s.elapsed=0}
  function action(){
    if(s.phase==='papers')change('verify');
    else if(s.phase==='consent')change('rear');
    else if(s.phase==='cleared')change('leave');
    else if(s.phase==='detained')change('surrender');
  }
  function advance(dt,atPoint){
    if(!atPoint)return;
    s.elapsed+=dt;
    switch(s.phase){
      case 'approach':if(s.elapsed>.45)change('papers');break;
      case 'verify':if(s.elapsed>2.3)change(search?'consent':'cleared');break;
      case 'rear':if(s.elapsed>1.65)change('cabin');break;
      case 'cabin':if(s.elapsed>3.1)change('return');break;
      case 'return':if(s.elapsed>.55)change(flagged?'detained':'cleared');break;
    }
  }
  function abandon(){
    return !['cleared','leave'].includes(s.phase)&&(flagged||reason==='Speed check');
  }
  return {s,advance,action,abandon};
}
