import {skinField} from './skin-field.js';
import {Bone,BufferGeometry,Float32BufferAttribute,Matrix4,MeshStandardMaterial,Skeleton,SkinnedMesh,Uint16BufferAttribute,Vector3,MathUtils,Color} from '/three.module.js';

// Measurements are in the shared wrist frame, in millimetres. Local +Y
// points out along the fingers, +Z to the thumb. X mirrors across the body.
// Length, breadth, wrist thickness, sampled diffuse colour at the hand.
const fit=[
  [1.02,1,.98,0x925e42],[.95,.94,.97,0x9d6246],[.95,.98,1,0x905937],
  [1,.98,1,0x88563a],[1.01,1,.99,0x784f39],[.97,.95,.97,0x915b40],
  [.93,.93,.94,0x82563c],[1.02,1.03,1.05,0x855538],[.99,1,.99,0x7e5136],
  [.96,.95,.96,0x693e21],[1.04,1.06,1.11,0x87583f],[1,.98,.91,0x714731],[1,1,.92,0x66412c]
];
// CMC / MCP / IP on the thumb, MCP / PIP / DIP elsewhere.
export const digits=[
  ['thumb',6,28,19,36,28,24,12.7],
  ['index',0,93,31,42,25,21,10.4],
  ['middle',-1,97,10,45,28,22,10.8],
  ['ring',0,92,-11,42,26,21,10.1],
  ['little',3,83,-30,34,20,18,9.1]
];
const smooth=MathUtils.smoothstep;

// All instances share the original scanned forearm. Cut away the fused
// fingers, taper the wrist seam into the new palm and keep the original
// vertex order so that the compressed LOD index streams still match.
export function trimScan(mesh,id,packed){
  const g=mesh.geometry,sk=mesh.skeleton;
  const {position,skinWeight,skinIndex}=g.attributes;
  const [,width,thick]=dimensions(id);
  const cut=new Uint8Array(position.count);
  const p=new Vector3(),q=new Vector3(),n=new Vector3();
  for(const side of ['L','R']){
    const j=sk.bones.findIndex(b=>b.name==='wrist'+side);
    const matrix=new Matrix4().multiplyMatrices(sk.boneInverses[j],mesh.bindMatrix);
    const inv=matrix.clone().invert();
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i);
      q.copy(p).applyMatrix4(matrix);
      if(q.y<-.049||q.y>.32||Math.abs(q.x)>.18||Math.abs(q.z)>.18)continue;
      if(q.y>.020)cut[i]=1;
      else {
        // Blend the original circumference under the wrist, avoiding a
        // hard circular cut when the wrist flexes or the arm pronates.
        const w=smooth(q.y,-.049,.008);
        // Reserve the low seven bits of the existing tissue attribute
        // for a transition between the two skin materials.
        const fade=smooth(q.y,-.045,-.008);
        if(fade){
          packed[i*4+3]=Math.round(127*fade);
          n.set(q.x/(.022*thick)**2,0,q.z/(.031*width)**2).transformDirection(inv);
          p.fromBufferAttribute(g.attributes.normal,i).lerp(n,fade).normalize();
          g.attributes.normal.setXYZ(i,p.x,p.y,p.z);
        }
        const radial=Math.hypot(q.x/(.022*thick),q.z/(.031*width));
        const factor=MathUtils.lerp(1,(1.02-.34*smooth(q.y,-.008,.017))/Math.max(.83,radial),w);
        q.x*=factor;q.z*=factor;
        p.copy(q).applyMatrix4(inv);
        position.setXYZ(i,p.x,p.y,p.z);
        if(q.y>-.012){
          skinIndex.setXYZW(i,j,0,0,0);skinWeight.setXYZW(i,1,0,0,0);
        }
      }
    }
  }
  g.userData.trimHands=indices=>{
    for(let k=0;k<indices.length;k+=3){
      if(cut[indices[k]]||cut[indices[k+1]]||cut[indices[k+2]])indices[k+1]=indices[k+2]=indices[k];
    }
  };
  g.userData.trimHands(g.index.array);
}

