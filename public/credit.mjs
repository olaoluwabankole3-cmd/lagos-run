// Currency is in whole game naira. Rates are basis points per seven game
// days. Carry the fractional remainder so rounding never depends on FPS.
export const week=7,grace=2,defaultDays=14,denominator=10000*week;
export const pct=bp=>(bp/100).toFixed(2)+'%';
export const lien=(d,id)=>d.bank?.loans.find(l=>l.home===id);
export const hold=(d,id)=>d.bank?.holds[id];
export const payoff=l=>l.principal+l.interest+l.fees;
export const due=l=>l.bills.reduce((sum,b)=>sum+b.amount,0);
export const lateDays=(l,day)=>l.bills.length?day-l.bills[0].day:0;
export const grade=score=>score>=760?'Excellent':score>=700?'Strong':score>=640?'Good':score>=560?'Fair':'Rebuilding';
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function record(d,text,amount=0,points=0){
  const b=d.bank,old=b.score;
  b.score=clamp(b.score+points,300,850);
  b.history.unshift({day:d.property.day,text,amount,points:b.score-old});
  if(b.history.length>48)b.history.pop();
}
export function makeLoan({id,title,principal,home,rate,weeks,day,auto}){
  const r=rate/10000;
  return {id,title,home,principal,original:principal,rate,start:day,next:day+week,
    remaining:weeks,instalment:Math.ceil(principal*r/(1-(1+r)**-weeks)),
    interest:0,fees:0,carry:denominator/2,bills:[],paid:0,charges:0,
    auto:auto===true,sweep:false,extended:false,collection:false};
}
export function accrue(l,day){
  if(l.collection)return;
  const scaled=l.principal*l.rate+l.carry;
  l.carry=scaled%denominator;
  l.interest+=Math.floor(scaled/denominator);
  if(l.remaining&&day>=l.next){
    const unbilled=payoff(l)-due(l);
    const amount=l.remaining===1?unbilled:Math.min(l.instalment,unbilled);
    if(amount>0)l.bills.push({amount,day:l.next,reported:false});
    l.next+=week;
    l.remaining--;
  }
  // After maturity, interest still accrues only on outstanding principal.
  if(!l.remaining&&l.bills.length)l.bills.at(-1).amount+=payoff(l)-due(l);
}
// Apply payments oldest bill first. The bill queue is a subset of the debt,
// never a second balance. Interest and fees are not capitalised.
function apply(l,amount){
  let left=amount;
  for(const field of ['fees','interest','principal']){
    const part=Math.min(left,l[field]);
    if(field!=='principal')l.charges+=part;
    l[field]-=part;left-=part;
  }
  l.paid+=amount;
  left=amount;
  const cleared=[];
  while(left>0&&l.bills.length){
    const b=l.bills[0],part=Math.min(b.amount,left);
    b.amount-=part;left-=part;
    if(!b.amount)cleared.push(l.bills.shift());
  }
  return cleared;
}
export function pay(d,l,amount,source){
  const b=d.bank;
  if(!b.loans.includes(l)||!Number.isSafeInteger(amount)||amount<=0||amount>payoff(l))return false;
  const before=l.charges;
  const cleared=apply(l,amount);
  if(l.home)d.property.accounts[l.home].finance+=l.charges-before;
  let points=0;
  for(const bill of cleared){
    if(!bill.reported&&d.property.day<=bill.day+grace){b.onTime++;points+=4}
  }
  const closed=!payoff(l);
  if(closed){
    b.loans.splice(b.loans.indexOf(l),1);
    if(d.property.day-l.start>=week){b.closed++;points+=6}
  }
  record(d,l.title+(closed?' paid off':' payment')+' · '+source,-amount,points);
  return true;
}
// Reuse the actual settlement arithmetic in the pre-contract illustration.
export function schedule(loan,day){
  const l={...loan,bills:loan.bills.map(v=>({...v}))},rows=[];
  function row(at,amount){
    const before=l.principal;
    apply(l,amount);
    rows.push({day:at,amount,principal:before-l.principal,charges:amount-before+l.principal,balance:l.principal});
  }
  if(due(l))row(day,due(l));
  const end=l.next+week*l.remaining;
  for(let at=day+1;at<=end&&payoff(l);at++){
    accrue(l,at);
    if(due(l))row(at,due(l));
  }
  return rows;
}
