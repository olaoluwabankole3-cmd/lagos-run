import {fitHands} from '/hand-mesh.js';
import {articulate,grip as gripFingers,handCenter,turnWrist} from '/hands.js';
import {soles} from '/shoe-fit.mjs';
import {anatomy,movementLayer,motionSurface} from '/body-motion.js';
import {skinField} from '/skin-field.js';
import {groom} from '/groom.js';
import {eyes as landmarks,eyeDetail,drape,clothNormal} from '/portrait-detail.js';
import {contactLight} from '/render-budget.js';
import {coast} from '/daylight.js';
import {condition,advanceBody,stumble} from './condition.mjs';
import {flutter} from './breeze.mjs';
import {dailyRig} from '/daily.js';
import {facialRig,socialCue,blinkAt} from '/face.mjs';
import { AnimationMixer, LoopOnce, Color, MathUtils, Quaternion, Vector3 } from '/three.module.js';
import { GLTFLoader } from '/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '/meshopt_decoder.module.js';
import { clone } from '/utils/SkeletonUtils.js';
import {gaitSpeed,groundMotion} from '/locomotion.mjs';

const climate={uSkyFill:{value:1},uGameTime:{value:0},uFabric:{value:0},uSweat:{value:0},uRain:{value:0}};
export function characterClimate(time,speed,energy,rain,ambient=.3){
  climate.uSkyFill.value=MathUtils.clamp(ambient*3,.1,1);
  climate.uGameTime.value=time;
  climate.uFabric.value=Math.min(1,speed*.14);
  climate.uSweat.value=1-energy;
  climate.uRain.value=rain;
}
// The uploaded model uses one atlas. Mask the knit in rest space so that
// wardrobe dyes never tint the skin, trousers or boots.
function briggsSurface(mat){
  const u=mat.userData.briggs={rig:facialRig(),tone:{value:new Color(1,1,1)},print:{value:0},blink:{value:0}};
  mat.customProgramCacheKey=()=>'briggs-atlas-2';
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{gaze:u.rig.gaze,vestTone:u.tone,printVest:u.print,blinkLid:u.blink,uRain:climate.uRain,uSweat:climate.uSweat});
    shader.vertexShader='uniform vec2 gaze; varying vec3 bindPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      bindPoint=position*.9445+vec3(.0023,.9417,-.1175);
    `);
    shader.fragmentShader='uniform vec2 gaze; varying vec3 bindPoint; uniform vec3 vestTone; uniform float printVest,blinkLid,uRain,uSweat;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 c=diffuseColor.rgb;
        float cloth=smoothstep(1.079,1.11,bindPoint.y)*(1.-smoothstep(1.61,1.64,bindPoint.y))
          *(1.-smoothstep(.188,.21,abs(bindPoint.x)))*(1.-smoothstep(.058,.19,(c.r-c.b)/max(.02,c.r)));
        vec3 dyed=c*vestTone;
        if(printVest>.5){
          vec2 cell=abs(fract(bindPoint.xy*10.)-.5);
          float motif=1.-smoothstep(.028,.062,abs(cell.x+cell.y-.34));
          dyed=mix(vec3(.012,.048,.22),vec3(.73,.82,.93),motif)*clamp(c.g*14.,.45,1.55);
        }
        diffuseColor.rgb=mix(c,dyed,cloth);
      `).replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        if(bindPoint.y>1.63&&bindPoint.z<-.08){
          roughnessFactor=max(.51,roughnessFactor);
        }
        float moisture=max(uRain,uSweat*(1.-cloth)*.65);
        roughnessFactor=mix(roughnessFactor,.34,moisture*.72);
        diffuseColor.rgb*=1.-moisture*(.08+.17*cloth);
      `);
  };
}

// Local upper-lid colour for a UV seam or a fold with a grazing tangent.
const lidTones=[
  [.105,.043,.024],[.178,.074,.039],[.137,.061,.039],[.084,.036,.021],
  [.066,.026,.018],[.164,.078,.042],[.124,.045,.026],[.091,.04,.022],
  [.087,.034,.019],[.148,.052,.023],[.071,.025,.016]
];
function portraitSurface(mat,index){
  const lead=index===10;
  const [lx,ly,rx,ry,depth,width,upper,lower,tilt,iris]=landmarks[index];
  const previous=mat.onBeforeCompile;
  if(!lead)mat.userData.attention={value:[0,0,0]};
  mat.customProgramCacheKey=()=>lead?'briggs-portrait-v1':'street-portrait-v1';
  mat.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    Object.assign(shader.uniforms,{
      skinField,lidTone:{value:lidTones[index]},clothPose:performances.get(this).cloth,lidShape:{value:[width,upper,lower,tilt]},irisRadius:{value:iris},
      eyePair:{value:[lx,ly,rx,ry]},eyeDepth:{value:depth},portraitLight:climate.uSkyFill,
      portraitSun:coast.sunBearing,portraitCloud:coast.cloudCover,portraitRain:climate.uRain,attention:this.userData.attention??{value:[0,0,0]}
    });
    shader.vertexShader=drape+'varying vec3 atlasPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      atlasPoint=position;
      vec3 garment=position-vec3(.5*(eyePair.x+eyePair.z),eyePair.y-.179,0.);
      if(garment.y<-.09&&garment.y>-.62&&abs(garment.x)<.23){
        transformed+=normal*drapeHeight(garment)*.68;
      }
    `);
    // Eye-relative bind space excludes the face and hands, even while crouched.
    shader.vertexShader='uniform float portraitRain; uniform vec4 eyePair;\n'+shader.vertexShader;
    flutter(shader,`(1.-smoothstep(.115,.19,abs(position.x)))*
      smoothstep(.27,.52,eyePair.y-position.y)*(1.-smoothstep(.66,.78,eyePair.y-position.y))`,'portraitRain');
    shader.fragmentShader='uniform sampler2D skinField; varying vec3 atlasPoint; uniform vec4 eyePair; uniform vec3 attention; uniform vec3 portraitSun; uniform float portraitCloud,eyeDepth,portraitLight,portraitRain;\n'+shader.fragmentShader
    .replace('void main() {',eyeDetail+drape+clothNormal+'void main() {')
    .replace('#include <metalnessmap_fragment>',`
      #include <metalnessmap_fragment>
      vec3 base=diffuseColor.rgb;
      vec3 local=atlasPoint-vec3((eyePair.xy+eyePair.zw)*.5,eyeDepth);
      float face=(1.-smoothstep(.080,.112,abs(local.x)))*(1.-smoothstep(.03,.084,local.z))
        *(1.-smoothstep(.092,.137,abs(local.y+.025)));
      float warmth=(base.r-base.b)/max(.012,base.r);
      float skinMask=smoothstep(.14,.48,warmth)*smoothstep(.009,.06,base.r);
      float exposed=(1.-smoothstep(.05,.11,local.y))*smoothstep(.12,.22,abs(atlasPoint.x));
      float skinWeight=skinMask*max(face,.84*exposed);
      ${lead?`
        // Neck, shoulders and the back of the head on the sleeveless rig.
        skinWeight=max(skinWeight,skinMask*(1.-cloth)*smoothstep(.98,1.16,bindPoint.y));
      `:''}
      float roots=smoothstep(.035,.10,local.y)*(1.-smoothstep(.012,.08,base.r));
      ${lead?`
        // Keep the hairline continuous across the temples and back of the
        // head, even where the face texture and close-up fibres fade out.
        float hairline=.073-.29*abs(local.x)-.40*local.z+.002*sin(64.*local.x);
        float scalp=smoothstep(hairline-.024,hairline+.016,local.y)
           *smoothstep(-.014,.028,local.y+.31*local.z)
           *(1.-smoothstep(.081,.095,abs(local.x))*(1.-smoothstep(.012,.043,local.y)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.017,.015,.014),scalp*.84);
        roots=max(roots,scalp);
      `:''}
      float fabric=1.-smoothstep(-.24,-.145,local.y);
      float nearDetail=1.-smoothstep(2.8,7.,vViewPosition.z);
      float wetFace=portraitRain;
      ${lead?'wetFace=max(wetFace,uSweat*.63);fabric=cloth;':''}
      vec2 ax=dFdx(atlasPoint.xy),ay=dFdy(atlasPoint.xy);
      vec2 tx=dFdx(vMapUv),ty=dFdy(vMapUv);
      float pixel=max(length(ax),length(ay));
      vec2 micro=vec2(0.);
      float cornea=0.,glintLight=0.,stubble=0.,thread=0.;
      float tZone=face*(1.-smoothstep(.012,.041,abs(local.x)))*(1.-smoothstep(.018,.074,abs(local.y+.02)));
      float nap=0.;
      float wrinkle=0.;
      vec4 complexion=vec4(.5,.5,.5,.25);
      vec2 skinCoord=(atlasPoint.xy+vec2(atlasPoint.z*.67,atlasPoint.z*.32))*19.;
      vec2 skinX=dFdx(skinCoord),skinY=dFdy(skinCoord);
      if(nearDetail>0.){
        float resolved=nearDetail*(1.-smoothstep(.001,.0038,pixel));
        // Recover local contrast from the existing atlas mip chain. Bound
        // the correction at UV seams and fade it before minification.
        if(face>.01&&resolved>0.){
          vec3 soft=textureLod(map,vMapUv,1.8).rgb;
          vec3 contrast=clamp((base-soft)/max(base+soft,vec3(.035)),vec3(-.32),vec3(.32));
          diffuseColor.rgb*=1.+contrast*face*resolved*.88;
          ${lead?`
          // Keep the short greying beard and cropped hair attached in bind space.
          float chin=1.-smoothstep(.038,.074,abs(local.x));
          stubble=chin*smoothstep(.078,.105,-local.y)*(1.-smoothstep(.118,.15,-local.y));
          stubble=max(stubble,smoothstep(.058,.092,local.y)*(1.-smoothstep(.052,.096,abs(local.x))));
          stubble*=face*resolved;
          `:''}
        }
        vec3 grain=fract(floor(atlasPoint*690.)*vec3(.1031,.103,.0973));
        grain+=dot(grain,grain.yzx+33.33);
        micro=(fract((grain.xy+grain.zz)*grain.yx)-.5)*resolved;
        float weave=sin(atlasPoint.y*850.)*sin((atlasPoint.x+atlasPoint.z)*683.);
        // Fine warp and weft interrupt the broader knit in the atlas.
        float rib=sin(990.*(atlasPoint.x+atlasPoint.z*.61)+2.*sin(atlasPoint.y*54.));
        thread=(weave*.59+rib*.41)*fabric*resolved*(1.-skinWeight);
        diffuseColor.rgb*=1.+.106*micro.x*skinWeight+.15*thread+.28*micro.y*roots;
        diffuseColor.rgb*=1.+stubble*(micro.y*.57-.13);
        nap=clamp(fabric*(1.-skinWeight),0.,1.);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.96,.975,1.01),skinWeight);
        if(skinWeight>.025||roots>.05){
          complexion=textureGrad(skinField,skinCoord,skinX,skinY);
          vec2 pigment=complexion.zw-vec2(.5,.25);
          diffuseColor.rgb*=1.+(vec3(.20,.257,.24)*pigment.x-.37*pigment.y)*skinWeight*nearDetail;
          micro=mix(micro,complexion.xy-.5,skinWeight*.68);
          // Hair flow changes around the parting. Scale out before a strand
          // falls below the pixel footprint.
          float fibres=sin((atlasPoint.x+.23*atlasPoint.z+.006*sin(55.*local.y)+.11*local.y)*4532.);
          diffuseColor.rgb*=1.+roots*(.31*pigment.x+.21*fibres*(1.-smoothstep(.0004,.0013,pixel)));
        }
        if(face>.22&&resolved>0.){
          // Expression lines follow the lifted cheek and inner brow, including
          // the nasolabial fold from the nostril to the mouth corner.
          float h=abs(local.x);
          float grin=max(0.,emotion.y),tense=max(0.,-emotion.x);
          float cheek=h-.023+.24*(local.y+.032)+.005*grin;
          float crease=exp(-cheek*cheek*106000.)*smoothstep(-.082,-.065,local.y)*(1.-smoothstep(-.047,-.028,local.y));
          float furrow=h-.009-.23*(local.y-.02);
          float brow=exp(-furrow*furrow*126000.)*(1.-smoothstep(.011,.032,abs(local.y-.029)));
          float lid=local.y+.012-4.*(h-.035)*(h-.035);
          float bag=exp(-lid*lid*428000.)*smoothstep(.015,.028,h)*(1.-smoothstep(.042,.063,h));
          wrinkle=face*resolved*((.045+.225*grin)*crease+(.027+.16*tense)*brow+(.08+.15*emotion.w)*bag);
          float lip=(1.-smoothstep(.015,.023,abs(lipLocal.x)))*(1.-smoothstep(.004,.010,abs(lipLocal.y)));
          float groove=sin(lipLocal.x*3020.+1.6*sin(lipLocal.y*490.)+micro.y*2.);
          diffuseColor.rgb*=1.-wrinkle+.08*groove*lip*resolved;
          roughnessFactor=mix(roughnessFactor,.38+.07*groove,lip*resolved);
          if(abs(local.y)<.019){
            vec2 eye=atlasPoint.xy-(local.x>0.?eyePair.xy:eyePair.zw);
            float determinantXY=ax.x*ay.y-ax.y*ay.x;
            vec2 look=${lead?'gaze':'attention.xy'};
            float blink=${lead?'blinkLid':'attention.z'};
            if(abs(determinantXY)>1e-12&&abs(eye.x)<.024){
              mat2 uvBasis=mat2(tx*ay.y-ty*ax.y,ty*ax.x-tx*ay.x)/determinantXY;
              vec3 corrected=livingEye(diffuseColor.rgb,eye,look,blink,sign(local.x),
                  emotion.xyw,uvBasis,tx,ty,max(.00012,pixel*.7),cornea,glintLight);
              diffuseColor.rgb=mix(diffuseColor.rgb,corrected,resolved);
              glintLight*=resolved;
              cornea*=resolved;
            }
          }
        }
      }
      metalnessFactor*=1.-max(face,skinWeight);
      roughnessFactor=mix(roughnessFactor,.64-.18*wetFace+.112*micro.x-.072*tZone,skinWeight);
      roughnessFactor=mix(roughnessFactor,.79-.19*portraitRain,roots);
      // Damp shoulders and hems first. Work in bind space so patches follow the cloth.
      float soak=portraitRain;
      if(portraitRain>.001&&fabric>.0){
        float runoff=sin(47.*atlasPoint.x+sin(23.*atlasPoint.z)+local.y*4.);
        float edges=max(smoothstep(-.64,-.22,local.y),1.-smoothstep(.13,.4,atlasPoint.y));
        soak=clamp(soak+soak*(1.-soak)*(edges*1.4-.66+runoff*.34),0.,1.);
        diffuseColor.rgb*=1.-(soak-portraitRain)*fabric*.25;
      }
      roughnessFactor=mix(roughnessFactor,.87-.21*soak,fabric*(1.-skinWeight));
      roughnessFactor=mix(roughnessFactor,.56,cornea);
      ${lead?'':'diffuseColor.rgb*=1.-portraitRain*(.08+.18*fabric);'}
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      // Limit hard highlights from the baked normal map on cheeks and eyelids.
      normal=normalize(mix(normal,normalize(vNormal),.48*face));
      vec3 dp1=dFdx(-vViewPosition),dp2=dFdy(-vViewPosition);
      float relief=-.00155*wrinkle;
      if(nearDetail>0.&&local.y<-.265&&local.y>-.79&&abs(local.x)<.235){
        relief+=drapeHeight(vec3(local.x,local.y+.179,atlasPoint.z))*.72*fabric*nearDetail;
      }
      normal=reliefNormal(normal,dp1,dp2,vec2(dFdx(relief),dFdy(relief)));
      vec3 pores=vec3(micro.x,micro.y,micro.x-micro.y);
      normal=normalize(normal+mat3(viewMatrix)*pores*(.209*skinWeight+.128*roots+.112*stubble)*(1.-cornea)
                           +vec3(thread*.085,thread*.037,0.));
    `).replace('#include <opaque_fragment>',`
      vec3 viewRay=normalize(vViewPosition);
      float rim=1.-clamp(dot(viewRay,normal),0.,1.);
      vec3 worldN=normal*mat3(viewMatrix);
      float skyWrap=clamp(.54+.46*worldN.y,0.,1.);
      // Warm short-distance light wrap on cheeks and ears. Reduce in occlusion,
      // under heavy cloud and after dark. No new point lights in the crowd.
      float keyLight=smoothstep(.0,.19,portraitSun.y)*(1.-portraitCloud);
      float ndl=dot(worldN,portraitSun);
      float wrap=max(0.,1.-abs(ndl+.09)*2.25);
      vec3 indirect=reflectedLight.indirectDiffuse;
      outgoingLight+=indirect*vec3(.64,.205,.115)*wrap*skinWeight*keyLight;
      float horizon=pow(1.-abs(reflect(-viewRay,normal).y),4.);
      outgoingLight+=portraitLight*vec3(.82,.91,1.)*(.009+.019*wetFace)*horizon*skinWeight*(.43+rim);
      outgoingLight+=indirect*nap*(.1+.52*rim*rim)*(1.-.52*soak);
      outgoingLight*=1.-.13*skinWeight*(1.-tZone);
      #ifdef USE_ENVMAP
        // The photographed atlas already carries some diffuse skylight.
        outgoingLight*=1.-.18*skinWeight;
      #endif
      outgoingLight+=vec3(.068,.074,.084)*stubble*pow(rim,2.)*portraitLight;
      vec3 bounce=vec3(.20,.23,.29)*skyWrap+vec3(.18,.095,.065);
      outgoingLight+=portraitLight*diffuseColor.rgb*bounce*(.68*skinWeight+.25*face+.34*fabric)*(1.-.35*smoothstep(.16,.55,base.r));
      outgoingLight+=skinWeight*rim*rim*vec3(.52,.18,.085)*(reflectedLight.indirectDiffuse+.35*reflectedLight.directDiffuse);
      outgoingLight+=portraitLight*rim*rim*(.032*roots+.017*fabric+.013*skinWeight)*vec3(.78,.86,1.);
      outgoingLight+=portraitLight*(vec3(.81,.86,.89)*glintLight+cornea*(.08*diffuseColor.rgb+vec3(.002,.001,.0007)));
      #include <opaque_fragment>
    `);
  };
}

