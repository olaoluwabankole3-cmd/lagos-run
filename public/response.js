import * as T from '/three.module.js';

// One reusable municipal fleet. The recovery fork pivots under the front axle.
export function responseVehicle(scene,medical,fire=false){
  const root=new T.Group(),wheels=[],lights=[],doors=[];
  scene.add(root);root.visible=false;
  const box=new T.BoxGeometry(),paints=new Map();
  const dark=0x20262b,white=0xeaece6,glass=0x1d3540,steel=0x899398;
  const body=fire?0xb51219:medical?white:0xeaa123,stripe=fire?white:medical?0xc8252e:dark;
  function part(x,y,z,w,h,d,color,parent=root,geo=box){
    if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.46,metalness:color===steel?.68:.18}));
    const m=new T.Mesh(geo,paints.get(color));m.position.set(x,y,z);m.scale.set(w,h,d);
    m.castShadow=true;parent.add(m);return m;
  }
  part(0,.5,0,1.83,.3,5.08,dark);
  part(0,1,-1.52,1.99,.81,2,body);
  part(0,1.72,-1.39,1.93,.75,1.61,glass);
  part(0,1.74,-2.31,1.85,.78,.06,glass).rotation.x=.38;
  part(0,2.13,-1.4,2,.12,1.66,body);
  part(0,.51,-2.57,2,.22,.18,steel);
  part(0,.88,-2.54,1.23,.42,.06,dark);
  for(let j=0;j<4;j++)part(0,.74+j*.093,-2.58,1.15,.023,.03,steel);
  part(0,.56,-2.67,.46,.12,.02,white);
  if(fire){
    part(0,1.4,1.04,2.08,1.74,3.22,body);
    part(0,2.31,1.05,2.1,.09,3.23,steel);
    part(0,1.43,2.66,1.66,1.24,.06,dark);
    for(const side of [-1,1]){
      for(let j=0;j<2;j++){
        const z=.29+1.51*j;
        part(side*1.054,1.38,z,.038,1.17,1.39,steel);
        for(let k=0;k<6;k++)part(side*1.079,.86+k*.156,z,.018,.028,1.38,dark);
        part(side*1.085,.96,z,.025,.055,.41,white);
      }
      part(side*.42,2.46,.32,.074,.13,4.44,steel);
      part(side,1.22,-1.57,.024,.12,1.84,white);
      for(const y of [1.29,1.68]){
        part(side*.52,y,2.75,1,1,1,steel,root,new T.CylinderGeometry(.134,.134,.19,18)).rotation.x=Math.PI/2;
        part(side*.52,y,2.86,1,1,1,dark,root,new T.CylinderGeometry(.09,.09,.03,18)).rotation.x=Math.PI/2;
      }
    }
    for(let j=0;j<13;j++)part(0,2.48,-1.76+j*.34,.85,.057,.066,steel);
  }else if(medical){
    part(0,2.53,1.06,2.06,.1,3.23,white);
    part(0,.61,1.06,2.06,.18,3.23,steel);
    part(0,1.54,-.51,2.06,2,.09,white);
    part(0,2.46,1,.47,.05,2.5,0xfff6db);
    for(const s of [-1,1]){
      part(s*.99,1.55,1.06,.08,2.06,3.23,white);
      part(s*1.028,1.05,1.06,.024,.26,3.23,stripe);
      part(s*.78,.96,.77,.32,.54,2.35,0x438080);
      part(s*.78,1.24,.77,.33,.05,2.36,white);
    }
  }else{
    part(0,.74,.98,2,.24,3.13,steel);
    part(0,1.42,-.45,1.94,1.55,.22,body);
    part(0,1.36,.88,.34,.33,2.86,dark).rotation.x=-.4;
    part(0,1.31,2.22,.22,1.19,.24,steel);
  }
  const fork=new T.Group();root.add(fork);fork.position.set(0,.23,2.4);
  fork.visible=!medical&&!fire;
  part(0,0,1.12,.23,.16,2.44,dark,fork);
  part(0,0,2.23,1.96,.14,.24,body,fork);
  const c=document.createElement('canvas');c.width=512;c.height=128;
  const g=c.getContext('2d');g.fillStyle=fire?'#fff6d1':medical?'#ae1122':'#172026';g.textAlign='center';
  g.font='900 64px Arial';g.fillText(fire?'FIRE & RESCUE':medical?'AMBULANCE':'RECOVERY',256,62,499);
  g.font='bold 40px Arial';g.fillText(fire?'LAGOS    /    112':medical?'LAGOS  •  EMS':'LAGOS  •  ROAD AID',256,111);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const label=new T.MeshBasicMaterial({map,transparent:true});
  for(const s of [-1,1]){
    const sign=new T.Mesh(new T.PlaneGeometry(fire?2.32:medical?2.6:1.6,fire?.34:medical?.65:.4),label);
    sign.rotation.y=s*Math.PI/2;sign.position.set(s*(fire?1.049:medical?1.038:1.005),fire?2.115:medical?1.61:1.12,medical||fire?1:-1.46);root.add(sign);
    part(s*.98,1.73,-2.31,.082,.82,.08,body).rotation.x=.38;
    part(s*.97,1.72,-.67,.08,.85,.18,body);
    part(s*1.09,1.65,-2.14,.19,.32,.14,dark);
    part(s*.81,.94,-2.55,.31,.24,.08,0xffefcb);
    part(s*.87,.64,medical?2.7:2.56,.22,.15,.05,0xbb1610);
    if(medical){
      const door=new T.Group();door.position.set(s,0,2.69);
      root.add(door);doors.push({door,s});
      part(-s*.5,1.59,0,.988,1.84,.07,white,door);
      part(-s*.5,1.88,0,.78,.53,.094,glass,door);
      part(-s*.5,1.05,0,.986,.26,.087,stripe,door);
      part(-s*.9,1.34,.055,.046,.23,.04,dark,door);
      for(const w of [.12,.43])part(-s*.5,1.4,.05,w,.55-w,.03,stripe,door);
    }else if(!fire)part(s*.85,.91,1,.17,.16,3.09,body);
    for(const z of [-1.64,1.67]){
      const wheel=new T.Group();root.add(wheel);wheel.position.set(s*.91,.41,z);wheels.push(wheel);
      for(const [r,d,col] of [[.41,.29,0x16191b],[.244,.31,steel],[.12,.33,dark]]){
        part(0,0,0,1,1,1,col,wheel,new T.CylinderGeometry(r,r,d,20)).rotation.z=Math.PI/2;
      }
      part(s*.162,0,0,.02,.36,.032,steel,wheel);
    }
    const lamp=part(.55*s,2.29,-1.38,.65,.17,.29,dark);
    lamp.material=new T.MeshBasicMaterial();lights.push(lamp);
  }
  return {root,fork,open(amount){for(const {door,s} of doors)door.rotation.y=s*amount*1.72},update(t,distance){
    wheels.forEach(w=>w.rotation.x-=distance/.41);
    lights.forEach((m,i)=>m.material.color.setHex((Math.floor(t*5)+i)%2?(fire?(i?0xff1b11:0xffe5b0):medical?(i?0x328aff:0xff293b):0xffb324):0x362f34));
  }};
}
