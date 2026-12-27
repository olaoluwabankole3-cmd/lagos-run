// Metres, kilograms and seconds. Fracture energies are game tuning in kJ
// for one freestanding panel, not engineering ratings for a building.
const profile=(bounce,friction,breakKJ,tint,hardness)=>({bounce,friction,breakKJ,tint,hardness});
export const surfaces={
  concrete:profile(.13,.54,295,0x9b9489,1),
  masonry:profile(.09,.48,91,0xb37e58,.87),
  plaster:profile(.08,.46,38,0xdccbb1,.65),
  stone:profile(.16,.50,340,0xa29b8c,1),
  glass:profile(.04,.24,4,0x95d3db,.33),
  metal:profile(.23,.32,135,0x707a7c,.88),
  vehicle:profile(.16,.39,160,0x606b70,.86),
  wood:profile(.14,.49,23,0x96603b,.54),
  tree:profile(.1,.5,175,0x705a36,.78),
  rubber:profile(.47,.81,81,0x262d2f,.35),
  fabric:profile(.03,.2,1,0xb9a989,.08),
  plastic:profile(.25,.29,7,0xf0ac36,.22),
  foliage:profile(.03,.3,1,0x52753b,.05),
  asphalt:profile(.11,.7,265,0x5d6060,.95),
  soil:profile(.02,.8,23,0x836850,.42),
  water:profile(.02,.65,Infinity,0xaedbe2,.06),
  person:profile(.04,.24,Infinity,0,.12),
};
const materialRules=[
 [/glazing|glass|opal lamp/i,'glass'],[/rubber|tyre|tire|membrane|expansion seams/i,'rubber'],
 [/trunk|palm/i,'tree'],[/iroko|timber|wood|slat/i,'wood'],
 [/canvas|sisal|paper|awning|cloth|ledger/i,'fabric'],
 [/leaves|greens|tomato|citrus|canopy/i,'foliage'],[/plastic|crate|wayfinding|safety red|safety ochre/i,'plastic'],
 [/steel|iron|metal|galvan|zinc|primer|enamel|bronze|fascia|powdercoat|paintwork|fastener|marine blue|roof seam|oxide sheets/i,'metal'],
 [/limestone|granite|rock/i,'stone'],[/plaster|shopfront paint|interior shadow/i,'plaster'],
 [/masonry|brick|infill|clay|render/i,'masonry'],[/asphalt|road paint/i,'asphalt'],
 [/concrete|cement|aggregate|walkway|parapet|opaque details|weathered grey/i,'concrete'],[/soil|sand/i,'soil'],[/water/i,'water'],
];
export function surfaceFor(label,fallback='concrete') {
  return materialRules.find(([pattern])=>pattern.test(label))?.[1]??fallback;
}
export const massOf=style=>({bus:2260,range:2450,g63:2640,car:1540,supra:1540,gtd:1810,police:1820,bicycle:91,motorbike:236,boat:1150,jetski:390}[style]??1530);
export const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));

