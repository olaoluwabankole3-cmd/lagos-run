import {exchange} from './face.mjs';

const traits=['outgoing','reserved','direct','caring'];
export function personality(p){
  const fixed={Kemi:'direct',Obi:'outgoing',Funmi:'caring','Iya Bola':'caring',Nneka:'reserved'};
  if(Object.hasOwn(fixed,p.name))return fixed[p.name];
  let seed=17;
  for(const c of String(p.socialId??p.name))seed=(seed*31+c.charCodeAt(0))>>>0;
  return traits[seed%4];
}
const pos=p=>p.avatar.position;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const danger=(p,t)=>p.reacting||p.riding||p.mind.incident?.until>t||p.mind.evade>t||p.mind.reporting>t;
const dispute=[
 ['Obi, you left me at the jetty yesterday.',0,'Wary'],
 ['Kemi, I rang you twice. You didn’t pick up.',1,'Wary'],
 ['Easy, both of you. Her phone was dead.',2],
 ['You could have waited five minutes.',0,'Wary']
];
const repair=[
 ['Kemi, I should’ve waited. I’m sorry.',1],
 ['I was stranded, Obi. Just wait next time.',0],
 ['I will. We’ll go together today.',1,'Trusted'],
 ['Good. We can still catch the next ferry.',2,'Trusted']
];
const settled=[
 ['Obi, have you got the tickets?',0],
 ['All three. Nobody’s getting left behind!',1,'Trusted'],
 ['Now that’s more like it.',2,'Trusted']
];

