import test from 'node:test';
import assert from 'node:assert/strict';
import {friendships} from '../public/friendships.mjs';
import {streetMemory,recollection} from '../public/neighbours.mjs';

function scene(distance=1.7){
  const data=new Map();
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  const people=['Kemi','Obi','Funmi'].map((name,i)=>({socialId:i+1,name,role:'resident',
    mind:{activity:'walking'},avatar:{position:{x:i*distance,y:0,z:0},userData:{}}}));
  const social=friendships(storage,()=>0);
  const player={x:1,y:0,z:4};
  const run=(t,speaker=null,blocked=()=>false,n=130)=>{
    for(let i=0;i<n;i++)social.update(.1,t+i*.1,player,speaker,blocked);
  };
  return {storage,people,social,run};
}
test('passing residents remember one another across visits and protagonist changes',()=>{
 const {social,people:[a,b],run}=scene();
 social.connect([a,b],[],0);
 run(1);assert.equal(social.relation(b,a),1);
 run(15);assert.equal(social.relation(a,b),1);
 run(45);assert.equal(social.relation(a,b),2);
 assert.match(social.recall(a),/Obi/);
 social.connect([a,b],[],1);assert.equal(social.relation(a,b),0);
 social.connect([a,b],[],0);assert.equal(social.relation(a,b),2);
});
test('walls, player interruptions and hazards prevent unearned friendship',()=>{
 const {social,people:[a,b],run}=scene();
 social.connect([a,b],[],0);
 run(1,null,()=>true);assert.equal(a.mind.encounter,undefined);
 run(15,null,()=>false,20);assert.ok(a.mind.line);
 run(17,b);assert.ok(!a.mind.line&&!b.mind.encounter);
 run(51,null,()=>false,12);a.mind.incident={until:70};
 run(53);assert.equal(social.relation(a,b),0);assert.equal(a.mind.encounter,null);
});
test('a near collision can spark an argument and a later apology',()=>{
 const {social,people:[a,b],run}=scene(.92);
 social.connect([a,b],[],0);run(1);
 assert.equal(social.relation(a,b),-1);
 run(45);assert.equal(social.relation(a,b),0);
});
test('friends can resolve their own dispute or accept mediation once',()=>{
 const {social,people,storage}=scene();
 const [a,b]=people;
 social.connect(people,people,0);
 social.finish(social.story([]));assert.ok(social.canHelp(a));
 social.finish(social.story([]));assert.equal(social.relation(a,b),1);
 social.connect(people,people,1);
 social.finish(social.story([]));streetMemory(storage).connect(b,1);
 assert.ok(social.help(b));assert.equal(social.help(a),undefined);
 assert.equal(b.bond.status,'Familiar');
});
test('a reserved witness needs reassurance over separate shifts after an apology',()=>{
 const {social,people,storage}=scene();
 const p=people[0];p.name='Nneka';social.connect(people,[],0);
 const bond=streetMemory(storage).connect(p,0);
 bond.meet();bond.remember('crash');bond.apologise();bond.reassure(540);
 const saved=streetMemory(storage).connect(p,0);
 assert.match(recollection(p,'Tare'),/crash/);
 saved.reassure(550);assert.equal(saved.status,'Met');
 saved.reassure(750);assert.equal(saved.status,'Trusted');
});
test('residents walk into conversational range before speaking and release their routes',async()=>{
 const {walkNeighbour,giveRoutine}=await import('../public/neighbours.mjs');
 const {social,people:[a,b]}=scene(4);
 const player={x:2,z:5,y:0},clear=()=>false;
 for(const p of [a,b]){
   Object.assign(p,{x:p.avatar.position.x,z:0,speed:1.1,phase:0,yaw:0});
   p.avatar.rotation={};p.avatar.position.set=function(x,y,z){Object.assign(this,{x,y,z})};
   giveRoutine(p,clear);
 }
 social.connect([a,b],[],0);
 let spoke=false;
 for(let i=0;i<400;i++){
   social.update(1/30,i/30,player,null,clear);
   for(const p of [a,b])walkNeighbour(p,[a,b],[],player,i/30,1/30,840,false,clear,()=>0);
   if(a.mind.line||b.mind.line){
     spoke=true;
     assert.ok(Math.hypot(a.avatar.position.x-b.avatar.position.x,a.avatar.position.z-b.avatar.position.z)<2);
   }
 }
 assert.ok(spoke);assert.equal(social.relation(a,b),1);
 assert.equal(a.mind.encounter,null);
});
