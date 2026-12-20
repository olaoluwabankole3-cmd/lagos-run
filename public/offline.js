const byId=id=>document.getElementById(id);
const release=document.body.dataset.release;
const name='lagos-run-'+release;
let paused=false,checking=false;
const button=byId('offlineButton'),dialog=byId('offlineDialog'),action=byId('offlineAction');
const status=byId('offlineText'),bar=byId('offlineProgress'),install=byId('offlineInstall');
const pointer='/__lagos_active';
let promptEvent,controller,settings,ready=false;
const mb=n=>n<1000000?Math.ceil(n/1000)+' KB':(n/1000000).toFixed(1)+' MB';
const help='Ready to play offline. Reopen this address in the same browser. To install, use Add to Home Screen from your browser menu.';
addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();promptEvent=e;install.hidden=false;
});
install.onclick=async()=>{
  install.hidden=true;
  await promptEvent.prompt();
  promptEvent=null;
};
button.onclick=()=>dialog.showModal();
byId('offlineClose').onclick=()=>dialog.close();
function showReady(){
  ready=true;
  document.body.dataset.offlineReady='yes';
  navigator.serviceWorker.controller?.postMessage({release,refresh:true});
  dispatchEvent(new Event('packready'));
  status.textContent=help;
  button.textContent='Offline ready';
  bar.hidden=true;
  action.textContent='Remove download';
}
async function setup(){
  const workers=navigator.serviceWorker;
  if(!workers||!window.caches)return;
  await workers.register('/offline-worker.js',{updateViaCache:'none'});
  const registration=await workers.ready;
  const notify=()=> (workers.controller||registration.active)?.postMessage({release});
  notify();workers.addEventListener('controllerchange',notify);
  settings=await caches.open('lagos-settings');
  const previous=await active();
  button.hidden=false;
  addEventListener('online',automatic);
  navigator.connection?.addEventListener?.('change',automatic);
  if(!previous)return;
  showReady();
  if(previous!==name)button.textContent='Update available';
  automatic();
}
async function active(){
  return (await settings.match(pointer))?.text();
}
function automatic(){
  if(!document.body.dataset.offlineReady||!navigator.onLine||paused||checking||controller)return;
  if(navigator.connection?.saveData||navigator.connection?.type==='cellular'){
    status.textContent='Automatic updates paused to save mobile data. Your offline copy is available.';
    action.textContent='Check for updates';
    ready=false;
    return;
  }
  run(true);
}
async function digest(bytes){
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
async function download(signal,automaticCheck){
  const previous=await active();
  if(automaticCheck&&!previous)return;
  const response=await fetch('/offline-list.json?pack=latest',{signal,cache:'no-store'});
  if(!response.ok)throw Error('Unable to check for updates.');
  const list=await response.json();
  if(!/^[a-f0-9]{20}$/.test(list.release)||!list.files.some(([path])=>path==='/'))throw Error('Invalid update.');
  const target='lagos-run-'+list.release;
  // Retire stale staging packs and the last session's old copy before
  // reserving storage. Keep both the active release and this page alive.
  for(const key of await caches.keys()){
    if(key.startsWith('lagos-run-')&&![previous,name,target].includes(key))await caches.delete(key);
  }
  const dest=await caches.open(target);
  const old=previous&&previous!==target?await caches.open(previous):null;
  const stored=new Set((await dest.keys()).map(req=>new URL(req.url).pathname));
  const missing=list.files.filter(([path])=>!stored.has(path));
  if(previous===target&&!missing.length&&stored.has('/__verified')){
    showReady();
    if(target!==name)updated();
    return;
  }
  ready=false;
  button.textContent=previous?'Updating…':'Downloading…';
  action.textContent='Pause download';
  status.textContent='Checking saved files…';
  const changes=[];
  // Existing releases have no digest headers. Hash those once on this device.
  for(const entry of missing){
    signal.throwIfAborted();
    const [path,size,hash]=entry;
    const saved=await old?.match(path,{ignoreVary:true});
    if(saved){
      const known=saved.headers.get('X-Lagos-Digest');
      if(known===hash){await dest.put(path,saved);continue;}
      if(!known){
        const bytes=await saved.arrayBuffer();
        if(bytes.byteLength===size&&await digest(bytes)===hash){
          await put(path,bytes,hash,saved);continue;
        }
      }
    }
    changes.push(entry);
  }
  async function put(path,bytes,hash,response){
    const headers={'Content-Type':response.headers.get('Content-Type')||'application/octet-stream','X-Lagos-Digest':hash};
    await dest.put(path,new Response(bytes,{headers}));
  }
  const total=changes.reduce((n,e)=>n+e[1],0);
  let done=0;
  bar.hidden=false;bar.max=total||1;bar.value=0;
  status.textContent=mb(total)+' to download · Keep this page open';
  async function next(){
    while(changes.length){
      signal.throwIfAborted();
      const [path,size,hash]=changes.shift();
      const file=await fetch(path+'?pack='+list.release,{signal,cache:'no-store'});
      if(!file.ok)throw Error('Download interrupted. Reconnect and resume.');
      const bytes=await file.arrayBuffer();
      if(bytes.byteLength!==size||await digest(bytes)!==hash)throw Error('File changed. Retry the update.');
      await put(path,bytes,hash,file);
      done+=size;bar.value=done;
      status.textContent=mb(done)+' of '+mb(total)+' · Keep this page open';
    }
  }
  const tasks=Array.from({length:previous?2:3},next);
  try{await Promise.all(tasks);}catch(error){controller.abort();await Promise.allSettled(tasks);throw error;}
  signal.throwIfAborted();
  if(await active()!==previous)throw Error('Offline files changed in another tab. Reload to continue.');
  await dest.put('/__verified',new Response(list.release));
  await settings.put(pointer,new Response(target));
  showReady();
  if(target!==name)updated();
  if(previous)status.textContent+=' Downloaded '+mb(total)+' of '+mb(list.bytes)+'.';
  // Preserve the currently running release for lazy loads during gameplay.
  for(const key of await caches.keys()){
    if(key.startsWith('lagos-run-')&&key!==target&&key!==name)await caches.delete(key);
  }
}
function updated(){
  button.textContent='Update ready';
  status.textContent='Update saved. Reopen the game to play the new version.';
  byId('offlineReload').hidden=false;
}
byId('offlineReload').onclick=()=>location.reload();
async function run(auto){
  if(checking||controller)return;
  checking=true;
  if(!auto)action.textContent='Pause download';
  controller=new AbortController();
  const signal=controller.signal;
  const work=()=>download(signal,auto);
  try{
    if(navigator.locks)await navigator.locks.request('lagos-download',{signal},work);
    else await work();
  }catch(error){
    if(!ready||!auto){
      ready=false;
      status.textContent=error.name==='QuotaExceededError'?'Free up storage and resume.':
        error.name==='AbortError'?'Download paused.':error.name==='TypeError'?'Check your connection and resume.':error.message;
      action.textContent='Resume download';
      button.textContent='Resume download';
    }
  }finally{controller=null;checking=false;}
}
action.onclick=async()=>{
  if(controller){paused=true;controller.abort();return;}
  if(ready){
    if(!confirm('Remove the offline game files? Your saved progress will stay on this device.'))return;
    paused=true;
    await settings.delete(pointer);
    for(const key of await caches.keys())if(key.startsWith('lagos-run-'))await caches.delete(key);
    delete document.body.dataset.offlineReady;
    ready=false;
    byId('offlineReload').hidden=true;
    action.textContent='Download game';button.textContent='Play offline';
    status.textContent='Download removed. Connect to the internet to play.';
    navigator.serviceWorker.controller?.postMessage({release,refresh:true});
    dispatchEvent(new Event('packready'));return;
  }
  paused=false;
  navigator.storage?.persist?.().catch(()=>{});
  await run(false);
};
setup().catch(()=>{button.hidden=false;action.hidden=true;status.textContent='Offline storage unavailable. Try a regular browser tab with site storage enabled.';});
