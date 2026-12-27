import {createHash,randomUUID} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {readFile,stat,mkdir,writeFile,rename} from 'node:fs/promises';
import {pipeline} from 'node:stream/promises';
import {promisify} from 'node:util';
import {brotliCompress,gzip,constants} from 'node:zlib';

const brotli=promisify(brotliCompress),deflate=promisify(gzip);
const directory=new URL('./.delivery/',import.meta.url);
const entries=new Map();
const compressible=/^(text\/|application\/(json|octet-stream)|model\/gltf-binary|font\/ttf)/;
export function encodingFor(header='',supported=['br','gzip']){
  const weights=new Map();
  for(const part of header.toLowerCase().split(',')){
    const [name,...params]=part.trim().split(';');
    const q=params.find(p=>p.trim().startsWith('q='));
    weights.set(name.trim(),q?Number(q.split('=')[1]):1);
  }
  const weight=name=>weights.get(name)??weights.get('*')??0;
  return supported.filter(name=>weight(name)>0).sort((a,b)=>weight(b)-weight(a))[0];
}

// Only allowlisted public files reach this cache. Keep metadata, not model
// buffers, in memory. Deduplicate concurrent requests for a representation.
async function inspect(file){
  const info=await stat(file,{bigint:true});
  const stamp=[info.ino,info.size,info.mtimeNs,info.ctimeNs].join(':');
  let entry=entries.get(file.href);
  if(entry?.stamp!==stamp){
    entry={file,stamp,size:Number(info.size),variants:new Map()};
    entries.set(file.href,entry);
    entry.hash=readFile(file).then(data=>createHash('sha256').update(data).digest('hex'));
    entry.hash.catch(()=>{if(entries.get(file.href)===entry)entries.delete(file.href)});
  }
  await entry.hash;
  return entry;
}
async function pack(entry,encoding){
  const file=new URL(await entry.hash+'.'+encoding,directory);
  try{return {file,size:(await stat(file)).size,encoding}}catch(e){if(e.code!=='ENOENT')throw e}
  const source=await readFile(entry.file);
  if(createHash('sha256').update(source).digest('hex')!==await entry.hash)throw Error('Asset changed during preparation');
  const data=encoding==='br'?await brotli(source,{params:{[constants.BROTLI_PARAM_QUALITY]:5}}):await deflate(source,{level:6});
  await mkdir(directory,{recursive:true});
  const temp=new URL(file.href+'.'+process.pid+'.'+randomUUID());
  await writeFile(temp,data);
  await rename(temp,file);
  return {file,size:data.length,encoding};
}
async function variant(entry,encoding){
  if(!encoding||entry.size<512)return entry;
  if(!entry.variants.has(encoding)){
    const task=pack(entry,encoding).catch(error=>{entry.variants.delete(encoding);throw error});
    entry.variants.set(encoding,task);
  }
  const result=await entry.variants.get(encoding);
  return result.size<entry.size*.99?result:entry;
}
export async function prepareAssets(assets){
  for(const [path,type] of assets){
    if(type.startsWith('text/html')||!compressible.test(type))continue;
    const entry=await inspect(new URL(path,import.meta.url));
    for(const encoding of ['br','gzip'])await variant(entry,encoding);
  }
}
export async function sendAsset(req,res,path,type){
  const entry=await inspect(new URL(path,import.meta.url));
  const encoding=compressible.test(type)&&encodingFor(req.headers['accept-encoding']);
  let output=entry;
  try{output=await variant(entry,encoding)}catch(e){console.warn('Using original asset',path,e.message)}
  const tag='"'+await entry.hash+'-'+(output.encoding||'identity')+'"';
  const pinned=new URL(req.url,'http://localhost').searchParams.get('v')===(await entry.hash).slice(0,24);
  const headers={'Cache-Control':pinned?'private, max-age=31536000, immutable':'private, no-cache','Vary':'Accept-Encoding',ETag:tag};
  const matches=(req.headers['if-none-match']||'').split(',').map(s=>s.trim().replace(/^W\//,''));
  if(matches.includes(tag)||matches.includes('*'))return res.writeHead(304,headers).end();
  if(output.encoding)headers['Content-Encoding']=output.encoding;
  res.writeHead(200,{...headers,'Content-Type':type,'Content-Length':output.size});
  if(req.method==='HEAD')return res.end();
  await pipeline(createReadStream(output.file),res).catch(()=>res.destroy());
}

// Keep HTML fresh. Versioned URLs are immutable only when the version
// matches the actual source. A stale manifest falls back to revalidation.
export async function launchPage(files,models){
  const imports={},assets={};
  const paths=[...files].filter(([url,[,type]])=>
    !['/game.js','/render-budget.js'].includes(url)&&
    (type==='text/javascript'||url.startsWith('/ambience/')||type==='text/css'||type==='application/octet-stream'||url==='/road-color.jpg'||url==='/walk-color.jpg'));
  for(const [url,path] of models)paths.push([url,[path,'model/gltf-binary']]);
  // Bound memory on first use, then stat without re-reading unchanged files.
  for(let i=0;i<paths.length;i+=6){
    await Promise.all(paths.slice(i,i+6).map(async ([url,[path,type]])=>{
      try{
        const hash=await (await inspect(new URL(path,import.meta.url))).hash;
        const target=type==='text/javascript'?imports:assets;
        target[url]=url+'?v='+hash.slice(0,24);
      }catch(e){if(e.code!=='ENOENT')throw e}
    }));
  }
  imports.three=imports['/three.module.js'];
  const html=await readFile(new URL(files.get('/')[0],import.meta.url),'utf8');
  return html.replace('{"imports":{"three":"/three.module.js"}}',JSON.stringify({imports}))
    .replace('id="assetURLs">{}</script>','id="assetURLs">'+JSON.stringify(assets)+'</script>')
    .replace('href="/style.css"','href="'+assets['/style.css']+'"')
    .replace('src="/boot.js"','src="'+imports['/boot.js']+'"')
    .replace('href="/three.core.js"','href="'+imports['/three.core.js']+'"')
    .replace('href="/three.module.js"','href="'+imports['/three.module.js']+'"');
}
