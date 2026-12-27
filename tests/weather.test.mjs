import assert from 'node:assert/strict';
import test from 'node:test';
import {fabricStep,streetRain,advanceWeather,readWeather,roadResponse,stepCarSpeed,weatherLabel} from '../public/weather.mjs';

test('rain builds before the road is saturated and stops before the road dries',()=>{
  const weather=readWeather();
  weather.mode='rain';
  advanceWeather(weather,1);
  assert.ok(weather.rain>weather.wetness&&weather.rain<1);
  for(let second=0;second<8;second++) advanceWeather(weather,1);
  assert.equal(weather.wetness,1);
  weather.mode='dry';
  for(let second=0;second<4;second++) advanceWeather(weather,1);
  assert.equal(weather.rain,0);
  assert.ok(weather.wetness>.7);
  assert.equal(weatherLabel(weather),'Roads drying');
  for(let second=0;second<16;second++) advanceWeather(weather,1);
  assert.equal(weather.wetness,0);
  assert.equal(weatherLabel(weather),'Dry');
});

test('saturation reduces traction, braking and lateral grip with the same inputs',()=>{
  const dry=roadResponse(0),wet=roadResponse(1);
  assert.deepEqual(dry,{traction:1,braking:1,cornering:1,lateralGrip:1,slip:1});
  assert.ok(wet.traction<dry.traction&&wet.cornering<dry.cornering);
  assert.ok(wet.lateralGrip<dry.lateralGrip&&wet.slip>dry.slip);

  const stop=response=>{
    let distance=0,speed=50/3.6;
    const dt=1/120;
    while(speed>.55) {
      speed=stepCarSpeed(speed,dt,0,1,0,6,65,response);
      distance+=speed*dt;
    }
    return distance;
  };
  assert.ok(stop(wet)>stop(dry)*1.3);
});

test('older saves start dry and invalid weather values are clamped',()=>{
  assert.deepEqual(readWeather(),{mode:'dry',rain:0,wetness:0});
  assert.deepEqual(readWeather({mode:'storm',rain:2,wetness:-3}),{mode:'dry',rain:1,wetness:0});
});

test('cloth dries gradually and exposure is independent of frame rate',()=>{
 const ten=fabricStep(0,1,10);
 let cloth=0;
 for(let i=0;i<600;i++)cloth=fabricStep(cloth,1,1/60);
 assert.ok(Math.abs(cloth-ten)<1e-9);
 assert.ok(ten>.92&&ten<1);
 assert.ok(fabricStep(ten,0,10)>.55);
 assert.ok(fabricStep(ten,0,120)<.01);
});
test('canopies delay, shed rain, tolerate a lull and yield to an emergency',()=>{
 const create=phase=>({phase,mind:{activity:'walking'},avatar:{userData:{damp:{value:0}}}});
 const a=create(.61),b=create(1.83);
 const tick=(n,rain)=>{for(let i=0;i<n;i++)for(const p of [a,b])streetRain(p,rain,.1,false)};
 tick(2,1);assert.equal(a.mind.open,0);
 tick(50,1);assert.equal(a.mind.open,1);assert.ok(b.mind.hurry);
 assert.ok(a.avatar.userData.damp.value<b.avatar.userData.damp.value);
 tick(5,0);assert.equal(a.mind.open,1);
 a.mind.activity='flee';tick(1,1);assert.equal(a.mind.open,0);
 a.mind.activity='walking';tick(10,1);assert.equal(a.mind.open,1);
 tick(60,0);assert.equal(a.mind.open,0);assert.ok(!b.mind.hurry);
});
