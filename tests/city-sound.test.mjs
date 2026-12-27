import {test} from 'node:test';
import assert from 'node:assert/strict';
import {acoustics,storms,crossingSpan} from '../public/soundscape.mjs';
import {stops} from '../public/quay.mjs';
const listen=(opts={})=>acoustics({minute:740,rain:0,traffic:1,shore:0,...stops.market,...opts});
test('Market closes overnight, birds give way to insects and the street quiets down',()=>{
 const day=listen(),night=listen({minute:74});
 assert.equal(day.market,.43);assert.equal(night.market,0);
 assert.ok(night.night>day.night&&day.yard>night.yard&&day.street>night.street);
 assert.ok(listen({rain:1}).market<day.market);
 assert.equal(listen({x:0,z:0,stall:{x:0,z:0,stall:{broken:true}}}).market,0);
 assert.ok(listen({indoors:true}).room<day.room);
});
test('Water and bridge reflections follow the listener across the channel',()=>{
 const {x,z0,z1}=crossingSpan;
 const boat=(dx,y=0)=>listen({x:x+dx,y,z:(z0+z1)/2,afloat:true});
 assert.ok(boat(0).lagoon>listen().lagoon);
 assert.equal(boat(0).echo,1);
 assert.ok(boat(6).echo>0&&boat(6).echo<1);
 assert.equal(boat(15).echo,0);assert.equal(boat(0,10).echo,0);
});
test('Thunder requires sustained heavy rain with a distance delay and cooldown',()=>{
 const strike=storms(()=>.5);
 assert.equal(strike(0,1),null);assert.equal(strike(4,.3),null);
 assert.equal(strike(8,1),null);
 const clap=strike(15,1);
 assert.ok(clap.delay>2&&clap.delay<4);
 assert.equal(strike(29,1),null);
});
