import {markets} from './mainland.mjs';
import {linkX,stops,centerX,shoreZ} from './quay.mjs';
import {working} from './neighbours.mjs';

// The truss crosses the open channel. Its two abutments sit on land.
export const crossingSpan={x:centerX,z0:shoreZ+54,z1:514,width:7.6};
const vendors=[...markets,stops.market,{x:linkX-23,z:605}];
const unit=x=>Math.max(0,Math.min(1,x));
const near=(distance,radius)=>unit(1-distance/radius);
export function acoustics({x,z,y=0,minute,rain,afloat,indoors,shore,traffic,stall,marina=0}){
  const daytime=unit(Math.min(minute-320,1170-minute)/65);
  const market=working(minute)?Math.max(...vendors.map(s=>near(Math.hypot(x-s.x,z-s.z),34)),
    stall&&!stall.stall?.broken?near(Math.hypot(x-stall.x,z-stall.z),23):0):0;
  const water=afloat?1:shore;
  const {x:cx,z0,z1,width}=crossingSpan;
  const truss=y<7?unit((width/2+6-Math.abs(x-cx))/6)*unit(Math.min(z-z0,z1-z)/8):0;
  const pylon=near(Math.hypot(x-linkX,z-370),13);
  const side=afloat&&z>244&&z<504?near(Math.abs(Math.abs(x-linkX)-9),14):0;
  const echo=Math.max(truss,pylon*.42,side*.46,marina*.38);
  const bustle=(.25+.75*daytime)*(.34+.66*traffic)*(1-.81*water);
  const quiet=(1-.58*market)*(1-.73*rain)*(1-.6*water);
  return {street:.59*bustle,market:.43*market*(1-.44*rain),lagoon:.52*water,
    yard:.53*quiet*daytime,night:.42*quiet*(1-daytime),echo,room:indoors?.27:1};
}
export function storms(random=Math.random){
  let next=null;
  return (time,rain)=>{
    if(rain<.61){next=null;return null}
    if(next===null)next=time+3+random()*6;
    if(time<next)return null;
    const distance=350+random()*1180;
    next=time+17+random()*26;
    return {delay:distance/343,level:rain*650/(distance+500),pan:random()*1.5-.75,rate:.83+random()*.29};
  };
}
