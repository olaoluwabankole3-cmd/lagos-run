import {startGame} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:800,height:480}}),errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,260));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
window.checkTraffic=()=>{
  reset();worldTime=26;
  const bus=serviceBus,p=bus.passenger,car=traffic.find(r=>r.route===localRoute&&r.offset<bus.offset);
  const seen=new Set();
  for(let i=0;i<42/fixedStep;i++){
    simulation(fixedStep);
    if(car.shift<-.4&&car.travel>bus.travel)seen.add('passed');
    if(bus.onboard&&p.riding&&p.avatar.parent===bus.car&&bus.travel>115)seen.add('riding');
    if(seen.has('riding')&&!p.riding&&p.avatar.parent===scene&&p.avatar.position.distanceTo(stopPoint(bus,busStops[1]))<.4)seen.add('arrival');
    if(car.held==='signal'&&car.actualSpeed===0)seen.add('red');
    if(seen.has('red')&&car.actualSpeed>1)seen.add('green');
    if(bus.held==='queue'&&bus.actualSpeed===0)seen.add('queue');
    if(footprintsOverlap(carAt(bus.car,'bus'),carAt(car.car,'car')))throw Error('traffic overlap');
  }
  const result={events:[...seen].sort(),junctions:junctions.size,travel:bus.travel};
  reset();
  if(p.riding||p.avatar.position.distanceTo(stopPoint(bus,busStops[0]))>.1)throw Error('passenger reset');
  return result;
};
`}));
try{
  await page.goto('http://localhost:3000/');
  await startGame(page);
  const report=await page.evaluate(()=>window.checkTraffic());
  console.log(report);
  assert.equal(report.junctions,8);
  assert.deepEqual(report.events,['arrival','green','passed','queue','red','riding']);
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
