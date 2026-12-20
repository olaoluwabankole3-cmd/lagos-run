const stages=['physics','crowd','traffic','otherSimulation','scene','render'];
const mean=(rows,key)=>rows.reduce((n,r)=>n+r[key],0)/rows.length;
export function summarize(rows){
  if(!rows.length)return null;
  const sorted=rows.map(r=>r.frame).sort((a,b)=>a-b);
  const frame=mean(rows,'frame');
  const cpu=Object.fromEntries(stages.map(key=>[key,mean(rows,key)]));
  return {samples:rows.length,seconds:frame*rows.length/1000,fps:1000/frame,frame,
    p95:sorted[Math.ceil(.95*rows.length)-1],worst:sorted.at(-1),
    over50:sorted.filter(n=>n>50).length,cpu,largestCPU:stages.reduce((a,b)=>cpu[a]>=cpu[b]?a:b),
    calls:mean(rows,'calls'),triangles:mean(rows,'triangles'),steps:mean(rows,'steps'),npcUpdates:mean(rows,'npcUpdates')};
}
// Keep numeric samples only. Holding a scene object here can pin an
// unloaded district. At most 15 minutes survive in the diagnostics export.
export function resourceHistory(){
  const samples=[];
  let start=null,last=-Infinity;
  return {
    samples,
    clear(){samples.length=0;start=null;last=-Infinity;},
    record(now,m){
      if(now-last<5000)return;
      start??=now;
      last=now;
      samples.push({seconds:(now-start)/1000,heapMiB:m.heapMiB,
        textures:m.textures,geometries:m.geometries,programs:m.programs,
        garageModels:m.garageModels,tiles:m.tiles?.resident??0,
        tileBytes:m.tiles?.bytes??0,sections:m.sections?.resident??0});
      if(samples.length>180)samples.shift();
    }
  };
}
export function createMonitor(renderer,context){
  const resources=resourceHistory();
  const el=id=>document.getElementById(id),panel=el('perfPanel'),save=el('perfSave');
  const rows=[],fmt=n=>Math.round(n).toLocaleString('en-US'),ms=n=>n.toFixed(1);
  let duration=0,previous=null,pending=null,lastPaint=-Infinity,current=null,enabled=false,stamp=0;
  function pause(){previous=pending=current=null;}
  function reset(){
    pause();resources.clear();duration=0;rows.length=0;lastPaint=-Infinity;save.disabled=true;
    el('perfReadout').textContent='Collecting frames…';el('perfRate').textContent='—';
    el('perfPlot').getContext('2d').clearRect(0,0,360,48);
  }
  function toggle(on){
    if(enabled===on)return;
    enabled=on;panel.hidden=!on;
    if(on)reset();else pause();
  }
  function snapshot(){
    const memory=renderer.info.memory;
    return {...context(),buffer:[renderer.domElement.width,renderer.domElement.height],
      heapMiB:performance.memory?.usedJSHeapSize/1048576||null,
      programs:renderer.info.programs?.length??0,textures:memory.textures,geometries:memory.geometries};
  }
  function paint(){
    const s=summarize(rows),c=s.cpu,m=snapshot();
    resources.record(performance.now(),m);
    save.disabled=false;
    el('perfRate').textContent=ms(s.fps)+' FPS';
    el('perfReadout').textContent=[
      'Frame '+ms(s.frame)+' ms   p95 '+ms(s.p95),
      'Peak '+ms(s.worst)+' ms   >50 ms ×'+s.over50,
      'Physics '+ms(c.physics)+'   Crowd '+ms(c.crowd),
      'Traffic '+ms(c.traffic)+'   Sim rest '+ms(c.otherSimulation),
      'Scene '+ms(c.scene)+'   Render '+ms(c.render),
      fmt(s.calls)+' draws   '+fmt(s.triangles)+' tris',
      m.npcs+' NPCs   '+m.cars+' traffic cars',
      'Heap '+(m.heapMiB?fmt(m.heapMiB)+' MiB':'n/a')+'   '+m.buffer.join('×'),
      (m.quality==='auto'?['Auto full','Balanced','Reduced','Economy'][m.tier]:m.quality==='high'?'High':'Low')+'   Shadows '+(m.shadows?'on':'off'),
      fmt(m.geometries)+' geometries   '+fmt(m.textures)+' textures',
      'Tiles '+(m.tiles?.resident??0)+'   Zones '+m.sections.resident+'   Load '+((m.tiles?.pending??0)+m.sections.queued)
    ].join('\n');
    const g=el('perfPlot').getContext('2d');
    g.clearRect(0,0,360,48);
    rows.slice(-120).forEach(({frame},i)=>{
      g.fillStyle=frame>50?'#ff826c':frame>34?'#ffd266':'#bbf875';
      g.fillRect(i*3,48,2,-Math.min(48,frame*.72));
    });
    g.fillStyle='#ffffff66';g.fillRect(0,24,360,1);
  }
  el('perfClear').onclick=reset;
  save.onclick=()=>{
    if(!rows.length)return;
    const report={version:1,units:'Frame intervals and CPU stages in ms. Draws and triangles across all passes per frame. NPC updates per frame.',device:snapshot(),resources:resources.samples,summary:summarize(rows),frames:rows};
    const a=document.createElement('a');
    a.download='lagos-run-'+Date.now()+'.json';
    a.href=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:'application/json'}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  document.addEventListener('visibilitychange',pause);
  document.addEventListener('keydown',e=>{
    if(e.code!=='F3'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return;
    e.preventDefault();toggle(!enabled);
  });
  return {
    toggle,get enabled(){return enabled;},
    start(playing){
      if(!enabled)return;
      if(!playing){pause();return;}
      const now=performance.now();
      // A frame's presentation interval is known only when the next callback begins.
      if(pending&&now>previous){
        pending.frame=now-previous;rows.push(pending);
        duration+=pending.frame;
        while(rows.length>3600||duration-rows[0].frame>=15000)duration-=rows.shift().frame;
        if(now-lastPaint>=500){paint();lastPaint=now;}
      }
      previous=now;pending=null;
      current={physics:0,crowd:0,traffic:0,otherSimulation:0,scene:0,render:0,steps:0,npcUpdates:0};
      stamp=performance.now();
    },
    mark(key){
      if(!current)return;
      const now=performance.now();current[key]+=now-stamp;stamp=now;
    },
    tick(count){if(current){current.steps++;current.npcUpdates+=count;}},
    beforeRender(){
      if(!current)return;
      this.mark('scene');renderer.info.autoReset=false;renderer.info.reset();
    },
    finish(){
      if(!current)return;
      this.mark('render');
      const {calls,triangles}=renderer.info.render;
      renderer.info.autoReset=true;
      pending={...current,calls,triangles};current=null;
    }
  };
}

// The test uses presentation intervals (including slow frames) rather than
// the simulation delta, which is capped to keep vehicle physics stable.
export function frameTrial(duration=30000,warmup=2000,onFrame){
  let previous=null,elapsed=0,warm=0;
  const frames=[];
  return {
    pause(){previous=null;},
    get remaining(){return Math.ceil((duration-elapsed)/1000);},
    sample(now){
      const dt=previous===null?0:now-previous;
      previous=now;
      if(dt<=0||!Number.isFinite(dt))return;
      if(warm<warmup){warm+=dt;return;}
      elapsed+=dt;
      frames.push(dt);
      onFrame?.(dt,elapsed);
      if(elapsed<duration)return;
      frames.sort((a,b)=>a-b);
      return {seconds:elapsed/1000,frames:frames.length,fps:frames.length*1000/elapsed,
        p95:frames[Math.ceil(.95*frames.length)-1],worst:frames.at(-1),
        over50:frames.filter(x=>x>50).length};
    }
  };
}

// Keep one snapshot per minute, and count only intervals between playable frames.
export function sessionTrial(read,duration=600000,warmup=2000){
  const minutes=[];
  let ms=0,count=0,slow=0;
  const timer=frameTrial(duration,warmup,(dt,total)=>{
    ms+=dt;count++;
    if(dt>50)slow++;
    if(total>=minutes.length*60000+60000||total>=duration){
      minutes.push({atSeconds:total/1000,seconds:ms/1000,fps:count*1000/ms,over50:slow,...read()});
      ms=count=slow=0;
    }
  });
  return {
    get remaining(){return timer.remaining;},
    pause:timer.pause,
    sample(now){
      const summary=timer.sample(now);
      if(!summary)return;
      const first=minutes[0],end=minutes.at(-1);
      const changePct=minutes.length>=3&&end.seconds>=45&&first.seconds>=45?
        Math.round(100*(end.fps/first.fps-1)):null;
      const strained=summary.fps<27||summary.p95>55||end.fps<25;
      const quality=strained?'low':changePct<=-20?'auto':end.quality;
      const label={low:'Performance',auto:'Automatic',high:'High detail'}[quality];
      return {summary,minutes,end,changePct,quality,label};
    }
  };
}

export function deviceTest(profile,read){
  const el=id=>document.getElementById(id);
  const button=el('deviceStart'),long=el('deviceLong'),status=el('deviceStatus');
  const result=el('deviceResult'),save=el('deviceSave'),share=el('deviceShare'),apply=el('deviceApply');
  const key='lagos:device-test:1';
  let trial,initial,last,notice;
  el('deviceProfile').textContent=profile.label+' · Auto aims for '+profile.target+' FPS';
  function display(){
    if(!last)return;
    const {summary:s,end,changePct,minutes}=last;
    const lines=[Math.round(s.seconds)+' s · '+s.fps.toFixed(1)+' FPS average · '+Math.round(s.p95)+' ms p95 · '+s.over50+' frames over 50 ms'];
    if(Number.isFinite(changePct))lines.push('First → last minute  '+minutes[0].fps.toFixed(1)+' → '+end.fps.toFixed(1)+' FPS ('+(changePct>0?'+':'')+changePct+'%)');
    if(end.readyMs!=null)lines.push('Game ready in '+(end.readyMs/1000).toFixed(1)+' s · '+(end.heapMiB?Math.round(end.heapMiB)+' MiB JS heap':'Heap unavailable'));
    lines.push(last.advice);
    result.textContent=lines.join('\n');
    result.hidden=save.hidden=false;
    apply.hidden=!last.label||last.quality===el('graphicsQuality').value||!!trial;
    apply.textContent='Apply '+last.label;
    apply.onclick=()=>{
      el('graphicsQuality').value=last.quality;
      el('saveDisplay').click();
    };
    const file=new File([JSON.stringify(last,null,2)],'lagos-device-test.json',{type:'application/json'});
    save.onclick=()=>{
      const a=document.createElement('a');
      a.download=file.name;
      a.href=URL.createObjectURL(file);
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    };
    share.hidden=!navigator.share;
    share.onclick=async()=>{
      const files=[file];
      try{
        if(navigator.canShare?.({files}))await navigator.share({files});
        else await navigator.share({text:await file.text()});
      }catch(error){if(error.name!=='AbortError')result.textContent+='\nSharing unavailable. Download the report instead.';}
    };
  }
  try{
    const prior=JSON.parse(localStorage.getItem(key));
    if(Number.isFinite(prior?.summary?.fps)&&prior.end&&prior.advice){last=prior;display();}
  }catch{}
  function stop(){
    trial=null;
    button.dataset.running='no';
    button.textContent='Apply & test for 30 seconds';
    status.hidden=true;
    long.hidden=el('intro').open;
    display();
  }
  document.addEventListener('visibilitychange',()=>trial?.pause());
  window.addEventListener('displaysettings',()=>{if(trial)stop();});
  el('graphicsQuality').addEventListener('change',display);
  new MutationObserver(()=>{if(el('display').open)display();}).observe(el('display'),{attributes:true,attributeFilter:['open']});
  function start(duration){
    if(trial){stop();return;}
    clearTimeout(notice);
    el('saveDisplay').click();
    el('clockDialog').close();
    initial=read();trial=sessionTrial(read,duration);
    button.dataset.running='yes';
    long.hidden=apply.hidden=true;
    button.textContent='Cancel test';
    status.textContent='Warming up · Keep playing';
    status.hidden=false;
  }
  button.onclick=()=>start(30000);
  long.onclick=()=>start(600000);
  return {
    get running(){return !!trial;},
    update(time,playing){
      if(!trial)return;
      if(!playing){trial.pause();return;}
      const report=trial.sample(time);
      if(!report){
        const n=trial.remaining;
        const label='Device test · '+(n>=60?Math.floor(n/60)+':'+String(n%60).padStart(2,'0'):n+' s');
        if(status.textContent!==label)status.textContent=label;
        return;
      }
      const advice='Recommended setting · '+report.label;
      last={version:2,date:new Date().toISOString(),profile,initial,...report,advice};
      try{localStorage.setItem(key,JSON.stringify(last));}catch{last.advice+=' · Download before closing.';}
      stop();
      status.textContent=report.summary.fps.toFixed(1)+' FPS · Results in Graphics';
      status.hidden=false;notice=setTimeout(()=>status.hidden=true,7000);
    }
  };
}
