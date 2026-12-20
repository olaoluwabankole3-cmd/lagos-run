import {startGame,seedJourney} from './tests/welcome.mjs';
import {chromium} from 'playwright-core';
import {readFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const context=await browser.newContext({viewport:{width:960,height:640}});
const page=await context.newPage();
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
const source=await readFile(new URL('./public/game.js',import.meta.url),'utf8');
await page.route('**/game.js',route=>route.fulfill({status:200,contentType:'text/javascript',body:source+`
export function inspect(){return {travel,heat,carIndex,mode,shot:shots.length,pos:player.position.toArray(),lift,yaw,units:police.filter(unit=>unit.car.visible).length,helicopter:helicopter.visible,crowd:crowd.length,vessels:vessels.map(record=>record.model.position.toArray())};}
`}));
async function inspect() {
  return await page.evaluate(async()=> (await import('/game.js')).inspect());
}
async function visitMarina() {
  await page.keyboard.press('m');
  await page.getByRole('button',{name:'Old Marina'}).click();
  await onFoot().waitFor();
}
async function navigate(x,z,tolerance=1.8) {
  const result=await page.evaluate(async ({x,z,tolerance})=>{
    const active=new Set();
    const set=(code,value)=>{
      if(active.has(code)===value) return;
      if(value) active.add(code);
      else active.delete(code);
      window.dispatchEvent(new KeyboardEvent(value?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
    };
    const stop=performance.now()+44000;
    set('ShiftLeft',true);
    let arrived=false;
    while(performance.now()<stop) {
      const {pos,yaw}=window.lagosInspect();
      const distance=Math.hypot(pos[0]-x,pos[2]-z);
      if(distance<tolerance) {arrived=true;break;}
      const desired=Math.atan2(pos[0]-x,pos[2]-z);
      const error=Math.atan2(Math.sin(desired-yaw),Math.cos(desired-yaw));
      set('KeyA',error>.06);
      set('KeyD',error<-.06);
      set('KeyW',Math.abs(error)<.23);
      await new Promise(requestAnimationFrame);
    }
    for(const code of [...active]) set(code,false);
    return {arrived,state:window.lagosInspect()};
  },{x,z,tolerance});
  assert(result.arrived,'Navigation failed '+JSON.stringify({x,z,...result}));
}
const onFoot=()=>page.getByText('On foot',{exact:true});
const assert=(condition,message)=>{if(!condition) throw new Error(message);};
try {
  await seedJourney(page);
  await page.goto('http://localhost:3000/');
  await startGame(page);
  await page.evaluate(async()=>{window.lagosInspect=(await import('/game.js')).inspect;});
  assert((await inspect()).crowd>=12,'Missing pedestrians');
  await page.keyboard.press('f');
  await onFoot().waitFor();
  await page.keyboard.press('e');
  await page.locator('#speech').waitFor();
  const speaker=await page.locator('#speaker').textContent();
  await page.screenshot({path:'/workspace/work/lagos-npc.png'});
  await page.keyboard.press('e');
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>window.lagosInspect().lift>.14,{},{timeout:8000});
  await page.keyboard.press('q');
  await page.waitForFunction(()=>window.lagosInspect().shot>0,{},{timeout:8000});
  await page.keyboard.press('p');
  await page.keyboard.press('p');
  const pursuit=await inspect();
  assert(pursuit.units===4 && pursuit.helicopter,'Pursuit did not escalate '+JSON.stringify(pursuit));
  await page.screenshot({path:'/workspace/work/lagos-pursuit.png'});
  await page.keyboard.press('g');
  await page.getByRole('button',{name:/Ford Mustang GTD/}).click();
  assert((await inspect()).carIndex===1,'Garage car choice failed');
  await page.keyboard.down('w');
  await page.waitForFunction(()=>Number(document.querySelector('#speed').textContent)>20);
  await page.keyboard.up('w');
  await page.screenshot({path:'/workspace/work/lagos-gtd.png'});
  await visitMarina();
  const benchmarks=await page.evaluate(async()=>{
    const {engineAcceleration,garage}=await import('/playground.js');
    return garage.map(spec=>{
      let speed=0,time=0;
      while(speed<26.8224 && time<9) {
        speed+=engineAcceleration(spec,speed)/120;
        time+=1/120;
      }
      return {name:spec.name,time:Number(time.toFixed(2)),top:spec.top};
    });
  });
  assert(Math.abs(benchmarks[0].time-3.9)<.02 && Math.abs(benchmarks[1].time-2.8)<.02,'Invalid 0–60 times');
  const waterfront=await page.evaluate(async()=>{
    const {inWater,blocked}=await import('/streets.js');
    const {marina,vessels,onBridge}=await import('/playground.js');
    return {marinaBlocked:blocked(marina.x,marina.z),onBridge:onBridge(marina.x,marina.z),vessels:vessels.map(({x,z})=>({water:inWater(x,z),onBridge:onBridge(x,z)}))};
  });
  assert(waterfront.vessels.every(v=>v.water), 'Watercraft must start in water '+JSON.stringify(waterfront));
  await page.screenshot({path:'/workspace/work/lagos-marina.png'});
  await navigate(-455,208,2.1);
  await navigate(-451,213,2.1);
  console.log('Boarding speedboat',await inspect(),await page.locator('#actionHint').textContent());
  await page.keyboard.press('f');
  await page.getByText('Marina speedboat',{exact:true}).waitFor({timeout:8000});
  const boatStart=(await inspect()).pos;
  await page.keyboard.down('w');
  await page.waitForFunction(start=>{
    const {pos}=window.lagosInspect();
    return Math.hypot(pos[0]-start[0],pos[2]-start[2])>3;
  },boatStart,{timeout:16000});
  await page.keyboard.up('w');
  await page.screenshot({path:'/workspace/work/lagos-boat.png'});
  await visitMarina();
  await navigate(-455,208,2.0);
  await navigate(-440,219,1.8);
  await navigate(-429,227,2.1);
  console.log('Boarding jet ski',await inspect(),await page.locator('#actionHint').textContent());
  await page.keyboard.press('f');
  await page.getByText('Jet ski',{exact:true}).waitFor({timeout:8000});
  const jetStart=(await inspect()).pos;
  await page.keyboard.down('w');
  await page.waitForFunction(start=>{
    const {pos}=window.lagosInspect();
    return Math.hypot(pos[0]-start[0],pos[2]-start[2])>3;
  },jetStart,{timeout:16000});
  await page.keyboard.up('w');
  await page.screenshot({path:'/workspace/work/lagos-jet.png'});
  await visitMarina();
  await page.getByRole('button',{name:/Pair phone/}).click();
  const link=page.locator('#controllerLink');
  await page.waitForFunction(()=>Boolean(document.querySelector('#controllerLink')?.href));
  const phoneContext=await browser.newContext({viewport:{width:740,height:375},hasTouch:true,isMobile:true});
  const phone=await phoneContext.newPage();
  await phone.goto(await link.getAttribute('href'));
  await phone.getByText('Connected',{exact:true}).waitFor();
  await phone.getByRole('button',{name:'FIRE',exact:true}).tap();
  await page.waitForFunction(()=>window.lagosInspect().heat>0);
  await phone.close();
  await page.waitForFunction(()=>!document.querySelector('#connection').classList.contains('connected'));
  assert(!errors.length,errors.join(', '));
  console.log({benchmarks,speaker,jump:true,shoot:true,pursuitUnits:pursuit.units,helicopter:true,garage:true,waterfront,boatsDriven:true,controllerActions:true});
}finally{await browser.close();}
