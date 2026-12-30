import {mirror} from './water.js';
import {coast,skyReflection} from './daylight.js';
import * as T from '/three.module.js';
import {centerX,shoreZ,deck} from './quay.mjs';
import {quayGrade,streetGrade,smooth} from './flood.mjs';

// Only the hydraulic profile is evaluated on the CPU. Animated chop,
// rain rings, broken reflections and the player's bow wave run on the GPU.
function sheet(scene,road){
  const width=road?12:58,length=road?40:17;
  const geometry=new T.PlaneGeometry(width,length,width*2,length*2);
  geometry.rotateX(-Math.PI/2);
  if(!road)geometry.translate(0,0,length*.5);
  const pos=geometry.attributes.position,grade=new Float32Array(pos.count);
  for(let i=0;i<pos.count;i++)grade[i]=(road?streetGrade:quayGrade)(pos.getX(i),pos.getZ(i));
  geometry.setAttribute('grade',new T.BufferAttribute(grade,1));
  const u={head:{value:0},seconds:{value:0},rainfall:{value:0},wake:{value:new T.Vector3()},boots:{value:new T.Vector3()},escort:{value:new T.Vector3()}};
  const m=new T.MeshStandardMaterial({color:0x55695f,roughness:.21,metalness:.21,transparent:true,depthWrite:false});
  m.customProgramCacheKey=()=> 'runoff-1';
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,mirror,coast);
    const common=`
      uniform float seconds,head,rainfall;
      uniform vec3 wake,boots,escort;
      varying vec2 waterWorld;
      varying float pool;
    `;
    s.vertexShader=common+'attribute float grade;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      waterWorld=(modelMatrix*vec4(position,1.)).xz;
      pool=head-grade;
      float ripple=sin(waterWorld.x*4.+waterWorld.y*2.2+seconds*3.1)
          +.47*sin(waterWorld.y*8.-waterWorld.x*3.-seconds*5.5);
      float ring=length(waterWorld-wake.xy);
      float splash=sin(ring*10.-seconds*8.)*exp(-ring*.86)*wake.z;
      transformed.y+=.012+max(.0,pool)+smoothstep(.0,.13,pool)*(.012*ripple+.066*splash);
    `);
    s.fragmentShader=common+`
      uniform vec3 sunBearing;
      uniform float sunlight,cloudCover,amber,hasMirror;
      uniform sampler2D lagoonReflection;
      uniform mat4 mirrorMatrix;
      ${skyReflection}
    `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uvw=waterWorld;
      float t=seconds;
      float wav=sin(4.*uvw.x+1.7*uvw.y+t*2.7);
      vec2 cell=mat2(.8,.6,-.6,.8)*uvw*3.34;
      float h=fract(sin(dot(floor(cell),vec2(91.37,71.91)))*1743.14);
      float age=fract(t*(1.8+.66*h)+h*11.);
      vec2 q=fract(cell)-.5+.51*(fract(vec2(131.7,17.37)*h)-.5);
      float rainRing=(1.-smoothstep(.01,.057,abs(length(q)-age*.34)))*(1.-age)*rainfall*step(.54,h);
      float margin=pool+.008*wav;
      if(margin<.002)discard;
      float d=length(uvw-wake.xy);
      float wakeRing=sin(18.*d-t*10.)*wake.z*exp(-d*1.03);
      float bd=length(uvw-boots.xy),ed=length(uvw-escort.xy);
      wakeRing+=boots.z*sin(bd*14.-t*8.)*exp(-bd*1.58)+escort.z*sin(ed*15.-t*8.)*exp(-ed*1.6);
      float foam=(1.-smoothstep(.0,.03,margin))*.18+rainRing*.08+max(.0,wakeRing)*.5;
      diffuseColor.rgb=mix(vec3(.157,.143,.087),vec3(.042,.098,.102),smoothstep(.0,.42,margin));
      diffuseColor.rgb+=vec3(foam);
      diffuseColor.a=smoothstep(.0,.051,margin)*(.64+.32*smoothstep(.0,.23,margin));
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 slope=vec2(sin(uvw.x*9.+wav*1.5+t*3.),cos(uvw.y*11.-wav-t*4.))*.077;
      slope+=.044*vec2(sin(33.*uvw.x+wav*5.),cos(42.*uvw.y+t*5.));
      slope+=rainRing*normalize(q+.0001)*.31+wakeRing*(uvw-wake.xy)*.6;
      normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y));
    `).replace('#include <opaque_fragment>',`
      vec3 eye=normalize(cameraPosition-vec3(uvw.x,head,uvw.y));
      vec3 reflected=reflect(-eye,normalize(vec3(slope.x,1.,slope.y)));
      float fresnel=pow(1.-clamp(eye.y,0.,1.),3.);
      vec3 sky=coastalReflection(reflected);
      if(hasMirror>.5){
        vec4 coord=mirrorMatrix*vec4(uvw.x,.025,uvw.y,1.);
        vec2 suv=coord.xy/coord.w*.5+.5+slope*.063;
        vec2 border=min(suv,1.-suv);
        float valid=step(.01,coord.w)*smoothstep(0.,.06,min(border.x,border.y));
        sky=mix(sky,texture2D(lagoonReflection,suv).rgb,valid*.84);
      }
      outgoingLight=mix(outgoingLight,sky,.095+.58*fresnel);
      #include <opaque_fragment>
    `);
  };
  const mesh=new T.Mesh(geometry,m);scene.add(mesh);mesh.visible=false;mesh.receiveShadow=true;
  mesh.position.set(road?road.x:centerX,road?.109:deck,road?road.z:shoreZ);
  mesh.rotation.y=road?road.yaw:0;
  return (level,t,p,speed,rain,crew,vendor)=>{
    mesh.visible=level>.005&&p.distanceToSquared(mesh.position)<110**2;
    if(!mesh.visible)return;
    if(crew?.visible)u.boots.value.set(crew.position.x,crew.position.z,.92);
    else u.boots.value.z=0;
    if(vendor)u.escort.value.set(vendor.avatar.position.x,vendor.avatar.position.z,Math.min(1,vendor.speed));
    else u.escort.value.z=0;
    u.head.value=level;u.seconds.value=t;u.rainfall.value=rain;u.wake.value.set(p.x,p.z,Math.min(2,speed*.49));
  };
}

