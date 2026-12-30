import {centerX,shoreZ} from './quay.mjs';
import {wind as breeze} from './breeze.mjs';
import {mirror,waterClock} from '/water.js';
import {coast} from '/daylight.js';
import * as T from '/three.module.js';

function rainField(software,office) {
  const count=software?480:1150;
  const seed=new Float32Array(count*6);
  const tip=new Float32Array(count*2);
  for(let i=0;i<count;i++) {
    for(let k=0;k<3;k++) {
      const v=Math.random();
      seed[i*6+k]=seed[i*6+k+3]=v;
    }
    tip[i*2+1]=1;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(seed,3));
  geometry.setAttribute('endOfDrop',new T.BufferAttribute(tip,1));
  const forward=office?new T.Vector2(...office.direction).normalize():new T.Vector2(1,0);
  const uniforms={
    canopies:{value:Array.from({length:6},()=>new T.Vector4())},
    coastalWind:breeze.flow,rainTime:{value:0},strength:{value:0},anchor:{value:new T.Vector3()},
    weatherOffice:{value:new T.Vector4(...(office?.origin??[0,0]),forward.x,forward.y)},
    weatherRoof:{value:new T.Vector4(...(office?.room??[0,0,0,0]))},hasOffice:{value:office?1:0},
    weatherSpan:{value:software?22:26},
  };
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      uniform vec4 canopies[6];
      uniform vec2 coastalWind;
      uniform float rainTime, strength, weatherSpan;
      uniform vec3 anchor;
      uniform vec4 weatherOffice, weatherRoof;
      uniform float hasOffice;
      attribute float endOfDrop;
      varying float visibly;
      void main(){
        vec2 wind=coastalWind;
        vec3 p=anchor;
        float fall = fract(position.y + rainTime*(.57+position.x*.32));
        p.y += 11.0-fall*15.0;
        p.xz+=mod(position.xz*weatherSpan+fall*wind-anchor.xz+weatherSpan*.5,weatherSpan)-weatherSpan*.5;
        for(int i=0;i<6;i++){
          vec4 c=canopies[i];
          vec2 dist=p.xz-c.xz;
          if(p.y<c.y&&dot(dist,dist)<c.w)p.y-=30.;
        }
        vec4 view = viewMatrix*vec4(p,1.);
        float fade = smoothstep(.45,2.2,length(view.xyz))*(1.-smoothstep(9.,24.,length(view.xyz)));
        vec2 delta=p.xz-weatherOffice.xy;
        vec2 local=vec2(dot(delta,weatherOffice.zw),dot(delta,vec2(-weatherOffice.w,weatherOffice.z)));
        bool belowRoof=hasOffice>.5 && p.y<3.16 && local.x>weatherRoof.x-.35 &&
          local.x<weatherRoof.y+.35 && local.y>weatherRoof.z-.30 && local.y<weatherRoof.w+.30;
        bool atShelter=abs(p.x-(${centerX-6.85}))<3.98&&abs(p.z-(${shoreZ+17.2}))<1.65&&p.y<3.3;
        visibly=belowRoof||atShelter?0.:fade*strength*(.42+position.z*.56);
        p+=vec3(-wind.x/15.,1.,-wind.y/15.)*(.17+position.x*.25)*endOfDrop;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying float visibly;
      void main(){
        gl_FragColor=vec4(.74,.82,.90,visibly*.51);
      }`,
  });
  const lines=new T.LineSegments(geometry,material);
  lines.frustumCulled=false;
  lines.renderOrder=15;
  lines.visible=false;
  return lines;
}

function tireSpray(software) {
  const count=software?100:240;
  const state=Array.from({length:count},()=>({age:1,life:1,x:0,y:0,z:0,dx:0,dy:0,dz:0}));
  const geometry=new T.BufferGeometry();
  const positions=new Float32Array(count*3),opacity=new Float32Array(count);
  geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  const size=new Float32Array(count);
  geometry.setAttribute('mistSize',new T.BufferAttribute(size,1).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('opacity',new T.BufferAttribute(opacity,1).setUsage(T.DynamicDrawUsage));
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{pixelRatio:{value:1}},
    vertexShader:`
      uniform float pixelRatio;
      attribute float mistSize,opacity;
      varying float alpha,mist;
      void main(){
        alpha=opacity;mist=step(65.,mistSize);
        vec4 view=viewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*view;
        gl_PointSize=clamp(mistSize/max(2.5,-view.z),1.,56.)*pixelRatio;
      }`,
    fragmentShader:`
      varying float alpha,mist;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(.74,.81,.84,alpha*mix(1.-smoothstep(.15,1.,r),exp(-4.8*r*r),mist));
      }`,
  });
  const mesh=new T.Points(geometry,material);
  mesh.frustumCulled=false;
  mesh.name='Tyre spray';
  mesh.renderOrder=16;
  mesh.visible=false;
  let cursor=0,emissions=0;

  function update(dt,car,yaw,speed,wetness,pixelRatio,drive) {
    const intensity=car?Math.min(1,Math.max(0,(speed-2.4)/13))*wetness:0;
    const slip=Math.min(1,Math.abs(drive?.slip??0)/6);
    emissions+=intensity*((software?170:360)+57*slip)*dt;
    const countToEmit=Math.floor(emissions);
    emissions-=countToEmit;
    const c=Math.cos(yaw),s=Math.sin(yaw);
    for(let i=0;i<countToEmit;i++) {
      const wheel=drive?.axles?.[cursor%4];
      const sign=Math.sign(drive?.speed||1);
      const edge=(wheel?.x??(cursor%2?.81:-.81))+(Math.random()-.5)*.13;
      const drop=state[cursor++%count];
      const rear=(wheel?.z??1.45)+sign*(.18+Math.random()*.21);
      drop.x=car.x+s*rear+c*edge;
      drop.y=car.y+.10+Math.random()*.054;
      drop.z=car.z+c*rear-s*edge;
      const trail=sign*(1.1+speed*.091+Math.random()*1.9);
      const outward=Math.sign(edge)*(.46+Math.random()*(.85+slip))+(drive?.slip??0)*.27;
      drop.dx=s*trail+c*outward;
      drop.dz=c*trail-s*outward;
      drop.dy=.65+Math.random()*(.6+intensity*1.68);
      drop.life=drop.dy/4.905;
      drop.mist=cursor%3===0;
      drop.age=-dt*Math.random();
      drop.power=intensity;
      drop.size=drop.mist?100+Math.random()*62:14+Math.random()*18;
    }
    let visible=false;
    for(let i=0;i<count;i++) {
      const drop=state[i];
      drop.age+=dt;
      if(drop.age>=drop.life) {
        opacity[i]=0;
        continue;
      }
      visible=true;
      positions[i*3]=drop.x+drop.dx*drop.age;
      positions[i*3+1]=drop.y+Math.max(.02,drop.dy*drop.age-4.905*drop.age**2);
      positions[i*3+2]=drop.z+drop.dz*drop.age;
      const age=drop.age/drop.life;
      size[i]=drop.size*(drop.mist?1+age*1.65:1);
      opacity[i]=(drop.mist?.06+.125*drop.power:.36+.37*drop.power)*(1-age);
    }
    mesh.visible=visible;
    if(visible) {
      material.uniforms.pixelRatio.value=pixelRatio;
      geometry.attributes.position.needsUpdate=true;
      geometry.attributes.opacity.needsUpdate=true;
      geometry.attributes.mistSize.needsUpdate=true;
    }
  }
  return {mesh,update};
}

export function createWeatherEffects(scene,{software,office}) {
  const drops=rainField(software,office);
  const spray=tireSpray(software);
  scene.add(drops,spray.mesh);
  const materials=new Map();
  const wet={value:0};
  const light={value:1},rain={value:0};
  let overcastGain, roadGain;
  return {
    addSurfaces(root) {
      root?.traverse(object=>{
        if(!object.isMesh) return;
        for(const material of Array.isArray(object.material)?object.material:[object.material]) {
          if(materials.has(material)||!/asphalt|weathered cement|exposed aggregate concrete|pavement/i.test(material.name)) continue;
          materials.set(material,material.roughness);
          const compile=material.onBeforeCompile.bind(material);
          const cacheKey=material.customProgramCacheKey();
          material.onBeforeCompile=(shader,renderer)=>{
            compile(shader,renderer);
            Object.assign(shader.uniforms,mirror,{roadAir:coast.airTint,roadSun:coast.sunBearing,roadWarm:coast.amber,roadMoon:coast.lunar,roadTime:waterClock,carPoint:coast.carPoint,carTint:coast.carTint});
            shader.uniforms.wetWeather=wet;
            shader.uniforms.puddleRain=rain;
            shader.uniforms.streetBulbs=coast.lamps;
            shader.uniforms.wetDaylight=light;
            shader.vertexShader='varying vec3 wetWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',`
              #include <project_vertex>
              wetWorld=(modelMatrix*vec4(transformed,1.0)).xyz;
            `);
            shader.fragmentShader=`
              varying vec3 wetWorld;
              uniform vec4 streetBulbs[4];
              uniform float puddleRain,wetWeather,wetDaylight,roadTime,hasMirror;
              uniform sampler2D lagoonReflection;
              uniform mat4 mirrorMatrix;
              uniform vec4 carPoint;
              uniform vec3 carTint,roadSun,roadAir;
              uniform float roadWarm,roadMoon;
              float wetHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
              float wetNoise(vec2 p){
                vec2 i=floor(p),f=fract(p);
                f=f*f*(3.-2.*f);
                return mix(mix(wetHash(i),wetHash(i+vec2(1.,0.)),f.x),
                  mix(wetHash(i+vec2(0.,1.)),wetHash(i+vec2(1.,1.)),f.x),f.y);
              }
            `+shader.fragmentShader.replace('#include <color_fragment>',`
              #include <color_fragment>
              float puddle=0.;
              if(wetWeather>.002) {
                float low=wetNoise(wetWorld.xz*.64)*.68+wetNoise(wetWorld.xz*2.1)*.26+wetNoise(wetWorld.xz*12.)*.06;
                float level=.85-.37*wetWeather;
                puddle=smoothstep(level,level+.09,low);
                diffuseColor.rgb*=1.-wetWeather*(.24+.16*puddle);
              }
            `).replace('#include <opaque_fragment>',`
              if(wetWeather>.002) {
                vec3 eye=normalize(cameraPosition-wetWorld);
                float ring=0.;
                if(puddleRain>.02&&puddle>.01&&distance(cameraPosition,wetWorld)<17.){
                  vec2 cell=wetWorld.xz*3.7;
                  float seed=wetHash(floor(cell));
                  float cycle=roadTime*1.65+seed*7.;
                  float age=fract(cycle);
                  vec2 delta=fract(cell)-.5+.29*vec2(sin(floor(cycle)+seed*57.),cos(seed*30.));
                  float radius=length(delta);
                  float wave=radius-age*.35;
                  ring=(1.-smoothstep(.0,.059,abs(wave)))*(1.-age)*puddleRain*puddle;
                  ring*=1.-smoothstep(.20,.35,radius);
                }
                float grazing=pow(1.-abs(normalize(cameraPosition-wetWorld).y),3.);
                vec3 wetRay=reflect(-eye,vec3(0.,1.,0.));
                float alignment=dot(wetRay,roadSun);
                vec3 skyVeil=mix(vec3(.013,.025,.057),vec3(.21,.34,.46),wetDaylight);
                skyVeil=mix(skyVeil,roadAir,.22+.68*grazing);
                skyVeil+=vec3(.74,.34,.12)*roadWarm*pow(max(0.,alignment),9.);
                skyVeil+=vec3(.38,.52,.86)*roadMoon*pow(max(0.,-alignment),78.);
                float film=wetWeather*(.065+.28*puddle)*(.12+.88*grazing);
                if(hasMirror>.5 && abs(wetWorld.y-.025)<.26){
                  vec4 clip=mirrorMatrix*vec4(wetWorld.x,.025,wetWorld.z,1.);
                  vec2 uv=clip.xy/clip.w*.5+.5;
                  float strength=wetNoise(wetWorld.xz*1.65);
                  vec2 ripples=vec2(wetNoise(wetWorld.xz*9.5),wetNoise(wetWorld.zx*18.6))-.5;
                  float grain=wetHash(floor(wetWorld.xz*97.))-.5;
                  float swell=sin(roadTime*3.+wetWorld.x*7.)*.12;
                  float blur=mix(.022,.004,puddle);
                  uv+=vec2(.002,.009)*ring+blur*(ripples+vec2(grain*.28,swell+grain*.83+strength-.5));
                  vec2 inset=min(uv,1.-uv);
                  float edge=step(.01,clip.w)*smoothstep(.0,.04,min(inset.x,inset.y));
                  vec3 bounce=texture2D(lagoonReflection,uv).rgb*.5;
                  bounce+=(texture2D(lagoonReflection,uv+vec2(0.,blur*.65)).rgb+
                    texture2D(lagoonReflection,uv-vec2(0.,blur*.65)).rgb)*.25;
                  skyVeil=mix(skyVeil,bounce,edge);
                  film=wetWeather*(.16+.42*puddle+.09*strength)*(.36+.64*sqrt(grazing));
                }
                outgoingLight=mix(outgoingLight,skyVeil,film)+vec3(.085,.105,.13)*ring*(.24+.76*wetDaylight);
                if(wetWorld.y<1.&&(wetDaylight<.99||puddleRain>.01)){
                  float broken=.54+.46*wetHash(floor(wetWorld.xz*vec2(17.,56.)));
                  for(int i=0;i<4;i++){
                    vec4 bulb=streetBulbs[i];
                    vec3 ray=bulb.xyz-wetWorld;
                    float align=max(0.,dot(reflect(-eye,vec3(0.,1.,0.)),normalize(ray)));
                    float streak=pow(align,48.+puddle*120.)/(1.+.018*dot(ray,ray));
                    outgoingLight+=vec3(1.,.55,.21)*streak*bulb.w*wetWeather*(.28+puddle)*broken;
                  }
                }
              }
              vec2 gap=wetWorld.xz-carPoint.xz;
              vec2 local=vec2(gap.x*cos(carPoint.w)-gap.y*sin(carPoint.w),gap.x*sin(carPoint.w)+gap.y*cos(carPoint.w));
              float envelope=length(max(vec2(0.),abs(local)-vec2(.82,1.87)));
              float mask=exp(-envelope*2.85)*max(0.,1.-abs(wetWorld.y-carPoint.y));
              outgoingLight=outgoingLight*(1.-mask*.47)+carTint*mask*(.012+.055*wetWeather);
              vec2 rear=vec2(abs(local.x)-.68,local.y-2.28);
              outgoingLight+=vec3(1.,.016,.006)*wetWeather*.55*exp(-dot(rear,rear*vec2(14.,2.3)))*max(0.,1.-abs(wetWorld.y-carPoint.y));
              #include <opaque_fragment>
            `);
          };
          material.customProgramCacheKey=()=>cacheKey+':rain-film';
          material.needsUpdate=true;
        }
      });
    },
    startAudio(context,output=context.destination) {
      if(overcastGain) return;
      const noise=context.createBuffer(1,context.sampleRate*3,context.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
      const source=context.createBufferSource();
      source.buffer=noise;
      source.loop=true;
      function filter(type,frequency) {
        const tone=context.createBiquadFilter(), gain=context.createGain();
        tone.type=type;
        tone.frequency.value=frequency;
        tone.Q.value=.58;
        gain.gain.value=0;
        source.connect(tone).connect(gain).connect(output);
        return gain;
      }
      overcastGain=filter('lowpass',1280);
      roadGain=filter('bandpass',870);
      source.start();
    },
    update(dt,time,weather,camera,player,yaw,car,speed,indoors,daylight,pixelRatio,audio,active,crowd=[],drive=null) {
      wet.value=weather.wetness;
      rain.value=weather.rain;
      const covers=drops.material.uniforms.canopies.value;
      let count=0;
      if(weather.rain>.01)for(const p of crowd){
        const at=p.avatar.position;
        if(p.avatar.userData.daily?.kind!=='umbrella'||at.distanceToSquared(player)>225)continue;
        covers[count++].set(at.x,at.y+2.06*p.avatar.scale.y,at.z,.34*p.mind.open**2);
        if(count===covers.length)break;
      }
      while(count<covers.length)covers[count++].w=0;
      light.value=daylight;
      for(const [material,original] of materials) {
        if(original!=null) material.roughness=T.MathUtils.lerp(original,.32,wet.value);
      }
      drops.visible=weather.rain>.012;
      drops.material.uniforms.rainTime.value=time;
      drops.material.uniforms.strength.value=weather.rain*(.67+.33*daylight);
      const anchor=drops.material.uniforms.anchor.value;
      // Pin the emitter to the ground grid instead of sticking droplets to the camera.
      anchor.set(camera.position.x,Math.round(player.y/5)*5,camera.position.z);
      spray.update(dt,car?player:null,yaw,speed,weather.wetness,pixelRatio,drive);
      if(overcastGain&&audio&&active) {
        const volume=weather.rain*(indoors?.031:car?.067:.112);
        overcastGain.gain.setTargetAtTime(volume,audio.currentTime,.09);
        roadGain.gain.setTargetAtTime(car?weather.wetness*Math.min(speed/16,1)*.115:0,audio.currentTime,.10);
      }
    },
  };
}
