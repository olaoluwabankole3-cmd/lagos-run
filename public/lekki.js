import * as T from '/three.module.js';
import {estates,ikoyiSites} from './lekki.mjs';

const ivory=0xf1e3c2,ink=0x202c31,oak=0x975c39,brass=0xd8a050,jade=0x11554a,glass=0x244757;
export function lekkiBuildings(scene,origin,section,solid,kit,person){
  const gates=[],lamps=[],staff=[];
  const interiors=section('Admiralty • shops and residences',583);
  const b=interiors.block,sign=interiors.sign;
  function fixed(x,z,w,d,h,color){
    b(x,.55+h/2,z,w,h,d,color);solid(x,z,w,d,h);
  }
  function employee(id,x,z,yaw){
    const model=person(id);scene.add(model);model.position.set(origin+x,.56,z);
    model.rotation.y=yaw;staff.push(model);
    solid(x,z,.55,.55,1.72);
  }
  function lamp(x,z){
    b(x,4.35,z,.04,.78,.04,ink);b(x,3.95,z,.85,.18,.85,brass);
    b(x,3.83,z,.72,.1,.72,ivory);
    const l=new T.PointLight(0xffdbab,30,11,1.6);
    scene.add(l);l.position.set(origin+x,3.52,z);l.visible=false;lamps.push(l);
  }
  for(const [i,site] of ikoyiSites.entries()){
    if(site.hotel)employee(i+2,site.x-origin,405.55,Math.PI);
    lamp(site.x-origin,site.z);
  }
  function counter(s,z,label,sub,color,clerk){
    fixed(s*25,z,1.04,6.1,1.04,color);
    b(s*25,1.64,z,1.17,.11,6.3,ivory);
    for(let i=-12;i<=12;i++)b(s*24.46,1.09,z+i*.236,.06,.95,.055,brass);
    b(s*25,1.92,z+1,.24,.42,.61,ink);
    employee(clerk,s*26.55,z,-s*Math.PI/2);
    b(s*28,2.7,z,.26,4.3,9,oak);solid(s*28,z,.26,9,4);
    sign(s*27.84,3.69,z,7.9,1.13,color,label,sub,-s*Math.PI/2);
    lamp(s*23,z);
  }
  function table(x,z){
    fixed(x,z,1.75,1.12,.83,oak);
    b(x,1.41,z,1.9,.1,1.2,ivory);
    for(const side of [-1,1]){
      fixed(x,z+side*1.07,.78,.67,.49,jade);
      b(x,1.31,z+side*1.39,.78,.7,.11,jade);
      b(x+side*.42,1.49,z,.53,.05,.5,ink);
      for(let i=-1;i<=1;i++)b(x+side*.42+i*.1,1.57,z,.08,.09,.44,0xc5652b);
    }
    b(x,1.65,z,.17,.39,.17,brass);
  }
  for(const s of [-1,1]){
    const mall=s<0,accent=mall?jade:0x982f1a;
    const name=mall?'PALM EXCHANGE':'EMBER GRILL';
    const x=26*s;
    // The two-metre opening keeps road vehicles outside.
    fixed(38.83*s,613,.34,32,4.3,ink);
    for(const z of [597.16,628.84])fixed(x,z,26,.32,4.3,ivory);
    for(const [start,end] of [[597,604],[606,629]]){
      fixed(13.16*s,(start+end)/2,.32,end-start,4.3,glass);
      for(let z=start;z<=end;z+=1.45)b(13*s,2.7,z,.13,4.3,.086,brass);
    }
    b(x,.558,613,25.7,.04,31.65,0xc4a982);
    b(x,4.82,613,26,.15,32,ivory);
    for(let i=0;i<15;i++)b(x,4.66,599+i*2,25.7,.16,.19,oak);
    b(12.67*s,4.16,605,1.2,1.03,11,accent);
    sign(12.05*s,4.16,605,10.9,1,accent,name,'',-s*Math.PI/2);
    for(const z of [603.95,606.05])b(12.98*s,2.18,z,.58,3.3,.18,brass);
    for(let i=0;i<4;i++){
      const w=24-i*2,y=5+3.25*i;
      b(x,y+1.54,613,w,3.2,30,glass);
      b(x,y,613,w+1.76,.25,31.5,ivory);
      for(let j=-6;j<=6;j++)b(x-s*(w/2+.08),y+1.52,613+j*2.3,.28,3.15,.14,oak);
    }
    b(x,18,613,19.5,.43,31,ivory);
    counter(s,605,mall?'MARKET PANTRY':'EMBER GRILL',mall?'COLD DRINKS   /   LOCAL BAKERY':'SUYA   /   GRILLED CORN   /   DELIVERY',accent,mall?2:4);
    if(mall){
      counter(s,619,'ADIRE STUDIO','HAND DYED   /   INDIGO',0x293772,8);
      for(const z of [600,612,626]){
        fixed(-20,z,7,1.38,1.21,oak);
        for(let j=-8;j<=8;j++){
          const tint=[0xcf4924,0x336590,0xeab848,0x395247,ivory][(j+10)%5];
          b(-20+j*.37,2.14,z,.33,.73,1.04,tint);
          b(-20+j*.37,2.1,z,.35,.16,1.06,ivory);
        }
      }
    }else{
      for(const a of [17,23,32])for(const z of [611,618,625])table(a,z);
      for(const a of [17,32])lamp(a,618);
      b(37.97,2.53,616,.12,2.75,14,accent);
      sign(37.88,2.53,616,13,2.4,ink,'EMBER','FIRE   /   SPICE   /   LAGOS',-Math.PI/2);
    }
    lamp(16*s,605);
  }
  for(const e of estates){
    const x=e.x,c=e.color;
    b(x,.549,551,32,.046,38,0x467040);
    b(x,.58,560.4,7,.025,19.4,0xa49b8b);
    fixed(x,532,32,.38,2.2,ivory);
    for(const a of [-1,1]){
      fixed(x+a*16,551,.38,38,2.2,ivory);
      fixed(x+a*9.75,570,12.5,.38,2.22,ivory);
      fixed(x+a*3.7,570,.58,.65,3,ink);
      b(x+a*3.7,3.65,570,.62,.18,.72,brass);
      fixed(x+a*13.6,551,2.64,32,1.02,0x215239);
      fixed(x+a*10,543,.31,16,4.2,glass);
      fixed(x+a*5.53,551,8.94,.32,4.2,ivory);
      for(let j=0;j<11;j++)b(x+a*(2.2+j*.63),2.48,551.19,.27,3.82,.18,oak);
    }
    sign(x-9.7,1.84,570.22,10.6,1.55,c,e.name.toUpperCase(),'PRIVATE RESIDENCES',0);
    employee(x<0?3:7,x+4.75,571.07,Math.PI);
    const gate=new T.Group();gate.position.set(origin+x,.56,570);scene.add(gate);
    const g=kit(gate);
    for(let j=-17;j<=17;j++)g.block(j*.197,1.18,0,.17,2.36,.18,ink);
    for(const y of [.25,2.16])g.block(0,y,0,6.94,.11,.22,brass);
    g.finish();gates.push({gate,e,open:0,guest:false});
    fixed(x,535,20,.3,4.2,c);
    b(x,.589,543,20,.043,16,0xdaa874);
    b(x,4.83,543,21.7,.25,17.5,ivory);
    b(x,6.55,542,19,3.22,14,glass);
    for(let j=-5;j<=5;j++)b(x+j*1.8,6.5,549,.16,3.28,.18,brass);
    b(x,8.19,542,20.4,.29,15.8,ivory);
    fixed(x,536.91,4.4,3.38,.69,oak);
    b(x,1.44,536.91,4.36,.44,3.36,ivory);
    for(const a of [-1,1])b(x+a,1.77,535.99,1.65,.24,.82,c);
    for(const a of [-1,1]){
      fixed(x+6*a,545,2.55,6,.65,c);
      b(x+7*a,1.48,545,.6,1.3,6,c);
      fixed(x+3.5*a,544,1,3,.45,oak);
    }
    // Layer the lounge rug and oak inlay over the floor without shadow seams.
    b(x,.626,544,9.85,.018,7.46,ink);
    b(x,.638,544,9.62,.012,7.24,ivory);
    b(x,.651,544,9.04,.015,6.85,c);
    for(let j=-8;j<=8;j++)for(const s of [-1,1])
      b(x+j*.52,.663,544+s*2.98,.24,.012,.24,brass,0,Math.PI/4);
    for(const s of [-1,1]){
      for(let j=-2;j<=2;j++)b(x+6*s,1.28,545+j*1.16,1.84,.22,1.12,c);
      for(const z of [543,547])b(x+6.46*s,1.68,z,.31,.7,.78,z===543?ivory:brass,0,0,s*.22);
      for(let j=0;j<4;j++)b(x+s*3.5,1.05+j*.06,544,.58,.06,.8,[ink,c,ivory,oak][j],0,j*.06);
      fixed(x+s*3.12,536.42,1.19,1.16,.72,oak);
      b(x+s*3.12,1.61,536.42,.085,.61,.085,brass);
      b(x+s*3.12,1.96,536.42,.72,.44,.72,ivory);
      for(let j=0;j<18;j++)b(x+s*(3.92+j*.33),2.63,535.3,.205,4.12,.18,oak);
      for(let j=-3;j<=3;j++)b(x+9.72*s,2.57,543+j*2,.15,4.1,.085,brass);
      for(const z of [537,549]){
        fixed(x+s*8.43,z,1.06,1.02,.72,ivory);
        for(let j=-3;j<=3;j++)b(x+s*8.43+j*.13,1.83,z+Math.cos(j)*.18,.27,1.35,.24,j%2?jade:0x527548,0,0,-j*.19);
      }
    }
    for(let j=-1;j<=1;j++){
      const ax=x+j*2.13;
      b(ax,3.31,535.28,2,2.28,.14,ink);
      b(ax,3.31,535.38,1.88,2.15,.09,[0xd26937,0xf1b348,0xaf4126][j+1]);
      b(ax,3.68,535.45,.58,.58,.06,ivory,0,0,.78);
      for(let i=-5;i<=5;i++){
        const h=.2+.76*Math.abs(Math.sin(j+i*.59));
        b(ax+i*.161,2.28+h*.5,535.48,.145,h,.048,ink);
      }
    }
    lamp(x,539);
    lamp(x,545);
    // Raised courtyard fountain and a shaded bench.
    fixed(x-8,559,6.3,8,.53,ivory);
    b(x-8,1.1,559,5.8,.08,7.42,0x2499a8);
    fixed(x+8,559,5,1.38,.59,oak);
    b(x+8,1.37,558.4,5,.93,.19,c);
  }
  return {
    visit(id){const g=gates.find(a=>a.e.id===id);if(g)g.guest=true;},
    blocked(x,z,r){
      if(Math.abs(z-570)>.15+r)return false;
      return gates.some(({gate})=>Math.abs(x-gate.position.x)<3.47+r);
    },
    update(p,dt,state,time){
      for(const a of gates){
        const x=Math.abs(p.x-origin-a.e.x),z=p.z;
        if(x>22||z>581||z<530)a.guest=false;
        const pass=a.guest||state.owned.includes(a.e.id);
        const target=(pass&&x<17&&z>=531&&z<578)||(x<6&&Math.abs(z-570)<3.1&&a.open>.8);
        a.open=T.MathUtils.clamp(a.open+(target?1:-1)*dt*.86,0,1);
        a.gate.position.x=origin+a.e.x+7.34*a.open;
        a.gate.visible=x<180&&Math.abs(z-570)<180;
      }
      for(const l of lamps)l.visible=p.distanceToSquared(l.position)<9.5**2;
      for(const a of staff){
        a.visible=p.distanceToSquared(a.position)<60**2;
        if(a.visible&&dt)a.userData.animate?.(time,0,dt);
      }
    }
  };
}
