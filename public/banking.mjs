import {account,properties,listing,valuation,propertyTrade,releaseDeed,money} from './property.mjs';
import {week,grace,defaultDays,denominator,clamp,record,payoff,lateDays,due,pay,accrue,makeLoan} from './credit.mjs';

const int=(x,low=0,high=1e8,otherwise=low)=>Number.isSafeInteger(x)?clamp(x,low,high):otherwise;
const fail=message=>({ok:false,message});
const ok=(message,delta=0)=>({ok:true,message,delta});
const dayOf=d=>d.property.day;
export const loanName=id=>id?listing(id)?.title:'Personal loan';
export const baseRate=d=>65+Math.round(14*Math.sin(Math.floor((dayOf(d)-1)/week)*1.16));
export const savingsRate=d=>Math.round(baseRate(d)*.36);
export const totalDebt=d=>d.bank.loans.reduce((sum,l)=>sum+payoff(l),0)+d.bank.deficit;
export const commitments=d=>d.bank.loans.reduce((sum,l)=>sum+l.instalment,0);
export const limit=d=>{
  const income=Object.values(d.property.accounts).reduce((n,a)=>n+Math.max(0,a.net),0);
  const slip=d.career?.slips[0],job=d.career?.job;
  const salary=job&&slip?.id===job.id&&slip.day>=job.started&&d.property.day-slip.day<=7?
    Math.min(60,Math.floor(slip.total/12)):0;
  return clamp(150+Math.floor((d.bank.score-660)/2)+Math.min(90,income*2)+salary,60,330);
};
export function readBank(d,raw){
  const day=dayOf(d),b={
    score:int(raw?.score,300,850,660),serial:int(raw?.serial),
    clearDays:int(raw?.clearDays,0,6),onTime:int(raw?.onTime),missed:int(raw?.missed),closed:int(raw?.closed),defaults:int(raw?.defaults),
    deficit:int(raw?.deficit),earned:int(raw?.earned),carry:int(raw?.carry,0,denominator-1),
    loans:[],holds:{},history:[],notice:'',noticeDay:0
  };
  if(Array.isArray(raw?.history))b.history=raw.history.slice(0,48)
    .filter(r=>typeof r?.text==='string').map(r=>({day:int(r.day,1,day),text:r.text.slice(0,160),
      amount:int(r.amount,-1e8,1e8,0),points:int(r.points,-550,550,0)}));
  if(raw?.noticeDay===day&&typeof raw.notice==='string'){
    b.notice=raw.notice.slice(0,200);b.noticeDay=day;
  }
  for(const p of properties){
    const h=raw?.holds?.[p.id];
    if(p.shop||!h||account(d,p.id)||!Number.isSafeInteger(h.until)||h.until<=day)continue;
    b.holds[p.id]={until:int(h.until,day+1,day+8),tenant:int(h.tenant,0,7),leaseEnd:int(h.leaseEnd,0,day+7)};
  }
  for(const v of (Array.isArray(raw?.loans)?raw.loans:[]).slice(0,3)){
    if(!v||!Number.isSafeInteger(v.id)||v.id<1||v.id>1e8||!Number.isSafeInteger(v.principal)||v.principal<=0)continue;
    const home=v.home===null?null:listing(v.home)?.id;
    if(home===undefined||home&&(listing(home).shop||!account(d,home)))continue;
    if(b.loans.some(l=>l.home===home||l.id===v.id))continue;
    const l=makeLoan({id:v.id,title:loanName(home),home,principal:int(v.principal,1,20000),
      day:int(v.start,1,day),rate:int(v.rate,1,1000,100),weeks:1,auto:v.auto});
    l.original=int(v.original,l.principal,20000);
    l.next=int(v.next,1,day+14,day+7);
    l.instalment=int(v.instalment,1,25000,l.principal);
    l.remaining=int(v.remaining,0,10);
    for(const key of ['interest','fees','charges','paid'])l[key]=int(v[key]);
    l.carry=int(v.carry,0,denominator-1);
    l.sweep=!!home&&v.sweep===true;l.extended=v.extended===true;l.collection=!home&&v.collection===true;
    let left=payoff(l);
    for(const bill of (Array.isArray(v.bills)?v.bills:[]).slice(0,10)){
      if(!left||!Number.isSafeInteger(bill?.amount)||bill.amount<=0)continue;
      const amount=Math.min(left,bill.amount);
      l.bills.push({day:int(bill.day,1,day),amount,reported:bill.reported===true});left-=amount;
    }
    if(!l.remaining&&left)l.bills.push({day,amount:left,reported:false});
    b.loans.push(l);b.serial=Math.max(b.serial,l.id);
  }
  return b;
}
export function offer(d,{home=null,amount=400,weeks=home?10:4,down=20}={}){
  const b=d.bank,p=home===null?null:listing(home);
  if(home!==null&&(!p||p.shop||account(d,home)||b.holds[home]))return fail('Choose an available home.');
  if(p?(![6,10].includes(weeks)||![20,35,50].includes(down)):
       (![2,4].includes(weeks)||![200,400,700].includes(amount)))return fail('Choose a listed amount and term.');
  const price=p?valuation(d,p):0,deposit=p?Math.ceil(price*down/100):0;
  const principal=p?price-deposit:amount;
  const rate=baseRate(d)+(p?20:95)+(weeks>6?8:0)+(b.score<640?38:b.score>=720?-18:0)-(p&&down>=35?10:0);
  const loan=makeLoan({day:dayOf(d),home,principal,rate,weeks,id:b.serial+1,title:loanName(home)});
  let reason='';
  if(b.deficit||b.loans.some(l=>due(l)))reason='Clear your outstanding bills first.';
  else if(!p&&b.loans.some(l=>!l.home))reason='Pay off your current personal loan first.';
  else if(p&&b.loans.filter(l=>l.home).length>=2)reason='Two mortgages are already active.';
  else if(b.score<(p?600:530))reason='Rebuild your credit to '+(p?600:530)+' to qualify.';
  else if(p&&down===20&&b.score<640)reason='Choose at least 35% down at this score.';
  else if(!p&&amount>400&&b.score<700)reason='Choose a smaller loan until your score reaches 700.';
  else if(commitments(d)+loan.instalment>limit(d))reason='Over the weekly payment limit. Try a smaller loan, larger deposit or longer term.';
  const key=[dayOf(d),loan.id,home,price,principal,weeks,rate,deposit].join('/');
  return {ok:!reason,message:reason,loan,price,deposit,key};
}
function notice(d,text){
  d.bank.notice=text;d.bank.noticeDay=dayOf(d);
}
export function paymentText(l,day){
  if(l.bills.length){
    const deadline=l.bills[0].day+defaultDays;
    const risk=l.collection?'Collections':(l.home?'Repossession':'Collections')+' on day '+deadline;
    const urgent=!l.collection&&deadline-day<=week?'Final notice · ':'';
    return urgent+money(due(l))+' due · '+risk;
  }
  const projected=payoff(l)+Math.floor((l.carry+(l.next-day)*l.principal*l.rate)/denominator);
  const bill=l.remaining===1?projected:Math.min(l.instalment,projected);
  return 'Day '+l.next+' · '+money(bill)+' scheduled'+(l.auto?' · Savings autopay':' · Manual');
}
export function atRisk(d){
  return d.bank.loans.filter(l=>l.home&&lateDays(l,dayOf(d))>=defaultDays-1).map(l=>l.title);
}
export function alertText(d){
  const b=d.bank,day=dayOf(d);
  const news=b.noticeDay===day&&b.notice?b.notice:'';
  const first=b.loans.filter(l=>l.bills.length).sort((a,b)=>
    Number(b.home!==null)-Number(a.home!==null)||a.bills[0].day-b.bills[0].day)[0];
  if(first)return (news?news+' · ':'')+first.title+' · '+paymentText(first,day);
  if(news)return news;
  if(b.deficit)return 'Auction shortfall · '+money(b.deficit)+' outstanding';
  const next=b.loans.slice().sort((a,b)=>a.next-b.next)[0];
  return next?next.title+' · '+paymentText(next,day):'';
}
export function rescheduled(l,day){
  return {extended:true,remaining:l.remaining+l.bills.length,next:day+week,bills:[]};
}
export function bankAction(d,request,cash){
  const b=d.bank,day=dayOf(d);
  const {type,id,amount}=request||{};
  const valid=Number.isSafeInteger(amount)&&amount>0&&amount<=1e8;
  if(type==='deposit'||type==='withdraw'){
    const deposit=type==='deposit';
    if(!valid||amount>(deposit?cash:d.savings))return fail('Enter a whole amount within your balance.');
    const delta=deposit?-amount:amount;
    d.savings-=delta;
    record(d,deposit?'Cash deposited':'Cash withdrawn',-delta);
    return ok(money(amount)+(deposit?' moved to savings.':' moved to your wallet.'),delta);
  }
  if(type==='sign'){
    const q=offer(d,request);
    if(!q.ok)return fail(q.message);
    if(q.key!==request.key)return fail('The quote has changed. Review the new terms.');
    const l=q.loan;
    if(l.home){
      if(cash<q.deposit)return fail('You need '+money(q.deposit-cash)+' more for the deposit.');
      const deed=propertyTrade(d,l.home,'buy',cash+l.principal);
      if(!deed.ok)return deed;
    }
    l.auto=request.auto===true;b.clearDays=0;b.serial=l.id;b.loans.push(l);
    record(d,l.title+(l.home?' · Deposit paid':' · Funds received'),l.home?-q.deposit:l.principal,-3);
    return ok(l.title+' approved. First payment on day '+l.next+'.',l.home?-q.deposit:l.principal);
  }
  if(type==='shortfall'){
    if(!valid||amount>b.deficit||cash<amount)return fail('Check the remaining shortfall and wallet.');
    b.deficit-=amount;record(d,'Auction shortfall paid',-amount,b.deficit?0:8);
    return ok('Paid '+money(amount)+' towards the shortfall.',-amount);
  }
  const l=b.loans.find(l=>l.id===id);
  if(!l)return fail('This account is closed.');
  if(type==='auto'||type==='sweep'&&l.home){
    l[type]=!l[type];
    const msg=(type==='auto'?'Savings autopay':'Rent to savings')+(l[type]?' enabled':' disabled');
    record(d,l.title+' · '+msg);return ok(msg);
  }
  if(type==='extend'&&!l.extended&&!l.collection&&l.bills.length){
    // A single hardship arrangement reschedules the unpaid instalments
    // and all future dates. It does not erase reported late payments.
    Object.assign(l,rescheduled(l,day));
    record(d,l.title+' · Hardship plan agreed');
    notice(d,l.title+' · New deadline day '+(day+week));
    return ok('Rescheduled. Interest continues on the remaining principal.');
  }
  if(type==='pay'){
    if(!['wallet','savings'].includes(request.source))return fail('Choose a payment source.');
    const savings=request.source==='savings';
    if(!valid||amount>payoff(l)||amount>(savings?d.savings:cash))return fail('Check the amount, available funds and payoff balance.');
    pay(d,l,amount,savings?'Savings':'Wallet');
    if(savings)d.savings-=amount;
    b.notice='';
    return ok(payoff(l)?money(amount)+' paid · '+money(payoff(l))+' remaining.':l.title+' paid in full.',savings?0:-amount);
  }
  return fail('This option is unavailable.');
}

