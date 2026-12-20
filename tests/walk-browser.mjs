import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try {
  const page=await browser.newPage();
  await page.route('**/walk-test',route=>route.fulfill({contentType:'text/html',body:'<script type="importmap">{"imports":{"three":"/three.module.js"}}</script>'}));
  await page.goto((process.env.LAGOS_TEST_URL??'http://127.0.0.1:3000')+'/walk-test');
  const results=await page.evaluate(async()=>{
    const T=await import('/three.module.js');
    const {loadCharacter}=await import('/lead-character.js');
    const {footPace}=await import('/locomotion.mjs');
    const results=[];
    for(const file of ['tare','tomi']){
      const character=await loadCharacter({file:'/models/'+file+'.glb',name:file});
      const player=new T.Group();
      player.add(character);
      const pos=name=>character.getObjectByName(name).getWorldPosition(new T.Vector3());
      for(const motion of ['Sneak','Run','Sprint']){
        const speed=footPace[motion.toLowerCase()];
        const data=character.userData;
        const dt=1/120;
        const [start,end]=motion==='Run'?[.06,.16]:motion==='Sprint'?[.05,.12]:[.11,.31];
        for(const turn of [0,1,-1]){
          player.position.set(0,0,0);
          player.rotation.y=0;
          data.animate(0,speed,0,motion,0,true);
          let plant=null,error=0,taps=0;
          for(let i=1;i<=360;i++){
            player.rotation.y-=turn*2*dt;
            player.translateZ(-speed*dt);
            data.animate(i*dt,speed,dt,motion,turn);
            const phase=data.stride;
            if(phase%.5<start||phase%.5>end){plant=null;continue;}
            const ankle=pos(phase<.5?'footL':'footR');
            plant??=ankle.clone();
            error=Math.max(error,Math.hypot(ankle.x-plant.x,ankle.z-plant.z));
            taps++;
          }
          results.push({file,motion,turn,taps,error});
        }
      }
      for(const turn of [0,1,-1]){
        player.position.set(0,0,0);
        player.rotation.y=0;
        const data=character.userData;
        data.animate(0,0,0,'Idle',0,true);
        const rest=pos('head').y;
        const dt=1/120;
        let speed=0,last=0,steps=0,plant=null,error=0,low=rest,transfer=Infinity;
        let prev=pos('head'),discontinuity=0;
        let taps=0;
        for(let i=1;i<=540;i++){
          const time=i*dt;
          const walking=i<=450;
          speed=T.MathUtils.damp(speed,walking?footPace.walk:0,walking?9:11,dt);
          const steering=walking&&i>90?turn:0;
          player.rotation.y-=steering*2.7*dt;
          player.translateZ(-speed*dt);
          data.animate(time,speed,dt,speed>=.19?'Walk':'Idle',steering);
          const phase=data.stride;
          const head=pos('head');
          if(i<=20) low=Math.min(head.y,low);
          discontinuity=Math.max(discontinuity,prev.distanceTo(head));
          prev=head;
          if(phase==null||time<1||!walking) continue;
          const side=phase<.5?'L':'R';
          const support=pos('foot'+side);
          if(phase<last) steps++;
          last=phase;
          const p=phase%.5;
          if(p>.14&&p<.345){
            plant??=support.clone();
            error=Math.max(error,Math.hypot(plant.x-support.x,plant.z-support.z));
            taps++;
          } else plant=null;
          if(p>.21&&p<.29){
            const hip=player.worldToLocal(pos('root'));
            const loaded=player.worldToLocal(support).x;
            transfer=Math.min(transfer,hip.x*Math.sign(loaded));
          }
        }
        results.push({file,turn,steps,error,taps,transfer,startDrop:rest-low,discontinuity,end:data.motion});
      }
    }
    return results;
  });
  for(const row of results)console.log(row.file,row.turn,JSON.stringify(row,(_,n)=>typeof n==='number'?Math.round(n*10000)/10000:n));
  for(const r of results) {
    if(r.motion) {
      assert.ok(r.taps>30&&r.error<.025,JSON.stringify(r));
      continue;
    }
    assert.equal(r.end,'Idle');
    assert.ok(r.taps>100&&r.steps>=2);
    assert.ok(r.startDrop<.04);
    assert.ok(Number.isFinite(r.transfer)&&r.transfer>.022);
    assert.ok(r.discontinuity<.04);
    assert.ok(r.error<.025);
  }
} finally {await browser.close();}
