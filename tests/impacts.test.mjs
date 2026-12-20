import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {surfaces,surfaceFor,resolveImpact,boxContact,edgeContact,launchVelocity} from '../public/impacts.mjs';

const face={kind:'concrete',nx:0,nz:1};
const hit=(speed,params={},tangent=0)=>resolveImpact({x:tangent,z:-speed},1500,{...face,...params});
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' != '+y);

test('The normal component sets impact work and a glancing strike slides',()=>{
  near(hit(16).energy,4*hit(8).energy);
  near(hit(8).energy,hit(8,{},15).energy);
  assert.ok(hit(2,{},15).dx+15>13);
  near(hit(-8).energy,0);
  near(hit(-8).dz,0);
  assert.ok(hit(8).dz>8);
});
test('Momentum balances for different bodies, including lateral friction',()=>{
  for(const mass of [75,240,1500,3320]){
    const m=1550,a={x:4,z:-23},b={x:-1,z:2};
    const h=resolveImpact(a,m,{...face,kind:mass===75?'person':'vehicle',mass},b);
    near(m*(a.x+h.dx)+mass*(b.x-h.ix/mass),m*a.x+mass*b.x);
    near(m*(a.z+h.dz)+mass*(b.z-h.iz/mass),m*a.z+mass*b.z);
    const k=(x,z,m)=>m*(x*x+z*z);
    assert.ok(k(a.x+h.dx,a.z+h.dz,m)+k(b.x-h.ix/mass,b.z-h.iz/mass,mass)<k(a.x,a.z,m)+k(b.x,b.z,mass));
    if(mass===75)assert.ok(h.dz<2);
  }
});
test('Fracture consumes kinetic energy and depends on the surface',()=>{
  for(const [kind,material] of Object.entries(surfaces)){
    const h=hit(15,{kind,resistance:material.breakKJ});
    assert.equal(h.fractured,material.breakKJ<=h.energy);
    if(h.fractured)near(.75*(15-h.dz)**2,h.energy-h.absorbed);
    assert.ok(h.absorbed>=0&&h.absorbed<=h.energy&&h.damageKJ>=0);
  }
  assert.equal(hit(8,{kind:'wood',resistance:surfaces.wood.breakKJ}).fractured,true);
  assert.equal(hit(8,{kind:'masonry',resistance:surfaces.masonry.breakKJ}).fractured,false);
});
test('Vehicle edges catch narrow props between corner probes and support reverse impacts',()=>{
  const car={x:0,z:0,w:1,l:2,c:1,s:0};
  near(edgeContact(car,[.4,-2],[.49,-2]).nz,1);
  near(edgeContact(car,[.49,2],[.4,2]).nz,-1);
  assert.equal(edgeContact(car,[1.3,-3],[1.3,3]),null);
  const other={...car,c:0,s:1,x:2.93};
  near(boxContact(car,other).nx,-1);
  assert.equal(boxContact(car,{...other,x:3.1}),null);
});
test('A nudge stays grounded, harder collisions add lift and lateral travel',()=>{
  assert.equal(launchVelocity(2,0,1).fall,false);
  assert.equal(launchVelocity(2,0,1).up,0);
  assert.ok(launchVelocity(14,0,1).up>launchVelocity(7,0,1).up);
  near(launchVelocity(10,-.7,-1).side,-launchVelocity(10,.7,1).side);
});
test('Every imported city material maps to a known response profile',()=>{
  for(const asset of ['lagos-island','marina','broad-street','harbour-course']){
    const b=readFileSync(new URL('../public/models/'+asset+'.glb',import.meta.url));
    const glb=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());
    for(const {name} of glb.materials)assert.ok(surfaces[surfaceFor(name,'unknown')],asset+' / '+name);
  }
});
