import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try{
 const page=await browser.newPage();
 await page.goto((process.env.GAME_URL??'http://localhost:3033')+'/lagos-run.svg');
 const result=await page.evaluate(async()=>{
   const {roadAudio}=await import('/road-audio.js');
   const {citySound}=await import('/city-sound.js');
   const {voiceCue}=await import('/street-voices.js');
   const {stops}=await import('/quay.mjs');
   const rate=24000,ctx=new OfflineAudioContext(2,rate*32,rate);
   const road=roadAudio(ctx),city=citySound(ctx,road,x=>x);
   await city.ready;
   const script=[
    [.5,'Nneka','Aunty, one cold water please.',-2],
    [3.5,'Iya Bola','Ten naira. Here you go.',1],
    [6,'Kemi','Obi, you left me at the jetty yesterday.',-1],
    [9.5,'Obi','Kemi, I rang you twice. You didn’t pick up.',1.6],
    [13,'Funmi','Easy, both of you. Her phone was dead.',-.5]
   ];
   const cues=[];
   function frame(t){
     const afloat=t>=16&&t<27;
     const state={...stops.market,minute:t>=27?1360:950,traffic:.85,shore:0,afloat,rain:t>=16&&t<27?1:0};
     if(afloat){state.z=475;state.x=-411+(t-19)*6}
     const people=[];
     for(const [start,name,line,dx] of script){
       if(t!==start)continue;
       const p={name,role:name==='Nneka'?'customer':name==='Iya Bola'?'vendor':'resident',mind:{line},avatar:{position:{x:state.x+dx,z:state.z+1},visible:true}};
       cues.push(!!voiceCue(p));people.push(p);
     }
     city.frame(t,()=>state,{x:1,z:0},people,false);
     if(t===19)road.horn('bus',.43)(ctx.currentTime+.24);
   }
   const random=Math.random;
   Math.random=()=>.35;
   frame(0);
   const events=[];
   for(let t=.5;t<32;t+=.5)events.push(ctx.suspend(t).then(()=>{frame(t);return ctx.resume()}));
   const buffer=await ctx.startRendering();await Promise.all(events);
   Math.random=random;
   const channels=[buffer.getChannelData(0),buffer.getChannelData(1)];
   let peak=0,stereo=0;const samples=new Int16Array(buffer.length*2);
   for(let i=0;i<buffer.length;i++){
     for(let j=0;j<2;j++){
       const v=channels[j][i];peak=Math.max(peak,Math.abs(v));samples[2*i+j]=Math.round(32767*v);
     }
     stereo+=Math.abs(channels[0][i]-channels[1][i]);
   }
   let raw='';
   const bytes=new Uint8Array(samples.buffer);
   for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
   return {count:city.decoded.size,cues,peak,stereo,data:btoa(raw)};
 });
 const {count,cues,peak,stereo,data}=result;
 console.log({count,cues,peak,stereo});
 assert.equal(count,7);assert.ok(cues.every(Boolean)&&peak>.08&&peak<1&&stereo>50);
 if(process.env.PCM)await writeFile(process.env.PCM,Buffer.from(data,'base64'));
}finally{await browser.close()}
