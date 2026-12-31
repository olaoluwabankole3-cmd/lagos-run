import * as T from '/three.module.js';

// This field belongs to the scene, never to a streamed tile. A clear texel is
// also a valid fallback on older offline installs and outside the island.
const clear=new T.DataTexture(new Uint8Array([0,255,0,255]),1,1);
clear.needsUpdate=true;
export const cityLight={islandField:{value:clear},fineFinish:{value:1}};
export function loadIslandLight(compact){
  new T.TextureLoader().load('/island-light.webp',map=>{
    if(compact){
      const c=document.createElement('canvas');c.width=c.height=1024;
      c.getContext('2d').drawImage(map.image,0,0,1024,1024);
      map.image=c;
    }
    map.flipY=false;
    map.generateMipmaps=false;
    map.minFilter=T.LinearFilter;
    cityLight.islandField.value=map;
  },undefined,()=>console.warn('Island lighting unavailable, using open sky'));
}
export const fieldGLSL= /* glsl */`
  uniform sampler2D islandField;
  uniform float fineFinish;
  vec3 sampleDistrict(vec2 p){
    if(max(abs(p.x),abs(p.y))>=799.)return vec3(0.,1.,0.);
    return texture2D(islandField,p/1600.+.5).rgb;
  }
`;
// Only near vehicle panels need the skyline. Step along reflected rays in
// world metres. The field has roof heights, not room contents or moving cars.
export const cityCoat=fieldGLSL+ /* glsl */`
  vec3 paintReflection(vec3 sky,vec3 ray,vec3 p,float d){
    float down=1.-smoothstep(-.42,.04,ray.y);
    vec3 ground=vec3(.065,.058,.053)*(.16+.84*sunlight);
    vec3 result=mix(sky,ground,down);
    if(d>28.||ray.y>.91||ray.y<-.24)return result;
    float weight=0.,depth=0.,height=0.;
    for(int i=0;i<7;i++){
      if(i==4&&fineFinish<.5)break;
      float t=(3.+float(i)*(1.7+float(i)*.72))*(1.65-.65*fineFinish);
      vec3 q=p+ray*t;
      float h=sampleDistrict(q.xz).r*127.5;
      float hit=smoothstep(-1.,1.4,h-max(1.5,q.y))*(1.-weight);
      depth+=hit*t; height+=hit*h; weight+=hit;
      if(weight>.98)break;
    }
    if(weight>.01){
      vec3 q=p+ray*(depth/weight);
      vec2 bay=vec2((q.x+q.z)*.335,q.y*.315);
      vec2 tile=abs(fract(bay)-.5);
      float glass=(1.-smoothstep(.21,.36,tile.x))*(1.-smoothstep(.21,.34,tile.y));
      float lamp=step(.76,fract(dot(floor(bay),vec2(.75488,.56984))));
      vec3 wall=mix(vec3(.165,.131,.11),vec3(.031,.051,.063),glass);
      wall*=.08+sunlight*(.54+.46*smoothstep(0.,height/weight,q.y));
      wall+=glass*lamp*vec3(.79,.46,.22)*(1.-sunlight);
      result=mix(result,wall,weight*(1.-smoothstep(13.,28.,d))*(.92-.54*down));
    }
    return result;
  }
`;

// Frontage panes are quads split into two triangles. Work on the actual
// decoded corners so quantization, non-grid streets and both LODs agree.
export function paneCoordinates(mesh,unframed=false){
  const geo=mesh.geometry, pos=geo.attributes.position, idx=geo.index;
  if(geo.attributes.bayInfo||!idx)return;
  const data=new Uint8Array(pos.count*4);
  geo.setAttribute('bayInfo',new T.BufferAttribute(data,4,true));
  if(unframed)return;
  const p=new T.Vector3(),q=new T.Vector3(),side=new T.Vector3(),middle=new T.Vector3();
  const corners=new Set();
  for(let k=0;k+5<idx.count;k+=6){
    corners.clear();
    for(let j=0;j<6;j++)corners.add(idx.getX(k+j));
    if(corners.size!==4)continue;
    let lo=Infinity,hi=-Infinity;
    middle.setScalar(0);
    p.fromBufferAttribute(pos,idx.getX(k)).applyMatrix4(mesh.matrixWorld);
    side.setScalar(0);
    for(const i of corners){
      q.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld);
      lo=Math.min(lo,q.y);hi=Math.max(hi,q.y);middle.add(q);
      q.sub(p);q.y=0;
      if(q.lengthSq()>side.lengthSq())side.copy(q);
    }
    if(hi-lo<.36||side.lengthSq()<.09)continue;
    middle.multiplyScalar(.25);
    const seed=Math.abs(Math.sin(middle.x*12.93+middle.z*35.9+middle.y*5.74)*2927)%1;
    for(const i of corners){
      q.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).sub(middle);
      data[i*4]=q.dot(side)>0?255:0;
      data[i*4+1]=q.y>0?255:0;
      data[i*4+2]=Math.round(seed*255);
      data[i*4+3]=255;
    }
  }
}

