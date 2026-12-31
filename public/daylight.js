import {shopDisplay} from '/realism.js';
import * as T from '/three.module.js';
import {daylight} from '/foundation.mjs';

// Interpolate a ray, not its length. The island ground quad spans more
// than two kilometres, so its vertices can all be in the far fog even
// when a fragment is directly underneath the camera.
for(const chunk of ['fog_pars_vertex','fog_pars_fragment']){
  T.ShaderChunk[chunk]=T.ShaderChunk[chunk].replace('varying float vFogDepth;', 'varying vec4 mistRay;');
}
T.ShaderChunk.fog_vertex=`
#ifdef USE_FOG
  vec3 fogRay=mvPosition.xyz*mat3(viewMatrix);
  float cameraLayer=exp(-max(0.,cameraPosition.y)*.057);
  float surfaceLayer=exp(-max(0.,cameraPosition.y+fogRay.y)*.057);
  mistRay=vec4(fogRay,.50+.25*(cameraLayer+surfaceLayer));
#endif`;
T.ShaderChunk.fog_fragment=`
#ifdef USE_FOG
  #ifdef FOG_EXP2
    float opticalDepth=fogDensity*mistRay.w;
    float fogFactor=1.-exp(-opticalDepth*opticalDepth*dot(mistRay.xyz,mistRay.xyz));
  #else
    float fogFactor=smoothstep(fogNear,fogFar,length(mistRay.xyz)*mistRay.w);
  #endif
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);
#endif`;

// Matching sky radiance for glass, paint and water, including devices
// without a planar reflection target. Inputs and outputs are linear RGB.
export const skyReflection=`
uniform vec3 airTint;
uniform float lunar,skyShift;
uniform sampler2D reflectionSky;
vec3 coastalReflection(vec3 ray){
  float h=clamp(ray.y,0.,1.);
  float toward=clamp(dot(ray,sunBearing),0.,1.);
  vec2 coord=vec2(fract(atan(ray.z,ray.x)*.15915494+.533+skyShift),asin(h)*.31830989+.5);
  vec3 clouds=min(texture2D(reflectionSky,coord).rgb*.72,vec3(1.6));
  vec3 light=mix(vec3(.25,.43,.63),clouds,.68);
  light=mix(light,vec3(.16,.22,.29),cloudCover);
  light*=mix(vec3(1.),vec3(1.27,.74,.48),amber*(1.-h));
  vec3 sky=mix(vec3(.007,.015,.038),light,sunlight);
  sky=mix(sky,airTint,exp(-h*9.));
  sky+=vec3(1.,.53,.22)*amber*(.12+.58*pow(toward,12.));
  sky+=vec3(.46,.65,1.)*lunar*pow(max(0.,-dot(ray,sunBearing)),90.)*.21;
  return sky;
}`;
export const coast={
  airTint:{value:new T.Color()},lunar:{value:0},skyShift:{value:0},
  lamps:{value:Array.from({length:4},()=>new T.Vector4(0,0,0,0))},
  litFronts:{value:Array.from({length:4},()=>new T.Vector3(0,-100,0))},
  frontColors:{value:Array.from({length:4},()=>new T.Color(0))},
  carPoint:{value:new T.Vector4(0,-100,0,0)},carTint:{value:new T.Color(0)},
  reflectionSky:{value:null},
  groundSun:{value:new T.Vector3()},
  sunBearing:{value:new T.Vector3()},sunlight:{value:1},cloudCover:{value:0},amber:{value:0},
};
const bridgeLength=Math.hypot(32,52);
const marinaLamps=[18.79,34.79,50.99].map(along=>[
  -424+(-32*along-52*(-2.88))/bridgeLength,
  157+(52*along-32*(-2.88))/bridgeLength,
  4.48,
]);
const anchorPoints=[
  ...marinaLamps,
  [-99,-51,4.8],[-121,-65,4.8],[-147,-78,4.8],[-175,-95,4.8],[-201,-110,4.8],
];


