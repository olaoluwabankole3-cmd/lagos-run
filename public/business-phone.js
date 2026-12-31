import {shops,roles,policies,supplies,weekdays,roster,offDay,onDuty,owing,till,payGap,room,product,freeCash,sellingPrice,profit} from './business.mjs';
import {listing,account,money} from './property.mjs';
import {clockText} from './foundation.mjs';

function el(tag,parent,text,cls){
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  if(cls)node.className=cls;
  parent.append(node);return node;
}
const skills=[
  'Serve another customer each hour and improve service.',
  'Bring extra stock at opening and refill low shelves during the shift.',
  'Help with queues and keep customers coming back at premium prices.'
];
const tips=[
  'A second till helps most when a queue forms.',
  'Choose opening hours for incoming stock or closing hours to cut bread waste.',
  'A trained lead brings in repeat orders.'
];
const initials=name=>name.split(' ').map(n=>n[0]).join('');
const period=(id,e)=>{const h=roster(id,e);return clockText(h*60)+' – '+clockText((h+6)*60)};
const active=(day,r)=>!r.reply&&r.stars<=2&&day<=r.day+1;
const signed=n=>(n>0?'+':'')+money(n);
function chart(rows){
  const node=document.createElement('div');node.className='profitChart';
  node.setAttribute('aria-label','Net income for the last seven closes');
  const max=Math.max(1,...rows.map(r=>Math.abs(profit(r))));
  for(const r of rows.slice().reverse()){
    const n=profit(r);
    const line=el('div',node,null,n<0?'loss':'gain');
    el('small',line,'Day '+r.day);
    const axis=el('div',line);
    const bar=el('i',axis);bar.style.width=50*Math.abs(n)/max+'%';
    el('b',line,signed(n));
  }
  return node;
}
export function businessPhone({life,dialog,body,button,start,facts,feedback,changed,detail,hub,minute,driverId}){
  const d=life.district,day=()=>d.property.day;
  let id,p,info,a,b;
  function bind(key){
    id=key;p=listing(id);info=shops[id];a=account(d,id);b=a?.business;
  }
  function page(title,back=desk,sub=info.name+'   /   Day '+day()){
    start(title,sub,back);
    dialog.classList.add('ownerPhone');
    dialog.dataset.shop=id;
  }
  const link=(key,title,copy,fn,bright=false)=>button(title,copy,fn,bright,key);
  const label=text=>el('div',body,text,'ownerLabel');
  const note=text=>el('div',body,text,'estateNote');
  const hint=text=>el('div',body,text,'estateHint');
  const line=(title,value,cls='')=>{
    const row=el('div',body,null,'ownerLine '+cls);
    el('span',row,title);el('b',row,value);
  };
  function run(request,after=desk){
    if(!dialog.open)return;
    const r=life.manage(id,request);
    feedback(r.message);
    if(r.ok)changed(p);
    after();
  }
  function order(action){
    if(!dialog.open)return;
    const r=life.trade(action,id,minute(),driverId());
    feedback(r.message);if(r.ok)changed(p);
    stock();
  }
  function overview(){
    const owned=Object.keys(shops).filter(k=>account(d,k));
    if(!owned.length)return hub('Businesses');
    start('My businesses',weekdays[(day()-1)%7]+'   /   Day '+day()+'   ·   Lagos');
    dialog.classList.add('ownerPhone');
    for(const k of owned){
      const shop=account(d,k).business;
      const late=shop.staff.some(e=>e.overdue);
      const summary=late?'Wages overdue':!product(d,k).stock?'Sold out':shop.score+'% satisfied';
      link('run-'+k,shops[k].name,summary+' · '+money(freeCash(d,k))+' available',()=>open(k),late);
    }
    link('businessMarket','Property market','Buy a business or review a deed',()=>hub('Businesses'));
  }
  function open(key){
    bind(key);if(!b)return detail(p);
    desk();
  }
  function desk(){
    page(info.name,overview,p.town+'   /   '+weekdays[(day()-1)%7]+' · Day '+day()+'   ·   '+
      (minute()>=info.open*60&&minute()<info.close*60?'Open until '+info.close+':00':'Opens at '+info.open+':00'));
    const today=b.today,net=profit(today),s=product(d,id),due=owing(b);
    const hero=el('div',body,null,'ownerHero');
    const block=el('div',hero);
    el('small',block,'Today’s '+(net<0?'loss':'profit'));el('strong',block,signed(net),net<0?'loss':'');
    el('span',block,money(today.sales)+' sales · '+money(today.sales-net)+' costs');
    const ring=el('div',hero,null,'shopRating');
    ring.style.setProperty('--score',b.score+'%');
    el('b',ring,b.score+'%');el('small',ring,'Satisfied');
    const staff=b.staff.filter(e=>!e.left);
    const late=b.staff.some(e=>e.overdue),unread=b.reviews.filter(r=>active(day(),r)).length;
    if(late)note('Pay is overdue. Settle before staff walk out. Earned wages stay reserved.');
    else if(!s.stock)note('The shelves are empty. You’re losing orders while payroll continues.');
    link('employees','Employees',staff.length+' / 2 hired · '+staff.filter(e=>onDuty(id,e,day(),minute()/60)).length+' on duty',team);
    link('wages','Payroll',money(due)+' earned · '+(late?'Overdue':b.auto?'Automatic on Friday':'Manual'),payroll,late);
    link('inventory','Inventory',s.stock+' / '+room(d,id)+' in stock · '+info.item,stock,!s.stock);
    link('customers','Customers',unread?unread+' complaints to answer':today.units+' sold · '+(today.lost+today.queue)+' missed today',customers);
    link('accounts','Profit & loss',b.days.length?'Last close '+signed(a.net):'First close at midnight',accounts);
    const dueNow=freeCash(d,id);
    if(dueNow)link('draw','Withdraw '+money(dueNow),'Leave earned wages in the shop',()=>{
      if(!dialog.open)return;
      const r=life.trade('property/collect',id,minute(),driverId());feedback(r.message);desk();
    });
    link('deedView','Property & cover','Directions, agency staffing and sale options',()=>detail(p));
    link('ownerBack','My businesses','Switch shops or buy another',overview);
  }
  function profile(i,text,detail){
    const row=el('div',body,null,'hireProfile');
    el('b',row,initials(info.names[i]));
    const main=el('div',row);
    el('small',main,roles[i]);el('strong',main,info.names[i]);el('span',main,text);
    if(detail)el('div',row,detail,'hireQuote');
  }
  function team(){
    page('Employees');
    for(const e of b.staff){
      const status=e.left?'Resigned':onDuty(id,e,day(),minute()/60)?'On duty':'Off duty';
      link('employee-'+e.i,info.names[e.i],status+' · '+roles[e.i]+' · '+e.morale+'% morale',()=>employee(e));
    }
    if(b.staff.length<2){
      label('Applicants');
      info.names.forEach((name,i)=>{
        if(b.staff.some(e=>e.i===i))return;
        const blocked=b.retry[i]>day();
        link('applicant-'+i,name,roles[i]+' · '+(blocked?'Returns day '+b.retry[i]:money(info.rates[i])+'/hr · Interview'),()=>interview(i)).disabled=blocked;
      });
    }
    hint((id==='records'?'Dami runs the shop under the existing deed.':'The agency supplies your basic counter cover.')+' You can hire two more people on six-hour shifts, six days a week.');
    link('teamPay','View payroll','Settle earned wages',payroll);
  }
  function skillText(i){
    if(id!=='records')return skills[i];
    return ['Serve listeners faster and improve service.','Keep the display organised so customers find records faster.','Build repeat visits and explain premium releases.'][i];
  }
  function interview(i){
    page('Job interview',team);
    profile(i,money(info.rates[i])+' / hour requested · '+weekdays[offDay(i)]+' off','“'+info.lines[i]+'”');
    note(skillText(i));
    if(id!=='records')hint(tips[i]);
    for(const late of [false,true])link(late?'closing':'opening',late?'Closing shift':'Opening shift',period(id,{late})+' · Six hours',()=>offer(i,late));
  }
  function offer(i,late){
    page('Salary offer',()=>interview(i));
    const rate=info.rates[i];
    profile(i,period(id,{late})+' · '+weekdays[offDay(i)]+' off');
    hint('Pay for completed trading hours. A full week is 36 hours. After today’s first hour worked, rota changes start tomorrow. The employee can decline a low offer.');
    for(const r of [rate,rate+1,rate-1].filter(v=>v>0)){
      link('offer-'+r,'Offer '+money(r)+' / hour',money(r*36)+' per week · '+(r===rate?'Requested rate':r>rate?'Higher starting morale':'Below request'),()=>{
        run({type:'hire',i,rate:r,late},team);
      },r===rate);
    }
    link('pass','Keep looking','Back to applicants',team);
  }
  function employee(e){
    const i=e.i,rate=e.rate;
    page('Employment record',team);
    const issue=e.left?'I’ve left the shop. Please send my final pay.':e.overdue?'My pay hasn’t come through. When will you settle it?':
      e.trained?'I’m putting that training to work.':e.hours?'I’ve finished '+e.hours+' hours since I joined.':'I’m ready for my first shift.';
    profile(i,period(id,e)+' · '+weekdays[offDay(i)]+' off · '+e.morale+'% morale','“'+issue+'”');
    facts([['Hourly',money(rate)],['Paid',money(e.paid)],['Owed',money(e.earned)]]);
    if(e.earned)link('payStaff','Review payroll','Clear all outstanding pay',payroll,!!e.overdue);
    if(e.left)return;
    hint(skillText(i));
    const act=(type,choice)=>run({type,i,choice},()=>employee(e));
    if(e.next!==null)link('moveShift','Cancel shift change','Tomorrow · '+period(id,{late:e.next}),()=>act('shift',e.late));
    else link('moveShift','Switch to '+(e.late?'opening':'closing'),period(id,{late:!e.late})+(e.worked===day()?' · Tomorrow':' · Next hour'),()=>act('shift',!e.late));
    if(!e.trained)link('train','Train · '+money(info.rates[i]*10),'Improve '+roles[i].toLowerCase()+' skills · From wallet',()=>act('train'));
    if(rate<info.rates[i]+2)link('raise','Raise to '+money(rate+1)+' / hour','Improve morale · '+money(36*(rate+1))+' per week',()=>act('raise',rate+1));
    link('release','End employment',e.earned?'Settle wages first':'Review dismissal',()=>{
      page('End employment?',()=>employee(e));
      note(info.names[i]+' will leave today. You cannot rehire them for four days.');
      link('endContract','Confirm dismissal','All wages cleared',()=>run({type:'dismiss',i},team));
      link('retain','Keep employee','Return to contract',()=>employee(e));
    }).disabled=!!e.earned;
  }
  function payroll(){
    page('Payroll');
    const due=owing(b),gap=payGap(d,id);
    facts([['Shop cash',money(till(d,id))],['Owed',money(due)],['Shortfall',money(gap)]]);
    for(const e of b.staff)line(info.names[e.i]+(e.left?' · Left':e.overdue?' · Overdue':''),money(e.earned));
    if(due){
      const action=link('payReview','Settle '+money(due),gap?money(gap)+' from wallet · Review':'From shop cash · Review',()=>{
        page('Confirm payroll',payroll);
        facts([['From shop',money(due-gap)],['Wallet',money(gap)],['Total',money(due)]]);
        note('This pays all earned hours through the last completed trading hour. Wages have already been counted as an expense.');
        link('payNow','Pay '+money(due),'Send wages to staff',()=>run({type:'pay',amount:due,gap},payroll),true);
        link('payLater','Cancel','Back to payroll',payroll);
      },true);
      action.disabled=life.cash<gap;
      if(action.disabled)hint('Add '+money(gap-life.cash)+' to your wallet or wait for more sales.');
    }
    link('autoPay',b.auto?'Automatic pay is on':'Automatic pay is off',b.auto?'Switch to manual payment':'Enable Friday payments',()=>run({type:'auto',choice:!b.auto},payroll));
    hint('Friday close uses settled shop cash only. A shortfall holds the whole payroll. Late pay hurts morale. Unpaid staff leave after three days.');
    if(!b.staff.length)link('recruit','Interview applicants','Choose roles, shifts and hourly rates',team);
    if(b.events.length)label('Staff and payment history');
    for(const v of b.events)line('Day '+v.day+' · '+v.line,v.amount?money(v.amount):'');
  }
  function stock(){
    page('Inventory');
    const s=product(d,id),max=room(d,id),records=id==='records',qty=Math.min(12,max-s.stock);
    const panel=el('div',body,null,'stockPanel');
    const heading=el('div',panel,null,'ownerLine');
    el('b',heading,info.item);el('b',heading,s.stock+' / '+max);
    const slots=el('div',panel,null,'shopSlots');
    for(let i=0;i<max;i++)el('i',slots,null,i<s.stock?'filled':'');
    facts([['Received',b.today.received],['Sold',b.today.units],['Unfilled',b.today.lost+' orders']]);
    if(records){
      link('replenish','Order three · ₦60','Pay from wallet and refill now',()=>order('stock'),s.stock<=3).disabled=s.stock>3;
      note('Dami serves listeners during active play. At opening, regular delivery buys three copies if there’s space and ₦60 in the till after wages.');
    }else{
      if(qty)link('replenish','Express delivery · '+money(qty*(p.branch.i?4:2)),qty+' units now · Courier fee from wallet',()=>order('property/express'),!s.stock);
      hint('Suppliers charge per unit sold. Standard deliveries arrive at opening. A stock clerk can bring extra units.'+(p.branch.i?'':' At closing, some surplus bread goes stale and costs ₦2 per loaf to return.'));
    }
    label('At opening · '+info.open+':00');
    for(let i=0;i<(records?2:3);i++){
      const copy=i===0?'No standing order':i===1?records?'Up to three copies':'Up to '+(11+(max-16)/2)+' at opening':'Extra units cost '+money(p.branch.i?2:1)+' each in freight';
      link('supply-'+i,supplies[i]+(b.supply===i?' · Active':''),copy,()=>run({type:'supply',choice:i},stock)).disabled=b.supply===i;
    }
    link('setPrices','Customer pricing',money(sellingPrice(d,id))+' per item · '+policies[b.pricing],pricing);
  }
  function pricing(){
    page('Selling price',stock);
    note('Price changes affect incoming customers. Value pricing brings more people in. Premium prices can protect margins but cost you regulars if service falls short.');
    const cost=id==='records'?20:sellingPrice(d,id,1)-p.branch.margin;
    policies.forEach((title,i)=>{
      const price=sellingPrice(d,id,i);
      link('price-'+i,title+' · '+money(price),money(price-cost)+' margin before wages and overhead',()=>run({type:'pricing',choice:i},stock),i===b.pricing).disabled=i===b.pricing;
    });
    hint(id==='records'?'Margin assumes ₦20 per replacement record.':'The supplier revises the base price as the branch expands. Personal purchases retain the counter price.');
  }
  function customers(){
    page('Customers');
    facts([['Satisfaction',b.score+'%'],['No stock',b.today.lost],['Walked away',b.today.queue]]);
    hint('Customer feedback affects future demand. Resolve complaints by the following evening. A reply helps, but you still need to fix the problem.');
    if(!b.reviews.length)note('Customer comments will appear after the shop starts trading.');
    for(const r of b.reviews){
      const panel=el('div',body,null,'shopReview');
      const heading=el('div',panel,null,'ownerLine');
      el('b',heading,r.author+' · Day '+r.day);el('b',heading,'★'.repeat(r.stars)+'☆'.repeat(5-r.stars));
      el('div',panel,'“'+r.line+'”');
      if(active(day(),r)){
        const options=el('div',panel,null,'estateTabs');
        for(const choice of ['call','credit']){
          const btn=el('button',options,choice==='call'?'Apologise':'Credit '+money(id==='showroom'?15:5));
          btn.dataset.action=choice+'-'+r.key;
          btn.onclick=()=>run({type:'reply',key:r.key,choice},customers);
        }
      }else if(r.stars<=2)el('small',panel,r.reply||'Response window closed');
    }
    link('fixStock','Review stock','Check outstanding demand',stock);
    link('fixTeam','Review team','Check coverage at busy times',team);
  }
  function accounts(){
    page('Profit & loss');
    const today=b.today,week=b.days.slice(0,7),sum=k=>week.reduce((s,r)=>s+k(r),0);
    facts([['Today so far',signed(profit(today))],['Last close',b.days.length?signed(a.net):'—'],['Last 7 days',signed(sum(profit))]]);
    if(week.length)body.append(chart(week));
    link('todayReport','Today so far',today.units+' sold · View costs and margin',()=>report(today));
    for(const r of b.days)link('report-'+r.day,weekdays[(r.day-1)%7]+' · Day '+r.day+' · '+signed(profit(r)),money(r.sales)+' sales · '+r.rating+'% satisfied',()=>report(r));
    if(!week.length)hint('The first daily statement arrives at midnight.');
  }
  function report(r){
    page(r.day?'Day '+r.day+' close':'Today so far',accounts);
    line('Customer sales · '+r.units+' units',money(r.sales));
    line(id==='records'?'Distributor orders':'Stock, freight and returns',money(-r.goods));
    line('Agency cover',money(-r.cover));
    line('Employee wages earned',money(-r.payroll));
    line('Paid from wallet',money(-r.direct));
    line(profit(r)>=0?'Net profit':'Net loss',signed(profit(r)),profit(r)>=0?'gain':'loss');
    facts([['Received',r.received],['Wasted',r.waste],['Missed',r.queue+r.lost]]);
    note(money(r.paid)+' in wage payments. Payments settle wages already expensed. Withdrawals do not reduce profit.');
    hint(id==='records'?'Record orders count as costs when purchased. The first six records came with the deed.':'Only sold units incur supplier charges. Delivery fees, service credits and training come from your wallet.');
    link('backAccounts','Profit & loss','Compare days',accounts);
  }
  return {overview,open};
}
