import test from 'node:test';
import assert from 'node:assert/strict';
import {dayMinute} from '../public/foundation.mjs';
import {islandLife} from '../public/island.mjs';
import {employers,employer,task,pending,review,readCareer,absenceRisk} from '../public/careers.mjs';
import {limit,offer} from '../public/banking.mjs';
import {due} from '../public/credit.mjs';

function fixture(district){
  let value=JSON.stringify({balance:250,district});
  const storage={getItem:()=>value,setItem:(_,v)=>value=v};
  let life=islandLife(storage),minute=570;
  return {
    get life(){return life},get d(){return life.district},get c(){return life.district.career},
    get j(){return this.c.job},get day(){return this.d.property.day},get minute(){return minute},
    reload(){life.save();life=islandLife(storage)},
    advance(n,closed=false){life.develop(minute,n,false,closed);minute=(minute+n)%1440},
    days(n=1,closed=false){this.advance(1440*n+570-minute,closed)},
    do(type,extra={},site=null){
      const r=life.work({type,...extra},minute,site);
      if(r.ok&&r.until>minute)this.advance(r.until-minute);
      return r;
    },
    interview(id,answers){
      assert.ok(this.do('apply',{id}).ok);
      for(let step=0;step<answers.length;step++)
        assert.ok(this.do('answer',{step,choice:answers[step]}).ok);
    },
    hire(id='kitchen'){
      this.interview(id,employer(id).questions.map(q=>q.slice(1).findIndex(v=>v[1]===2)));
      assert.ok(this.do('accept').ok);
    },
    brief(choice='help'){
      assert.ok(this.do('clock',{},this.j.id).ok);
      assert.ok(this.do('brief',{choice},this.j.id).ok);
      return task(this.d);
    },
    order(){
      const t=task(this.d);
      const inputs=t.order?[...t.order].map(Number):[t.correct];
      for(const choice of inputs)assert.ok(this.do('work',{choice},t.site).ok);
      assert.equal(this.j.shift.stage,'report');
    },
    shift(choice='help',report='own'){
      this.brief(choice);this.order();
      assert.ok(this.do('finish',{choice:report},this.j.id).ok);
    }
  };
}
test('old saves create no attendance or salary liability and preserve savings and property',()=>{
  const f=fixture({orders:2,savings:200,suite:{owned:true}});
  f.days(21);f.reload();
  assert.equal(f.j,null);
  assert.equal(f.c.history.length,0);
  assert.equal(f.d.savings,200+f.d.bank.earned);
  assert.equal(f.d.suite.owned,true);
  assert.equal(f.d.orders,2);
  assert.deepEqual(f.c,readCareer(null,22));
});
test('interviews persist, reject stale answers, expire and cannot create overlapping contracts',()=>{
  const f=fixture();
  f.interview('cloth',[0]);f.reload();
  assert.equal(f.do('accept').ok,false);
  assert.equal(f.do('answer',{step:0,choice:0}).ok,false);
  assert.equal(f.do('answer',{step:1,choice:99}).ok,false);
  assert.ok(f.do('answer',{step:1,choice:0}).ok);
  f.days(2);
  assert.ok(f.c.application);
  f.days();
  assert.equal(f.c.application,null);
  assert.equal(f.do('accept').ok,false);
  f.hire('mart');
  assert.equal(f.do('apply',{id:'cloth'}).ok,false);
  assert.equal(f.do('accept').ok,false);
  assert.equal(f.j.id,'mart');
  assert.equal(f.d.savings,0);
});
test('work history and referrals influence borderline decisions without hiding rejected applications',()=>{
  const f=fixture();
  f.interview('kitchen',[2,2]);
  assert.equal(f.c.application,null);
  assert.equal(f.c.files.kitchen.retry,3);
  assert.ok(f.c.history[0].text.includes('Interview unsuccessful'));
  f.reload();
  assert.equal(f.do('apply',{id:'kitchen'}).ok,false);
  f.days(2);
  f.d.orders=2;
  f.interview('kitchen',[2,2]);
  assert.ok(f.do('accept').ok);
  assert.equal(f.j.next,3);
});
test('an off-site player cannot clock in, fill an order or submit a handover twice',()=>{
  const f=fixture();
  f.hire();
  assert.equal(f.do('clock').ok,false);
  assert.equal(f.do('clock',{},'mart').ok,false);
  assert.ok(f.do('clock',{},'kitchen').ok);
  assert.equal(f.do('finish',{choice:'own'},'kitchen').ok,false);
  assert.equal(f.minute,600);
  assert.ok(f.do('brief',{choice:'solo'},'kitchen').ok);
  assert.equal(f.minute,660);
  assert.equal(f.do('brief',{choice:'help'},'kitchen').ok,false);
  const t=task(f.d);
  assert.equal(f.do('work',{choice:t.correct},'kitchen').ok,false);
  f.order();
  assert.equal(f.do('finish',{choice:'own'},t.site).ok,false);
  assert.ok(f.do('finish',{choice:'own'},'kitchen').ok);
  assert.equal(f.minute,960);
  assert.equal(f.do('finish',{choice:'own'},'kitchen').ok,false);
  assert.equal(f.do('clock',{},'kitchen').ok,false);
  assert.equal(pending(f.c),120);
  assert.equal(f.life.cash,250);
});
for(const e of employers)test(e.name+' pays the correct amounts, promotes twice, and caps progression',()=>{
  const f=fixture();f.hire(e.id);
  for(let n=0;n<8;n++){
    if(f.j.next>f.day)f.days(f.j.next-f.day);
    assert.equal(f.do('promote',{},e.id).ok,false);
    f.shift();
    if(n===2||n===7){
      assert.equal(review(f.c),'Ready');
      assert.equal(f.do('promote',{},'elsewhere').ok,false);
      assert.ok(f.do('promote',{},e.id).ok);
      assert.equal(f.j.level,n===2?1:2);
    }
    f.reload();
  }
  assert.equal(f.do('promote',{},e.id).ok,false);
  assert.equal(f.c.files[e.id].best,2);
  assert.equal(f.c.slips[0].total,e.rates[0]*3+e.rates[1]*2+75);
  assert.equal(pending(f.c),3*(e.rates[1]+15));
  assert.equal(f.life.profile(0).reputation,64);
  assert.ok(f.life.profile(0).energy<.5);
  assert.equal(f.d.bank.history.filter(v=>v.text.includes('Salary')).length,1);
  assert.equal(f.life.cash,250);
});
test('a partially stamped print and mistake count survive a reload',()=>{
  const f=fixture();f.hire('cloth');
  const t=f.brief();
  f.do('work',{choice:(Number(t.order[0])+1)%3},t.site);
  f.do('work',{choice:Number(t.order[0])},t.site);
  f.reload();
  assert.equal(f.j.shift.marks,t.order[0]);
  assert.equal(f.j.shift.errors,1);
  for(const digit of t.order.slice(1))assert.ok(f.do('work',{choice:Number(digit)},t.site).ok);
  assert.equal(f.j.shift.stage,'report');
  f.days();
  assert.equal(f.j.strikes,1);
  assert.equal(pending(f.c),Math.round(130*210/360));
  assert.equal(f.j.shift,null);
});
test('a colleague remembers help, allows a second check and can cover once on short notice',()=>{
  const f=fixture();f.hire('mart');
  f.shift();f.days();
  const t=f.brief();
  assert.ok(f.do('check',{},t.site).ok);
  assert.equal(f.do('check',{},t.site).ok,false);
  f.do('work',{choice:0},t.site);f.do('work',{choice:0},t.site);
  assert.equal(f.j.shift.stage,'floor');
  f.order();f.do('finish',{choice:'own'},'mart');f.days();
  f.advance(105);
  assert.equal(f.c.files.mart.team,60);
  assert.ok(f.do('leave').ok);
  assert.equal(f.c.files.mart.team,52);
  assert.match(f.c.files.mart.memory,/covered/);
  assert.equal(f.do('leave').ok,false);
  f.reload();f.days();
  assert.equal(f.j.strikes,0);
  assert.equal(f.j.next,4);
});
test('late pay is prorated and a pair of reliable shifts clears coaching',()=>{
  const f=fixture();f.hire();
  f.advance(90);f.shift();
  assert.equal(f.c.earned[0].minutes,300);
  assert.equal(pending(f.c),100);
  assert.equal(f.j.strikes,1);
  f.days();f.shift();f.days();f.shift();
  assert.equal(f.j.strikes,0);
  assert.equal(f.j.merit,2);
});
test('missed shifts produce coaching, a final warning and dismissal with outstanding pay',()=>{
  const f=fixture();f.hire();f.shift();f.days(2);
  assert.equal(f.j.strikes,1);
  f.days();assert.equal(f.j.strikes,2);f.reload();f.days();
  assert.equal(f.j,null);
  assert.equal(f.c.files.kitchen.dismissals,1);
  assert.equal(f.d.savings,135);
  assert.equal(pending(f.c),0);
  assert.equal(f.do('apply',{id:'kitchen'}).ok,false);
  f.days(10);assert.equal(f.c.slips.length,1);
  f.hire();
  assert.equal(f.c.files.kitchen.dismissals,1);
  assert.equal(f.j.strikes,0);
});
test('salary clears before Saturday auto-debit, once even after reloading',()=>{
  const f=fixture();
  f.days(5);
  const config={amount:200,auto:true};
  const quote=offer(f.d,config);
  assert.ok(quote.ok);
  assert.ok(f.life.bank({type:'sign',...config,key:quote.key}).ok);
  f.days(2);f.hire();
  const initial=limit(f.d);
  for(let i=0;i<5;i++){
    f.shift();
    if(i<4)f.days();
  }
  assert.equal(limit(f.d),initial);
  assert.equal(f.d.savings,0);
  f.reload();f.days();f.reload();
  assert.equal(f.day,13);
  assert.ok(limit(f.d)>initial);
  const loan=f.d.bank.loans[0];
  assert.ok(loan.paid>0);
  assert.equal(due(loan),0);
  assert.equal(f.c.slips.length,1);
  assert.equal(f.d.savings,675-loan.paid+f.d.bank.earned);
});
test('approved leave and emergency closures excuse absences without awarding unworked pay',()=>{
  const f=fixture();f.hire();
  assert.ok(f.do('leave').ok);
  assert.equal(f.do('leave').ok,false);
  f.days();f.brief();f.days(2,true);
  assert.equal(f.j.next,4);
  assert.equal(f.j.strikes,0);
  assert.equal(pending(f.c),30);
  assert.equal(f.c.earned.length,1);
});
test('a promoted worker can delegate the handover to a trusted colleague',()=>{
  const f=fixture();f.hire('mart');
  for(let i=0;i<3;i++){f.shift();f.days()}
  assert.ok(f.do('promote',{},'mart').ok);
  f.shift('solo','handoff');
  assert.equal(f.j.merit,1);
  assert.match(f.c.files.mart.memory,/trusting/);
  assert.equal(pending(f.c),3*125+160);
});
test('robbing your employer ends the contract and settles partial wages exactly once',()=>{
  const f=fixture();f.hire();f.brief();
  assert.ok(f.life.reportShop('kitchen',0,true));
  assert.equal(f.j,null);
  assert.equal(f.c.files.kitchen.dismissals,1);
  assert.equal(f.d.savings,30);
  f.reload();f.days(5);
  assert.equal(f.c.slips.length,1);
  assert.equal(f.d.savings,30);
});
test('sleeping through several weeks produces the same wages and warnings as daily advances',()=>{
  const jump=fixture(),daily=fixture();
  for(const f of [jump,daily]){f.hire('cloth');f.shift()}
  jump.days(20);
  for(let i=0;i<20;i++)daily.days();
  assert.deepEqual(jump.c,daily.c);
  assert.equal(jump.d.savings,daily.d.savings);
});