export function floodScene(scene,road){
  let marketWater,roadWater;
  const root=new T.Group();root.position.set(centerX,deck,shoreZ);scene.add(root);
  const box=new T.BoxGeometry(),paints=new Map();
  function block(parent,x,y,z,w,h,d,color){
    if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.55}));
    const obj=new T.Mesh(box,paints.get(color));
    obj.scale.set(w,h,d);obj.position.set(x,y,z);obj.castShadow=true;parent.add(obj);return obj;
  }
  function label(parent,text,x,y,z,w,h,bg){
    const c=document.createElement('canvas');c.width=768;c.height=128;
    const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,768,128);
    g.strokeStyle='#ffffffaf';g.lineWidth=4;g.strokeRect(7,7,754,114);
    g.fillStyle='#fffae3';g.font='bold 82px Arial';g.textAlign='center';g.fillText(text,384,94,716);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    sign.position.set(x,y,z);sign.rotation.y=Math.PI;parent.add(sign);
  }
  const dark=0x1b302e,alloy=0x626966,orange=0xff941e;
  const mast=new T.Group();mast.position.set(11.1,0,11.7);root.add(mast);
  block(mast,0,1.93,0,.13,3.86,.13,alloy);
  block(mast,0,1.11,0,.54,1.01,.46,0x647977);
  for(let i=0;i<4;i++)block(mast,0,.78+i*.073,-.236,.39,.023,.019,dark);
  block(mast,0,3.83,-.38,.18,.13,1.03,dark);
  const lamp=block(mast,0,3.77,-.72,.27,.07,.53,0xffe5a5);
  // Galvanised replacement with a wider LED lantern and a new feeder.
  const upgrade=new T.Group();mast.add(upgrade);
  block(upgrade,0,.54,0,.23,1.08,.23,0x9da9aa);
  block(upgrade,0,3.85,-.71,.48,.12,.71,0x385150);
  const lantern=block(upgrade,0,3.74,-.71,.41,.047,.62,0xfff0be);
  for(let j=0;j<4;j++)block(upgrade,0,.19+.105*j,0,.24,.058,.24,j%2?orange:dark);
  block(upgrade,-.282,1.28,0,.028,.33,.28,0xffba19);
  block(upgrade,-.302,1.28,0,.014,.205,.048,dark).rotation.x=.53;
  const glow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0xffcf74,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d'),light=ctx.createRadialGradient(64,64,0,64,64,64);
  light.addColorStop(0,'#ffefae');light.addColorStop(1,'#ffefae00');
  ctx.fillStyle=light;ctx.fillRect(0,0,128,128);glow.material.map=new T.CanvasTexture(canvas);
  glow.scale.set(2.5,3.6,1);glow.rotation.x=-Math.PI/2;glow.position.set(11.1,.022,10.18);root.add(glow);
  // The supply bypass is separate from the damaged light. It can be
  // brought back online without lifting the mast through the trunk.
  block(root,10.76,.86,12.36,.33,1.72,.38,alloy);
  const led=block(root,10.56,1.36,12.36,.044,.091,.18,0x72f494);
  led.material=led.material.clone();
  const pump=new T.Group();pump.position.set(-2.68,0,16.5);root.add(pump);
  block(pump,0,.23,0,1.43,.46,.92,0x7d776a);
  block(pump,0,.87,0,1.23,.94,.79,orange);
  for(let i=0;i<6;i++)block(pump,-.23,.64+i*.089,-.402,.53,.044,.03,dark);
  block(pump,.34,.91,-.414,.38,.53,.07,dark);
  const pilot=block(pump,.34,.97,-.47,.2,.1,.06,0x48ff94);
  const beacon=block(pump,0,1.48,0,.19,.24,.19,0xff6c03);
  for(const l of [pilot,beacon,lamp]){
    l.material=l.material.clone();l.material.emissive.copy(l.material.color);
  }
  lantern.material=lamp.material;
  label(pump,' PUMP  04 ',0,1.24,-.42,1.1,.188,'#152625');
  for(const side of [-1,1]){
    const pipe=new T.Mesh(new T.CylinderGeometry(.1,.1,1.42,12),paints.get(dark));
    pipe.position.set(side*.46,.66,.32);pump.add(pipe);
  }
  const shelter=new T.Group();shelter.position.set(-6.85,0,17.2);root.add(shelter);
  for(const x of [-3.68,3.68])for(const z of [-1.32,1.32])block(shelter,x,1.31,z,.063,2.62,.063,alloy);
  for(const sign of [-1,1]){
    block(shelter,0,2.86,.81*sign,7.93,.085,1.76,0x0b6c57).rotation.x=.33*sign;
    block(shelter,0,2.44,1.59*sign,7.94,.46,.082,0x0f574c);
  }
  label(shelter,'+  ÀJÀLÁ  •  MUSTER POINT',0,2.43,-1.64,4.22,.445,'#075241');
  const safe=block(shelter,0,2.16,-1.54,2.2,.038,.12,0xfff8bb);
  safe.material.emissive.set(0xffdf97);
  const warning=new T.Group();root.add(warning);warning.visible=false;
  for(const [x,z] of [[9,10],[9.4,13],[9.65,16.1],[13,11]]){
    block(warning,x,.05,z,.43,.088,.43,dark);
    for(let i=0;i<3;i++){
      const cone=new T.Mesh(new T.CylinderGeometry(.136-.042*i,.178-.042*i,.21,10),i===1?safe.material:paints.get(orange));
      cone.position.set(x,.183+.21*i,z);warning.add(cone);
    }
  }
  const flotsam=new T.InstancedMesh(box,new T.MeshStandardMaterial({roughness:.76}),44);
  const piece=new T.Object3D();
  for(let i=0;i<44;i++)flotsam.setColorAt(i,new T.Color([0x79512a,0x616635,0xd6c8a1,0x76522b,0x214d39][i%5]));
  flotsam.frustumCulled=false;flotsam.visible=false;root.add(flotsam);
  function draw(e,roadLevel,t,p,speed,rain,phase,crew){
    const level=e?.level||0;
    if(level>.005)marketWater??=sheet(scene);
    if(road&&roadLevel>.005&&Math.abs(p.x-road.x)<120)roadWater??=sheet(scene,road);
    marketWater?.(level,t,p,speed,rain,crew,e?.vendor?.p);roadWater?.(roadLevel,t,p,speed,rain);
    root.visible=Math.abs(p.x-centerX)<112&&Math.abs(p.z-shoreZ)<116;
    if(!root.visible)return;
    const damage=phase===0||phase===1;
    const damaged=damage||e?.isolated;
    mast.visible=phase!==2;
    upgrade.visible=phase>=3;
    const offline=damaged||phase===3;
    glow.visible=!offline&&mast.visible;
    glow.material.opacity=.19;
    mast.rotation.z=damaged?-.96*(damage?1:smooth((e.fall-.83)/.17)):0;
    led.material.emissive.set(e&&!e.grid?0xb22b12:phase>=0&&phase<4?0xff8a17:0x228253);
    led.material.emissiveIntensity=1.2;
    lamp.material.emissiveIntensity=offline?0:2;
    lamp.material.color.set(offline?0x23272a:0xffe5a5);
    warning.visible=phase>=0&&phase<5||!!e?.technician;
    beacon.material.emissiveIntensity=e?(.5+.5*Math.sin(t*9))*5:0;
    pilot.material.emissiveIntensity=e?.pumping?3:.14;
    pump.position.y=e?.pumping?.005*Math.sin(63*t):0;
    flotsam.visible=level>.045;
    if(flotsam.visible){
      let n=0;
      for(let i=0;i<44;i++){
        const z=1.2+(i*7.118)%9.5+.52*Math.cos(i+t*.38);
        const x=((i*15.731+t*.27)%47)-23.5;
        const d=level-quayGrade(x,z);
        if(d<.04)continue;
        piece.position.set(x,d+.025+.014*Math.sin(i+t*3),z);
        piece.scale.set(i%6===0?.54:.14+.065*(i%4),.025,.093);
        piece.rotation.set(.09*Math.sin(i+t),i*2+t*.18,.09*Math.cos(t+i));
        piece.updateMatrix();flotsam.setMatrixAt(n++,piece.matrix);
      }
      flotsam.count=n;flotsam.instanceMatrix.needsUpdate=true;
    }
  }
  return {draw};
}