// A completed exchange changes the relationship. Walking away mid-sentence
// must never manufacture a friendship or resolve a dispute.
export function friendships(storage,random=Math.random){
  let ledger,key,active,nextScan,locals,trio;
  const cooldown=new Map();
  function save(){try{storage.setItem(key,JSON.stringify(ledger))}catch{}}
  function pair(a,b){return [a.socialId,b.socialId].sort().join('|')}
  function relation(a,b){
    const value=ledger[pair(a,b)];
    return Number.isInteger(value)&&value>=-1&&value<=8?value:0;
  }
  function change(a,b,score){
    ledger[pair(a,b)]=score;
    save();
  }
  function end(t){
    if(!active)return;
    active.motion?.stop();
    for(const p of active.people){
      p.mind.encounter=null;p.mind.line=null;p.mind.think=0;
      cooldown.set(p,t+24+random()*22);
    }
    active=null;
  }
  function reset(){end(0);cooldown.clear();nextScan=0}
  function connect(crowd,group,lead){
    reset();trio=group??[];
    locals=crowd.filter(p=>p.socialId&&p.role==='resident'&&!p.young&&!p.waiting&&!trio.includes(p));
    for(const p of crowd)p.trait=personality(p);
    key='lagos-run:friendships:1:'+lead;
    ledger={};
    try{
      const data=JSON.parse(storage.getItem(key));
      if(data&&typeof data==='object'&&!Array.isArray(data))ledger=data;
    }catch{}
  }
  function story(fallback){
    if(trio.length!==3)return fallback;
    const n=relation(trio[0],trio[1]);
    if(n===0)return dispute;
    if(n===-1)return repair;
    if(n===1)return settled;
    return fallback;
  }
  function finish(lines){
    if(trio.length!==3)return;
    const [a,b,c]=trio;
    change(a,b,lines===dispute?-1:lines===repair?1:Math.min(8,relation(a,b)+1));
    if(lines===repair||lines===settled)change(a,c,2);
  }
  function canHelp(p){return trio.slice(0,2).includes(p)&&relation(trio[0],trio[1])===-1}
  function help(p){
    if(!canHelp(p))return;
    change(trio[0],trio[1],1);
    p.bond?.support();
    return p===trio[0]?'You’re right. He did try to reach me. I’ll talk to him.':
      'Fair enough. I should’ve waited for her. Thanks for hearing me out.';
  }
  function recall(p){
    if(canHelp(p))return p===trio[0]?'Obi left me at the jetty. I had to find my own way home.':
      'Kemi thinks I left her behind on purpose. I couldn’t reach her.';
    if(!locals.includes(p)||p.bond?.state.visits%2)return;
    const friend=locals.find(q=>p!==q&&relation(p,q)>=2&&gap(pos(p),pos(q))<9);
    if(friend)return 'You know '+friend.name+'? We always seem to meet along this road.';
  }
  function begin(a,b,t,close){
    const score=relation(a,b);
    const worried=[a,b].find(p=>p.mind.incident?.until>t-15);
    const clash=!worried&&close&&score>=0&&score<2&&[a,b].some(p=>p.trait==='direct');
    let lines;
    if(worried)lines=['Are you all right?','Just a scare. Let’s stay off the road.'];
    else if(score<0)lines=['About earlier… I was in a hurry. Sorry.','No wahala. We’re good.'];
    else if(clash)lines=['Ah! Give me space, abeg.','I’m walking here too!','Let me pass first.'];
    else if(score>=4){
      const topics=[
        ['How’s your mum doing?','Much better. She asked after you.','Tell her I’ll come by on Sunday.'],
        ['You still play on Thursdays?','Every week. Bring your boots!'],
        ['You ate already?','No, let’s get some rice. My treat.']
      ];
      lines=topics[Math.floor(random()*topics.length)];
    }
    else if(score>=2)lines=score%2?['How did that interview go?','They called me back!','I knew you’d get it!']:
      ['My friend! How far?','I’ve got an interview. Wish me luck!','You’ve got this.'];
    else if(score===1)lines=['We met here the other day, abi?','Yes! Good to see you again.'];
    else lines=a.trait==='caring'?['You look tired. Long day?','Since five this morning. I need a seat.']:
      ['Is the road to CMS clear?','It’s moving now. Try the next turn.'];
    active={people:[a,b],approach:gap(pos(a),pos(b))>2.1,deadline:t+4,lines,i:0,due:t+.65,score:clash?-1:Math.min(8,score+1),tone:clash?'Wary':score>0?'Trusted':''};
    for(const [p,q] of [[a,b],[b,a]]){p.mind.encounter=pos(q);p.mind.think=0}
  }
  function update(dt,t,player,speaker,blocked){
    if(active){
      const {people,lines,i}=active;
      const [a,b]=people;
      if(people.some(p=>p===speaker||danger(p,t)||gap(pos(p),player)>24||gap(pos(p),player)<.8)||
         gap(pos(a),pos(b))>5||!clear(a,b,blocked))return end(t);
      if(active.approach){
        if(t>active.deadline)return end(t);
        if(gap(pos(a),pos(b))>1.95)return;
        active.approach=false;active.due=t+.36;
      }
      if(t<active.due)return;
      const actor=people[i%2],other=people[1-i%2];
      if(!active.motion){
        actor.mind.line=lines[i];
        active.motion=exchange(actor.avatar,other.avatar,lines[i],active.tone);
      }
      const {motion}=active;
      motion.tick(dt);
      if(motion.track.time<motion.track.duration)return;
      actor.mind.line=null;active.motion=null;
      if(++active.i===lines.length){change(a,b,active.score);return end(t)}
      active.due=t+(other.trait==='reserved'?.72:.24)+random()*.24;
      return;
    }
    if(t<nextScan||speaker)return;
    nextScan=t+1+random()*1.5;
    const near=locals.filter(p=>!danger(p,t)&&!p.mind.errand&&!(cooldown.get(p)>t)&&
      ['walking','waiting','idle','returning'].includes(p.mind.activity)&&
      gap(pos(p),player)<18&&gap(pos(p),player)>1.1&&Math.abs(pos(p).y-player.y)<2);
    for(let i=0;i<near.length;i++)for(const b of near.slice(i+1)){
      const a=near[i],d=gap(pos(a),pos(b));
      if(d<.73||d>4.6||Math.abs(pos(a).y-pos(b).y)>.35||!clear(a,b,blocked))continue;
      const outgoing=a.trait==='outgoing'||b.trait==='outgoing';
      const probability=(relation(a,b)||d<1.18) ? .8 : outgoing ? .52 : .24;
      if(random()<probability)return begin(a,b,t,d<1.18);
    }
  }
  function clear(a,b,blocked){
    const p=pos(a),q=pos(b);
    const steps=Math.ceil(gap(p,q)/.52);
    for(let i=1;i<steps;i++){
      const u=i/steps;
      if(blocked(p.x+(q.x-p.x)*u,p.z+(q.z-p.z)*u,.27))return false;
    }
    return true;
  }
  return {connect,reset,update,relation,story,finish,canHelp,help,recall};
}