// Recover only the secured property. The bank honours a running tenancy,
// applies net sale proceeds to the lien and returns any surplus to savings.
function repossess(d,l){
  const b=d.bank,day=dayOf(d),p=listing(l.home),a=account(d,p.id);
  const gross=Math.floor(valuation(d,p)*.9),fee=Math.ceil(gross*.04);
  const balance=gross-fee+a.balance-payoff(l);
  b.holds[p.id]={until:day+Math.max(3,a.left),tenant:a.tenant??0,leaseEnd:day+a.left};
  b.loans.splice(b.loans.indexOf(l),1);
  releaseDeed(d,p);
  if(balance>=0)d.savings+=balance;
  else b.deficit-=balance;
  const outcome=balance>=0?money(balance)+' to savings':money(-balance)+' still owed';
  record(d,p.title+' · Sale '+money(gross)+' − fee '+money(fee)+' + rent '+money(a.balance)+' − debt '+money(payoff(l)));
  record(d,p.title+' repossessed · '+outcome,Math.max(0,balance),-95);
  notice(d,p.title+' repossessed · '+outcome);
}
function reportLate(d,l){
  const b=d.bank,day=dayOf(d);
  for(const bill of l.bills){
    if(day-bill.day<=grace||bill.reported)continue;
    bill.reported=true;
    const fee=Math.ceil(bill.amount*.02);
    bill.amount+=fee;l.fees+=fee;b.missed++;
    record(d,l.title+' late · '+money(fee)+' fee',0,-25);
  }
}
function pastDue(d,l){
  const b=d.bank,day=dayOf(d);
  const days=lateDays(l,day);
  if(days===week&&l.home)record(d,l.title+' · Final notice, pay before day '+(day+week));
  if(days<defaultDays||l.collection)return;
  b.defaults++;
  if(l.home)repossess(d,l);
  else{
    l.collection=true;l.remaining=0;
    l.bills=[{day:l.bills[0].day,amount:payoff(l),reported:true}];
    record(d,'Personal loan in collections · Interest frozen',0,-55);
  }
}
export function closeBank(d){
  const b=d.bank,day=dayOf(d);
  for(const [id,h] of Object.entries(b.holds))if(day>=h.until)delete b.holds[id];
  const scaled=d.savings*savingsRate(d)+b.carry;
  b.carry=scaled%denominator;
  const earned=Math.floor(scaled/denominator);
  if(earned){
    d.savings+=earned;b.earned+=earned;
    record(d,'Savings interest',earned);
  }
  // All directed rents settle before any direct debit, regardless of
  // which of the player's properties was purchased first.
  for(const l of b.loans){
    if(!l.sweep||!l.home)continue;
    const a=account(d,l.home),rent=Math.min(a.balance,a.net);
    if(rent>0){
      d.savings+=rent;a.drawn+=rent;a.balance-=rent;
      record(d,l.title+' rent to savings',rent);
    }
  }
  const ordered=b.loans.slice().sort((a,b)=>Number(!!b.home)-Number(!!a.home)||a.id-b.id);
  for(const l of ordered){
    accrue(l,day);
    reportLate(d,l);
    if(l.auto&&due(l)){
      const amount=Math.min(due(l),d.savings);
      if(amount&&pay(d,l,amount,'Autopay'))d.savings-=amount;
      if(due(l)&&l.bills[0].day===day)record(d,l.title+' · Autopay short by '+money(due(l)));
    }
    if(payoff(l))pastDue(d,l);
  }
  if(b.deficit||ordered.length||b.score>=650)b.clearDays=0;
  else if(++b.clearDays===week){
    b.clearDays=0;
    record(d,'Debt-free week',0,Math.min(8,650-b.score));
  }
}
