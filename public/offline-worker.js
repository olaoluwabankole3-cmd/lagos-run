// Only complete, verified releases become eligible for offline launches.
const pointer='/__lagos_active';
const releases=new Map();
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('message',event=>{
  if(event.data?.release&&event.source)releases.set(event.source.id,event.data.release);
  if(event.data?.refresh)current=null;
  if(releases.size>32)event.waitUntil(self.clients.matchAll().then(clients=>{
    const live=new Set(clients.map(client=>client.id));
    for(const id of releases.keys())if(!live.has(id))releases.delete(id);
  }));
});
let current;
async function active(){
  const record=await caches.match(pointer,{cacheName:'lagos-settings'});
  return record?.text();
}
async function respond(event){
  const request=event.request,url=new URL(request.url);
  const navigation=request.mode==='navigate';
  const name=await (current??=active().catch(()=>null));
  if(!name)return fetch(request);
  // Keep a running page on its original release until the next navigation.
  const release=releases.get(event.clientId);
  const pinned=release&&'lagos-run-'+release;
  const usePinned=!navigation&&pinned&&pinned!==name&&await caches.has(pinned)&&
    await caches.match('/__verified',{cacheName:pinned});
  const cache=await caches.open(usePinned?pinned:name);
  const path=url.pathname==='/index.html'?'/':url.pathname;
  const verified=await cache.match('/__verified');
  if(navigation&&verified){
    const page=await cache.match('/');
    if(page){
      if(event.resultingClientId)releases.set(event.resultingClientId,name.slice(10));
      return page;
    }
  }
  if(navigation){
    try{
      const response=await fetch(request,{signal:AbortSignal.timeout(5000)});
      if(response.ok){
        const release=(await response.clone().text()).match(/data-release="([a-f0-9]+)"/)?.[1];
        if(event.resultingClientId)releases.set(event.resultingClientId,release);
        return response;
      }
    }catch{}
    if(event.resultingClientId)releases.set(event.resultingClientId,name.slice(10));
  }
  const local=()=>cache.match(path,{ignoreVary:true});
  if(!navigation&&!usePinned&&((!release&&!verified)||(release&&name!==pinned))){
    // During migration, content-versioned URLs can still use the old pack.
    const version=url.searchParams.get('v');
    if(version&&/^[a-f0-9]{24}$/.test(version)){
      const hit=await local();
      if(hit){
        const hash=await crypto.subtle.digest('SHA-256',await hit.clone().arrayBuffer());
        if(Array.from(new Uint8Array(hash,0,12),b=>b.toString(16).padStart(2,'0')).join('')===version)return hit;
      }
    }
    try{return await fetch(request);}catch{}
  }
  const hit=await local();
  if(!hit)return fetch(request);
  const range=request.headers.get('range');
  if(range&&path.endsWith('.mp3')){
    const match=/^bytes=(\d+)-(\d*)$/.exec(range);
    if(match){
      const blob=await hit.blob(),from=Number(match[1]),to=Math.min(blob.size-1,Number(match[2]||blob.size-1));
      if(from>to)return new Response(null,{status:416});
      return new Response(blob.slice(from,to+1),{status:206,headers:{
        'Content-Type':'audio/mpeg','Content-Length':String(to-from+1),
        'Accept-Ranges':'bytes','Content-Range':'bytes '+from+'-'+to+'/'+blob.size
      }});
    }
  }
  return hit;
}
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin||url.searchParams.has('pack')||
     (req.mode==='navigate'&&!['/','/index.html'].includes(url.pathname)))return;
  event.respondWith(respond(event));
});
