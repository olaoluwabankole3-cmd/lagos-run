import test from 'node:test';
import assert from 'node:assert/strict';
import {readAlbum,postcardSubject} from '../public/foundation.mjs';

test('postcards require matching vehicle, place and camera',()=>{
  const player={travel:'foot',portrait:true,tare:true,officeDistance:4,streetDistance:357};
  assert.equal(postcardSubject(player),0);
  assert.equal(postcardSubject({...player,portrait:false}),-1);
  assert.equal(postcardSubject({...player,officeDistance:95}),-1);
  assert.equal(postcardSubject({...player,travel:'car'}),-1);
  assert.equal(postcardSubject({travel:'car',streetDistance:13}),1);
  assert.equal(postcardSubject({travel:'boat'}),2);
  assert.equal(postcardSubject({travel:'jetski'}),2);
});
test('album pays only once, survives reload and tolerates storage errors',()=>{
  const storage=new Map();
  const db={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
  const image='data:image/jpeg;base64,AAAA';
  const album=readAlbum(db);
  assert.equal(album.capture(-1,image),null);
  for(const i of [0,1,0]) assert.equal(album.capture(i,image).earned,0);
  assert.equal(album.capture(2,image).earned,500);
  const loaded=readAlbum(db);
  assert.equal(loaded.payout,500);
  assert.equal(loaded.capture(1,image).earned,0);
  assert.equal(readAlbum({}).capture(0,image).saved,false);
});