// The normal points towards the moving vehicle. Resolve the closing component
// only, with a Coulomb limit on tangential impulse. A broken panel absorbs
// fracture work, leaving the balance for motion through the opening.
export function resolveImpact(v,mass,hit,other={x:0,z:0}) {
  const {nx,nz,kind}=hit,mat=surfaces[kind];
  const reduced=1/(1/mass+1/(hit.mass??Infinity));
  const dx=v.x-other.x,dz=v.z-other.z;
  const closing=Math.max(0,-(dx*nx+dz*nz)),tangent=dx*nz-dz*nx;
  const energy=.0005*reduced*closing**2;
  const limit=hit.resistance??Infinity;
  const fractured=closing>0&&energy>=limit;
  // A broken wall also accelerates its fragments. More energy goes into
  // the moving rubble at higher approach speeds.
  const scatter=fractured?clamp(limit/610,.03,.26):0;
  const absorbed=fractured?limit+(energy-limit)*scatter:energy;
  const exit=fractured?Math.sqrt(Math.max(0,closing**2-2000*absorbed/reduced)):0;
  const normal=reduced*(fractured?closing-exit:closing*(1+(closing>1?mat.bounce:0)));
  const drag=clamp(-tangent*reduced,-normal*mat.friction,normal*mat.friction);
  const ix=normal*nx+drag*nz,iz=normal*nz-drag*nx;
  const damageKJ=(absorbed+Math.abs(drag*tangent)*.00035)*mat.hardness*reduced/mass;
  return {closing,energy,absorbed,fractured,damageKJ,ix,iz,dx:ix/mass,dz:iz/mass};
}
export function boxContact(a,b) {
  const x=a.x-b.x,z=a.z-b.z;
  let depth=Infinity,nx,nz;
  for(const [ux,uz] of [[a.c,-a.s],[a.s,a.c],[b.c,-b.s],[b.s,b.c]]) {
    const d=x*ux+z*uz;
    const projection=o=>o.w*Math.abs(o.c*ux-o.s*uz)+o.l*Math.abs(o.s*ux+o.c*uz);
    const gap=projection(a)+projection(b)-Math.abs(d);
    if(gap<=0) return null;
    if(gap<depth){ depth=gap; nx=d<0?-ux:ux; nz=d<0?-uz:uz; }
  }
  const p=closest(a,b.x,b.z),q=closest(b,p.x,p.z);
  return {x:(p.x+q.x)/2,z:(p.z+q.z)/2,nx,nz,depth};
}
export function closest(box,x,z) {
  const dx=x-box.x,dz=z-box.z;
  const side=clamp(dx*box.c-dz*box.s,-box.w,box.w);
  const along=clamp(dx*box.s+dz*box.c,-box.l,box.l);
  return {x:box.x+side*box.c+along*box.s,z:box.z-side*box.s+along*box.c};
}
// Clip a boundary segment against both vehicle axes. This catches a narrow
// post or wall between the old corner samples, even on a diagonal.
export function edgeContact(box,[ax,az],[bx,bz],skin=.08){
  const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
  if(len<1e-6)return null;
  let lo=0,hi=1;
  for(const [ux,uz,r] of [[box.c,-box.s,box.w+skin],[box.s,box.c,box.l+skin]]) {
    const origin=(ax-box.x)*ux+(az-box.z)*uz,delta=dx*ux+dz*uz;
    if(Math.abs(delta)<1e-8) { if(Math.abs(origin)>r)return null; continue; }
    const t0=(-r-origin)/delta,t1=(r-origin)/delta;
    lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1));
    if(lo>hi)return null;
  }
  const side=(box.x-ax)*dz-(box.z-az)*dx<0?-1:1;
  const t=(lo+hi)*.5;
  return {nx:side*dz/len,nz:-side*dx/len,x:ax+t*dx,z:az+t*dz};
}
export function launchVelocity(speed,offset,side) {
  const factor=clamp((speed-1.25)/8);
  const lateral=clamp(Math.abs(offset),0,1);
  const horizontal=Math.min(18,speed*(.985-.19*lateral));
  return {forward:horizontal,side:side*horizontal*(.23+.3*lateral),
    up:speed<2.35?0:Math.min(6.1,(.25*speed+.45)*factor),fall:speed>=2.35};
}

