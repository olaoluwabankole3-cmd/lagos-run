import {test} from 'node:test';
import assert from 'node:assert/strict';
import {propContact,propWear,splitPane} from '../public/impacts.mjs';

const pane=()=>({kind:'glass',w:.93,d:.035,c:.6,s:.8,height:1.84,x:4,z:3});
test('rotated props reject misses, overhead hits, retreating bodies and broken panels',()=>{
  const p=pane(),probe=(y,dir=-1)=>propContact([p],4.16,3.12,.18,y,.8*dir,.6*dir);
  assert.equal(probe(2),null);
  assert.equal(probe(1,1),null);
  assert.equal(propContact([p],5,4,.1,1,-.8,-.6),null);
  const h=probe(1);
  assert.ok(Math.abs(h.x-4.028)<1e-6&&Math.abs(h.z-3.021)<1e-6);
  assert.ok(Math.abs(h.incidence-1)<1e-6);
  p.broken=true;assert.equal(probe(1),null);
});
test('a glancing blow transfers less energy, wear accumulates and concrete survives',()=>{
  const p=pane(),hit={panel:p,incidence:1};
  const first=propWear(hit,.47);
  assert.ok(!first.fractured&&first.wear>0);
  assert.ok(propWear({...hit,incidence:.4},.47).wear<first.wear);
  p.wear=first.wear;
  assert.ok(propWear(hit,.47).fractured);
  assert.equal(propWear({panel:{kind:'concrete'},incidence:1},20).wear,0);
});
test('fracture polygons cover the pane even for corner hits',()=>{
  for(const [u,y] of [[0,.87],[-.93,0],[.93,1.84],[-.26,1.55]]){
    let area=0;
    const pieces=splitPane(.93,1.84,u,y);
    assert.equal(pieces.length,48);
    for(const [[a,b],[c,d],[e,f]] of pieces){
      const signed=((c-a)*(f-b)-(d-b)*(e-a))*.5;
      assert.ok(signed>0);
      area+=signed;
    }
    assert.ok(Math.abs(area-1.86*1.84)<1e-8);
  }
});
