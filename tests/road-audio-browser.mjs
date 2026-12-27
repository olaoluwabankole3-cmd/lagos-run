// Run against the built site with an optional raw mono PCM destination.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try{
 const page=await browser.newPage();
 await page.goto((process.env.LAGOS_TEST_URL??'http://localhost:3033')+'/lagos-run.svg');
 // Feed the same exterior sound through open air and a closed Range cabin.
 const levels=await page.evaluate(async()=>{
   const {roadAudio}=await import('/road-audio.js');
   const {transmission}=await import('/drivetrain.mjs');
   const c=new OfflineAudioContext(2,44100*4,44100);
   const audio=roadAudio(c),step=transmission();
   const source=c.createOscillator();
   source.frequency.value=3300;source.connect(audio.exterior);source.start(0);source.stop(2);
   const off=step(.02,{style:'range',dead:true});
   audio.update(off,false,false,0);audio.update(off,true,false,1);
   audio.update(null,false,false,2);
   const zero={x:0,z:0};
   audio.pass({style:'bus',actualSpeed:10,car:{position:{x:5,z:0},rotation:{y:0}}},zero,zero,{x:1,z:0});
   const out=await c.startRendering();
   const rms=(ch,t)=>Math.sqrt(out.getChannelData(ch).slice(t*44100,(t+.25)*44100).reduce((s,x)=>s+x*x,0)/11025);
   return [rms(0,.6),rms(0,1.6),rms(0,3),rms(1,3)];
 });
 console.log('Exterior, interior, traffic left and right',levels);
 assert.ok(levels[0]>.5&&levels[1]<levels[0]*.2&&levels[3]>.002&&levels[2]<levels[3]*.1);
 const parts=[];
 for(const style of ['supra','gtd','bus','range','g63','car','police']){
   const result=await page.evaluate(async style=>{
     const {roadAudio}=await import('/road-audio.js');
     const {transmission}=await import('/drivetrain.mjs');
     const rate=44100,c=new OfflineAudioContext(1,rate*7,rate);
     const audio=roadAudio(c),step=transmission();
     const shifts=[];
     for(let i=0;i<7*60;i++){
       const t=i/60,gas=+(t>.65&&t<4.1);
       const speed=Math.max(0,Math.min(t-.65,3.45)*(style==='bus'?3.3:7.1)-Math.max(0,t-4.1)*7);
       const state=step(1/60,{style,speed,gas,wet:.1,brake:+(t>4.1),hand:+(t>4.28&&t<4.65)});
       if(state.shift)shifts.push(state.gear);
       audio.update(t<6.66?state:null,t>4.94,t>5.53&&t<5.82,t);
     }
     const data=(await c.startRendering()).getChannelData(0);
     let peak=0,sum=0,raw='';
     for(let i=0;i<data.length;i++){
       peak=Math.max(peak,Math.abs(data[i]));sum+=data[i]**2;
       const sample=Math.round(data[i]*32767);
       raw+=String.fromCharCode(sample&255,sample>>8&255);
     }
     return {peak,rms:Math.sqrt(sum/data.length),shifts,raw:btoa(raw)};
   },style);
   const {peak,rms,shifts,raw}=result;
   console.log(style,peak,rms,shifts);
   assert.ok(peak<.98&&rms>.005&&shifts.includes(2));
   parts.push(Buffer.from(raw,'base64'));
 }
 if(process.env.PCM)await writeFile(process.env.PCM,Buffer.concat(parts));
}finally{await browser.close()}
