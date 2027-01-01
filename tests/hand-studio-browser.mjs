import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';

const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
  const errors=[];
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))});
  const press=selector=>page.locator(selector).tap();
  const ready=()=>page.waitForFunction(()=>document.querySelector('#hint').textContent===''&&document.querySelector('#stage canvas'));
  await page.goto((process.env.GAME_URL||'http://localhost:3000')+'/faces/?hands#tare');
  await ready();
  assert.equal(await page.locator('#cast button').count(),13);
  assert.equal(await page.getAttribute('#hands','aria-pressed'),'true');
  await press('#half');await press('#pause');
  assert.equal(await page.textContent('#pause'),'Resume');
  for(const mode of ['Phone','Umbrella','Point','Fist','Pose']){
    await press('[data-hand="'+mode+'"]');
    assert.equal(await page.getAttribute('[data-hand="'+mode+'"]','aria-pressed'),'true');
  }
  assert.equal(await page.isVisible('#playback'),false);
  assert.equal(await page.locator('#joints input').count(),5);
  for(const viewport of [{width:844,height:390},{width:390,height:844}]){
    await page.setViewportSize(viewport);
    await press('#curl');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#joints input')].every(el=>el.valueAsNumber>90)));
    await press('#switch');await press('#relax');
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#joints input')].every(el=>el.valueAsNumber===0)));
    const layout=await page.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('#poses').getBoundingClientRect().bottom+scrollY]);
    console.log(viewport,layout);
    assert.ok(layout[0]<=viewport.width);
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+viewport.width+'.jpg',quality:94});
  }
  await press('#next');await ready();
  assert.match(await page.textContent('#name'),/Kemi/);
  await press('#motion');await ready();
  assert.equal(await page.isVisible('#fingers'),false);
  assert.equal(await page.isVisible('#playback'),true);
  await press('#live');
  assert.equal(await page.isVisible('#playback'),false);
  await press('#hands');await ready();
  assert.equal(await page.isVisible('#fingers'),true);
  await press('[data-hand="Bottle"]');
  assert.equal(await page.isVisible('#playback'),true);
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