// Mouth centre in each mesh's unposed coordinates and local units per metre.
// The same landmarks work on the compact versions.
const mouths=[
  [.004,.772,-.023,1.12],[.012,.689,-.066,1.18],[-.007,.723,-.066,1.13],
  [.010,.738,-.038,1.1],[-.025,.779,-.002,1.09],[.006,.775,0,1.16],
  [-.009,.716,-.073,1.12],[.009,.797,-.066,1.06],[.003,.779,-.074,1.12],
  [.010,.767,-.088,1.18],[.001,.804,-.027,1.06],[-.002,.403,.016,1.68],[.003,.799,-.019,1.05]
];
// Bind-space scuffs stay attached to the shirt when the wearer twists.
// The two sides accumulate separately. Resolve fibres only at close range.
const wearShader=`
  uniform vec4 impactMarks;
  void wornCloth(vec2 uv,float strength,inout vec3 dye,inout float rough){
    if(strength<.01||abs(uv.x)>.215||uv.y>-.14||uv.y<-.62)return;
    float flank=uv.x<0.?impactMarks.z:impactMarks.w;
    if(flank<.001)return;
    vec2 a=vec2(abs(uv.x)-.099,uv.y+(uv.x<0.?.31:.415));
    a.y+=a.x*(uv.x<0.?-.28:.47);
    float dust=fract(sin(dot(floor(uv*470.),vec2(3.4,78.3)))*4453.);
    float fold=sin(a.x*96.)*.003+sin(a.x*351.)*.0012;
    float edge=length(a*vec2(8.,13.))+.16*dust;
    float fray=1.-smoothstep(.05,.56+flank*.64,edge);
    float line=abs(a.y-fold+.003*dust);
    float rip=(1.-smoothstep(.001,.003+.006*flank,line))*(1.-smoothstep(.019,.082*flank+.03,abs(a.x)));
    float threads=smoothstep(.48,.88,dust)*(1.-smoothstep(.001,.009,line));
    float w=strength*flank*fray;
    dye=mix(dye,vec3(.31,.23,.146),w*(.14+.44*dust));
    dye=mix(dye,vec3(.014,.009,.006),strength*rip*smoothstep(.18,.65,flank));
    dye+=vec3(.24,.19,.14)*threads*w;
    rough=mix(rough,.96,w);
  }
`;
const performances=new WeakMap();
function speechSurface(mat,id){
  const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'-speech-v2';
  mat.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    const rig=performances.get(this);
    Object.assign(shader.uniforms,{lipOrigin:{value:mouths[id]},articulation:rig.mouth,emotion:rig.mood,impactMarks:rig.marks});
    shader.uniforms.closeLid=rig.lid;
    const shared='uniform float closeLid; uniform vec4 lipOrigin,articulation,emotion; varying vec3 lipLocal;\n';
    shader.vertexShader=shared+shader.vertexShader.replace('#include <morphtarget_vertex>',`
      ${id===11?`
        vec2 socket=vec2(abs(position.x)-.051,position.y-.5185);
        float lid=closeLid*(1.-smoothstep(.012,.023,abs(socket.x)))*(1.-smoothstep(.009,.024,abs(socket.y)))
          *(1.-smoothstep(.056,.08,position.z));
        transformed.y-=lid*(socket.y+.0024);
        transformed.z-=lid*.0055;
      `:''}
      lipLocal=(position-lipOrigin.xyz)/lipOrigin.w;
      vec3 q=lipLocal;
      float side=abs(q.x);
      if(side<.086&&q.y>-.088&&q.y<.138&&q.z<.069){
        float front=(1.-smoothstep(.017,.069,q.z))*(1.-smoothstep(.055,.086,side));
        float line=abs(q.y);
        float lips=(1.-smoothstep(.017,.046,side))*(1.-smoothstep(.006,.024,line));
        float corners=smoothstep(.001,.035,side)*(1.-smoothstep(.034,.064,side))*(1.-smoothstep(.009,.039,line));
        float jaw=(1.-smoothstep(-.022,.006,q.y))*smoothstep(-.088,-.035,q.y);
        float cheeks=smoothstep(.017,.047,side)*(1.-smoothstep(.012,.048,abs(q.y-.032)));
        float brow=(1.-smoothstep(.006,.022,abs(q.y-.094)))*smoothstep(.004,.021,side);
        float lowerLid=(1.-smoothstep(.003,.014,abs(q.y-.064)))*smoothstep(.009,.024,side);
        vec3 d=vec3(0.);
        // Ease the inner brows on Tare's stern rest pose. Lift cheeks over
        // a broad area instead of pinching a single row of lip vertices.
        float relax=${id===10?'.0034':'0.'}*(1.-smoothstep(.009,.044,side));
        d.y+=brow*(relax+.0048*emotion.x+.0041*emotion.z*sign(q.x))+.0012*lowerLid*emotion.w;
        d.y+=emotion.y*(.0054*corners+.0031*cheeks+.0013*lips);
        d.x+=sign(q.x)*.0037*emotion.y*corners;
        d.z-=.0019*cheeks*max(0.,emotion.y);
        d.z+=.0016*corners*emotion.y;
        d.y+=articulation.x*(.0018*lips-.014*jaw);
        d.z+=.005*jaw*articulation.x-.007*lips*articulation.y;
        d.x+=q.x*lips*(.21*articulation.z-.13*articulation.y);
        transformed+=d*front*lipOrigin.w;
      }
      #include <morphtarget_vertex>
    `);
    shader.fragmentShader=wearShader+shared+shader.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      if(vViewPosition.z<9.&&dot(impactMarks,vec4(1.))>.001){
        float bruise=lipLocal.x<0.?impactMarks.x:impactMarks.y;
        if(bruise>.001&&lipLocal.z<.052&&abs(lipLocal.y)<.08){
          vec2 cheek=vec2(abs(lipLocal.x)-.052,lipLocal.y-(lipLocal.x<0.?.042:.03));
          cheek.y-=cheek.x*(lipLocal.x<0.?.22:-.38);
          float n=sin(cheek.x*420.+sin(cheek.y*127.))*sin(cheek.y*290.);
          float edge=length(cheek*vec2(32.,47.))+.086*n;
          float weight=bruise*(1.-smoothstep(.06,1.24,edge))*(1.-smoothstep(.018,.052,lipLocal.z));
          vec3 shade=diffuseColor.rgb*vec3(.70,.31,.55)+vec3(.012,.001,.004);
          diffuseColor.rgb=mix(diffuseColor.rgb,shade,weight);
          float abrasion=(1.-smoothstep(.0005,.0027,abs(cheek.y+.005+.001*n)))*(1.-smoothstep(.004,.017,abs(cheek.x)));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.026,.013),weight*abrasion*(lipLocal.x<0.?.77:.23));
          roughnessFactor=mix(roughnessFactor,.34,weight);
        }
        ${id<=10?'wornCloth(lipLocal.xy,'+(id===10?'cloth':'fabric')+',diffuseColor.rgb,roughnessFactor);':''}
      }
      float gapMask=0.;
      if(articulation.x>.001&&abs(lipLocal.y)<.019&&abs(lipLocal.x)<.044&&lipLocal.z<.024){
        float radius=.023+.003*articulation.z-.005*articulation.y;
        float x=lipLocal.x/radius;
        float arch=max(0.,1.-x*x);
        float cupid=.0006*exp(-37.*x*x);
        float y=lipLocal.y+.0019*articulation.x-.001*x*x+cupid;
        float height=.0053*articulation.x*arch;
        float aa=max(.00058,fwidth(y)*.8);
        ${id<11?`
          // Pull the baked lower lip down with the jaw so a wide vowel
          // exposes the lip edge instead of painting over it.
          float jacobian=ax.x*ay.y-ax.y*ay.x;
          float pull=articulation.x*arch*(1.-smoothstep(.006,.018,abs(lipLocal.y)));
          if(abs(jacobian)>1e-12&&pull>0.&&y<0.){
            vec2 lipUV=(ty*ax.x-tx*ay.x)/jacobian;
            vec3 edge=textureGrad(map,vMapUv+lipUV*(.0046*pull*lipOrigin.w),tx,ty).rgb;
            diffuseColor.rgb=mix(diffuseColor.rgb,edge,min(.85,1.6*pull));
          }
        `:''}
        gapMask=(1.-smoothstep(height-aa,height+aa,abs(y)))*smoothstep(0.,aa,height);
        float shade=1.-.65*x*x;
        float incisor=abs(fract(lipLocal.x/.0075)-.5);
        float teeth=articulation.w*smoothstep(height-.0039,height-.0021,y+.0006*incisor)
          *(1.-smoothstep(.57,.93,abs(x)))*(.8+.2*smoothstep(.0,.09,.5-incisor));
        vec3 enamel=vec3(.41,.35,.30)*shade;
        vec3 inner=mix(vec3(.007,.0015,.002),vec3(.084,.018,.019),smoothstep(.0,.006,-y)*arch);
        diffuseColor.rgb=mix(diffuseColor.rgb,mix(inner,enamel,teeth),gapMask);
        metalnessFactor*=1.-gapMask;
      }
    `).replace('#include <lights_physical_fragment>',`
      roughnessFactor=mix(roughnessFactor,.89,gapMask);
      #include <lights_physical_fragment>
    `);
  };
}

const fittedCloth=`
  uniform vec4 shirtFrame;
  vec3 garmentPoint(vec3 p){return vec3((p.xy-shirtFrame.xy)*shirtFrame.zw,p.z*.215);}
