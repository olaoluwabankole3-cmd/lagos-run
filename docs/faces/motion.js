import * as T from '/three.module.js';
import {gaitSpeed} from '/locomotion.mjs';
import {exchange,facialRig} from '/face.mjs';

// Move the actor through the world, letting the actual game solver keep its
// world-space contacts. Only the camera and soft shadow follow the body.
export function motionStage(scene){
  const floor=new T.Group();
  scene.add(floor);
  floor.visible=false;
  const track=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{travel:{value:0}},
    vertexShader:`
      varying vec2 ground;
      void main(){
        ground=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 ground;
      uniform float travel;
      void main(){
        vec2 p=2.*(ground+vec2(0.,travel));
        vec2 line=abs(fract(p-.5)-.5)/max(fwidth(p),vec2(.001));
        float grid=1.-smoothstep(.15,1.1,min(line.x,line.y));
        float fade=1.-smoothstep(.2,5.5,length(ground));
        gl_FragColor=vec4(mix(vec3(.09,.135,.13),vec3(.35,.46,.43),grid*.44),fade*.86);
      }`
  }));
  track.rotation.x=-Math.PI/2;
  floor.add(track);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d'),ink=ctx.createRadialGradient(48,48,0,48,48,48);
  ink.addColorStop(0,'#000');ink.addColorStop(.46,'#0008');ink.addColorStop(1,'#0000');
  ctx.fillStyle=ink;ctx.fillRect(0,0,96,96);
  const map=new T.CanvasTexture(canvas);
  function shadow(x,z,opacity){
    const patch=new T.Mesh(new T.PlaneGeometry(x,z),new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false}));
    patch.rotation.x=-Math.PI/2;patch.renderOrder=1;floor.add(patch);
    return patch;
  }
  shadow(1.45,1.75,.58);
  const feet=[shadow(.35,.58,.87),shadow(.35,.58,.87)];
  const guest=new T.Group(),eyes=new T.Group();
  eyes.name='head';eyes.position.y=1.66;guest.add(eyes);
  guest.rotation.y=Math.PI;guest.userData.face=facialRig();
  let actor,bones,gesture,action='Walk',speed=0;
  const pt=new T.Vector3();
  function cue(){
    guest.position.z=actor.position.z-1.85;
    const wave=action==='Wave';
    gesture=exchange(actor,guest,wave?'Hey! Good to see you again.':'Follow the road to the bridge.','Trusted',wave?'greeting':'');
  }
  function select(next){
    action=next;
    gesture?.stop();gesture=null;
    if(actor&&['Wave','Point'].includes(action))cue();
  }
  return {
    select,
    get action(){return action},
    set(model){
      gesture?.stop();gesture=null;
      actor=model;floor.visible=!!model;
      if(!actor)return;
      bones=['footL','footR'].map(name=>actor.getObjectByName(name));
      speed=gaitSpeed[action]||0;
      actor.userData.animate(0,speed,0,speed?action:'Idle',0,true);
      select(action);
    },
    tick(camera,time,dt,yaw){
      if(dt){
        gesture?.tick(dt);
        if(gesture&&gesture.track.time>=gesture.track.duration)cue();
        speed=T.MathUtils.damp(speed,gaitSpeed[action]||0,13,dt);
        if(speed<.025)speed=0;
        actor.position.z-=speed*dt;
        const motion=gaitSpeed[action]?action:action==='Crouch'?action:'Idle';
        actor.userData.animate(time,speed,dt,motion);
      }
      const z=floor.position.z=actor.position.z;
      track.material.uniforms.travel.value=-z%.5;
      feet.forEach((patch,i)=>{
        bones[i].getWorldPosition(pt);
        patch.position.set(pt.x,.002,pt.z-z-.054);
        patch.material.opacity=.85*(1-T.MathUtils.smoothstep(pt.y,.09,.27));
      });
      const d=5.17*Math.max(1,.8/camera.aspect);
      camera.position.set(Math.sin(yaw)*d,1.24,z-Math.cos(yaw)*d);
      camera.lookAt(0,.945,z);
    }
  };
}
