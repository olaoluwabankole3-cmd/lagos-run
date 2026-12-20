import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer,get} from 'node:http';
import {brotliDecompressSync,gunzipSync} from 'node:zlib';
import {encodingFor,sendAsset} from '../delivery.mjs';

test('choose a supported encoding and respect disabled algorithms',()=>{
 assert.equal(encodingFor(),undefined);
 assert.equal(encodingFor('gzip, br'),'br');
 assert.equal(encodingFor('gzip;q=0.9, br;q=0.6'),'gzip');
 assert.equal(encodingFor('br;q=0, *;q=0.5'),'gzip');
 assert.equal(encodingFor('br;q=0, gzip;q=0'),undefined);
 assert.equal(encodingFor('br',['gzip']),undefined);
});

test('lossless game delivery, conditional requests, and updates under an old URL',async t=>{
 const folder=await mkdtemp(join(tmpdir(),'lagos-delivery-'));
 const path=join(folder,'file.js');
 const source=await readFile('public/game.js');
 await writeFile(path,source);
 const server=createServer((req,res)=>sendAsset(req,res,path,'text/javascript'));
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(async()=>{server.close();await rm(folder,{recursive:true,force:true})});
 function request(encoding,query='',other={}){
   return new Promise((resolve,reject)=>{
     get('http://127.0.0.1:'+server.address().port+'/'+query,{headers:{'accept-encoding':encoding,...other}},r=>{
       const chunks=[];
       r.on('data',data=>chunks.push(data));
       r.on('end',()=>resolve({code:r.statusCode,body:Buffer.concat(chunks),...r.headers}));
     }).on('error',reject);
   });
 }
 const br=await request('br'),gzip=await request('gzip'),plain=await request('identity');
 assert.deepEqual(brotliDecompressSync(br.body),source);
 assert.deepEqual(gunzipSync(gzip.body),source);
 assert.deepEqual(plain.body,source);
 assert.notEqual(gzip.etag,br.etag);
 assert.equal(br.vary,'Accept-Encoding');
 const version='?v='+br.etag.slice(1,25);
 assert.match((await request('br',version))['cache-control'],/immutable/);
 const conditional={'if-none-match':br.etag};
 assert.equal((await request('br','',conditional)).code,304);
 assert.equal((await request('gzip','',conditional)).code,200);
 source[0]=65;
 await writeFile(path,source);
 const changed=await request('br',version,conditional);
 assert.equal(changed.code,200);assert.notEqual(changed.etag,br.etag);
 assert.match(changed['cache-control'],/no-cache/);
 assert.deepEqual(brotliDecompressSync(changed.body),source);
});
