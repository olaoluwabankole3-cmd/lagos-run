// Keep each small progress record independently readable on older clients.
export function checkpoints(storage) {
  function valid(key,raw){
    try {
      const data=JSON.parse(raw);
      if(!data||typeof data!=='object'||Array.isArray(data))return false;
      return key==='lagos-run:foundation'
        ?data.version===1&&Number.isFinite(data.minute)
        :Number.isFinite(data.balance)||(!('balance' in data)&&!!data.district);
    }catch{return false;}
  }
  return {
    getItem(key){
      const raw=storage.getItem(key);
      if(raw===null||valid(key,raw))return raw;
      const mirror=storage.getItem(key+'.backup');
      return valid(key,mirror)?mirror:raw;
    },
    setItem(key,value){
      if(!valid(key,value))throw Error('Invalid checkpoint');
      storage.setItem(key,value);
      try{storage.setItem(key+'.backup',value);}catch{/* Primary succeeded even with limited space. */}
    }
  };
}
export const progress=checkpoints({
  getItem:key=>localStorage.getItem(key),
  setItem:(key,value)=>localStorage.setItem(key,value)
});

export function controllerLink(path,receive,reset){
  let socket,timer,attempt=0,ended=false;
  function drop(){
    clearTimeout(timer);
    const old=socket;
    socket=null;
    old?.close();
    reset();
  }
  function retry(){
    drop();
    if(!ended&&navigator.onLine)timer=setTimeout(connect,Math.min(15000,500*2**attempt++));
  }
  function connect(){
    if(socket||ended||!navigator.onLine)return;
    clearTimeout(timer);
    let current;
    try{current=socket=new WebSocket(new URL(path,location.href));}
    catch{retry();return;}
    timer=setTimeout(retry,10000);
    current.onmessage=event=>{
      if(socket!==current)return;
      clearTimeout(timer);
      attempt=0;
      const message=JSON.parse(event.data);
      if(message.type==='unavailable'){
        ended=true;
        drop();
      }
      receive(message);
    };
    current.onclose=()=>{if(socket===current)retry();};
  }
  addEventListener('offline',()=>{if(!ended)drop();});
  addEventListener('online',connect);
  if(navigator.onLine)connect();else drop();
  return {send(data){if(socket?.readyState===WebSocket.OPEN)socket.send(data);}};
}