export const windowFinish= /* glsl */`
  if(bay.w>.5){
    vec2 uv=bay.xy;
    float seed=bay.z;
    vec2 fw=max(fwidth(uv),vec2(.001));
    vec2 rim=min(uv,1.-uv);
    vec2 reveal=smoothstep(vec2(.007),vec2(.026)+fw,rim);
    float frame=reveal.x*reveal.y;
    float edgeShade=smoothstep(.0,.14,min(rim.x,rim.y));
    float divider=mix(.27,.5,step(.51,seed));
    float crossbar=abs(uv.y-divider);
    float post=abs(uv.x-.5);
    frame*=smoothstep(.006,.016+fw.y,crossbar);
    if(seed>.29)frame*=smoothstep(.004,.011+fw.x,post);
    // Recessed Venetian blinds, drapes and warm office light behind glass.
    vec3 sight=look*mat3(viewMatrix),wallN=normal*mat3(viewMatrix);
    vec2 shift=vec2(dot(sight,cross(vec3(0.,1.,0.),wallN)),sight.y)/max(.28,dot(look,normal));
    vec2 back=uv-shift*.095;
    float slat=sin(back.y*115.+seed*15.)*(1.-smoothstep(.014,.039,fw.y));
    float shade=smoothstep(.28,.31,back.y+.61*fract(seed*7.)) * step(seed,.58);
    float drape=(1.-smoothstep(.10,.18,min(back.x,1.-back.x)))*step(.68,seed);
    float folds=sin(back.x*71.)*(1.-smoothstep(.015,.051,fw.x));
    float light=step(.66,fract(11.7*seed))*(1.-smoothstep(.03,.58,sunlight));
    vec3 room=mix(vec3(.015,.02,.022),vec3(.12,.097,.068),drape*(.72+.24*folds));
    room=mix(room,vec3(.088,.082,.072)*(.83+.25*slat),shade);
    room*=.09+.91*sunlight;
    room+=light*mix(vec3(.98,.54,.25),vec3(.59,.81,1.),step(.84,seed))*
          (.32+.48*uv.y)*(.95-.56*drape-.42*shade+.13*slat*shade);
    float skyLine=.14+.32*patina(vec2(atan(reflected.z,reflected.x)*13.,4.));
    float tower=1.-smoothstep(skyLine-.022,skyLine+.02,reflected.y);
    vec3 glass=glassSky*mix(.66,.12,tower)*(.24+.72*grazing)*(.63+.45*seed);
    glass+=room*(1.-.66*grazing)+outgoingLight*.19;
    vec3 rail=outgoingLight*.24+glassSky*.034;
    outgoingLight=mix(rail,glass*(.59+.41*edgeShade),mix(frame,.88,smoothstep(.05,.19,fw.y)));
  }
`;

