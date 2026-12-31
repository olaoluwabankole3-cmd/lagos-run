import {employers,employer,calendar,payday,hours,review,reviewTarget,warnings,pending,task,careerLine} from './careers.mjs';
import {money} from './property.mjs';
import {clockText} from './foundation.mjs';

function el(tag,parent,text,cls){
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  if(cls)node.className=cls;
  parent.append(node);return node;
}
const symbols={
  kitchen:'M4 15h24M6 16q0 11 10 11t10-11M10 28h12M9 11c4-4-4-4 0-8m7 8c4-4-4-4 0-8m7 8c4-4-4-4 0-8',
  cloth:'M16 2l14 14-14 14L2 16zM16 9l7 7-7 7-7-7zM12 2L2 12m28 8L20 30M2 20l10 10m8-28l10 10',
  mart:'M4 11h24l-2 16H6zM10 12V9a6 6 0 0112 0v3M11 19l3 3 7-7'
};
function badge(parent,e){
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true');
  path.setAttribute('d',symbols[e.id]);svg.append(path);parent.prepend(svg);
  parent.classList.add('staff-'+e.id);
}
const resolutions={
  kitchen:['I’ll correct both bills and check with the waiter.','I’ll replace both plates and check the serving time.','I’ll set it aside until we get the slip.'],
  mart:['I’ll count it again with you and log the difference.','I’ll remove it and check the whole shelf.','I’ll verify both debits before we refund.'],
  cloth:['I’ll compare them with the approved swatch.','I’ll check drying times and call them back.','I’ll set the sleeve aside for a reprint.']
};
const motifs=['Diamond','Sun','Wave'];
const stamps=['◇','☼','≋'];
export function careerPhone({life,begin,button,dialog,body,driverId,playerName,minute,feedback,site,track,wait,quay,scenes,clear,bank}){
  const d=life.district,c=d.career,day=()=>d.property.day;
  let back;
  function start(title,text,previous=hub){
    begin(title,text);
    dialog.classList.add('realty','career');
    back=previous;
  }
  const note=(text,danger=false)=>el('div',body,text,'estateNote'+(danger?' disciplinary':''));
  const hint=text=>el('div',body,text,'estateHint');
  const link=(key,title,copy,fn,primary=false)=>button(title,copy,fn,primary,key);
  function facts(pairs){
    const grid=el('div',body,null,'estateFacts');
    for(const [label,value] of pairs){
      const tile=el('div',grid);
      el('small',tile,label);el('b',tile,value);
    }
  }
  function speak(e,name,line,remote,actor){
    if(!remote&&site()===e.id){
      const model=actor||quay.locals.find(p=>p.shop?.id===e.id&&p.name===e.manager)?.avatar;
      if(model?.visible){
        scenes.converse(model,name+'   /   '+e.name,line);
        dialog.classList.add('careerScene');
        return;
      }
    }
    start(name,e.name+'   /   '+calendar(day()));
    const box=el('div',body,null,'workMessage');
    badge(box,e);
    el('div',box,line);
  }
  function run(type,extra={},next=hub){
    if(!dialog.open)return;
    const before=c.job;
    const result=life.work({type,...extra},minute(),site(),driverId());
    feedback(result.message);
    if(!result.ok)return hub();
    if(result.until>minute())wait(result.until);
    if(before&&!c.job?.shift)endShift();
    next();
  }
  function shiftGuide(){
    const j=c.job,s=j?.shift;
    if(!s)return;
    const e=employer(j.id);
    if(s.stage==='floor'){
      const t=task(d);
      return {site:t.site,name:t.name,title:e.name,detail:j.level?'Follow the marker to your station':e.brief,progress:.42};
    }
    return {site:e.id,title:e.name,detail:'Speak at the counter',progress:s.stage==='brief'?.1:.78,
      name:s.stage==='brief'?'Meet '+e.mate:'Report to '+e.manager};
  }
  function endShift(){quay.staff(null);clear()}
  function resumeShift(){
    const step=shiftGuide();
    if(!step)return;
    quay.staff(employer(c.job.id));
    track(step.site,false);
  }
  function badgeCard(e,title,copy){
    const panel=el('div',body,null,'staffCard');
    badge(panel,e);
    const left=el('div',panel);
    el('small',left,e.name);el('b',left,title);el('div',left,copy);
    return panel;
  }
  function hub(){
    const j=c.job,a=c.application;
    if(j)return job();
    start('Careers',calendar(day())+'   /   Àjàlá Quay   ·   Mon – Fri',null);
    if(a){
      const e=employer(a.id);
      link('resumeApplication',a.answers.length===2?'Review your offer':'Continue interview',e.name+' · Until day '+(a.day+2),()=>interview(e),true);
      link('withdrawApplication','Withdraw application','Return to the vacancies',()=>run('decline'));
    }else{
      const last=c.history[0];
      if(last&&last.day>=day()-1){
        if(last.text.startsWith('Dismissed')){
          const e=employer(last.id);
          const box=el('div',body,null,'workMessage');
          badge(box,e);
          el('div',box,e.manager+' · “'+playerName()+', I’ve taken you off the rota. You can still get your payslips on your phone.”');
          note(last.text,true);
        }else note(last.text);
      }
      for(const e of employers){
        const f=c.files[e.id];
        const item=link('vacancy-'+e.id,e.titles[0],e.name+' · '+hours(e),()=>vacancy(e));
        item.className='vacancy';badge(item,e);
        const right=el('div',item,null,'staffRate');
        el('b',right,money(e.rates[0]*5));el('small',right,f.retry>day()?'Day '+f.retry:'per week');
      }
      hint('Interview by phone or meet the manager in person. You can hold one contract at a time. Shifts take place at the shop.');
    }
    links();
  }
  function links(){
    link('payslips','Payslips',money(pending(c))+' earned · '+c.slips.length+' recent deposit'+(c.slips.length===1?'':'s'),payroll);
    link('workRecord','Work history','Interviews, reviews and attendance',history);
  }
  function vacancy(e){
    const f=c.files[e.id],blocked=f.retry>day();
    start(e.name,'Àjàlá Quay   /   Hiring manager · '+e.manager);
    badgeCard(e,e.titles[0],hours(e)+' · Monday to Friday');
    facts([['Weekly salary',money(e.rates[0]*5)],['Full shift',money(e.rates[0])],['Team bonus','Up to ₦15']]);
    hint(e.brief+' Work alongside '+e.mate+' and report to '+e.manager+'.');
    const ranks=el('div',body,null,'staffRanks');
    e.titles.forEach((title,i)=>row(ranks,'0'+(i+1),title,money(e.rates[i]*5)+'/wk'));
    if(blocked)note('Applications reopen on '+calendar(f.retry)+'. '+(f.dismissals?'We’ll look for a reliable record when you come back.':e.coaching),true);
    const local=site()===e.id;
    link('applyWork',local?'Meet '+e.manager:'Start phone interview','Two questions · Review the terms before accepting',
      ()=>run('apply',{id:e.id},()=>interview(e)),true).disabled=blocked;
    if(!local)link('trackEmployer','Get directions','Follow the gold marker to '+e.name,()=>track(e.id));
  }
  function interview(e){
    const a=c.application,i=a.answers.length;
    if(i===2)return contract(e);
    const q=e.questions[i];
    const response=i?['I need someone I can rely on. One more thing. ','Fair enough. ','Good. '][e.questions[0][a.answers[0]+1][1]]:
      (c.files[e.id].worked?'Welcome back, ':'Hello, ')+playerName()+'. ';
    speak(e,e.manager,response+q[0],false);
    for(let k=0;k<3;k++)link('answer-'+k,q[k+1][0],'',()=>run('answer',{choice:k,step:i},()=>c.application?interview(e):hub()));
  }
  function contract(e){
    start('Employment offer',e.name+'   /   Accept by day '+(c.application.day+2));
    badgeCard(e,e.titles[0],playerName()+' · Reports to '+e.manager);
    facts([['Full week',money(e.rates[0]*5)],['Start',clockText(e.start)],['Finish',clockText(e.start+360)]]);
    note('Monday to Friday. Check in at the counter within 15 minutes of the start. Late starts reduce pay. The bank receives your earned salary at midnight after Friday’s shift.');
    hint('Complete three strong shifts and build trust to pass probation. Uncovered absences, lateness or poor work lead to coaching, a final warning and dismissal. You keep pay already earned.');
    link('acceptWork','Accept offer','One contract across both playable characters',()=>run('accept'),true);
    link('declineWork','Decline','Return to vacancies',()=>run('decline'));
  }
  function job(){
    const j=c.job,e=employer(j.id),s=j.shift,f=c.files[e.id],today=j.next===day();
    const local=site()===e.id,late=minute()>e.start+90,step=shiftGuide();
    start('My job',calendar(day())+'   /   '+clockText(minute())+'   ·   '+playerName(),null);
    const panel=badgeCard(e,e.titles[j.level],s?'On shift · Finish at '+clockText(e.start+360):'Next shift · '+calendar(j.next)+' at '+clockText(e.start));
    const steps=el('div',panel,null,'rosterDots');
    for(const [i,label] of ['M','T','W','T','F','S','S'].entries()){
      const dot=el('b',steps,label);
      if(i===(day()-1)%7)dot.className='today';
      if(i>=5)dot.classList.add('weekend');
    }
    facts([['Salary / wk',money(e.rates[j.level]*5)],['Earned',money(pending(c))],['Paid after',calendar(payday(day()))]]);
    if(j.strikes)note(warnings[j.strikes]+' · '+(j.good?'One more reliable shift clears a warning.':'Two reliable shifts clear a warning.')+(j.strikes===2?' Another incident will end the contract.':''),true);
    if(!s&&j.talk)link('checkInTalk','Talk to '+e.manager,j.talk,()=>{
      const issue=j.talk.startsWith('Missed')||j.talk.startsWith('Started');
      const question=issue?'We had to cover for you at short notice. How will you handle the next shift?':
        'The next team needed a checked order and a clear handover. What will you do differently?';
      speak(e,e.manager,(j.strikes===2?'This is your final warning. ':'Let’s talk about the last shift. ')+question,false);
      link('plan',issue?'I’ll call ahead if I’m delayed.':'I’ll check the order and sign the handover.','',()=>run('respond',{choice:'plan'}));
      link('support','Can '+e.mate+' go over the routine with me?','',()=>run('respond',{choice:'support'}));
      link('blame','That was down to '+e.mate+'.','',()=>run('respond',{choice:'blame'}));
    });
    if(s){
      const here=step.site===site();
      link('resumeWork',step.name,here?'Continue your shift':step.detail,()=>here?shift():track(step.site),true);
    }else{
      if(today&&!late&&local){
        link('clockIn',minute()<e.start?'Wait & clock in':'Clock in',
          hours(e)+' · '+(minute()<e.start?'Advance to '+clockText(e.start):minute()>=e.start+16?'Late · Pay will be reduced':'Start your shift'),
          ()=>run('clock',{},shift),true);
      }else if(today&&late)note('Clock-in is closed. Ask '+e.mate+' for cover before '+clockText(e.start+360)+'.',true);
      else if(!local)link('trackEmployer','Go to '+e.name,'Use the gold marker, then Talk at the counter',()=>track(e.id),true);
      else hint('Your next shift is on '+calendar(j.next)+'. Use the world clock to wait until tomorrow.');
    }
    if(j.level<2)link('review',review(c)==='Ready'?'Promotion available':'Performance review',e.titles[j.level+1]+' · '+review(c),promotion,review(c)==='Ready'&&!s);
    link('team','My team',e.manager+' · Trust '+f.trust+'   /   '+e.mate+' · Teamwork '+f.team,team);
    if(!s)link('absence','Arrange time off','One unpaid shift per week · Ask early',absence);
    links();
    link('resign','Leave this job','Review your final pay first',resign);
  }
  function promotion(){
    const j=c.job,e=employer(j.id),ready=review(c)==='Ready',f=c.files[j.id];
    start('Performance review',e.name+'   /   '+e.manager);
    badgeCard(e,e.titles[j.level+1],money(e.rates[j.level+1]*5)+' per week');
    facts([['Strong shifts',j.merit+' / '+reviewTarget(j)],['Trust',f.trust+' / 65'],['Teamwork',f.team+' / 55']]);
    note(ready?'You qualify for a raise. Meet '+e.manager+' at the counter between shifts.':review(c));
    hint('Arrive on time, check the order and take responsibility at handover. Helping '+e.mate+' builds teamwork. '+(j.level?e.senior:'Your next role brings more complex orders.'));
    if(ready&&!j.shift){
      if(site()===e.id)link('promotionTalk','Meet '+e.manager,'Discuss the new role',()=>{
        speak(e,e.manager,'You’ve earned this, '+playerName()+'. I’d like you to be our '+e.titles[j.level+1].toLowerCase()+'. Can you take that on?',false);
        link('takePromotion','Accept promotion',money(e.rates[j.level+1]*5)+' per week',()=>run('promote'),true);
        link('deferPromotion','Let me think','Keep your current role',job);
      },true);
      else link('trackEmployer','Meet '+e.manager,'Review the offer at work',()=>track(e.id),true);
    }
    link('backWork','Back to job','Your contract',job);
  }
  function team(){
    const j=c.job,e=employer(j.id),f=c.files[j.id];
    start('My team',e.name+'   /   '+j.worked+' completed shift'+(j.worked===1?'':'s'));
    for(const [name,role,score,line] of [
      [e.manager,'Manager',f.trust,j.strikes?'Let’s get back on track. I need you here on time, and I need a proper handover.':
        f.trust>=65?'I can count on you when the shop gets busy.':'Show me you can take responsibility when something goes wrong.'],
      [e.mate,'Colleague',f.team,f.memory||'We’ll open together. Ask if you’re unsure about your first order.']
    ]){
      const card=el('div',body,null,'teamCard');
      el('b',card,name+' · '+role);el('small',card,score+' / 100');
      const bar=el('div',card);bar.style.setProperty('--trust',score+'%');
      el('div',card,'“'+line+'”','estateHint');
    }
    hint('At 55 teamwork you can ask for a second check. At 60 you can ask for last-minute cover. Helping with opening duties earns trust and takes 30 extra minutes.');
    link('backWork','Back to job','Your roster',job);
  }
  function absence(){
    const j=c.job,e=employer(j.id),late=j.next===day()&&minute()>=e.start;
    start(late?'Ask for cover':'Request leave',e.name+'   /   '+calendar(j.next));
    const used=j.leave===Math.floor((j.next-1)/7);
    note(used?'Your leave allowance is used for this week.':late?'Short notice costs 8 teamwork. '+e.mate+' can cover if you have 60 teamwork.':'Give notice before the shift for one excused day off this week.');
    link('confirmLeave',late?'Ask '+e.mate:'Confirm leave','Unpaid · No attendance penalty',()=>run('leave'),true).disabled=used||late&&c.files[j.id].team<60;
    link('backWork','Keep my shift',hours(e),job);
  }
  function resign(){
    const j=c.job,e=employer(j.id);
    const partial=Math.round((j.shift?.minutes||0)*e.rates[j.level]/360);
    start('Leave '+e.name+'?','Final settlement   /   '+calendar(day()));
    facts([['Earned',money(pending(c))],['Partial shift',money(partial)],['Total pay',money(pending(c)+partial)]]);
    note('Final pay goes to Quay Bank now. You give up this role and can reapply in two days. Your colleagues will remember you.');
    link('confirmResign','Confirm resignation','End the contract',()=>run('resign'));
    link('backWork','Stay at '+e.name,'Keep this job',job,true);
  }
  function shift(){
    const j=c.job,s=j?.shift;
    if(!s)return hub();
    const e=employer(j.id),f=c.files[j.id],n=(j.worked+s.day)%3;
    if(site()!==shiftGuide().site)return job();
    resumeShift();
    if(s.stage==='brief'){
      const line=(f.team>=60?'Good to see you again. ':f.team<35?'I know we had a rough day. ':'')+e.favours[n];
      speak(e,e.mate,line,false,quay.staff(e));
      link('help','I’ll help you.','Open together · 90 min',()=>run('brief',{choice:'help'},ticket));
      link('solo','I need to start my order.','Open your station · 60 min',()=>run('brief',{choice:'solo'},ticket));
      link('refuse','That’s your problem.','Open alone · 60 min',()=>run('brief',{choice:'refuse'},ticket));
    }else if(s.stage==='floor')ticket();
    else{
      const prefix=s.errors>1+Number(s.checked)?'We had to fix the ticket. ':s.help?e.mate+' told me you helped out. ':'';
      speak(e,e.manager,prefix+e.close[n]+' How do we leave things for the next team?',false);
      const finish=clockText(e.start+360);
      link('own',resolutions[j.id][n],'Finish at '+finish,()=>run('finish',{choice:'own'}));
      link('handoff',j.level&&f.team>=65?'I’ll brief '+e.mate+' and check back.':'I’ll flag it for the next shift.','Finish at '+finish,()=>run('finish',{choice:'handoff'}));
      link('hide','Leave it out of the notes.','Finish at '+finish,()=>run('finish',{choice:'hide'}));
    }
  }
  function ticket(){
    const j=c.job,e=employer(j.id),s=j.shift,f=c.files[j.id],t=task(d);
    resumeShift();
    const local=site()===t.site;
    start(t.name,e.name+'   /   Ticket '+String(s.day).padStart(3,'0')+'   ·   '+clockText(minute()));
    note(!j.level?e.brief:e.id==='cloth'?'Use the fabric rack for your print run.':e.id==='kitchen'?'Meet Kunle at the jetty to check the order.':'Take the stock record to the marked shelf.');
    if(!local){
      link('toFloor','Start floor work','Follow the gold marker, then use Talk',()=>track(t.site),true);
      return;
    }
    const choose=choice=>run('work',{choice},()=>j.shift.stage==='report'?report():ticket());
    if(t.order){
      const print=el('div',body,null,'printTicket');
      for(let i=0;i<t.order.length;i++)el('b',print,stamps[t.order[i]],i<s.marks.length?'printed':'');
      hint('Match the motifs from left to right. '+s.marks.length+' of '+t.order.length+' stamped.');
      for(const [i,label] of motifs.entries())link('stamp-'+i,stamps[i]+'   '+label,'Stamp the next panel',()=>choose(i));
    }else{
      facts(t.values);
      hint(t.prompt);
      const offset=t.unit==='₦'?5:1;
      const options=[t.correct,t.correct-offset,t.correct+offset*(1+s.day%2)];
      for(let i=0;i<3;i++){
        const qty=options[(i+s.day+j.worked)%3];
        link('count-'+qty,t.unit==='₦'?money(qty):qty+' '+t.unit,'Confirm on ticket',()=>choose(qty));
      }
    }
    if(!s.checked&&f.team>=55)link('check','Ask '+e.mate+' to check','One more attempt if you need it',()=>run('check',{},ticket));
    if(s.checked)hint(e.mate+' · “I’m checking this one with you.”');
    hint('Completing the order advances two game hours.');
  }
  function report(){
    const j=c.job,e=employer(j.id);
    resumeShift();
    start('Handover',e.name+'   /   '+clockText(minute()));
    note('Review the order with '+e.manager+' before '+clockText(e.start+360)+'. Clocking out completes the rest of your shift.');
    link('toBoss','Return to '+e.manager,'Follow the marker to the counter',()=>track(e.id),true);
  }
  function row(list,label,copy,value){
    const line=el('div',list);
    el('small',line,label);el('div',line,copy);
    if(value)el('b',line,value);
  }
  function payroll(){
    start('Payslips','Quay Bank   /   After the Friday shift');
    facts([['Pending',money(pending(c))],['Next close',calendar(payday(day()))],['Savings',money(d.savings)]]);
    if(c.earned.length)statement(c.earned);
    if(!c.slips.length)hint('Your first deposit will appear here. Earned pay also settles when a contract ends.');
    c.slips.forEach((slip,i)=>{
      link('slip-'+i,employer(slip.id).name+' · '+money(slip.total),calendar(slip.day)+' · Paid to savings',()=>{
        start('Salary receipt',employer(slip.id).name+'   /   '+calendar(slip.day),payroll);
        statement(slip.lines);
        note(money(slip.total)+' deposited in Quay Bank savings.');
        link('backPay','All payslips','Return to payroll',payroll);
      });
    });
    link('payBank','Open Quay Bank','Review savings or withdraw pay',bank);
  }
  function statement(lines){
    const bonus=lines.reduce((n,l)=>n+l.bonus,0),base=lines.reduce((n,l)=>n+l.base,0);
    const list=el('div',body,null,'bankLedger');
    for(const l of lines)row(list,'Day '+l.day,employer(l.id).titles[l.level]+' · '+l.minutes+' min',money(l.base+l.bonus));
    facts([['Base pay',money(base)],['Bonuses',money(bonus)],['Total',money(base+bonus)]]);
  }
  function history(){
    start('Work history',playerName()+'   /   Latest 32 events');
    if(!c.history.length)hint('Your record begins with your first interview.');
    const list=el('div',body,null,'bankLedger');
    for(const event of c.history)row(list,'Day '+event.day,employer(event.id).name+' · '+event.text);
    link('backWork','Careers','Back to overview',hub);
  }
  function counter(id){
    const e=employer(id),j=c.job,a=c.application;
    if(!e||j&&j.id!==id||a&&a.id!==id)return;
    if(j){
      const step=shiftGuide();
      link('staffDesk',step?.name||'Staff desk',careerLine(d,minute()),()=>step?shift():job(),true);
    }else if(a)link('staffDesk','Continue application',e.name,()=>interview(e));
    else link('staffDesk','Ask about work',e.titles[0]+' · '+money(e.rates[0]*5)+'/wk',()=>vacancy(e));
  }
  return {hub,counter,shift,shiftGuide,resumeShift,endShift,back:()=>back,
    reset(){dialog.classList.remove('career','careerScene');back=null}};
}
