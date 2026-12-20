import {randomBytes} from 'node:crypto';
import {playerName} from './public/foundation.mjs';

// An invite-only presence channel. The relay never accepts wallet, mission,
// inventory or control updates. Empty rooms disappear with their host.
export function crewRelay(){
  const rooms=new Map();
  const send=(s,packet)=>{
    if(s.readyState===1&&s.bufferedAmount<8192)s.send(JSON.stringify(packet));
  };
  return function connect(socket,params){
    const code=params.get('join')?.trim().toUpperCase();
    const fail=reason=>{send(socket,{type:'error',reason});socket.close(1008);};
    let room;
    if(code){
      room=rooms.get(code);
      if(!room)return fail('That invitation has expired or the code is incorrect.');
      if(room.guest)return fail('Both places are taken.');
      room.guest=socket;
    }else{
      if(rooms.size>=128)return fail('All rooms are busy. Try again later.');
      let id;
      do{id=randomBytes(5).toString('hex').toUpperCase();}while(rooms.has(id));
      room={code:id,host:socket,guest:null};
      rooms.set(id,room);
    }
    const peer=()=>room.host===socket?room.guest:room.host;
    const announce=()=>send(socket,{type:'joined',code:room.code,host:socket===room.host});
    announce();
    let last=0;
    socket.on('message',(raw,binary)=>{
      const now=Date.now();
      if(binary||now-last<65||!peer())return;
      last=now;
      let p;
      try{p=JSON.parse(raw);}catch{return;}
      if(!p||![p.x,p.y,p.z,p.yaw].every(Number.isFinite)||Math.abs(p.x)>3000||Math.abs(p.z)>3000||Math.abs(p.y)>500||
        !['foot','car','boat','jetski','bicycle','motorbike','ferry'].includes(p.travel))return;
      const name=playerName(p.name)||'Visitor';
      send(peer(),{type:'pose',name,x:p.x,y:p.y,z:p.z,yaw:p.yaw%(2*Math.PI),travel:p.travel,lead:p.lead===0?0:1});
    });
    socket.once('close',()=>{
      if(room.host===socket){
        rooms.delete(room.code);
        if(room.guest){send(room.guest,{type:'ended'});room.guest.close(1000);}
      }else if(room.guest===socket){
        room.guest=null;send(room.host,{type:'left'});
      }
    });
  };
}