// A separate display behind the shop glass for each trade. The frame and
// reflections stay in front of the merchandise as the camera moves.
export function shopDisplay(print,name,bg,ink,coast,skyReflection){
  const scale=cityLight.fineFinish.value?1:.5;
  const shop=print(1024*scale,320*scale,g=>{
    const w=1024,h=320;
    g.scale(scale,scale);
    let seed=31+name.charCodeAt(1)*9+name.length;
    function rand(){seed=seed*16807%2147483647;return seed/2147483647;}
    function rect(color,...bounds){g.fillStyle=color;g.fillRect(...bounds);}
    function disk(color,x,y,r){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();}
    const wall=g.createLinearGradient(0,0,0,h);
    wall.addColorStop(0,'#241c18');wall.addColorStop(.22,'#b18e67');wall.addColorStop(1,'#37251f');
    rect(wall,0,0,w,h);
    const music=name==='MARINA SOUND',food=name==='LAGOS KITCHEN',optics=name==='EKO OPTICAL';
    const fabric=name==='ÀDÙKÉ',studio=name==='AGBO STUDIO'||name==='YEMI';
    for(let bay=0;bay<6;bay++){
      const x=bay*170;
      rect('#291e19',x,82,168,185);
      for(let y=129;y<=280;y+=50){
        rect('#553f31',x+5,y-37,154,38);
        if(music||studio){
          for(let j=0;j<3;j++){
            const l=x+11+j*49;
            const hue=rand()*360;
            rect('hsl('+hue+' 31% '+(19+rand()*30)+'%)',l,y-40,41,41);
            if(music){
              // Mix sleeved records, boxed stock and turntables.
              if(bay===3||bay===5){
                rect('#252326',l+2,y-38,37,39);
                disk('#484044',l+20,y-19,15);disk('#181719',l+20,y-19,12);
                disk('#928574',l+20,y-19,4);rect('#a39784',l+5,y-35,23,2);
              }else if(rand()>.45){
                disk('#181818',l+20,y-19,16);disk(ink,l+20,y-19,5);disk('#171717',l+20,y-19,1);
              }else{
                rect('#17171988',l+1,y-26,39,16);
                rect('#ffe4b8',l+13,y-9,23,2);rect('#fff8',l+20,y-5,16,2);
                disk('#fff6',l+15,y-24,9);
              }
            }else{
              disk('#593b2b',l+20,y-24,9);disk('#2c2725',l+20,y-32,7);rect(bg,l+9,y-14,22,14);
            }
            rect('#fff9',l+3,y-39,16,2);
          }
        }else if(optics){
          rect('#d3bb94',x+5,y-38,156,39);
          for(let j=0;j<3;j++){
            const l=x+30+j*50;
            disk('#292423',l-8,y-15,7);disk('#292423',l+8,y-15,7);
            rect('#241919',l-8,y-18,16,2);rect('#fff9',l-11,y-18,5,2);
          }
        }else{
          for(let j=0;j<14;j++){
            const l=x+7+j*11,t=18+rand()*18;
            const dye='hsl('+rand()*(fabric?328:58)+' 55% '+(26+rand()*39)+'%)';
            rect(dye,l,y-t,9,t);
            if(food){rect(dye,l+2,y-t-8,5,9);rect('#ffe49e',l+2,y-t-8,5,3);}
            rect('#fff8',l+1,y-t+5,7,fabric?3:7);
            rect('#0004',l+1,y-7,6,2);
          }
        }
        rect('#1c1613',x+4,y,156,7);rect('#deaf71',x+5,y,155,2);
      }
      rect('#221b18',x,0,5,320);
      rect('#ffe5ab',x+27,46,110,4);
      const halo=g.createRadialGradient(x+80,54,4,x+80,54,112);
      halo.addColorStop(0,'#ffe1a999');halo.addColorStop(1,'#ffe1a900');
      rect(halo,x-34,0,228,170);
    }
    rect('#1a1715',0,283,w,37);rect('#775a41',0,283,w,5);
    rect(bg,85,61,197,166);rect('#130d1166',90,66,187,156);
    g.fillStyle=ink;g.font='900 46px sans-serif';
    g.fillText(music?'VINYL':food?'SUYA':optics?'EYES':name.split(' ')[0],183,129,172);
    g.font='bold 17px sans-serif';
    g.fillText(music?'NEW ARRIVALS':food?'HOT OFF THE GRILL':'LAGOS ISLAND',183,173,168);
    rect(ink,115,189,137,3);
  },.9);
  shop.customProgramCacheKey=()=>'shop-window';
  shop.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,coast);
    shader.vertexShader='varying vec3 panelPoint,panelNormal;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      panelPoint=(modelMatrix*vec4(position,1.)).xyz;
      panelNormal=mat3(modelMatrix)*normal;
    `);
    shader.fragmentShader=`
      uniform vec3 sunBearing;
      uniform float sunlight,amber,cloudCover;
      varying vec3 panelPoint,panelNormal;
      ${skyReflection}
    `+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 n=normalize(panelNormal),sight=normalize(cameraPosition-panelPoint);
      float facing=max(.0,dot(n,sight));
      vec2 behind=vec2(dot(cross(vec3(0.,1.,0.),n),sight),sight.y)/max(.32,facing);
      vec2 uv=clamp(vMapUv-behind*vec2(.041,.13),.002,.998);
      diffuseColor*=texture2D(map,uv);
      vec2 pane=vec2(fract(vMapUv.x*7.),vMapUv.y);
      float post=min(pane.x,1.-pane.x);
      float border=min(min(post*.47,pane.y),min(1.-pane.y,abs(pane.y-.79)));
      float cover=smoothstep(.006,.013+fwidth(border),border);
      float skyMix=.18+.56*pow(1.-clamp(facing,0.,1.),3.);
      vec3 reflected=reflect(-sight,n);
      vec3 sheen=coastalReflection(reflected)*skyMix;
      sheen*=.18+.77*smoothstep(-.18,.09,reflected.y);
      float blinds=smoothstep(.74,.88,pane.y);
      vec3 glass=diffuseColor.rgb*(1.-skyMix)+sheen;
      glass*=1.-blinds*.54;
      diffuseColor.rgb=mix(vec3(.014,.017,.017)+sheen*.13,glass,cover);
    `);
  };
  return shop;
}

