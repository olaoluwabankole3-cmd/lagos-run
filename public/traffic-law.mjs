import {lightAt} from './traffic.mjs';
import {viLight} from './victoria.mjs';

// Fictional gameplay tariffs, denominated in the game's wallet currency.
export const offences={
  speed:['Speeding',30],red:['Red light',50],parking:['No parking',20],
  reckless:['Reckless driving',90]
};
export function signalState(j,arm,t){
  return j.crossing?viLight(j.x,t):lightAt(t+j.phase,arm.axis);
}
export function controlledRoads(junctions){
  const roads=Array.from(junctions.values());
  for(const x of [-47,11])roads.push({x,z:580,crossing:true,arms:[-1,1].map(dx=>({
    dx,dz:0,line:2.7,width:18,name:'Exchange Boulevard'
  }))});
  return roads;
}
const side=(j,a,p)=>(p.x-j.x)*a.dz-(p.z-j.z)*a.dx;
const along=(j,a,p)=>(p.x-j.x)*a.dx+(p.z-j.z)*a.dz;
export function parkingRestriction(roads,bays,p){
  for(const b of bays){
    const x=p.x-b.x,z=p.z-b.z,c=Math.cos(b.yaw),s=Math.sin(b.yaw);
    if(Math.abs(x*c-z*s)<1.94&&Math.abs(x*s+z*c)<6)return b.name+' bus stop';
  }
  for(const j of roads){
    if(Math.abs(j.x-p.x)>16||Math.abs(j.z-p.z)>16)continue;
    for(const a of j.arms){
      const distance=along(j,a,p);
      if(distance>=0&&distance<a.line+1.8&&Math.abs(side(j,a,p))<a.width*.5)
        return j.crossing?'Pedestrian crossing':(a.name||'Road')+' junction';
    }
  }
  return '';
}
export function trafficLaw(roads,bays){
  let previous,parked,speedTime=0,slowTime=0,risk=0,speedCited=false;
  const recent=new Map();
  function resetDrive(){
    previous=null;speedTime=slowTime=risk=0;speedCited=false;
  }
  function park(p,plate){
    const place=parkingRestriction(roads,bays,p);
    if(place)parked={place,plate,x:p.x,z:p.z,remaining:20};
    return place;
  }
  function parking(dt,position){
    if(!parked)return;
    if(!position||Math.hypot(position.x-parked.x,position.z-parked.z)>1){parked=null;return}
    parked.remaining-=dt;
    if(parked.remaining<=0){
      const ticket={kind:'parking',plate:parked.plate,place:parked.place};parked=null;return ticket;
    }
  }
  function drive(p,dt){
    const {x,z,yaw,speed,plate,time,vx,vz}=p;
    const kmh=speed*3.6,limit=p.vi?40:60;
    const output={limit};
    if(!previous||previous.plate!==plate||Math.hypot(x-previous.x,z-previous.z)>Math.max(4,speed*dt+1))resetDrive();
    const c=Math.cos(yaw),s=Math.sin(yaw);
    let camera=false,wrong=false,place=p.vi?'Exchange Boulevard':'Road patrol';
    const issue=(kind,location,details='')=>{
      const key=kind+' '+plate;
      if(time<(recent.get(key)??-Infinity))return;
      recent.set(key,time+(kind==='red'?3:35));
      if(output.ticket&&offences[output.ticket.kind][1]>=offences[kind][1])return;
      output.ticket={kind,place:location,plate,details};
    };
    for(const j of roads){
      if(Math.abs(x-j.x)>55||Math.abs(z-j.z)>55)continue;
      for(const a of j.arms){
        const lane=side(j,a,p),distance=along(j,a,p);
        if(Math.abs(lane)>a.width/2+.15||distance<0||distance>52)continue;
        const road=a.name||'Junction';
        if(distance<32){camera=true;place=road}
        const facing=c*a.dz+s*a.dx;
        if(facing<.72||vx*a.dx+vz*a.dz>.12)continue;
        const gap=distance-a.line-p.length;
        if(lane<-.85&&gap>1&&speed>9)wrong=true;
        if(lane<-.12)continue;
        const color=signalState(j,a,time);
        if(gap>=-.25&&(!output.light||gap<output.light.gap))output.light={color,gap};
        if(!previous||gap>=0||speed<.02||color!=='red')continue;
        const before=along(j,a,previous)-a.line-previous.length;
        // Interpolate the bumper crossing. A light changing behind a car is harmless.
        if(before>=0&&signalState(j,a,time-dt*(-gap)/(before-gap))==='red')
          issue('red',road);
      }
    }
    const watched=camera||p.witness;
    const excess=kmh>limit+5;
    if(excess&&watched&&kmh<=limit+47){
      slowTime=0;speedTime+=dt;
      if(!speedCited&&speedTime>=.85){
        issue('speed',place,Math.round(kmh)+' / '+limit+' km/h');speedCited=true;
      }
    }else{
      speedTime=0;
      if(kmh>limit)slowTime=0;
      else if((slowTime+=dt)>3)speedCited=false;
    }
    // A short lane change, a skid after a crash or ordinary reverse isn't sustained risk.
    const drift=p.hand&&speed>10&&Math.abs(vx*c-vz*s)>4.8;
    const dangerous=wrong||drift||kmh>limit+47;
    risk=Math.max(0,risk+dt*(dangerous&&watched?1:-1.5));
    if(risk>1.15){
      issue('reckless',place,wrong?'Wrong-way driving':drift?'Sustained slide':'Extreme speed');
      risk=0;
    }
    output.warning=risk>.32?'Slow down':kmh>limit?'Over limit':'';
    previous={x,z,plate,length:p.length};
    return output;
  }
  return {drive,park,parking,resetDrive,get parked(){return parked},reset(){parked=null;resetDrive()}};
}
