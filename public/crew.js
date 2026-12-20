import * as T from '/three.module.js';
import {makeCar} from '/city.js';
import {makeVessel} from '/playground.js';
import {makeBicycle,makeMotorbike} from '/cycle-world.js';
import {clone} from '/utils/SkeletonUtils.js';
import {riderPose,releaseRider} from '/lead-character.js';
import {actorDetail} from '/render-budget.js';

export function crewClient({scene,player,identity,leads,indices,cycling}){
  let socket,room,peer,received=0,sent=-Infinity,refresh,message='',avatar,vehicle,detail,lead,mount;
  const people=new Map(),rides=new Map();
  function makeRide(style){
    if(style==='car')return makeCar(0x16766a,'car');
    if(style==='bicycle'&&cycling)return makeBicycle(cycling.bicycle,clone);
    if(style==='motorbike')return makeMotorbike();
    if(style==='boat'||style==='jetski'){
      const vessel=makeVessel({style,color:0x16766a});
      vessel.userData.label.visible=false;
      return vessel;
    }
  }
  const group=new T.Group(),point=new T.Vector3();
  group.name='Crew • remote presence';group.visible=false;scene.add(group);
  let label;
  function tag(text){
    if(!label){
      const canvas=document.createElement('canvas');canvas.width=512;canvas.height=90;
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
      label=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,transparent:true}));
      label.position.y=2.65;group.add(label);
    }
    const canvas=label.material.map.image,g=canvas.getContext('2d');
    g.clearRect(0,0,512,90);g.fillStyle='#042427e6';g.beginPath();g.roundRect(0,0,512,90,32);g.fill();
    g.fillStyle='#78ffe1';g.font='bold 53px Arial';g.textBaseline='middle';g.textAlign='center';g.fillText(text,256,45,465);
    label.material.map.needsUpdate=true;
  }
  function clear(){
    peer=null;group.visible=false;
  }
  function leave(){
    const old=socket;
    room=socket=null;clear();old?.close();
  }
  function connect(code){
    leave();message='Connecting…';
    const url=new URL('/input',location.href);
    url.protocol=location.protocol==='https:'?'wss:':'ws:';
    url.searchParams.set('role','crew');
    if(code)url.searchParams.set('join',code);
    const ws=socket=new WebSocket(url);
    ws.onmessage=event=>{
      if(ws!==socket)return;
      const payload=JSON.parse(event.data);
      if(payload.type==='pose'){
        const changed=!peer||peer.name!==payload.name||peer.travel!==payload.travel;
        point.set(payload.x,payload.y,payload.z);
        if(!peer||group.position.distanceToSquared(point)>225){
          group.position.copy(point);group.rotation.y=payload.yaw;
        }
        peer=payload;received=performance.now();
        if(changed){
          tag(peer.name+(peer.travel==='foot'?'':' · '+peer.travel));
          refresh?.();
        }
        return;
      }
      if(payload.type==='joined'){room=payload;message='';sent=-Infinity;}
      else if(payload.type==='left'){clear();message='Your partner left.';}
      else {message=payload.reason||'The host ended this session.';leave();}
      refresh?.();
    };
    ws.onclose=()=>{if(ws===socket){leave();message='Connection closed. Start or join again.';refresh?.();}};
  }
  function status(){
    return peer?peer.name+' · '+Math.round(player.position.distanceTo(point))+' m away':room?'Invite code '+room.code:'Invite one friend to the island';
  }
  function menu({begin,button,body,row,dialog}){
    function draw(){
      begin('Play together','Two players share names, locations and travel modes. Missions, traffic and cash stay on each device.');
      const badge=document.createElement('div');body.append(badge);
      const anchor=document.createComment('crew');body.append(anchor);
      refresh=()=>{if(dialog.open&&anchor.isConnected)draw();};
      if(message)row('Session',message);
      if(room){
        badge.className='joinCode';badge.textContent=room.code;
        if(peer)row('On the island',status());
        else row('Waiting for a friend','Share this code privately.');
        button(room.host?'End session':'Leave session','Stop sharing your position',()=>{leave();message='';draw();},false,'leaveCrew');
      }else if(socket){
        badge.remove();
        button('Cancel','Stop connecting',()=>{leave();message='';draw();});
      }else{
        badge.remove();
        button('Create a private session','Get an invite code',()=>{connect();draw();},true,'hostCrew');
        const input=document.createElement('input');
        input.placeholder='Invite code';input.maxLength=10;input.autocomplete='off';input.setAttribute('aria-label','Invite code');
        body.append(input);
        const join=()=>{
          const code=input.value.trim().toUpperCase();
          if(!/^[0-9A-F]{10}$/.test(code)){input.setCustomValidity('Enter the 10-character code.');input.reportValidity();return;}
          connect(code);draw();
        };
        input.oninput=()=>input.setCustomValidity('');
        input.onkeydown=e=>{if(e.key==='Enter')join();e.stopPropagation();};
        button('Join a friend','Use a code from this game server',join,false,'joinCrew');
      }
    }
    draw();
  }
  function update(time,dt,camera){
    if(!room||socket?.readyState!==1)return;
    if(time-sent>=100&&socket.bufferedAmount<2048){
      sent=time;
      const {x,y,z}=player.position;
      socket.send(JSON.stringify({x,y,z,...identity()}));
    }
    if(!peer)return;
    if(performance.now()-received>8000){clear();refresh?.();return;}
    const range=point.distanceTo(player.position);
    group.visible=range<90&&range>.72;
    if(!group.visible)return;
    const delta=peer.yaw-group.rotation.y;
    group.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*14));
    const pace=Math.min(30,group.position.distanceTo(point)*10);
    group.position.lerp(point,1-Math.exp(-dt*12));
    // Create geometry only when a nearby partner first uses it. Reuse both
    // lead skeletons across vehicle changes, reconnects and character swaps.
    const style=peer.travel;
    if(mount!==style||lead!==peer.lead){
      avatar?.removeFromParent();vehicle?.removeFromParent();
      mount=style;lead=peer.lead;
      if(!rides.has(style))rides.set(style,makeRide(style));
      vehicle=rides.get(style);
      if(vehicle)group.add(vehicle);
      if(!people.has(lead)&&leads[lead]){
        const actor=leads[lead].userData.civilian({index:8});
        actor.traverse(o=>o.layers.enable(0));
        people.set(lead,{actor,detail:actorDetail([actor],indices)});
      }
      const person=people.get(lead);
      avatar=person?.actor;detail=person?.detail;
      if(avatar&&(vehicle||style==='foot')){
        group.add(avatar);
        releaseRider(avatar);
        if(vehicle)riderPose(avatar,style,1,-1,vehicle);
      }
    }
    if(vehicle){
      vehicle.userData.driveArt?.(dt,pace,0,0);
      vehicle.userData.update?.(dt,pace,pace>.4);
      vehicle.userData.animateWake?.(time*.001,pace);
      if(style==='bicycle'&&avatar&&range<22)riderPose(avatar,style,1,-1,vehicle);
    }
    if(avatar?.parent){
      if(style==='foot')avatar.userData.animate(time*.001,Math.min(6,pace),dt);
      detail(camera,true,false);
    }
    // Keep the name readable even at the lowest phone render resolution.
    const distance=group.position.distanceTo(camera.position);
    const size=2*distance*Math.tan(camera.fov*Math.PI/360)*114/innerHeight;
    label.scale.set(size,size*.176,1);
  }
  addEventListener('pagehide',leave);
  return {menu,status,update,get point(){return peer?point:null;}};
}
