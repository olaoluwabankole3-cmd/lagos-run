import {DataTexture,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping} from '/three.module.js';

// One tiling 52 mm area for the entire cast. The first two channels are
// relief slopes, the third is pigment variation, the fourth is pore depth.
// Generate once, then use the mip chain so distant faces do not sparkle.
function field(){
  const size=256,bytes=new Uint8Array(size*size*4);
  const relief=new Float32Array(size*size),tone=new Float32Array(size*size);
  let state=16783;
  const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const index=(x,y)=>(x&255)+((y&255)<<8);
  for(let i=0;i<tone.length;i++){
    relief[i]=(random()-.5)*.17;
    tone[i]=.5+(random()-.5)*.08;
  }
  // Pigment clusters and scattered shallow pits have separate spatial scales.
  for(let i=0;i<4400;i++){
    const x=random()*size,y=random()*size;
    const pit=i>=760;
    const r=pit?.54+random()*.94:2+random()*8;
    const strength=pit?.23+random()*.63:(random()-.55)*.35;
    for(let dy=Math.floor(y-r*1.8);dy<=y+r*1.8;dy++){
      for(let dx=Math.floor(x-r*1.8);dx<=x+r*1.8;dx++){
        const u=(dx-x)/r,v=(dy-y)/r;
        const t=u*u+v*v*(pit?.73:1);
        const k=index(dx,dy);
        if(pit)relief[k]+=strength*(Math.exp(-2.55*t)-.21*Math.exp(-.65*t));
        else tone[k]+=strength*Math.exp(-t);
      }
    }
  }
  const encode=x=>Math.min(255,Math.max(0,Math.round(x*255)));
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=index(x,y);
    bytes[4*i]=encode(.5+relief[index(x+1,y)]-relief[index(x-1,y)]);
    bytes[4*i+1]=encode(.5+relief[index(x,y+1)]-relief[index(x,y-1)]);
    bytes[4*i+2]=encode(tone[i]);
    bytes[4*i+3]=encode(.25+relief[i]);
  }
  const tex=new DataTexture(bytes,size,size);
  tex.minFilter=LinearMipmapLinearFilter;
  tex.magFilter=LinearFilter;
  tex.wrapS=tex.wrapT=RepeatWrapping;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return {value:tex};
}
export const skinField=field();