export function createDaylight(scene, renderer, sun, hemi, software) {
  const daylightColor=new T.Color(0xfff0db);
  const duskColor=new T.Color(0xffb369);
  const diffuseSky=new T.Color(0xc2dcff);
  const stormSky=new T.Color(0xbdccdc);
  const pavement=new T.Color(0x887869);
  const eveningBounce=new T.Color(0xc88256);
  const moonGlow=new T.Color(0x6285b8);
  const nightFog=new T.Color(0x18263b);
  const dayFog=new T.Color(0x9ab3c5);
  const duskFog=new T.Color(0xe3a57b);
  const dawnFog=new T.Color(0xf1bfaa);
  const rainFog=new T.Color(0x667c8a);
  const sunDirection=coast.sunBearing.value;
  const illumination=new T.Vector3();
  const sx=new T.Vector3(),sy=new T.Vector3();
  const uniforms={
    lunar:coast.lunar,skyShift:coast.skyShift,horizon:{value:scene.fog.color},showerField:{value:new T.Vector4()},panorama:{value:null},hasSky:{value:0},day:{value:1},dusk:{value:0},rain:{value:0},sunDirection:{value:sunDirection},
  };
  const domeMaterial=new T.ShaderMaterial({
    uniforms, side:T.BackSide, depthWrite:false, fog:false,
    vertexShader:`
      varying vec3 direction;
      void main() {
        direction = position;
        gl_Position = (projectionMatrix * modelViewMatrix * vec4(position,1.)).xyww;
      }`,
    fragmentShader:`
      uniform sampler2D panorama;
      uniform float hasSky, day, dusk, rain,lunar,skyShift;
      uniform vec3 sunDirection,horizon;
      uniform vec4 showerField;
      varying vec3 direction;
      float random(vec2 v) { return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453); }
      void main() {
        vec3 ray=normalize(direction);
        float above=clamp(ray.y,0.,1.);
        vec2 uv=vec2(atan(ray.z,ray.x)*.15915494+.5,asin(clamp(ray.y,-1.,1.))*.31830989+.5);
        vec3 hazy=mix(vec3(.66,.72,.74),vec3(.17,.38,.64),sqrt(above));
        vec3 clouds=hasSky>.5 ? texture2D(panorama,vec2(fract(uv.x+.033+skyShift),uv.y)).rgb*.72 : hazy;
        // Preserve cloud contrast even in the bright band above the sea.
        clouds=mix(clouds,clouds*vec3(.70,.87,1.08),smoothstep(.04,.55,above)*.86);
        vec3 night=mix(vec3(.034,.059,.091),vec3(.005,.013,.037),sqrt(above));
        vec2 cells=uv*vec2(760.,460.);
        float star=step(.996,random(floor(cells)))*(1.-smoothstep(.05,.33,length(fract(cells)-.5)));
        float cloudMask=smoothstep(.22,.58,dot(clouds,vec3(.22,.65,.13)));
        night+=star*smoothstep(.04,.27,above)*.49*(1.-cloudMask)*(1.-smoothstep(-.17,-.015,sunDirection.y));
        float moonDot=clamp(-dot(ray,sunDirection),0.,1.);
        float halo=.035*pow(moonDot,22.)+.15*pow(moonDot,450.);
        float moonDisc=smoothstep(.99987,.99995,moonDot);
        night+=vec3(.56,.74,1.)*lunar*(halo+moonDisc*2.4)*(1.-.74*cloudMask);
        night+=cloudMask*vec3(.018,.023,.032)*(.4+.6*lunar);
        float disk=pow(max(0.,dot(ray,sunDirection)),540.);
        float bloom=pow(max(0.,dot(ray,sunDirection)),24.);
        float variation=smoothstep(.11,.7,clamp(dot(clouds,vec3(.25,.55,.2)),0.,1.));
        vec3 storm=mix(vec3(.31,.38,.43),vec3(.12,.17,.23),variation*.62+above*.38);
        night=mix(night,vec3(.035,.051,.078),rain*.76);
        float cover=rain;
        if(showerField.w>.5){
          vec2 p=showerField.xy+ray.xz*158./max(.29,ray.y);
          float f=cos(dot(p,vec2(.006,.0038))+showerField.z+.53*sin(p.y*.012-showerField.z));
          cover=mix(rain,smoothstep(.12,.9,f),.82);
          storm*=.58+.34*variation;
        }
        vec3 color=mix(night,mix(clouds,storm,cover),day);
        // Blue skylight at the zenith gives way to warmer, dustier air near the lagoon.
        float azimuth=dot(ray,sunDirection);
        float clarity=day*(1.-cover)*smoothstep(.06,.58,above);
        color*=mix(vec3(1.),vec3(.77,.89,1.035),clarity*(.7-.29*azimuth));
        color+=vec3(.19,.087,.031)*dusk*exp(-above*4.)*(1.-cover);
        float sunDot=clamp(dot(ray,sunDirection),0.,1.);
        // Dust and water vapour scatter low sunlight towards the viewer.
        float air=exp(-above*7.);
        float scatter=day*(1.-cover*.88)*(1.-cloudMask*.56);
        vec3 lowSun=mix(vec3(1.,.88,.69),vec3(1.,.46,.16),dusk);
        color*=mix(vec3(1.),vec3(1.22,.74,.49),dusk*air*.9);
        color+=lowSun*scatter*(.12+.62*dusk)*bloom*(.5+air);
        color=mix(color,horizon,.84*exp(-above*25.));
        float solar=smoothstep(.99988,.99997,sunDot)+.085*pow(sunDot,860.);
        color+=vec3(10.,6.5,3.8)*solar*smoothstep(-.012,.028,sunDirection.y)*(1.-cover)*(1.-.84*cloudMask);
        color+=lowSun*dusk*(.12+.25*bloom)*exp(-3.*above);
        color+=vec3(1.,.58,.23)*(disk*1.45+bloom*.21)*(1.-rain*.94)*smoothstep(-.13,.04,sunDirection.y);
        // Several layers of distant headlands and towers across the channel.
        if(ray.y<.095){
          for(int i=0;i<3;i++){
            float layer=float(i);
            float col=uv.x*(490.+layer*167.);
            float district=sin(uv.x*42.+layer*.4)*.5+.5;
            float rnd=random(vec2(floor(col),layer+5.));
            float h=.003+.008*rnd+pow(rnd,6.)*.062*district*(1.-layer*.34);
            h-=step(.77,fract(col))*.004;
            vec3 haze=mix(vec3(.008,.016,.03),vec3(.24,.31,.37)-layer*.047,day);
            haze=mix(haze,vec3(.51,.29,.21),.46*dusk);
            float lamp=step(.845,random(floor(uv*vec2(2380.,1850.))+layer));
            haze+=vec3(.42,.26,.115)*lamp*(1.-day)*step(.002,ray.y);
            color=mix(color,haze,(.41+.18*layer)*(1.-smoothstep(h-.0013,h+.0013,ray.y))*(1.-rain*.61));
          }
        }
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const dome=new T.Mesh(new T.SphereGeometry(95,48,24),domeMaterial);
  dome.frustumCulled=false;
  dome.renderOrder=1000; // Shade the sky only where opaque geometry left depth clear.
  scene.add(dome);
  scene.background=null;
  const lights=Array.from({length:software?2:4},()=>{
    const light=new T.PointLight(0xffcc8b,0,24,1.55);
    scene.add(light);
    return light;
  });
  // A soft halo around the bulb in humid air. Keep the same light budget.
  const glow=document.createElement('canvas');glow.width=glow.height=64;
  const brush=glow.getContext('2d'),radial=brush.createRadialGradient(32,32,0,32,32,32);
  for(const [r,a] of [[0,1],[.055,.85],[.18,.24],[.51,.057],[1,0]])
    radial.addColorStop(r,'rgba(255,255,255,'+a+')');
  brush.fillStyle=radial;brush.fillRect(0,0,64,64);
  const map=new T.CanvasTexture(glow);
  for(const light of lights){
    const halo=new T.Sprite(new T.SpriteMaterial({map,color:0xffd096,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
    light.add(halo);
  }
  const ranks=anchorPoints.map(([x,z,height])=>({x,z,height,range:0}));
  const lenses=new Set();
  let lightX=Infinity,lightZ=Infinity;

  const headlight=new T.SpotLight(0xffebcb,0,44,.39,.66,1.4);
  headlight.name='Player vehicle headlight';
  scene.add(headlight,headlight.target);
  const second=software?null:headlight.clone();
  if(second){second.name='Passenger side headlight';scene.add(second,second.target)}
  const beams=second?[headlight,second]:[headlight];
  const forward=new T.Vector3();
  let morningMist=0;

  return {
    addShopLights(origin){
      for(const [along,across] of [[4,3.4],[10,-16],[25,4],[25,-17]]){
        const p=broadPoint(origin,along,across,3.2);
        ranks.push({x:p.x,z:p.z,height:p.y,range:0});
      }
    },
    connectFixtures(root) {
      root?.traverse(object=>{
        if(!object.isMesh) return;
        for(const mat of Array.isArray(object.material)?object.material:[object.material]) {
          if(!mat.emissive||!/opal lamp/i.test(mat.name)) continue;
          mat.emissive.set(0xffc879);
          lenses.add(mat);
        }
      });
    },
    setPanorama(texture) {
      uniforms.panorama.value=texture;
      coast.reflectionSky.value=texture;
      uniforms.hasSky.value=1;
      if(!software) {
        scene.environment=texture;
        scene.environmentRotation.y=.12;
      }
    },
    get mist(){return morningMist},
    get headlightsOn(){return beams[0].visible},
    update(minute,player,camera,vehicle,yaw,rain=0,showers=false,car=null) {
      uniforms.showerField.value.set(player.x,player.z,minute*Math.PI/60,showers?1:0);
      const period=daylight(minute);
      const day=period.daylight;
      const night=1-day;
      coast.lunar.value=period.moon*(1-rain*.94);
      coast.skyShift.value=.038*Math.sin(minute*Math.PI/360);

      uniforms.day.value=day;
      coast.sunlight.value=day;
      coast.cloudCover.value=rain;
      const warmth=Math.max(period.warmth,day*(1-T.MathUtils.smoothstep(period.position[1],.15,.71))*.73);
      uniforms.dusk.value=coast.amber.value=warmth*(1-rain*.78);
      uniforms.rain.value=rain;
      dome.position.copy(camera.position);
      sunDirection.set(...period.position).normalize();
      illumination.copy(sunDirection);
      if(sunDirection.y<0)illumination.negate();
      illumination.y=Math.max(.135,illumination.y);
      illumination.normalize();
      sun.target.position.copy(player);
      // Snap in light space so slow camera motion doesn't make the
      // sampled edge of every palm leaf and cable crawl across the road.
      const texel=(sun.shadow.camera.right-sun.shadow.camera.left)/sun.shadow.mapSize.x;
      sx.set(illumination.z,0,-illumination.x).normalize();
      sy.crossVectors(illumination,sx).normalize();
      for(const axis of [sx,sy]){
        const offset=player.dot(axis);
        sun.target.position.addScaledVector(axis,Math.round(offset/texel)*texel-offset);
      }
      sun.position.copy(sun.target.position).addScaledVector(illumination,86);
      const amber=uniforms.dusk.value;
      const beam=period.direct*(1-rain*.91);
      // Use the same direction and direct-light visibility for low-cost
      // ground projections and the real shadow camera.
      const reach=1/Math.max(.29,sunDirection.y);
      coast.groundSun.value.set(-sunDirection.x*reach,-sunDirection.z*reach,
        renderer.shadowMap.enabled?0:beam);
      sun.color.copy(moonGlow).lerp(daylightColor,day).lerp(duskColor,amber*(1-.18*period.morning)).lerp(stormSky,rain*.58);
      sun.intensity=.22*coast.lunar.value+4.05*beam*(1-.19*amber);
      hemi.intensity=.43+.14*coast.lunar.value+day*(1.04+.47*rain)+.16*amber;
      hemi.color.copy(diffuseSky).lerp(stormSky,rain).lerp(moonGlow,.65*night).lerp(dawnFog,.22*amber);
      hemi.groundColor.copy(pavement).lerp(eveningBounce,amber*.64).lerp(moonGlow,.48*night);
      sun.shadow.radius=1.65+amber*1.25+rain*1.85;
      sun.shadow.intensity=.38*coast.lunar.value+.96*Math.sqrt(beam);
      sun.shadow.normalBias=.013+.015*(1-illumination.y);
      scene.environmentIntensity=.045+.225*day*(1-.29*rain);
      renderer.toneMappingExposure=1.06+.17*night-.035*amber;
      scene.fog.color.copy(nightFog).lerp(dayFog,day)
        .lerp(duskFog,amber*.76).lerp(dawnFog,.31*period.mist*(1-rain))
        .lerp(rainFog,rain*(.12+day*.64));
      coast.airTint.value.copy(scene.fog.color);
      morningMist=period.mist;
      if(Math.hypot(player.x-lightX,player.z-lightZ)>5) {
        lightX=player.x;lightZ=player.z;
        for(const spot of ranks) spot.range=(spot.x-lightX)**2+(spot.z-lightZ)**2;
        ranks.sort((a,b)=>a.range-b.range);
        lights.forEach((light,i)=>light.position.set(ranks[i].x,ranks[i].height-.09,ranks[i].z));
      }
      // Switch fixtures on during civil twilight, before direct light disappears.
      const lamps=Math.max(night,1-T.MathUtils.smoothstep(period.position[1],.015,.22),rain*.42);
      for(const lens of lenses) lens.emissiveIntensity=lamps*1.35;
      for(const [index,light] of lights.entries()) {
        const proximity=1-T.MathUtils.smoothstep(light.position.distanceToSquared(player),14*14,25*25);
        light.visible=lamps>.02&&proximity>0;
        light.intensity=22*lamps*proximity;
        const halo=light.children[0];
        halo.scale.setScalar(1.35+rain*1.28);
        halo.material.opacity=lamps*proximity*(.53+.32*rain);
        coast.lamps.value[index].set(light.position.x,light.position.y,light.position.z,lamps*proximity);
      }
      const tall=['range','g63','bus'].includes(car?.style);
      const pace=Math.min(1,(car?.speed??0)/30);
      const bend=(car?.steer??0)*(.19-.10*pace);
      const tilt=T.MathUtils.clamp(car?.pitch??0,-.046,.034);
      forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
      for(const [i,beamLight] of beams.entries()){
        const power=Math.max(lamps,rain*.76);
        beamLight.visible=vehicle&&power>.015&&(car||i===0);
        if(!beamLight.visible)continue;
        const side=car&&second?(i?1:-1):0;
        const height=tall?1.03:car?.style==='supra'?.64:.88;
        beamLight.position.copy(player).addScaledVector(forward,car?2.34:1.36);
        beamLight.position.x+=side*.64*Math.cos(yaw);
        beamLight.position.z-=side*.64*Math.sin(yaw);
        beamLight.position.y+=height+tilt*2;
        const reach=15+pace*9;
        beamLight.target.position.copy(beamLight.position).addScaledVector(forward,reach);
        beamLight.target.position.x+=Math.cos(yaw)*(bend+.048*side)*reach;
        beamLight.target.position.z-=Math.sin(yaw)*(bend+.048*side)*reach;
        beamLight.target.position.y+=(tilt*.68-.052)*reach;
        beamLight.distance=37+pace*17;
        beamLight.angle=.36-.08*pace;
        beamLight.intensity=(car&&second?65:108)*power*(1+.31*pace);
      }
      return day;
    },
  };
}

// Surveyed distances along the two Broad Street frontages, relative to the spawn lane.
export function broadPoint(origin,along,across,height=0){
  const c=Math.cos(origin.yaw),s=Math.sin(origin.yaw);
  return new T.Vector3(origin.x+c*across-s*along,height,origin.z-s*across-c*along);
}
export function broadShops(scene,origin){
  const district=new T.Group();
  district.name='Broad Street • shopfronts';
  scene.add(district);
  const steel=new T.MeshStandardMaterial({color:0x242d2c,roughness:.51,metalness:.55});
  const cube=new T.BoxGeometry(),face=new T.PlaneGeometry();
  const inks=[],fronts=[];
  function panel(parent,mat,x,y,z,w,h,d=0){
    const p=new T.Mesh(d?cube:face,mat);
    p.scale.set(w,h,d||1);
    p.position.set(x,y,z);parent.add(p);
    return p;
  }
  function print(w,h,draw,power=1){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d');
    g.textAlign='center';g.textBaseline='middle';
    draw(g,w,h);
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
    const mat=new T.MeshBasicMaterial({map});
    inks.push([mat,power]);return mat;
  }
  function shopfront(d,x,angle,w,name,caption,bg,ink,blade){
    const group=new T.Group();district.add(group);
    group.position.copy(broadPoint(origin,d,x));
    group.rotation.y=origin.yaw+(x>0?-1:1)*Math.PI/2+angle;
    fronts.push({center:group.localToWorld(new T.Vector3(0,3.6,1.2)),color:new T.Color(bg).lerp(new T.Color(ink),.18),d:0});
    panel(group,steel,0,1.69,.09,w,3.38,.18);
    const shop=shopDisplay(print,name,bg,ink,coast,skyReflection);
    panel(group,shop,0,1.41,.186,w-.12,2.54);
    const brand=print(1536,208,(g,W,H)=>{
      g.fillStyle=bg;g.fillRect(0,0,W,H);
      g.fillStyle=ink;
      for(let i=0;i<7;i++) for(const s of [1,-1]){
        g.save();g.translate(s===1?0:W,H/2);g.rotate(Math.PI/4);
        g.strokeStyle=ink;g.lineWidth=9;g.strokeRect(-i*32,-i*32,i*64,i*64);g.restore();
      }
      g.font='900 136px sans-serif';g.fillText(name,W*.5,85,990);
      g.font='bold 34px sans-serif';g.fillText(caption,W*.5,173,960);
    },1.65);
    panel(group,brand,0,3.16,.20,w-.1,1.02);
    const awning=print(512,64,(g,W,H)=>{
      g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=ink;
      for(let i=0;i<W;i+=32)g.fillRect(i,0,7,H);
    },.52);
    panel(group,awning,0,2.55,.62,w,1.04).rotation.x=-1.33;
    panel(group,awning,0,2.37,1.12,w,.17);
    if(!blade)return;
    const box=new T.Group();group.add(box);
    box.position.set((x>0?-1:1)*w*.35,5.86,.97);
    box.rotation.y=x>0?1.57:-1.57;
    for(const y of [-1.6,1.6])panel(box,steel,0,y,0,2.1,.08,.09);
    panel(box,steel,0,0,0,1.42,4.55,.23);
    const letters=print(384,1280,(g,W,H)=>{
      g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=ink;g.strokeStyle=ink;
      g.lineWidth=6;g.strokeRect(14,14,W-28,H-28);
      g.lineWidth=20;for(let i=1;i<=3;i++){
        g.beginPath();g.arc(W/2,204,35*i,0,Math.PI*2);g.stroke();
      }
      g.font='900 294px sans-serif';
      Array.from(blade).forEach((l,i)=>g.fillText(l,W/2,365+(i+.5)*840/blade.length,308));
      g.fillStyle='#0002';for(let y=0;y<H;y+=6)g.fillRect(0,y,W,2);
    },2.5);
    for(const side of [1,-1])panel(box,letters,0,0,side*.121,1.34,4.43).rotation.y=side===1?0:Math.PI;
  }
  shopfront(4,6.26,.031,8.7,'MARINA SOUND','R E C O R D S    /    9 6 . 3    F M','#b53118','#ffe3a5','EKO');
  shopfront(15,6.65,.031,9,'EKO OPTICAL','F R A M E S    +    L E N S E S','#102e41','#9dfae5');
  shopfront(26,7,.031,8.7,'ÒRÍKÌ','B O O K S    &    P R I N T','#225159','#fed868','INK');
  shopfront(9,-19.35,-.014,10,'LAGOS KITCHEN','S U Y A    •    J O L L O F    •    M O I N    M O I N','#4a1c20','#ffc45a','EAT');
  shopfront(24,-19.6,-.014,10,'AGBO STUDIO','P O R T R A I T S    +    F I L M','#0b3140','#ffd68b');
  shopfront(72,-12.82,.066,11,'ÀDÙKÉ','B A L O G U N    /    T E X T I L E S','#065443','#ffdf74','ADU');
  shopfront(65,7.88,.071,5,'YEMI','B A R B E R','#612923','#ffd1af');
  return player=>{
    for(const [mat,power] of inks)mat.color.setScalar(power*(1.24-.61*coast.sunlight.value));
    for(const front of fronts)front.d=front.center.distanceToSquared(player);
    fronts.sort((a,b)=>a.d-b.d);
    for(let i=0;i<4;i++){
      coast.litFronts.value[i].copy(fronts[i].center);
      coast.frontColors.value[i].copy(fronts[i].color).multiplyScalar(1-T.MathUtils.smoothstep(fronts[i].d,225,1024));
    }
  };
}

// Small independent forecourt in the open lot between two street palms.
// Batch only fixed boxes after their outlines have been registered.
// Signs, hoses, mechanics and lights retain their own materials and transforms.
function instanceBoxes(group,geometry){
  const bins=new Map();
  for(const mesh of group.children){
    if(mesh.geometry!==geometry)continue;
    if(!bins.has(mesh.material))bins.set(mesh.material,[]);
    bins.get(mesh.material).push(mesh);
  }
  for(const [mat,parts] of bins){
    if(parts.length<2)continue;
    const batch=new T.InstancedMesh(geometry,mat,parts.length);
    parts.forEach((part,i)=>{part.updateMatrix();batch.setMatrixAt(i,part.matrix);});
    batch.castShadow=batch.receiveShadow=true;
    group.remove(...parts);group.add(batch);
  }
}
export function fillingStation(scene,spawn,register){
  const origin=broadPoint(spawn,12.4,-13.25);
  const group=new T.Group();group.name='Lagoon Energy • Broad Street';
  group.position.copy(origin);group.rotation.y=spawn.yaw;scene.add(group);
  const solid=color=>new T.MeshStandardMaterial({color,roughness:.53,metalness:.32});
  const red=solid(0xb02114),sand=solid(0xe5e1c7),dark=solid(0x202522);
  const glow=new T.MeshBasicMaterial({color:new T.Color(2.7,2.15,1.28)});
  const geometry=new T.BoxGeometry();
  function box(x,y,z,w,h,d,mat){
    const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);
    o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;group.add(o);return o;
  }
  const label=document.createElement('canvas');label.width=1024;label.height=96;
  const paint=label.getContext('2d');
  paint.fillStyle='#b32516';paint.fillRect(0,0,1024,96);
  paint.fillStyle='#fff0c6';paint.font='italic 900 65px sans-serif';paint.textAlign='center';
  paint.fillText('LAGOON   /   ENERGY',512,72);
  const texture=new T.CanvasTexture(label);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
  const sign=new T.MeshBasicMaterial({map:texture,color:new T.Color(1.9,1.8,1.6)});
  box(0,4.38,0,8,.51,8.2,red);
  box(0,4.09,0,7.88,.12,8.08,sand);
  box(0,4.21,0,8.03,.046,8.23,glow);
  box(0,4.44,4.12,6,.53,.04,sign);
  box(4.02,4.44,0,6,.53,.04,sign).rotation.y=Math.PI/2;
  box(0,.11,0,1.04,.19,5.25,sand);
  box(0,2,0,.45,4,.67,red);
  const outline=[[-.53,-2.63],[.53,-2.63],[.53,2.63],[-.53,2.63]].map(([x,z])=>{
    const p=group.localToWorld(new T.Vector3(x,0,z));return [p.x,p.z];
  });
  register(outline);
  for(const k of [-1,1]){
    box(2.35*k,4.01,0,.13,.036,5.7,glow);
    box(3.94*k,.053,0,.09,.008,7.3,sand);
    const z=1.48*k;
    box(0,.68,z,.68,1,1.13,red);
    box(0,1.47,z,.72,.74,1.15,sand);
    box(0,1.885,z,.79,.12,1.23,red);
    for(const side of [-1,1]){
      box(.37*side,1.52,z,.034,.44,.87,dark);
      box(.398*side,1.57,z,.026,.13,.55,glow);
    }
    const p=new T.CatmullRomCurve3([new T.Vector3(.19,1.82,z+.57*k),new T.Vector3(.37,.54,z+.73*k),
      new T.Vector3(.63,.51,z+.46*k),new T.Vector3(.46,1.27,z+.39*k)]);
    group.add(new T.Mesh(new T.TubeGeometry(p,21,.028,6,false),dark));
  }
  instanceBoxes(group,geometry);
  return origin;
}

// Open at both ends so long vehicles can leave without reversing into the pumps.
export function motorWorks(scene,spawn,register,mechanic){
  const origin=broadPoint(spawn,27,-12.25);
  const group=new T.Group();group.name='Eko Motor Works';group.position.copy(origin);
  group.rotation.y=spawn.yaw;scene.add(group);
  const geometry=new T.BoxGeometry(),materials=new Map();
  const steel=0x203035,gold=0xe79322,teal=0x075751,light=0xf6ebcd;
  function box(x,y,z,w,h,d,color){
    if(!materials.has(color))materials.set(color,color===light?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,metalness:.31,roughness:.52}));
    const m=new T.Mesh(geometry,materials.get(color));m.scale.set(w,h,d);m.position.set(x,y,z);
    m.castShadow=m.receiveShadow=true;group.add(m);return m;
  }
  const c=document.createElement('canvas');c.width=1024;c.height=128;
  const ctx=c.getContext('2d');ctx.fillStyle='#054943';ctx.fillRect(0,0,1024,128);
  ctx.fillStyle='#ffbc44';ctx.fillRect(0,115,1024,13);ctx.fillStyle='#fff4d9';
  ctx.font='italic 900 80px sans-serif';ctx.textAlign='center';ctx.fillText('EKO MOTOR WORKS',512,87);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const fascia=new T.MeshBasicMaterial({map:tex});
  box(0,4.06,0,7.8,.22,9.6,steel);
  box(0,.031,0,7.45,.055,9.3,0x565955);
  for(const s of [-1,1]){
    const face=box(0,3.89,4.79*s,7.78,.95,.08,teal);face.material=fascia;
    if(s<0)face.rotation.y=Math.PI;
    box(s*3.83,3.89,0,.12,.95,9.6,teal);
    box(s*3.89,3.48,0,.06,.1,9.6,gold);
    box(s*1.65,3.91,0,.17,.08,8.7,light);
    box(s*3.52,1.59,0,.14,3.18,8.8,steel);
    box(s*2.12,.065,0,.095,.012,9.1,gold);
    for(let j=-4;j<=4;j++){
      box(s*3.4,1.68,j,.15,3.36,.13,teal);
      box(s*1.74,.066,j,.26,.014,.42,light).rotation.y=-s*.62;
    }
    const outline=[[2.48,-4.42],[3.65,-4.42],[3.65,4.42],[2.48,4.42]].map(([x,z])=>{
      const p=group.localToWorld(new T.Vector3(s*x,0,z));return [p.x,p.z];
    });
    register(s<0?outline.reverse():outline);
    for(const z of [-3.85,3.85,0]){
      box(s*2.89,1.76,z,.5,3.52,.48,gold);
      for(let i=0;i<4;i++)box(s*2.89,.25+i*.33,z,.52,.15,.5,steel);
    }
    box(s*2.97,.63,-2,.9,1.19,2.63,0xa62f21);
    for(let i=0;i<5;i++)box(s*2.5,.26+i*.208,-2,.055,.047,2.15,0xd0cbc3);
    for(let i=0;i<4;i++)box(s*2.9,1.43,-2.84+i*.35,.22,.42,.26,i%2?gold:teal);
  }
  instanceBoxes(group,geometry);
  mechanic.position.set(2.88,.06,1.86);mechanic.rotation.y=1.57;group.add(mechanic);
  const lamp=new T.PointLight(0xffedca,36,8);lamp.position.set(0,3.42,0);group.add(lamp);
  return {origin,update(p,time,dt){
    const d=p.distanceToSquared(origin);group.visible=d<215*215;lamp.visible=d<225;
    if(d<900)mechanic.userData.animate?.(time,0,dt);
  }};
}
