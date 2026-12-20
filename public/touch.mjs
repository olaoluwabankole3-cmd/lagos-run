// Separate the gesture from the simulation. Distances are multiples of the
// stick's radius, so a small phone and a tablet get the same response.
export function stickInput(x,y){
  const distance=Math.hypot(x,y);
  const axis=Math.max(0,Math.min(1,(Math.abs(x)-.09)/.78));
  const steer=Math.sign(x)*axis*(.55+.45*axis);
  if(distance<.13)return {steer:0,bearing:0,amount:0};
  // Snap only close to the principal axes to make narrow doorways easier.
  if(Math.abs(x)<Math.abs(y)*.14)x=0;
  if(Math.abs(y)<Math.abs(x)*.09)y=0;
  return {steer,bearing:Math.atan2(x,y),amount:Math.min(1,(distance-.13)/1.14)};
}

export function bindStick(base,canMove,driving){
  const handle=base.querySelector('i');
  let owner=null,box;
  const stick={...stickInput(0,0),reset};
  function sample(e){
    if(e.pointerId!==owner)return;
    const r=box.width/2;
    const x=(e.clientX-box.left-r)/r,y=(box.top+r-e.clientY)/r;
    Object.assign(stick,stickInput(x,y));
    const posY=driving()?0:y;
    const scale=r*.61/Math.max(1,Math.hypot(x,posY));
    handle.style.transform='translate('+x*scale+'px,'+(-posY*scale)+'px)';
    base.classList.toggle('sprint',!driving()&&stick.amount>.83);
  }
  function reset(){
    const id=owner;
    owner=null;
    if(id!==null&&base.hasPointerCapture(id))base.releasePointerCapture(id);
    Object.assign(stick,stickInput(0,0));
    handle.style.transform='';
    base.classList.remove('held','sprint');
  }
  base.addEventListener('pointerdown',e=>{
    if(owner!==null||!canMove())return;
    e.preventDefault();
    box=base.getBoundingClientRect();
    owner=e.pointerId;
    base.setPointerCapture(owner);
    base.classList.add('held');
    sample(e);
  });
  base.addEventListener('pointermove',sample);
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    base.addEventListener(event,e=>{if(e.pointerId===owner)reset();});
  }
  return stick;
}

// A top-layer dialog also covers the name form and other open game dialogs.
// Rotating back restores whichever one was open.
export function landscapeGate(){
  const portrait=matchMedia('(pointer:coarse) and (orientation:portrait)');
  const gate=document.createElement('dialog');
  gate.id='turnPhone';
  gate.setAttribute('aria-labelledby','turnTitle');
  gate.innerHTML=`
    <div class="turnScene"></div>
    <div class="turnCopy">
      <div class="turnLogo">LAGOS <em>RUN</em></div>
      <svg width="92" height="86" viewBox="0 0 92 86" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 32A36 36 0 0 1 58 9M51 2l8 7-10 4M80 54a36 36 0 0 1-46 23m7 7-8-7 10-4"/>
        <g><rect x="15" y="26" width="62" height="34" rx="6"/><path d="M70 39v8"/></g>
      </svg>
      <h2 id="turnTitle">Turn your phone sideways</h2>
      <p>Play in landscape with both thumbs. If the screen stays upright, enable auto-rotate or turn off portrait lock.</p>
    </div>`;
  document.body.append(gate);
  gate.oncancel=e=>e.preventDefault();
  function update(){
    if(portrait.matches&&!gate.open){
      document.activeElement?.blur();
      gate.showModal();
    }else if(!portrait.matches&&gate.open)gate.close();
  }
  portrait.addEventListener('change',update);
  window.addEventListener('pageshow',update);
  update();
  return gate;
}

// Tier zero is full quality. Adapt only after sustained pressure. Ignore the
// worst interval per window so a single shader compile cannot cut detail.
export function mobileScale(initial=1,desktop=false,profile){
  const fastTarget=profile?profile.target===60:desktop;
  let tier=profile?.tier??0,elapsed=0,count=0,worst=0,fast=0,boost=false,slowFrames=0;
  function reset(){elapsed=count=worst=fast=slowFrames=0;}
  return {
    get tier(){return tier;},
    get value(){return boost?(initial>1?1.45:1.12):Math.max(.66,initial*[1,.88,.76,.66][tier]);},
    sample(dt){
      if(!Number.isFinite(dt)||dt<=0)return false;
      const value=Math.min(.12,dt);
      // Drop extra resolution quickly when turning into a busy street.
      if(boost){
        slowFrames=value>(fastTarget?.027:.046)?slowFrames+1:0;
        if(slowFrames>=3){boost=false;reset();return true;}
      }
      elapsed+=value;worst=Math.max(worst,value);
      if(++count<10||elapsed<.5)return false;
      const average=(elapsed-worst)/(count-1);
      elapsed=count=worst=0;
      const before=tier,wasBoost=boost;
      fast=average<(fastTarget?.0185:.024)?fast+1:0;
      if(average>(fastTarget?.022:.037)){
        if(boost){boost=false;slowFrames=0;}
        else tier=Math.min(3,tier+(average>.055?2:1));
      }else if(fast>=7){
        if(tier)tier--;
        else if(!desktop&&initial>=1)boost=true;
        fast=0;
      }
      return tier!==before||wasBoost!==boost;
    },
    reset
  };
}

// Browser hardware hints are coarse and may be absent. Use them only to
// choose an initial workload. Frame timing controls subsequent tier changes.
export function graphicsProfile({mobile,software,cores,memory,textureSize,floatColor}){
  const limited=(cores>0&&cores<=4)||(memory>0&&memory<=2)||(textureSize>0&&textureSize<=4096);
  const capable=cores>=8&&memory>=8&&textureSize>=8192&&floatColor;
  if(software)return {label:'Software rendering',tier:0,scale:mobile?.7:1,pixels:mobile?510000:595000,target:30};
  if(mobile){
    if(limited)return {label:'Light mobile',tier:2,scale:.93,pixels:400000,target:30};
    if(capable)return {label:'Enhanced mobile',tier:0,scale:1.12,pixels:780000,target:60};
    return {label:'Balanced mobile',tier:0,scale:1,pixels:510000,target:30};
  }
  if(limited)return {label:'Light desktop',tier:2,scale:1,pixels:1600000,target:30};
  if(capable)return {label:'Enhanced desktop',tier:0,scale:1,pixels:3200000,target:60};
  return {label:'Balanced desktop',tier:1,scale:1,pixels:2350000,target:60};
}
