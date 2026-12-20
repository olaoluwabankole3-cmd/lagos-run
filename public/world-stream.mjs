// Distances are to the closest edge of a section, not its map pin.
export function gap(b,x,z){
  return Math.hypot(Math.max(0,b[0]-x,x-b[2]),Math.max(0,b[1]-z,z-b[3]));
}
export function ahead(p,v){
  const speed=Math.hypot(v?.x??0,v?.z??0);
  const seconds=speed>2?Math.min(2.5,105/speed):0;
  return {x:p.x+(v?.x??0)*seconds,z:p.z+(v?.z??0)*seconds};
}
export function streamTiles(index,{load,dispose,software=false,online=()=>globalThis.navigator?.onLine!==false,now=()=>performance.now()}){
  const tiles=index.map(data=>({...data,retry:0,asset:null,request:null}));
  const stats={resident:0,pending:0,loaded:0,released:0,failed:0,bytes:0};
  let offline=false;
  function finish(tile,controller){
    if(tile.request!==controller)return;
    tile.request=null;
    stats.pending--;
  }
  function cancel(tile){
    const controller=tile.request;
    if(!controller)return;
    finish(tile,controller);
    controller.abort();
  }
  function start(tile){
    const controller=tile.request=new AbortController();
    tile.deadline=now()+15000;stats.pending++;
    load(tile.id,controller.signal).then(asset=>{
      if(controller.signal.aborted){dispose(asset);return;}
      tile.asset=asset;
      stats.resident++;stats.loaded++;stats.bytes+=tile.bytes;
    }).catch(error=>{
      if(controller.signal.aborted)return;
      tile.retry=now()+8000;stats.failed++;
      console.warn('World detail unavailable',tile.id,error);
    }).finally(()=>finish(tile,controller));
  }
  function update(p,v,compact){
    const next=ahead(p,v),time=now();
    const connected=online();
    let best,priority=Infinity;
    for(const tile of tiles){
      if(!connected)cancel(tile);
      else if(offline)tile.retry=0;
      let here=Infinity,there=Infinity;
      for(const b of tile.boxes){
        const range=b[4]?(compact?70:software?89:242):(compact?30:software?35:122);
        here=Math.min(here,gap(b,p.x,p.z)-range);
        there=Math.min(there,gap(b,next.x,next.z)-range);
      }
      // Retain a margin behind the player to avoid churning on turns.
      const need=Math.min(here,there);
      if(need>95){
        cancel(tile);
        if(tile.asset){
          dispose(tile.asset);tile.asset=null;stats.resident--;stats.released++;stats.bytes-=tile.bytes;
        }
      }
      if(tile.request&&!tile.request.signal.aborted&&time>=tile.deadline){
        cancel(tile);tile.retry=time+8000;stats.failed++;
      }
      if(tile.asset){tile.asset.update(p,compact);continue;}
      if(tile.request||need>30||time<tile.retry)continue;
      const score=here<=0?here:Math.min(here,Math.max(0,there)+5);
      if(score<priority){priority=score;best=tile;}
    }
    // One new decode per frame, with a cap on outstanding fetches.
    offline=!connected;
    if(connected&&best&&stats.pending<2)start(best);
  }
  return {stats,update};
}
