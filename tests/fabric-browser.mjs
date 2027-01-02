import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';

// Render one fixed pose with three weather histories. Compare actual
// pixels, including the silhouette, so a detached shader fails this test.
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const errors=[];
  const mobile=process.env.MOBILE==='1';
  const page=await browser.newPage({hasTouch:mobile,isMobile:mobile});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,900))});
  await page.route('**/fabric-test',route=>route.fulfill({contentType:'text/html',body:'<link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/three.module.js"}}</script>'}));
  await page.goto((process.env.GAME_URL||'http://127.0.0.1:3000')+'/fabric-test');
  await page.evaluate(async ({mobile,large})=>{
    const T=await import('/three.module.js');
    const {loadCharacter}=await import('/lead-character.js');
    const {advanceFabric,changeFabric}=await import('/fabric.mjs');
    const {setBreeze}=await import('/breeze.mjs');
    const w=large?512:216,h=large?608:290;
    const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:false,alpha:true});
    renderer.setSize(w,h);renderer.toneMapping=T.ACESFilmicToneMapping;
    const gl=renderer.getContext();
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(25,w/h,.02,20);
    const sun=new T.DirectionalLight(0xffdfc6,2.35),rim=new T.DirectionalLight(0xe3ebff,3.3);
    sun.position.set(3,3.1,-3);rim.position.set(-2,2,3);
    scene.add(sun,rim,new T.HemisphereLight(0xdfe9ff,0x9f7862,1.8));
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    function difference(a,b){
      let changed=0,outline=0,rgb=0;
      for(let i=0;i<a.length;i+=4){
        if(a[i+3]!==b[i+3])outline++;
        const d=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);
        if(d>6)changed++;
        rgb+=d;
      }
      return {changed,outline,rgb};
    }
    window.testSuit=async id=>{
      const file=['tare','tomi','resident'][id-10]??(mobile?'lite-':'citizen-')+id;
      const base=await loadCharacter({name:id<10?'Citizen '+id:file,file:'/models/'+file+'.glb'},mobile);
      const actor=id>=10?base:base.userData.civilian({index:id+11,street:true});
      const data=actor.userData,animate=data.react??data.animate,suit=data.muscles.fabric;
      check(suit.id===id,'wrong garment '+file);
      if(actor!==base)check(suit.move!==base.userData.muscles.fabric.move,'shared clothing');
      let loose=0,covered=0,bare=0;
      actor.traverse(o=>{
        const attr=o.geometry?.attributes.tailoring;
        if(!attr)return;
        for(let i=0;i<attr.count;i++){
          loose+=Number(attr.getY(i)>.02);
          covered+=Number(attr.getX(i)>.8);
          bare+=Number(attr.getW(i)>.4);
        }
      });
      check(loose&&covered&&bare,'no physical weights on '+file);
      scene.add(actor);
      actor.rotation.y=.48;
      animate(0,0,0,'Idle',0,true);
      const head=actor.getObjectByName('head').getWorldPosition(new T.Vector3());
      camera.position.set(0,head.y-.3,large?-2.51:-3.72);
      camera.lookAt(0,head.y-(large?.3:.485),0);
      const pics={};
      const shot=label=>{
        renderer.render(scene,camera);
        const data=new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data);
        check(!gl.getError(),'WebGL error on '+file);
        if(large)pics[label]=renderer.domElement.toDataURL('image/png').split(',')[1];
        return data;
      };
      const dry=shot('dry');
      const tick=(seconds,input)=>{for(let i=0;i<seconds*30;i++)advanceFabric(suit,1/30,input)};
      // Compare the top third (WebGL starts at the bottom). Stand in
      // water with dry shoulders, then check a full shower separately.
      tick(4,{splash:1});
      const shoulders=data=>data.subarray(4*w*Math.ceil(h*2/3));
      const spray=difference(shoulders(dry),shoulders(shot('splash')));
      check(suit.lower>.9&&suit.upper===0,'splash did not stay local '+file);
      changeFabric(suit);
      tick(1,{windX:8,windZ:3});
      const wind=difference(dry,shot('wind'));
      tick(2,{});
      tick(15,{effort:1});
      const sweat=difference(dry,shot('sweat'));
      tick(15,{rain:1});
      const soaked=shot('rain');
      const rain=difference(dry,soaked);
      const shower=difference(shoulders(dry),shoulders(soaked));
      check(spray.rgb<shower.rgb*.15,'upper body wet after a splash '+file+' '+spray.rgb+'/'+shower.rgb);
      check(rain.rgb>sweat.rgb&&sweat.rgb>0,'missing damp response on '+file);
      // Check that the live mixer feeds this same set of uniforms.
      const before=suit.upper;
      actor.userData.underCover=true;
      for(let i=0;i<60;i++){
        setBreeze(i/30,1,1,actor.position,0);
        animate(i/30,6.05,1/30,'Sprint');
      }
      check(suit.upper<before&&suit.heat>.4&&suit.move.every(Number.isFinite),'state did not advance on '+file);
      check(data.muscles.flex.value[0]>.35,'no arm load '+file);
      shot('stride');
      scene.remove(actor);
      return {file,loose,wind,sweat:sweat.changed,rain:rain.changed,pics};
    };
  },{mobile,large:!!process.env.SHOTS});
  for(const id of (process.env.IDS||'10,0,1,2,3,4,5,6,7,8,9,11,12').split(',').map(Number)){
    const {pics,...stats}=await page.evaluate(id=>window.testSuit(id),id);
    console.log(JSON.stringify(stats));
    assert.deepEqual(errors,[]);
    if(process.env.SHOTS)for(const [name,data] of Object.entries(pics))
      await writeFile(process.env.SHOTS+id+'-'+name+'.png',Buffer.from(data,'base64'));
    assert.ok(stats.wind.outline>0&&stats.rain>300&&stats.sweat>60,stats.file);
  }
}finally{await browser.close()}
