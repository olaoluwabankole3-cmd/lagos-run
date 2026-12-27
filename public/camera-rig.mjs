// Metres, radians, seconds. Keep camera effects independent of physics ticks.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const follow=(from,to,rate,dt)=>from+(to-from)*-Math.expm1(-rate*dt);
export function overhead(p,indoors,deck,works,station,yaw){
  if(indoors)return 1;
  let cover=(deck!=null&&deck>p.y+.3) ? .88 : 0;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(const roof of [works,station]){
    if(!roof||p.y>roof.y+4)continue;
    const x=p.x-roof.x,z=p.z-roof.z;
    const edge=Math.max(Math.abs(c*x-s*z)-4,Math.abs(s*x+c*z)-(roof===works?4.8:4.1));
    cover=Math.max(cover,.67*clamp(.5-edge*.43,0,1));
  }
  return cover;
}
export function cameraRig(){
  let last,dx=0,dz=0,age=1,impact=0,side=1,adapt=0;
  const state={pitch:0,roll:0,rise:0,leadX:0,leadZ:0,focus:6,gain:1,cut:true};
  return {
    contact(speed,landing){
      if(!landing&&impact>.02&&age<.18)return;
      age=0;side=-side;
      impact=landing?.044:clamp(speed*.0017,0,.011);
    },
    step(dt,{mode,position,velocity,yaw,enabled,focus,cover,day,cockpit,vehicle}){
      const {x,y,z}=position;
      const cut=!last||last.mode!==mode||Math.hypot(x-last.x,y-last.y,z-last.z)>8;
      const weight=enabled&&!cut&&dt>0;
      const ax=weight?(velocity.x-dx)/dt:0,az=weight?(velocity.z-dz)/dt:0;
      dx=velocity.x;dz=velocity.z;
      last={mode,x,y,z};
      const pace=Math.hypot(dx,dz),s=Math.sin(yaw),c=Math.cos(yaw);
      const gain=cockpit?.55:1;
      const pitch=clamp(ax*s+az*c,-12,12)*.00135*gain;
      const bank=clamp(ax*c-az*s,-14,14)*.0016*gain;
      if(!weight){impact=state.pitch=state.roll=state.leadX=state.leadZ=0}
      state.pitch=follow(state.pitch,vehicle?pitch:0,7,dt);
      state.roll=follow(state.roll,vehicle?bank:0,5.7,dt);
      age+=dt;
      state.rise=impact?-impact*Math.sin(age*24)*Math.exp(-age*10):0;
      state.sway=side*state.rise*.13;
      const lead=weight&&!cockpit?Math.min(.095,2.5/Math.max(1,pace)):0;
      state.leadX=follow(state.leadX,lead*dx,4.6,dt);
      state.leadZ=follow(state.leadZ,lead*dz,4.6,dt);
      // Rack focus in inverse metres to avoid long hunts from infinity.
      const desired=clamp(focus,.55,80);
      state.focus=cut?desired:1/follow(1/state.focus,1/desired,6,dt);
      const target=cover*(.21+.36*day);
      adapt=follow(adapt,target,target>adapt?1.55:4.7,dt);
      state.gain=2**adapt;
      state.cut=cut;
      return state;
    }
  };
}
