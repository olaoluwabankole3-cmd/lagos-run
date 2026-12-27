import {voiceCue} from './street-voices.js';
import * as T from '/three.module.js';

// Local coordinates of the exported Broad Street tabletop.
function displayGoods(stall){
  if(!stall.group)return;
  const rack=new T.Group();
  stall.group.add(rack);
  function batch(geometry,items){
    const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({roughness:.51}),items.length);
    items.forEach(([x,y,z,w,h,d,color],i)=>{
      mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
      mesh.setColorAt(i,new T.Color(color));
    });
    rack.add(mesh);
  }
  const drinks=[],fruit=[];
  for(let i=0;i<15;i++){
    const x=-.94+i%5*.106,z=.28-Math.floor(i/5)*.119;
    drinks.push([x,1.21,z,.043,.22,.043,0xaedbdc],[x,1.21,z,.044,.071,.044,0x2173ab],
      [x,1.33,z,.027,.03,.027,0xd7f4ff],[x,1.354,z,.021,.02,.021,0x165e93]);
  }
  for(let k=0;k<2;k++)for(let i=0;i<24;i++){
    const x=.12+.138*(i%8)+k*.067;
    if(x>1.11||k&&i>=16)continue;
    fruit.push([x,1.15+.107*k+.01*Math.sin(i),.28-.14*Math.floor(i/8)-.07*k,.071,.068,.07,
      x<.62?(i%3?0x70963c:0x99b644):(i%3?0xf38b1b:0xffab36)]);
  }
  batch(new T.BoxGeometry(),[[-.73,1.018,.08,.66,.166,.54,0x165780],[-.73,1.09,.08,.69,.025,.56,0xa7d8d8]]);
  batch(new T.CylinderGeometry(1,1,1,10),drinks);
  batch(new T.SphereGeometry(1,9,7),fruit);
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=136;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#124041';ctx.fillRect(0,0,768,136);
  ctx.strokeStyle='#ecc777';ctx.lineWidth=5;ctx.strokeRect(8,8,752,120);
  ctx.fillStyle='#ffe3a2';ctx.font='bold 55px sans-serif';ctx.textAlign='center';
  ctx.fillText('IYA BOLA   •   COLD WATER   ₦10',384,88,720);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const board=new T.Mesh(new T.PlaneGeometry(2.15,.38),new T.MeshStandardMaterial({map}));
  board.position.set(0,.73,.447);rack.add(board);
  return rack;
}

import {exchange} from '/face.mjs';
import {onDuty} from '/neighbours.mjs';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const pos=p=>p.avatar.position;
const facing=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z);
const at=(p,goal)=>distance(pos(p),goal)<.19;
const safe=(p,time)=>!p.reacting&&!p.riding&&p.mind.evade<=time&&
  !(p.mind.incident?.until>time)&&!(p.mind.reporting>time);

// The queue follows the stall frontage. Buyers step out into a separate lane
// before walking back past the line. Leave the other side open to the player.
export function marketLayout(workplaces,free){
  const vendor=workplaces.find(w=>w.role==='vendor');
  const customer=workplaces.find(w=>w.role==='customer');
  if(!customer||!vendor)return;
  const {s,c}=vendor.stall;
  const slot=(d,r=0)=>({x:vendor.x+c*d+s*r,z:vendor.z-s*d+c*r});
  const sign=[1,-1].find(k=>Array.from({length:10},(_,i)=>slot(1+.46*i,k*1.36)).every(p=>free(p.x,p.z)));
  if(!sign)return;
  const queue=[slot(.99),slot(2.08,.08*sign),slot(3.22,-.08*sign)];
  const exits=[slot(1.02,1.36*sign),slot(4.72,1.36*sign),slot(4.72)];
  if(![...queue,...exits].every(p=>free(p.x,p.z)))return;
  Object.assign(customer,queue[0],{counter:queue[0]});
  const buyers=[customer];
  for(const [i,name] of ['Taiwo','Ebi'].entries()){
    const w={...queue[i+1],name,castId:i,role:'customer',yaw:customer.yaw,counter:queue[0],
      line:i?'I need cold water before I get on that bus.':'I’m waiting for Iya Bola. She knows my order.'};
    workplaces.push(w);buyers.push(w);
  }
  const friends=[];
  for(const d of [-2.6,6.6,-4.8]){
    const spots=[slot(d-.78),slot(d+.78),slot(d,1.28*sign)];
    if(spots.some(p=>!free(p.x,p.z)||workplaces.some(w=>distance(p,w)<.9)))continue;
    for(const [i,name] of ['Kemi','Obi','Funmi'].entries()){
      const w={...spots[i],name,castId:[6,4,9][i],yaw:facing(spots[i],slot(d,.42*sign)),role:'resident',
        line:['We’re deciding whether to take the ferry.','The danfo is quicker if the road is clear.','I promised to meet my sister at the jetty.'][i]};
      friends.push(w);workplaces.push(w);
    }
    break;
  }
  return {vendor,buyers,friends,queue,exits};
}

const stories=[
  [['Have you seen the traffic on Broad Street?',0],['Since morning! Let’s take the ferry.',1],['Wait for me, I need to call my sister.',2]],
  [['Did Sade save us any plantain?',2],['She said come before the lunch rush.',0],['Then why are we still here?',1]],
  [['That yellow bus is going to CMS.',1],['How much is it today?',2],['Ask the conductor before you enter.',0]]
];
const orders=[
  ['Aunty, one cold water please.','Ten naira. Here you go.'],
  ['Is this one cold?','Straight from the ice. Ten naira.'],
  ['One bottle, abeg.','Ten naira. Safe journey, o.']
];

