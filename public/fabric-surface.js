import {cuts} from './fabric.mjs';
import {MathUtils} from '/three.module.js';

const smooth=MathUtils.smoothstep,clamp=MathUtils.clamp;
const tent=(x,r)=>1-smooth(Math.abs(x),0,r);
// Pack four independent weights once, in physical units. The performer
// and lower-detail clones all use the same stream, including compact GLBs.
export function tailoring(mesh,id,center,meters,out){
  const [hem,sleeve,end,give]=cuts[id],name=mesh.material.name;
  const skinOnly=/pigment|skin and/i.test(name),fabricOnly=/shirt|cotton|trouser/i.test(name);
  const separate=skinOnly||fabricOnly;
  mesh.material.userData.fitFrame=[center.x,center.y,center.z,meters];
  const pos=mesh.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=Math.abs(pos.getX(i)-center.x)*meters;
    const y=(pos.getY(i)-center.y)*meters;
    const z=(pos.getZ(i)-center.z)*meters;
    // Rest arms extend down and out from the shoulder. Their lower halves
    // turn towards the camera. Use distance along the limb for sleeve cuffs.
    const arm=smooth(x,.182,.234)*smooth(y,.015,.119)*(1-smooth(y,.548,.606));
    const along=clamp((x-.209)*2.32+(.498-y)*3.01,0,1)+
      clamp((x-.372)*1.97+(.301-y)*1.88+(-z-.079)*2.94,0,1);
    const wrist=1-smooth(along,1.65,1.95);
    const neck=smooth(y,.45,.60)*(1-smooth(x,.054,.13));
    const upper=(1-neck)*(1-smooth(y,.534,.604))*(1-smooth(x,.189,.245));
    const bare=1-smooth(y,.53,.596);
    const bareEdge=1-smooth(x,.145,.188);
    const torso=sleeve?upper:bare*bareEdge*(1-neck);
    const top=torso*smooth(y,hem-.024,hem+.014);
    const cuff=sleeve?(1-smooth(along,sleeve-.06,sleeve+.05))*wrist:0;
    const legs=(1-smooth(y,.044,.145))*smooth(y,end-.014,end+.03);
    const cloth=skinOnly?0:fabricOnly?1:Math.max(top,legs,arm*cuff);
    const band=tent(y-hem-.034,.145);
    const wrap=id===2?tent(y-end-.055,.31):0;
    const skirt=id===9?tent(y-hem-.077,.32):0;
    const anchored=hem>.05?.17:1;
    const torsoGive=top*(.14*tent(y-.266,.225)+band*anchored);
    const sleeveGive=arm*cuff*tent(along-sleeve+.16,.52);
    const bottom=legs*tent(y-end-.067,.13)*(id===7?.86:.29);
    const loose=Math.max(torsoGive,wrap,skirt,sleeveGive*.51,bottom)*cloth;
    // The belt and collar stay planted. Woven cloth gathers above the
    // waist, behind a bent knee, and along the inside of the elbow.
    const bend=legs*(.84*tent(y+.403,.169)+.64*tent(y+.16,.148)+.52*tent(y+.76,.146));
    const folds=Math.max(bend,arm?arm*tent(along-.94,.45):0,top*(.71*tent(y-.195,.155)+.38*tent(y-.357,.18)));
    const face=smooth(y,.542,.61)*(1-smooth(y,.807,.848))*(1-smooth(x,.068,.124))*(1-smooth(z,-.107,-.029));
    const skin=separate?(skinOnly?1:0):1-cloth;
    const exposed=skin*Math.max(face,(1-smooth(y,.54,.635))*smooth(y,.045,.128)*wrist,arm*wrist);
    const j=i*4;
    out[j]=Math.round(255*cloth);
    out[j+1]=Math.round(255*Math.min(1,loose));
    out[j+2]=Math.round(255*cloth*Math.min(1,folds)*(.68+.32*give));
    out[j+3]=Math.round(255*Math.min(1,exposed));
  }
}

const shared=/* glsl */`
  uniform vec4 clothDrift, saturationByArea, exertion;
  varying vec4 dressPoint, textile;
  varying vec2 reliefLoad;
`;

