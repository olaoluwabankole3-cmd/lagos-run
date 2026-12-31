import {careerAction,misconduct,rosterHour} from './careers.mjs';
import {closeBank,bankAction} from './banking.mjs';
import {settleDay} from './property.mjs';
import {tradeHour,delivery,recordsHour,recordSales,businessAction} from './business.mjs';
import {advanceGrowth} from './city-growth.mjs';
import {readCare,recover,treat,settle} from './care.mjs';
import {passengerState,ticketAction} from './terminal.mjs';
import {claimFlight} from './flight.mjs';
import {payRide} from './ikeja.mjs';
import {airAction,readAir,runLimit} from './dead-air.mjs';
import {actAtQuay,readQuayStory,recordCatch} from './quay-stories.mjs';
import {districtState,trade,shopTick} from './quay.mjs';
import {offences} from './traffic-law.mjs';
const key='lagos-run:island:1';
export const stations=['Radio off','Marina Sound 96.3','Island Nights 101.5'];
export const finishes=[
  ['Factory',null],['Lagoon','#008e89'],['Palm gold','#eaa129'],['Oxblood','#931634'],['Indigo','#354abb'],['Pearl','#f0eaca']
];
export function repairQuote(damage){
  return Number.isFinite(damage)&&damage>0?15+Math.ceil(50*Math.min(1,damage)):0;
}
export function islandLife(storage,otherIncome=()=>0){
  let stored;
  try{stored=JSON.parse(storage.getItem(key));}catch{}
  const vehicle=index=>{
    const car=stored?.cars?.[index];
    return {finish:Number.isInteger(car?.finish)&&finishes[car.finish]?car.finish:0,fuel:Number.isFinite(car?.fuel)?Math.max(0,Math.min(car.fuel,100)):100,tuned:car?.tuned===true};
  };
  function profile(id){
    const source=stored?.drivers?.[id];
    const read=(key,max=1e9,fallback=0)=>Number.isFinite(source?.[key])?Math.max(0,Math.min(max,source[key])):fallback;
    return {health:readCare(source?.health),reputation:read('reputation',100,50),driven:read('driven'),run:read('run'),energy:read('energy',1,1),outfit:Math.floor(read('outfit',stored?.district?.prints===true?4:3)),fares:Math.floor(read('fares'))};
  }
  const visited=new Set(Array.isArray(stored?.visited)?stored.visited.filter(i=>Number.isInteger(i)&&i>=0&&i<4096):[]);
  const data={linkPaid:stored?.linkPaid===true,district:districtState(stored?.district),visited:[...visited],drivers:[profile(0),profile(1)],balance:Number.isSafeInteger(stored?.balance)?stored.balance:0,
    trust:Number.isSafeInteger(stored?.trust)?Math.max(0,Math.min(3,stored.trust)):0,
    registration:['car','bus'].includes(stored?.registration?.style)&&Number.isInteger(stored.registration.color)?
      {style:stored.registration.style,color:stored.registration.color&0xffffff}:null,
    cars:Array.from({length:7},(_,i)=>vehicle(i))};
  data.tickets=(Array.isArray(stored?.tickets)?stored.tickets:[]).filter(t=>
    t&&Object.hasOwn(offences,t.kind)&&typeof t.place==='string'&&typeof t.plate==='string'&&
    typeof t.details==='string'&&Number.isSafeInteger(t.fee)&&t.fee>0&&t.fee<=500);
  const amounts={mart:145,records:185,kitchen:105,cloth:165,bank:320};
  const record=data.incidents={active:null,shops:{}};
  for(const id of Object.keys(amounts)){
    const old=stored?.incidents?.shops?.[id];
    record.shops[id]={
      count:Number.isSafeInteger(old?.count)?Math.max(0,old.count):0,
      until:Number.isSafeInteger(old?.until)?Math.min(Date.now()+180000,old.until):0,
      outcome:['caught','escaped','abandoned'].includes(old?.outcome)?old.outcome:null
    };
    const pending=stored?.incidents?.active;
    if(pending?.id===id)record.active={id,paid:pending.paid===true,witness:pending.witness===true};
  }
  data.passenger=passengerState(stored?.passenger);
  data.story=readQuayStory(stored?.story,data.district.orders);
  data.air=readAir(stored?.air,data.story.stage==='done');
  if(data.district.suite.spawn)data.air.spawn=false;
  // Keep one standard vehicle available for missions and failed pickups.
  data.impounds=[];
  for(const entry of Array.isArray(stored?.impounds)?stored.impounds:[]){
    if(!Number.isInteger(entry?.car)||entry.car<0||entry.car>6||
      (entry.car===2&&!data.registration)||![0,1].includes(entry.station)||
      data.impounds.length>=5||data.impounds.some(t=>t.car===entry.car))continue;
    data.impounds.push({car:entry.car,station:entry.station,verified:entry.verified===true,
      until:Number.isSafeInteger(entry.until)?Math.min(entry.until,Date.now()+120000):0});
  }
  const booking=stored?.custody;
  const holdSeconds=(level,surrender)=>(surrender?12:18)+level*6;
  data.custody=null;
  if(booking&&Number.isInteger(booking.level)&&booking.level>=1&&booking.level<=5&&Number.isSafeInteger(booking.until)){
    const level=booking.level,surrender=booking.surrender===true;
    const money=n=>Number.isSafeInteger(n)&&n>0?Math.min(500,n):0;
    data.custody={level,surrender,station:booking.station===1?1:0,
      until:Math.min(Date.now()+1000*holdSeconds(level,surrender),booking.until),
      fine:money(booking.fine),seized:money(booking.seized)};
  }
  let run=null;
  let duty=null,dirty=false;
  function save(){
    if(!dirty)return;
    try{storage.setItem(key,JSON.stringify(data));dirty=false;}catch{return false;}
  }
  function pay(price){
    if(price>data.balance+otherIncome())return false;
    data.balance-=price;dirty=true;save();return true;
  }
  return {
    get tickets(){return data.tickets},
    cite({kind,plate,place,details=''}){
      const fee=offences[kind][1];
      data.tickets.push({kind,plate,place,details,fee});dirty=true;save();return fee;
    },
    payTicket(ticket){
      const i=data.tickets.indexOf(ticket);
      if(i<0||this.cash<ticket.fee)return false;
      data.balance-=ticket.fee;data.tickets.splice(i,1);dirty=true;save();return true;
    },
    heldCar(index){return data.impounds.find(t=>t.car===index);},
    towTicket(station){return data.impounds.find(t=>t.station===station);},
    verifyCar(station){
      const ticket=this.towTicket(station);
      if(!ticket)return false;
      ticket.verified=true;dirty=true;save();return true;
    },
    statement(station,car){
      const ticket=this.towTicket(station);
      if(!ticket?.verified||ticket.car!==car||data.custody)return false;
      ticket.until=0;dirty=true;save();return true;
    },
    reclaim(station,car){
      const ticket=this.towTicket(station);
      if(data.custody||!ticket||ticket.car!==car||!ticket.verified)return false;
      const fee=ticket.until>Date.now()?50:0;
      if(fee&&this.cash<fee)return false;
      data.balance-=fee;data.impounds.splice(data.impounds.indexOf(ticket),1);
      dirty=true;save();return true;
    },
    get custody(){return data.custody;},
    book(driver,level,surrender,station,seized=0,car=null){
      if(data.custody)return data.custody;
      level=Math.max(1,Math.min(5,Math.round(level)||1));
      const fine=Math.min(Math.max(0,this.cash),level*(surrender?25:50));
      this.reputation(driver,-2);
      data.balance-=fine;
      if(Number.isInteger(car)&&car>=0&&car<7&&(car!==2||data.registration)&&
        data.impounds.length<5&&!this.heldCar(car)){
        data.impounds.push({car,station,verified:false,until:Date.now()+120000});
      }
      data.custody={level,surrender,station,fine,seized,until:Date.now()+1000*holdSeconds(level,surrender)};
      dirty=true;save();return data.custody;
    },
    get bail(){return data.custody?data.custody.level*35+40:0;},
    get remaining(){return data.custody?Math.max(0,Math.ceil((data.custody.until-Date.now())/1000)):0;},
    discharge(early=false){
      if(!data.custody)return false;
      if(this.remaining){
        if(!early||this.cash<this.bail)return false;
        data.balance-=this.bail;
      }
      data.custody=null;dirty=true;save();return true;
    },
    get incident(){return record.active;},
    shopHistory(id){return record.shops[id];},
    reportShop(id,driver,witness){
      if(record.active||!Object.hasOwn(amounts,id)||record.shops[id].until>Date.now())return false;
      record.active={id,witness:!!witness,paid:false};
      record.shops[id].count++;
      misconduct(data.district,id);
      this.reputation(driver,-(witness?4:3));
      dirty=true;save();return true;
    },
    handover(){
      const a=record.active;
      if(!a||a.paid)return 0;
      a.paid=true;
      data.balance+=amounts[a.id];
      dirty=true;save();return amounts[a.id];
    },
    settleShop(caught){
      const a=record.active;
      if(!a)return 0;
      const shop=record.shops[a.id];
      const seized=caught&&a.paid?Math.min(amounts[a.id],Math.max(0,this.cash)):0;
      data.balance-=seized;
      shop.outcome=caught?'caught':a.paid?'escaped':'abandoned';
      shop.until=Date.now()+Math.min(180000,60000+30000*shop.count);
      record.active=null;dirty=true;save();return seized;
    },
    get air(){return data.air;},
    get run(){return run;},
    cancelRun(){run=null;},
    tickRun(dt){
      if(!run)return false;
      run.left-=dt;
      if(run.left>0)return false;
      run=null;return true;
    },
    airAction(key,site,id,option){
      const result=airAction(data.air,key,site,{unlocked:data.story.stage==='done',cash:this.cash,run,option});
      if(!result.ok)return result;
      if(key==='spawn'&&data.air.spawn)data.district.suite.spawn=false;
      if(key==='dispatch')run={to:'studio',left:runLimit};
      if(key==='finishRun')run=null;
      if(key==='rest')data.drivers[id].energy=1;
      data.balance+=result.delta;
      this.reputation(id,result.rep);
      save();return result;
    },
    get story(){return data.story;},
    quayAction(action,site,minute,id,options={}){
      const result=actAtQuay(data.story,action,site,{orders:data.district.orders,cash:this.cash,minute,score:options.score,finish:options.finish});
      if(result.ok){
        data.balance+=result.delta;
        this.reputation(id,result.rep);
        save();
      }
      return result;
    },
    penalty(id,amount){
      const paid=Math.min(Math.max(this.cash,0),amount);
      this.reputation(id,-2);data.balance-=paid;save();return paid;
    },
    tradeTime(minute,dt){
      const r=data.district.records,before=r.stock;
      if(!recordSales(data.district,minute,dt,shopTick))return;
      dirty=true;
      if(r.stock!==before)save();
    },
    get passenger(){return data.passenger;},
    ticket(i,key,tag){
      if(!ticketAction(data.passenger,i,key,tag))return false;
      dirty=true;save();return true;
    },
    settleFlight(f){
      const money=claimFlight(f);
      if(money){data.balance+=money;data.district.ikeja.flights++;dirty=true;save();}
      return money;
    },
    settleAirport(trip){
      const amount=payRide(data.district.ikeja,trip);
      if(amount){data.balance+=amount;dirty=true;save();}
      return amount;
    },
    get district(){return data.district;},
    develop(start,minutes,disrupted=false,closed=false,shopClosed=false){
      if(Math.floor(start)===Math.floor(start+minutes))return false;
      const d=data.district;
      const changed=advanceGrowth(d.development,start,minutes,{
        delivery:(p,s,normal)=>delivery(d,p,s,normal),
        shift:(p,s,demand,hour)=>tradeHour(d,p,s,demand,hour),
        hour:h=>{recordsHour(d,h,shopClosed);rosterHour(d,h,closed)},
        midnight:()=>{settleDay(d,disrupted);closeBank(d)}
      });
      dirty=true;
      return changed;
    },
    work(request,minute,site,driver=0){
      const profile=data.drivers[driver];
      if(!profile)return {ok:false,message:'Choose a driver.'};
      const result=careerAction(data.district,request,minute,site,profile);
      if(result.ok){
        if(result.rep)this.reputation(driver,result.rep);
        if(request.type==='finish')profile.energy=Math.max(0,profile.energy-.12);
        dirty=true;save();
      }
      return result;
    },
    manage(id,request,minute){
      const result=businessAction(data.district,id,request,this.cash,minute);
      if(result.ok){data.balance+=result.delta;dirty=true;save()}
      return result;
    },
    bank(request){
      const result=bankAction(data.district,request,this.cash);
      if(result.ok){
        data.balance+=result.delta;
        dirty=true;save();
      }
      return result;
    },
    trade(action,site,minute,id){
      const result=trade(data.district,action,site,minute,this.cash,data.drivers[id]?.energy);
      if(result.ok){
        data.balance+=result.delta;
        if(site==='suite'&&action==='wake'&&data.district.suite.spawn)data.air.spawn=false;
        if(result.gain)data.drivers[id].energy=Math.min(1,data.drivers[id].energy+result.gain);
        if(action==='meal'||action==='rest')data.drivers[id].energy=1;
        if(action==='buy')data.drivers[id].outfit=4;
        if(action==='deliver'){this.reputation(id,3);recordCatch(data.story);}
        dirty=true;save();
      }
      return result;
    },
    arrive(){data.district.rides++;dirty=true;save();},
    explore(id){
      if(visited.has(id)||id<0||id>=4096)return false;
      dirty=true;visited.add(id);data.visited.push(id);return true;
    },
    get districts(){return visited;},
    reputation(id,change){
      const p=data.drivers[id];p.reputation=Math.max(0,Math.min(100,p.reputation+change));dirty=true;
    },
    expose(id,body,amount){
      if(!Number.isFinite(amount)||amount<=0)return;
      const c=data.drivers[id].health,before=c.injury;
      body.hurt=c.injury=Math.min(1,Math.max(body.hurt,c.injury)+amount);
      c.treated=false;dirty=true;
      if(!before||Math.floor(10*before)!==Math.floor(10*c.injury))save();
    },
    recover(id,body,dt,speed){
      const c=data.drivers[id].health;
      if(!c.injury&&!body.hurt)return;
      const fresh=body.hurt>c.injury+.05;
      recover(c,body,dt,speed);dirty=true;
      if(fresh)save();
    },
    treat(id,body,ride){
      const fee=treat(data.drivers[id].health,body,ride);
      if(fee){dirty=true;save()}
      return fee;
    },
    payHospital(id){
      const n=settle(data.drivers[id].health,this.cash);
      if(n){data.balance-=n;dirty=true;save()}
      return n;
    },
    profile:id=>data.drivers[id],
    dress(id,tint){
      if(!Number.isInteger(tint)||tint<0||tint>(data.district.prints?4:3))return;
      data.drivers[id].outfit=tint;dirty=true;save();
    },
    drink(id,regular=false){
      const price=regular?5:10;
      const driver=data.drivers[id];
      if(!driver||driver.energy>=.99||this.cash<price)return false;
      driver.energy=1;
      return pay(price);
    },
    rest(id){data.drivers[id].energy=1;dirty=true;save();},
    activity(id,vehicle,speed,dt){
      const p=data.drivers[id],before=p.energy;
      if(vehicle==='car')p.driven+=speed*dt;
      const sprinting=vehicle==='foot'&&speed>4.35;
      if(sprinting)p.run+=speed*dt;
      const endurance=18+Math.min(16,p.run/70);
      const recovery=vehicle!=='foot'||speed<2?.046:.008;
      p.energy=Math.max(0,Math.min(1,before+(sprinting?-1/endurance:recovery)*dt));
      if(p.energy!==before||sprinting||vehicle==='car'&&speed>0)dirty=true;
    },
    get registration(){return data.registration;},
    register(style,color){
      if(!['car','bus'].includes(style)||data.registration||!Number.isInteger(color)||this.cash<200)return false;
      data.registration={style,color:color&0xffffff};data.cars[2]={finish:0,fuel:100,tuned:false};
      return pay(200);
    },
    sell(){
      if(!data.registration||this.heldCar(2))return false;
      data.registration=null;data.balance+=140;dirty=true;save();return true;
    },
    get linkPaid(){return data.linkPaid;},
    payLink(){
      if(data.linkPaid)return false;
      data.linkPaid=true;data.balance+=300;dirty=true;save();return true;
    },
    get cash(){return data.balance+otherIncome();},
    get trust(){return data.trust;},
    get duty(){return duty;},
    car:i=>data.cars[i],
    consume(index,metres,gas){
      if(!(metres>0))return;
      const car=data.cars[index];
      // Compressed distance for the island map. Hard acceleration uses more fuel.
      car.fuel=Math.max(0,car.fuel-metres*(.006+.004*gas)*(car.tuned?1.1:1));
      dirty=true;
    },
    service(i,action,value){
      const car=data.cars[i];
      if(!car)return false;
      if(action==='bayRepair'){
        const price=repairQuote(value);
        return !!price&&pay(price);
      }
      if(action==='paint'){
        if(!Number.isInteger(value)||!finishes[value]||value===car.finish)return false;
        const price=value?90:0;
        if(this.cash<price)return false;
        car.finish=value;return pay(price);
      }
      if(action==='topup'&&car.fuel<=75&&this.cash>=7){car.fuel+=25;return pay(7);}
      if(action==='pump'&&car.fuel<100&&this.cash>=25){car.fuel=100;return pay(25);}
      if(action==='fill'&&car.fuel<100&&this.cash>=50){car.fuel=100;return pay(50);}
      if(action==='reserve'&&car.fuel<5){car.fuel=5;dirty=true;save();return true;}
      if(action==='tune'&&data.trust>0&&!car.tuned&&this.cash>=300){car.tuned=true;return pay(300);}
      if(action==='repair')return pay(75);
      return false;
    },
    start(plan){
      if(duty||!['ride','express'].includes(plan))return false;
      duty={plan,time:25,ready:false,clean:true};return true;
    },
    cancel(){duty=null;},
    step(dt,delay,damage,inZone,stopped){
      if(!duty)return;
      if(!duty.ready){
        if(duty.plan==='express')duty.time-=dt;
        if(damage>0.035)duty.clean=false;
        if(!delay&&inZone&&stopped)duty.ready=true;
      }
      return duty.ready;
    },
    settle(id=0){
      if(!duty?.ready)return;
      const fee=(duty.plan==='express'?(duty.time>0?550:175):350)+(duty.clean?100:0)+data.trust*50;
      if(duty.clean&&(duty.plan==='ride'||duty.time>0))data.trust=Math.min(3,data.trust+1);
      if(duty.clean)this.reputation(id,5);
      data.drivers[id].fares++;
      duty=null;data.balance+=fee;dirty=true;save();return fee;
    },save,
  };
}

