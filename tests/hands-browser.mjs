import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

// Exercise the actual glTF clones, their skinned vertices, and the props
// positioned by dailyRig. No renderer or simulated contact data is required.
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
try{
  const page=await browser.newPage();
  await page.route('**/hand-test',route=>route.fulfill({contentType:'text/html',body:'<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>'}));
  await page.goto((process.env.GAME_URL||'http://localhost:3000')+'/hand-test');
  const result=await page.evaluate(async mobile=>{
    const T=await import('/three.module.js');
    const {loadCharacter,riderPose,releaseRider}=await import('/lead-character.js');
    const {configureFleet,loadFleet,roadModel,lagoonModel}=await import('/fleet.js');
    configureFleet(mobile);
    const {setTask}=await import('/daily.js');
    const {fingerPose,palmPosition}=await import('/hands.js');
    const rows=[],pair=[];
    const v=(...a)=>new T.Vector3(...a);
    for(let id=0;id<13;id++){
      const file=['tare','tomi','resident'][id-10]??(mobile?'lite-':'citizen-')+id;
      const base=await loadCharacter({file:'/models/'+file+'.glb',name:id<10?'Citizen '+id:file},mobile);
      const actor=id>=10?base:base.userData.civilian({index:id+1,street:true});
      const data=actor.userData,animate=data.react??data.animate;
      const check=(ok,msg)=>{if(!ok)throw Error(file+' '+msg)};
      animate(0,0,0,'Idle',0,true);
      const mesh=actor.getObjectByName('Hands'),bones=mesh.skeleton.bones;
      check(bones.length===32&&new Set(bones).size===32,'joint count');
      if(base!==actor){
        const original=base.getObjectByName('Hands');
        check(bones.every((b,i)=>b!==original.skeleton.bones[i]),'shared skeleton');
        check(original.geometry===mesh.geometry,'duplicated hand mesh');
      }
      let travel=1,drift=0,offset=0;
      const sample=k=>mesh.getVertexPosition(k,v()).applyMatrix4(mesh.matrixWorld);
      const levels=mesh.geometry.userData.detailLevels();
      check(levels[1].index.count<levels[0].index.count/2,'distant mesh');
      for(const geo of new Set(levels)){
        mesh.geometry=geo;
        const {position,skinWeight,skinIndex}=geo.attributes;
        const tips=Array(10).fill(-1);
        for(let k=0;k<position.count;k++){
          const a=skinWeight.getX(k),b=skinWeight.getY(k);
          check(Math.abs(a+b-1)<1e-5,'skin weights');
          const joint=a>b?skinIndex.getX(k):skinIndex.getY(k);
          const end=joint%16;
          if(end===0||end%3)continue;
          const index=(joint>=16?5:0)+end/3-1;
          if(tips[index]<0||position.getY(k)>position.getY(tips[index]))tips[index]=k;
        }
        check(tips.every(k=>k>=0),'missing fingertip');
        const open=[0,0,0,0,0];
        for(const side of [-1,1])fingerPose(actor,side,open);
        actor.updateMatrixWorld(true);
        const reference=tips.map(sample);
        for(let i=0;i<10;i++){
          const curls=[...open],side=i<5?-1:1;
          curls[i%5]=.94;
          fingerPose(actor,side,curls);actor.updateMatrixWorld(true);
          for(const [j,k] of tips.entries()){
            const movement=sample(k).distanceTo(reference[j]);
            if(i===j)travel=Math.min(travel,movement);
            else drift=Math.max(drift,movement);
          }
          fingerPose(actor,side,open);
        }
      }
      mesh.geometry=levels[0];
      const row={file,travel,drift};
      for(const kind of ['drink','umbrella','phone','eat']){
        setTask(actor,null);animate(0,0,0,'Idle',0,true);
        for(let frame=1;frame<=40;frame++){
          const time=frame/30;
          setTask(actor,{kind,start:0,end:6,index:1,open:1},time);
          animate(time,0,1/30,'Idle');
        }
        actor.updateMatrixWorld(true);
        const prop=actor.getObjectByName('daily-'+kind);
        check(prop.visible,'missing '+kind);
        const palm=v();
        check(palmPosition(actor,1,kind,palm),'no contact');
        offset=Math.max(offset,palm.distanceTo(prop.getWorldPosition(v())));
        if(kind==='drink'||kind==='eat'){
          const lip=actor.getObjectByName('head').localToWorld(v().fromArray(data.lipPoint));
          row[kind]=lip.distanceTo(prop.localToWorld(v(0,kind==='drink'?.133:.035+.046*1.72,0)));
        }
        if(kind==='drink'||kind==='umbrella'){
          const clearance=Array(5).fill(1);
          const {skinIndex,skinWeight}=mesh.geometry.attributes;
          for(let k=0;k<skinIndex.count;k++){
            const joint=skinWeight.getX(k)>.5?skinIndex.getX(k):skinIndex.getY(k);
            if(joint<=16)continue;
            const i=Math.floor((joint-17)/3);
            const p=prop.worldToLocal(sample(k));
            const gap=Math.hypot(p.x,p.z)-(kind==='drink'?.035:.021);
            clearance[i]=Math.min(clearance[i],gap);
          }
          row[kind+'MM']=clearance.map(x=>Math.round(x*1000));
        }
        setTask(actor,null);
        check(!prop.visible,'stale '+kind);
      }
      if(id===6||id===10){
        // Turn each real rim under both the lead and a shorter civilian.
        // Batching and reflections have no bearing on the joint positions.
        let miss=0;
        for(const style of ['car','range','g63','bus','boat']){
          await loadFleet(style);
          const model=style==='boat'?lagoonModel():roadModel(style,{makeContactShadow:()=>new T.Group(),skyCoat(){},batchParts(){}});
          const {wheel,controls,driveArt,turnControls}=model.userData;
          const rim=controls?.pivot||wheel,radius=controls?.radius??.018;
          model.add(actor);
          model.rotation.y=.76;model.position.set(8,.12,5);
          for(const steer of [0,.5,1,-1]){
            if(driveArt)driveArt(0,0,steer);else turnControls(steer);
            riderPose(actor,style,1,-1,model,steer);
            for(const side of [-1,1]){
              const palm=v();
              palmPosition(actor,side,'steer',palm,radius);
              const target=rim.localToWorld(v(side*(controls?.grip??.16),0,0));
              miss=Math.max(miss,palm.distanceTo(target));
            }
          }
          releaseRider(actor);model.remove(actor);
        }
        check(miss<.004,'steering gap '+miss);
      }
      row.offset=offset;
      if(id===5||id===10)pair.push(actor);
      rows.push(row);
    }
    // Pass a single bottle between differently sized, facing actors. The
    // buyer immediately takes a sip without respawning the prop.
    const [vendor,buyer]=pair;
    vendor.position.set(0,0,-.49);vendor.rotation.y=Math.PI;
    buyer.position.set(0,0,.49);
    let last=null,step=0;
    for(let i=0;i<100;i++){
      const t=i/60;
      const displayed=[];
      for(const a of pair){
        const plan=t<1.45?{kind:a===buyer?'receive':'offer',peer:(a===buyer?vendor:buyer).position,start:0}:
          a===buyer?{kind:'drink',handoff:true,paid:true,start:1.45,end:4.25}:null;
        setTask(a,plan,t);
        (a.userData.react??a.userData.animate)(t,0,1/60,'Idle');
        const prop=a.getObjectByName('daily-drink');
        if(prop.visible&&prop.scale.y>.05)displayed.push(prop);
      }
      if(t<.65)continue;
      if(displayed.length!==1)throw Error('Bottle count '+displayed.length+' at '+t);
      const point=displayed[0].getWorldPosition(v());
      if(last&&((t>.74&&t<.79)||t>1.43))step=Math.max(step,point.distanceTo(last));
      last=point;
    }
    if(!(step<.008))throw Error('Jump at bottle transfer '+step);
    return rows;
  },process.env.MOBILE==='1');
  const mm=n=>+(n*1000).toFixed(2);
  console.table(result.map(r=>({file:r.file,travelMM:mm(r.travel),lipGapMM:mm(r.drink),
    drinkMM:r.drinkMM.join(' '),umbrellaMM:r.umbrellaMM.join(' ')})));
  assert.equal(result.length,13);
  for(const row of result){
    assert.ok([...row.drinkMM,...row.umbrellaMM].every(gap=>Math.abs(gap)<=2),row.file+' finger contact');
    assert.ok(row.travel>.03&&row.drift<.00001,row.file+' independent motion');
    assert.ok(row.drink<.006&&row.eat<.006,row.file+' mouth alignment');
    assert.ok(row.offset<.00001,row.file+' palm alignment');
  }
}finally{await browser.close()}