function surface(profile,compact){
  const [length,breadth,thickness,swatch]=fit[profile];
  const base=new Color(swatch);
  const position=[],color=[],bone=[],weight=[],faces=[],nails=[];
  const steps=compact?6:14,pi=Math.PI;
  for(let side=0;side<2;side++){
    const mirror=side?-1:1,root=16*side;
    function vertex(x,y,z,tone,nail,a,b=0,t=0){
      position.push(mirror*x*.001,y*.001,z*.001);
      nails.push(nail);
      const light=1.29*tone*(1+.022*Math.sin(5.76*x+.94*y)*Math.cos(3.42*z-.86*x));
      color.push(base.r*light+nail*.245,base.g*light+nail*.163,base.b*light+nail*.146);
      bone.push(root+a,root+b,0,0);weight.push(1-t,t,0,0);
    }
    function ring(first,n,loop){
      const k=position.length/3;
      for(let i=0;i<n;i++)loop(2*pi*i/n);
      if(first)return;
      for(let i=0;i<n;i++){
        const a=k+i,b=k+(i+1)%n;
        if(side)faces.push(a-n,b-n,b,b,a,a-n);
        else faces.push(a-n,a,b,b,b-n,a-n);
      }
    }
    // Palm cross sections include the wrist, thenar pad and the arch
    // across the knuckles. The narrowing last rings form the finger webs.
    const rows=[
      [-23,17,21,0],[-12,21,29,0],[0,22,31,0],[12,22,34,0],[28,21,38,2],
      [41,19,42,2],[53,17,43,1],[64,16,43,0],[75,15,42,0],
      [84,15,42,0],[92,14,41,-1],[99,12,39,-1],[105,7,36,-2],[108,.15,.15,-2]
    ];
    for(const [i,[along,rx,rz,cx]] of rows.entries()){
      if(compact&&[1,3,5,7,9,11].includes(i))continue;
      ring(i===0,compact?10:40,angle=>{
        const c=Math.cos(angle),s=Math.sin(angle);
        const z=Math.sign(s)*Math.abs(s)**.76*rz*breadth;
        const far=smooth(along,41,99);
        const thenar=Math.exp(-(((along-39)/23)**2+((z-20)/18)**2));
        const y=along*length-far*(.005*z*z+Math.max(0,-z)*.23);
        const tendon=Math.cos((z/breadth-10)*.302/(.72+.28*far));
        const ridge=tendon*far*(.66+.68*Math.exp(-(((along-92)/9)**2)));
        const hollow=2.4*Math.exp(-(((along-55)/20)**2+((z+6)/15)**2));
        const x=(cx+rx*thickness*Math.sign(c)*Math.abs(c)**.8)+
          Math.max(0,c)*(8*thenar-3*far-hollow)+far*z*z*.0035-Math.max(0,-c)*ridge*2.1;
        const band=Math.exp(-(((along-69-z*.17)/2.8)**2));
        vertex(x,y,z,1+.13*c-.065*ridge-.13*band+.055*tendon*far,0,0);
      });
    }
    for(let f=0;f<digits.length;f++){
      const [,x,y,z,l1,l2,l3,r]=digits[f];
      const end=(l1+l2+l3)*length,pip=l1*length,dip=(l1+l2)*length;
      const radius=r*breadth;
      const start=1+3*f;
      const rings=compact?[-.84*radius,0,pip-4,pip+4,dip,end-radius,end-3,end]:
        [-.92*radius,-.6*radius,0,6,pip*.49,pip-6,pip-2,pip,pip+2,pip+5,
          (dip+pip)*.5,dip-4,dip-1.6,dip,dip+2.5,dip+5,end-radius,end-5,end-2,end-.5,end];
      for(const [ri,h] of rings.entries()){
        const tip=Math.min(radius*.81,(end-dip)*.46);
        const cap=Math.sqrt(Math.max(.0001,1-(Math.max(0,h-end+tip)/tip)**2));
        const joint=Math.min(Math.abs(pip-h),Math.abs(dip-h));
        const part=h<(pip+dip)*.5?0:1;
        const baseJoint=h<.4*pip;
        const blend=baseJoint?smooth(h,-radius*.78,radius*.82):smooth(h-(part?dip:pip),-7,7);
        ring(ri===0,steps,angle=>{
          const c=Math.cos(angle),s=Math.sin(angle);
          const bed=smooth(h,end-l3*.87,end-l3*.71)*(1-smooth(h,end-2,end));
          const nail=smooth(-c,.41,.75)*bed;
          const crease=Math.exp(-((joint/1.95)**2));
          const pad=(1-smooth(h,-radius,.4))*-.31+.095*Math.exp(-((joint/4)**2))+
            .09*bed*Math.max(0,c)-.053*crease*Math.max(0,c);
          const rad=radius*cap*(1-.21*smooth(h,0,end)+pad);
          const dx=rad*c*(1-.075*nail)-nail*1.08;
          const red=1+.085*c-.21*crease-.055*Math.cos(h*.7)*Math.exp(-((joint/5)**2));
          vertex(x*thickness+dx,y*length+h,z*breadth+s*rad*.96,red,nail,
            baseJoint?0:start+part,baseJoint?start:start+part+1,blend);
        });
      }
    }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(position,3));
  g.setAttribute('color',new Float32BufferAttribute(color,3));
  g.setAttribute('skinIndex',new Uint16BufferAttribute(bone,4));
  g.setAttribute('skinWeight',new Float32BufferAttribute(weight,4));
  g.setAttribute('nail',new Float32BufferAttribute(nails,1));
  g.setIndex(faces);g.computeVertexNormals();
  return g;
}

