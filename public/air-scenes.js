import {performance as playLine,raceLine,exchange} from '/face.mjs';
import {Vector3} from '/three.module.js';
import {cameraClearance} from '/foundation.mjs';
import {palettes,priceOfFlat,runFee,runLimit,airQuest} from '/dead-air.mjs';
import {stops} from '/quay.mjs';

const names={fola:'Fola',efe:'Efe'};
const clips=[
  ['Finish line','“Red crosses first! Blue is still on the bend.”',330],
  ['Payout','“Pay every ticket on blue. That’s what the board says.”',246.94],
  ['Before the flag','“Both riders are on the grid. Three, two, one…”',196]
];

export function airScenes({life,quay,player,driverId,playerName,dialog,body,begin,button,row,close,nearby,locate,
  clearPin,minute,wait,audio,reward,feedback}){
  const a=life.air;
  let shot=null;
  function clear(){
    if(shot){
      shot.voice?.stop();
      shot.motion?.stop();
      player.rotation.y=shot.yaw;
      shot.actor.rotation.y=shot.turn;
      shot=null;
    }
    dialog.classList.remove('inScene');
  }
  dialog.addEventListener('close',()=>{if(!dialog.open)clear();});
  function tone(hz){
    const context=audio();
    if(!context||context.state!=='running')return;
    const at=context.currentTime;
    for(const [offset,ratio] of [[0,1],[.095,1.5],[.21,2]]){
      const osc=context.createOscillator(),gain=context.createGain();
      osc.frequency.value=hz*ratio;osc.type='sine';
      gain.gain.setValueAtTime(.0001,at+offset);
      gain.gain.exponentialRampToValueAtTime(.045,at+offset+.014);
      gain.gain.exponentialRampToValueAtTime(.0001,at+offset+.45);
      osc.connect(gain).connect(context.destination);
      osc.start(at+offset);osc.stop(at+offset+.49);
    }
  }
  function frame(camera,dt){
    if(!shot||!dialog.open)return;
    const {actor,reverse}=shot;
    shot.time+=dt;
    shot.voice?.tick(dt);
    shot.motion?.tick(dt);
    const t=1-Math.exp(-shot.time*.7);
    const p=player.position,q=actor.position;
    // Shoot across the short edge of the counter, above the displays.
    // The player may be well off to one side of a six-metre till.
    const bearing=Math.atan2(q.x-p.x,q.z-p.z);
    const angle=shot.counter?Math.max(-.25,Math.min(.25,bearing)):bearing;
    const turn=(a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*(1-Math.exp(-10*dt));
    player.rotation.y=turn(player.rotation.y,bearing+Math.PI);
    actor.rotation.y=turn(actor.rotation.y,angle);
    shot.speaker?.userData.animate(shot.time,0,dt,'Idle');
    actor.userData.animate(shot.time,0,dt);
    const subject=reverse?p:q,dir=reverse?-1:1;
    const target=new Vector3().copy(subject);
    target.y+=shot.voice?1.53+.085*t:1.42+.06*t;
    const depth=dir*(shot.voice?1.83-.46*t:2.36-.63*t),side=shot.voice?.62-.14*t:.97-.24*t;
    const eye=new Vector3(subject.x-depth*Math.sin(angle)+side*Math.cos(angle),
      subject.y+1.63+.08*t,subject.z-depth*Math.cos(angle)-side*Math.sin(angle));
    if(shot.counter){
      eye.x=subject.x-Math.sin(angle)*depth;
      eye.y=subject.y+1.94;
      eye.z=subject.z-Math.cos(angle)*depth;
    }
    const fraction=cameraClearance(target,eye,quay.camera);
    if(fraction<.84){
      eye.x-=2*side*Math.cos(angle);eye.z+=2*side*Math.sin(angle);
    }
    camera.position.copy(target).lerp(eye,cameraClearance(target,eye,quay.camera));
    camera.lookAt(target);
    if(camera.fov!==36){camera.fov=36;camera.updateProjectionMatrix();}
  }
  function scene(id,line,reverse=false){
    converse(quay.contacts[id].avatar,reverse?playerName():names[id]+'   /   '+(id==='efe'?'Quay FM':'Night Market'),line,reverse);
  }
  function converse(actor,title,line,reverse=false,counter=false){
    // begin() clears the old shot. Keep the current facing through a reverse cut.
    const previous=shot?.actor===actor?[actor.rotation.y,player.rotation.y]:null;
    begin(title,line,'home');
    dialog.classList.add('inScene');

    const speaker=player.children.find(o=>o.visible&&o.userData.face);
    const voice=reverse&&speaker?.userData.face?.briggs&&line===raceLine?playLine(speaker):null;
    const motion=voice?exchange(speaker,actor,line,'Wary','recording'):exchange(reverse?speaker:actor,reverse?actor:speaker,line);
    shot={speaker,voice,motion,actor,counter,turn:actor.rotation.y,yaw:player.rotation.y,time:0,reverse};
    if(previous)[actor.rotation.y,player.rotation.y]=previous;
  }
  function commit(key,id,option){
    if(id!=='phone'&&nearby()?.id!==id){close();return;}
    const result=life.airAction(key,id,driverId(),option);
    if(!result.ok){feedback(result.message);return;}
    clearPin();
    if(key==='handover'||key==='finishRun')reward(key==='handover'?'Dead Air':'Last dispatch','₦'+result.delta+' received');
    if(key==='buyFlat'||key==='paintHome')quay.setFlat(a);
    if(key==='rest')wait((minute()+480)%1440);
    return result;
  }
  const action=(title,hint,key,fn,primary=true)=>button(title,hint,fn,primary,key);
  function end(title='Back to the quay'){action(title,'Continue','continueAir',close);}
  function journal(){
    if(life.story.stage!=='done')return;
    if(!a.partner){
      const task=airQuest({...a,active:true});
      action('Dead Air',a.active?task[2]:'Follow the lead · '+task[2],'trackAir',()=>{
        if(commit('track','phone'))close();
      });
      if(a.active)action('Pause Dead Air','Keep your place and follow the main route','pauseAir',()=>{
        if(commit('pause','phone'))close();
      },false);
    }else{
      action('Last dispatch · '+names[a.partner],life.run?'Deliver to Quay FM':'Courier runs · ₦'+runFee(a)+' each','dispatchPin',()=>locate(life.run?'studio':a.partner));
      action('Palm Court · Flat 3',a.owned?'Your home · '+palettes[a.palette][0]:'For sale · ₦'+priceOfFlat(a),'homePin',()=>locate('flat'),false);
    }
  }
  function meet(id){
    if(!a.partner&&(!a.active||life.story.stage!=='done')){
      if(life.story.stage!=='done')scene(id,id==='fola'?'The Night Market takes bets on the midnight races. Come back when the jetty stall opens.':
        'You’re listening to Quay FM. I’m Efe. I call the races from the finish line.');
      if(life.story.stage==='done'){
        scene(id,id==='fola'?'Ready to pick up where we left off?':'Fola is on the west side of the market. Want to pick up the story?');
        action('Track Dead Air','Resume your last lead','trackAir',()=>{if(commit('track','phone'))close();});
      }else end();
      return;
    }
    if(a.partner){
      if(id!==a.partner){
        scene(id,id==='efe'?'I heard they paid you. The riders who backed red are still waiting.':
          'I heard that broadcast. Half my customers came for refunds. You and I are done.');
        return end();
      }
      scene(id,(id==='efe'?'The riders got their prize money back. We’re going live again.':'The book is closed. I’ve got another race for you.')+
        (life.run?' Get that reel to the mixing desk!':' Can you get a reel to Quay FM in '+runLimit+' seconds?'));
      if(life.run||life.district.order)return end(life.run?'Finish the run':'Finish the fish delivery first');
      action('Take the run','₦'+runFee(a)+' · '+runLimit+' seconds','dispatch',()=>{if(commit('dispatch',id))close();});
      action('Maybe later','Leave','declineRun',close,false);return;
    }
    if(a.stage==='call'&&id==='fola'){
      scene(id,(life.story.choice==='share'?'You cleared Sade’s name. I need that eye for detail.':'Nneka says you can keep a secret.')+
        ' Quay FM recorded last night’s race. Bring me the only tape. ₦900.');
      function take(asked){
        if(!commit('takeJob',id,asked))return;
        scene(id,asked?'Fine. A thousand. Efe has the reel behind the dye shop.':'Efe is behind the dye shop. Tell him the Night Market sent you.');
        end('Find Efe');
      }
      action('Why the only tape?','Ask about the race','pressFola',()=>{
        scene(id,raceLine,true);
        action('Ask for ₦1,000','Take the job','negotiate',()=>take(true));
        action('Walk away','Keep your checkpoint','declineAir',close,false);
      });
      action('I’ll do it','Take the ₦900 offer','takeJob',()=>take(false),false);return;
    }
    if(a.stage==='lead'&&id==='efe'){
      scene(id,'Fola says blue won. I was at the finish line. The tape snapped when we argued. I kept all three pieces.');
      const accept=()=>{
        if(!commit('getReel',id))return;
        scene(id,'Put the pieces in order at the desk behind the kitchen. Listen before you decide who gets the tape.');
        end('Find the mixing desk');
      };
      action('Who really won?','Hear Efe out','hearEfe',()=>{
        scene(id,'Red, by a whole bike length. My brother rode blue. Even he wants the truth out.');
        action('Take the pieces','Restore the recording','getReel',accept);
      });
      action('Give me the reel','Go to the desk','getReel',accept,false);return;
    }
    if(['deal','air'].includes(a.stage)){
      if((id==='efe')!==(a.stage==='air'))commit('reroute',id);
      const radio=id==='efe';
      scene(id,radio?'Once I play this, everyone will know Fola paid the wrong riders. Are you sure?':
        'You heard the tape. Hand it over and nobody has to know. The Night Market pays its people.');
      action(radio?'Put it on air':'Give Fola the tape',radio?'₦700 · +7 reputation · Flat discount':'₦'+(a.asked?1000:900)+' · −5 reputation','handover',()=>{
        const result=commit('handover',id);if(!result)return;
        tone(radio?330:146.83);
        scene(id,radio?'We’re live, Lagos! Red won. The riders are getting paid. My aunt will take ₦200 off the flat at Palm Court.':
          'That reel stays with me. You’ve got a place in the Night Market now. Flat 3 at Palm Court is up for sale.');
        action('View Palm Court','₦'+result.delta+' received · Mark the flat','homePin',()=>locate('flat'));
        action('Stay here','Finish Dead Air','continueAir',close,false);
      });
      action(radio?'Go to Fola':'Take it to Efe',radio?'Keep it quiet':'Broadcast the result','reroute',()=>{if(commit('reroute',id))close();},false);return;
    }
    scene(id,airQuest(a)[2]+'. I’ll wait here.');end();
  }
  function desk(){
    if(life.run){
      const result=commit('finishRun','studio');
      if(result){tone(392);begin('Last dispatch',result.message+' · '+a.jobs+' completed.');end();}
      return;
    }
    if(!a.active||a.stage!=='mix'){
      begin('Quay FM · 94.7',a.partner==='efe'?'Replay · Red crosses first. The revised results are official.':
        a.partner?'The racing archive is empty.':'The recording desk is on standby.');end();return;
    }
    let sequence=[];
    function draw(note){
      begin('Quay FM  /  Tape desk',note||'Rebuild the race call from start to finish. Tap the three clips in order.');
      const track=document.createElement('div');track.className='tapeLine';
      for(let i=0;i<3;i++){
        const cell=document.createElement('span');cell.textContent=clips[sequence[i]]?.[0]||'0'+(i+1);track.append(cell);
      }
      body.append(track);
      clips.forEach(([label,line,hz],i)=>{
        const key='clip'+i;
        const b=action(label,line,key,()=>{
          sequence.push(i);tone(hz);
          if(sequence.length<3)return draw();
          const result=commit('restore','studio',sequence);
          if(!result){sequence=[];draw('The commentary jumps in time. Try again from the starting grid.');return;}
          begin('Dead Air  /  Master tape','Red won. The Night Market paid out on blue. Choose a destination. You can still change your mind at the handover.');
          action('Return to Fola','₦'+(a.asked?1000:900)+' · −5 reputation','chooseDeal',close);
          action('Go to Efe','₦700 · +7 reputation · ₦200 off the flat','chooseAir',()=>{if(commit('reroute','studio'))close();},false);
        },false);
        b.disabled=sequence.includes(i);
      });
      action('Rewind','Clear the sequence','rewind',()=>{sequence=[];draw();},false);
    }
    draw();
  }
  function home(id){
    if(id==='flat'){
      begin('Palm Court  /  Flat 3',a.owned?'Your front door is open. Walk inside to rest or change the furnishings.':
        a.partner?'A furnished ground-floor flat. Sleep here to restore stamina and choose where you wake up.':'Complete Dead Air to meet the seller.');
      if(a.partner&&!a.owned)action('Buy for ₦'+priceOfFlat(a),a.partner==='efe'?'Includes Efe’s ₦200 discount':'One-time purchase','buyFlat',()=>{
        const result=commit('buyFlat',id);
        if(result){tone(261.63);home(id);feedback(result.message);}
      });
      end(a.owned?'Step inside':'Leave');return;
    }
    begin('Palm Court  /  Home','Flat 3 · '+playerName()+' · '+palettes[a.palette][0]+' furnishings');
    const use=(key,option)=>{
      const result=commit(key,id,option);
      if(result){home(id);feedback(result.message);}
    };
    action('Sleep eight hours','Restore stamina','rest',()=>use('rest'));
    action(a.spawn?'Use mission checkpoint':'Wake up here','Applies when you next load the game','spawn',()=>use('spawn'),false);
    for(const [i,[name,ink]] of palettes.entries()){
      const b=action(name,i===a.palette?'Current textiles':'Change textiles','paintHome'+i,()=>use('paintHome',i),false);
      b.style.borderLeft='9px solid #'+ink.toString(16).padStart(6,'0');
    }
    end('Return to the room');
  }
  function nearbyAir(distance){
    const p=player.position;
    if(a.owned&&quay.inside(p.x,p.z))return {id:'inside',title:'Rest or furnish your home'};
    if(distance(stops.flat)<2.15&&p.z<=stops.flat.z+1.4)return {id:'flat',title:'Palm Court · Flat 3'};
    if(distance(stops.studio)<1.94&&p.z<stops.studio.z+1.2)return {id:'studio',title:'Quay FM mixing desk'};
    for(const id of ['efe','fola'])if(distance(stops[id])<2.15&&distance(quay.contacts[id].avatar.position)<3.25)
      return {id,title:'Talk to '+names[id]};
  }
  return {clear,frame,converse,journal,nearby:nearbyAir,interact(id){
    if(names[id])meet(id);
    else if(id==='studio')desk();
    else if(id==='inside'||id==='flat')home(id);
    else return false;
    return true;
  }};
}
