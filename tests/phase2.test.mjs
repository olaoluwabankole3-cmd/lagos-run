import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import WebSocket,{WebSocketServer} from 'ws';
import {crewRelay} from '../crew.mjs';
import {islandLife} from '../public/island.mjs';
import {stallPrice} from '../public/quay-stories.mjs';
import {pursuitState} from '../public/pursuit.mjs';

function quay(data){
  let value=JSON.stringify(data);
  const load=()=>islandLife({getItem:()=>value,setItem:(_,v)=>value=v});
  const act=(key,site,opts,time=900)=>load().quayAction(key,site,time,0,opts);
  return {load,act};
}
test('Old saves unlock the bank dispute only after a fish delivery',()=>{
  const {load,act}=quay();
  assert.equal(act('track','phone').ok,false);
  for(const [action,site] of [['accept','kitchen'],['collect','catch'],['deliver','kitchen']])
    assert.ok(load().trade(action,site,960,0).ok);
  assert.equal(load().story.ties.sade,1);
  assert.ok(act('track','phone').ok);
  assert.equal(act('ledger','bank',{},1320).ok,false);
  assert.equal(act('ledger','catch').ok,false);
  assert.ok(act('ledger','bank').ok);
  assert.ok(act('hold','phone').ok);
  assert.equal(act('receipt','catch').ok,false);
  assert.equal(load().story.stage,'slip');
  assert.equal(load().cash,250);
});
for(const shared of [true,false])test('Quay decision, property and repeat business · '+(shared?'public':'private'),()=>{
  const {act,load}=quay({balance:250,district:{orders:1}});
  const yes=(...args)=>assert.ok(act(...args).ok,args[0]);
  yes('track','phone');yes('ledger','bank');yes('receipt','catch');
  yes(shared?'share':'quiet','kitchen');
  assert.equal(act('quiet','kitchen').ok,false);
  yes('settle','bank');assert.equal(act('settle','bank').ok,false);
  assert.equal(load().cash,shared?500:650);
  assert.equal(load().profile(0).reputation,shared?56:48);
  assert.equal(load().profile(1).reputation,50);
  assert.equal(act('print','cloth',{score:2}).ok,false);
  assert.equal(load().story.stage,'cloth');
  yes('print','cloth',{score:4});yes('menu','kitchen');
  assert.equal(act('buyStall','stall').ok,false);
  yes('launch','stall');assert.equal(act('launch','stall').ok,false);
  assert.equal(stallPrice(load().story),shared?500:650);
  yes('buyStall','stall');assert.equal(act('buyStall','stall').ok,false);
  yes('paint','stall',{finish:2});assert.equal(load().story.finish,2);
  assert.equal(load().cash,380);
  for(let i=0;i<3;i++)yes('print','cloth',{score:5});
  assert.equal(load().cash,710);
  assert.equal(load().story.perfect,3);
  const till=shared?180:165;
  assert.equal(load().story.till,till);
  yes('collectSales','stall');
  assert.equal(act('collectSales','stall').ok,false);
  assert.equal(load().cash,710+till);
  assert.equal(load().story.total,till);
  assert.equal(load().penalty(0,2000),710+till);assert.equal(load().cash,0);
});
test('Patrol visibility, searches, reacquisition, tiers and low speed arrest',()=>{
  const {s,report,step}=pursuitState();
  const run=(n,visible,near=false,stopped=false)=>{
    for(let i=0;i<n*60;i++)step(1/60,{visible,near,stopped});
  };
  report();run(17,true,true);assert.equal(s.level,2);
  run(2,false);assert.equal(s.stage,'search');
  run(1,true);assert.equal(s.stage,'chase');assert.equal(s.unseen,0);
  run(8,false);assert.equal(s.level,1);
  run(6,false);assert.equal(s.stage,'clear');
  for(let i=0;i<9;i++)report();
  assert.equal(s.level,5);run(1,true,true,true);assert.equal(s.stage,'chase');
  run(1,false,true,true);assert.equal(s.hold,0);
  run(2,true,true,true);assert.equal(s.stage,'caught');
});
test('Two-player relay validates poses, enforces capacity and expires invites',{timeout:5000},async t=>{
  const server=new WebSocketServer({port:0,host:'127.0.0.1'});
  t.after(()=>{for(const s of server.clients)s.terminate();server.close();});
  const relay=crewRelay();
  server.on('connection',(s,r)=>relay(s,new URL(r.url,'http://localhost').searchParams));
  await once(server,'listening');
  const read=async s=>JSON.parse((await once(s,'message'))[0]);
  const join=async(code='')=>{
    const s=new WebSocket('ws://127.0.0.1:'+server.address().port+'/?join='+code);
    return [s,await read(s)];
  };
  const [host,room]=await join();
  assert.ok(room.host);assert.match(room.code,/^[A-F0-9]{10}$/);
  const [guest,other]=await join(room.code);assert.equal(other.host,false);
  assert.equal((await join(room.code))[1].type,'error');
  const pose={lead:1,x:25,y:1,z:-10,yaw:1,travel:'car',name:'Tayo'};
  guest.send(JSON.stringify({...pose,cash:900,inputs:'left'}));
  assert.deepEqual(await read(host),{type:'pose',...pose});
  const ended=read(guest);host.close();
  assert.equal((await ended).type,'ended');
  assert.equal((await join(room.code))[1].type,'error');
});
