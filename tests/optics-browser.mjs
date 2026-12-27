

import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
const page=await browser.newPage({viewport:{width:1200,height:780}});
const errors=[];
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800))});
await page.route('**/portraits',r=>r.fulfill({contentType:'text/html',body:'<style>body{margin:0}</style><script type="importmap">{"imports":{"three":"/three.module.js"}}</script>'}));
await page.goto((process.env.GAME_URL||'http://localhost:3033')+'/portraits');
const result=await page.evaluate(async()=>{
 const T=await import('/three.module.js');
 const {streetLens}=await import('/portrait.js');
 const r=new T.WebGLRenderer({preserveDrawingBuffer:true});
 r.setSize(320,180);r.toneMapping=T.ACESFilmicToneMapping;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,16/9,.14,140);
 const day={sunBearing:{value:new T.Vector3(0,1,1)},sunlight:{value:0},cloudCover:{value:0},carPoint:{value:new T.Vector4(0,-100,0,0)}};
 const film=streetLens(r,camera,scene);
 const gl=r.getContext(),pixel=new Uint8Array(4);
 scene.background=new T.Color(.04,.04,.04);
 const render=opt=>film(true,day,1,0,{dt:1/30,...opt});
 function sample(){
   gl.readPixels(160,90,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
   return pixel[1];
 }
 render({});const dark=sample();
 for(let i=0;i<24;i++)render({});
 const adapted=sample();
 scene.background.setRGB(.45,.45,.45);render({});const glare=sample();
 for(let i=0;i<20;i++)render({});
 const recovered=sample();
 const mesh=new T.Mesh(new T.PlaneGeometry(24,15),new T.ShaderMaterial({
   vertexShader:'varying vec2 t;void main(){t=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 t;void main(){gl_FragColor=vec4(vec3(.05+.7*step(.5,fract(t.x*72.))),1.);}'
 }));
 mesh.position.z=-10;scene.add(mesh);
 function detail(blur,aperture,focus){
   film(false);camera.position.x=0;render({cut:true});
   camera.position.x=.86;render({blur,aperture,focus});
   const row=new Uint8Array(240*4);
   gl.readPixels(40,90,240,1,gl.RGBA,gl.UNSIGNED_BYTE,row);
   let sum=0;
   for(let i=4;i<row.length;i+=4)sum+=Math.abs(row[i]-row[i-4]);
   return sum;
 }
 return {dark,adapted,glare,recovered,sharp:detail(0,0,10),motion:detail(1,0,10),focus:detail(0,1,10),background:detail(0,1,1)};
});
console.log(result,errors);
assert.deepEqual(errors,[]);
assert.ok(result.dark>0&&result.adapted>result.dark+3&&result.glare>result.recovered+3);
assert.ok(result.sharp>0&&result.focus===result.sharp&&result.motion<result.sharp*.95&&result.background<result.sharp*.95);
}finally{await browser.close()}
