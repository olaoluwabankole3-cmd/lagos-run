// The same island ledger holds narrative progress, property and all payouts.
const beats={
  call:['fola','Meet Fola behind Quay Bank'],
  lead:['efe','Find Efe behind Ayo Adire'],
  mix:['studio','Restore the race recording'],
  deal:['fola','Bring the master tape to Fola'],
  air:['efe','Give Efe the tape to broadcast']
};
export const palettes=[
  ['Lagoon',0x0e726c,0xf1bb68],['Palm wine',0x992f42,0xeaaa59],['Midnight',0x27366c,0x74c3bb]
];
export function readAir(raw={},unlocked){
  const stage=unlocked&&(Object.hasOwn(beats,raw?.stage)||raw?.stage==='done')?raw.stage:'call';
  const partner=stage==='done'&&raw?.partner==='efe'?'efe':stage==='done'?'fola':null;
  const owned=!!partner&&raw?.owned===true;
  return {stage,active:!!unlocked&&!partner&&raw?.active===true,partner,
    asked:!!unlocked&&raw?.asked===true,owned,spawn:owned&&raw?.spawn===true,
    palette:owned&&Number.isInteger(raw?.palette)&&palettes[raw.palette]?raw.palette:0,
    jobs:partner&&Number.isSafeInteger(raw?.jobs)&&raw.jobs>0?raw.jobs:0};
}
export const priceOfFlat=a=>a.partner==='efe'?650:850;
export const runFee=a=>100+10*Math.min(5,a.jobs);
export const runLimit=28;
export function airQuest(a,run){
  if(run)return [run.to,'Last dispatch','Deliver the reel · '+Math.ceil(run.left)+' s left'];
  if(a.active){
    const [id,text]=beats[a.stage];
    return [id,'Dead Air',text];
  }
}
export function airAction(a,key,site,{unlocked,cash,option,run}){
  const fail=message=>({ok:false,message});
  const ok=(message,delta=0,rep=0)=>({ok:true,message,delta,rep});
  if(!unlocked)return fail('Finish Opening night first.');
  if(key==='track'&&!a.partner){a.active=true;return ok('Follow the signal.');}
  if(key==='pause'){a.active=false;return ok('Story paused.');}
  if(a.partner){
    if(site==='flat'&&key==='buyFlat'&&!a.owned){
      const price=priceOfFlat(a);
      if(price>cash)return fail('You need ₦'+(price-cash)+' more. Ask your contact about courier work.');
      a.owned=true;
      return ok('The door is open. Step inside to furnish your home.',-price);
    }
    if(site==='inside'&&a.owned){
      if(key==='paintHome'&&Number.isInteger(option)&&palettes[option]){
        a.palette=option;return ok(palettes[option][0]+' textiles fitted.');
      }
      if(key==='spawn'){
        a.spawn=!a.spawn;return ok(a.spawn?'You’ll wake up here next time.':'Back to your mission checkpoint.');
      }
      if(key==='rest')return ok('You slept for eight hours. Stamina restored.');
    }
    if(key==='dispatch'&&site===a.partner&&!run)return ok('The last reel is ready.');
    if(key==='finishRun'&&run?.left>0&&site===run.to&&site==='studio'){
      const fee=runFee(a);
      a.jobs++;run.left=0;
      return ok('Reel delivered · ₦'+fee,fee,1);
    }
    return fail('That job is no longer available.');
  }
  if(a.active&&key==='reroute'&&['air','deal'].includes(a.stage)&&['studio','fola','efe'].includes(site)){
    a.stage=a.stage==='deal'?'air':'deal';return ok('New handover arranged.');
  }
  if(!a.active||site!==beats[a.stage][0])return fail('Track Dead Air and meet your contact.');
  if(a.stage==='call'&&key==='takeJob'){
    a.asked=option===true;a.stage='lead';return ok('Efe is on the east side.');
  }
  if(a.stage==='lead'&&key==='getReel'){a.stage='mix';return ok('Take the reel to the mixing desk.');}
  if(a.stage==='mix'&&key==='restore'&&Array.isArray(option)&&option.length===3&&
    option[0]===2&&option[1]===0&&option[2]===1){
    a.stage='deal';return ok('The tape is clear.');
  }
  if(['air','deal'].includes(a.stage)){
    if(key==='handover'){
      a.partner=site;a.stage='done';a.active=false;
      return site==='efe'?ok('Race result overturned. Efe gets you a discount on the flat.',700,7):
        ok('The betting ring keeps its secret. Fola offers you more work.',a.asked?1000:900,-5);
    }
  }
  return fail('Check the reel order and try again.');
}