// Matte wall finishes for the newer instanced districts. The grain follows
// each building through assembly and demolition. Do not change small fittings.
export function buildingFinish(material){
  material.customProgramCacheKey=()=>'district-render';
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 blockSpace; varying float finishWeight;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      blockSpace=(instanceMatrix*vec4(position,1.)).xyz;
      vec3 extent=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      finishWeight=smoothstep(.7,2.6,max(extent.x,extent.z))*smoothstep(.3,1.5,extent.y);
    `);
    shader.fragmentShader=`
      varying vec3 blockSpace; varying float finishWeight;
      float fleck(vec2 p){
        vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
    `+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 uv=vec2(blockSpace.x+blockSpace.z,blockSpace.y);
      float fade=1.-smoothstep(.016,.054,length(fwidth(uv)));
      float coarse=fleck(floor(uv*vec2(5.,.85)));
      float grit=(fleck(floor(uv*68.))-.5)*fade;
      float skirt=1.-smoothstep(.26,.94+.23*coarse,blockSpace.y);
      diffuseColor.rgb*=1.+finishWeight*(.18*grit-.27*skirt-.056*coarse);
      normal=normalize(normal+vec3(.068,.047,.0)*grit*finishWeight);
    `);
  };
  return material;
}

// The secondary island mesh was exported as smooth crowns. Break the
// silhouette up in object space and retain the existing wind time.
export function harbourTrees(mat,wind){
  mat.customProgramCacheKey=()=>'island-crown';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.treeWind=wind.flow;shader.uniforms.treeTime=wind.clock;
    shader.vertexShader='uniform vec2 treeWind;uniform float treeTime;varying vec3 crownP;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      crownP=(modelMatrix*vec4(transformed,1.)).xyz;
      float noise=sin(dot(crownP,vec3(8.29,14.3,2.1)))*cos(dot(crownP,vec3(4.2,7.8,6.1)));
      vec3 relief=normal*.17*noise;
      relief.xz+=treeWind*(.028+.017*noise)*sin(treeTime*1.94+crownP.z*.34);
      mat3 basis=mat3(modelMatrix);
      transformed+=vec3(dot(basis[0],relief)/dot(basis[0],basis[0]),
                        dot(basis[1],relief)/dot(basis[1],basis[1]),
                        dot(basis[2],relief)/dot(basis[2],basis[2]));
      #include <project_vertex>
    `);
    shader.fragmentShader=`
      varying vec3 crownP;
      float leafAt(vec3 p){
        p=fract(floor(p)*vec3(.1031,.11369,.13787));
        p+=dot(p,p.yxz+19.19);
        return fract((p.x+p.y)*p.z);
      }
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float detail=1.-smoothstep(.036,.21,length(fwidth(crownP)));
      float tuft=leafAt(crownP*vec3(3.,5.,3.));
      float leaves=leafAt(crownP*vec3(11.,19.,11.));
      float thin=abs(dot(normal,normalize(vViewPosition)));
      if(thin<.48&&leaves*tuft*detail>thin+.09)discard;
      vec3 axis=normal*mat3(viewMatrix);
      float topLight=.62+.35*axis.y;
      outgoingLight*=mix(vec3(.31,.46,.27),vec3(1.24,1.12,.8),tuft*.43+leaves*detail*.57)*topLight;
      #include <opaque_fragment>
    `);
  };
}
