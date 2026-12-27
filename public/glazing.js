import * as T from '/three.module.js';
import {glassState,wipeStep} from '/motoring.mjs';

// Lower glass centre (y,z), half span and blade reach, in model metres.
// The curved glazing itself carries the blade and the trail. Side panes
// use their own coordinates so the beads travel with the door.
const profiles={
  supra:[.866,-.79,.69,.62],gtd:[1.04,-1.16,.74,.69],
  camry:[1.15,-1.073,.64,.575],range:[1.452,-1.005,.71,.65],
  g63:[1.45,-.865,.68,.447],danfo:[1.506,-1.94,.715,.53],
  bus:[1.32,-2.35,.83,.67],sedan:[1.02,-1.073,.75,.68]
};
const drops=`
  uniform vec4 pane,stroke,drizzle;
  varying vec3 glassPoint;
  float beadHash(vec2 p){
    vec3 h=fract(p.xyx*vec3(.1031,.11369,.13787));
    h+=dot(h,h.yzx+19.19);
    return fract((h.x+h.y)*h.z);
  }
  void wetGlazing(inout vec3 color,inout float opacity,vec3 viewVector){
    if(length(viewVector)>17.)return;
    vec3 p=glassPoint;
    vec2 sheet=vec2(p.x,length(p.yz-pane.xy));
    bool windscreen=p.z<-.03&&p.y>pane.x-.025&&abs(p.x)<pane.z+.015&&sheet.y<1.12;
    float blade=0.,edgeLine=0.,coverage=1.;
    if(windscreen){
      for(int i=0;i<2;i++){
        vec2 r=sheet-vec2(i==0?-.025:pane.z*.88,.018);
        r.x=-r.x;
        float angle=.11+1.52*(.5-.5*cos(stroke.x*6.283185));
        vec2 axis=vec2(cos(angle),sin(angle));
        float along=dot(r,axis),crossBlade=dot(r,vec2(-axis.y,axis.x));
        float gap=abs(crossBlade);
        float linkage=abs(crossBlade-.027*sin(clamp(along/(pane.w*.61),0.,1.)*3.14159));
        float width=.010+.004*(1.-smoothstep(.0,.08,abs(along-pane.w*.57)));
        float aa=clamp(fwidth(gap),.001,.008);
        float strip=step(.112,along)*step(along,pane.w);
        float arm=step(.0,along)*step(along,pane.w*.61)*(1.-smoothstep(.006,.011,linkage));
        blade=max(blade,max(arm,1.-smoothstep(.016,.021,length(r))));
        blade=max(blade,strip*(1.-smoothstep(width-aa,width+aa,gap)));
        edgeLine=max(edgeLine,strip*(1.-smoothstep(.001,.004+aa,abs(gap-.008))));
        float a=(atan(r.y,r.x)-.11)/1.52;
        if(a>=0.&&a<=1.&&length(r)>.112&&length(r)<pane.w){
          float pass=acos(1.-2.*a)/6.283185;
          float last=stroke.x>=1.-pass?1.-pass:stroke.x>=pass?pass:-pass;
          float elapsed=(stroke.x-last)*stroke.y+stroke.z+(last<0.?stroke.w:0.);
          coverage=min(coverage,smoothstep(.0,1.,elapsed*(.45+drizzle.w*1.13)));
        }
      }
    }
    if(drizzle.y>.015){
      vec2 uv=windscreen?sheet:vec2(p.x+p.z,p.y);
      float clock=drizzle.x;
      vec2 cell=mat2(.87,.49,-.49,.87)*uv*52.;
      cell+=.31*sin(cell.yx*.78);
      float seed=beadHash(floor(cell));
      vec2 d=fract(cell)-.5+vec2(seed-.5,fract(seed*73.)-.5)*.61;
      float size=fract(seed*41.);
      float radius=.057+.205*size*size;
      float bead=(1.-smoothstep(radius*.69,radius,length(d)))*smoothstep(.13,.42,seed);
      float shine=1.-smoothstep(.025,.084,length(d-vec2(-.36,.4)*radius));
      vec2 run=uv*vec2(19.,3.1);
      float lane=beadHash(vec2(floor(run.x),5.));
      run.y+=clock*(.24+.55*lane);
      float tail=fract(run.y+lane);
      float streak=abs(fract(run.x)-.5+.11*sin(uv.y*22.+lane*49.)+tail*drizzle.z*.26);
      float rivulet=(1.-smoothstep(.014,.047,streak))*(1.-smoothstep(.0,.58,tail))*step(.52,lane);
      float fade=1.-smoothstep(4.,13.,length(viewVector));
      float film=coverage*drizzle.y*fade;
      color*=1.-film*(.14+.45*bead);
      color+=vec3(.57,.72,.86)*film*(bead*(.16+1.42*shine)+.49*rivulet);
      opacity=min(1.,opacity+film*(.1+.38*bead+.28*rivulet));
    }
    color=mix(color,vec3(.009,.013,.018)+edgeLine*.058,blade);
    opacity=mix(opacity,1.,blade);
  }
`;
export function fitGlazing(root,style){
  const id=root.userData.fleet??style;
  const pane=new T.Vector4(...(profiles[id]??profiles.sedan));
  const state=glassState(),stroke=new T.Vector4(1,1,30,0),drizzle=new T.Vector4();
  const lenses=new Set(),copies=new Map();
  root.updateMatrixWorld(true);
  root.traverse(mesh=>{
    const mat=mesh.material;
    if(!mat)return;
    if(mat.name==='Running lamps')lenses.add(mat);
    if(mat.name!=='Safety glazing')return;
    const bind=mesh.matrixWorld.clone();
    const key=bind.elements.join(',');
    if(copies.has(key)){mesh.material=copies.get(key);return}
    const glass=mat.clone(),compile=mat.onBeforeCompile;
    mesh.material=glass;copies.set(key,glass);
    glass.customProgramCacheKey=()=>mat.customProgramCacheKey()+'-drops';
    glass.onBeforeCompile=(shader,renderer)=>{
      compile.call(glass,shader,renderer);
      Object.assign(shader.uniforms,{pane:{value:pane},stroke:{value:stroke},drizzle:{value:drizzle},glassBind:{value:bind}});
      shader.vertexShader='uniform mat4 glassBind; varying vec3 glassPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nglassPoint=(glassBind*vec4(transformed,1.)).xyz;');
      shader.fragmentShader=drops+shader.fragmentShader.replace('#include <opaque_fragment>',
        'wetGlazing(outgoingLight,diffuseColor.a,vViewPosition);\n#include <opaque_fragment>');
    };
  });
  root.userData.glassState=state;
  root.userData.weatherArt=(dt,time,rain,speed,powered,lamps)=>{
    wipeStep(state,dt,rain,speed,powered);
    stroke.set(state.phase,state.duration,state.age,state.previousGap);
    drizzle.x+=dt*(1-.56*Math.min(1,Math.abs(speed)/28));
    drizzle.set(drizzle.x,state.water,Math.min(1,Math.abs(speed)/28),rain);
    for(const m of lenses)m.emissiveIntensity=powered?.17+lamps*3.4:.015;
  };
  return root;
}