`;
function surfaceMotion(mat){
  const cloth=/shirt|cotton|trouser|cargo/i.test(mat.name);
  const curls=/coiled crop|cropped curls/i.test(mat.name);
  const skin=/pigment|skin/i.test(mat.name);
  if(!cloth&&!curls&&!skin)return;
  const compile=mat.onBeforeCompile,category=skin?'skin':cloth?'cloth':'crop';
  const tomi=/Tomi · skin/.test(mat.name);
  mat.customProgramCacheKey=()=>category+'-weather-v4'+(/shirt|ribbed cotton|work trousers/i.test(mat.name)?'-drape':'')+(tomi?'-tomi':'');
  mat.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    Object.assign(shader.uniforms,climate);
    // Civilian material copies respond to rain and the breeze independently
    // of the running speed and energy of the player.
    if(this!==mat){
      shader.uniforms.uSweat={value:0};
      shader.uniforms.uFabric={value:.14};
    }
    shader.uniforms.uAdire=this.userData.quayPrint??={value:0};
    const common='uniform float uSkyFill,uAdire,uRain,uGameTime,uFabric,uSweat; varying vec3 bodyUV;\n';
    shader.vertexShader=common+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      bodyUV=position;
      ${skin?'':`
        float phase=dot(position,vec3(5.1,8.1,2.4));
        float air=sin(phase+uGameTime*3.6)+.48*sin(phase*1.7-uGameTime*5.8);
        float fold=sin(phase*2.+uGameTime*10.5)*uFabric;
        float offset=(.22*air+fold)*(1.-uRain*.6);
        transformed+=normal*offset*${cloth?'.0052':'.012'};
      `}
    `);
    if(cloth)flutter(shader,'.68','uRain');
    const shirt=/shirt|ribbed cotton|work trousers/i.test(mat.name);
    if(shirt){
      shader.uniforms.clothPose=performances.get(this)?.cloth??{value:[0,0,0]};
      shader.vertexShader=drape+fittedCloth+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed+=normal*drapeHeight(garmentPoint(position))*.76;
      `);
      shader.fragmentShader=drape+clothNormal+fittedCloth+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        float folds=drapeHeight(garmentPoint(bodyUV))*(1.-smoothstep(3.,7.,vViewPosition.z));
        normal=reliefNormal(normal,dFdx(-vViewPosition),dFdy(-vViewPosition),vec2(dFdx(folds),dFdy(folds))*.73);
      `);
    }
    shader.fragmentShader=common+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      vec3 cells=floor(bodyUV*134.);
      float breakup=fract(sin(dot(cells,vec3(17.21,53.3,9.7)))*8391.);
      float wet=max(uRain,uSweat*.84);
      ${skin?`
        ${tomi?`
        // Rest coordinates for the quantized Tomi skin mesh, in metres.
        vec3 bind=bodyUV*.5959+vec3(0.,1.41035,-.1765);
        float bx=(abs(bind.x)-.031)/.023;
        float by=bind.y-1.744+.005*bx*bx+.001*bx+.00069*sin(bx*66.+bind.y*695.);
        float brow=1.-smoothstep(.002,.0055,abs(by)+.002*abs(bx));
        brow*=(1.-smoothstep(.72,1.05,abs(bx)))*(1.-smoothstep(-.138,-.122,bind.z));
        diffuseColor.rgb*=1.-brow*(.68+.22*breakup);
        roughnessFactor+=.25*brow;
        `:''}
        float film=wet*(.76+.24*breakup);
        roughnessFactor=mix(clamp(roughnessFactor,.41,.69),.29,film);
        diffuseColor.rgb*=1.-.105*film;
      `:cloth?`
        if(uAdire>.5){
          vec2 tile=abs(fract(vec2(bodyUV.x+bodyUV.z*.46,bodyUV.y)*10.)-.5);
          float diamond=abs(tile.x+tile.y-.34);
          float dye=1.-smoothstep(.027,.06,diamond);
          dye=max(dye,1.-smoothstep(.055,.086,length(tile)));
          diffuseColor.rgb=mix(vec3(.012,.048,.22),vec3(.73,.82,.93),dye)*(.94+.06*sin(bodyUV.y*440.));
        }
        float fibre=sin(bodyUV.y*625.)*sin(bodyUV.x*487.);
        diffuseColor.rgb*=(1.-uRain*.29)*(1.+fibre*.036*(1.-smoothstep(.001,.005,length(fwidth(bodyUV)))));
        roughnessFactor*=1.-.19*uRain;
      `:`
        roughnessFactor=clamp(roughnessFactor-.19*breakup-.23*uRain,.28,1.);
      `}
    `);
    if(shirt){
      shader.uniforms.impactMarks=performances.get(this)?.marks??{value:[0,0,0,0]};
      shader.uniforms.shirtFrame={value:this.userData.shirtFrame??[0,0,1,1]};
      shader.fragmentShader=wearShader+shader.fragmentShader.replace('#include <normal_fragment_begin>',`
        #include <normal_fragment_begin>
        if(vViewPosition.z<9.)wornCloth((bodyUV.xy-shirtFrame.xy)*shirtFrame.zw-vec2(0.,.14),1.,diffuseColor.rgb,roughnessFactor);
      `);
    }
    if(cloth)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float nap=1.-abs(dot(normal,normalize(vViewPosition)));
      outgoingLight+=uSkyFill*(.52+.43*normal.y)*(
        vec3(.006,.008,.011)+vec3(.058,.064,.075)*nap*nap+
        diffuseColor.rgb*vec3(.21,.25,.32))*(1.-.56*uRain);
      #include <opaque_fragment>
    `);
    if(skin&&mat.map)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 grain=fract((pore.xy+pore.zz)*pore.yx)-.5;
      normal=normalize(normal+vec3(grain,0.)*detail*.098);
    `);
  };
}
const poses=['Takeoff','Leap','GoProne','Prone','Crawl','Idle','Sneak','Crouch','Pivot','Walk','Run','Sprint','Jump','Land','Roll','Ride'];
const singleActions=new Set(['Takeoff','Leap','GoProne','Jump','Land','Roll']);

export async function loadCharacter({file,name},compactAssets=false) {
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const variant=compactAssets&&/^\/models\/(tare|resident)\.glb$/.test(file);
  const {scene,animations}=await (variant?loader.loadAsync(file.replace('/models/','/models/performance/mobile-'))
    .catch(()=>loader.loadAsync(file)):loader.loadAsync(file));
  await contactLight(scene);
  const id=/^Citizen (\d+)$/.exec(name);
  const profile=id?Number(id[1]):file.endsWith('tare.glb')?10:file.endsWith('tomi.glb')?11:12;
  const prepared=new Set();
  scene.traverse(object=>{
    if(!object.isMesh) return;
    const material=object.material;
    if(prepared.has(material))return;
    prepared.add(material);
    if(material.map) material.map.anisotropy=8;
    if(/pigment|skin/i.test(material.name)) {
      material.roughness=material.roughnessMap?.81:.56;
      material.specularIntensity=.63;
      material.color.setRGB(1.16,1.16,1.17);
      if(material.map) material.onBeforeCompile=shader=>{
        shader.uniforms.skinField=skinField;
        shader.fragmentShader='uniform sampler2D skinField;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 skinUV=vMapUv*2780.;
          float detail=1.-smoothstep(.6,2.6,length(fwidth(skinUV)));
          vec3 pore=fract(floor(skinUV).xyx*vec3(.1031,.103,.0973));
          pore+=dot(pore,pore.yzx+33.33);
          vec4 textureSkin=texture2D(skinField,bodyUV.xy*17.+bodyUV.zz*vec2(7.4,4.3));
          diffuseColor.rgb*=1.+detail*.07*(fract((pore.x+pore.y)*pore.z)-.5)
            +.22*(textureSkin.b-.5)-.38*(textureSkin.a-.25);
        `).replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          normal=normalize(normal+vec3(textureSkin.rg-.5,0.)*.174);
        `);
      };
    }
    const skin=/pigment|skin/i.test(material.name);
    if(skin||/hair|beard|goatee|coil|curl|stubble|scalp/i.test(material.name)){
      const original=material.onBeforeCompile;
      material.customProgramCacheKey=()=>skin?'warm-skin-v1':'hair-rim-v1';
      material.onBeforeCompile=shader=>{
        original.call(material,shader);
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',(skin? `
          vec3 V=normalize(vViewPosition);
          float edge=1.-clamp(dot(normal,V),0.,1.);
          // Broad sky bounce and a smaller reflection from the bright horizon.
          float sky=clamp(.52+.47*normal.y+.14*normal.x,0.,1.);
          vec3 fillDir=normalize(vec3(.64,.58,.62));
          float fill=max(0.,(dot(normal,fillDir)+.36)/1.36);
          float sheen=pow(max(0.,dot(normal,normalize(fillDir+V))),26.);
          outgoingLight+=uSkyFill*(diffuseColor.rgb*(vec3(.19,.24,.33)*sky+vec3(.47,.43,.40)*fill)
              +vec3(.85,.92,1.)*(.019+.017*wet)*sheen*sky);
          outgoingLight+=uSkyFill*vec3(.038,.046,.059)*sky*edge*edge;
          vec3 wrap=reflectedLight.indirectDiffuse+reflectedLight.directDiffuse*.36;
          outgoingLight+=wrap*vec3(.68,.24,.12)*edge*edge;
        `:`
          vec3 eyeDir=normalize(vViewPosition);
          float grazing=pow(1.-abs(dot(normal,eyeDir)),2.6);
          float fibre=pow(max(0.,1.-abs(dot(reflect(-eyeDir,normal),vec3(0.,1.,0.)))),4.);
          outgoingLight+=(reflectedLight.indirectSpecular+.22*reflectedLight.directDiffuse)*
              (.24+fibre)*grazing*vec3(1.31,1.05,.89);
        `)+'#include <opaque_fragment>');
      };
    }
    if(/ribbed cotton/i.test(material.name)) {
      material.color.setScalar(1.12);
      material.sheen=.08;
      material.sheenColor?.setRGB(.21,.22,.21);
      material.metalness=0;
      material.emissive.setScalar(0);
      material.roughness=.91;
      material.normalScale?.setScalar(.36);
    }
    if(/anatomical brown eyes|^Eyes /i.test(material.name)) {
      const disc=/iris|pupil|limbal/i.test(material.name),both=/anatomical/i.test(material.name);
      material.customProgramCacheKey=()=>disc?'iris-v4':both?'cornea-both-v4':'sclera-v4';
      material.roughness=.315;
      material.onBeforeCompile=function(shader){
        shader.uniforms.uSkyFill=climate.uSkyFill;
        const face=performances.get(this);
        shader.uniforms.eyeMove=face?.gaze??{value:[0,0]};
        shader.uniforms.closeLid=face?.lid??{value:0};
        shader.vertexShader='uniform vec2 eyeMove; uniform float closeLid;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          ${disc?`
            vec2 offset=eyeMove/.00643;
            transformed.xy+=offset;
            transformed.z+=.33*dot(position.xy,offset)+.175*dot(offset,offset)+closeLid*.23;
          `:both?`
            vec3 centre=vec3(sign(position.x)*.695,0.,0.);
            vec3 p=position-centre;
            vec2 shift=eyeMove/.016;
            transformed.xy-=p.z*shift;
            transformed.z+=dot(p.xy,shift);
          `:'transformed.z+=closeLid*.08;'}
        `);
        shader.fragmentShader='uniform float uSkyFill;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 eyeView=normalize(vViewPosition);
          vec3 glint=reflect(-eyeView,normal);
          float curvature=clamp(dot(eyeView,normal),0.,1.);
          outgoingLight*=.48+.26*smoothstep(.12,.9,curvature);
          float pin=pow(max(0.,dot(glint,normalize(vec3(-.57,.33,.82)))),112.);
          float windowLight=pow(max(0.,dot(glint,normalize(vec3(.35,.42,.88)))),23.);
          outgoingLight+=uSkyFill*(vec3(1.,.95,.88)*pin*1.12+vec3(.115,.15,.21)*windowLight+
            diffuseColor.rgb*.125);
          #include <opaque_fragment>
        `);
      };
      if(material.map)material.color.setRGB(.92,.90,.89);
    }
    if(/close-trimmed facial hair/.test(material.name)){
      const previous=material.onBeforeCompile;
      material.customProgramCacheKey=()=>'trim-tomi-v1';
      material.onBeforeCompile=shader=>{
        previous(shader);
        shader.vertexShader='varying vec3 trimPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          trimPos=position*.0766+vec3(0.,1.6875,-.11625);
        `);
        shader.fragmentShader='varying vec3 trimPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          if(trimPos.y>1.675&&trimPos.y<1.73&&abs(trimPos.x)<.036)discard;
        `);
      };
    }
    if(/short dark facial hair|close-trimmed facial hair/i.test(material.name)){
      // The two legacy rigs use separate eyebrow and beard meshes. Move
      // those vertices along with the underlying lip, chin and brow poses.
      const previous=material.onBeforeCompile,oldTomi=/close-trimmed/.test(material.name);
      material.customProgramCacheKey=()=>oldTomi?'tomi-trim-motion':'resident-trim-motion';
      material.onBeforeCompile=function(shader,renderer){
        previous.call(this,shader,renderer);
        const face=performances.get(this);
        shader.uniforms.trimJaw=face.mouth;
        shader.uniforms.trimMood=face.mood;
        shader.vertexShader='uniform vec4 trimJaw,trimMood;\n'+shader.vertexShader.replace('#include <morphtarget_vertex>',`
          vec3 hairPoint=position*${oldTomi?'.07657':'.07841'}+vec3(0.,${oldTomi?'.038':'.029'},0.);
          float jaw=(1.-smoothstep(-.022,.006,hairPoint.y))*smoothstep(-.088,-.035,hairPoint.y);
          float brow=smoothstep(.066,.092,hairPoint.y)*(1.-smoothstep(.102,.127,hairPoint.y));
          float corner=smoothstep(.001,.035,abs(hairPoint.x))*(1.-smoothstep(.01,.036,abs(hairPoint.y)));
          transformed+=vec3(0.,-.014,.005)*jaw*trimJaw.x*12.8;
          transformed.y+=.059*brow*(trimMood.x+sign(hairPoint.x)*trimMood.z)+.056*corner*trimMood.y;
          #include <morphtarget_vertex>
        `);
      };
    }
    if(material.name==='Tare Briggs · Tripo'){briggsSurface(material);}
    const citizen=/^Lagos citizen (\d+)$/.exec(material.name);
    if(citizen||material.userData.briggs)portraitSurface(material,citizen?Number(citizen[1]):10);
    surfaceMotion(material);
    if(skin||citizen||material.userData.briggs){
      material.userData.mouthIndex=citizen?Number(citizen[1]):material.userData.briggs?10:/Tomi/i.test(material.name)?11:12;
      speechSurface(material,material.userData.mouthIndex);
    }
  });
  scene.traverse(o=>{
    if(!o.isSkinnedMesh||!/Tripo|Lagos citizen|skin and|pigment|ribbed cotton|work shirt|work trousers/i.test(o.material.name))return;
    anatomy(o,profile);
    if(!o.material.userData.movingBody)motionSurface(o.material,profile);
  });
  if(id||file==='/models/tare.glb')await groom(scene,id?Number(id[1]):10,compactAssets);
  fitHands(scene,profile);
  const character=animateCharacter(scene,animations,name);
  character.userData.civilian=(options)=>civilian(scene,animations,options);
  return character;
}

// Correct the inside and outside steps independently on bends. Rotation of the
// player group would otherwise sweep the support boot sideways across the road.
function supportLeg(scene,side,fit){
  const thigh=scene.getObjectByName('upperleg01'+side);
  const shin=scene.getObjectByName('lowerleg01'+side);
  const foot=scene.getObjectByName('foot'+side);
  const origin=new Vector3(),knee=new Vector3(),ankle=new Vector3(),anchor=new Vector3();
  const forward=new Vector3(),pole=new Vector3(),from=new Vector3(),to=new Vector3();
  const flat=new Quaternion(),orientation=new Quaternion(),basis=new Quaternion(),rotation=new Quaternion();
  const toe=scene.getObjectByName('toe1-1'+side);
  const saved=[thigh,shin,foot].map(b=>[b,new Quaternion()]);
  const local=[0,3,6,9].map(i=>new Vector3().fromArray(fit,i).multiplyScalar(.001));
  const heel=new Vector3(),tip=new Vector3(),axis=new Vector3(),delta=new Quaternion();
  const samples=local.map(()=>new Vector3());
  let locked=false,dirty=false;
  function restore(){
    if(!dirty)return;
    for(const [bone,q] of saved)bone.quaternion.copy(q);
    dirty=false;
  }
  function point(bone,base,end,goal) {
    bone.parent.getWorldQuaternion(basis).invert();
    from.subVectors(end,base).applyQuaternion(basis).normalize();
    to.subVectors(goal,base).applyQuaternion(basis).normalize();
    bone.quaternion.premultiply(rotation.setFromUnitVectors(from,to));
  }
  function pose(phase,amount,settleLift,contact,base,rest){
    const planted=rest||(amount>0&&phase>=.078&&phase<=.497);
    if(!planted)locked=false;
    if(!planted&&!settleLift&&!contact)return;
    for(const [bone,q] of saved)q.copy(bone.quaternion);
    dirty=true;
    foot.getWorldPosition(ankle);
    foot.getWorldQuaternion(orientation);
    if(!locked||anchor.distanceToSquared(ankle)>(rest?.04:.24)**2){
      anchor.copy(ankle);
      flat.copy(orientation);
      locked=planted;
    }
    const weight=rest?1:amount*MathUtils.smoothstep(phase,.078,.131)*(1-MathUtils.smoothstep(phase,.348,.497));
    forward.subVectors(anchor,ankle);
    forward.y=0;
    forward.clampLength(0,.127).multiplyScalar(weight).add(ankle);
    forward.y+=settleLift;
    // Measure from the actual heel and articulated forefoot. Rotate onto
    // shallow grades, ignoring drops to another floor or under a bridge.
    foot.quaternion.copy(shin.getWorldQuaternion(basis).invert().multiply(orientation.slerp(flat,weight)));
    if(contact){
      toe.updateWorldMatrix(true,false);
      const height=scene.userData.supportHeight;
      for(let i=0;i<4;i++)samples[i].copy(local[i]).applyMatrix4(i<2?foot.matrixWorld:toe.matrixWorld).sub(ankle);
      heel.copy(samples[0]).add(forward);
      tip.copy(samples[3]).add(forward);
      function floor(pt){
        const h=height?.(pt.x,pt.z,base);
        return Math.abs(h-base)<.175?h:base;
      }
      const h0=floor(heel),h1=floor(tip);
      if(Math.abs(h1-h0)>.001){
        axis.subVectors(tip,heel).setY(0);
        const slope=MathUtils.clamp(Math.atan2(h1-h0,axis.length()),-.28,.28);
        axis.set(-axis.z,0,axis.x).normalize();
        delta.setFromAxisAngle(axis,slope*contact);
        orientation.premultiply(delta);
        for(const v of samples)v.applyQuaternion(delta);
      }
      let rise=-Infinity;
      for(let i=0;i<4;i++){
        const v=samples[i].add(forward);
        rise=Math.max(rise,(i===0?h0:i===3?h1:height?floor(v):base)-v.y);
      }
      forward.y+=MathUtils.clamp(rise+.002,-.044,.116)*contact;
    }
    origin.setFromMatrixPosition(thigh.matrixWorld);
    knee.setFromMatrixPosition(shin.matrixWorld);
    const a=knee.distanceTo(origin),b=ankle.distanceTo(knee);
    const reach=forward.sub(origin);
    const d=MathUtils.clamp(reach.length(),Math.abs(a-b)+.002,a+b-.002);
    reach.normalize();
    const projection=(a*a-b*b+d*d)/(2*d);
    pole.subVectors(knee,origin);
    pole.addScaledVector(reach,-pole.dot(reach)).normalize();
    pole.multiplyScalar(Math.sqrt(Math.max(0,a*a-projection*projection)))
      .addScaledVector(reach,projection).add(origin);
    point(thigh,origin,knee,pole);
    forward.multiplyScalar(d).add(origin);
    shin.getWorldPosition(knee);
    foot.getWorldPosition(ankle);
    point(shin,knee,ankle,forward);
    shin.getWorldQuaternion(basis).invert();
    foot.quaternion.copy(basis).multiply(orientation);
  }
  return {pose,restore};
}

function animateCharacter(scene,animations,name) {
  const mixer=new AnimationMixer(scene);
  const actions=new Map(animations.map(clip=>[clip.name,mixer.clipAction(clip)]));
  if(!poses.every(pose=>actions.has(pose))) throw new Error(name+' animation bundle is incomplete.');

  scene.name=name;
  scene.traverse(object=>{
    if(object.isSkinnedMesh) {
      object.frustumCulled=false;
      object.castShadow=true;
      object.receiveShadow=true;
    }
  });
  for(const name of singleActions) {
    const action=actions.get(name);
    action.setLoop(LoopOnce,1);
    action.clampWhenFinished=true;
  }
  const chest=scene.getObjectByName('spine01');
  const head=scene.getObjectByName('head');
  const eyelids=[],lids=[],attention=new Set();
  let profile=12;
  scene.traverse(part=>{
    if(part.material?.userData.attention)attention.add(part.material.userData.attention.value);
    if(part.material?.userData.briggs){
      scene.userData.face=part.material.userData.briggs.rig;
      scene.userData.face.briggs=true;
      lids.push(part.material.userData.briggs.blink);
    }
    if(part.material?.userData.mouthIndex!=null){
      profile=part.material.userData.mouthIndex;
      const skull=part.skeleton?.bones.indexOf(head)??-1;
      if(skull>=0)scene.userData.lipPoint=new Vector3().fromArray(mouths[profile])
        .applyMatrix4(part.bindMatrix).applyMatrix4(part.skeleton.boneInverses[skull]).toArray();
      scene.userData.face??=facialRig();
      performances.set(part.material,scene.userData.face);
    }
    const index=part.morphTargetDictionary?.Blink;
    if(index!=null) eyelids.push({part,index});
  });
  scene.traverse(part=>{
    if(!part.isMesh||!scene.userData.face)return;
    if(part.name==='Groom')part.material.userData.jaw=scene.userData.face.mouth;
    if(/anatomical brown eyes|^Eyes |short dark facial hair|close-trimmed facial hair/i.test(part.material?.name))performances.set(part.material,scene.userData.face);
    if(!/shirt|cotton|work trousers/i.test(part.material?.name))return;
    performances.set(part.material,scene.userData.face);
    const g=part.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    const length=/denim/i.test(part.material.name)?1.48:.56;
    part.material.userData.shirtFrame=[(min.x+max.x)/2,max.y,.52/Math.max(.01,max.x-min.x),length/Math.max(.01,max.y-min.y)];
  });
  const forward=new Vector3(0,0,1);
  const across=new Vector3(1,0,0);
  const vertical=new Vector3(0,1,0);
  const offset=new Quaternion();
  const chestBase=new Quaternion();
  const headBase=new Quaternion();
  const isCivilian=name==='Civilian';
  if(scene.userData.face)scene.userData.face.background=isCivilian;
  const phaseOffset=isCivilian?(scene.userData.cadence??0):0;
  if(scene.userData.face)scene.userData.face.seed=phaseOffset;
  const legs=['L','R'].map((side,i)=>supportLeg(scene,side,soles[profile][i]));
  const floorPoint=new Vector3();
  const movement=movementLayer(scene,phaseOffset);
  scene.userData.muscles=movement.rig;
  const fingers=articulate(scene,profile,movement.rig);
  let glanceYaw=0,passing=null,lookUntil=0,nextLook=0;
  // Catch a nearby passer-by once, then look back along the route.
  if(isCivilian)scene.userData.notice=(position,time)=>{
    passing=null;
    if(!position||time<nextLook&&time>lookUntil)return;
    const dx=scene.position.x-position.x,dz=scene.position.z-position.z;
    const range=dx*dx+dz*dz;
    if(range<.35||range>12||Math.abs(scene.position.y-position.y)>1.3)return;
    const bearing=Math.atan2(dx,dz)-scene.rotation.y;
    const angle=Math.atan2(Math.sin(bearing),Math.cos(bearing));
    if(Math.abs(angle)>1.26)return;
    if(time>=nextLook){
      lookUntil=time+.62+.36*Math.abs(Math.sin(phaseOffset));
      nextLook=time+7+phaseOffset;
    }
    passing=MathUtils.clamp(angle*.57,-.47,.47);
  };
  const shoulders=['upperarm01L','upperarm01R'].map(n=>scene.getObjectByName(n));
  const shoulderBase=shoulders.map(b=>b?.quaternion.clone());
  let hasOffset=false,gestures,daily,fight,recover;
  let bank=0, lean=0, breath=0, previousSpeed=0;
  let current='Idle',blendDuration=.18,anticipation=0;
  let leadFoot=0,finishingFoot=-1;
  let group=[actions.get(current)];
  let previous=new Map();
  let elapsed=1;
  const running=new Set(group);
  group[0].play();
  scene.userData.canRide=clip=>[clip,clip+' Left',clip+' Right'].every(name=>actions.has(name));
  mixer.update(0);
  scene.userData.animate=(_time,speed,dt=0,requested,steering=0,snap=false,phase)=>{
    // A moving takeoff finishes the current stride. On touchdown, plant
    // the leading foot and compress the torso while the legs keep running.
    const movingBrace=!snap&&(requested==='Takeoff'||requested==='Land')&&speed>2.3;
    const name=movingBrace?groundMotion(speed):requested||groundMotion(Math.abs(speed));
    if(current!==name||snap) {
      const incoming=actions.get(name);
      const gaitPhase=!snap&&gaitSpeed[current]&&gaitSpeed[name]?group[0].time/group[0].getClip().duration:null;
      previous=new Map(Array.from(running,action=>[action,action.getEffectiveWeight()]));
      group=(scene.userData.canRide(name)?[name,name+' Left',name+' Right']:[name]).map(key=>actions.get(key));
      for(const action of group) {
        if(!running.has(action)||singleActions.has(name)||snap) action.reset().setEffectiveWeight(0).play();
        running.add(action);
      }
      if(gaitPhase!=null) incoming.time=gaitPhase*incoming.getClip().duration;
      else if(!snap&&name==='Walk'&&(current==='Idle'||current==='Pivot')) {
        // Begin on the passing pose instead of jumping to a full-length stride.
        incoming.time=(leadFoot+(speed<0?.275:.218))*incoming.getClip().duration;
        leadFoot=.5-leadFoot;
      }
      finishingFoot=-1;
      if(!snap&&current==='Walk'&&name==='Idle') {
        // Set the free foot down last, even if the player released W mid-step.
        const lastPhase=scene.userData.stride;
        finishingFoot=lastPhase<.5?1:0;
      }
      blendDuration=movingBrace?.065:
        name==='Leap'?.125:
        name==='Takeoff'?.045:
        name==='GoProne'||current==='GoProne'?.105:
        singleActions.has(name)?.075:
        name==='Crouch'||current==='Crouch'?.23:
        name==='Sneak'||current==='Sneak'?.21:
        current==='Land'?.125:
        current==='Walk'&&name==='Idle'?.29:
        name==='Walk'&&current==='Idle'?.245:.18;
      elapsed=snap?1:0;
      current=name;
    }
    elapsed+=dt;
    const mix=MathUtils.smoothstep(elapsed,0,blendDuration);
    const turn=Math.min(1,Math.max(-1,steering));
    const targets=group.length===3?[1-Math.abs(turn),Math.max(0,-turn),Math.max(0,turn)]:[1];
    const pace=name==='Pivot'?Math.sign(steering)||1:gaitSpeed[name]?Math.sign(speed)*Math.min(1.35,Math.abs(speed)/(gaitSpeed[name]*Math.max(.66,scene.scale.y))):1;
    for(const action of running) {
      const index=group.indexOf(action);
      if(index<0&&mix===1) {
        action.stop();
        running.delete(action);
      } else {
        const target=index<0?0:targets[index];
        action.setEffectiveWeight((previous.get(action)||0)*(1-mix)+target*mix);
        if(index>=0) {
          if(phase!=null&&singleActions.has(name)) {
            action.time=Math.min(1,Math.max(0,phase))*action.getClip().duration;
            action.setEffectiveTimeScale(0);
          } else action.setEffectiveTimeScale(pace);
        }
      }
    }
    recover?.restore();
    fight?.restore();
    gestures?.restore();
    daily?.restore();
    if(hasOffset) {
      shoulders.forEach((b,i)=>b?.quaternion.copy(shoulderBase[i]));
      chest.quaternion.copy(chestBase);
      head.quaternion.copy(headBase);
      hasOffset=false;
    }
    for(const leg of legs)leg.restore();
    movement.restore();
    mixer.update(dt);
    const stride=gaitSpeed[name]?group[0].time/group[0].getClip().duration:null;
    const canMove=!scene.userData.fight&&!scene.userData.daily?.seated&&!scene.userData.daily?.paid;
    movement.pose(_time,dt,name,stride,turn,snap,canMove);
    const settle=!scene.userData.distantPose&&!snap&&canMove&&!scene.userData.outOfView;
    const base=settle?scene.getWorldPosition(floorPoint).y:0;
    for(let i=0;i<legs.length;i++){
      const lift=finishingFoot===i&&mix<1?.047*Math.sin(Math.PI*mix):0;
      // Only lock the planted portion. The heel lifts much earlier at a sprint.
      const p=((stride??0)+.5*i)%1;
      const contact=name==='Run'?.246:name==='Sprint'?.176:name==='Sneak'?.526:0;
      const support=contact ? .078+(p-.025)*.419/(contact-.025) : p;
      const moving=contact||name==='Walk';
      const stance=moving?(1-MathUtils.smoothstep(support,.37,.54))+MathUtils.smoothstep(p,.931,1):
        name==='Idle'||name==='Crouch'?1:0;
      // Once a stop has settled, shift body weight over stationary soles.
      // Release both anchors for pivots, large displacements and pose changes.
      const rest=settle&&stance&&!moving&&mix===1&&Math.abs(speed)<.03&&Math.abs(turn)<.01;
      legs[i].pose(support,settle&&moving?mix:0,lift,settle?mix*stance:0,base,rest);
    }
    const body=condition(scene);
    if(!body.controlled)advanceBody(body,dt,speed);
    const grounded=name==='Idle'||name==='Crouch'||name==='Pivot'||(name!=='Crawl'&&Boolean(gaitSpeed[name]));
    const accelerating=dt>0?(speed-previousSpeed)/dt:0;
    previousSpeed=speed;
    bank=MathUtils.damp(bank,grounded?-turn*Math.min(1,Math.abs(speed)/4)*.21:0,12,dt);
    lean=MathUtils.damp(lean,grounded?MathUtils.clamp(-accelerating*.005,-.115,.095):0,10,dt);
    anticipation=MathUtils.damp(anticipation,name==='Walk'||name==='Pivot'?-turn*.24:0,8,dt);
    breath=MathUtils.damp(breath,name==='Idle'||name==='Crouch'?1:0,6,dt);
    const face=scene.userData.face;
    const engaged=face?.track||face?.listening;
    if(face){
      const cloth=face.cloth.value;
      cloth[0]=body.air-.5;
      cloth[1]=MathUtils.damp(cloth[1],MathUtils.clamp(turn*.52+Math.sin((stride??0)*6.283)*Math.min(.7,speed*.19),-1,1),13,dt);
      cloth[2]=MathUtils.damp(cloth[2],name==='Crouch'||name==='Ride'?1:Math.min(.85,speed*.16),9,dt);
    }
    const clock=_time+phaseOffset;
    const glance=clock%5.9;
    if(isCivilian){
      // Let the eyes lead each small head turn. Return control to action clips.
      const target=glance>2.39&&glance<3.15?.105:glance>5.29?-.087:0;
      const glanceTarget=passing!=null&&name==='Walk'?passing:name==='Idle'?(passing??target):0;
      glanceYaw=MathUtils.damp(glanceYaw,engaged?0:glanceTarget,7,dt);
    }
    if(chest&&head&&name==='Prone'){
      chestBase.copy(chest.quaternion);headBase.copy(head.quaternion);
      shoulders.forEach((b,i)=>b&&shoulderBase[i].copy(b.quaternion));
      hasOffset=true;
      const heave=(body.air-.45)*(.018+.037*body.effort);
      chest.rotateX(heave);head.rotateX(-heave*.74);
    }
    if(chest&&head&&grounded) {
      // Restore the original pose on the next tick even when a track is constant.
      const brace=stumble(body);
      const limp=body.hurt*(stride==null?.26:.56+.44*Math.sin(stride*2*Math.PI)*body.side);
      const air=(body.air-.45)*(.042*breath+.094*body.effort);
      shoulders.forEach((b,i)=>{
        if(!b)return;
        shoulderBase[i].copy(b.quaternion);
        const sign=i?-1:1;
        b.rotateZ(sign*(brace*.46+air*.46));
        b.rotateX(brace*sign*body.side*.34+(sign===body.side?limp*.24:0));
      });
      chestBase.copy(chest.quaternion);
      headBase.copy(head.quaternion);
      hasOffset=true;
      const sag=body.fatigue*breath*(1-.35*body.air);
      const recoil=body.flinch*body.impactSide;
      const load=movingBrace?Math.sin(Math.PI*phase)**2*(requested==='Land'?.155:.085):0;
      chest.quaternion.multiply(offset.setFromAxisAngle(across,lean-load+air-.24*brace-.11*body.effort-.13*limp-.16*sag-.15*body.ribs+.13*body.flinch));
      chest.quaternion.multiply(offset.setFromAxisAngle(vertical,anticipation*.39-.14*recoil));
      head.quaternion.multiply(offset.setFromAxisAngle(vertical,anticipation*.61+glanceYaw));
      chest.quaternion.multiply(offset.setFromAxisAngle(forward,bank-.11*recoil+body.side*(.12*limp+.16*brace)+breath*.009*Math.sin(clock*1.61)));
      head.quaternion.multiply(offset.setFromAxisAngle(forward,-bank*.38));
      head.quaternion.multiply(offset.setFromAxisAngle(across,-.45*air+.11*brace+.05*body.effort-.12*sag+.18*body.flinch));
      head.quaternion.multiply(offset.setFromAxisAngle(vertical,-.34*recoil));
      head.quaternion.multiply(offset.setFromAxisAngle(forward,-.14*recoil));
      if(face?.nod)head.quaternion.multiply(offset.setFromAxisAngle(across,face.nod));
      const lineTime=face?.track?.sample?null:face?.track?.time;
      if(lineTime!=null){
        const beat=(at,width)=>Math.exp(-(((lineTime-at)/width)**2));
        head.quaternion.multiply(offset.setFromAxisAngle(across,.045*beat(.84,.25)-.054*beat(2.9,.33)+.074*beat(6.07,.23)));
        head.quaternion.multiply(offset.setFromAxisAngle(forward,-.056*beat(3.7,.86)));
      }
    }
    const blink=blinkAt(_time,phaseOffset);
    const lidPose=face?.update(dt,speed,turn,blink,body)??blink;
    if(face)face.lid.value=lidPose;
    if(attention.size){
      const aim=passing!=null?-passing*.006:glance<2.3?.0003:glance<3.15?-.003:glance<5.2?.0006:.0027;
      for(const eyes of attention){
        eyes[0]=MathUtils.damp(eyes[0],engaged?face.gaze.value[0]:aim*.75+turn*.001,26,dt);
        eyes[1]=MathUtils.damp(eyes[1],engaged?face.gaze.value[1]:glance>5.2?-.0013:0,22,dt);
        eyes[2]=lidPose;
      }
    }
    for(const lid of lids)lid.value=lidPose;
    for(const {part,index} of eyelids) part.morphTargetInfluences[index]=lidPose;
    const plan=scene.userData.daily;
    if(plan&&!snap&&(name==='Idle'||(name==='Walk'||name==='Run'||name==='Sprint')&&['shop','carry','brace','umbrella','shield'].includes(plan.kind))){
      daily??=dailyRig(scene,reachLimb);
      daily?.pose(plan);
    }
    const cue=engaged&&!plan?.paid&&plan?.kind!=='receive'&&plan?.kind!=='offer'?socialCue(scene):null;
    if(cue&&!gestures)gestures=conversationPose(scene);
    gestures?.pose(cue,dt,name==='Idle'&&!snap&&(!plan||plan.seated||plan.kind==='umbrella'));
    if(plan?.kind==='umbrella')daily?.alignGrip();
    if(scene.userData.fight&&!snap){
      fight??=combatRig(scene);
      fight(scene.userData.fight,dt,Math.abs(speed));
    }else fight?.reset();
    if(!scene.userData.fight&&!snap&&!plan&&!engaged&&name==='Idle'&&(body.ribs>.01||body.fatigue>.28)){
      recover??=recoveryRig(scene);
      recover.pose(body,dt);
    }else recover?.reset();
    movement.resolve(dt,name,stride,body,cue,plan,scene.userData.fight,snap);
    fingers(_time,dt,stride,plan,cue,scene.userData.fight,snap);
    scene.userData.motion=movingBrace?requested:current;
    scene.userData.stride=stride;
  };
  return scene;
}

const wardrobe=[
  [0xd4a142,0x718b70],[0x79a39c,0x383d50],[0xbd7563,0x626d65],
  [0xb3a4bf,0x616e7c],[0xe1cda6,0x576463],[0x9daab3,0x685b52],
];
const complexion=[0xe3bb9d,0x98a7a4,0xcab798,0xb19c90,0xead9b9,0x9f8675];
function civilian(template,animations,{index=0,young=false,clerk=false,street=false}={}) {
  const person=clone(template);
  const model=/^Citizen (\d+)$/.exec(template.name);
  // The template's functions close over its mixer. Each civilian gets a
  // private mixer and skeleton while keeping the same GPU geometry and maps.
  person.userData=model?{citizen:Number(model[1])}:{};
  if(street)person.userData.damp={value:0};
  const [shirt,trousers]=wardrobe[index%wardrobe.length];
  const variants=new Map();
  let head=null;
  person.traverse(node=>{
    if(node.isBone&&node.name.toLowerCase()==='head') head=node;
    if(!node.isMesh) return;
    const materials=Array.isArray(node.material)?node.material:[node.material];
    if(materials.every(mat=>/woven gold/i.test(mat.name))) {
      node.visible=false;
      return;
    }
    if((young||clerk)&&materials.every(mat=>/facial hair|goatee|salt in beard/i.test(mat.name))) {
      node.visible=false;
      return;
    }
    const result=materials.map(mat=>{
      if(variants.has(mat)) return variants.get(mat);
      const newMaterial=mat.clone();
      newMaterial.onBeforeCompile=mat.onBeforeCompile;
      if(mat.userData.briggs){briggsSurface(newMaterial);portraitSurface(newMaterial,10);speechSurface(newMaterial,10);motionSurface(newMaterial,10);}
      newMaterial.customProgramCacheKey=mat.customProgramCacheKey;
      const tint=/shirt|cotton/i.test(mat.name)?shirt:
        /trouser|cargo|stitch/i.test(mat.name)?trousers:
        /skin|pigment/i.test(mat.name)?complexion[index%complexion.length]:null;
      if(tint) {
        const skin=/skin|pigment/i.test(mat.name);
        newMaterial.color.lerp(new Color(tint),skin?.24:.93);
        if(!skin) newMaterial.color.multiplyScalar(/shirt|cotton/i.test(mat.name)?1.36:1.12);
        newMaterial.roughness=Math.max(.68,newMaterial.roughness??.8);
      }
      if((young||clerk)&&/facial hair|goatee|salt in beard/i.test(mat.name)) newMaterial.visible=false;
      if(street){
        const compile=newMaterial.onBeforeCompile;
        newMaterial.onBeforeCompile=function(shader,renderer){
          compile.call(this,shader,renderer);
          for(const id of ['uRain','portraitRain'])if(shader.uniforms[id])shader.uniforms[id]=person.userData.damp;
        };
      }
      variants.set(mat,newMaterial);
      return newMaterial;
    });
    node.material=Array.isArray(node.material)?result:result[0];
  });
  person.userData.cadence=(index*2.39)%7.3;
  animateCharacter(person,animations,'Civilian');
  const shape=young
    ?[1.105+(index%2)*.024,1.09,1.065]
    :[.955+(index%4)*.032,.99+(index%3)*.028,.968+(index%5)*.019];
  const update=person.userData.animate;
  person.userData.react=update;
  person.userData.animate=(time,speed,dt)=>{
    update(time,speed,dt,speed>2?'Run':undefined);
    if(!model)head?.scale.set(...shape);
  };
  person.userData.animate(index*.23,0,0);
  const size=young ? .70+(index%3)*.037 : .925+(index%6)*.025;
  if(model)person.scale.setScalar([.956,.90,.912,.96,.98,.911,.895,.97,.938,.89][person.userData.citizen]);
  else person.scale.set(size*(index%3===1?.94:1),size,size);
  return person;
}

// All contact points are in vehicle space. Retain the actual lead mesh,
// materials, attachments and scale. Only the skeleton receives a new pose.
const riderCache=new WeakMap();
const vec=(...v)=>new Vector3(...v);
const smooth=(t,a,b)=>MathUtils.smoothstep(t,a,b);
const mix=MathUtils.lerp;
function riderRig(actor){
  if(riderCache.has(actor))return riderCache.get(actor);
  const bones={},rest=[];
  actor.traverse(b=>{if(b.isBone)bones[b.name]=b;});
  if(!bones.root)return null;
  (actor.userData.react??actor.userData.animate)(0,0,0,'Ride',0,true);
  for(const b of Object.values(bones))rest.push([b,b.quaternion.clone(),b.position.clone()]);
  const rig={bones,restore(){for(const [b,q,p] of rest){b.quaternion.copy(q);b.position.copy(p);}}};
  riderCache.set(actor,rig);
  return rig;
}
export function releaseRider(actor){
  riderCache.get(actor)?.restore();
  actor.position.set(0,0,0);actor.rotation.set(0,0,0);
  (actor.userData.react??actor.userData.animate)(0,0,0,'Idle',0,true);
}
function alignBone(bone,from,to){
  const q=bone.parent.getWorldQuaternion(new Quaternion());
  const delta=new Quaternion().setFromUnitVectors(from.normalize(),to.normalize());
  bone.quaternion.premultiply(q.clone().invert().multiply(delta).multiply(q));
  bone.updateWorldMatrix(false,true);
}
// Two bone IK with a separate bend plane for each elbow and knee.
function reachLimb(upper,lower,end,target,pole,weight=1){
  const a=upper.getWorldPosition(vec()),b=lower.getWorldPosition(vec()),c=end.getWorldPosition(vec());
  const first=b.distanceTo(a),second=c.distanceTo(b),orientation=end.getWorldQuaternion(new Quaternion());
  const axis=c.clone().lerp(target,weight).sub(a);
  const d=MathUtils.clamp(axis.length(),Math.abs(first-second)+.001,first+second-.0001);
  axis.normalize();
  const along=(first*first-second*second+d*d)/(2*d);
  const bend=pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  const joint=axis.clone().multiplyScalar(along).addScaledVector(bend,Math.sqrt(Math.max(0,first*first-along*along)));
  alignBone(upper,b.sub(a),joint.clone());
  alignBone(lower,end.getWorldPosition(vec()).sub(lower.getWorldPosition(vec())),axis.multiplyScalar(d).sub(joint));
  end.quaternion.copy(lower.getWorldQuaternion(new Quaternion()).invert().multiply(orientation));
}
export function boardingSpot(style,side){
  if(style==='bicycle'||style==='motorbike')return vec(side*.86,0,.23);
  if(style==='jetski'||style==='boat')return vec(side*(style==='boat'?.81:.48),.35,.6);
  return vec(side*1.61,0,style==='bus'?-1.36:.42);
}
export function riderPose(actor,style,t,side,model,steer=0,door=0,passenger=false,inertia=0){
  const frame=actor.parent,rig=riderRig(actor);
  if(!frame||!rig)return;
  rig.restore();
  const {bones}=rig;
  const cycle=style==='bicycle',motor=style==='motorbike',jet=style==='jetski',boat=style==='boat',bus=style==='bus';
  const saddle=cycle||motor||jet,car=!saddle&&!boat;
  const seat=model.userData.seat,lagoon=model.userData.fleet==='boat';
  const controls=jet||boat?model.userData.controls:null;
  const wheelNode=controls?.pivot||(car&&model.userData.wheel);
  const z=seat?seat.z:bus?-1.55:style==='gtd'?.19:.16;
  const target=cycle?vec(0,1.028,.22):motor?vec(0,.96,.245):jet?vec(0,.76,.23):boat?(lagoon?vec(.51,.705,.656):vec(.29,.68,.33)):seat?vec(-seat.x,seat.hip,z):
    vec(style==='gtd'?-.44:-.403,bus?.982:style==='supra'?.405:style==='gtd'?.574:.589,z);
  const lift=style==='supra'&&frame!==model?model.position.y:0;
  target.y+=lift;
  if(passenger)target.x=Math.abs(target.x);
  const stand=boardingSpot(style,side);
  const u=smooth(t,.04,.92),sit=smooth(t,.12,.79);
  const arc=Math.sin(Math.PI*u);
  const hip=stand.clone().add(vec(0,.967,0)).lerp(target,u);
  hip.y=mix(stand.y+.968,target.y,sit)+(saddle?.104:car?-.062:0)*arc;
  hip.z+=arc*(saddle?.1:.13);
  const lean=cycle?-.47:motor?-.59:jet?-.38:boat?-.19:.06;
  actor.rotation.set(lean*u-arc*(car?.54:.39),side*(car?1.37*(1-smooth(t,0,.58)):.27*arc),-side*arc*(saddle?.28:.14),'YXZ');
  actor.position.set(0,0,0);
  frame.updateWorldMatrix(true,false);
  actor.updateMatrixWorld(true);
  const mid=bones.upperleg01L.getWorldPosition(vec()).lerp(bones.upperleg01R.getWorldPosition(vec()),.5);
  actor.position.copy(hip).sub(frame.worldToLocal(mid));
  const sway=(passenger?1.34:1)*u;
  bones.spine03?.rotateX(inertia*.16*sway);
  bones.spine03?.rotateZ(steer*.055*sway);
  bones.neck01.rotateX(-actor.rotation.x*.62+inertia*.11*sway);
  bones.neck01.rotateY(-steer*.21*u);

  actor.updateMatrixWorld(true);
  const world=p=>p.applyMatrix4(frame.matrixWorld);
  const direction=p=>p.transformDirection(frame.matrixWorld);
  for(const sign of [-1,1]){
    const suffix=sign<0?'L':'R',outside=sign===side;
    let foot=cycle?model.userData.pedal(sign)?.add(vec(0,.078,.094))??vec(sign*.16,.46,.12):
      motor?vec(sign*.253,.477,.117):jet?vec(sign*.31,.385,-.12):
      boat?vec(target.x+sign*.18,.38,lagoon?.066:-.22):vec(target.x+sign*.15,seat?seat.foot:bus?.634:style==='supra'?.255+lift:.395,z-.665);
    const step=outside?smooth(t,.51,.94):smooth(t,.03,.68);
    const swing=Math.sin(step*Math.PI);
    const ankle=stand.clone().add(vec(sign*.118,.091,-.02)).lerp(foot,step);
    ankle.y+=swing*(saddle&&!outside?.79:bus?.22:.161);
    ankle.z+=swing*(saddle&&!outside?.56:-.1);
    if(saddle&&!outside)ankle.x-=side*.235*swing;
    const knee=vec(sign*(saddle?.8:.23),.26,-1);
    if(saddle&&!outside)knee.x-=side*1.34*swing;
    reachLimb(bones['upperleg01'+suffix],bones['lowerleg01'+suffix],bones['foot'+suffix],world(ankle),direction(knee));
    const bar=cycle?.29:motor?.345:jet?.30:boat?.185:.159;
    const wheel=car||boat;
    const hand=vec(target.x+sign*bar,
      (cycle?1.19:motor?1.13:jet?.92:boat?(lagoon?1.013:.90):seat?seat.bar:bus?1.29:style==='supra'?.825+lift:.956)+(wheel?steer*sign*bar*.44:0),
      (cycle?-.30:motor?-.42:jet?-.24:boat?(lagoon?.176:-.07):z-.425)+(wheel?0:sign*steer*.067));
    if(wheelNode&&!passenger){
      const rim=wheelNode;
      const radius=controls?.grip??(seat?.16:style==='supra'?.162:.17);
      hand.set(sign*radius,0,0);
      frame.worldToLocal(rim.localToWorld(hand));
    }
    if(passenger)hand.set(target.x+sign*.142,target.y+.14,target.z-.284);
    const rest=stand.clone().add(vec(sign*.244,.92,-.07));
    if(car&&outside){
      const pivot=model.userData.doorPivot(side);
      const grip=(seat?vec(side*seat.handle[0],seat.handle[1],seat.handle[2]):vec(side*.022,style==='supra'?.763:.855,bus?.98:style==='supra'?1.34:1.08)).applyAxisAngle(vec(0,1,0),side*door*1.13).add(pivot.position);
      grip.multiply(model.scale);grip.y+=lift;
      rest.lerp(grip,.98);
    }
    const reach=car&&outside?smooth(t,.5,1):smooth(t,0,.56);
    // A passenger rests open hands on their lap. Drivers release the
    // handle before wrapping around the rim or handlebar, including re-entry.
    const muscles=actor.userData.muscles;
    if(muscles){
      const offset=sign<0?0:2;
      const handle=car&&outside?.56*door*(1-smooth(t,.36,.7)):0;
      const hold=passenger?.10:mix(.10,saddle?.82:.67,reach);
      muscles.palms.value[offset]=hold+handle;
      muscles.palms.value[offset+1]=(hold+handle)*.88;
      muscles.flex.value[offset/2]=.14+.28*hold+.12*Math.abs(steer);
    }
    rest.lerp(hand,reach);
    const opening=car&&outside?door*(1-smooth(t,.36,.7)):0;
    const weight=passenger?0:Math.max(reach,opening);
    const rotation=(wheelNode||frame).getWorldQuaternion(new Quaternion());
    if(saddle){
      // The thumbs point towards the middle of the handlebar.
      if(!wheelNode)rotation.multiply(new Quaternion().setFromAxisAngle(vec(0,1,0),steer*.19));
      rotation.multiply(new Quaternion().setFromAxisAngle(vec(0,0,1),sign*Math.PI/2));
    }
    rotation.multiply(new Quaternion().setFromAxisAngle(vec(1,0,0),-Math.PI/2));
    if(opening>0){
      const handle=frame.getWorldQuaternion(new Quaternion())
        .multiply(new Quaternion().setFromAxisAngle(vec(0,1,0),side*door*1.13))
        .multiply(new Quaternion().setFromAxisAngle(vec(0,0,1),sign*Math.PI/2));
      rotation.slerp(handle,opening);
    }
    const radius=controls?.radius??(saddle||opening>.5?.017:seat?.018:style==='supra'?.017:.023);
    contactArm(actor,sign,world(rest),direction(vec(sign*.71,-1,.44)),rotation,
      passenger?'rest':saddle||opening>.5?'handle':'steer',weight,1,passenger?0:radius);
  }
  actor.userData.motion='Ride';
}
// Inverse kinematics controls the wrist. Subtract the palm-to-contact
// vector first so the fingers, rather than the wrist, reach the target.
function contactArm(actor,sign,goal,pole,rotation,mode,grasp,reach,radius){
  const suffix=sign<0?'L':'R',wrist=actor.getObjectByName('wrist'+suffix);
  if(!wrist)return;
  if(grasp>0){
    const offset=handCenter(actor,sign,mode,vec(),radius);
    offset.multiply(wrist.getWorldScale(vec())).applyQuaternion(rotation);
    goal.addScaledVector(offset,-grasp);
  }
  reachLimb(actor.getObjectByName('upperarm01'+suffix),actor.getObjectByName('lowerarm01'+suffix),wrist,goal,pole,reach);
  turnWrist(wrist,rotation,grasp);
  gripFingers(actor,sign,mode,grasp,radius);
}
export function reachFor(actor,sign,worldPoint,amount,mode='handle',radius){
  if(amount<=0||!actor.userData.muscles)return;
  const facing=actor.getWorldQuaternion(new Quaternion());
  const pole=vec(sign*.62,-1,.21).applyQuaternion(facing);
  if(mode==='tool')facing.multiply(new Quaternion().setFromAxisAngle(vec(0,0,1),sign*Math.PI/2));
  facing.multiply(new Quaternion().setFromAxisAngle(vec(1,0,0),-Math.PI/2));
  contactArm(actor,sign,worldPoint.clone(),pole,facing,mode,smooth(amount,.17,.96),amount,radius);
}

// Overlay only idle bones. Restore the exact mixer pose before the next frame,
// including constant tracks which the mixer may skip writing.
function conversationPose(actor){
  const joint=name=>actor.getObjectByName(name);
  const spine=joint('spine03'),neck=joint('neck01');
  const arms=[-1,1].map(sign=>{
    const side=sign===1?'R':'L';
    return {sign,upper:joint('upperarm01'+side),lower:joint('lowerarm01'+side),hand:joint('wrist'+side),weight:0};
  }).filter(a=>a.upper&&a.lower&&a.hand);
  const saved=[spine,neck,...arms.flatMap(a=>[a.upper,a.lower,a.hand])].filter(Boolean)
    .map(b=>({b,q:new Quaternion()}));
  let applied=false,blend=0,twist=0,tilt=0,lean=0,roll=0;
  const ease=(a,b,t)=>MathUtils.smoothstep(t,a,b);
  const local=vec(),point=vec(),rotation=new Quaternion(),inverse=new Quaternion();
  const rotate=(bone,x,y,z)=>{
    if(!bone)return;
    const axis=vec(x,y,z);
    const angle=axis.length();
    if(angle<.00001)return;
    axis.normalize().applyQuaternion(rotation).applyQuaternion(bone.parent.getWorldQuaternion(inverse).invert());
    bone.quaternion.premultiply(new Quaternion().setFromAxisAngle(axis,angle));
  };
  return {
    restore(){
      if(applied)for(const {b,q} of saved)b.quaternion.copy(q);
      applied=false;
    },
    pose(cue,dt,standing){
      if(!standing){
        blend=twist=tilt=lean=roll=0;
        for(const a of arms)a.weight=0;
        return;
      }
      const {peer,track,speaking}=cue??{};
      blend=MathUtils.damp(blend,cue?1:0,9,dt);
      if(!cue&&blend<.002){
        for(const arm of arms)arm.weight=0;
        return;
      }
      for(const {b,q} of saved)q.copy(b.quaternion);
      applied=true;
      actor.getWorldQuaternion(rotation);
      if(peer){
        actor.worldToLocal(peer.getWorldPosition(local));
        const eye=peer.getObjectByName('head');
        if(eye)local.y=actor.worldToLocal(eye.getWorldPosition(point)).y;
      }
      const d=Math.hypot(local.x,local.z);
      const angle=Math.atan2(-local.x,-local.z);
      const close=1-ease(.66,1.23,d);
      const time=track?.time??0;
      const window=(a,b,c,e)=>ease(a,b,time)*(1-ease(c,e,time));
      const beat=(t,w)=>Math.exp(-(((time-t)/w)**2));
      let accent=0;
      if(track)for(let i=speaking?0:1;i<track.beats.length;i+=4)
        accent=Math.max(accent,beat(track.beats[i]+(speaking?-.045:.21),speaking?.21:.29));
      const side=track?.side??1;
      const wary=track?.wary, question=track?.question;
      const address=blend*(1-ease(.55,1.45,Math.abs(angle)));
      const forward=wary?-.065:speaking?.025+.043*accent:.016+.033*accent;
      twist=MathUtils.damp(twist,blend*MathUtils.clamp(angle,-.91,.91),13,dt);
      tilt=MathUtils.damp(tilt,blend*MathUtils.clamp(Math.atan2(local.y-(actor.userData.daily?.seated?1.27:1.67),Math.max(.5,d)),-.32,.28),8,dt);
      lean=MathUtils.damp(lean,address*(forward-.09*close),8,dt);
      roll=MathUtils.damp(roll,address*side*(.018*Math.sin(time*1.9)+.025*accent),6,dt);
      rotate(spine,-lean,twist*.32+roll,roll);
      rotate(neck,tilt+lean*.6,twist*.6-roll,-roll*.55+(question?.055*address:0));
      if(track?.greeting&&time>=.42&&track.contact==null){
        // Agree on a single meeting point only after both bodies have turned.
        const a=actor.getWorldPosition(vec()),b=peer.getWorldPosition(vec());
        const gap=a.distanceTo(b),toPeer=b.clone().sub(a).normalize();
        const facing=vec(0,0,-1).applyQuaternion(peer.getWorldQuaternion(new Quaternion()));
        track.contact=track.clear&&gap>=.77&&gap<=1.06&&Math.abs(a.y-b.y)<.09&&
          Math.abs(angle)<.32&&facing.dot(toPeer)<-.94&&actor.scale.y>.85&&peer.scale.y>.85;
        if(track.contact)track.meet=a.lerp(b,.5);
      }
      for(const arm of arms){
        const {sign,upper,lower,hand}=arm;
        if(sign===1&&actor.userData.daily?.kind==='umbrella'){arm.weight=0;continue}
        let weight=0;
        const greeting=track?.greeting&&time<1.85;
        const shake=greeting&&track.contact&&sign===1;
        if(shake){
          weight=window(.43,.96,1.31,1.83);
          const origin=actor.getWorldPosition(vec());
          const toward=track.meet.clone().sub(origin).setY(0).normalize();
          point.copy(track.meet).addScaledVector(toward,-.104);
          point.y+=1.205+.036*Math.sin((time-.95)*15);
          point.x-=toward.z*.026;point.z+=toward.x*.026;
        }else if(greeting&&sign===1&&!track.contact){
          weight=address*window(.46,.95,1.12,1.71)*(speaking?.93:.72);
          actor.localToWorld(point.set(.36+.057*Math.sin(time*11),1.45,-.33+.1*close));
        }else if(!greeting&&speaking){
          const primary=side===sign;
          const direct=track.direction&&primary;
          const emphasis=direct?window(.21,.65,1.02,1.68):0;
          const phrase=window(.03,.38,Math.max(.4,track.duration-.54),track.duration);
          weight=address*phrase*(primary?.37+.55*accent:question?.24+.4*accent:.13*accent);
          weight=Math.max(weight,address*emphasis);
          actor.localToWorld(point.set(sign*(.26+.07*accent+.24*emphasis),1.19+.14*accent+(wary?.09:0)-(actor.userData.daily?.seated?.34:0),
            -.37-.07*accent+.13*close+(wary?.055:0)));
        }
        arm.weight=shake?weight:MathUtils.damp(arm.weight,weight,13,dt);
        if(weight>.001){
          arm.target??=vec();
          arm.target.copy(point);
        }
        if(!arm.target||arm.weight<.002)continue;
        // Blend solved rotations rather than the IK target to avoid an elbow
        // pop when the wrist starts almost directly below the shoulder.
        const rest=[upper,lower,hand].map(b=>b.quaternion.clone());
        const neutral=hand.getWorldQuaternion(new Quaternion());
        reachLimb(upper,lower,hand,arm.target,vec(sign*.46,-1,.23).applyQuaternion(rotation));
        // Keep the handshake palm vertical. A raised hand follows the
        // forearm, with a smaller wrist rotation for a conversational beat.
        const wave=greeting&&!shake;
        const pointOut=track?.direction&&speaking&&side===sign?window(.21,.67,1.06,1.7):0;
        const fingers=vec(sign*(.08+.33*pointOut)+(wave?.23*Math.sin(11*time-.63):0),
          wave?.89:shake?.035:.11+.09*accent,-(wave?.46:1)).normalize();
        const swing=new Quaternion().setFromUnitVectors(vec(0,-1,0),fingers);
        const world=rotation.clone().multiply(swing).multiply(rotation.clone().invert()).multiply(neutral);
        // The palm turns after the elbow and opens on the stressed syllable.
        if(!shake){
          const open=question?.55:.21;
          world.multiply(new Quaternion().setFromAxisAngle(vec(0,1,0),
            sign*(wave?.18*Math.sin(time*11-.73):(open+.18*accent)*(1-pointOut))));
        }
        hand.quaternion.copy(hand.parent.getWorldQuaternion(inverse).invert().multiply(world));
        for(const [i,b] of [upper,lower,hand].entries())b.quaternion.slerp(rest[i],1-arm.weight);
      }
    }
  };
}

// Solve in character space so guard height follows each civilian's scale.
function combatRig(actor){
  const joint=n=>actor.getObjectByName(n);
  const torso=joint('spine03'),head=joint('neck01');
  const arms=[-1,1].map(sign=>{
    const s=sign<0?'L':'R';
    return {sign,bones:['upperarm01','lowerarm01','wrist'].map(n=>joint(n+s))};
  }).filter(a=>a.bones.every(Boolean));
  const root=joint('root'),restRoot=vec();
  const legs=['L','R'].map(s=>['upperleg01','lowerleg01','foot'].map(n=>joint(n+s))).filter(b=>b.every(Boolean));
  const saved=[torso,head,...legs.flat(),...arms.flatMap(a=>a.bones)].filter(Boolean).map(b=>[b,new Quaternion()]);
  let blend=0,changed=false;
  function apply(p,dt,speed){
    for(const [b,q] of saved)q.copy(b.quaternion);
    changed=true;
    blend=MathUtils.damp(blend,p.weight,23,dt);
    const {hand,reach,wind,guard,armed,kick,shock,duck,reload}=p;
    const body=condition(actor);
    const weariness=body.fatigue*(1-armed)*(1-p.grip);
    const pressure=p.style===1?1-armed:0,slip=p.style===2?1-armed:0;
    const grip=p.grip;
    const turn=hand*(.48*reach-.25*wind+.27*p.hook)-p.hitSide*.27*shock+.56*p.turn+.14*slip;
    const rotation=actor.getWorldQuaternion(new Quaternion());
    function bend(b,x,y,z){
      if(!b)return;
      const axis=vec(x,y,z).applyQuaternion(rotation).applyQuaternion(b.parent.getWorldQuaternion(new Quaternion()).invert());
      const angle=axis.length()*blend;
      if(angle>.0001)b.quaternion.premultiply(new Quaternion().setFromAxisAngle(axis.normalize(),angle));
    }
    // Settle the hips beneath the guard, keeping the soles at the mixer height.
    if(root){
      restRoot.copy(root.position);
      const planted=blend*(1-MathUtils.smoothstep(speed,.16,1.4));
      if(planted>.001){
        const anchors=legs.map(([,,foot])=>foot.getWorldPosition(vec()));
        const shift=vec(.034*turn,-.047-.033*guard-.032*reach-.055*grip-.073*Math.abs(p.turn)-.064*p.low-.028*pressure,-.091*reach+.056*shock-.075*grip-.064*p.push)
          .multiplyScalar(planted*actor.scale.y).applyQuaternion(rotation);
        root.position.copy(root.parent.worldToLocal(root.getWorldPosition(vec()).add(shift)));
        legs.forEach(([thigh,knee,foot],i)=>{
          const sign=i?1:-1;
          // Step the outside foot across while the other foot carries the load.
          const sweep=!p.held&&p.turn*sign>0?Math.abs(p.turn):0;
          const offset=vec(sign*(.076+.096*sweep),.108*sweep,
            sign*.133-(.49+sign*.133)*sweep).applyQuaternion(rotation);
          reachLimb(thigh,knee,foot,anchors[i].addScaledVector(offset,planted),vec(sign*.21,0,-1).applyQuaternion(rotation));
        });
      }
    }
    bend(torso,-.09-.17*reach-.28*Math.abs(duck)+.24*p.back+.31*shock+.086*kick-.14*grip-.12*p.push-.18*p.low+.07*slip,turn,-.39*duck-.13*p.turn);
    bend(head,.07+.12*shock,-turn*.63,.16*duck);
    for(const {sign,bones} of arms){
      const [upper,lower,wrist]=bones;
      const rest=bones.map(b=>b.quaternion.clone());
      const neutral=wrist.getWorldQuaternion(new Quaternion());
      const ext=sign===hand?reach:0,load=sign===hand?wind:0;
      let x=mix(sign*(.195-.077*guard-.13*ext+.095*load),sign*.061+.043,armed)+.17*duck;
      let y=mix(1.33+.14*guard+(p.height-1.33)*ext-.08*load,1.425+.108*kick-reload*(sign<0?.46:.18),armed)-.17*Math.abs(duck);
      let z=mix(mix(-.32+.117*guard+.15*load+.053*sign,.285-p.distance,ext),-.57+.1*kick+.31*reload,armed);
      const arc=sign===hand?p.hook:0;
      const loose=(1-guard)*(1-ext)*(1-grip);
      y-=loose*(.136*weariness+.1*body.ribs);
      z+=loose*(.065*weariness+.095*body.ribs);
      if(sign===body.impactSide)y-=.085*shock;
      x-=sign*.17*p.strip;z-=.28*p.strip;y+=.076*p.strip;
      x+=sign*(.21*arc-.038*pressure+.033*slip);
      y+=(1-ext)*(.06*pressure+sign*.076*slip);
      z+=.09*arc-.04*slip;
      if(grip){
        x=mix(x,sign*(p.held?.265:.153)-p.turn*.14,grip);
        y=mix(y,p.height+.044*sign-.17*Math.abs(p.turn)+.05*p.push,grip);
        z=mix(z,(p.held?.385:.29)-p.distance-.103*p.push+.046*Math.abs(p.turn),grip);
      }
      const pole=vec(sign*(.43+.85*arc),-1+.75*arc,.26).applyQuaternion(rotation);
      reachLimb(upper,lower,wrist,actor.localToWorld(vec(x,y,z)),pole);
      const direction=vec(-sign*(.14+.42*arc),1-.46*ext-.89*armed-.56*grip,-.39-ext-armed-.6*grip).normalize();
      const swing=new Quaternion().setFromUnitVectors(vec(0,-1,0),direction);
      wrist.quaternion.copy(lower.getWorldQuaternion(new Quaternion()).invert()).multiply(rotation)
        .multiply(swing).multiply(rotation.clone().invert()).multiply(neutral);
      bones.forEach((b,i)=>b.quaternion.slerp(rest[i],1-blend));
    }
  }
  apply.restore=()=>{if(changed&&root)root.position.copy(restRoot);if(changed)for(const [b,q] of saved)b.quaternion.copy(q);changed=false;};
  apply.reset=()=>{blend=0;};
  return apply;
}

// Bring one hand to the ribs, then lower both hands toward the thighs.
function recoveryRig(actor){
  const arms=[-1,1].map(sign=>{
    const side=sign<0?'L':'R';
    const bones=['upperarm01','lowerarm01','wrist'].map(n=>actor.getObjectByName(n+side));
    return {sign,bones,base:bones.map(b=>b?.quaternion.clone()),w:0};
  }).filter(a=>a.bones.every(Boolean));
  let dirty=false;
  return {
    restore(){
      if(dirty)for(const a of arms)a.bones.forEach((b,i)=>b.quaternion.copy(a.base[i]));
      dirty=false;
    },
    reset(){for(const a of arms)a.w=0;},
    pose(body,dt){
      const rotation=actor.getWorldQuaternion(new Quaternion());
      for(const a of arms){
        a.bones.forEach((b,i)=>a.base[i].copy(b.quaternion));
        const guard=a.sign===body.ribSide?MathUtils.smoothstep(body.ribs,.06,.42):0;
        const tired=MathUtils.smoothstep(body.fatigue,.28,.96);
        a.w=MathUtils.damp(a.w,Math.max(guard,.76*tired),9,dt);
        if(a.w<.001)continue;
        const target=vec(a.sign*(.174-.044*guard),.80+.375*guard+.024*body.air,-.235-.045*guard);
        reachLimb(...a.bones,actor.localToWorld(target),vec(a.sign*.63,-.78,.44).applyQuaternion(rotation));
        const [upper,lower,wrist]=a.bones;
        const direction=vec(-a.sign*guard,-1+.97*guard,-.15-.14*guard).normalize();
        const arc=new Quaternion().setFromUnitVectors(vec(0,-1,0),direction);
        arc.premultiply(new Quaternion().setFromAxisAngle(direction,-a.sign*1.32*guard));
        const neutral=wrist.getWorldQuaternion(new Quaternion());
        wrist.quaternion.copy(lower.getWorldQuaternion(new Quaternion()).invert()).multiply(rotation)
          .multiply(arc).multiply(rotation.clone().invert()).multiply(neutral);
        a.bones.forEach((b,i)=>b.quaternion.slerp(a.base[i],1-a.w));
        dirty=true;
      }
    }
  };
}