test('leave booked for next week survives a weekend save and time skips warn before losing work',()=>{
  const f=fixture();f.days(5);f.hire();
  assert.equal(f.j.next,8);
  assert.ok(f.do('leave').ok);
  f.reload();
  assert.equal(f.do('leave').ok,false);
  assert.equal(absenceRisk(f.d,f.minute,480),'');
  f.days(3);
  assert.equal(f.j.next,9);
  assert.match(absenceRisk(f.d,f.minute,480),/Miss/);
  assert.match(absenceRisk(f.d,f.minute,50),/Late/);
  assert.equal(absenceRisk(f.d,f.minute,45),'');
  f.brief();
  assert.match(absenceRisk(f.d,f.minute,160),/Too late/);
});
test('manager meetings respond to blame or requests for support and cannot erase attendance strikes',()=>{
  for(const choice of ['plan','support','blame']){
    const f=fixture();f.hire();f.days();f.reload();
    const file=f.c.files.kitchen;
    const trust=file.trust,team=file.team;
    assert.equal(f.do('respond',{choice}).ok,true);
    assert.equal(f.j.strikes,1);
    assert.equal(f.do('respond',{choice}).ok,false);
    assert.equal(file.trust>trust,choice!=='blame');
    assert.equal(file.team-team,choice==='support'?3:choice==='blame'?-7:0);
    f.reload();assert.equal(f.do('respond',{choice}).ok,false);
    f.shift();f.days();f.shift();assert.equal(f.j.strikes,0);
  }
});

