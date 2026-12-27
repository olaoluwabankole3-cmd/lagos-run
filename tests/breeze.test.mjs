import {test} from 'node:test';
import assert from 'node:assert/strict';
import {setBreeze,wind,gust,dustLevel,fragmentResponse} from '../public/breeze.mjs';
test('coastal wind strengthens in storms, keeping a continuous spatial field',()=>{
  const pos={x:2,y:1,z:9};
  setBreeze(7,0,0,pos,.66);
  const calm=Math.hypot(...wind.flow.value);
  setBreeze(7,1,.7,pos,1.4);
  assert.ok(Math.hypot(...wind.flow.value)>calm*2);
  assert.deepEqual(wind.contact.value,[2,9,1,1.4]);
  assert.ok(Math.abs(gust(1,2,7)-gust(1,2,7.001))<.002);
  assert.notEqual(gust(1,2,7),gust(13,2,7));
});
test('tyre dust requires motion, intensifies under slip and disappears on wet roads',()=>{
  assert.equal(dustLevel(0,8,true,0),0);
  assert.equal(dustLevel(15,8,true,.4),0);
  assert.ok(dustLevel(-15,3,true,0)>dustLevel(15,0,false,0));
});
test('leaves catch more wind than wood, metal rebounds higher than brick',()=>{
  assert.ok(fragmentResponse('leaf').drag>fragmentResponse('wood').drag);
  assert.ok(fragmentResponse('metal').bounce>fragmentResponse('masonry').bounce);
});
