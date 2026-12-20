import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const page=await browser.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,300))});
 await page.route('http://localhost:3000/',r=>r.fulfill({contentType:'text/html',body:'<title>Target lifecycle</title>'}));
 await page.goto('http://localhost:3000/');
 const samples=await page.evaluate(async()=>{
   const T=await import('/three.module.js');
   const {streetLens,createPortraitLens}=await import('/portrait.js');
   const {createLagoonMirror}=await import('/water.js');
   const {coast}=await import('/daylight.js');
   const renderer=new T.WebGLRenderer(),scene=new T.Scene(),camera=new T.PerspectiveCamera(50,2,.1,200);
   const water=new T.Mesh(new T.PlaneGeometry(10,10),new T.MeshBasicMaterial({name:'tidal water'}));
   scene.add(water);camera.position.set(0,2,4);camera.lookAt(0,0,0);camera.updateMatrixWorld();
   const portrait=createPortraitLens(renderer,camera,scene),film=streetLens(renderer,camera,scene),reflect=createLagoonMirror(renderer,scene,camera);
   const samples=[],count=()=>renderer.info.memory.textures;
   let clock=0;
   Object.defineProperty(performance,'now',{value:()=>clock,configurable:true});
   for(let i=0;i<5;i++){
     renderer.setSize(300+i*2,150+i);
     portrait(true,new T.Vector3());
     const lens=count();portrait.release();const off=count();
     film(true,coast,.9,0);film(true,coast,.9,0);
     const active=count();film(false);const idle=count();
     reflect(true,true,128);const mirror=count();
     clock+=100;reflect(false);const retained=count();
     clock+=3100;reflect(false);
     samples.push({lens,off,active,idle,mirror,retained,final:count(),error:renderer.getContext().getError()});
   }
   return samples;
 });
 console.table(samples);
 for(const s of samples){
   assert.ok(s.lens>s.off&&s.active>s.idle&&s.mirror===s.retained&&s.mirror>s.final);
   assert.equal(s.off+s.idle+s.final+s.error,0);
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close()}
