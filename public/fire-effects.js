import * as T from '/three.module.js';
import {wind} from './breeze.mjs';

// Camera-facing quads share the same rise and advection field as the smoke test.
const vertex=`
varying vec2 st;
varying float seed;
varying float opacity;
void main(){
  st=uv;
  seed=float(gl_InstanceID)*7.13;
  opacity=instanceMatrix[2].z;
  vec4 eye=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);
  eye.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
  gl_Position=projectionMatrix*eye;
}`;
const fields=`
uniform float clock;
varying vec2 st;
varying float seed;
varying float opacity;
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float fbm(vec2 p){return .55*noise(p)+.30*noise(2.18*p)+.15*noise(5.13*p);}
`;
const flame=`
 void main(){
   vec2 uv=vec2(st.x*2.-1.,st.y);
   vec2 p=vec2(uv.x*3.+seed,uv.y*4.-clock*3.85);
   float n=fbm(p+vec2(0.,sin(seed+clock)*.3));
   uv.x+=(fbm(p*.55)-.5)*uv.y*.96;
   float f=1.07-abs(uv.x)*1.14-uv.y*1.28+(n-.54)*1.53;
   float a=smoothstep(-.075,.18,f)*smoothstep(.0,.12,uv.y)*(1.-smoothstep(.69,.99,uv.y));
   vec3 base=mix(vec3(1.,.045,.005),vec3(1.,.57,.025),smoothstep(.05,.68,f));
   base=mix(base,vec3(1.,.98,.65),smoothstep(.57,1.,f));
   gl_FragColor=vec4(base,a*opacity);
 }`;
const billow=`
 void main(){
   vec2 q=st*2.-1.;
   float n=fbm(st*4.+seed+vec2(.19,-.46)*clock);
   float a=(1.-smoothstep(.16,1.,length(q)+.45*(.5-n)));
   gl_FragColor=vec4(mix(vec3(.077,.066,.064),vec3(.44,.413,.39),n*n+st.y*.18),a*opacity);
 }`;
const mist=`
 void main(){gl_FragColor=vec4(.87,.949,1.,opacity*(1.-smoothstep(.0,.5,length(st-.5))));}`;
