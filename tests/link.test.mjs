import test from 'node:test';
import assert from 'node:assert/strict';
import {linkDeck,linkHeight,linkProgress,linkX,lekkiTrafficPose} from '../public/quay.mjs';
import {islandLife} from '../public/island.mjs';

test('Link road is continuous, with a graded entry and no open water outside the rails counted as road',()=>{
 for(let z=220;z<=655;z+=.25){
   assert.ok(linkDeck(linkX-3,z,1.2));
   assert.ok(Math.abs(linkHeight(z)-linkHeight(z-.25))<.01);
 }
 assert.equal(linkDeck(linkX+10,352),false);
 assert.equal(linkDeck(linkX+122,640),false);
});
test('Palm Exchange needs ordered checkpoints and a stop, with one payment per save',()=>{
 const x=linkX-3;
 assert.equal(linkProgress(0,x,604,0),0);
 assert.equal(linkProgress(1,x,604,0),1);
 let stage=0;
 for(const z of [228,370,510,604])stage=linkProgress(stage,x,z,18);
 assert.equal(stage,3);
 assert.equal(linkProgress(stage,x,604,0),4);
 let raw;
 const load=()=>islandLife({getItem:()=>raw,setItem:(_,data)=>raw=data});
 assert.ok(load().payLink());assert.equal(load().payLink(),false);
 assert.equal(load().cash,300);
});
test('Both Admiralty traffic loops are continuous through the turns',()=>{
 for(const x of [linkX-86,linkX+86]){
   let last=lekkiTrafficPose(x,0);
   for(let t=.2;t<540;t+=.2){
     const p=lekkiTrafficPose(x,t);
     assert.ok(linkDeck(p.x,p.z,3));
     assert.ok(Math.hypot(p.x-last.x,p.z-last.z)<.201);
     last=p;
   }
 }
});
