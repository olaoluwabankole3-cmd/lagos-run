import {mkdir,readFile,writeFile,appendFile,stat,rename,readdir,open,unlink} from 'node:fs/promises';
import {createHash,randomBytes} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

export function inbox(dir=fileURLToPath(new URL('../npc-inbox/',import.meta.url)),page='./public/npc/index.html'){
 const token=randomBytes(24).toString('hex');
 let busy=false;
 return async function handle(req,res,url){
 const reply=(status,msg,type='text/plain')=>res.writeHead(status,{'Cache-Control':'no-store','Content-Type':type}).end(msg);
 const asset=url.pathname.split('/').pop();
 if(req.method==='GET' || req.method==='HEAD'){
   if(/^(pair-0[2-5]\.png|references\.zip)$/.test(asset)){
     const data=await readFile(new URL('./public/npc/'+asset,import.meta.url));
     return reply(200,data,asset.endsWith('png')?'image/png':'application/zip');
   }
   await mkdir(dir,{recursive:true});
   if(asset==='list'){
     const entries=await Promise.all((await readdir(dir)).filter(n=>n.endsWith('.json')).map(async n=>JSON.parse(await readFile(join(dir,n),'utf8'))));
     return reply(200,JSON.stringify(entries),'application/json');
   }
   return reply(200,(await readFile(new URL(page,import.meta.url),'utf8')).replace('UPLOAD_TOKEN',token),'text/html; charset=utf-8');
 }
 if(req.method!=='POST'||req.headers['x-npc']!==token)return reply(403,'Refresh to reconnect.');
 if(busy)return reply(409,'Another transfer is in progress. Retry shortly.');
 busy=true;
 try{
   const q=url.searchParams,id=q.get('id'),name=q.get('name')||'',offset=Number(q.get('offset')),size=Number(q.get('size'));
   if(!/^[a-f0-9]{32}$/.test(id)||!Number.isSafeInteger(size)||size<20||size>1073741824||!Number.isSafeInteger(offset)||offset<0||!name.toLowerCase().endsWith('.glb')||name.length>255)return reply(400,'Choose a GLB file up to 1 GiB.');
   const file=join(dir,id+'.part'),chunks=[];let len=0;
   for await(const part of req){len+=part.length;if(len>1048576)return reply(413,'Chunk too large');chunks.push(part)}
   if(!len||offset+len>size)return reply(400,'Invalid length');
   const bytes=Buffer.concat(chunks);
   if(!offset){
     if(len<20||bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==size||bytes.readUInt32LE(12)>Math.min(size-20,33554432)||bytes.toString('ascii',16,20)!=='JSON')return reply(400,'Invalid GLB 2 header.');
     const files=await readdir(dir);
     if(files.filter(n=>n.endsWith('.glb')||n.endsWith('.part')).length>=40)return reply(409,'Inbox full.');
     await writeFile(file,bytes,{flag:'wx'});
   }else{
     if((await stat(file)).size!==offset)return reply(409,'Chunk out of order. Retry file.');
     await appendFile(file,bytes);
   }
   if(offset+len<size)return reply(200,'Continue');
   const fd=await open(file);
   let doc;
   try{
     const head=Buffer.alloc(20);await fd.read(head,0,20,0);
     const json=Buffer.alloc(head.readUInt32LE(12));await fd.read(json,0,json.length,20);
     doc=JSON.parse(json.toString());
     if(!doc.meshes?.length||doc.asset?.version!=='2.0')throw Error();
   }catch{await unlink(file);return reply(400,'Missing mesh or invalid GLB metadata.')}
   finally{await fd.close()}
   const hash=createHash('sha256');for await(const part of createReadStream(file))hash.update(part);
   const base=join(dir,hash.digest('hex'));
   if(await stat(base+'.glb').catch(()=>null)){await unlink(file);return reply(200,'Already received')}
   await rename(file,base+'.glb');
   await writeFile(base+'.json',JSON.stringify({name,size,meshes:doc.meshes.length}));
   return reply(200,'Received');
 }finally{busy=false}
 }
}
