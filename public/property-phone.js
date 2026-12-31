import {businessPhone} from './business-phone.js';
import {profit,owing} from './business.mjs';
import {lien,hold,payoff} from './credit.mjs';
import {properties,listing,valuation,account,available,portfolio,ready,rate,rent,serviceFee,
  fitCost,repairCost,sale,dailyWage,staffing,residents,term,money} from './property.mjs';
import {capacity,status} from './city-growth.mjs';

const pct=n=>(n>0?'+':'')+n.toFixed(1)+'%';
function el(tag,parent,text,cls){
  const node=document.createElement(tag);
  if(text!=null)node.textContent=text;
  if(cls)node.className=cls;
  parent.append(node);return node;
}
function metric(parent,label,value){
  const block=el('div',parent);
  el('small',block,label);el('b',block,value);
}
function trend(parent,series,large=false){
  const last=series.at(-1),change=(last/series[0]-1)*100;
  const wrap=el('div',parent,null,change<0?'marketLine down':'marketLine');
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 124 40');svg.setAttribute('aria-hidden','true');
  const hi=Math.max(...series),lo=Math.min(...series);
  const pts=series.length>1?series:[last,last];
  const path=pts.map((v,i)=>(2+120*i/(pts.length-1))+','+(hi===lo?20:35-30*(v-lo)/(hi-lo))).join(' ');
  for(const [tag,points] of [['polygon','2,40 '+path+' 122,40'],['polyline',path]]){
    const line=document.createElementNS(ns,tag);
    line.setAttribute('points',points);svg.append(line);
  }
  wrap.append(svg);
  el('small',wrap,series.length===1?'Opening quote':pct(change)+(large?' · '+(series.length-1)+'d':''));
}
const icons={
 Flat:'M5 28V5H20V28M20 13H28V28M10 10h4m-4 5h4m-4 5h4M2 28H30',
 House:'M3 15L16 4L29 15M6 13v15h20V13M13 28v-9h6v9',
 Shop:'M3 13l3-8h20l3 8Q26 20 20 14Q16 20 12 14Q6 20 3 13M6 17v11h20V17M14 28v-7h5v7'
};
function symbol(parent,p){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true');
  const line=document.createElementNS(svg.namespaceURI,'path');
  line.setAttribute('d',p.shop?icons.Shop:p.kind==='Villa'||p.kind==='Residence'?icons.House:icons.Flat);
  svg.append(line);parent.prepend(svg);
}
export function propertyPhone({life,begin,button,dialog,body,driverId,minute,feedback,track,changed,finance,manageLoan}){
  const d=life.district,book=d.property;
  let tab='Homes',back;
  const owner=businessPhone({life,dialog,body,button,start,facts,feedback,changed,detail,hub,minute,driverId});
  const day=()=> 'Day '+book.day;
  function start(title,text,previous){
    begin(title,text);
    dialog.classList.add('realty');
    back=previous;
  }
  function facts(pairs){
    const grid=el('div',body,null,'estateFacts');
    for(const [label,value] of pairs)metric(grid,label,value);
  }
  function line(p){
    const a=account(d,p.id);
    if(hold(d,p.id))return 'Bank sale · Day '+hold(d,p.id).until;
    if(!a)return ready(d,p)?p.kind:status(p.branch,d.development[p.id],minute());
    if(p.shop)return money(available(d,p))+' due';
    if(tab==='Owned'&&a.balance)return (a.left?'Rented · ':'')+money(a.balance)+' due';
    if(a.left)return money(a.asking)+'/day · '+a.left+'d left';
    return a.asking?'To let · '+money(a.asking)+'/day':'Owner use';
  }
  function hub(selected=tab){
    tab=selected;
    const total=portfolio(d);
    start('Property market',day()+' · Lagos   /   Prices update at midnight');
    facts([['Deeds',total.count],['Asset value',money(total.assets)],['To collect',money(total.collect)]]);
    const tabs=el('div',body,null,'estateTabs');
    for(const t of ['Homes','Businesses','Owned']){
      const b=el('button',tabs,t);b.dataset.action='tab-'+t;
      b.setAttribute('aria-pressed',String(t===tab));
      b.onclick=()=>{feedback('');hub(t)};
    }
    const list=properties.filter(p=>tab==='Owned'?account(d,p.id):tab==='Homes'?!p.shop:p.shop);
    if(!list.length)el('p',body,'Your deeds will appear here. Browse homes or businesses to review an offer.','estateHint');
    for(const p of list){
      const a=account(d,p.id),b=button(p.title,p.town+' · '+line(p),()=>detail(p),false,'lot-'+p.id);
      b.className='estateItem'+(a?' held':'');
      symbol(b,p);
      const right=el('div',b,null,'estateQuote');
      el('b',right,money(valuation(d,p)));
      trend(right,book.areas[p.town]);
    }
    el('small',body,tab==='Businesses'?'Unfinished shops show estimated prices.':'Neighbourhood prices · Last seven daily changes','estateHint');
  }
  function action(p,key){
    if(!dialog.open)return;
    const result=life.trade(key==='stock'?key:'property/'+key,p.id,minute(),driverId());
    feedback(result.message);
    if(result.ok)changed(p);
    if(result.ok&&key==='sell')hub();else detail(p);
  }
  function confirm(p,key,title,explain,pairs){
    start(title,p.title+' · '+p.town,()=>detail(p));
    facts(pairs);
    el('p',body,explain,'estateHint');
    button('Confirm '+(key==='sell'?'sale':key==='buy'?'purchase':'work'),
      key==='sell'?'Transfer ownership and settle the balance':'Pay from your wallet',()=>action(p,key),true,'confirm-'+key);
    button('Cancel','Return without changes',()=>detail(p),false,'cancelProperty');
  }
  function manageHome(p,a){
    const unit=book.units[p.id],fee=serviceFee(d,p);
    const asking=a.asking||rent(d,p);
    facts([['Condition',unit.condition+'%'],[a.asking?'Agreed rate':'Market rent',money(asking)+'/day'],['After service',money(asking-fee)+'/day']]);
    if(a.left){
      el('div',body,residents[a.tenant]+' · '+a.left+' of '+term+' days left. '+(a.renew?'Renewal offered at the same rent.':'You get the keys back when the lease ends.'),'estateNote');
      button(a.renew?'End after this lease':'Offer renewal','Paid daily at midnight · '+money(fee)+' service fee',()=>action(p,'renew'),false,'renew');
    }else{
      if(a.asking){
        el('div',body,'Advertised for '+a.vacant+' days. '+(a.asking>rent(d,p)*1.28?'Above local budgets. Lower your asking rent.':'Waiting for a tenant.'),'estateNote');
        button('Withdraw listing','Return to personal use',()=>action(p,'withdraw'),false,'withdrawListing');
      }
      if(unit.condition>=60)button(a.asking?'Change asking rent':'List for rent',term+'-day lease · Prices lock at move-in',()=>lease(p),false,'lease');
      if(!unit.improved){
        const cost=fitCost(p);
        button('Renovate · '+money(cost),'Woven rug and pendant lighting · Higher appraisal',()=>confirm(p,'improve','Renovate for '+money(cost)+'?',
          'The work raises the valuation and market rent. The cost is added to your investment.',[['Current value',money(valuation(d,p))],['Work',money(cost)]]),false,'improve');
      }
    }
    if(unit.condition<100){
      const cost=repairCost(d,p);
      button('Repairs · '+money(cost),unit.condition<60?'Required before a new lease':'Restore to 100% condition',
        ()=>confirm(p,'repair','Repair for '+money(cost)+'?','Tenants will only consider a home in at least 60% condition.',
        [['Condition',unit.condition+'%'],['After work','100%']]),false,'repair');
    }
  }
  function lease(p){
    start('Set asking rent',p.title+' · '+term+' days · '+money(serviceFee(d,p))+' daily service fee',()=>detail(p));
    const a=account(d,p.id);
    el('div',body,'You cannot sleep here while listed or sell during a lease. The first payment arrives a full day after move-in. Changing rent restarts the search.'+(p.id==='suite'?' Your wake-up point will reset.':''),'estateNote');
    ['Quick let','Market rate','Premium'].forEach((name,i)=>{
      const ask=rate(d,p,i),key=['quick','market','premium'][i];
      const b=button(name+' · '+money(ask)+'/day',['Usually lets overnight','Allow about two days','Four days or longer'][i]+' · '+money(ask-serviceFee(d,p))+' net',
        ()=>action(p,key),i===1,key);
      b.disabled=a.asking===ask;
    });
    button('Cancel','Keep current use',()=>detail(p),false,'cancelLease');
  }
  function business(p,a){
    const b=a.business;
    button('Run business',b.staff.length+' / 2 employees · '+b.score+'% satisfied · '+money(owing(b))+' wages due',()=>owner.open(p.id),true,'manageShop');
    if(!p.branch){
      facts([['Records',d.records.stock+' / 6'],['Sold',d.records.sold],['Sales',money(a.receipts)]]);
      button('Restock · ₦60','Three records · Dami takes orders from 09:00 to 22:00',()=>action(p,'stock'),false,'stock').disabled=d.records.stock>3;
      return;
    }
    const s=d.development[p.id],qty=Math.min(12,capacity(p.branch,s)-s.stock);
    facts([['Stock',s.stock+' / '+capacity(p.branch,s)],['Sales today',money(a.pending)],['Costs today',money(a.pending-profit(b.today))],
      ['Missed orders',s.missed],['Today’s net',money(profit(b.today))],['Last close',money(a.net)]]);
    if(a.balance<0)el('div',body,money(-a.balance)+' in outstanding costs will come out of future profits.','estateNote');
    button('Agency cover · '+staffing[a.team],money(dailyWage(p,a.team))+' per full shift · Change coverage',()=>{
      start('Agency cover',p.title+' · This is your basic counter service. Personal hires are paid separately.',()=>detail(p));
      staffing.forEach((label,i)=>{
        const key=['lean','standard','full'][i];
        button(label+' · '+money(dailyWage(p,i))+'/day',['One sale per hour at most','Serve normal demand','One extra customer per hour when stocked'][i],
          ()=>action(p,key),a.team===i,key).disabled=a.team===i;
      });
      button('Back to business','Keep current team',()=>detail(p),false,'backStaff');
    },false,'staff');
    if(qty)button('Express delivery · '+money(qty*(p.branch.i?4:2)),qty+' units now · Regular deliveries at opening',()=>action(p,'express'),false,'express');
  }
  function statement(p,a){
    start('Income statement',p.title+' · Since purchase · '+day(),()=>detail(p));
    const revenue=a.receipts+(p.branch?a.pending:0);
    const costs=a.costs+a.overhead+(p.shop?a.business.today.payroll:0);
    const net=revenue-costs-a.expenses-a.finance;
    const change=valuation(d,p)-a.basis;
    facts([[p.shop?'Gross sales':'Gross rent',money(revenue)],['Operating costs',money(costs)],['Paid directly',money(a.expenses)],
      ['Net income',money(net)],['Withdrawn',money(a.drawn)],['Balance',money(p.id==='records'?d.records.till:a.balance)]]);
    facts([['Value change',money(change)],['Total return',money(net+change)],['On investment',pct(100*(net+change)/a.basis)]]);
    el('div',body,(p.branch?'Staff and stock costs settle against sales at midnight. Express couriers are paid directly. ':
      p.shop?'Stock orders are paid directly. ':'Service fees come out of rent. Repairs are paid directly. ')+
      (a.finance?'Net includes '+money(a.finance)+' paid in interest and fees. ':'')+
      'Return includes the change in market value before resale fees.','estateNote');
    if(p.shop)button('Daily accounts','See the last 14 days under Profit & loss',()=>owner.open(p.id),false,'manageShop');
    button('Back to property','Manage '+p.title,()=>detail(p),false,'backDetails');
  }
  function detail(p){
    const a=account(d,p.id),value=valuation(d,p),due=available(d,p),branch=p.branch;
    start(p.title,p.town+' · '+p.kind+' · '+day(),()=>hub());
    const hero=el('div',body,null,'estateHero');
    metric(hero,a?'Market value':ready(d,p)?'Asking price':'Estimated value',money(value));
    trend(hero,book.areas[p.town],true);
    if(!a){
      if(!p.shop)facts([['Market rent',money(rent(d,p))+'/day'],['Service',money(serviceFee(d,p))+'/day'],['Condition',book.units[p.id].condition+'%']]);
      else if(branch){
        const s=d.development[p.id];
        facts([['Yesterday',s.yesterday+' sold'],['Unit margin',money(branch.margin)],['Staff / day',money(dailyWage(p,1))]]);
        el('div',body,status(branch,s,minute())+' · Earnings follow stock and customer sales. Costs settle nightly.','estateNote');
      }else el('div',body,'Dami starts at ₦45 per record, about one sale every 45 seconds of active play from 09:00 to 22:00. Six records included.','estateNote');
      if(hold(d,p.id))el('div',body,'Repossessed by Quay Bank. Sales resume on day '+hold(d,p.id).until+'. Existing tenants can stay until their lease ends.','estateNote');
      else if(!p.shop)button('Explore a mortgage','From '+money(Math.ceil(value*.2))+' down · Compare terms',()=>finance(p.id),life.cash<value,'finance');
      if(p.shop&&ready(d,p)&&life.cash<value)el('div',body,'Short by '+money(value-life.cash)+'. Earn cash on deliveries or withdraw savings at the quay bank.','estateNote');
      if(ready(d,p))button('Review purchase',life.cash<value?money(value-life.cash)+' more needed':'Pay '+money(value)+' from your wallet',
        ()=>confirm(p,'buy','Buy for '+money(value)+'?',p.shop?'Acquire the operating business. Income depends on sales and costs. Resale carries a 4% fee.':
        'Use it as a home or rent it out. Resale carries a 4% fee. Prices can rise or fall.',
        [['In wallet',money(life.cash)],['After purchase',money(life.cash-value)]]),true,'reviewBuy').disabled=life.cash<value;
    }else{
      const gain=value-a.basis;
      facts([['Invested',money(a.basis)],['Value change',(gain>0?'+':'')+money(gain)],['Collected',money(a.drawn)]]);
      if(due)button('Collect '+money(due),p.shop?'Transfer settled takings':'Transfer rent to your wallet',()=>action(p,'collect'),true,'collectIncome');
      const loan=lien(d,p.id);
      if(loan)button('Manage mortgage',money(payoff(loan))+' owed · '+money(value-payoff(loan))+' equity',()=>manageLoan(loan),false,'manageMortgage');
      if(p.shop)business(p,a);else manageHome(p,a);
      button('Income statement','Costs, income and investment return',()=>statement(p,a),false,'statement');
      if(!a.left)button('Review sale','4% agent fee · View net proceeds',()=>{
        const deal=sale(d,p);
        confirm(p,'sell',deal.net<0?'Pay '+money(-deal.net)+' to sell?':'Sell for '+money(deal.net)+' net?',
          'Transfers the deed and closes this account. Includes outstanding income and costs.'+(p.shop?' Staff contracts end. Final wages of '+money(deal.wages)+' are deducted.':'')+(deal.stock?' Missing records cost '+money(deal.stock)+'.':'')+
          (deal.mortgage?' Quay Bank receives '+money(deal.mortgage)+' to clear your mortgage.':'')+
          (deal.net<0?' Pay the remaining shortfall from your wallet.':'')+
          (p.id==='suite'?' Furnishings and your wake-up point will be cleared.':''),
          [['Valuation',money(value)],['Fee',money(deal.fee)],['Balance',money(deal.remainder)]]);
      },false,'reviewSale');
    }
    button('Get directions','Track in '+p.town,()=>track(p),false,'trackProperty');
    button('All properties','Return to the market',()=>hub(),false,'backMarket');
  }
  return {hub,owner,view:id=>detail(listing(id)),back:()=>back,reset:()=>{dialog.classList.remove('realty','ownerPhone');delete dialog.dataset.shop;back=null}};
}
