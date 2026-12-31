import * as T from '/three.module.js';
import {coast,skyReflection} from '/daylight.js';
// Add world-space capillary waves to the city's existing PBR water material.
export const waterClock={value:0};
// The same displaced normal drives the sky highlights and the reflected scene.
export const mirror={
  lagoonReflection:{value:null},mirrorMatrix:{value:new T.Matrix4()},hasMirror:{value:0},
};
function surfaceNoise(){
  const values=new Uint8Array(256*256*4);
  let seed=503;
  for(let i=0;i<values.length;i++) {
    seed=(seed*16807)%2147483647;
    values[i]=seed%256;
  }
  const map=new T.DataTexture(values,256,256);
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.needsUpdate=true;
  return map;
}
const ripples={value:surfaceNoise()};

export function createLagoonMirror(renderer,scene,camera) {
  const tiles=[],roads=[];
  scene.traverse(mesh=>{
    if(mesh.isMesh&&/tidal water/i.test(mesh.material.name)) tiles.push(mesh);
    if(mesh.isMesh&&/asphalt|weathered cement|exposed aggregate concrete|pavement/i.test(mesh.material.name))roads.push(mesh);
  });
  const view=new T.PerspectiveCamera();
  const target=new T.WebGLRenderTarget(512,288,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType});
  const forward=new T.Vector3(),clip=new T.Vector4(),q=new T.Vector4();
  const plane=new T.Plane(),projection=new T.Matrix4(),frustum=new T.Frustum();
  const up=new T.Vector3(0,1,0);
  const height=.025;
  let lastMirror=-Infinity;
  function idle(){
    // Keep the target through short camera turns, release it inland.
    if(target.width>1&&performance.now()-lastMirror>3000){
      mirror.lagoonReflection.value=null;
      target.setSize(1,1);
    }
  }
  return (enabled,street=false,resolution=512)=>{
    mirror.hasMirror.value=0;
    if(!tiles.length||!enabled||camera.position.y<height+.05) return idle();
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    if(!street&&!tiles.some(tile=>frustum.intersectsObject(tile)))return idle();
    lastMirror=performance.now();
    view.position.copy(camera.position);
    view.position.y=2*height-view.position.y;
    camera.getWorldDirection(forward).reflect(up);
    view.up.set(0,-1,0).applyQuaternion(camera.quaternion).reflect(up).negate();
    view.lookAt(forward.add(view.position));
    view.updateMatrixWorld();
    view.projectionMatrix.copy(camera.projectionMatrix);
    // Oblique near plane at the tide line clips terrain below the reflector.
    plane.set(up,-height).applyMatrix4(view.matrixWorldInverse);
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
    const m=view.projectionMatrix.elements;
    q.set((Math.sign(clip.x)+m[8])/m[0],(Math.sign(clip.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
    clip.multiplyScalar(2/clip.dot(q));
    m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w;
    view.projectionMatrixInverse.copy(view.projectionMatrix).invert();
    mirror.mirrorMatrix.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
    const oldTarget=renderer.getRenderTarget();
    // Do not sample a texture while it is attached to this framebuffer.
    mirror.lagoonReflection.value=null;
    const update=renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate=false;
    const visible=[...tiles,...roads].filter(tile=>tile.visible);
    visible.forEach(tile=>tile.visible=false);
    target.setSize(resolution,Math.min(960,Math.round(resolution/camera.aspect)));
    try {
      renderer.setRenderTarget(target);
      renderer.render(scene,view);
    } finally {
      renderer.shadowMap.autoUpdate=update;
      renderer.setRenderTarget(oldTarget);
      visible.forEach(tile=>tile.visible=true);
    }
    mirror.lagoonReflection.value=target.texture;
    mirror.hasMirror.value=1;
  };
}
export function animateWater(material) {
  material.color.set(0x31555a);
  material.roughness=.22;
  material.metalness=.06;
  material.normalMap=null;
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,coast,mirror,{ripples});
    shader.uniforms.lagoonTime=waterClock;
    shader.vertexShader='varying vec2 lagoonXZ;\n'+shader.vertexShader.replace(
      '#include <worldpos_vertex>',
      '#include <worldpos_vertex>\n lagoonXZ=(modelMatrix*vec4(transformed,1.0)).xz;',
    );
    shader.fragmentShader=`
      uniform float lagoonTime,sunlight,cloudCover,amber;
      uniform sampler2D ripples,lagoonReflection;
      uniform mat4 mirrorMatrix;
      uniform float hasMirror;
      uniform vec3 sunBearing;
      ${skyReflection}
      varying vec2 lagoonXZ;
      vec2 lagoonWave(vec2 p,vec2 dir,float scale,float travel) {
        float phase=dot(p,dir)*scale+lagoonTime*travel;
        return dir*cos(phase)*(1.0-smoothstep(0.12,2.2,length(fwidth(p))*scale));
      }
    `+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 waterP=lagoonXZ;
        waterP+=.12*sin(waterP.yx*vec2(1.52,2.09)+lagoonTime*.74);
        float bend=sin(dot(waterP,vec2(.082,-.064))+.19*lagoonTime);
        vec2 warped=waterP+vec2(bend,cos(waterP.x*.1+waterP.y*.07))*.66;
        warped+=.145*sin(waterP.yx*vec2(.31,.39)+lagoonTime*.53);
        float tide=sin(dot(warped,vec2(.21,.29))+.47*lagoonTime);
        tide+=.44*cos(dot(warped,vec2(.36,-.28))-.23*lagoonTime);
        diffuseColor.rgb*=1.0+tide*.13;
      `)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        vec2 wave=.071*lagoonWave(warped,vec2(.71,-.70),1.42,-1.22);
        wave+=.076*lagoonWave(warped,vec2(.80,.60),3.7,1.95);
        wave+=.073*lagoonWave(warped,vec2(-.49,.87),6.7,-2.38);
        wave+=.043*lagoonWave(waterP,vec2(.28,-.96),13.4,3.59);
        wave+=.029*lagoonWave(waterP,vec2(.97,-.24),23.9,-4.26);
        vec2 capillary=texture2D(ripples,warped*vec2(.021,.054)+lagoonTime*vec2(.013,.022)).rg-.5;
        capillary+=texture2D(ripples,waterP.yx*vec2(.182,.093)-lagoonTime*vec2(.043,.015)).ba-.5;
        // Wind ripples run across the longer swell. Keep them off the
        // horizon where one pixel spans too much water for specular detail.
        vec2 windUV=mat2(.74,.67,-.67,.74)*warped;
        vec2 current=texture2D(ripples,windUV*vec2(.008,.042)+vec2(-.002,.005)*lagoonTime).ra-.5;
        float chop=1.-smoothstep(.04,.76,length(fwidth(lagoonXZ)));
        wave=wave*(.87+.26*current.r)+(.18+.1*chop)*capillary;
        wave+=current*(.12+.16*chop);
        wave+=.024*lagoonWave(windUV+capillary*.08,vec2(.43,.9),39.,-5.31);
        float crest=smoothstep(.23,.46,length(wave))*(.31+.69*chop);
        wave*=1.07+cloudCover*.8;
        normal=normalize(normal+mat3(viewMatrix)*vec3(wave.x,0.0,wave.y));
      `)
      .replace('#include <opaque_fragment>',`
        float grazing=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.4);
        vec3 reflected=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
        float glint=clamp(dot(normalize(reflected),sunBearing),0.,1.);
        vec3 sky=coastalReflection(reflected);
        if(hasMirror>.5){
          vec4 proj=mirrorMatrix*vec4(lagoonXZ.x,.025,lagoonXZ.y,1.);
          vec2 coord=.5+proj.xy/proj.w*.5;
          vec2 offset=(mat3(viewMatrix)*vec3(wave.x,.0,wave.y)).xy;
          offset.y+=wave.y;
          coord+=offset*vec2(.055,.142);
          vec2 margin=min(coord,1.-coord);
          vec3 reflectedCity=texture2D(lagoonReflection,clamp(coord,.001,.999)).rgb;
          sky=mix(sky,reflectedCity,smoothstep(.0,.076,min(margin.x,margin.y))*.91);
        }
        vec3 waterTint=mix(vec3(.009,.054,.064),vec3(.033,.145,.132),tide*.28+.46+current.x*.31);
        vec3 scatter=vec3(.14,.26,.23)*crest*(.42+.58*glint);
        waterTint+=scatter;
        outgoingLight=mix(outgoingLight*.49+waterTint*sunlight,sky,.095+.60*grazing);
        float spark=pow(glint,640.)*(4.1+3.*chop)+pow(glint,58.)*.34;
        outgoingLight+=sunlight*crest*vec3(.098,.138,.146)*(.35+cloudCover);
        outgoingLight+=mix(vec3(1.,.91,.72),vec3(1.,.51,.19),amber)*spark*(1.-cloudCover)*sunlight;
        outgoingLight+=vec3(.54,.72,1.)*lunar*.83*pow(clamp(-dot(reflected,sunBearing),0.,1.),480.);
        #include <opaque_fragment>
      `);
  };
  material.customProgramCacheKey=()=> 'marina-ripples';
}
