import {openAt,venues} from './quay.mjs';

export const finishes=[
  {name:'Palm',ink:'#0d6557'}, {name:'Indigo',ink:'#264da3'}, {name:'Hibiscus',ink:'#b02e49'}
];
export const stories={
  invite:['bank','The second copy','Meet Nneka at Quay Bank'],
  slip:['catch','The second copy','Ask Kunle for his delivery slip'],
  appeal:['kitchen','The second copy','Show Sade the second receipt'],
  file:['bank','The second copy','Settle the account with Nneka'],
  cloth:['cloth','Opening night','Print an awning with Ayo'],
  menu:['kitchen','Opening night','Collect Sade’s opening menu'],
  launch:['stall','Opening night','Open the stall beside the ferry']
};
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const rank=n=>Math.min(5,count(n));
export function readQuayStory(saved,orders){
  const stage=Object.hasOwn(stories,saved?.stage)||saved?.stage==='done'?saved.stage:'invite';
  return {stage,active:stage!=='done'&&saved?.active===true,
    choice:['share','quiet'].includes(saved?.choice)?saved.choice:null,
    ties:{sade:rank(saved?.ties?.sade??orders),kunle:rank(saved?.ties?.kunle),ayo:rank(saved?.ties?.ayo),nneka:rank(saved?.ties?.nneka)},
    owned:stage==='done'&&saved?.owned===true,finish:finishes[count(saved?.finish)]?count(saved?.finish):0,
    till:count(saved?.till),prints:count(saved?.prints),perfect:count(saved?.perfect),total:count(saved?.total)};
}
export const stallPrice=s=>650-(s.ties.sade>=3?100:0)-(s.ties.nneka>=2?50:0);
export function sales(s){
  if(s.owned)s.till+=50+5*s.ties.kunle;
}
export function recordCatch(s){
  s.ties.sade=rank(s.ties.sade+1);
  s.ties.kunle=rank(s.ties.kunle+1);
  sales(s);
}
// All story transitions are committed in the same save as the wallet.
export function actAtQuay(s,action,site,{orders,cash,minute,score=0,finish}){
  const no=message=>({ok:false,message});
  const ok=(message,delta=0,rep=0)=>({ok:true,message,delta,rep});
  const store=venues.find(v=>v.id===site);
  if(store&&!openAt(store,minute))return no('The shop is closed.');
  const trust=(name,n)=>s.ties[name]=rank(s.ties[name]+n);
  if(action==='track'&&orders&&s.stage!=='done'){
    s.active=true;return ok('Follow the gold marker.');
  }
  if(action==='hold'){s.active=false;return ok('Your place is saved.');}
  if(site==='cloth'&&action==='print'){
    if(!Number.isInteger(score)||score<3||score>5)return no('Match at least three motifs. Try again.');
    s.prints++;if(score===5)s.perfect++;
    const reward=score*20+(s.ties.ayo>=3?30:0);
    trust('ayo',1);sales(s);
    const story=s.active&&s.stage==='cloth';
    if(story)s.stage='menu';
    return ok(score+'/5 · ₦'+reward+' earned. '+(story?'Awning ready. See Sade for the menu.':'Ayo saved your work.'),reward,score===5?2:1);
  }
  if(site==='stall'&&s.stage==='done'){
    if(!s.owned&&action==='buyStall'){
      const price=stallPrice(s);
      if(cash<price)return no('You need ₦'+(price-cash)+' more. Work with Ayo or Sade.');
      s.owned=true;return ok('The stall is yours. Pick an awning colour.',-price,3);
    }
    if(s.owned&&action==='paint'&&Number.isInteger(finish)&&finishes[finish]){
      s.finish=finish;return ok('Awning changed to '+finishes[finish].name+'.');
    }
    if(s.owned&&action==='collectSales'&&s.till>0){
      const amount=s.till;s.till=0;s.total+=amount;
      return ok('₦'+amount+' moved to your wallet.',amount);
    }
  }
  if(!s.active||!orders||stories[s.stage]?.[0]!==site)return no('Follow the marker to your next stop.');
  switch(s.stage){
    case 'invite':
      if(action!=='ledger')break;
      s.stage='slip';return ok('Nneka marked Kunle’s stall on your map.');
    case 'slip':
      if(action!=='receipt')break;
      s.stage='appeal';trust('kunle',1);return ok('You found both copies. Show Sade.');
    case 'appeal':
      if(!['share','quiet'].includes(action))break;
      s.choice=action;s.stage='file';
      if(action==='share'){
        trust('sade',2);trust('kunle',1);
        return ok('Sade signed the correction. Return to Quay Bank.',0,4);
      }
      trust('sade',-1);
      return ok('Sade agreed to a private settlement. Return to Quay Bank.',0,-4);
    case 'file':{
      if(action!=='settle')break;
      s.stage='cloth';
      const open=s.choice==='share',fee=open?250:400;
      trust('nneka',open?2:1);
      return ok('The second copy complete · ₦'+fee+'. Ayo needs you at the dye shop.',fee,2);
    }
    case 'menu':
      if(action!=='menu')break;
      s.stage='launch';trust('sade',1);
      return ok('Menu packed. Take it to the striped stall west of the jetty.');
    case 'launch':
      if(action!=='launch')break;
      s.stage='done';s.active=false;
      return ok('Opening night complete · ₦300. The stall is now for sale.',300,4);
  }
  return no('That step is already complete.');
}
