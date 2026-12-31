import {shops,freeCash,sellingPrice,person,onDuty,owing} from './business.mjs';
import {careerPhone} from './career-phone.js';
import {careerLine,employer,task} from './careers.mjs';
import {bankPhone} from './bank-phone.js';
import {alertText} from './banking.mjs';
import {hold} from './credit.mjs';
import {propertyPhone} from './property-phone.js';
import {portfolio,listed,quote,account} from './property.mjs';
import {marketPremium,projects,level,price,phase,hours,status,capacity} from './city-growth.mjs';
import {servicePoints,nextService,ticketCode,gateName,hallName,bagTags} from './terminal.mjs';
import {addresses,inIkeja,runs,curb} from './ikeja.mjs';
import {currentQuote,mainlandSites,mainlandDeck,towns,markets,stopsML} from './mainland.mjs';
import {viSites,viDeck,clubOpen,hitBeat,beatTime} from './victoria.mjs';
import {ikoyiSites,marinaAccess,counters,estates} from './lekki.mjs';
import {airScenes} from './air-scenes.js';
import {airQuest} from './dead-air.mjs';
import {finishes,stories,stallPrice} from './quay-stories.mjs';
import {linkX,docks,stops,fittings,mart,groceries,specials,menu,total,records,venues,openAt,centerX,shoreZ,secondsToDock} from './quay.mjs';
import {clockText} from './foundation.mjs';

