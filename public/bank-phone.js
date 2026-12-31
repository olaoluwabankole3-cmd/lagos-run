import {money,listing,valuation} from './property.mjs';
import {pct,grade,due,lateDays,payoff,schedule,grace,week,defaultDays} from './credit.mjs';
import {baseRate,savingsRate,totalDebt,commitments,limit,offer,paymentText,rescheduled} from './banking.mjs';

function el(tag,parent,text,cls){
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  if(cls)node.className=cls;
  parent.append(node);
  return node;
}
function metric(parent,label,value){
  const block=el('div',parent);
  el('small',block,label);el('b',block,value);
}
function bridge(parent){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 218 86');
  svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(ns,'path');
  let lines='M0 71L218 63M0 74L218 66M142 79L133 3L138 3L149 79M136 36L141 36';
  for(let i=0;i<7;i++){
    lines+='M'+(133+i*.5)+' '+(7+i*5)+'L'+(26+i*14)+' '+(70-i*.5);
    lines+='M'+(139+i*.7)+' '+(7+i*5)+'L'+(217-i*10)+' '+(63+i*.4);
  }
  path.setAttribute('d',lines+'M43 73v7m44-9v9m99-13v13M32 80h64m19 0h87m-89 3h50m8 0h33');
  svg.append(path);parent.append(svg);
}
export function bankPhone({life,begin,button,dialog,body,feedback,track,changed,property,homes}){
  const d=life.district,b=d.bank,book=d.property;
  let back;
  function start(title,copy,previous=hub){
    begin(title,copy);
    dialog.classList.add('realty','banking');
    back=previous;
  }
  const hint=text=>el('div',body,text,'estateHint');
  const note=(text,danger=false)=>el('div',body,text,'estateNote'+(danger?' arrears':''));
  const day=()=> 'Day '+book.day;
  function facts(pairs){
    const grid=el('div',body,null,'estateFacts');
    for(const [label,value] of pairs)metric(grid,label,value);
  }
  function select(label,options,current,pick,id){
    const wrap=el('div',body,null,'bankChoice');
    el('small',wrap,label);
    const group=el('div',wrap,null,'estateTabs');
    for(const [value,title] of options){
      const btn=el('button',group,title);
      btn.dataset.action=id+'-'+value;
      btn.setAttribute('aria-pressed',String(current===value));
      btn.onclick=()=>{feedback('');pick(value)};
    }
  }
  function action(request,next){
    if(!dialog.open)return;
    const result=life.bank(request);
    if(result.ok)changed();
    feedback(result.message);
    next(result.ok);
  }
  function hub(){
    start('Quay Bank',day()+'   /   Àjàlá Quay   ·   Personal banking',null);
    const card=el('div',body,null,'quayCard');
    bridge(card);
    metric(card,'Savings balance',money(d.savings));
    const line=el('div',card);
    metric(line,'Weekly rate',pct(savingsRate(d)));
    metric(line,'Total debt',money(totalDebt(d)));
    metric(line,'Credit score',b.score+' · '+grade(b.score));
    if(b.noticeDay===book.day&&b.notice)note(b.notice);
    if(b.deficit)button('Settle shortfall',money(b.deficit)+' left after auction',()=>transfer('shortfall'),true,'shortfall');
    for(const l of b.loans){
      const entry=button(l.title+' · '+money(payoff(l)),paymentText(l,book.day),()=>loan(l),!!due(l),'debt-'+l.id);
      entry.classList.add('bankAccount');
    }
    const links=el('div',body,null,'bankLinks');
    for(const [id,title,copy,fn] of [
      ['transfer','Move money','Wallet & savings',()=>transfer('deposit')],
      ['credit','Credit report',grade(b.score)+' · '+b.score,()=>report(true)],
      ['apply','Personal loan','Borrow ₦200 – ₦700',()=>apply()],
      ['mortgages','Mortgages','Find a home',homes],
      ['ledger','Activity','View statement',()=>report(false)],
      ['branch','Find branch','Visit Nneka',track]
    ])links.append(button(title,copy,fn,false,id));
    hint('Weekly base rate '+pct(baseRate(d))+' · Savings earn interest daily.');
  }
  function report(credit){
    start(credit?'Credit report':'Account activity','Quay Bank   /   '+day());
    if(credit){
      const panel=el('div',body,null,'bankScore');
      metric(panel,grade(b.score)+' credit',b.score+' / 850');
      const scale=el('div',panel);
      scale.style.setProperty('--score',100*(b.score-300)/550+'%');
      facts([['On time',b.onTime],['Missed',b.missed],['Defaults',b.defaults]]);
      note(money(commitments(d))+' of '+money(limit(d))+' weekly limit used. Your score, property income and recent salary set the limit. Mortgages need 600 points, or 640 for 20% down.');
      hint('On-time bills earn 4 points. A new loan costs 3 points. After a setback, stay debt-free to rebuild up to 650.');
    }else facts([['Wallet',money(life.cash)],['Savings',money(d.savings)],['Interest earned',money(b.earned)]]);
    const rows=b.history.filter(r=>!credit||r.points);
    const list=el('div',body,null,'bankLedger');
    for(const r of rows){
      const line=el('div',list);
      el('small',line,'Day '+r.day);
      el('div',line,r.text);
      const value=credit?r.points:r.amount;
      if(value)el('b',line,(value>0?'+':'')+(credit?value:money(value)),value>0?'inflow':'');
    }
    if(!rows.length)hint(credit?'Score changes will appear here.':'Your first transaction will appear here.');
    else hint(credit?'Score changes from recent activity.':'Latest 48 events across savings, cash and loan accounts.');
    button('Back to bank','Account overview',hub,false,'backBank');
  }
  function transfer(type,l=null,source='wallet',amount){
    const deposit=type==='deposit',paying=type==='pay',move=deposit||type==='withdraw';
    const previous=l?()=>loan(l):hub;
    const funds=type==='withdraw'||source==='savings'?d.savings:life.cash;
    const balance=move?funds:l?payoff(l):b.deficit,max=Math.min(balance,funds);
    start(move?'Move money':paying?'Make a payment':'Auction shortfall',l?l.title+'   /   '+money(balance)+' outstanding':'Quay Bank   /   '+day(),previous);
    facts([['Wallet',money(life.cash)],['Savings',money(d.savings)],[move?'Weekly yield':'Outstanding',move?pct(savingsRate(d)):money(balance)]]);
    if(move)select('Direction',[['deposit','To savings'],['withdraw','To wallet']],type,v=>transfer(v),'direction');
    if(paying)select('Pay from',[['wallet','Wallet'],['savings','Savings']],source,v=>transfer(type,l,v),'source');
    const group=el('label',body,null,'bankChoice');
    el('small',group,'Amount in naira · '+money(max)+' available');
    const input=el('input',group);
    input.inputMode='numeric';input.maxLength=9;input.id='bankAmount';
    input.value=String(amount??Math.min(max,move?50:l&&due(l)||balance));
    input.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()});
    const shortcuts=el('div',body,null,'estateTabs');
    for(const [name,v] of [...(paying&&due(l)?[['Due',due(l)]]:[['₦50',50]]),['₦100',100],[move?'All':max===balance?'Payoff':'Max',max]]){
      const btn=el('button',shortcuts,name);
      btn.disabled=!v||v>max;
      btn.onclick=()=>{input.value=String(v);refresh()};
    }
    if(paying)hint('Fees and interest are paid first. Extra payments cut principal and keep the next due date. No early repayment fee.');
    if(!move&&!paying)note('Use wallet funds to clear the remaining debt from a repossession. New borrowing is paused until this is paid.');
    const confirm=button('', '',()=>action({type,source,amount:Number(input.value),id:l?.id},()=>l&&payoff(l)?loan(l):hub()),true,'confirmTransfer');
    function refresh(){
      const n=Number(input.value),valid=/^[0-9]+$/.test(input.value)&&n>0&&n<=max;
      confirm.disabled=!valid;
      confirm.firstChild.textContent=(move?deposit?'Deposit':'Withdraw':'Pay')+(valid?' '+money(n):'');
      confirm.lastChild.textContent=valid?(move?money(funds-n)+' left in '+(deposit?'wallet':'savings'):money(balance-n)+' left to pay'):'Enter a whole amount within your balance';
    }
    input.oninput=refresh;refresh();
    button('Cancel','Return without changes',previous,false,'cancelTransfer');
  }
  function table(l,previous){
    start('Payment schedule',l.title+'   /   '+pct(l.rate)+' fixed per week',previous);
    const rows=schedule(l,book.day);
    const total=rows.reduce((n,r)=>n+r.amount,0);
    facts([['Principal',money(l.principal)],['Interest & fees',money(total-l.principal)],['Total left',money(total)]]);
    const grid=el('table',body,null,'bankTable');
    const head=el('tr',el('thead',grid));
    for(const label of ['Day','Payment','Principal','Cost','Left'])el('th',head,label);
    const tbody=el('tbody',grid);
    for(const r of rows){
      const tr=el('tr',tbody);
      el('th',tr,r.day===book.day?'Now':r.day);
      for(const v of [r.amount,r.principal,r.charges,r.balance])el('td',tr,money(v));
    }
    hint('Assumes you clear any overdue amount today and pay on time. Cost includes interest and fees. The last column shows principal left after each payment.');
    button('Back to terms','Return to '+l.title,previous,false,'backTerms');
  }
  function apply(home=null,opts={}){
    const config={home,weeks:home?10:4,down:20,amount:400,auto:false,...opts};
    const prev=home?()=>property(home):hub;
    const q=offer(d,config),l=q.loan;
    start(home?'Home mortgage':'Personal loan',home?listing(home).title+'   /   '+money(q.price):'Quay Bank   /   '+day(),prev);
    if(!l){note(q.message);return}
    const total=schedule(l,book.day).reduce((n,r)=>n+r.amount,0);
    const change=update=>apply(home,{...config,...update});
    if(home)select('Deposit today',[20,35,50].map(v=>[v,v+'%']),config.down,down=>change({down}),'down');
    else select('Borrow',[200,400,700].map(v=>[v,money(v)]),config.amount,amount=>change({amount}),'amount');
    select('Term in game weeks',(home?[6,10]:[2,4]).map(v=>[v,v+' weeks']),config.weeks,weeks=>change({weeks}),'term');
    const terms=[['Principal',money(l.principal)],['Fixed / week',pct(l.rate)],['Weekly bill',money(l.instalment)],
      [home?'Deposit':'First due',home?money(q.deposit):'Day '+l.next],['Interest',money(total-l.principal)],['Repayments',money(total)]];
    facts(terms);
    const short=q.deposit-life.cash;
    if(!q.ok)note(q.message+' '+money(Math.max(0,limit(d)-commitments(d)))+' weekly capacity left.',true);
    else if(short>0)note('Add '+money(short)+' to your wallet for the deposit.');
    else hint('First payment on day '+l.next+'. Your limit is '+money(limit(d))+' per week, with '+money(commitments(d))+' already committed.');
    const review=()=>{
      start('Review agreement',l.title+'   /   '+config.weeks+' game weeks',()=>apply(home,config));
      facts(terms);
      note((home?'Pay '+money(q.deposit)+' today and '+money(total)+' in instalments. Total cost '+money(total+q.deposit)+'. ':
        'Receive '+money(l.principal)+' in your wallet and repay '+money(total)+'. ')+
        'First due on day '+l.next+'. Interest accrues daily on unpaid principal. After two days’ grace, each unpaid bill incurs a 2% fee and lowers your credit score.');
      note(home?'If a payment is 14 days late, the bank repossesses this home. The auction pays 90% of market value, less a 4% fee. You keep any surplus and owe any shortfall.':
        'After 14 days overdue, the debt enters collections and interest stops. This loan is unsecured.',true);
      select('Payment method',[ [false,'Manual'],[true,'Savings autopay'] ],config.auto,auto=>{config.auto=auto;review()},'autopay');
      if(config.auto)hint('The bank uses available savings each midnight for bills due, mortgages first. You must cover any shortfall.');
      button(home?'Sign & pay '+money(q.deposit):'Sign & receive '+money(l.principal),'Fixed rate · '+pct(l.rate)+' per game week',()=>{
        action({...config,type:'sign',key:q.key},signed=>signed?loan(b.loans.find(v=>v.id===l.id)):apply(home,config));
      },true,'signLoan');
      button('Cancel','No commitment',prev,false,'cancelLoan');
    };
    button('Review agreement',q.ok?'See risks and select autopay':'Adjust your application',review,true,'reviewLoan').disabled=!q.ok||short>0;
    button('Payment schedule','Principal and interest by week',()=>table(l,()=>apply(home,config)),false,'schedule');
    button('Cancel','Return without borrowing',prev,false,'cancelLoan');
  }
  function loan(l){
    const rows=schedule(l,book.day),bill=due(l),late=lateDays(l,book.day);
    start(l.title,(l.home?'Mortgage':l.collection?'Collections':'Unsecured credit')+'   /   '+day());
    facts([['Payoff today',money(payoff(l))],['Principal',money(l.principal)],['Interest & fees',money(l.interest+l.fees)],
      ['Paid',money(l.paid)],['Fixed / week',pct(l.collection?0:l.rate)],[bill?'Due now':'Day '+l.next,money(rows[0].amount)]]);
    if(l.collection)note('This balance is in collections. Interest has stopped. Pay in full to clear the account.',true);
    else if(bill){
      const deadline=l.bills[0].day+defaultDays;
      note((late>=week?'Final notice. ':late>grace?'Overdue. ':'Grace through day '+(l.bills[0].day+grace)+'. ')+
        'Pay '+money(bill)+' now to catch up. '+(l.home?'Repossession':'Collections')+' on day '+deadline+' if the oldest bill remains unpaid.',true);
    }else hint('Next payment '+money(rows[0].amount)+' on day '+l.next+'. '+(l.auto?'Savings available · '+money(d.savings):'Manual payment selected.'));
    const modify=type=>action({type,id:l.id},()=>loan(l));
    button('Make a payment','Pay from wallet or savings',()=>transfer('pay',l),true,'repay');
    if(bill&&!l.extended&&!l.collection)button('Request more time','One hardship arrangement per loan',()=>{
      start('Reschedule payments',l.title+'   /   '+day(),()=>loan(l));
      const revised=schedule({...l,...rescheduled(l,book.day)},book.day);
      const cost=plan=>plan.reduce((n,r)=>n+r.amount,0);
      facts([['Current plan',money(cost(rows))],['New plan',money(cost(revised))],['Extra cost',money(cost(revised)-cost(rows))]]);
      note('Your next bill of '+money(revised[0].amount)+' moves to day '+revised[0].day+'. Interest continues daily. The new final bill is '+money(revised.at(-1).amount)+' on day '+revised.at(-1).day+'. Existing fees and credit reports stay on file.');
      button('Accept extension','Available once',()=>modify('extend'),true,'confirmExtend');
      button('Cancel','Keep the original schedule',()=>loan(l),false,'cancelExtension');
    },false,'extend');
    button('Savings autopay · '+(l.auto?'On':'Off'),'Use available savings at midnight, mortgages first',()=>modify('auto'),false,'toggleAuto');
    if(l.home){
      button('Rent to savings · '+(l.sweep?'On':'Off'),'Deposit new net rent before autopay',()=>modify('sweep'),false,'toggleRent');
      button('Manage property',money(valuation(d,listing(l.home))-payoff(l))+' equity before fees',()=>property(l.home),false,'collateral');
    }
    if(!l.collection)button('Payment schedule','Remaining principal and interest',()=>table(l,()=>loan(l)),false,'schedule');
    button('Back to bank','Quay Bank overview',hub,false,'backBank');
  }
  return {hub,apply,loan,back:()=>back,reset(){dialog.classList.remove('banking');back=null}};
}
