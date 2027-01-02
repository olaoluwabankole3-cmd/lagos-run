// Metres per second. Keep headings continuous at weather transitions.
export const wind={rain:0,flow:{value:[1,0]},clock:{value:0},contact:{value:[0,0,0,0]},wet:{value:0}};
export function setBreeze(time,rain,wetness,pos,radius){
  const a=-.36+.38*Math.sin(time*.092)+.18*Math.sin(time*.41);
  const strength=(1.65+2.55*rain)*(.91+.24*Math.sin(.69*time)+.13*Math.sin(1.37*time));
  const v=wind.flow.value;
  v[0]=Math.cos(a)*strength;v[1]=Math.sin(a)*strength;
  wind.rain=rain;wind.clock.value=time;wind.wet.value=wetness;
  const p=wind.contact.value;
  p[0]=pos.x;p[1]=pos.z;p[2]=pos.y;p[3]=radius;
}
export function gust(x,z,t){
  return .84+.27*Math.sin(.17*x-.063*z-1.84*t)+.11*Math.sin(.47*x+.34*z-3.6*t);
}
export const field=`
uniform vec2 coastalWind;
uniform float gustTime;
float gustAt(vec2 q){
  return .84+.27*sin(dot(q,vec2(.17,-.063))-1.84*gustTime)
            +.11*sin(dot(q,vec2(.47,.34))-3.6*gustTime);
}`;
export function breezeShader(shader){
  shader.uniforms.coastalWind=wind.flow;
  shader.uniforms.gustTime=wind.clock;
  shader.vertexShader=field+'\n'+shader.vertexShader;
}
export function sway(material,canopy=false){
  material.customProgramCacheKey=()=>canopy?'crown-wind':'palm-wind';
  material.onBeforeCompile=shader=>{
    breezeShader(shader);
    shader.uniforms.brush=wind.contact;
    shader.vertexShader='attribute float grassWeight; uniform vec4 brush;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      mat4 basis=modelMatrix*instanceMatrix;
      vec3 anchored=(basis*vec4(position,1.)).xyz;
      vec2 flow=coastalWind*gustAt(anchored.xz);
      vec3 bend=vec3(0.);
      ${canopy?`
      bend.xz=flow*.067;
      bend.y=.038*sin(gustTime*3.8+anchored.x);
      `:`
      float stem=smoothstep(.72,6.,position.y);
      float endWeight=smoothstep(.26,3.4,length(position.xz-vec2(.56,-.144)));
      float leaf=step(2.,position.y)*endWeight;
      float ripple=sin(gustTime*4.1-anchored.x*2.4+anchored.z*1.9);
      bend.xz=flow*(.036*stem+.067*leaf);
      bend.y=leaf*length(flow)*(.055*ripple-.024);
      // The planter and roots stay fixed. Long blades press away from feet.
      float blade=grassWeight*smoothstep(.70,1.17,position.y)*(1.-smoothstep(1.22,1.6,position.y));
      vec2 gap=anchored.xz-brush.xy;
      float push=(1.-smoothstep(.0,max(.01,brush.w),length(gap)))*step(abs(brush.z-anchored.y),1.6);
      bend.xz+=blade*(flow*(.036+.009*ripple)+gap/max(.1,length(gap))*.24*push);
      bend.y-=blade*(.16*push+.004*dot(flow,flow));
      `}
      // Project world-space displacement back through the rotated instance.
      transformed+=vec3(dot(bend,basis[0].xyz)/dot(basis[0].xyz,basis[0].xyz),
                        dot(bend,basis[1].xyz)/dot(basis[1].xyz,basis[1].xyz),
                        dot(bend,basis[2].xyz)/dot(basis[2].xyz,basis[2].xyz));
    `);
  };
  return material;
}
export function flutter(shader,mask,damp){
  breezeShader(shader);
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
    float loose=${mask};
    if(loose>.001){
      vec3 point=(modelMatrix*vec4(transformed,1.)).xyz;
      float seam=sin(position.y*38.+position.x*15.-gustTime*7.4);
      vec2 tug=coastalWind*gustAt(point.xz)*loose*(1.-.68*${damp});
      vec3 delta=vec3(tug.x,.32*seam*length(tug),tug.y)*(.0038+.0018*seam);
      transformed+=vec3(dot(delta,modelMatrix[0].xyz),dot(delta,modelMatrix[1].xyz),dot(delta,modelMatrix[2].xyz))
        /max(.001,dot(modelMatrix[0].xyz,modelMatrix[0].xyz));
    }
    #include <project_vertex>
  `);
}
export function dustLevel(speed,slip,hand,wet){
  const dry=Math.max(0,1-3.3*wet);
  return dry*dry*Math.min(1,Math.max(0,(Math.abs(speed)-3)/10))*
    Math.min(1,.12+Math.abs(slip)*.22+Number(hand)*.67);
}

const responses={
  leaf:{bounce:.04,slide:.32,drag:2.6,gravity:3.2},
  wood:{bounce:.31,slide:.59,drag:.26,gravity:9.81},
  glass:{bounce:.23,slide:.77,drag:.36,gravity:9.81},
  metal:{bounce:.43,slide:.72,drag:.09,gravity:9.81},
  masonry:{bounce:.18,slide:.46,drag:.04,gravity:9.81}
};
export function fragmentResponse(kind){
  return responses[kind==='vehicle'?'metal':kind==='tree'?'wood':kind]??responses.masonry;
}