export function districtPhone({workSite,growth,link,fly,rideShuttle,railAvailable,rideRail,collectVI,startAudio,get,life,quay,player,driverId,minute,seconds,board,equip,wait,allowed,onPause,onDelivery,showGuide,mission,onStory,playerName,party,spinRecord,pursuit,audio,reward}){
  const dialog=get('islandPhone'),body=get('islandContent'),header=get('islandTitle'),copy=get('islandCopy');
  const money=n=>'₦'+n.toLocaleString('en-NG');
  const district=life.district,story=life.story;
  let pin=null,feedback='';
  const distance=t=>Math.hypot(t.x-player.position.x,t.z-player.position.z);
  const local=()=>player.position.z>=370&&Math.abs(player.position.x-centerX)<=44&&player.position.z<=440;
  const tripTarget=()=>district.order==='collect'?'catch':district.order==='return'?'kitchen':null;
  const scenes=airScenes({life,quay,player,driverId,playerName,dialog,body,begin,button,row,close,nearby,locate,
    clearPin:()=>{pin=null;},minute,wait,audio,reward,feedback:message=>{get('islandFeedback').textContent=message;}});
  const quest=()=>!pin&&!tripTarget()?(airQuest(life.air,life.run)||(story.active&&district.orders?stories[story.stage]:null)):null;
  const target=()=>pin||tripTarget()||quest()?.[0];
  function guide(){
    const key=target();
    if(!key)return null;
    if(!local()&&key!=='marina')return stops.marina;
    return stops[key];
  }
  function nearby(){
    const p=player.position;
    if(inIkeja(p.x,p.z))return servicePoints.find(s=>distance(s)<2)||addresses.find(s=>distance(s)<2.35);
    if(mainlandDeck(p.x,p.z)){
      const counter=projects.find(s=>Math.hypot(s.x-p.x,605.7-p.z)<2.28&&district.development[s.id].built>=s.finish);
      return counter||mainlandSites.find(s=>distance(s)<(s.kind==='rail'?1.85:2.36));
    }
    if(viDeck(p.x,p.z))return viSites.find(s=>distance(s)<2.45);
    if(p.z>=410&&p.z<457&&p.x>=-224&&p.x<=-68)return ikoyiSites.find(s=>distance(s)<2.45);
    if(p.z>530&&p.z<630){
      const site=counters.find(c=>Math.hypot(p.x-linkX-c.x,p.z-c.z)<(c.estate?2.8:2.35)&&(!c.estate||c.id!==c.estate.id||p.z>570));
      if(site)return site;
    }
    if(local()){
      if(district.career.job?.shift?.stage==='floor'){
        const step=task(district);
        if(distance(stops[step.site])<(step.site==='catch'?2.5:1.36))return {id:step.site,title:step.name,work:true};
      }
      const dx=p.x-stops.mart.x,z=p.z-shoreZ;
      if(!openAt(mart,minute())&&Math.abs(dx)<2.5&&Math.abs(z-40)<2.3)return {id:'mart',title:'Quay Fresh · Opening hours'};
      if(openAt(mart,minute())&&quay.inMart(p.x,p.z)){
        if(z>46&&z<48&&Math.abs(dx)<2.65)return {id:'mart',title:'Pay Bisi at checkout'};
        if(z<48&&z>41&&Math.abs(dx)>1.45)return dx<0?{id:'drinks',title:'Browse drinks'}:{id:'snacks',title:'Browse snacks'};
      }
      if(quay.inSuite(p.x,p.z)){
        if(distance(stops.suiteBed)<2.45&&district.suite.owned)return {id:'suiteBed',title:'Rest in the bedroom'};
        if(distance(stops.suite)<2.05)return {id:'suite',title:district.suite.owned?'Manage Eko House':'View Eko House'};
      }
      const spot=scenes.nearby(distance);
      if(spot)return spot;
    }
    const index=docks.findIndex(t=>distance(t)<=2.8);
    if(index!==-1)return {dock:index,title:'Ferry to '+docks[1-index].name};
    if(distance(stops.stall)<2.6&&p.z>shoreZ+3.7)return {id:'stall',title:'Jetty Market'};
    if(distance(stops.catch)<2.52&&p.z>shoreZ+3.7)return {id:'catch',title:'Talk to Kunle'};
    if(openAt(records,minute())&&quay.inRecords(p.x,p.z)&&Math.abs(p.x-stops.records.x)>1.75&&p.z>shoreZ+41&&p.z<shoreZ+46)
      return {id:'listen',title:'Preview Lagoon Sessions'};
    if(distance(stops.records)<2.36&&p.z<shoreZ+47.8)return {id:'records',title:'Talk to Dami'};
    if(!openAt(records,minute())&&Math.abs(p.x-centerX-records.x)<2.5&&Math.abs(p.z-shoreZ-40)<2.25)
      return {id:'records',title:'Lagoon Records · Opening hours'};
    for(const v of venues){
      if(distance(stops[v.id])<3.1&&p.z<shoreZ+26.6)return {id:v.id,title:'Speak to '+v.owner};
      if(!openAt(v,minute())&&Math.abs(p.x-centerX-v.x)<3.7&&Math.abs(p.z-shoreZ-20)<2.4)
        return {id:v.id,title:v.name+' · Opening hours'};
    }
    const resident=quay.locals.find(a=>a.route&&a.avatar.visible&&a.avatar.position.distanceTo(p)<2.25);
    if(resident)return {resident,title:'Talk to '+resident.name};
  }
  function close(){scenes.clear();dialog.close();feedback='';}
  function begin(title,text,section){
    scenes.clear();market.reset();bank.reset();career.reset();
    if(!dialog.open){onPause();dialog.showModal();}
    get('islandTime').textContent=clockText(minute());
    get('islandBalance').textContent=money(life.cash);
    header.textContent=title;copy.textContent=text;
    get('islandFeedback').textContent=feedback;
    get('islandBack').hidden=section==='home';
    body.replaceChildren();dialog.scrollTop=0;
  }
  function button(title,sub,action,primary=false,id=''){
    const b=document.createElement('button'),h=document.createElement('strong'),s=document.createElement('span');
    h.textContent=title;s.textContent=sub;
    b.append(h,s);if(primary)b.className='highlight';
    if(id)b.dataset.action=id;
    b.onclick=()=>{feedback='';action();};
    body.append(b);return b;
  }
  function locate(key){
    pin=key;close();
  }
  function row(label,sub){
    const item=document.createElement('div'),name=document.createElement('strong'),value=document.createElement('span');
    item.className='tieRow';name.textContent=label;value.textContent=sub;
    item.append(name,value);body.append(item);return item;
  }
  function bonds(){
    const p=life.profile(driverId());
    begin('People of the island','Your reputation belongs to this driver. The people at the quay remember work done by either driver.');
    row(driverId()?'Tare':'Tomi','Reputation  '+p.reputation+'/100');
    for(const [name,value,max,note] of [
      ['Sade',story.ties.sade,5,'3 earns ₦100 off the stall'],
      ['Kunle',story.ties.kunle,5,'Each point adds ₦5 to stall sales'],
      ['Ayo',story.ties.ayo,5,'3 earns ₦30 extra per print'],
      ['Nneka',story.ties.nneka,5,'2 earns ₦50 off the stall'],
      ['Bisi',life.trust,3,'Each point adds ₦50 per fare']
    ]){
      const item=row(name,'●'.repeat(value)+'○'.repeat(max-value));
      const small=document.createElement('small');small.textContent=note;item.append(small);
    }
    if(life.air.partner){
      row('Fola',life.air.partner==='fola'?'Night Market contact':'No longer taking your calls');
      row('Efe',life.air.partner==='efe'?'Radio contact':'Still waiting for the tape');
      row('Courier runs',life.air.jobs+' completed');
    }
    button('Back to the quay','View your work and property',journal);
  }
  function journal(){
    const current=stories[story.stage];
    begin('Àjàlá Quay',current?district.orders?current[2]+'.':'Finish your first delivery for Sade to hear from the bank.':
      story.choice==='share'?'The corrected books are public. Sade has her name back.':'Nneka settled the dispute privately. Sade still remembers your decision.');
    scenes.journal();
    if(current&&district.orders){
      button(current[1],story.active?'Continue · '+current[2]:'Track this story · '+current[2],()=>{
        life.quayAction('track','phone',minute(),driverId());
        pin=null;close();
      },true,'trackStory');
      if(story.active)button('Return to main route','Keep this checkpoint for later',()=>{
        life.quayAction('hold','phone',minute(),driverId());pin=null;close();
      },false,'holdStory');
    }else if(!district.orders)button('Find Sade','Track the red kitchen',()=>locate('kitchen'),true,'findSade');
    button('People of the island','Trust, reputation and benefits',bonds,false,'bonds');
    button('Adire workshop','Earn up to ₦130 per print · '+story.prints+' sold',()=>locate('cloth'),false,'dyePin');
    button(story.owned?'Your stall · '+finishes[story.finish].name:'Jetty Market',story.owned?money(story.till)+' to collect · Track property':
      story.stage==='done'?money(stallPrice(story))+' · Track property':'Opens after Opening night · Track stall',()=>locate('stall'),false,'stallPin');
  }
  function work(action,site,options){
    if(nearby()?.id!==site)return close();
    const result=life.quayAction(action,site,minute(),driverId(),options);
    feedback=result.message;
    if(result.ok){
      pin=null;
      if(action==='launch'||action==='settle')onStory(action,result.delta);
      if(site==='stall')quay.decorate(story,playerName());
    }
    service(site);
  }
  function offerStory(id){
    if(!district.orders||stories[story.stage]?.[0]!==id)return;
    if(!story.active){
      button(stories[story.stage][1],'Continue this story',()=>{
        life.quayAction('track','phone',minute(),driverId());pin=null;service(id);
      },true,'trackStory');
      return;
    }
    const ask=(title,sub,key)=>button(title,sub,()=>work(key,id),true,key);
    switch(story.stage){
      case 'invite':
        copy.textContent='Nneka · “Sade paid once for that fish. My book shows two charges. Can you bring me Kunle’s copy before I close the account?”';
        ask('Check the ledger','Find Kunle under the blue canopy','ledger');break;
      case 'slip':
        copy.textContent='Kunle · “Look at the numbers. Same boat, same date, same fish. I sent the slip twice when the signal dropped.”';
        ask('Take both receipts','Show the matching numbers to Sade','receipt');break;
      case 'appeal':
        copy.textContent='Sade · “They say I ordered twice. Clear my name at the traders’ meeting, or take the bank’s bigger fee and settle in private.”';
        ask('Publish the correction','₦250 at the bank · Gain trust and reputation','share');
        button('Keep it private','₦400 at the bank · Lose Sade’s trust and reputation',()=>work('quiet',id),false,'quiet');break;
      case 'file':
        copy.textContent=story.choice==='share'?'Nneka · “The traders have both copies. I’ll put in a good word for you when that stall comes up.”':'Nneka · “The extra charge is gone. The traders still think Sade ordered twice.”';
        ask('Close the account','Collect '+money(story.choice==='share'?250:400),'settle');break;
      case 'cloth':copy.textContent='Ayo · “The jetty stall opens tonight. Help me print the awning. Land three good stamps and it’s ours.”';break;
      case 'menu':
        copy.textContent=story.choice==='share'?'Sade · “I saved you my best recipe. Take this menu to the striped stall beside the jetty.”':'Sade · “I promised Ayo a menu. Take it straight to the jetty. We can talk about the bank another day.”';
        ask('Pick up the menu','Take the awning and menu to Jetty Market','menu');break;
      case 'launch':ask('Open for business','Hang the printed awning and earn ₦300','launch');break;
    }
  }
  function stall(){
    begin('Jetty Market',story.owned?'Your stall earns '+money(50+5*story.ties.kunle)+' for each successful print or fish delivery. Total collected · '+money(story.total):
      story.stage==='done'?'The owner is retiring. Your contacts have negotiated '+money(650-stallPrice(story))+' off the asking price.':'Ayo is looking for a partner to reopen this stall.');
    if(story.stage==='done'&&!life.air.partner)button('Fola left a message','Dead Air · The Night Market',journal,false,'airInvite');
    if(!story.owned){
      if(story.stage==='done')button('Buy for '+money(stallPrice(story)),'Own the stall and collect sales',()=>work('buyStall','stall'),true,'buyStall');
      else {offerStory('stall');button('Quay stories','View the next step',journal);}
      return;
    }
    if(story.till)button('Collect '+money(story.till),'Deposit in your wallet',()=>work('collectSales','stall'),true,'collectSales');
    else row('Till','No sales to collect');
    for(const [finish,f] of finishes.entries()){
      const b=button(f.name,story.finish===finish?'Current awning':'Change awning · Free',()=>work('paint','stall',{finish}),false,'paint'+finish);
      b.style.borderLeft='9px solid '+f.ink;
    }
  }
  function workshop(){
    begin('Adire workshop','Stamp when the shuttle crosses the gold band. Match three of five to sell your print.');
    const wrap=document.createElement('div');
    wrap.className='loom';
    wrap.innerHTML='<div class="swatches"></div><div class="trackDye"><i></i><b></b></div>';
    body.append(wrap);
    const pattern=wrap.firstChild,shuttle=wrap.querySelector('b'),zone=wrap.querySelector('i');
    const positions=[.38,.73,.25,.59,.47];
    let round=0,score=0,position=0,elapsed=0,last=performance.now(),lastStamp=-Infinity;
    const stamp=button('Stamp cloth','0 of 5',()=>{
      if(round>=5||performance.now()-lastStamp<230)return;
      lastStamp=performance.now();
      const match=Math.abs(position-positions[round])<=.125;
      const mark=document.createElement('i');mark.className=match?'hit':'miss';
      mark.textContent=match?'◆':'×';pattern.append(mark);
      score+=Number(match);
      if(++round===5){work('print','cloth',{score});return;}
      stamp.lastChild.textContent=score+' matched · '+(5-round)+' left';
      zone.style.left=(positions[round]-.125)*100+'%';
    },true,'stamp');
    zone.style.left=(positions[0]-.125)*100+'%';
    stamp.focus();
    function animate(now){
      if(!dialog.open||!wrap.isConnected)return;
      if(!document.hidden&&!get('turnPhone')?.open)elapsed+=Math.min(80,now-last);
      last=now;
      position=1-Math.abs(1-elapsed/1150%2);
      shuttle.style.left=position*100+'%';
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }
  function bag(){
    const items=district.bag;
    begin('Food bag',items.length+' / 8 items · Stamina '+Math.round(life.profile(driverId()).energy*100)+'%');
    for(const f of menu){
      const count=items.filter(k=>k===f.id).length;
      if(count)button(f.name+' × '+count,'Consume one · Up to +'+f.energy+'% stamina',()=>{
        feedback=life.trade(f.id,'bag',minute(),driverId()).message;bag();
      },false,'use-'+f.id);
    }
    button('Track Quay Fresh','Groceries · 07:00 – 22:00 · East of Lagoon Records',()=>locate('mart'),true,'martPin');
    button('Track Sade’s Kitchen','Hot meals and takeaway · 06:00 – 23:00',()=>locate('kitchen'),false,'foodPin');
  }
  function shopping(id){
    const items=district.basket,price=total(items),pay=id==='mart';
    if(pin==='mart')pin=null;
    function change(action){
      if(nearby()?.id!==id||!dialog.open)return close();
      feedback=life.trade(action,'mart',minute(),driverId()).message;
      shopping(id);
    }
    begin(pay?'Bisi · Checkout':id==='drinks'?'Cold drinks':'Bakery & snacks',
      'Basket '+items.length+' / 8 · '+money(price)+' · '+(pay?'Paid items go to your food bag.':'Pay at the back before leaving.'));
    if(pay&&items.length)button('Pay '+money(price),'Buy everything in the basket',()=>change('checkout'),true,'checkout');
    if(!pay)for(const f of id==='drinks'?groceries.slice(0,2):groceries.slice(2))
      button(f.name+' · '+money(f.price),'Add one · +'+f.energy+'% stamina',()=>change(f.id),false,f.id);
    for(const f of groceries){
      const n=items.filter(k=>k===f.id).length;
      if(n)row(f.name+' × '+n,money(n*f.price));
    }
    if(items.length){
      button('Remove last item','Undo your last selection',()=>change('undo'),false,'undo');
      button('Empty basket','Return all unpaid items',()=>change('clear'),false,'clear');
    }
    if(pay)career.counter('mart');
    button('Keep shopping','Browse both walls of the shop',close,false,'browse');
  }
  let destination=null;
  const market=propertyPhone({life,begin,button,dialog,body,driverId,minute,
    finance:id=>bank.apply(id),manageLoan:l=>bank.loan(l),
    feedback:text=>{feedback=text},
    track:p=>{
      pin=destination=null;
      if(p.id==='suite'||p.id==='records')locate(p.id);
      else{destination=p.id;close()}
    },
    changed:p=>{
      if(p.id==='suite')quay.setSuite(district.suite);
      if(p.id==='records')quay.setRecords(district.records);
    }
  });
  const bank=bankPhone({life,begin,button,dialog,body,feedback:text=>{feedback=text},
    track:()=>locate('bank'),changed:()=>quay.setSuite(district.suite,hold(district,'suite')),
    property:id=>market.view(id),homes:()=>market.hub('Homes')
  });
  let workPin=null;
  const career=careerPhone({life,begin,button,dialog,body,driverId,playerName,minute,quay,scenes,wait,
    site:workSite,feedback:text=>{feedback=text},bank:bank.hub,
    track:(key,exit=true)=>{pin=workPin=key;destination=null;if(exit)close()},
    clear:()=>{if(workPin&&pin===workPin)pin=null;workPin=null}
  });
  function atWork(id){
    const b=account(district,id)?.business;
    if(!b)return;
    const present=b.staff.filter(e=>onDuty(id,e,district.property.day,minute()/60));
    const names=present.map(e=>person(id,e.i)).join(' and ');
    button('Run business',names?names+' on duty':'Manage shifts, pay and stock',()=>market.owner.open(id),false,'manageShop');
    for(const e of present){
      const actor=id==='records'?quay.employee(e.i):growth.employee(id,e.i);
      if(!actor?.visible||actor.position.distanceToSquared(player.position)>28)continue;
      const name=person(id,e.i);
      button('Speak to '+name,'Check in during the shift',()=>{
        const stock=id==='records'?district.records.stock:district.development[id].stock;
        const items=id==='records'?'records':id==='showroom'?'jersey packs':'loaves';
        const opening=id==='records'?'I’ve got the new pressing on the deck. We have '+stock+' copies ready to sell.':
          id==='showroom'?'I’ve sorted the kits by size. There are '+stock+' packs ready for the teams.':
          'The first batch is out. We have '+stock+' loaves ready for the morning rush.';
        const message=e.overdue?'I’ve worked my hours, but Friday’s pay hasn’t come through. Please check the payroll.':
          !stock?'We’ve run out of '+items+'. I’ve had to turn people away. Can you arrange a delivery?':
          b.today.queue?'People are leaving the queue. We could use another pair of hands out front.':
          b.today.units?'We’ve sold '+b.today.units+' so far. '+(stock<=3?'Only '+stock+' left. Can we get more in?':'We still have '+stock+' on the shelves.'):opening;
        scenes.converse(actor,name+'   /   '+shops[id].name,message,false,true);
        if(e.check!==district.property.day&&!e.overdue){
          for(const [choice,text] of [['thanks','Thanks for the update. I’ll take it from here.'],['push','Just get on with it.']])
            button(text,'',()=>{
              const r=life.manage(id,{type:'check',choice,i:e.i},minute());
              feedback=r.message;market.owner.open(id);
            },false,'staff-'+choice);
        }
        button('Let me check the books.','',()=>market.owner.open(id),false,'staff-books');
      },false,'speak-'+e.i);
    }
  }
  const propertyLink=id=>button(account(district,id)?'Manage property':'Property market',
    'View valuation and options',()=>market.view(id),false,'propertyLink');
  const asking=id=>money(quote(district,id));
  const hood=district.lekki;
  function lekkiGuide(){
    const run=runs.find(r=>r.id===destination);
    if(run)return {...curb(run),name:run.from.title+' pickup',id:run.id,job:run};
    const addressI=addresses.find(a=>a.id===destination);
    if(addressI)return {...addressI,name:addressI.title};
    const load=markets.find(a=>a.id===district.mainland.load);
    const ml=mainlandSites.find(s=>s.id===destination)||(!destination&&mainlandDeck(player.position.x,player.position.z)&&
      (projects.find(p=>p.id===district.development.parcel)||load&&markets[1-load.i]));
    if(ml)return {...ml,name:ml.title};
    const vi=viSites.find(s=>s.id===(destination||(viDeck(player.position.x,player.position.z)&&district.vi.target)));
    if(vi)return {...vi,name:vi.title};
    const address=ikoyiSites.find(s=>s.id===destination);
    if(address)return {...address,name:address.title};
    const site=counters.find(c=>c.id===(destination||hood.order));
    if(!site)return;
    const p=player.position,x=p.x-linkX;
    let tx=site.x,tz=site.z;
    const side=Math.sign(site.x),here=Math.sign(x),ax=Math.abs(x);
    // Keep the route through the two doorways and around the display island.
    const insideStore=p.z>597&&p.z<629&&ax>=13&&ax<=39;
    if(insideStore&&(site.estate||here!==side)){
      if(Math.abs(p.z-605)>1){tx=here*15.5;tz=ax>17?p.z:605;}
      else {tx=here*10;tz=605;}
    }else if(site.estate){
      if(p.z>582&&ax<40){tx=0;tz=575;}
      else if(p.z<568&&Math.abs(x-site.x)>18){tx=ax<12?0:here*57;tz=575;}
    }else if(!insideStore){
      if(p.z<570&&ax>40){tx=here*57;tz=575;}
      else if(ax>12&&p.z<597){tx=0;tz=575;}
      else if(Math.abs(p.z-605)>1){tx=0;tz=605;}
      else {tx=16*side;tz=605;}
    }else if(Math.abs(p.z-site.z)>1){
      tx=15.5*side;tz=ax>17?p.z:site.z;
    }
    return {x:linkX+tx,z:tz,name:site.estate?.name||site.title,id:site.id};
  }
  function lekkiMenu(site){
    const {id,estate:e}=site;
    if(destination===id)destination=null;
    const owned=e&&hood.owned.includes(e.id);
    function act(key){
      if(!dialog.open||nearby()?.id!==id)return close();
      const result=life.trade(key,id,minute(),driverId());
      feedback=result.message;
      if(result.ok){
        if(key==='buy')equip(4);
        if(key==='rest')wait((minute()+480)%1440);
        if(key==='pack'){destination=null;return close();}
        if(key==='handover'){reward('Ember Grill delivery',result.message);return close();}
      }
      lekkiMenu(site);
    }
    if(id==='market'){
      begin('Market Pantry','Palm Exchange · '+district.bag.length+' of 8 spaces used in your food bag');
      for(const f of groceries)button(f.name+' · '+money(f.price),'Buy one · +'+f.energy+'% stamina',()=>act(f.id),false,'pantry-'+f.id);
    }else if(id==='adire'){
      begin('Adire Studio','Indigo cotton · Hand dyed at Àjàlá Quay');
      if(district.prints)button('Wear indigo','Already in your wardrobe',()=>{life.dress(driverId(),4);equip(4);close();},true,'wear');
      else button('Buy and wear · ₦120','Keep in your wardrobe',()=>act('buy'),true,'printBuy');
    }else if(id==='grill'){
      const next=estates[hood.deliveries%2];
      begin('Ember Grill','Suya over charcoal · '+hood.deliveries+' orders delivered');
      button('Suya and corn · ₦45','Eat now and restore stamina',()=>act('meal'),false,'grillMeal');
      if(hood.order)button('Return the order','Cancel without payment',()=>act('cancel'),false,'returnMeal');
      else button('Deliver to '+next.name,'Earn '+money(next.fee)+' · Hand over at the gate',()=>act('pack'),true,'pack');
    }else if(e&&id===e.id){
      begin(e.name,owned?'Your gate opens automatically.':'Welcome. Tour the villa for free or enquire about ownership inside.');
      if(hood.order===id)button('Hand over the order','Collect '+money(e.fee),()=>act('handover'),true,'handover');
      button(owned?'Enter the estate':'Request a tour','Wait for the gate to slide open, then walk straight ahead.',()=>{link.visit(id);destination=id+'Home';close();},true,'visit');
    }else if(e){
      if(hold(district,e.id))return market.view(e.id);
      begin(e.name+' · Villa',owned?'Your home in Lekki.':'Purchase includes access for both characters and an automatic gate.');
      if(listed(district,e.id))begin(e.name,'Reserved for tenants. Manage the lease on your phone.');
      else if(owned)button('Sleep eight hours','Restore stamina',()=>act('rest'),true,'sleepVilla');
      else button('Buy villa · '+asking(e.id),'Review the purchase',()=>{
        begin('Buy '+e.name+'?','The deed stays on this browser save.');
        button('Confirm · '+asking(e.id),'Pay from your wallet',()=>act('deed'),true,'deed');
        button('Cancel','Keep touring',()=>lekkiMenu(site),false,'cancelVilla');
      },true,'offerVilla');
      propertyLink(e.id);
    }
    button('Close','Keep exploring',close,false,'leaveVenue');
  }
  function lekkiDirectory(){
    begin('Lekki · Admiralty',hood.deliveries+' deliveries · '+hood.owned.length+' villas owned. Use the Lekki–Ikoyi Bridge on the map to reach the district.');
    for(const c of counters.filter(c=>!c.estate||c.id===c.estate.id)){
      button(c.estate?.name||c.title,c.estate?(hood.owned.includes(c.id)?'Your home':'Free tour · '+asking(c.estate.id)):c.id==='grill'?'Ember Grill · Meals and deliveries':'Palm Exchange · Walk in from the boulevard',()=>{destination=c.id;close();},false,'route-'+c.id);
    }
    if(destination)button('Clear directions','Return to your current job',()=>{destination=null;close();},false,'clearLekki');
  }
  function showTicket(site){
    const s=life.passenger,next=nextService(s);
    begin(ticketCode(s.from)+' · Boarding pass',playerName()+' · '+hallName[s.from]+' departures · Gate '+gateName(s.from));
    row('Baggage receipt',bagTags[s.tag]+' · '+(s.stage==='drop'?'Awaiting drop-off':s.stage==='gate'?'Checked':'Ready to collect'));
    row('Next stop · '+hallName[next.i],next.title+' · '+next.sub);
    button('Continue to '+next.title,'Follow the marker in the terminal',close,true,'leaveVenue');
    if(site===addresses[s.from]&&s.stage!=='claim')button('Cancel check-in','Return your bag and release the seat',()=>{
      if(nearby()===site&&life.ticket(s.from,'cancel'))airportMenu(site);
    },false,'cancelTicket');
  }
  function serviceMenu(site){
    const s=life.passenger,next=nextService(s),i=site.i;
    begin(site.title,hallName[i]+' terminal · Island shuttle');
    if(next!==site)row('Before using this station',next?hallName[next.i]+' · '+next.title:'Visit the check-in counter first.');
    else if(s.stage==='drop'){
      button('Check bag · '+bagTags[s.tag],'Keep the receipt for baggage claim. Then head to Gate '+gateName(i)+'.',()=>{
        if(nearby()===site&&life.ticket(i,'drop'))link.terminal.drop(i,s.tag);
        close();
      },true,'tagBag');
    }else if(s.stage==='gate'){
      row(ticketCode(i)+' · '+playerName(),'Bag loaded for transfer to '+hallName[1-i]+' arrivals');
      button('Scan pass & board','Wait for the next departure · 2 min sightseeing flight',()=>{
        if(nearby()!==site)return close();
        close();rideShuttle(i);
      },true,'scanPass');
    }else{
      row('Carousel 01','Choose the tag shown on your baggage receipt.');
      bagTags.forEach((name,n)=>button(name,'Collect suitcase',()=>{
        if(nearby()!==site)return close();
        if(!life.ticket(i,'claim',n)){feedback='Tag mismatch. Check your boarding pass.';return serviceMenu(site);}
        begin('Baggage collected',name+' · Welcome back, '+playerName()+'.');
        row('Island shuttle',life.passenger.total+' completed trips');
        button('Continue','Explore Ikeja',close,true,'leaveVenue');
      },false,'bag'+n));
    }
    if(next)button('View boarding pass','Check your baggage receipt',()=>showTicket(),false,'viewPass');
    button('Close','Return to the hall',close,false,'leaveVenue');
  }
  function airportGuide(){
    const a=district.ikeja;
    begin('Ikeja · Airport Road',a.fares+' fares · '+a.clean+' clean trips. Take the west road from Surulere or pick Ikeja Airport on the map.');
    if(life.passenger.stage)button("View boarding pass",ticketCode(life.passenger.from),()=>showTicket(),false,"viewPass");
    for(const job of runs)button(job.from.title+' → '+job.to.title,'Your car · '+money(job.pay+(a.pass?40:0))+' plus ₦60 for a clean trip',()=>{destination=job.id;close();},true,'route-'+job.id);
    for(const site of addresses)button(site.title,site.sub,()=>{destination=site.id;close();},false,'route-'+site.id);
    if(destination)button('Clear directions','Resume free roam',()=>{destination=null;close();},false,'clearAirport');
  }
  function airportMenu(site){
    if(destination===site.id)destination=null;
    begin(site.title,site.sub);
    function act(key){
      if(!dialog.open||nearby()!==site)return close();
      const r=life.trade(key,site.id,minute(),driverId());
      if(r.ok&&key==='rest')wait((minute()+480)%1440);
      feedback=r.message;airportMenu(site);
    }
    if(site.kind==='terminal'){
      button(life.passenger.stage?'View boarding pass':'Check in · Island shuttle','Free sightseeing loop · '+life.passenger.total+' trips completed',()=>{
        if(nearby()!==site)return close();
        if(life.passenger.stage||life.ticket(addresses.indexOf(site),'check'))showTicket(site);
      },true,'checkIn');
      button('Lagoon patrol · ₦380','Helicopter · Fly three gates, then hover over H and descend.',()=>briefFlight('heli'),true,'heli');
      button('Island charter · ₦650','Passenger jet · Six gates and a runway landing.',()=>briefFlight('jet'),true,'jet');
      function briefFlight(type){
        const jet=type==='jet';
        begin(jet?'Island charter':'Lagoon patrol',jet?'Fly a passenger charter over Lagos. Hold power and climb until airborne. Release power to cruise. Fly through six gold rings and land heading north.':'Survey the lagoon through three gold rings. Lift off, fly forward and follow the altitude cues. Hover over H before descending.');
        row('Heading and altitude assist','On by default · E or Assist to toggle');
        row('Altitude','Space to climb · Shift to descend');
        row(jet?'Final approach':'Landing',jet?'After gate 6 release power, hold Down, then brake on the runway.':'Release Forward above the pad, then hold Down.');
        button('Start flight',district.ikeja.flights+' successful flights · Return to cancel',()=>{
          if(nearby()!==site)return close();
          close();fly(type);
        },true,'launchFlight');
        button('Back','Return to the flight desk',()=>airportMenu(site),false,'cancelFlight');
      }
    }
    if(site.kind==='hotel')button('Check in · '+money(site.price),'Rest eight hours and restore energy',()=>act('rest'),true,'airportRest');
    if(site.kind==='store'){
      if(district.ikeja.pass)row('Driver pass active','+₦40 per fare');
      else button('Driver pass · ₦350','Permanent ₦40 bonus per completed airport trip',()=>act('pass'),true,'airportPass');
    }
    if(site.kind==='food')button('Grilled croaker · ₦36','Take away in your food bag',()=>act('fish'),true,'airportFood');
    const job=runs.find(r=>r.from===site||r.to===site);
    if(job)button('Track '+job.from.title+' pickup','Drive '+job.name+' to '+job.to.title,()=>{destination=job.id;close();},false,'trackFare');
    button('Close','Return to Airport Road',close,false,'leaveVenue');
  }
  function branch(p){
    if(destination===p.id)destination=null;
    const city=district.development,s=city[p.id],n=phase(p,s),tier=level(p,s),inside=player.position.z>=601;
    const open=hours(p,s,minute());
    function act(key){
      if(!dialog.open||nearby()!==p)return close();
      const result=life.trade(key,p.id,minute(),driverId());
      feedback=result.message;
      if(result.ok&&key!=='unload'&&p.i)destination=markets[0].id;
      branch(p);
    }
    begin(p.title,p.town+' · '+status(p,s,minute()));
    atWork(p.id);propertyLink(p.id);
    if(city.parcel===p.id)button('Hand over supplies · '+money(p.fee),'Complete this delivery',()=>act('unload'),true,'unload');
    if(n<4){
      row('Construction',Math.ceil((p.finish-s.built)/60)+' work hours left');
      row('Crew hours','07:00–12:00 and 13:00–18:00');
    }else{
      if(open&&inside){
        button(p.product+' · '+money(price(p,s)),p.i?'Tejuosho Textiles today · '+money(currentQuote(district,markets[1])):'Take away in your food bag',()=>act('retail'),true,'retail');
        if(tier)button(p.i?'Team order · '+money(price(p,s)-6):'Cold zobo · ₦12',p.i?'Pack two stock units into a discounted jersey bundle':'From the new drinks counter',()=>act('special'),false,'special');
      }else if(open)button('Visit the counter','Walk inside through the centre doors',close,true,'enterBranch');
      else button('Wait until '+p.open+':00','Return at opening time',()=>{wait(p.open*60);branch(p)},true,'waitBranch');
      row('On the shelves',s.stock+' / '+capacity(p,s)+' units');
      row('Yesterday',s.yesterday+' units sold');
      const bonus=marketPremium(city,p.i);
      if(bonus)row(markets[p.i].title,'+'+money(bonus)+' for incoming goods today');
      if(s.missed)row('Unfilled orders today',String(s.missed));
      if(tier<2)row(tier?'Flagship upgrade':p.extension,money(s.capital)+' of '+money(p.threshold*(tier?3:1))+' reinvested');
      else row('Flagship','Full range · Best prices');
    }
    if(!city.parcel&&!s.delivered)button('Find '+p.origin+' · earn '+money(p.fee),
      n<4?'Bring supplies from the original stall to speed up construction.':'Bring stock across Market Road to meet local demand.',
      ()=>{destination=p.supplier;close()},n<4,'findSupplier');
    else if(s.delivered)row('Delivery complete','New shipment tomorrow');
    else if(city.parcel!==p.id)row('Finish your delivery',projects.find(q=>q.id===city.parcel).title);
    button('Close','Return to '+p.town,close,false,'leaveVenue');
  }
  function mainlandMenu(s,review=false){
    if(s.kind==='development')return branch(s);
    if(hold(district,s.id))return market.view(s.id);
    const m=district.mainland,load=markets.find(a=>a.id===m.load);
    if(destination===s.id)destination=null;
    function act(key){
      if(!dialog.open||nearby()!==s)return close();
      if(key==='ride'&&!railAvailable()){feedback='Wait until the police response ends.';return mainlandMenu(s);}
      const result=life.trade(key,s.id,minute(),driverId());
      feedback=result.message;
      if(result.ok){
        if(key==='ride'){close();rideRail(s.i);return;}
        if(key==='source')destination=markets[1-s.i].id;
        if(key==='dispatch'){destination=district.development.parcel;close();return}
        if(key==='rest')wait((minute()+480)%1440);
      }
      mainlandMenu(s);
    }
    begin(s.title,towns[s.i]+' · '+(load?'Carrying '+load.goods.toLowerCase():'Market Road'));
    if(s.kind==='rail'){
      button('Ride to '+towns[1-s.i]+' · ₦10','M1 shuttle · Your vehicle stays where you parked it',()=>act('ride'),true,'railRide');
    }else if(s.kind==='food'){
      const food=menu.find(a=>a.id===s.item);
      button(food.name+' · '+money(food.price),'Pack in food bag · '+district.bag.length+'/8',()=>act('stock'),true,'marketFood');
    }else if(s.kind==='market'){
      if(!load)button(s.goods+' · '+money(s.price),'Today at '+markets[1-s.i].title+' · '+money(currentQuote(district,s)),()=>act('source'),true,'marketBuy');
      else if(load!==s){
        const quote=currentQuote(district,load),bonus=quote-load.payout;
        button('Sell '+load.goods.toLowerCase()+' · '+money(quote),bonus?'Busy market · includes '+money(bonus)+' local bonus':'Complete this trade',()=>act('sell'),true,'marketSell');
      }
      else button('Find '+markets[1-s.i].title,'Cross by road or take the M1 behind the stalls',()=>{destination=markets[1-s.i].id;close();},true,'trackMarket');
      button('Find M1 station','Walk between the stalls',()=>{destination=stopsML[s.i].id;close();},false,'findRail');
    }else if(m.owned.includes(s.id)){
      if(listed(district,s.id))row('Rental','Reserved for tenants');
      else button('Rest at home','Sleep eight hours and restore energy',()=>act('rest'),true,'flatRest');
    }else if(review){
      button('Confirm · '+asking(s.id),'Pay once and keep the keys in this save',()=>act('deed'),true,'flatConfirm');
      button('Cancel','Keep touring',()=>mainlandMenu(s),false,'flatCancel');
    }else button('Buy flat · '+asking(s.id),'Review the purchase',()=>mainlandMenu(s,true),true,'flatOffer');
    if(s.kind==='flat'&&!review)propertyLink(s.id);
    const project=projects.find(p=>p.supplier===s.id);
    if(project){
      const state=district.development[project.id];
      if(!district.development.parcel&&!state.delivered)
        button('Pick up shipment · '+money(project.fee),'Deliver to '+project.title+' across Market Road',()=>act('dispatch'),false,'dispatch');
      else if(district.development.parcel===project.id)
        button('Find '+project.title,'Deliver this shipment',()=>{destination=project.id;close()},false,'trackShipment');
    }
    button('Close','Return to '+towns[s.i],close,false,'leaveVenue');
  }
  function mainlandDirectory(){
    const m=district.mainland;
    begin('Yaba & Surulere','West from Lekki · '+m.deals+' trades · '+m.rides+' shuttle rides. Pick a stop and use Mainland on the map.');
    for(const i of [0,1])for(const s of mainlandSites.filter(a=>a.i===i)){
      button(s.title,towns[i]+' · '+(s.kind==='development'?status(s,district.development[s.id],minute()):s.goods||s.label),()=>{destination=s.id;close();},false,'route-'+s.id);
    }
    if(destination)button('Clear directions','Resume your route',()=>{destination=null;close();},false,'clearML');
  }
  function playSet(site){
    begin('Pulse VI · Live set','Tap on the flash. Two count-in beats, then twelve scoring beats. Reach nine for a one-time ₦200 prize.');
    const ctx=startAudio(),start=performance.now(),hits=new Set();
    const pad=button('Get ready','Tap here or press Space',()=>{
      const ms=performance.now()-start,i=Math.round(ms/beatTime)-3;
      if(i>=0&&i<12&&hitBeat(ms,i))hits.add(i);
    },true,'beatPad');
    pad.style.gridColumn='1/-1';pad.style.touchAction='manipulation';
    pad.focus();
    pad.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)pad.click();}};
    // Use the audio clock so a slow render frame cannot skip a beat.
    const track=ctx?.createGain();
    if(track){
      track.connect(ctx.destination);
      const base=ctx.currentTime;
      for(let n=1;n<=14;n++){
        const tone=ctx.createOscillator(),gain=ctx.createGain(),t=base+n*beatTime/1000;
        tone.frequency.value=n<3?330:n%4===3?880:660;
        gain.gain.setValueAtTime(.1,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.14);
        tone.connect(gain).connect(track);tone.start(t);tone.stop(t+.15);
      }
    }
    function frame(){
      if(!dialog.open||!pad.isConnected||nearby()!==site){track?.disconnect();return;}
      const ms=performance.now()-start,n=Math.floor(ms/beatTime);
      if(n>=15){
        track?.disconnect();
        feedback=life.trade('score:'+hits.size,site.id,minute(),driverId()).message;
        return viMenu(site);
      }
      pad.style.background=n&&ms%beatTime<145?'#fff4ae':'#b09aff';
      pad.firstChild.textContent=n<3?'Count in · '+(3-n):'Beat '+(n-2)+' / 12   ·   '+hits.size+' hits';
      pad.lastChild.textContent='Tap here or press Space';
      requestAnimationFrame(frame);
    }
    frame();
  }
  function viMenu(site,review=false){
    const {id,title,sub,price}=site,v=district.vi;
    if(destination===id)destination=null;
    function act(key){
      if(!dialog.open||nearby()!==site)return close();
      if(key==='valet')feedback=collectVI(site);
      else {
        const result=life.trade(key,id,minute(),driverId());
        feedback=result.message;
        if(result.ok&&key==='accept')destination=v.target;
      }
      viMenu(site);
    }
    begin(title,sub);
    if(site.car!=null){
      if(v.valet.includes(id))button('Collect '+sub,'Valet included · Replaces your parked car',()=>act('valet'),true,'collectVI');
      else if(review){
        button('Confirm · '+money(price),'Permanent valet service and immediate pickup. Replaces your parked car.',()=>act('valet'),true,'collectVI');
        button('Cancel','Keep your current vehicle',()=>viMenu(site),false,'cancelVI');
      }else button('Valet membership · '+money(price),'Collect your garage car here whenever you visit',()=>viMenu(site,true),true,'offerVI');
    }else if(site.gain){
      if(v.target===id)button('Hand over contract','Collect ₦140 from Atlantic Exchange',()=>act('contract'),true,'contractVI');
      button('Order · '+money(price),'Restore up to '+Math.round(site.gain*100)+'% energy',()=>act('order'),true,'orderVI');
    }else if(id==='exchange'){
      if(v.target)button('Track '+viSites.find(s=>s.id===v.target).title,'Your signed contract is ready',()=>{destination=v.target;close();},true,'trackVI');
      else button('Carry a contract · ₦140','Deliver to '+(v.runs%2?'Tide Kitchen':'Pepper Yard')+' · '+v.runs+' completed',()=>act('accept'),true,'acceptVI');
    }else if(!clubOpen(minute()))button('Wait until 20:00','Advance to opening time',()=>{wait(1200);viMenu(site);},true,'waitVI');
    else button('Play a DJ set','Best '+v.best+'/12 · '+(v.best>=9?'Prize claimed':'Score 9 to earn ₦200'),()=>playSet(site),true,'playVI');
    button('Close','Return to the boulevard',close,false,'leaveVenue');
  }
  function viDirectory(){
    begin('Victoria Island','Take the east road from Lekki or use Victoria Island on the map. Enter from Exchange Boulevard.');
    for(const s of viSites)button(s.title,district.vi.target===s.id?'Contract drop · ₦140':s.sub,()=>{destination=s.id;close();},false,'route-'+s.id);
    if(destination)button('Clear directions','Return to your current job',()=>{destination=null;close();},false,'clearVI');
  }
  function ikoyiMenu(site,confirm=false){
    if(hold(district,site.id))return market.view(site.id);
    const {title,id,hotel}=site,price=hotel?site.price:quote(district,id),owned=district.ikoyi.owned.includes(id);
    if(destination===id)destination=null;
    function act(action){
      if(!dialog.open||nearby()!==site)return close();
      const result=life.trade(action,id,minute(),driverId());
      feedback=result.message;
      if(result.ok&&action==='rest')wait((minute()+480)%1440);
      ikoyiMenu(site);
    }
    begin(title,owned?'Your waterfront home · Marina access included':hotel?'A stay includes permanent access to both private piers.':'Waterfront residence · Includes free rest and permanent marina access.');
    if(listed(district,id))row('Rental','Reserved for tenants');
    else if(hotel||owned)button(owned?'Rest at home':'Check in · '+money(price),'Sleep for eight hours and restore energy',()=>act('rest'),true,'ikoyiRest');
    else if(confirm){
      button('Confirm purchase · '+money(price),'Pay from your wallet',()=>act('deed'),true,'ikoyiBuy');
      button('Cancel','Return to the lounge',()=>ikoyiMenu(site),false,'ikoyiCancel');
    }else button('Buy home · '+money(price),'Review purchase',()=>ikoyiMenu(site,true),true,'ikoyiOffer');
    if(!hotel&&!confirm)propertyLink(id);
    button('Close','Return to Ikoyi',close,false,'leaveVenue');
  }
  function home(){
    const next=tripTarget();
    begin('Island phone',local()?'Àjàlá Quay   /   Market district':'Lagos Island   /   City services','home');
    if(pursuit.active())button('Surrender','Pay '+money(pursuit.fine())+' · Lose 2 reputation',()=>{close();pursuit.surrender();},true,'surrender');
    const job=mission();
    button(job.title,'Current objective and city map',job.open,true,'mission');
    const owned=Object.keys(shops).map(id=>account(district,id)?.business).filter(Boolean);
    const overdue=owned.some(b=>b.staff.some(e=>e.overdue));
    button('My businesses',owned.length?(overdue?'Payroll overdue':owned.length+' owned · '+money(owned.reduce((v,b)=>v+owing(b),0))+' wages due'):'Buy a shop, hire staff and manage sales',market.owner.overview,overdue,'myBusiness');
    button('Careers',careerLine(district,minute()),career.hub,false,'careers');
    button('Quay Bank',alertText(district)||money(district.savings)+' saved · Loans, mortgages & credit',bank.hub,false,'bank');
    const estate=portfolio(district);
    button('Property market',estate.count?estate.count+' owned · '+money(estate.collect)+' to collect':'Buy homes, earn rent and manage businesses',
      ()=>market.hub(estate.count?'Owned':'Homes'),false,'property');
    button('Àjàlá Quay',life.air.partner?'Courier runs, Palm Court and your stall':story.stage==='done'?'Dead Air · A message from Fola':story.active?stories[story.stage][2]:'Stories, trust and your market stall',journal,false,'journal');
    button('Ikeja · Airport Road','Passenger fares, hotels and shopping',airportGuide,false,'ikeja');
    button('Mainland','Yaba, Surulere and the M1 shuttle',mainlandDirectory,false,'mainland');
    button('Victoria Island','Valet, courier jobs, dining and Pulse VI',viDirectory,false,'victoria');
    button('Ikoyi · Marina',marinaAccess(district.ikoyi)?'Member · Launch west, jet ski east':'Hotels and waterfront homes',()=>{
      begin('Ikoyi · Marina','Choose Ikoyi Marina on the map or take the east exit on the bridge. Hotels are north of the road, homes and piers to the south.');
      for(const s of ikoyiSites)button(s.title,district.ikoyi.owned.includes(s.id)?'Your home':(s.hotel?'Stay · '+money(s.price):'Buy · '+asking(s.id)),()=>{destination=s.id;close();},false,'route-'+s.id);
      if(destination)button('Clear directions','Return to your job',()=>{destination=null;close();},false,'clearIkoyi');
    },false,'ikoyi');
    button('Lekki · Admiralty','Shopping, Ember Grill and villa tours',lekkiDirectory,false,'lekki');
    button('Food bag · '+district.bag.length+' / 8','Eat, drink or track Quay Fresh and Sade’s Kitchen',bag,false,'bag');
    button('Eko House',district.suite.owned?'Your home · '+district.suite.fitted.length+' of 3 upgrades':'Tour the waterfront apartment · '+asking('suite'),()=>{
      begin('Eko House',district.suite.owned?'Your waterfront home. Manage furniture in the entrance hall or sleep in the bedroom.':'Walk through the open entrance west of Quay FM. View the apartment for free before you buy.');
      button('Track Eko House',local()?'Follow the gold marker':'Take the Old Marina ferry to Àjàlá Quay',()=>locate('suite'),true,'suitePin');
    },false,'suiteListing');
    button('Lagoon Records',district.records.owned?'Your business · '+money(freeCash(district,'records'))+' available':'Buy music or own the shop · Àjàlá Quay',()=>contact('records'),false,'records');
    if(!document.body.hasAttribute('data-solo'))button('Play together',party.status(),()=>party.menu({begin,button,body,row,dialog}),false,'party');
    if(next)button(next==='catch'?'Collect the cooler':'Deliver the catch','Sade’s Kitchen   ·   ₦250 on delivery',()=>locate(next),false,'track');
    else button('Work with Sade','Fish delivery   ·   Earn ₦250',()=>contact('kitchen'),false,'work');
    button('Quay Line 01','Free ferry   ·   Marina ⇄ Àjàlá',timetable,false,'line');
    button('Local directory','Opening hours, calls and directions',directory,false,'directory');
    button('How to play','Controls and city guide',showGuide,false,'controls');
    if(target())button('Directions to '+stops[target()].name,pin?'Clear personal waypoint':'Job marked on map',()=>{pin=null;close();},false,'clear');
  }
  function directory(){
    begin('Local directory','Call a business to check its hours or mark it on the map.');
    for(const v of [...venues,records])button(v.name,v.owner+'   ·   '+(openAt(v,minute())?'Open':'Closed')+'   ·   '+v.open+':00 – '+v.close+':00',()=>contact(v.id),false,'call-'+v.id);
    button('Kunle’s catch','Blue canopy at the quay',()=>contact('catch'),false,'call-catch');
  }
  function contact(id){
    const v=id==='mart'?mart:id==='records'?records:venues.find(v=>v.id===id);
    const r=district.records;
    const line={records:r.owned?'Your record shop has '+r.stock+' copies left. Collect '+money(freeCash(district,'records'))+' at the counter.':'Find the orange storefront east of Quay FM, behind Ayo Adire. Open 09:00 to 22:00. Lagoon Sessions costs ₦60. The business costs '+asking('records')+'.',
      kitchen:district.order?'Bring the cooler back to my counter.':'Come by the kitchen. I pay ₦250 for a run to the fish stall.',
      cloth:district.prints?'The print is in your wardrobe.':'Our indigo adire costs ₦120. You can wear it straight out of the shop.',
      bank:'Your savings balance is '+money(district.savings)+'. Come to the counter for cash deposits or withdrawals.',
      catch:'Look for the blue canopy beside the jetty. I’ll keep the fish on ice for you.'};
    begin(v?.owner??'Kunle',line[id]);
    if(v&&!openAt(v,minute()))get('islandFeedback').textContent='Closed until '+v.open+':00';
    if(id==='records'&&r.vinyl)button('Play Lagoon Sessions','From your record collection',()=>{spinRecord();close();},false,'spin');
    button('Track '+stops[id].name,local()?Math.ceil(distance(stops[id]))+' m away':'Take the ferry from Old Marina',()=>locate(id),true,'locate');
    if(id==='bank')button('Online banking','Manage payments and credit',bank.hub,false,'online');
    button('Other contacts','Open the directory',directory);
  }
  function timetable(){
    const i=Number(local()),eta=secondsToDock(seconds(),i);
    begin('Quay Line 01',docks[i].name+' → '+docks[1-i].name+'. Free crossing. At the jetty, press E or tap Ferry.');
    button(eta?'Boarding in '+Math.ceil(eta)+' s':'Boarding now','Every 36 seconds   ·   Set jetty waypoint',()=>locate(i?'pier':'marina'),true,'directions');
    button('Old Marina access','Use the ferry stop shortcut on the map, or walk to the bend in the bridge.',close);
  }
  function suiteMenu(id){
    const home=district.suite;
    if(pin==='suite')pin=null;
    function use(key){
      if(nearby()?.id!==id||!dialog.open)return close();
      const result=life.trade(key,'suite',minute(),driverId());
      feedback=result.message;
      if(result.ok){
        quay.setSuite(home);
        if(key==='rest')wait((minute()+480)%1440);
      }
      suiteMenu(id);
    }
    if(listed(district,'suite')||hold(district,'suite'))return market.view('suite');
    if(id==='suiteBed'){
      begin('Eko House · Bedroom','Sleep for eight hours to restore stamina.');
      button('Sleep eight hours','Wake at '+clockText((minute()+480)%1440),()=>use('rest'),true,'suiteRest');
      button('Keep exploring','Return to your room',close);
      return;
    }
    if(!home.owned){
      begin('Eko House','Tour the living room on the left and the bedroom on the right. The apartment includes the bed, lounge chairs and full-height lagoon windows.');
      button('Continue the tour','Walk around the apartment',close,false,'tour');
      button('Buy Eko House · '+asking('suite'),'Review the purchase',()=>{
        begin('Buy Eko House?','Both characters can use this home. Furniture upgrades cost extra. Your purchase stays on this browser save.');
        button('Confirm purchase · '+asking('suite'),'Pay from your wallet',()=>use('purchase'),true,'suiteBuy');
        button('Cancel','Keep touring',()=>suiteMenu(id),false,'suiteCancel');
      },true,'suiteOffer');
      propertyLink('suite');
      return;
    }
    begin('Eko House','Welcome home, '+playerName()+'. Rest in the bedroom or furnish the lounge.');
    button(home.spawn?'Use mission checkpoint':'Wake up here','Applies on next load after the first delivery, unless carrying a market order.',()=>use('wake'),true,'suiteWake');
    for(const f of fittings){
      if(home.fitted.includes(f.id))row(f.name,'Installed');
      else button(f.name+' · '+money(f.price),'Buy and install',()=>use(f.id),false,f.id);
    }
    propertyLink('suite');
    button('Back to the apartment','View your furnishings',close,false,'suiteClose');
  }
  function service(id){
    if(id==='suite'||id==='suiteBed')return suiteMenu(id);
    if(id==='stall')return stall();
    const v=id==='mart'?mart:id==='records'?records:venues.find(v=>v.id===id);
    function trade(action){
      if(nearby()?.id!==id)return close();
      const result=life.trade(action,id,minute(),driverId());
      if(result.ok){
        if(id==='records'){
          if(action==='vinyl')spinRecord();
          quay.setRecords(district.records);
        }
        if(action==='buy')equip(4);
        if(action==='deliver')onDelivery();
        if(['accept','collect','deliver'].includes(action))pin=null;
      }
      feedback=result.message;service(id);
    }
    if(v&&!openAt(v,minute())){
      begin(v.name,'Closed. Business hours are '+v.open+':00 – '+v.close+':00.');
      button('Wait until '+v.open+':00','Advance the world clock',()=>{wait(v.open*60);close();},true,'wait');
      return;
    }
    if(['mart','drinks','snacks'].includes(id))return shopping(id);
    if(id==='records'){
      const r=district.records;
      if(pin===id)pin=null;
      begin(records.name,r.owned?'Dami runs the counter. Each record sells for '+money(sellingPrice(district,id))+' during active play.':'Dami · “Give the new pressing a spin. We recorded it just down the lane at Quay FM.”');
      if(!r.vinyl)button('Buy Lagoon Sessions · ₦60','Unlock the record on your radio',()=>trade('vinyl'),true,'vinyl');
      else button('Play Lagoon Sessions','In your collection',()=>{spinRecord();close();},false,'spin');
      if(!r.owned){
        button('View business · '+asking('records'),'Includes six records and a staffed counter',()=>{
          begin('Buy Lagoon Records?','Pay '+asking('records')+' from your wallet. Dami sells one record for ₦45 every 45 seconds of active play from 09:00 to 22:00. Restock three copies for ₦60.');
          button('Confirm purchase · '+asking('records'),'Own the business on this save',()=>trade('deed'),true,'deed');
          button('Go back','Keep browsing',()=>service(id),false,'cancelDeed');
        },false,'viewDeed');
      }else{
        row('Shelf stock',r.stock+' / 6 · '+r.sold+' sold');
        row('Till',money(r.till));
        atWork(id);
        const available=freeCash(district,id);
        if(available)button('Collect '+money(available),'Transfer sales to your wallet',()=>trade('takings'),true,'takings');
        if(r.stock<=3)button('Order three copies · ₦60','Refill the display',()=>trade('stock'),false,'stock');
      }
      propertyLink('records');
      return;
    }
    if(id==='kitchen'){
      begin('Sade’s Kitchen',district.orders?'Good to see you again. What can I do for you?':'Welcome! I need a hand bringing the fresh catch up from the water.');
      offerStory(id);
      if(district.career.job?.id===id)career.counter(id);
      if(story.stage==='invite'&&district.orders)button('A message from Nneka','The second copy · Quay Bank',journal,false,'invitation');
      if(!district.order)button('Take the fish run','Bring back Kunle’s cooler   ·   ₦250',()=>trade('accept'),true,'accept');
      else if(district.order==='return')button('Hand over the cooler','Collect ₦250',()=>trade('deliver'),true,'deliver');
      else button('Find Kunle','Blue stall by the water',()=>locate('catch'),true,'locate');
      button('Jollof and plantain','Restore stamina   ·   ₦40',()=>trade('meal'),false,'meal');
      for(const f of specials)button(f.name+' · '+money(f.price),'Take away · +'+f.energy+'% stamina',()=>trade(f.id),false,f.id);
    }else if(id==='catch'){
      begin('Kunle’s catch',district.order==='collect'?'Sade called ahead. Keep it level, there’s ice in there.':'I supply the kitchen across the square. Sade handles the delivery money.');
      offerStory(id);
      if(district.order==='collect')button('Pick up the cooler','Carry it to Sade',()=>trade('collect'),true,'collect');
      else button('Find Sade’s Kitchen',district.order?'Return with the cooler':'Ask Sade for work',()=>locate('kitchen'),true,'locate');
    }else if(id==='bank'){
      begin('Quay Bank','Nneka   /   Savings balance · '+money(district.savings));
      offerStory(id);
      button('Banking services','Transfers, loans and mortgages',bank.hub,false,'online');
      button('Deposit ₦50','Move cash into savings',()=>trade('deposit'),true,'deposit');
      button('Withdraw ₦50','Move savings back to your wallet',()=>trade('withdraw'),false,'withdraw');
    }else{
      begin('Ayo Adire','Hand-dyed indigo with a geometric print. Choose it later from your driver profile.');
      offerStory(id);
      if(district.career.job?.id===id)career.counter(id);
      button('Print with Ayo','Match three stamps · ₦20 per hit'+(story.ties.ayo>=3?' + ₦30 bonus':''),workshop,story.active&&story.stage==='cloth','print');
      if(!district.prints)button('Buy and wear','Indigo adire   ·   ₦120',()=>trade('buy'),true,'buy');
      else button('Wear your adire','Already owned',()=>{life.dress(driverId(),4);equip(4);close();},true,'wear');
    }
    if(!district.career.job&&employer(id))career.counter(id);
  }
  function interact(place){
    if(place.work)return career.shift();
    if(servicePoints.includes(place))return serviceMenu(place);
    if(addresses.includes(place))return airportMenu(place);
    if(mainlandSites.includes(place))return mainlandMenu(place);
    if(viSites.includes(place))return viMenu(place);
    if(ikoyiSites.includes(place))return ikoyiMenu(place);
    if(counters.includes(place))return lekkiMenu(place);
    if(place.id==='listen')return spinRecord(true);
    if(place.dock!=null){
      const i=place.dock,eta=secondsToDock(seconds(),i);
      begin('Quay Line 01',docks[i].name+' → '+docks[1-i].name+'   ·   Free crossing');
      button(eta?'Wait and board':'Board the ferry',eta?'Skip the '+Math.ceil(eta)+' s wait':'Departing soon',()=>{
        close();if(pin===(i?'pier':'marina'))pin=null;board(i);
      },true,'board');
    }else if(place.resident){
      const person=place.resident;
      scenes.converse(person.avatar,person.name,person.line);
      const tip=['bank','cloth','pier','kitchen','pier','catch'][quay.locals.filter(p=>p.route).indexOf(person)];
      button('Ask for directions','Mark '+stops[tip].name,()=>locate(tip),true,'tip');
    }else if(!scenes.interact(place.id))service(place.id);
  }
  get('islandBack').onclick=()=>{feedback='';(career.back()||bank.back()||market.back()||home)();};
  get('islandClose').onclick=close;
  dialog.addEventListener('close',()=>{feedback='';});
  get('islandButton').onclick=()=>{if(allowed())home();};
  return {dialog,bank:bank.hub,careers:career.hub,resumeShift:career.resumeShift,endShift:career.endShift,
    shiftGuide:career.shiftGuide,lekkiGuide,clearAddress(){destination=null;},sceneFrame:scenes.frame,nearby,interact,guide,local,quest,tripTarget,get pin(){return pin;},clear(){pin=null;},restorePin(key){pin=key;}};
}
