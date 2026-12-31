import {startGame,seedJourney} from './welcome.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const page=await browser.newPage({serviceWorkers:'block',viewport:{width:800,height:480}}),errors=[];
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,350));});
const source=await readFile('public/game.js','utf8');
await page.route('**/game.js',r=>r.fulfill({contentType:'text/javascript',body:source+`
import {task as staffTask} from './careers.mjs';
const press=code=>{for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:'Key'+code}));};
const steps=duration=>{for(let i=0;i<duration/fixedStep;i++)simulation(fixedStep);};
function check(ok,why){
  if(!ok)throw Error(JSON.stringify({why,pos:player.position,mode,contact:marketContact()?.title,order:life.district.order,wallet:life.cash,title:get('islandTitle').textContent,minute:save.minute}));
}
function walkTo(x,z){
  x+=centerX;z+=shoreZ;
  const p=player.position;
  yaw=Math.atan2(p.x-x,p.z-z);
  keys.add('KeyW');
  let i=0;
  while(Math.hypot(p.x-x,p.z-z)>.32&&i++<24/fixedStep)simulation(fixedStep);
  keys.clear();steps(.45);
  check(Math.hypot(p.x-x,p.z-z)<.86,'walking to '+x+','+z);
}
function act(id,done=true){
  if(!district.dialog.open)press('E');
  const b=get('islandContent').querySelector('[data-action="'+id+'"]');
  check(district.dialog.open&&b,id);
  b.click();if(done&&district.dialog.open)press('E');
}
window.checkWalk=()=>{
  const debug=()=>({id:marketContact()?.id,day:orders.day,minute:save.minute,point:player.position.toArray()});
  const hire=(id,a,b)=>{
    elapse(1440-save.minute+570);quay.update(0,worldTime,save.minute,player.position);
    press('I');act('careers',false);act('vacancy-'+id,false);act('applyWork',false);
    act('answer-'+a,false);act('answer-'+b,false);act('acceptWork',false);act('trackEmployer');
    check(district.pin===id,'manager waypoint');
  };
  const checkIn=()=>{
    act('staffDesk',false);act('clockIn',false);act('help',false);act('toFloor');
    const job=staffTask(life.district);
    check(district.pin===job.site,'order waypoint');
    return job;
  };
  const complete=t=>{
    check(workSite()===t.site,'on the floor');
    if(t.order)for(const x of t.order)act('stamp-'+x,false);
    else act('count-'+t.correct,false);
    act('toBoss');
    check(district.pin===life.district.career.job.id,'return waypoint');
  };
  const finish=()=>{
    act('staffDesk',false);act('own',false);act('resign',false);act('confirmResign');
    check(!life.district.career.job,'resignation');
  };
  hire('kitchen',0,1);
  walkTo(0,24.8);
  const catchJob=checkIn();
  walkTo(0,10);walkTo(8,5.4);complete(catchJob);walkTo(0,10);walkTo(0,25);
  finish();
  walkTo(0,15);hire('cloth',0,0);walkTo(15,15);walkTo(15,25);
  const dye=checkIn();walkTo(11.7,25.35);complete(dye);walkTo(15,25);finish();
  walkTo(15,15);hire('mart',1,2);
  walkTo(16,13.55);walkTo(28.1,13.55);walkTo(28.1,29);walkTo(28.6,34.6);walkTo(27.3,38);walkTo(27.3,46.9);
  const stock=checkIn();
  walkTo(27.3,44.6);walkTo(stops[stock.site].x-centerX,44.6);
  complete(stock);walkTo(27.3,44.6);walkTo(27.3,46.9);
  finish();
  return {slips:life.district.career.slips.map(s=>s.total),debug:debug()};
};
`}));
try{
  await seedJourney(page,0,true);
  await page.goto('http://localhost:3000/');await startGame(page);
  const result=await page.evaluate(()=>window.checkWalk());
  assert.deepEqual(result.slips,[125,145,135]);assert.deepEqual(errors,[]);
  console.log('All three walks, physical stations, handovers and final pay passed');
}finally{await browser.close()}