// Two original patterns synthesised at playback time. Schedule against audio
// time so a slow graphics frame doesn't change the tempo or queue old notes.
export function islandRadio(hasVinyl=()=>false){
  const name=()=>station===3?'Lagoon Sessions':stations[station];
  let station=0,bus,next=0,beat=0,sample=null;
  function stop(){
    if(!bus)return;
    const now=bus.context.currentTime;
    const old=bus;old.gain.setTargetAtTime(0,now,.018);
    setTimeout(()=>old.disconnect(),300);bus=null;
  }
  function note(ctx,t,midi,length,volume,wave='triangle',drop=false){
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=wave;
    osc.frequency.value=440*2**((midi-69)/12);
    if(drop)osc.frequency.exponentialRampToValueAtTime(42,t+.08);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(volume,t+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    osc.connect(gain).connect(bus);osc.start(t);osc.stop(t+length+.03);
  }
  return {
    get name(){return name();},
    preview(ctx){
      if(!ctx)return;
      const prior=sample?.prior??station;
      stop();station=3;beat=0;sample={prior,end:ctx.currentTime+12};
    },
    spinRecord(){if(hasVinyl()){sample=null;stop();station=3;beat=0;}},
    cycle(){if(sample)station=sample.prior;sample=null;stop();station=(station+1)%(stations.length+Number(hasVinyl()));beat=0;return name();},
    play(ctx,enabled){
      if(sample&&ctx&&ctx.currentTime>=sample.end){
        stop();station=sample.prior;beat=0;sample=null;
      }
      if(!station||!enabled||!ctx){stop();return;}
      const now=ctx.currentTime,bright=station===1,step=15/(station===3?112:bright?106:83);
      if(!bus){bus=ctx.createGain();bus.connect(ctx.destination);next=now+.02;}
      if(next<now)next=now+.01;
      while(next<now+.22){
        const i=beat%16,bar=Math.floor(beat/16)%4,t=next+(i%2?.012:0);
        if(station===3){
          const base=[50,55,52,57][bar],pluck=[0,4,7,9,12,9,7,4];
          if(i===0||i===7||i===10)note(ctx,t,54,.16,.06,'sine',true);
          if(i%2)note(ctx,t,94,.042,.004,'square');
          if([0,6,9,14].includes(i))note(ctx,t,base-12+(i===6?7:0),.32,.058,'sine');
          if(i%2===0)note(ctx,t,base+12+pluck[(i/2+bar*2)%8],.24,.022);
          if(i%4===3)for(const n of [4,7,14])note(ctx,t,base+n,.16,.013,'sine');
          next+=step;beat++;continue;
        }
        const root=(bright?[48,53,55,53]:[45,41,48,43])[bar];
        if([0,6,10].includes(i))note(ctx,t,53,.18,.068,'sine',true);
        if(i%2===0)note(ctx,t,100,.042,.005,'square');
        if([0,3,8,11].includes(i))note(ctx,t,root-12+(i===11?7:0),.44,.059,'sine');
        if((bright?[2,5,10,13]:[0,7]).includes(i))
          for(const p of [7,12,(!bright&&bar===0)?15:16,19])note(ctx,t,root+p,bright?.22:1.15,.012);
        if([1,4,7,9,12,14].includes(i))note(ctx,t,root+[19,24,21,19,14,12][[1,4,7,9,12,14].indexOf(i)],.29,.016,'sine');
        next+=step;beat++;
      }
    },
  };
}
