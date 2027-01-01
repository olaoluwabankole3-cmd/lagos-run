import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  for(const [width,height] of [[1200,860],[390,844],[844,390]]){
    const phone=width<1000,errors=[];
    const page=await browser.newPage({viewport:{width,height},isMobile:phone,hasTouch:phone});
    page.setDefaultTimeout(25000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,430))});
    page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    await page.goto(process.env.FACES||'http://localhost:3000/faces/');
    const capture=async name=>{
      if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'-'+width+'-'+name+'.jpg',quality:91,fullPage:true});
    };
    const wait=()=>page.waitForFunction(()=>document.querySelector('#hint').textContent==='Drag to rotate'&&!document.querySelector('#hint').hidden);
    await wait();await page.evaluate(()=>document.fonts.ready);
    await capture('live');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.equal(await page.locator('#cast button').count(),13);
    await page.click('#still');
    for(let i=0;i<13;i++){
      await page.locator('#cast button').nth(i).click();
      await page.evaluate(()=>Promise.all([...document.querySelectorAll('.frame img')].map(x=>x.decode())));
      assert.equal(await page.locator('#old img').evaluate(img=>img.naturalWidth),900);
    }
    await page.locator('#split').press('Home');
    assert.equal(await page.locator('#split').inputValue(),'0');
    await page.locator('#split').press('End');
    assert.equal(await page.locator('#split').inputValue(),'100');
    await page.click('#next');
    const bounds=await page.locator('#split').boundingBox();
    await page.mouse.click(bounds.x+bounds.width*.52,bounds.y+bounds.height*.52);
    await capture('compare');
    await page.click('#next');
    await page.click('#live');
    await wait();
    await page.click('[data-expression=Talk]');
    assert.ok((await page.locator('#line').innerText()).includes('island'));
    await page.click('[data-expression=Smile]');
    await page.click('#wide');
    await capture('wide');
    await page.click('#close');
    await page.click('[data-expression=Listen]');
    assert.ok((await page.locator('#line').innerText()).includes('Listening'));
    if(!phone){
      await page.click('#next');await wait();
      await page.locator('#cast button').first().click();await wait();
      await page.click('[data-expression=Talk]');
      assert.ok((await page.locator('#line').innerText()).includes('recording'));
    }
    await page.click('#motion');
    await page.waitForFunction(()=>document.querySelector('#hint').textContent==='');
    await page.click('#half');
    assert.equal(await page.locator('#half').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#angle').isVisible(),false);
    assert.equal(await page.locator('[data-move]').count(),6);
    await page.click('#pause');
    await capture('walking');
    for(const action of ['Sprint','Run','Crouch','Point','Wave']){
      await page.click('[data-move='+action+']');
      assert.equal(await page.locator('#pause').textContent(),'Pause');
      assert.equal(await page.locator('[data-move='+action+']').getAttribute('aria-pressed'),'true');
    }
    await page.click('#next');
    await page.waitForFunction(()=>document.querySelector('#hint').textContent==='');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    await page.click('#live');await wait();
    assert.deepEqual(errors,[]);
    console.log('Cast and 13 comparisons',width,height);
    await page.close();
  }
}finally{await browser.close()}