// Wheel order is front left, front right, rear left, rear right.
// Distance from the contact patch controls how much work reaches each hub.
export const corners=['Front left','Front right','Rear left','Rear right'];
export function wheelDamage(wear,wheels,x,z,work){
  if(!wheels||work<2)return;
  wear.tyres??=[0,0,0,0];
  for(const w of wheels){
    const d=Math.hypot(w.x-x,w.z-z);
    const fraction=clamp(1-(d/1.48)**2);
    wear.tyres[w.index]=clamp(wear.tyres[w.index]+fraction*(work-2)/102);
  }
  const [fl,fr,rl,rr]=wear.tyres;
  wear.front=Math.max(fl,fr);
  wear.rear=Math.max(rl,rr);
  wear.drag=(fl+fr+rl+rr)*.62;
  wear.bias=.158*(fr-fl)+.069*(rr-rl);
}
export function damagedGrip(base,wear){
  if(!wear?.tyres)return base;
  const {front,rear}=wear;
  return {...base,traction:base.traction*(1-.32*rear-.12*front),
    braking:base.braking*(1-.31*front-.12*rear),
    cornering:base.cornering*(1-.43*front),
    lateralGrip:base.lateralGrip*(1-.48*rear-.14*front),
    slip:base.slip*(1+rear*1.2)};
}
export function suspensionStep(s,dt,acceleration,cornering,tall){
  // A damped spring for each body axis. Substep longer mobile frames.
  const pitch=clamp(acceleration*.0032,-.054,.034);
  const roll=clamp(cornering*(tall?.005:.0033),tall?-.071:-.048,tall?.071:.048);
  while(dt>0){
    const h=Math.min(dt,1/120);
    s.dp+=((pitch-s.pitch)*152-17*s.dp)*h;
    s.dr+=((roll-s.roll)*126-15*s.dr)*h;
    s.pitch+=s.dp*h;s.roll+=s.dr*h;
    dt-=h;
  }
}

// Probe the same rotated rectangles registered with the street collision grid.
// Return the nearest surface point, so glancing contact transfers less energy.
export function propContact(panels,x,z,r,y,dx,dz){
  let best=null,dist=r*r;
  for(const p of panels){
    if(p.broken||y>p.height+.025||y<0||Math.abs(p.x-x)>3||Math.abs(p.z-z)>3)continue;
    const u=(x-p.x)*p.c-(z-p.z)*p.s,v=(x-p.x)*p.s+(z-p.z)*p.c;
    const a=clamp(u,-p.w,p.w),b=clamp(v,-p.d,p.d);
    const l=(u-a)**2+(v-b)**2;
    if(l>dist)continue;
    const length=Math.sqrt(l);
    const nx=length?((u-a)*p.c+(v-b)*p.s)/length:-dx;
    const nz=length?((v-b)*p.c-(u-a)*p.s)/length:-dz;
    const incidence=-(nx*dx+nz*dz);
    if(incidence<=.025)continue;
    dist=l;
    best={panel:p,kind:p.kind,x:p.x+a*p.c+b*p.s,z:p.z-a*p.s+b*p.c,y,nx,nz,incidence};
  }
  return best;
}

// Cumulative local damage. A solid wall can take a mark but cannot be
// demolished by repeated punches. Vehicle collisions use their own kJ scale.
export function propWear(hit,force){
  const p=hit.panel;
  const strength=p.kind==='glass'?.78:p.kind==='plastic'?.64:p.chair?1.12:p.bench?1.44:
    p.kind==='wood'?(p.faces?1.86:3.8):Infinity;
  const load=force*hit.incidence**2;
  const wear=Math.min(1,(p.wear||0)+Math.max(0,load-.055)/strength);
  return {load,wear,fractured:wear>=1};
}

// Split the original pane around the point of impact. Neighbouring wedges
// share vertices on the inner ring, so the shards cover the glass exactly.
export function splitPane(w,h,u,y,random=Math.random){
  const center=[clamp(u,-w+.08,w-.08),clamp(y,.08,h-.08)];
  const corners=[[-w,0],[w,0],[w,h],[-w,h]],edge=[],ring=[],pieces=[];
  const between=(a,b,t)=>a.map((v,i)=>v+t*(b[i]-v));
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const q=between(corners[i],corners[(i+1)%4],(j+(j?random()*.6-.3:0))/4);
    edge.push(q);ring.push(between(center,q,.29+.36*random()));
  }
  for(let i=0;i<edge.length;i++){
    const j=(i+1)%edge.length;
    pieces.push([center,ring[i],ring[j]],[ring[i],edge[i],edge[j]],[ring[i],edge[j],ring[j]]);
  }
  return pieces;
}
