import * as T from '/three.module.js';

// Sample the depth buffer in metres so the face stays sharp as the lens moves.
export function createPortraitLens(renderer,camera,scene) {
  const key=new T.PointLight(0xffedd6,0,4,1.6);
  scene.add(key);
  const target=new T.WebGLRenderTarget(1,1,{
    depthTexture:new T.DepthTexture(1,1),
    type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
  });
  const size=new T.Vector2();
  const post=new T.Scene();
  const ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const material=new T.ShaderMaterial({
    depthTest:false,depthWrite:false,
    uniforms:{
      picture:{value:target.texture},depth:{value:target.depthTexture},size:{value:size},
      nearPlane:{value:camera.near},farPlane:{value:camera.far},focus:{value:1},
    },
    vertexShader:`
      varying vec2 screen;
      void main(){ screen=uv; gl_Position=vec4(position.xy,0.,1.); }
    `,
    fragmentShader:`
      varying vec2 screen;
      uniform sampler2D picture,depth;
      uniform vec2 size;
      uniform float nearPlane,farPlane,focus;
      float distanceAt(vec2 uv){
        float z=texture2D(depth,uv).r;
        return nearPlane*farPlane/(farPlane-z*(farPlane-nearPlane));
      }
      void main(){
        float d=distanceAt(screen);
        vec3 color=texture2D(picture,screen).rgb;
        float blur=smoothstep(.20,2.6,d-focus);
        if(blur>.01){
          vec2 extent=(size.y*.014*blur)/size;
          vec2 dir=vec2(1.,0.);
          float count=1.;
          for(int i=1;i<=32;i++){
            dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
            vec2 pos=screen+dir*sqrt(float(i)/32.)*extent;
            float weight=smoothstep(.10,.52,distanceAt(pos)-focus);
            color+=texture2D(picture,pos).rgb*weight;
            count+=weight;
          }
          color/=count;
        }
        vec2 delta=screen-.5;
        color*=1.-.65*dot(delta,delta);
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  post.add(new T.Mesh(new T.PlaneGeometry(2,2),material));
  function render(portrait,aim) {
    key.intensity=portrait?2.45:0;
    if(!portrait) {
      render.release();
      renderer.render(scene,camera);
      return;
    }
    key.position.set(-.59,.48,.14).applyQuaternion(camera.quaternion).add(camera.position);
    renderer.getDrawingBufferSize(size);
    target.setSize(size.x,size.y);
    material.uniforms.focus.value=camera.position.distanceTo(aim);
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
    renderer.setRenderTarget(null);
    renderer.render(post,ortho);
    key.intensity=0;
  }
  // Resizing drops both GPU attachments and preserves the texture handles.
  render.release=()=>{if(target.width>1)target.setSize(1,1)};
  return render;
}

// Reproject linear HDR history into the current view. Clip it to a small
// neighbourhood to reject moving traffic, then reconstruct at display size.
export function streetLens(renderer,camera,scene){
  const hdr=renderer.extensions.has('EXT_color_buffer_float');
  const format=hdr?T.HalfFloatType:T.UnsignedByteType;
  const picture=new T.WebGLRenderTarget(1,1,{type:format,depthTexture:new T.DepthTexture(1,1)});
  // Two single pixels keep the exposure estimate entirely on the GPU.
  const meter=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{type:format,depthBuffer:false}));
  const history=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{type:format,depthBuffer:false}));
  const screen=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const quad=new T.Mesh(new T.PlaneGeometry(2,2));
  screen.add(quad);
  const last=new T.Matrix4(),current=new T.Matrix4(),inverse=new T.Matrix4(),sun=new T.Vector3();
  const px=new T.Vector2(),size=new T.Vector2();
  const uniforms={
    exposureMap:{value:null},lensData:{value:new T.Vector4()},
    src:{value:null},prev:{value:null},depth:{value:picture.depthTexture},
    px:{value:px},inverseClip:{value:inverse},previousClip:{value:last},
    cameraOrigin:{value:camera.position},currentClip:{value:current},rainFilm:{value:0},
    vehicle:{value:new T.Vector4()},priorVehicle:{value:new T.Vector4()},
    planes:{value:new T.Vector2(camera.near,camera.far)},trust:{value:0},sun:{value:sun},
  };
  const pass=body=>new T.ShaderMaterial({
    depthWrite:false,depthTest:false,uniforms,
    vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 uv0;
      uniform sampler2D src,depth,prev,exposureMap;
      uniform vec4 lensData;
      uniform vec2 px,planes;
      uniform mat4 inverseClip,previousClip,currentClip;
      uniform vec4 vehicle,priorVehicle;
      uniform float rainFilm;
      uniform vec3 cameraOrigin;
      uniform float trust;
      uniform vec3 sun;
      float meters(float z){return planes.x*planes.y/(planes.y-z*(planes.y-planes.x));}
      vec3 sampleAt(vec2 offset){return texture2D(src,uv0+offset*px).rgb;}
    `+body
  });
  const adapt=pass(`
    void main(){
      // Centre-weighted logarithmic luminance ignores small bright signs.
      float sum=0.,weight=0.;
      for(int i=0;i<5;i++)for(int j=0;j<5;j++){
        vec2 d=(vec2(float(i),float(j))-2.)*vec2(.176,.135);
        vec3 light=texture2D(src,vec2(.5,.52)+d).rgb;
        float lum=clamp(dot(light,vec3(.2126,.7152,.0722)),.018,1.6);
        float k=1./(1.+12.*dot(d,d));
        sum+=log2(lum)*k;weight+=k;
      }
      float target=clamp((log2(.22)-sum/weight)*.22,-.32,.48);
      float last=texture2D(exposureMap,vec2(.5)).r-.5;
      float amount=1.-exp(-lensData.w*(target>last?1.25:4.2));
      float stops=lensData.w<0.?0.:mix(last,target,amount);
      gl_FragColor=vec4(.5+stops,0.,0.,1.);
    }
  `);
  const resolve=pass(`
    // Rotating a vehicle through a bend changes its history independently
    // of the camera. Reproject the rigid cabin before testing disocclusions.
    mat2 yawBasis(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
    vec3 surface(vec2 uv,float z){
      vec4 p=inverseClip*vec4(uv*2.-1.,z*2.-1.,1.);
      return p.xyz/max(p.w,.00001);
    }
    // Short reflection rays resolve small details near tyres and kerbs.
    // A miss leaves the wider planar reflection in the incoming colour.
    vec3 wetDetail(vec3 p,vec3 base,vec3 n){
      if(rainFilm<.08||abs(p.y-.045)>.085||abs(n.y)<.94)return base;
      vec3 ray=reflect(normalize(p-cameraOrigin),vec3(0.,1.,0.));
      if(ray.y<.035)return base;
      vec4 clip=currentClip*vec4(p,1.),slope=currentClip*vec4(ray,0.);
      for(int k=1;k<=13;k++){
        float t=float(k)*(.077+.044*float(k));
        vec4 q=clip+slope*t;
        vec2 uv=q.xy/q.w*.5+.5;
        vec2 margin=min(uv,1.-uv);
        if(min(margin.x,margin.y)<.012) break;
        float gap=q.w-meters(texture2D(depth,uv).r);
        if(gap>=0.){
          float hit=1.-smoothstep(.05,.24+t*.09,gap);
          hit*=smoothstep(.012,.12,min(margin.x,margin.y))*(1.-smoothstep(3.,8.,t));
          vec3 detail=min(vec3(3.),texture2D(src,uv).rgb);
          return mix(base,detail,hit*rainFilm*.19);
        }
      }
      return base;
    }
    void main(){
      float z=texture2D(depth,uv0).r;
      float dist=meters(z);
      vec3 color=sampleAt(vec2(0.)),lo=color,hi=color;
      vec3 world=surface(uv0,z);
      vec3 n=normalize(cross(dFdx(world),dFdy(world)));
      if(dot(n,cameraOrigin-world)<0.)n=-n;
      float shade=0.;
      vec3 bounce=vec3(0.);
      vec2 dir=vec2(.82,.572);
      for(int i=0;i<8;i++){
        dir=mat2(.7071,.7071,-.7071,.7071)*dir;
        vec3 s=sampleAt(dir*1.24);
        lo=min(lo,s);hi=max(hi,s);
        float radius=clamp(118./max(1.,dist),2.,24.)*(i%2==0?.43:1.);
        vec2 uv=uv0+dir*px*radius;
        float z2=texture2D(depth,uv).r;
        float delta=dist-meters(z2);
        if(dist<30.&&abs(delta)<1.5){
          vec3 incoming=surface(uv,z2)-world;
          float d2=dot(incoming,incoming);
          float weight=max(dot(n,incoming)-.018,0.)/(.10+d2);
          bounce+=min(texture2D(src,uv).rgb,vec3(1.6))*weight;
        }
        shade+=smoothstep(.025,.32,delta)*(1.-smoothstep(.36,1.4,delta));
      }
      color*=1.-min(.31,shade*.058);
      color+=min(color+.045,vec3(.6))*bounce*.062;
      if(dist<37.)color=wetDetail(world,color,n);
      vec3 prior=world;
      vec3 body=world-vehicle.xyz;
      body.xz=yawBasis(-vehicle.w)*body.xz;
      if(abs(body.x)<1.10&&abs(body.z)<2.45&&body.y>.09&&body.y<1.68&&priorVehicle.y>-50.){
        prior=priorVehicle.xyz+vec3(body.x,body.y,body.z);
        prior.xz=priorVehicle.xz+yawBasis(priorVehicle.w)*body.xz;
      }
      vec4 old=previousClip*vec4(prior,1.);
      vec3 projected=old.xyz/max(.0001,old.w)*.5+.5;
      vec4 past=texture2D(prev,projected.xy);
      float oldDistance=meters(projected.z);
      float stable=1.-smoothstep(.013,.047,abs(oldDistance-past.a*planes.y)/max(1.,oldDistance));
      if(old.w<0.||any(lessThan(projected.xy,vec2(0.)))||any(greaterThan(projected.xy,vec2(1.))))stable=0.;
      float motion=length(projected.xy-uv0);
      vec3 mixed=mix(color,clamp(past.rgb,lo*.81,hi*1.045+.003),trust*stable*exp(-motion*16.));
      // Integrate a short shutter along the reprojected path. Reject taps
      // beyond depth edges so the skyline cannot bleed across a face.
      vec2 trail=(projected.xy-uv0)/px*lensData.x;
      float span=length(trail);
      if(old.w<=0.||span<.78||dist<1.25)trail=vec2(0.);
      else trail*=min(1.,8./span);
      float coc=abs(1./dist-1./lensData.y);
      float radius=lensData.z*clamp((coc-.058)*13.,0.,5.5);
      if(radius>.35||length(trail)>.5){
        vec3 total=mixed;
        float weights=1.;
        vec2 disk=vec2(.87,.36);
        for(int i=0;i<6;i++){
          disk=mat2(-.73737,.67549,-.67549,-.73737)*disk;
          float t=(float(i)-2.5)/5.;
          vec2 p=uv0+px*(trail*t+radius*disk);
          float other=meters(texture2D(depth,p).r);
          float edge=1.-smoothstep(.04,.16,abs(other-dist)/max(1.,dist));
          total+=texture2D(src,p).rgb*edge;
          weights+=edge;
        }
        mixed=mix(mixed,total/weights,.86);
      }
      gl_FragColor=vec4(mixed,dist/planes.y);
    }
  `);
  const finish=pass(`
    vec3 bright(vec3 v){return v*smoothstep(.46,1.68,max(max(v.r,v.g),v.b));}
    void main(){
      vec3 c=sampleAt(vec2(0.));
      vec3 mid=(sampleAt(vec2(1.,0.))+sampleAt(vec2(-1.,0.))+sampleAt(vec2(0.,1.))+sampleAt(vec2(0.,-1.)))*.25;
      vec3 glow=vec3(0.);
      vec2 arm=vec2(1.,0.);
      for(int i=1;i<=12;i++){
        arm=mat2(-.73737,.67549,-.67549,-.73737)*arm;
        glow+=bright(sampleAt(arm*float(i)*1.6));
      }
      // Lift medium-frequency texture without outlining skin or adding
      // a second bright edge to a chrome highlight at low resolution.
      vec3 detail=c-mid;
      float contrast=length(detail)/(length(c)+length(mid)+.055);
      float sharpen=mix(.38,-.12,smoothstep(.15,.53,contrast));
      c=max(vec3(0.),c+clamp(detail,-.16,.16)*sharpen)+glow*.011;
      vec2 delta=uv0-sun.xy;
      delta.x*=px.y/px.x;
      if(sun.z>0.){
        float shaft=0.;
        for(int i=0;i<8;i++){
          vec2 uv=mix(uv0,sun.xy,.36+float(i)*.09);
          shaft+=smoothstep(.997,.9998,texture2D(depth,uv).r);
        }
        c+=vec3(1.,.52,.22)*sun.z*shaft*.042*exp(-dot(delta,delta)*14.);
      }
      c*=exp2(texture2D(exposureMap,vec2(.5)).r-.5);
      float l=dot(c,vec3(.2126,.7152,.0722));
      c=mix(vec3(l),c,1.035);
      c*=mix(vec3(.946,1.,1.08),vec3(1.042,1.011,.966),smoothstep(.0,.52,l));
      c*=1.-.38*dot(uv0-.5,uv0-.5);
      gl_FragColor=vec4(max(c,vec3(0.)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `);
  const sequence=[[0,-.167],[-.25,.167],[.25,-.389],[-.375,-.056],[.125,.278],[-.125,-.278],[.375,.056],[-.437,.389]];
  let frame=0;
  const eye=new T.Vector3(),rotation=new T.Quaternion();
  return (enabled,day,scale,wetness,opt={})=>{
    if(!enabled){
      if(frame){
        picture.setSize(1,1);
        for(const buffer of history)buffer.setSize(1,1);
        uniforms.src.value=uniforms.prev.value=null;
      }
      frame=0;return false;
    }
    renderer.getDrawingBufferSize(size);
    const w=Math.max(2,Math.round(size.x*scale)),h=Math.max(2,Math.round(size.y*scale));
    if(picture.width!==w||picture.height!==h){
      picture.setSize(w,h);history.forEach(t=>t.setSize(w,h));frame=0;
    }
    const dt=opt.dt??0;
    const cut=!frame||opt.cut||eye.distanceToSquared(camera.position)>64||
      Math.abs(rotation.dot(camera.quaternion))<.965||uniforms.planes.value.x!==camera.near;
    eye.copy(camera.position);rotation.copy(camera.quaternion);
    uniforms.planes.value.set(camera.near,camera.far);
    const shutter=cut||dt<=0||dt>.14?0:Math.min(.48,.008/dt)*(opt.blur??0);
    uniforms.lensData.value.set(shutter,opt.focus??6,opt.aperture??0,cut?-1:dt);
    uniforms.rainFilm.value=wetness;
    uniforms.vehicle.value.copy(day.carPoint.value);
    px.set(1/w,1/h);
    camera.updateMatrixWorld();
    const [x,y]=sequence[frame%8],m=camera.projectionMatrix.elements;
    const oldX=m[8],oldY=m[9];
    if(hdr){m[8]+=2*x/w;m[9]+=2*y/h;}
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    current.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    inverse.copy(current).invert();
    sun.copy(day.sunBearing.value).multiplyScalar(150).add(camera.position).project(camera);
    sun.set(sun.x*.5+.5,sun.y*.5+.5,sun.z<1&&Math.abs(sun.x)<1&&Math.abs(sun.y)<1?day.sunlight.value*(1.-day.cloudCover.value):0);
    const dest=history[frame%2];
    renderer.setRenderTarget(picture);
    renderer.render(scene,camera);
    m[8]=oldX;m[9]=oldY;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    uniforms.src.value=picture.texture;
    uniforms.prev.value=history[1-frame%2].texture;
    uniforms.trust.value=!cut&&dt<=.14&&hdr?.78:0;
    uniforms.exposureMap.value=meter[1-frame%2].texture;
    quad.material=adapt;
    renderer.setRenderTarget(meter[frame%2]);
    renderer.render(screen,lens);
    uniforms.exposureMap.value=meter[frame%2].texture;
    quad.material=resolve;
    renderer.setRenderTarget(dest);
    renderer.render(screen,lens);
    uniforms.src.value=dest.texture;
    quad.material=finish;
    renderer.setRenderTarget(null);
    renderer.render(screen,lens);
    uniforms.priorVehicle.value.copy(uniforms.vehicle.value);
    last.copy(current);frame++;
    return true;
  };
}
