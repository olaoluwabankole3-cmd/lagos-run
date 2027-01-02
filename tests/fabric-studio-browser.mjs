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
  await page.goto((process.env.GAME_URL||'http://localhost:3000')+'/faces/?fabric#tare');
  await ready();
  assert.equal(await page.locator('#cast button').count(),13);
  assert.equal(await page.getAttribute('#fabric','aria-pressed'),'true');
  const pick=async selector=>{
    await press(selector);
    assert.equal(await page.getAttribute(selector,'aria-pressed'),'true');
  };
  await pick('[data-fabric=Sprint]');
  await pick('[data-lens=Skin]');
  await pick('[data-sky=Rain]');
  await press('#half');await press('#pause');
  assert.equal(await page.textContent('#pause'),'Resume');
  for(const viewport of [{width:844,height:390},{width:390,height:844}]){
    await page.setViewportSize(viewport);
    const bounds=await page.evaluate(()=>[document.documentElement.scrollWidth,
      ...['#lenses','#conditions','#actions','#playback'].map(selector=>document.querySelector(selector).getBoundingClientRect().right)]);
    console.log(viewport,bounds);
    assert.ok(bounds.every(x=>x>0&&x<=viewport.width));
    if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+viewport.width+'.jpg',quality:94});
  }
  await pick('[data-sky=Shelter]');
  assert.equal(await page.textContent('#pause'),'Pause');
  await pick('[data-fabric=Idle]');
  await pick('[data-lens=Full]');
  await press('#next');await ready();
  assert.match(await page.textContent('#name'),/Kemi/);
  assert.equal(await page.getAttribute('[data-fabric=Idle]','aria-pressed'),'true');
  assert.equal(await page.getAttribute('[data-sky=Shelter]','aria-pressed'),'true');
  await pick('[data-sky=Dry]');
  await pick('[data-lens=Outfit]');
  await pick('[data-sky=Wind]');
  await press('#hands');await ready();
  assert.equal(await page.isVisible('#conditions'),false);
  assert.equal(await page.isVisible('#lenses'),false);
  await press('#fabric');await ready();
  assert.equal(await page.isVisible('#conditions'),true);
  assert.equal(await page.getAttribute('[data-fabric=Run]','aria-pressed'),'true');
  assert.equal(await page.isVisible('#fingers'),false);
  await press('#live');
  await page.waitForFunction(()=>document.querySelector('#hint').textContent==='Drag to rotate');
  assert.equal(await page.isVisible('#playback'),false);
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
