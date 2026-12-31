// The roster uses the same day as property, bank and city construction.
// Each six-hour shift includes an opening brief, a floor job and a handover.
import {clamp,record} from './credit.mjs';
import {money} from './property.mjs';

export const employers=[
  {id:'kitchen',name:'Sade’s Kitchen',manager:'Sade',mate:'Kehinde',cast:63,start:600,
   titles:['Kitchen assistant','Prep cook','Kitchen supervisor'],rates:[120,165,230],
   brief:'Check the morning delivery at Kunle’s fish stall. Sign for the fish weight after subtracting the ice.',
   questions:[
     ['A table has waited twenty minutes for croaker. Kunle hasn’t arrived. What do you tell them?',
       ['Give a fresh estimate and offer an alternative.',2],['Promise it’ll be ready in five.',0],['Check with the cook first.',1]],
     ['The cooler arrives with a broken seal. Lunch starts in ten minutes. What now?',
       ['Cook it straight away.',0],['Set it aside and ask me to verify the delivery.',2],['Ask Kunle to take it back.',1]]],
   coaching:'Be honest about wait times, and stop a doubtful delivery before it reaches the stove.',
   favours:['The lunch orders came in together. Can you help me portion the rice?','My bus was late. Could you take the first table while I set up?','We’re short of clean trays. Can you take one rack?'],
   close:['A waiter rang up the wrong table.','Two plates went back cold.','The last cooler has no delivery slip.'],
   senior:'Set the prep list and check the new assistant’s deliveries.'},
  {id:'mart',name:'Quay Fresh',manager:'Bisi',mate:'Chidinma',cast:64,start:660,
   titles:['Stock assistant','Till operator','Floor manager'],rates:[110,160,225],
   brief:'Walk to the marked shelf. Count the usable items before ordering a top-up from the store room.',
   questions:[
     ['Someone has a transfer screenshot, but I can’t see the credit. The queue is growing.',
       ['Let the customer go.',0],['Hold the basket and verify the transfer together.',2],['Ask them to wait by the counter.',1]],
     ['A customer points out that the shelf price is lower than the till price. What do you do?',
       ['Ask me to handle it.',1],['Charge the till price without checking.',0],['Check the label with them and flag the mismatch.',2]]],
   coaching:'Verify transfers and shelf prices with the customer. Ask before overriding a charge.',
   favours:['The delivery came early. Can we split the crates?','I need to call the school. Will you mind my till?','A customer needs a hand carrying a carton. Will you help?'],
   close:['The drawer is short at the count.','We found expired stock behind the fresh bread.','A customer says their card was debited twice.'],
   senior:'Audit the till and plan shelf orders for the whole shop.'},
  {id:'cloth',name:'Ayo Adire',manager:'Ayo',mate:'Tosin',cast:65,start:600,
   titles:['Studio apprentice','Textile printer','Studio lead'],rates:[130,185,255],
   brief:'Take the client’s design to the fabric rack inside the studio. Stamp each motif in sequence.',
   questions:[
     ['A customer wants twelve matching pieces by evening. Only six are dry. How do you handle it?',
       ['Offer to split the collection after checking with you.',2],['Pack the damp ones underneath.',0],['Explain that six are ready.',1]],
     ['The indigo comes out lighter than the approved sample. What’s your next step?',
       ['Check a test strip against the sample before the next batch.',2],['Ask the customer to look at it.',1],['Finish the run and hope it dries darker.',0]]],
   coaching:'Confirm a workable deadline and test the colour before cutting more fabric.',
   favours:['I need another pair of hands on this long cloth. Can you take one end?','Can you cover the sample table while I rinse the dye?','Could you help me label this wedding order?'],
   close:['Two wrappers have different shades.','The customer wants the order a day early.','A sleeve has a small printing fault.'],
   senior:'Approve sample runs and train apprentices on new patterns.'}
];
export const employer=id=>employers.find(e=>e.id===id);
export const weekday=day=>(day-1)%7;
export const calendar=day=>['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][weekday(day)]+' · Day '+day;
export const nextWorkday=day=>day+Math.max(0,weekday(day)>=5?7-weekday(day):0);
export const payday=day=>day+(4-weekday(day)+7)%7;
export const hours=e=>e.start/60+':00 – '+(e.start/60+6)+':00';
export const warnings=['Clear','Coaching','Final warning'];
const num=(v,max=1e8,fallback=0)=>Number.isSafeInteger(v)?clamp(v,0,max):fallback;
const fail=message=>({ok:false,message});
const ok=(message,until,rep=0)=>({ok:true,message,until,rep});
const week=day=>Math.floor((day-1)/7);
const bond=(file,trust,team)=>{
  file.trust=clamp(file.trust+trust,0,100);
  file.team=clamp(file.team+team,0,100);
};
const strings=(value,n)=>typeof value==='string'?value.slice(0,n):'';
const items=(v,n)=>Array.isArray(v)?v.filter(x=>employer(x?.id)).slice(0,n):[];
function wage(v){
  return {id:v.id,day:num(v.day),level:num(v.level,2),base:num(v.base,255),bonus:num(v.bonus,50),minutes:num(v.minutes,360)};
}
export function readCareer(raw,day){
  const c={files:{},application:null,job:null,earned:items(raw?.earned,7).map(wage),
    slips:items(raw?.slips,12).map(x=>({id:x.id,day:num(x.day,day),total:num(x.total,3000),
      lines:items(x.lines,7).map(wage)})),
    history:items(raw?.history,32).map(x=>({id:x.id,day:num(x.day,day),text:strings(x.text,220)}))};
  for(const e of employers){
    const v=raw?.files?.[e.id];
    c.files[e.id]={trust:num(v?.trust,100,50),team:num(v?.team,100,40),worked:num(v?.worked),
      retry:num(v?.retry,day+14),dismissals:num(v?.dismissals),best:num(v?.best,2),memory:strings(v?.memory,144)};
  }
  const j=raw?.job,e=employer(j?.id),a=raw?.application;
  if(e){
    const s=j.shift;
    const job=c.job={id:e.id,level:num(j.level,2),next:Math.max(day,num(j.next,day+7,day)),started:num(j.started,day,day),
      talk:strings(j.talk,80),strikes:num(j.strikes,2),good:num(j.good,1),merit:num(j.merit,20),worked:num(j.worked),
      leave:Number.isSafeInteger(j.leave)?clamp(j.leave,-1,week(day+7)):-1,shift:null};
    if(s?.day===day&&job.next===day&&['brief','floor','report'].includes(s.stage)){
      job.shift={day,stage:s.stage,clock:clamp(num(s.clock),e.start,e.start+90),
        help:s.help===true,errors:num(s.errors,20),checked:!!s.checked,
        marks:strings(s.marks,5).replace(/[^012]/g,''),minutes:num(s.minutes,360)};
    }
  }else if(employer(a?.id)&&a.day>=day-2&&a.day<=day&&Array.isArray(a.answers)&&a.answers.length<=2&&
    a.answers.every(i=>[0,1,2].includes(i))){
    c.application={id:a.id,day:num(a.day,day),answers:[...a.answers]};
  }
  return c;
}
function log(d,id,text){
  const h=d.career.history;
  h.unshift({id,day:d.property.day,text});
  if(h.length>32)h.pop();
  return text;
}
export const pending=c=>c.earned.reduce((n,r)=>n+r.base+r.bonus,0);
export const reviewTarget=j=>j.level===0?3:5;
export function review(c){
  const j=c.job;
  if(!j||j.level===2)return '';
  const f=c.files[j.id],need=reviewTarget(j);
  if(j.strikes)return 'Clear your warning with two reliable shifts per step.';
  if(j.merit<need)return (need-j.merit)+' more strong shift'+(need-j.merit===1?'':'s')+' for review';
  if(f.trust<65||f.team<55)return 'Reach 65 manager trust and 55 teamwork.';
  return 'Ready';
}
export function absenceRisk(d,minute,duration){
  const j=d.career.job;
  if(!j||j.next!==d.property.day)return '';
  const e=employer(j.id);
  const then=minute+duration;
  if(then>=e.start+360)return ' · Miss '+e.name+' shift';
  if(!j.shift&&then>=e.start+16)return then>=e.start+91?' · Miss clock-in':' · Late for work';
  if(j.shift&&j.shift.stage!=='report'&&then+(j.shift.stage==='brief'?180:120)>=e.start+360)
    return ' · Too late to finish';
  return '';
}
export function careerLine(d,minute){
  const c=d.career,j=c.job,day=d.property.day;
  if(j){
    const e=employer(j.id);
    if(j.shift)return e.name+' · '+(j.shift.stage==='floor'?task(d).name:j.shift.stage==='brief'?'Meet '+e.mate:'Report to '+e.manager);
    if(j.next===day&&minute>e.start+90)return e.name+' · Clock-in closed · Contact '+e.manager;
    return e.name+' · '+(j.next===day?'Today':calendar(j.next))+' at '+e.start/60+':00';
  }
  if(c.application)return employer(c.application.id).name+(c.application.answers.length===2?' · Offer waiting':' · Interview in progress');
  return c.history[0]?.day>=day-1?c.history[0].text:'Interviews and paid shifts at Àjàlá Quay';
}
// The HUD and contact detection read the same ticket on each frame.
// Shift inputs are fixed until handover. A restored shift gets a fresh ticket.
const tickets=new WeakMap();
export function task(d){
  const shift=d.career.job.shift;
  if(!tickets.has(shift))tickets.set(shift,makeTicket(d));
  return tickets.get(shift);
}
function makeTicket(d){
  const j=d.career.job,s=j.shift,n=s.day+j.worked*2+3*j.level;
  if(j.id==='cloth'){
    const order=Array.from({length:3+j.level},(_,i)=>(n+2*i+Math.floor(n/(i+1)))%3).join('');
    return {site:'dyeRack',name:['Print the client’s cloth','Match the border repeat','Approve the production run'][j.level],order};
  }
  if(j.id==='mart'){
    const product=['Cold water','Agege bread','Hibiscus zobo','Groundnuts'][n%4];
    const target=18+2*(n%6)+6*j.level,stock=5+n%9,damaged=j.level+(n%2);
    const site=n%2?'workBread':'workDrinks';
    if(j.level===1){
      const price=[8,20,15,12][n%4],count=2+n%3;
      return {site,name:'Check the till price',values:[['Item',product],['Price',money(price)],['Units',count]],
        prompt:'The shelf label and till disagree. What total should you ring up at the shelf price?',
        correct:price*count,unit:'₦'};
    }
    if(j.level===2){
      return {site,name:'Audit the stock record',values:[['Opening',target],['Sold',stock],['Shelf',target-stock-damaged]],
        prompt:'Compare the opening stock and sales with the shelf count. How many units are unaccounted for?',
        correct:damaged,unit:'items'};
    }
    return {site,name:'Restock '+product.toLowerCase(),values:[['Shelf target',target],['In stock',stock],['Damaged',damaged]],
      prompt:'Remove damaged items from the count. How many fresh units will fill the shelf?',
      correct:target-stock+damaged,unit:'items'};
  }
  const gross=24+n%13+6*j.level,ice=3+n%4,boxes=2+j.level;
  const weight=gross-ice-boxes;
  if(j.level===1)return {site:'catch',name:'Plan the lunch portions',
    values:[['Trays',boxes],['Per tray',(6+n%5)],['Reserved',ice]],
    prompt:'Each tray holds the same number of portions. After reservations, how many are left for walk-ins?',
    correct:boxes*(6+n%5)-ice,unit:'plates'};
  if(j.level===2){
    const price=5+n%5;
    return {site:'catch',name:'Approve Kunle’s invoice',
      values:[['Fish',weight+' kg'],['Per kilo',money(price)],['Credit',money(ice)]],
      prompt:'Deduct the credit for the last delivery. What should the kitchen pay Kunle?',correct:weight*price-ice,unit:'₦'};
  }
  return {site:'catch',name:'Weigh Kunle’s catch',values:[['Gross load',gross+' kg'],['Ice',ice+' kg'],['Boxes',boxes+' kg']],
    prompt:'How much fish was delivered? Exclude the ice and the weight of the boxes.',correct:weight,unit:'kg'};
}
function bookPay(d,minutes,bonus){
  const c=d.career,j=c.job,e=employer(j.id),day=d.property.day;
  const base=Math.round(minutes*e.rates[j.level]/360);
  if(base)c.earned.push({id:j.id,day,level:j.level,base,bonus,minutes});
  return base+bonus;
}
function settle(d,id){
  const c=d.career,total=pending(c);
  if(!total)return 0;
  const e=employer(id);
  d.savings+=total;
  record(d,e.name+' · Salary',total);
  c.slips.unshift({id,day:d.property.day,total,lines:c.earned});
  c.earned=[];c.slips.length=Math.min(12,c.slips.length);
  log(d,id,'Payday · '+money(total)+' deposited at Quay Bank.');
  return total;
}
function leaveJob(d,reason,dismissed){
  const c=d.career,j=c.job,f=c.files[j.id];
  if(j.shift?.minutes)bookPay(d,j.shift.minutes,0);
  const total=settle(d,j.id);
  if(dismissed){f.dismissals++;bond(f,-12,-6)}
  f.retry=d.property.day+(dismissed?7:2);
  c.job=null;
  return log(d,j.id,(dismissed?'Dismissed':'Resigned')+' · '+reason+(total?' Final pay '+money(total)+' deposited.':'')+' Reapply from day '+f.retry+'.');
}
function discipline(d,reason){
  const j=d.career.job;
  j.good=0;j.talk=reason;
  if(++j.strikes>=3)return leaveJob(d,reason,true);
  return log(d,j.id,warnings[j.strikes]+' · '+reason+' Two reliable shifts remove one warning.');
}
export function misconduct(d,id){
  const c=d.career;
  if(c.job?.id===id)leaveJob(d,'The owner reported the hold-up.',true);
  if(c.application?.id===id){
    c.application=null;c.files[id].retry=d.property.day+7;
    log(d,id,'Application withdrawn after the hold-up.');
  }
}
export function rosterHour(d,hour,closed=false){
  const day=d.property.day,c=d.career,j=c.job;
  if(j&&j.next===day&&hour*60===employer(j.id).start+360){
    const s=j.shift;
    if(s?.minutes)bookPay(d,s.minutes,0);
    j.shift=null;j.next=nextWorkday(day+1);
    if(closed)log(d,j.id,'Emergency closure · Absence excused. Completed work is paid.');
    else{
      bond(c.files[j.id],-9,-6);
      discipline(d,s?'Left without a handover.':'Missed a shift without cover.');
    }
  }
  if(hour===0){
    if(weekday(day)===4&&c.earned.length)settle(d,c.earned[0].id);
    if(c.application&&day>=c.application.day+2){
      log(d,c.application.id,'Application expired. You can apply again.');c.application=null;
    }
  }
}
export function careerAction(d,request,minute,site,profile){
  const c=d.career,j=c.job,a=c.application,day=d.property.day;
  const {type,choice}=request||{};
  const e=employer(j?.id||a?.id||request?.id);
  const now=Math.floor(minute+1e-9);
  if(!e||!(now>=0&&now<1440))return fail('Check the vacancy and time.');
  const id=e.id,f=c.files[id],onSite=site===id,end=e.start+360;
  const here=()=>fail('Visit '+e.name+' at Àjàlá Quay.');
  if(!j){
    if(!a){
      if(type!=='apply'||f.retry>day)return fail('Applications are not open yet.');
      c.application={id,day,answers:[]};return ok('');
    }
    if(type==='decline'){
      c.application=null;return ok('Application closed.');
    }
    if(a.answers.length<2){
      if(type!=='answer'||request.step!==a.answers.length||![0,1,2].includes(choice))return fail('Choose a response to the current question.');
      a.answers.push(choice);
      if(a.answers.length<2)return ok('');
      const score=a.answers.reduce((v,i,k)=>v+e.questions[k][1+i][1],0);
      const reference=(f.worked>=3&&f.trust>=60||profile.reputation>=70||id==='kitchen'&&d.orders>=2)?1:0;
      const caution=profile.reputation<30||f.trust<35?1:0;
      if(score<2||score+reference<3+caution){
        f.retry=day+2;c.application=null;
        return ok(log(d,id,'Interview unsuccessful. '+e.coaching+' Try again on day '+f.retry+'.'));
      }
      return ok('We’d like you on the team.');
    }
    if(type!=='accept')return fail('Review the offer before signing.');
    const next=nextWorkday(day+Number(now>e.start+15));
    c.application=null;
    c.job={id,next,level:0,worked:0,started:day,merit:0,talk:'',strikes:0,good:0,shift:null,leave:-1};
    return ok(log(d,id,'Hired as '+e.titles[0].toLowerCase()+'. First shift '+calendar(next)+' at '+e.start/60+':00.'));
  }
  const s=j.shift;
  if(type==='respond'&&j.talk&&j.strikes&&!s){
    if(!['plan','support','blame'].includes(choice))return fail('Choose a response.');
    j.talk='';
    const blames=choice==='blame',support=choice==='support';
    bond(f,blames?-5:support?1:3,blames?-7:support?3:0);
    if(blames)f.memory='I heard you put that on me. I’d rather you spoke to me first.';
    if(support)f.memory='Let’s run through the opening list together next time.';
    return ok(log(d,id,e.manager+' · '+(blames?'I’ll hear both sides. You’re still responsible for your shift.':
      support?'I’ll ask '+e.mate+' to check in with you. You still need two reliable shifts.':
      'I appreciate you owning it. Show me on the next two shifts.')));
  }
  if(type==='resign')return ok(leaveJob(d,'Contract ended by agreement.',false));
  if(type==='leave'&&!s){
    if(week(j.next)===j.leave)return fail('You’ve already arranged cover for that week.');
    const mate=j.next===day&&now>=e.start;
    if(mate&&(f.team<60||now>=end))return fail('You need 60 teamwork for short-notice cover.');
    const missed=j.next;
    j.leave=week(missed);j.next=nextWorkday(missed+1);
    if(mate){bond(f,0,-8);f.memory='I covered your last shift. I’ll need a hand next time.'}
    return ok(log(d,id,(mate?e.mate+' will cover':'Unpaid leave approved for')+' day '+missed+'. Next shift on day '+j.next+'.'));
  }
  if(type==='promote'&&!s&&review(c)==='Ready'){
    if(!onSite)return here();
    j.level++;j.merit=0;
    f.best=Math.max(j.level,f.best);
    return ok(log(d,id,'Promoted to '+e.titles[j.level]+'. New weekly salary '+money(e.rates[j.level]*5)+'.'),undefined,3);
  }
  if(j.next!==day||now>=end)return fail('Next shift · '+calendar(j.next));
  if(type==='clock'&&!s){
    if(!onSite)return here();
    if(now>e.start+90)return fail('Clock-in closed. Ask for cover before closing time.');
    const clock=Math.max(e.start,now);
    j.shift={day,stage:'brief',clock,help:false,errors:0,checked:false,marks:'',minutes:0};
    return ok(clock>e.start+15?'Late start. Pay reflects time worked.':'Clocked in.',clock);
  }
  if(!s)return fail('Clock in with '+e.manager+' first.');
  if(now<s.clock)return fail('Check the shift time.');
  if(s.stage==='brief'&&type==='brief'&&['help','solo','refuse'].includes(choice)){
    if(!onSite)return here();
    if(now+(choice==='help'?210:180)>=end)return fail(now+180<end?'Start your own order now to finish on time.':'Too late to finish. The shift closes at '+end/60+':00.');
    s.help=choice==='help';s.stage='floor';
    bond(f,0,s.help?8:choice==='solo'?1:-8);
    f.memory=s.help?'Thanks for helping me on day '+day+'. I’ll remember that.':
      choice==='solo'?'I appreciate you telling me you were busy.':'It hurt when you left me to deal with that on my own.';
    s.minutes=Math.min(end-s.clock-1,s.help?90:60);
    return ok(f.memory,Math.min(end-1,now+s.minutes));
  }
  if(s.stage==='floor'){
    const t=task(d);
    if(site!==t.site)return fail('Go to the marked work area.');
    if(type==='check'&&!s.checked&&f.team>=55){
      s.checked=true;
      return ok(e.mate+' has checked the ticket. You can correct one mistake.');
    }
    if(type!=='work')return fail('Complete the work ticket.');
    if(now+120>=end)return fail('The order takes two hours. There is not enough time left today.');
    let match;
    if(t.order){
      if(![0,1,2].includes(choice))return fail('Choose a motif.');
      match=String(choice)===t.order[s.marks.length];
      if(match){
        s.marks+=choice;
        if(s.marks.length<t.order.length)return ok('');
      }
    }else{
      if(!Number.isSafeInteger(choice)||choice<0||choice>999)return fail('Enter a valid quantity.');
      match=choice===t.correct;
    }
    if(!match){
      s.errors++;
      if(s.errors<=1+Number(s.checked)){
        s.marks='';
        return ok(t.order?'The pattern slipped. Start the strip again.':'The count is off. Check the deductions and try again.');
      }
    }
    s.stage='report';s.minutes=Math.min(end-s.clock-1,s.minutes+120);
    return ok(match?'Ticket completed. Report to '+e.manager+'.':'The team corrected the ticket. Talk it through with '+e.manager+'.',Math.min(end-1,now+120));
  }
  if(type==='finish'&&s.stage==='report'&&['own','handoff','hide'].includes(choice)){
    if(!onSite)return here();
    const late=s.clock>e.start+15,quality=s.errors-Number(s.checked)>1,honest=choice!=='hide';
    const good=!late&&!quality&&honest;
    const delegated=choice==='handoff'&&j.level>0&&f.team>=65;
    const strong=good&&(choice==='own'||delegated);
    if(delegated)f.memory='Thanks for trusting me with the handover. We got it sorted.';
    const bonus=strong&&s.help?15:0;
    const pay=bookPay(d,late?end-s.clock:360,bonus);
    j.worked++;f.worked++;
    if(strong)j.merit++;
    bond(f,strong?6:good?2:-7,choice==='hide'?-6:delegated?4:choice==='own'?2:0);
    j.shift=null;j.next=nextWorkday(day+1);
    let message=log(d,id,(strong?'Strong shift':good?'Shift completed':'Shift reviewed')+' · '+money(pay)+' earned'+(bonus?' including '+money(bonus)+' team bonus':'')+'.');
    if(!good){
      const reason=!honest?'Concealed a problem.':quality?'Repeated errors on the order.':'Started more than 15 minutes late.';
      message+=' '+discipline(d,reason);
    }else if(j.strikes&&++j.good>=2){
      j.strikes--;j.good=0;message+=' '+log(d,id,'Two reliable shifts. Warning reduced.');
    }
    if(good)j.talk='';
    return ok(message,end,strong?1:good?0:-1);
  }
  return fail('That part of your shift is already complete.');
}
