import test from 'node:test';
import assert from 'node:assert/strict';
import {readFoundationSave,playerName,nextChapter} from '../public/foundation.mjs';
import {islandLife} from '../public/island.mjs';
const storage=value=>({getItem:()=>JSON.stringify(value)});
test('Existing saves keep rewards and feed a single mission sequence across leads',()=>{
  const old=readFoundationSave(storage({version:1,minute:610,checkpoint:'papers'}));
  const life=islandLife(storage({drivers:[{fares:0},{fares:4}],balance:175}));
  assert.equal(old.playerName,'');assert.equal(old.lead,1);
  assert.equal(old.checkpoint,'papers');assert.equal(life.cash,175);
  assert.equal(nextChapter(old,life),'dispatch');
  old.completed=true;
  assert.equal(nextChapter(old,life),'market');
  life.district.orders=1;
  assert.equal(nextChapter(old,life),'ride');
  old.harbourTime=14.5;
  assert.equal(nextChapter(old,life),'city');
  life.profile(1).fares=0;
  assert.equal(nextChapter(old,life),'cloth');
});
test('Player names and return checkpoints survive a reload',()=>{
  const save=readFoundationSave(storage({version:1,minute:620,playerName:'  Adé   Ọlá ',lead:0,quay:true,harbourTime:23.12}));
  assert.equal(save.playerName,'Adé Ọlá');assert.equal(save.lead,0);assert.equal(save.quay,true);assert.equal(save.harbourTime,23.12);
  assert.equal(playerName(' \u202e  '),'');
  assert.equal(playerName(47),'');
  assert.equal(playerName('a'.repeat(25)).length,24);
});
