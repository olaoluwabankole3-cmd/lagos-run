import {startGame,seedJourney} from './tests/welcome.mjs';
import {chromium} from 'playwright-core';
import {readFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:1100,height:720}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',msg=>{if(['error','warning'].includes(msg.type())) console.log(msg.type(),msg.text().slice(0,250));});
  const source=await readFile('public/game.js','utf8');
  await page.route('**/game.js',route=>route.fulfill({status:200,contentType:'text/javascript',body:source+`
    export function cityInspection(){
      const ray=new T.Raycaster(new T.Vector3(-453,5,217),new T.Vector3(0,-1,0));
      const shoreHits=ray.intersectObject(blenderCity.city,true).slice(0,5).map(hit=>[hit.object.material.name,hit.point.y]);
      return {
        shoreHits, visibleDetails: blenderCity?.city.children.filter(tile=>tile.userData.DetailLayer==='trim'&&tile.visible).length,
        model: blenderCity?.city.name, tiles: blenderCity?.city.children.length,
        parked: blenderCity?.obstacles.length, bridge:bridgeDeckHeight, software,
        position:player.position.toArray(), speed:v.length()*3.6, drawCalls:renderer.info.render.calls,
        tris:renderer.info.render.triangles, canWalk:!blocked(player.position.x,player.position.z,.34),
        parkedCollision:blenderCity?.obstacles.every(outline=>{
          const [x,z]=outline.reduce(([sx,sz],[x,z])=>[sx+x*.25,sz+z*.25],[0,0]);
          return blocked(x,z,.36);
        })
      };
    }
  `}));
  const started=Date.now();
  await seedJourney(page);
  await page.goto('http://127.0.0.1:3000/');
  await startGame(page);
  await page.evaluate(async()=>{window.cityInspection=(await import('/game.js')).cityInspection;});
  const sourceState=await page.evaluate(()=>window.cityInspection());
  if(sourceState.model!=='Lagos Island Blender art'||!sourceState.parkedCollision||sourceState.tiles<100||!sourceState.canWalk) throw new Error(JSON.stringify(sourceState));
  const times=await page.evaluate(async()=>{
    const deltas=[];
    let last=await new Promise(requestAnimationFrame);
    for(let i=0;i<34;i++) {
      const next=await new Promise(requestAnimationFrame);
      deltas.push(next-last);
      last=next;
    }
    return deltas.sort((a,b)=>a-b);
  });
  await page.screenshot({path:'/workspace/work/lagos-game-blender-street.png'});
  await page.keyboard.down('w');
  await page.waitForFunction(()=>window.cityInspection().speed>20,{},{timeout:15000});
  await page.keyboard.up('w');
  await page.keyboard.press('m');
  await page.getByRole('button',{name:'Old Marina'}).click();
  await page.getByText('On foot',{exact:true}).waitFor();
  const marina=await page.evaluate(()=>window.cityInspection());
  if(marina.position[1]!==.51 || !marina.canWalk) throw new Error('Bridge misaligned '+JSON.stringify(marina));
  await page.screenshot({path:'/workspace/work/lagos-game-blender-marina.png'});
  const response=await page.request.head('http://127.0.0.1:3000/models/lagos-island.glb');
  const cached=await page.request.get('http://127.0.0.1:3000/models/lagos-island.glb',{headers:{'If-None-Match':response.headers().etag}});
  if(cached.status()!==304) throw new Error('GLB cache validation failed');
  if(errors.length) throw new Error(errors.join('; '));
  console.log({sourceState, marina, sampledMedianMs:times[17], sampledP90Ms:times[30], byteSize:response.headers()['content-length'], testSeconds:(Date.now()-started)/1000});
} finally {
  await browser.close();
}
