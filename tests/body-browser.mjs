import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

// Run against a static build. Measure the animated GLB vertices independently
// of the four sole samples used by the runtime contact solver.
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
try{
  const page=await browser.newPage();
  await page.route('**/body-test',route=>route.fulfill({contentType:'text/html',body:'<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>'}));
  await page.goto((process.env.GAME_URL||'http://localhost:3000')+'/body-test');
  const results=await page.evaluate(async mobile=>{
    const T=await import('/three.module.js');
    const {loadCharacter}=await import('/lead-character.js');
    const {exchange,facialRig}=await import('/face.mjs');
    const guest=new T.Group();
    guest.userData.face=facialRig();
    const result=[],p=new T.Vector3();
    const vertex=(mesh,k)=>mesh.getVertexPosition(k,p).applyMatrix4(mesh.matrixWorld);
    for(let id=0;id<13;id++){
      const file=['tare','tomi','resident'][id-10]??(mobile?'lite-':'citizen-')+id;
      const base=await loadCharacter({file:'/models/'+file+'.glb',name:id<10?'Citizen '+id:file},mobile);
      const actor=id>=10?base:base.userData.civilian({index:id+1,street:true});
      const data=actor.userData,animate=data.react??data.animate;
      const at=bone=>actor.getObjectByName(bone).getWorldPosition(new T.Vector3());
      animate(0,0,0,'Idle',0,true);
      actor.updateMatrixWorld(true);
      const shoes=[[],[]],zones=new Set();
      actor.traverse(mesh=>{
        if(!mesh.isSkinnedMesh)return;
        const a=mesh.geometry.attributes;
        for(let k=0;k<a.position.count;k++){
          if(a.tissue)zones.add(a.tissue.getW(k)>>7);
          const pt=vertex(mesh,k);
          if(pt.y<.066)shoes[+(pt.x>0)].push([mesh,k]);
        }
      });
      // Finger skinning replaced the two wrist displacement zones.
      const hands=actor.getObjectByName('Hands');
      if(hands?.skeleton.bones.length!==32||!hands.geometry.attributes.skinWeight)throw Error(file+' missing hand skeleton');
      const dt=1/60;
      let samples=0,flat=0,incline=0,slide=0,min=1,max=0;
      for(const grade of [0,.075,-.075]){
        let anchor=null;
        actor.position.set(0,0,0);
        data.supportHeight=(x,z)=>-grade*z;
        animate(0,1.65,0,'Walk',0,true);
        for(let i=1;i<=111;i++){
          actor.position.z=-1.65*dt*i;
          actor.position.y=data.supportHeight(0,actor.position.z);
          animate(dt*i,1.65,dt,'Walk');
          const leg=data.stride<.5?0:1,phase=data.stride%.5;
          const flex=data.muscles?.flex.value[2]??0;
          min=Math.min(min,flex);max=Math.max(max,flex);
          if(phase<.14||phase>.34){anchor=null;continue}
          const ankle=at(leg?'footR':'footL');
          anchor??=ankle;
          slide=Math.max(slide,Math.hypot(anchor.x-ankle.x,anchor.z-ankle.z));
          if(i%4)continue;
          actor.updateMatrixWorld(true);
          let bottom=Infinity;
          for(const [mesh,k] of shoes[leg]){
            const v=vertex(mesh,k);
            bottom=Math.min(bottom,v.y+grade*v.z);
          }
          if(grade)incline=Math.max(incline,Math.abs(bottom));
          else flat=Math.max(flat,Math.abs(bottom));
          samples++;
        }
      }
      actor.position.set(0,0,0);data.supportHeight=null;
      animate(0,0,0,'Idle',0,true);
      let drift=0;
      for(const stance of ['Idle','Crouch']){
        animate(0,0,0,stance,0,true);
        let start;
        for(let k=1;k<=170;k++){
          animate(k*dt,0,dt,stance);
          if(k<30)continue;
          const foot=at('footR');
          start??=foot;
          drift=Math.max(drift,start.distanceTo(foot));
        }
      }
      animate(0,0,0,'Idle',0,true);
      guest.position.set(0,0,-1.9);
      const cue=exchange(actor,guest,'Follow the road to the bridge.','Trusted');
      const index=cue.track.side>0?2:0;
      for(let i=1;i<53;i++){cue.tick(dt);animate(i*dt,0,dt,'Idle')}
      const grip=data.muscles?.palms.value;
      const point=grip?grip[index]-grip[index+1]:0;
      cue.stop();
      for(let i=1;i<65;i++)animate(1+i*dt,0,dt,'Idle');
      const relaxed=grip?.[index]??1;
      result.push({file,samples,drift,slide,flat,incline,point,relaxed,flex:max-min,zones:[...zones].sort((a,b)=>a-b).join(','),independent:actor===base||data.muscles!==base.userData.muscles});
    }
    return result;
  },!!process.env.MOBILE);
  for(const row of results)console.log(JSON.stringify(row,(_,v)=>typeof v==='number'?+v.toFixed(4):v));
  for(const row of results){
    assert.ok(row.samples>=20&&row.slide<.005&&row.drift<.008,JSON.stringify(row));
    assert.ok(row.flat<.008&&row.incline<.015,JSON.stringify(row));
    assert.ok(row.independent&&row.point>.66&&row.relaxed<.21&&row.flex>.38,JSON.stringify(row));
    for(const zone of [1,2,11])assert.ok(row.zones.split(',').includes(String(zone)),JSON.stringify(row));
  }
}finally{await browser.close()}