export function fireEffects(scene){
  const root=new T.Group();scene.add(root);root.visible=false;
  const clock={value:0},matrix=new T.Matrix4();
  function batch(count,source,order){
    const material=new T.ShaderMaterial({uniforms:{clock},vertexShader:vertex,fragmentShader:fields+source,transparent:true,depthWrite:false});
    const mesh=new T.InstancedMesh(new T.PlaneGeometry(),material,count);
    mesh.frustumCulled=false;mesh.renderOrder=order;root.add(mesh);return mesh;
  }
  const fire=batch(32,flame,5),smoke=batch(88,billow,6),water=batch(86,mist,7);
  const light=new T.PointLight(0xff7319,0,10,1.7);root.add(light);
  function put(m,x,y,z,w,h,a){
    matrix.makeScale(w,h,a);matrix.setPosition(x,y,z);m.setMatrixAt(m.count++,matrix);
  }
  const stream=new T.InstancedMesh(new T.CylinderGeometry(.022,.028,1,6),new T.MeshBasicMaterial({
    color:0xc4ecff,transparent:true,opacity:.72,depthWrite:false}),20);
  stream.frustumCulled=false;stream.renderOrder=7;root.add(stream);
  const tube=new T.InstancedMesh(new T.CylinderGeometry(.035,.035,1,7),new T.MeshStandardMaterial({color:0xd5a343}),32);
  tube.frustumCulled=false;root.add(tube);
  const up=new T.Vector3(0,1,0),v=new T.Vector3(),mid=new T.Vector3(),rot=new T.Quaternion(),scale=new T.Vector3(1,1,1);
  function segment(a,b,mesh=tube){
    v.subVectors(b,a);scale.y=v.length()+.012;
    rot.setFromUnitVectors(up,v.normalize());
    matrix.compose(mid.lerpVectors(a,b,.5),rot,scale);mesh.setMatrixAt(mesh.count++,matrix);
  }
  const nozzle=new T.Mesh(new T.CylinderGeometry(.043,.068,.48,12),new T.MeshStandardMaterial({color:0x2c3031,metalness:.7}));
  root.add(nozzle);
  const fract=x=>x-Math.floor(x),smooth=T.MathUtils.smoothstep;
  function draw(f,tip,jet,hydrant,gate,near){
    const t=clock.value=f.age;
    root.visible=near;
    if(!near)return;
    stream.count=tube.count=fire.count=smoke.count=water.count=0;
    const [wx,wz]=wind.flow.value;
    let hot=null;
    for(const [i,c] of f.cells.entries()){
      if(c.lit){
        if(!hot||c.heat>hot.heat)hot=c;
        for(let j=0;j<4;j++){
          const a=i*15+j*2.4,h=(1.7+.44*Math.sin(a+t*7)+.24*Math.sin(t*11-a))*(.55+c.heat);
          put(fire,c.x+.28*Math.cos(a),c.y+h*.39,c.z+.27*Math.sin(a),.83+c.heat*.64,h,.94);
        }
      }
      for(let k=0;k<10&&c.smoke>.01;k++){
        const u=fract(.28*t+k*.1+i*.49),a=k*8.4+i*7.3;
        const drift=f.inside?.14:2.2;
        const r=.75+2.38*u;
        put(smoke,c.x+.54*Math.sin(a+u*3)+wx*drift*u,c.y+.58+u*(f.inside?2.1:6.8),
          c.z+.53*Math.cos(a)+wz*drift*u,r,r*1.15,.62*c.smoke*(1-u*u)*Math.min(1,u*6));
      }
    }
    if(f.inside){
      // Hot smoke escapes along the lintel, then rises out of the opening.
      const smokeLevel=Math.min(1,f.cells.reduce((n,c)=>n+c.smoke,0)*.41)*smooth(t,1.8,5.5);
      if(smokeLevel>.01)for(let j=0;j<19;j++){
        const u=fract(j*.617+t*.177);
        const w=1.34+2.3*u;
        put(smoke,f.door.x+.53*Math.sin(j*6.82)+wx*u*.52,
          f.door.y+2.54+Math.max(0,u-.29)*5.4,f.door.z+.65-2.62*Math.min(1,u*3)+wz*u,
          w,w*.75,smokeLevel*(1-u)*.48);
      }
    }
    light.intensity=hot?hot.heat*(27+6*Math.sin(19*t)+4*Math.cos(33*t)):0;
    if(hot)light.position.set(hot.x,hot.y+.95,hot.z);
    nozzle.visible=!!tip;
    if(tip){
      nozzle.position.copy(tip);
      nozzle.quaternion.setFromUnitVectors(up,jet?v.set(jet.x,jet.y,jet.z).sub(tip).normalize():v.set(0,0,1));
      const ground=hydrant.y-.64;
      let a=hydrant;
      for(const end of [gate,tip]){
        const start=a;
        for(let i=1;i<=13;i++){
          const u=i/13,b=new T.Vector3().lerpVectors(start,end,u);
          b.x+=Math.sin(Math.PI*u)*.22;
          b.y=ground+.068+(start.y-ground-.068)*(1-u)**9+(end.y-ground-.068)*u**9;
          segment(a,b);a=b;
        }
      }
    }
    if(jet&&tip){
      const end=new T.Vector3(jet.x,jet.y+.35,jet.z);
      let a=tip;
      for(let j=1;j<=20;j++){
        const u=j/20,b=tip.clone().lerp(end,u);
        b.y+=1.45*u*(1-u)+.012*Math.sin(t*37+j);
        segment(a,b,stream);a=b;
      }
    }
    if(jet&&tip)for(let i=0;i<84;i++){
      const u=fract(i*.618+t*2.65),spray=i>59,r=spray?.68*u:.07*u;
      const along=spray?1:u;
      const w=spray?.25+u*.62:.063+.105*u;
      put(water,tip.x+(jet.x-tip.x)*along+r*Math.sin(i*71),
        tip.y+(jet.y+.35-tip.y)*along+(spray?u:1.45*u*(1-u))+.05*Math.cos(i),
        tip.z+(jet.z-tip.z)*along+r*Math.cos(i*39),w,w,spray?.45*(1-u):.43);
    }
    for(const m of [tube,fire,smoke,water,stream])m.instanceMatrix.needsUpdate=true;
  }
  return {draw,hide(){root.visible=false;light.intensity=0}};
}