// One draw call for both hands. Joint inverses use wrist space, so the
// original arm, IK targets and the animation clips can remain untouched.
export function fitHands(actor,profile){
  const [length,breadth,thickness]=fit[profile];
  const bones=[],inverse=[];
  for(const side of ['L','R']){
    const wrist=actor.getObjectByName('wrist'+side);
    bones.push(wrist);inverse.push(new Matrix4());
    for(const [name,x,y,z,a,b] of digits){
      let parent=wrist;
      const base=new Vector3();
      for(let k=0;k<3;k++){
        const joint=new Bone();
        joint.name=name+(k+1)+side;
        if(k)joint.position.y=(k===1?a:b)*.001*length;
        else joint.position.set((side==='L'?1:-1)*x*thickness*.001,y*length*.001,z*breadth*.001);
        parent.add(joint);
        parent=joint;
        base.add(joint.position);
        bones.push(joint);inverse.push(new Matrix4().makeTranslation(-base.x,-base.y,-base.z));
      }
    }
  }
  const detail=surface(profile,false),low=surface(profile,true);
  const levels=[detail,low,low];
  detail.userData.detailLevels=low.userData.detailLevels=()=>levels;
  const mat=new MeshStandardMaterial({vertexColors:true,roughness:.61});
  mat.name='Articulated hands';
  mat.customProgramCacheKey=()=>'hand-skin-134';
  mat.onBeforeCompile=function(shader){
    shader.uniforms.skinMoisture=this.userData.skinMoisture;
    shader.uniforms.handTexture=skinField;
    shader.vertexShader='attribute float nail; varying vec4 handPatch;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      handPatch=vec4(position,nail);
    `);
    shader.fragmentShader='varying vec4 handPatch; uniform sampler2D handTexture; uniform vec4 skinMoisture;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 uvHand=handPatch.yz*20.+handPatch.xx*vec2(7.3,12.8);
      vec4 pore=texture2D(handTexture,uvHand);
      float polish=smoothstep(.28,.77,handPatch.w);
      float textureWeight=(1.-polish)*(1.-smoothstep(.07,.21,length(fwidth(uvHand))));
      float grain=fract(sin(dot(floor(uvHand*195.),vec2(34.6,71.8)))*12564.82)-.5;
      // Separate the curved nail bed from the matte skin with a narrow
      // darker cuticle and a lighter centre.
      float border=smoothstep(.035,.33,handPatch.w)*(1.-smoothstep(.33,.66,handPatch.w));
      diffuseColor.rgb*=1.-.19*border;
      diffuseColor.rgb+=polish*vec3(.10,.056,.05);
      diffuseColor.rgb*=1.+textureWeight*(.13*grain+.48*(pore.b-.5)-.36*(pore.a-.25));
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      normal=normalize(normal+textureWeight*vec3((pore.rg-.5)*.19,grain*.036));
      float waterFilm=max(skinMoisture.z,skinMoisture.w*.36);
      roughnessFactor=mix(roughnessFactor,.32,polish)*(1.-.46*waterFilm);
      diffuseColor.rgb*=1.-.083*waterFilm;
    `);
  };
  const hands=new SkinnedMesh(detail,mat);
  hands.name='Hands';
  hands.bind(new Skeleton(bones,inverse),new Matrix4());
  hands.frustumCulled=false;
  actor.add(hands);
}
export function dimensions(profile){return fit[profile]}
