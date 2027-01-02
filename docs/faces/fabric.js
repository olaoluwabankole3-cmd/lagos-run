import * as T from '/three.module.js';
import {wind,setBreeze} from '/breeze.mjs';
import {changeFabric} from '/fabric.mjs';
import {clearCondition} from '/condition.mjs';

// The motion stage advances the game's character mixer and garment solver.
// Only the framing and an isolated shower belong to this viewer.
export function fabricStudio(scene,stage){
  const $=id=>document.getElementById(id);
  const buttons=[...document.querySelectorAll('[data-sky]')];
  const views=[...document.querySelectorAll('[data-lens]')];
  const points=new Float32Array(480*6);
  const streaks=new T.BufferGeometry();
  const positions=new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage);
  streaks.setAttribute('position',positions);
  const rain=new T.LineSegments(streaks,new T.LineBasicMaterial({
    color:0xd2ecf7,transparent:true,opacity:.24,depthWrite:false
  }));
  rain.visible=false;rain.frustumCulled=false;
  scene.add(rain);
  let actor,weather='Wind',lens='Outfit',rainfall=0,elapsed=0;
  const head=new T.Vector3(),centre=new T.Vector3();
  const select=(group,button)=>group.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  for(const b of buttons)b.onclick=()=>{
    weather=b.dataset.sky;
    select(buttons,b);
    if($('pause').textContent==='Resume')$('pause').click();
  };
  for(const b of views)b.onclick=()=>{lens=b.dataset.lens;select(views,b)};
  function forecast(dt){
    const underCover=weather==='Shelter';
    const intensity=weather==='Rain'?1:0;
    rainfall=T.MathUtils.damp(rainfall,intensity,underCover?12:3,dt);
    elapsed+=dt;
    setBreeze(elapsed,rainfall,rainfall,actor.position,0);
    const flow=wind.flow.value;
    if(weather==='Wind'){
      flow[0]=5.6+1.6*Math.cos(2.7*elapsed);
      flow[1]=2.2*Math.sin(elapsed);
    }else if(underCover||weather==='Dry')flow.fill(0);
    actor.userData.underCover=underCover;
    rain.visible=rainfall>.01;
    if(!rain.visible)return;
    rain.material.opacity=.22*rainfall;
    for(let i=0;i<points.length;i+=6){
      const t=elapsed*(2.7+.31*Math.cos(i))+.618033*i;
      const h=t-Math.floor(t);
      const x=1.37*Math.sin(i*26.92)+flow[0]*(h-.5)*.22;
      const y=2.87*(1-h);
      const z=1.18*Math.sin(i*7.374)+flow[1]*(h-.5)*.2;
      points[i]=x;points[i+1]=y;points[i+2]=z;
      points[i+3]=x+flow[0]*.006;points[i+4]=y-.084;points[i+5]=z+flow[1]*.006;
    }
    positions.needsUpdate=true;
  }
  return {
    set(model){
      if(actor){
        // Clear only the preview performance. Never write into game saves.
        actor.userData.underCover=false;
        const suit=actor.userData.muscles.fabric;
        changeFabric(suit);
        suit.sweat=suit.heat=suit.skin=suit.film.value=suit.water[2]=0;
        suit.move.fill(0);suit.velocity.fill(0);suit.ready=false;
        clearCondition(actor);rain.visible=false;
        setBreeze(0,0,0,actor.position,0);
      }
      actor=model;
      $('conditions').hidden=$('lenses').hidden=!actor;
      if(!actor)return;
      rainfall=weather==='Rain'?1:0;
      stage.set(actor);
    },
    tick(camera,time,dt,yaw){
      forecast(dt);
      stage.tick(camera,time,dt,yaw);
      rain.position.z=actor.position.z;
      if(lens==='Full')return;
      actor.getObjectByName('head').getWorldPosition(head);
      const close=lens==='Skin';
      const distance=(close?1.48:2.77)*Math.max(1,(close?.85:.77)/camera.aspect);
      centre.set(head.x*.6,head.y-(close?.076:.321),head.z*.58+actor.position.z*.42);
      camera.position.set(Math.sin(yaw)*distance,close?.018:.09,-Math.cos(yaw)*distance).add(centre);
      camera.lookAt(centre);
    }
  };
}