// Keep displacement in bind space, before skinning. A moving, asymmetric
// compression wave crosses the waist as the pelvis and shoulders rotate.
export function dressSurface(shader,rig,material){
  const suit=rig.fabric;
  Object.assign(shader.uniforms,{
    fitOrigin:{value:material.userData.fitFrame},clothDrift:{value:suit.move},
    saturationByArea:{value:suit.water},exertion:{value:suit.load}
  });
  if(shader.uniforms.uSweat)shader.uniforms.uSweat=suit.film;
  shader.vertexShader=shared+'attribute vec4 tailoring; uniform vec4 fitOrigin;\n'+shader.vertexShader
    .replace('#include <skinning_vertex>',`
      {
        vec3 p=(position-fitOrigin.xyz)*fitOrigin.w;
        textile=tailoring;
        float rightSide=smoothstep(-.065,.065,p.x);
        float leg=mix(flex.z,flex.w,rightSide);
        float arm=mix(flex.x,flex.y,rightSide);
        float footfall=mix(loadPose.x,loadPose.y,rightSide);
        float sleeve=smoothstep(.195,.31,abs(p.x))*smoothstep(.02,.16,p.y);
        float bend=mix(leg+.47*footfall,mix(.32+exertion.y*.69,arm,sleeve),smoothstep(-.08,.12,p.y));
        float top=smoothstep(-.14,.22,p.y);
        float soak=mix(saturationByArea.y,saturationByArea.x,top);
        float crease=p.y+.38*abs(p.x)+.15*p.z+clothDrift.w*p.x*2.8
          +.003*top*exertion.z*(1.-sleeve);
        float ripple=sin(crease*76.+sin(19.*p.z+8.*p.y)+bend*2.1);
        float ridge=tailoring.z*(.00145+.0045*bend)*ripple*(1.-.39*soak);
        float flap=dot(abs(clothDrift),vec4(.32,.2,.26,.31));
        float curl=flap*sin(p.x*22.+p.y*13.-exertion.w*5.2);
        vec3 offset=vec3(clothDrift.x,clothDrift.z+curl*.56,
          clothDrift.y+clothDrift.w*(rightSide*2.-1.)+curl*.41);
        // Keep the windward side close to the body while the leeward
        // side lifts. Wrinkles flatten as the garment takes up water.
        vec3 radial=normalize(vec3(p.x,.01,p.z+.065));
        offset-=radial*min(0.,dot(offset,radial))*.90;
        vec3 shift=offset*tailoring.y+normal*(ridge-tailoring.x*.0026*soak);
        transformed+=shift/fitOrigin.w;
        dressPoint=vec4(p,ridge);
        float effort=zone==1?flex.x:zone==2?flex.y:zone==3?flex.z:zone==4?flex.w:0.;
        reliefLoad=vec2(bend,length(tissue.xyz)*(fitOrigin.w/131068.)*effort);
      }
      #include <skinning_vertex>
    `);
  // Lower garment splashes should never wet the face or shoulders.
  shader.fragmentShader=shared+`
    float regionalRain(){
      float garment=mix(saturationByArea.y,saturationByArea.x,smoothstep(-.12,.20,dressPoint.y));
      return mix(garment,saturationByArea.z,textile.w);
    }
  `+shader.fragmentShader.replace('#include <clearcoat_normal_fragment_begin>',`
    {
      vec3 p=dressPoint.xyz;
      float upper=smoothstep(-.11,.20,p.y);
      float closeUp=1.-smoothstep(2.6,6.8,vViewPosition.z);
      float clothMask=textile.x;
      float exposed=textile.w;
      float perspiration=exertion.x;
      float height=0.;
      float rain=mix(saturationByArea.y,saturationByArea.x,upper);
      float moisture=max(rain,saturationByArea.w);
      float back=smoothstep(-.09,.06,p.z);
      float axis=abs(p.x);
      float fabricWater=rain;
      if(moisture>.001&&clothMask>.001){
        float irregular=sin(31.*p.x+sin(42.*p.z)+p.y*17.)*.072+sin(p.y*97.+p.x*57.)*.029;
        float shoulder=smoothstep(.28,.55,p.y);
        float splash=1.-smoothstep(-.79,-.38,p.y);
        float runoff=.39*max(shoulder,splash)+irregular;
        fabricWater=clamp(rain+rain*(1.-rain)*2.3*runoff,0.,1.);
        vec2 pit=vec2((axis-.164)*9.8,(p.y-.368)*7.9);
        float underarm=1.-smoothstep(.14,1.07,length(pit)+irregular);
        float centre=length(vec2(p.x*(7.4+2.7*back),(p.y-.415)*(3.25-1.28*back)));
        float dampSpot=1.-smoothstep(.02,.39,centre+irregular-saturationByArea.w*.85);
        float wick=max(underarm,dampSpot)*upper*saturationByArea.w;
        fabricWater=max(fabricWater,wick);
        diffuseColor.rgb*=1.-clothMask*(.39*wick+.16*(fabricWater-rain)+.06*rain);
        roughnessFactor=mix(roughnessFactor,.54,fabricWater*clothMask*.64);
      }
      if(closeUp>.001){
        float strain=reliefLoad.x;
        float ripple=sin(147.*p.y+63.*axis+18.*p.z+strain*3.8+sin(39.*p.x));
        float fine=textile.z*(.00048+.00071*strain)*ripple*(1.-.55*fabricWater);
        height+=fine+dressPoint.w*.52+reliefLoad.y*.58;
        diffuseColor.rgb*=1.+clamp(fine*41.+dressPoint.w*11.,-.15,.08)*closeUp;
        // A matte skin base remains between beads. Use rest coordinates
        // so the highlights travel with the actor and follow the lighting.
        float sweatZone=smoothstep(.10,.43,p.y);
        float film=max(saturationByArea.z,perspiration*(.49+.51*sweatZone))*exposed;
        if(film>.001){
          vec2 uv=vec2(p.x+p.z*.71,p.y+p.z*.23)*vec2(73.,62.);
          vec2 cell=floor(uv);
          vec3 noise=fract(vec3(cell.xyx)*vec3(.1031,.11369,.13787));
          noise+=dot(noise,noise.yzx+19.19);
          vec3 rnd=fract((noise.xxy+noise.yxx)*noise.zyx);
          vec2 d=fract(uv)-.25-.5*rnd.xy;
          d.x*=1.1+.31*rnd.z;
          d.y+=.097*sin(exertion.w*1.3+6.28*rnd.x)*film;
          float bead=(1.-smoothstep(.013,.19,length(d)))*smoothstep(.54,.97,rnd.z+film*.11);
          float dew=film*(.64+.33*rnd.z);
          height+=bead*.00096*film;
          roughnessFactor=mix(roughnessFactor,.245,closeUp*min(1.,dew*.59+bead*film));
          diffuseColor.rgb*=1.-film*.067;
        }
      }
      vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
      vec3 a=cross(sy,normal),b=cross(normal,sx);
      float area=dot(sx,a);
      vec3 slope=sign(area)*(a*dFdx(height)+b*dFdy(height))/max(abs(area),1.e-8);
      normal=normalize(normal-closeUp*slope/max(1.,length(slope)*1.65));
    }
    #include <clearcoat_normal_fragment_begin>
  `);
}