function line(actor,listener,text,others=[],tone=''){
  const motion=exchange(actor.avatar,listener.avatar,text,tone,'',others.map(p=>p.avatar));
  const cue=voiceCue(actor,text);
  // Keep the existing facial performance on the same clock as the spoken turn.
  const speed=cue?motion.track.duration/(cue[1]+.09):1;
  actor.mind.line=text;
  return {tick(dt){motion.tick(dt*speed);return motion.track.time>=motion.track.duration},
    stop(){if(actor.mind.line===text)actor.mind.line=null;motion.stop()}};
}

export function streetMarket(layout,social){
  if(!layout?.vendor.person||layout.buyers.some(w=>!w.person))return null;
  const vendor=layout.vendor.person,people=layout.buyers.map(w=>w.person);
  const group=layout.friends.map(w=>w.person).filter(Boolean);
  const {queue,exits}=layout;
  const stock=displayGoods(vendor.stall);
  vendor.managed=true;
  for(const p of group)p.socialId="broad-"+p.name;
  for(const p of people){p.vendor=vendor;p.socialId=p.name==='Nneka'?'customer':'customer-'+p.name}
  let current,order,leaving,stage,sale,dialog,round,turn,pause,receipt,active;
  const members=[vendor,...people,...group];
  function cancelSale(){
    sale?.voice?.stop();
    if(sale){
      vendor.mind.offer=null;
      sale.buyer.mind.offer=null;
    }
    sale=null;
  }
  function reset(){
    cancelSale();dialog?.stop();dialog=null;
    current=null;order=people.slice();leaving=null;stage=0;round=turn=receipt=0;pause=.7;active=false;
    for(const p of members){p.mind.errand=null;p.mind.purchase=null;p.mind.line=null}
    vendor.buyer=order[0];
  }
  reset();
  function direct(p,goal,activity,look){
    p.mind.errand={goal,activity,look};
  }
  function update(dt,time,minute,player,speaker){
    if(stock)stock.visible=!vendor.stall.broken;
    const nearby=distance(pos(vendor),player)<42;
    if(!nearby||!onDuty(vendor,minute)){
      if(active)reset();
      return;
    }
    active=true;
    const buyer=order[0];
    vendor.buyer=buyer;
    if(leaving){
      if(at(leaving,exits[stage])){
        if(++stage===exits.length){order.push(leaving);leaving=null;stage=0}
      }
      if(leaving)direct(leaving,exits[stage],'leaving',exits[stage]);
    }
    for(const [i,p] of order.entries())direct(p,queue[i],i?'queue':'shopping',i?pos(order[i-1]):pos(vendor));
    const ready=!leaving&&buyer&&at(buyer,queue[0])&&at(vendor,vendor)&&
      safe(buyer,time)&&safe(vendor,time)&&speaker!==buyer&&speaker!==vendor&&
      distance(pos(buyer),pos(vendor))<1.18&&Math.abs(pos(buyer).y-pos(vendor).y)<.15;
    if(!ready){
      if(sale?.paid)leaving=order.shift();
      cancelSale();
    }else{
      if(!sale)sale={buyer,phase:0,t:0,lines:orders[receipt%orders.length]};
      sale.t+=dt;
      if(sale.phase<2){
        if(!sale.voice&&sale.t>.32){
          const first=sale.phase===0;
          sale.voice=line(first?buyer:vendor,first?vendor:buyer,sale.lines[sale.phase]);
        }
        if(sale.voice?.tick(dt)){
          sale.voice.stop();sale.voice=null;sale.phase++;sale.t=0;
        }
      }else{
        const t=sale.t;
        vendor.mind.offer={kind:'offer',peer:pos(buyer),elapsed:t};
        buyer.mind.offer={kind:'receive',peer:pos(vendor),elapsed:t};
        if(t>=.76&&!sale.paid){
          sale.paid=true;receipt++;
          buyer.mind.purchase={kind:'carry',start:time,end:time+8};
          buyer.mind.purchases=(buyer.mind.purchases??0)+1;
        }
        if(t>=1.48){cancelSale();leaving=order.shift();leaving.mind.errand=null}
      }
    }
    if(group.length!==3)return;
    const fallback=stories[round%stories.length];
    const story=social?.story(fallback)??fallback;
    if(story!==current){
      dialog?.stop();dialog=null;turn=0;current=story;
    }
    const [text,index,tone]=story[turn],who=group[index];
    const next=story[(turn+1)%story.length][1];
    const other=next===index?(index+1)%3:next;
    const to=group[other];
    for(const p of group)direct(p,p,'social',pos(p===who?to:who));
    if(group.some(p=>!at(p,p)||!safe(p,time)||p===speaker)){
      dialog?.stop();dialog=null;pause=1.1;return;
    }
    if(dialog){
      if(dialog.tick(dt)){
        dialog.stop();dialog=null;pause=.42;
        if(++turn===story.length){social?.finish(story);turn=0;round++;pause=social?.canHelp(group[0])?24:5+round%3}
      }
    }else if((pause-=dt)<=0)dialog=line(who,to,text,[group[3-index-other]],tone);
  }
  return {update,reset,group,people,vendor,get sales(){return receipt}};
}