test('a fractional game tick cannot leave the worker just short of clock-in',()=>{
  const f=fixture();f.hire('cloth');
  const start=570.0000000000001;
  assert.equal(start+dayMinute(600-start),600);
  assert.equal(dayMinute(600-1380),660);
  assert.ok(f.life.work({type:'clock'},start,'cloth').ok);
  assert.ok(f.life.work({type:'brief',choice:'help'},599.9999999999999,'cloth').ok);
  assert.equal(f.j.shift.stage,'floor');
});
test('promotions change the work and each published ticket has a consistent answer',()=>{
  for(const e of employers){
    const titles=new Set();
    for(let level=0;level<3;level++){
      for(let worked=0;worked<12;worked++){
        const t=task({career:{job:{id:e.id,level,worked,shift:{day:worked+1}}}});
        titles.add(t.name);
        if(e.id==='cloth'){
          assert.match(t.order,/^[012]+$/);
          assert.equal(t.order.length,level+3);
        }else{
          const [x,y,z]=t.values.map(([,v])=>Number(String(v).replace(/[^0-9]/g,'')));
          const answers=e.id==='mart'?[x-y+z,y*z,x-y-z]:[x-y-z,x*y-z,x*y-z];
          assert.equal(t.correct,answers[level]);
          assert.ok(t.correct>0&&t.correct<=999);
        }
      }
    }
    assert.ok(titles.size>=3);
  }
});
test('a bad count, concealing an issue and walking out cost trust, then the job',()=>{
  const f=fixture();f.hire('mart');
  const file=f.c.files.mart;
  const t=f.brief('refuse');
  for(let i=0;i<2;i++)f.do('work',{choice:0},t.site);
  assert.ok(f.do('finish',{choice:'own'},'mart').ok);
  assert.equal(f.j.strikes,1);
  assert.equal(f.j.merit,0);
  assert.ok(file.trust<50&&file.team<40);
  f.days();f.shift('solo','hide');
  assert.equal(f.j.strikes,2);
  assert.match(f.j.talk,/Concealed/);
  f.days();f.brief('solo');f.days();
  assert.equal(f.j,null);
  assert.equal(f.d.savings,238);
  assert.deepEqual(f.c.slips[0].lines.map(l=>l.minutes),[360,360,60]);
});
