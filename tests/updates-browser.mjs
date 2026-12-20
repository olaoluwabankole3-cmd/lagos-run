import {chromium} from 'playwright-core';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const html=await readFile('dist/index.html','utf8');
const script=await readFile('public/offline.js');
const worker=await readFile('public/offline-worker.js');
const requested=[];
let broken=false;
function build(version){
 const release=String(version).repeat(20);
 const data={
   '/':Buffer.from('<body data-release="'+release+'">'+html.match(/<dialog id="offlineDialog"[\s\S]*?<\/dialog>/)[0]+
     '<button id="offlineButton" hidden>Play offline</button><script type="module" src="/offline.js"></script>'),
   '/offline.js':script,
   '/city.glb':Buffer.alloc(500000,77),
   '/car.glb':Buffer.from('car'+version),
   '/song.mp3':Buffer.from('song'+version)
 };
 const files=Object.entries(data).map(([path,b])=>[path,b.length,createHash('sha256').update(b).digest('hex')]);
 return {...data,'/offline-worker.js':worker,'/offline-list.json':Buffer.from(JSON.stringify({release,files,bytes:files.reduce((s,x)=>s+x[1],0)}))};
}
let files=build(1);
const server=createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),p=url.pathname;
 if(url.searchParams.has('pack')&&p!=='/offline-list.json')requested.push(p);
 if(!files[p])return res.writeHead(404).end();
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type',p==='/'?'text/html':p.endsWith('.js')?'text/javascript':'application/octet-stream');
 res.end(broken&&p==='/song.mp3'?Buffer.from('wrong'):files[p]);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try{
 const ctx=await browser.newContext(),p=await ctx.newPage();
 p.on('pageerror',error=>console.log(error.message));
 const url='http://127.0.0.1:'+server.address().port+'/';
 await p.goto(url);
 await p.click('#offlineButton');await p.click('#offlineAction');
 const wait=label=>p.waitForFunction(label=>document.querySelector('#offlineButton').textContent===label,label,{timeout:10000});
 await wait('Offline ready');
 await p.evaluate(async()=>{
   localStorage.setItem('save','preserved');
   // Simulate a previously installed asset without a fingerprint header.
   const cache=await caches.open('lagos-run-' +document.body.dataset.release);
   await cache.put('/city.glb',new Response(await (await cache.match('/city.glb')).arrayBuffer()));
 });
 requested.length=0;
 files=build(2);broken=true;
 await p.reload();
 await wait('Resume download');
 assert.deepEqual(requested.sort(),['/','/car.glb','/song.mp3']);
 await ctx.setOffline(true);await p.reload();
 assert.equal(await p.evaluate(()=>document.body.dataset.release),'1'.repeat(20));
 assert.equal(await p.evaluate(async()=> (await fetch('/car.glb')).text()),'car1');
 await wait('Offline ready');
 requested.length=0;broken=false;
 await ctx.setOffline(false);
 await wait('Update ready');
 assert.deepEqual(requested,['/song.mp3']);
 assert.equal(await p.evaluate(async()=> (await fetch('/car.glb')).text()),'car1');
 await ctx.setOffline(true);await p.reload();
 assert.equal(await p.evaluate(()=>document.body.dataset.release),'2'.repeat(20));
 assert.equal(await p.evaluate(async()=> (await fetch('/car.glb')).text()),'car2');
 assert.equal(await p.evaluate(()=>localStorage.getItem('save')),'preserved');
 console.log('Unchanged assets reused, bad update rejected, resumed only missing file. Offline activation and save passed.');
}finally{await browser.close();server.close();}
