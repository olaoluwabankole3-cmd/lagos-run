import {startGame,seedJourney} from './tests/welcome.mjs';
import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
const warnings=[];
const root='http://127.0.0.1:3000';
const page=await browser.newPage({viewport:{width:1160,height:760}});
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if (m.type()==='warning' && m.text().includes('Tomi')) warnings.push(m.text());});
const code=await readFile('public/game.js','utf8');
await page.route('**/game.js',route=>route.fulfill({status:200,contentType:'text/javascript',body:code+`
export function inspectTomi(){
  const mesh=[];
  avatar.traverse(item=>{if(item.isSkinnedMesh)mesh.push(item);});
  return {
    name:avatar.name, visible:avatar.parent!==null, travel, lift,
    position:player.position.toArray(), skinMeshes:mesh.length,
    thigh: avatar.getObjectByName('upperleg01L')?.quaternion.toArray() ||
      mesh[0]?.skeleton.bones.find(bone=>bone.name.startsWith('upperleg01'))?.quaternion.toArray(),
  };
}
`}));
const assert=(condition,message)=>{if(!condition)throw new Error(message);};
try {
  await seedJourney(page);
  await page.goto(root);
  await startGame(page);
  await page.evaluate(async()=>{window.inspectTomi=(await import('/game.js')).inspectTomi;});
  const inspect=()=>page.evaluate(()=>window.inspectTomi());
  const initial=await inspect();
  assert(initial.name==='Tomi Adebayo'&&initial.skinMeshes>=6,JSON.stringify(initial));
  assert(initial.travel==='car'&&!initial.visible,'Tomi unexpectedly visible inside the car');
  await page.keyboard.press('f');
  await page.getByText('On foot',{exact:true}).waitFor();
  await page.keyboard.press('e');
  await page.getByText('Bisi',{exact:true}).waitFor();
  const idle=await inspect();
  assert(idle.visible&&idle.thigh,'Rig missing on foot');
  await page.keyboard.press('e');
  await page.keyboard.down('w');
  await page.waitForFunction(({pos,q})=>{
    const state=window.inspectTomi();
    return Math.hypot(pos[0]-state.position[0],pos[2]-state.position[2])>1 && state.thigh?.some((v,i)=>Math.abs(v-q[i])>.06);
  },{pos:idle.position,q:idle.thigh},{timeout:15000});
  await page.keyboard.up('w');
  await page.screenshot({path:'/workspace/work/lagos-character/Tomi In Game.png'});
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>window.inspectTomi().lift>.12,null,{timeout:6500});
  await page.waitForFunction(()=>window.inspectTomi().lift===0,null,{timeout:6500});
  await page.keyboard.press('m');
  await page.getByRole('button',{name:'Old Marina'}).click();
  assert((await inspect()).visible,'Tomi disappeared when traveling to the marina');
  const dossier=await browser.newPage();
  await dossier.goto(root+'/characters/tomi');
  await dossier.getByRole('heading',{name:'Tomi Adebayo'}).waitFor();
  await dossier.waitForFunction(()=>Array.from(document.images).every(img=>img.complete&&img.naturalWidth>700),null,{timeout:45000});
  const download=await dossier.request.head(root+'/characters/tomi/project');
  assert(download.status()===200&&download.headers()['content-disposition']?.includes('.blend'),'Editable source unavailable');
  assert(errors.length===0&&warnings.length===0,[...errors,...warnings].join('\n'));
  console.log({loaded:initial.name,skinMeshes:initial.skinMeshes,animatedWalk:true,jumpAndLand:true,dialogue:'Bisi',marina:true,portraitAndFullBody:true,blendDownload:true});
}finally {await browser.close();}
