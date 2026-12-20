const byId=id=>document.getElementById(id);
const release=document.body.dataset.release;
const name='lagos-run-'+release;
const button=byId('offlineButton'),dialog=byId('offlineDialog'),action=byId('offlineAction');
const status=byId('offlineText'),bar=byId('offlineProgress'),install=byId('offlineInstall');
const pointer='/__lagos_active';
let promptEvent,controller,settings,ready=false;
const mb=n=>Math.ceil(n/1000000)+' MB';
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
  const previous=await (await settings.match(pointer))?.text();
  if(previous===name&&await caches.match('/',{cacheName:name}))showReady();
  else if(previous)action.textContent='Download update';
  button.hidden=false;
}
async function download(signal){
  const dest=await caches.open(name);
  const response=await fetch('/offline-list.json?pack='+release,{signal});
  const list=await response.json();
  if(list.release!==release)throw Error('Reload to download the latest version.');
  const queue=list.files.slice();
  let done=0;
  bar.hidden=false;bar.max=list.bytes;bar.value=0;
  async function next(){
    while(queue.length){
      signal.throwIfAborted();
      const [path,size,digest]=queue.shift();
      if(!await dest.match(path,{ignoreVary:true})){
        const response=await fetch(path+'?pack='+release,{signal,cache:'no-store'});
        if(!response.ok)throw Error('Download interrupted. Reconnect and resume.');
        const bytes=await response.arrayBuffer();
        const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
        if(bytes.byteLength!==size||hash!==digest)throw Error('File changed. Reload and retry the download.');
        await dest.put(path,new Response(bytes,{headers:{'Content-Type':response.headers.get('Content-Type')||'application/octet-stream'}}));
      }
      done+=size;bar.value=done;
      status.textContent=mb(done)+' of '+mb(list.bytes)+' · Keep this page open';
    }
  }
  const tasks=Array.from({length:3},next);
  try{await Promise.all(tasks);}catch(error){controller.abort();await Promise.allSettled(tasks);throw error;}
  signal.throwIfAborted();
  await settings.put(pointer,new Response(name));
  showReady();
  for(const key of await caches.keys())if(key.startsWith('lagos-run-')&&key!==name)await caches.delete(key);
}
action.onclick=async()=>{
  if(controller){controller.abort();return;}
  if(ready){
    if(!confirm('Remove the offline game files? Your saved progress will stay on this device.'))return;
    await settings.delete(pointer);await caches.delete(name);
    delete document.body.dataset.offlineReady;
    ready=false;
    action.textContent='Download game';button.textContent='Play offline';
    status.textContent='Download removed. Connect to the internet to play.';
    navigator.serviceWorker.controller?.postMessage({release,refresh:true});
    dispatchEvent(new Event('packready'));return;
  }
  controller=new AbortController();
  action.textContent='Pause download';
  navigator.storage?.persist?.().catch(()=>{});
  try{await download(controller.signal);}
  catch(error){
    if(!ready){
      status.textContent=error.name==='QuotaExceededError'?'Free up storage and resume.':
        error.name==='AbortError'?'Download paused.':error.name==='TypeError'?'Check your connection and resume.':error.message;
      action.textContent='Resume download';
    }
  }finally{controller=null;}
};
setup().catch(()=>{button.hidden=false;action.hidden=true;status.textContent='Offline storage unavailable. Try a regular browser tab with site storage enabled.';});
