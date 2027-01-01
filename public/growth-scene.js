import {buildingFinish} from './realism.js';
import {onDuty} from './business.mjs';
import {hold} from './credit.mjs';
import {properties,account,valuation,money} from './property.mjs';
import {linkX,centerX,suiteX,shoreZ} from './quay.mjs';
import * as T from '/three.module.js';
import {projects,phase,hours,capacity} from './city-growth.mjs';
import {shift} from './public-works.mjs';
import {makeContactShadow} from './city.js';
import {uniform} from './uniform.js';
import {face,walk} from './fire-service.js';
import {reachFor} from './lead-character.js';

const ink=0x192b31,cream=0xffeac3,paint=0xf4f2dc,glass=0x284351,green=0x096657,
  cement=0xa9957e,iron=0x5b6668,brick=0xb64e2b,wood=0x9e5733,yellow=0xffb317;
const cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(.5,.5,1,16);
const finish=buildingFinish(new T.MeshStandardMaterial({roughness:.78}));
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
}
// One draw per primitive per independently changing section, regardless of
// the number of bricks, panels, scaffold braces or loaves on a shelf.
function kit(parent,...at){
  const root=group(parent,...at),parts=new Map(),dummy=new T.Object3D();
  function b(x,y,z,w,h,d,color,geo=cube,q){
    if(!parts.has(geo))parts.set(geo,[]);
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
    if(q)dummy.quaternion.copy(q);else dummy.rotation.set(0,0,0);
    dummy.updateMatrix();parts.get(geo).push([dummy.matrix.clone(),color]);
  }
  function rod(x,y,z,u,v,w,r,c){
    const delta=new T.Vector3(u-x,v-y,w-z);
    const h=delta.length();
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    b((x+u)/2,(y+v)/2,(z+w)/2,r,h,r,c,cube,q);
  }
  function seal(){
    for(const [geometry,list] of parts){
      const m=new T.InstancedMesh(geometry,finish,list.length);
      list.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(color))});
      m.castShadow=true;m.receiveShadow=true;root.add(m);
    }
    parts.clear();return root;
  }
  return {b,rod,seal,root};
}
function sign(g,x,y,z,w,h,title,sub,bg,fg='#fff4d4',turn=0){
  const cv=document.createElement('canvas');cv.width=768;cv.height=192;
  const c=cv.getContext('2d');
  c.fillStyle=bg;c.fillRect(0,0,768,192);c.fillStyle=fg;c.strokeStyle=fg;
  c.lineWidth=3;c.strokeRect(8,8,752,176);
  c.textAlign='center';c.font='900 82px Arial';c.fillText(title,384,102,701);
  c.font='bold 34px Arial';c.fillText(sub,384,158,702);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.67,emissiveMap:map,emissive:0x444444}));
  label.position.set(x,y,z);label.rotation.y=Math.PI+turn;g.add(label);
  return label;
}
function hoist(parent){
  const tower=kit(parent,-9.08,0,1.32),{b,rod}=tower;
  tower.root.rotation.y=-1.126;
  b(0,.21,0,2.09,.42,2.09,cement);
  for(const i of [-1,1])for(const j of [-1,1]){
    b(i*.65,9.8,j*.65,.133,19.6,.133,yellow);
    for(let h=0;h<18;h+=2){
      rod(i*.65,h,j*.65,-i*.65,h+2,j*.65,.066,yellow);
      rod(i*.65,h,j*.65,i*.65,h+2,-j*.65,.066,yellow);
    }
  }
  b(0,18.65,0,2.27,.6,2.27,ink,drum);
  b(0,20.5,0,.27,3.7,.28,yellow);
  b(0,19.1,-3,1.3,.14,19,yellow);b(0,20.11,-3,.13,.14,19,yellow);
  for(let z=-12.5;z<6.5;z++)for(const i of [-1,1])
    rod(i*.59,19.1,z,0,20.11,z+.5,.075,yellow);
  for(const z of [-11,5.7])rod(0,22.29,0,0,20.12,z,.055,iron);
  b(0,18.42,5.21,1.71,1.27,2.42,cement);b(1.01,19.05,-1.18,1.15,1.31,1.54,glass);
  b(1.01,19.77,-1.18,1.23,.17,1.63,yellow);
  const root=tower.seal(),load=kit(root,0,.1,-5.56);
  load.b(0,.096,0,1.62,.17,1.22,wood);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)load.b(i*.39-.585,.31+.25*j,0,.37,.237,1.12,brick);
  for(const i of [-1,1])load.rod(.74*i,0,0,0,1.93,0,.047,ink);
  const pallet=load.seal(),line=kit(root,0,0,-5.56);
  line.b(0,0,0,.044,1,.044,ink);const rope=line.seal();
  return (t,working,limit)=>{
    root.visible=limit>0;
    const lift=working?T.MathUtils.smoothstep(.5-.5*Math.cos(t*.32),.08,.92)*limit:0;
    pallet.position.y=.18+lift;
    const bottom=pallet.position.y+1.9;
    rope.position.y=(bottom+19)/2;rope.scale.y=19-bottom;
  };
}
function yard(parent,p){
  const site=kit(parent),{b,rod,root}=site;
  for(let i=-40;i<=40;i++){
    const x=i*.194;
    if(Math.abs(x)<1.63)continue;
    b(x,1.04,-.03,.196,2.08,.08,i%2?0x125a52:0x186b5e);
    b(x,1.08,-.08,.033,2.02,.045,0x397669);
  }
  for(const side of [-1,1]){
    b(side*7.9,1,11,.18,2,22,green);
    for(let x=1.61;x<=8;x+=1.55)b(x*side,1.14,-.133,.1,2.28,.12,iron);
    b(side*4.74,.18,-.146,6.38,.3,.05,ink);
    for(let i=0;i<14;i++)rod(side*(1.58+i*.45),.042,-.182,side*(1.78+i*.45),.32,-.182,.15,yellow);
  }
  for(const h of [.1,2.02])b(0,h,.02,3.15,.13,.093,ink);
  for(const i of [-1,1])rod(0,.11,-.01,i*1.5,1.99,-.01,.082,iron);
  // Keep a marked exclusion zone under the crane hook on the street side.
  for(const z of [-2.18,-.36])for(const x of [-5.35,-2.8]){
    b(x,.04,z,.38,.08,.38,ink);
    for(let j=0;j<4;j++)b(x,.16+.15*j,z,.3-j*.058,.154,.3-j*.058,j===2?paint:0xe1501a,drum);
  }
  for(const i of [-1,1]){
    b(-4.08,.37+i*.16,-2.17,2.65,.105,.07,cream);
    for(let j=0;j<6;j++)b(-5.16+j*.43,.37+i*.16,-2.17,.21,.105,.083,0xb82114);
  }
  for(let x=-1.48;x<=1.5;x+=.19)b(x,1,-.06,.048,1.99,.043,iron);
  b(0,1.07,-.12,3.2,.1,.08,yellow);
  sign(root,4.63,1.29,-.218,4.93,1.23,p.i?'STADIUM SPORTS':'SABO BAKEHOUSE',p.town.toUpperCase()+'    /    NEW BRANCH','#133637');
  sign(root,-4.85,1.24,-.218,3.87,.97,'HARD HAT AREA','SITE ACCESS   •   STAFF ONLY','#fdb32e','#151e23');
  for(let j=0;j<2;j++)for(let i=0;i<5;i++)for(let n=0;n<4;n++)
    b(j*2.1+2.3+i*.38,.13+n*.273,1.82,.37,.255,1.01,0x877869);
  for(const x of [-6.8,-1.5,1.5,6.8])for(const z of [1,11,20]){
    b(x,.28,z,1.23,.56,1.25,cement);
    for(const i of [-1,1])for(const j of [-1,1])b(x+i*.17,1.62,z+j*.17,.038,2.58,.038,0x774428);
  }
  const fence=site.seal(),scaf=kit(root);
  for(let k=0;k<5;k++){
    const x=1.47+k*1.55;
    for(const z of [-.54,.35])scaf.b(x,6.07,z,.055,12.14,.055,iron);
    if(k===4)continue;
    for(let i=0;i<5;i++){
      scaf.rod(x,.23+i*2.25,-.54,x+1.55,2.48+i*2.25,-.54,.05,iron);
      scaf.b(x+.775,2.27+i*2.25,-.11,1.55,.084,.89,wood);
      scaf.b(x+.775,3.06+i*2.25,-.54,1.55,.051,.05,yellow);
    }
  }
  const scaffold=scaf.seal(),lift=hoist(root);
  return (n,t,working)=>{
    fence.visible=n<4;scaffold.visible=n>0&&n<4;
    if(n<4)lift(t,working,[2.4,6.2,10.8,0][n]);
  };
}
function architecture(parent,p){
  const accent=p.i?0x164776:0xa94a2c,edge=p.i?0x34b6bd:0xf5b640;
  const frame=kit(parent),shell=kit(parent),front=kit(parent),upgrade=kit(parent),roof=kit(parent);
  const storeys=p.i?4:3;
  frame.b(0,.035,11,15.97,.07,22,cement);
  for(let k=0;k<storeys;k++){
    const base=k?4.15+(k-1)*3.43:0,h=k?3.43:4.15;
    for(const x of [-7.73,-3.96,3.96,7.73])for(const z of [.34,7.1,14.45,21.61]){
      frame.b(x,base+h/2,z,.4,h,.44,cement);
    }
    frame.b(0,base+h,11,16.18,.275,22.39,cement);
    shell.b(0,base+h/2,21.76,15.85,h,.42,brick);
    for(const side of [-1,1]){
      shell.b(7.73*side,base+h/2,11,.39,h,21.6,cream);
      for(const z of [3,8,13,18]){
        shell.b(7.97*side,base+h*.57,z,.08,1.57,3.52,glass);
        shell.b(8.03*side,base+h*.57,z,.084,1.59,.093,paint);
        shell.b(8.05*side,base+h*.57+.86,z,.35,.13,3.67,cement);
      }
    }
    if(!k)continue;
    const y=base+h/2;
    shell.b(0,y,.37,15.91,h,.38,p.i?ink:brick);
    for(let j=0;j<4;j++){
      const x=-5.84+j*3.9;
      front.b(x,y,.09,3.31,2.38,.19,p.i?0x315268:glass);
      for(const dx of [-1.61,0,1.61])front.b(x+dx,y,-.041,.074,2.45,.1,cream);
      front.b(x,y+.68,-.043,3.31,.062,.08,cream);
      if(!p.i){
        front.b(x,y-1.23,-.36,3.78,.19,1.42,cream);
        front.b(x,y-.23,-.98,3.76,.077,.073,ink);
        for(let f=-8;f<=8;f++)front.b(x+f*.226,y-.72,-.98,.03,.96,.03,ink);
        front.b(x+1.15,y-.87,-.48,.93,.55,.55,0xd6d1b1);
        for(let f=0;f<5;f++)front.b(x+1.15,y-1.02+f*.077,-.766,.72,.024,.019,iron);
      }else for(const i of [-1,1])front.b(x+i*1.77,y,-.25,.17,3.43,.62,edge);
    }
    front.b(0,base+h,-.24,16.21,.24,p.i?1.24:.61,paint);
  }
  const high=4.15+(storeys-1)*3.43;
  front.b(0,high+.25,11,16.43,.48,22.41,accent);
  for(const x of [-5.7,-3.12]){
    front.b(x,high+1.53,4.4,2.18,2.19,2.18,ink,drum);
    for(let j=0;j<5;j++)front.b(x,high+.76+j*.39,4.4,2.26,.063,2.26,0x30434a,drum);
  }
  for(const side of [-1,1]){
    const pane=new T.Mesh(cube,new T.MeshStandardMaterial({
      color:0x709eb4,transparent:true,opacity:.35,metalness:.3,roughness:.21,depthWrite:false
    }));
    pane.position.set(side*4.46,1.78,.15);
    pane.scale.set(6.96,3.6,.05);front.root.add(pane);
    // Aluminium door jambs, sill and a split shop window.
    front.b(.975*side,1.62,.14,.082,3.25,.36,ink);
    front.b(side*4.47,.81,-.05,7,.086,.3,cream);
    for(let j=0;j<5;j++)front.b((1.02+1.715*j)*side,1.71,.035,.085,3.42,.14,accent);
    front.b(4.47*side,.4,-.019,7,.79,.23,accent);
    front.b(4.47*side,2.35,-.012,7,.066,.18,edge);
  }
  // A paved forecourt replaces the excavated apron at fit-out.
  for(let i=-9;i<=9;i++)for(let j=0;j<7;j++){
    const tone=[0xb1a390,0xb5aa99,0xb9aa97,0xbdae99][Math.abs(i*7+j*3)%4];
    front.b(i*.875,.003,-.57-j*1.15,.864,.026,1.134,tone);
  }
  for(let i=-9;i<=9;i++)front.b(i*.875,.017,-8.03,.862,.055,.19,i%2?yellow:ink);
  for(const x of [-6.63,6.63]){
    for(let j=-7;j<=7;j++)front.b(x+j*.074,.022,-7.64,.058,.034,.37,iron);
  }
  front.b(0,3.77,-.36,16.27,.87,1.04,accent);
  front.b(0,3.26,-.42,16.4,.15,1.27,edge);
  front.b(0,4.24,-.43,16.4,.143,1.26,cream);
  const label=sign(front.root,0,3.77,-.91,6.66,1.03,p.i?'STADIUM SPORTS':'SABO BAKEHOUSE',p.i?'KIT   /   PRINT   /   TEAM ORDERS':'AGEGE BREAD    •    FRESH DAILY',p.i?'#153b69':'#92351e');
  // Awnings, planters and an illuminated rooftop identity follow turnover.
  for(const side of [-1,1]){
    for(let j=0;j<15;j++){
      const x=(1.46+j*.426)*side,c=j%2?cream:accent;
      upgrade.b(x,2.87,-.84,.426,.14,1.82,c,cube,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.19));
      upgrade.b(x,2.56,-1.741,.427,.31,.074,c);
    }
    upgrade.b(side*7.33,.36,-1.21,1,.72,1,wood);
    for(let j=0;j<11;j++){
      const a=j*2.4;
      upgrade.rod(side*7.33,.57,-1.21,side*7.33+.52*Math.sin(a),1.2+j%3*.18,-1.21+.48*Math.cos(a),.143,j%2?0x49924c:0x316737);
    }
    for(const z of [-.2,.4])roof.b(side*3.75,high+1.46,z,.147,2.75,.147,ink);
  }
  roof.b(0,high+1.85,0,9.72,2.33,.36,accent);
  sign(roof.root,0,high+1.85,-.204,9.5,2.25,p.i?'STADIUM':'SABO',p.town.toUpperCase()+'    •    FLAGSHIP',p.i?'#14456d':'#a2361a');
  const layers=[frame,shell,front,upgrade,roof].map(g=>g.seal());
  return (n,open,expanded)=>{
    for(let k=0;k<layers.length;k++)layers[k].visible=n>=[1,2,3,5,6][k];
    layers[3].visible=expanded;
    label.material.emissive.setScalar(open?.4:.043);
  };
}
function shop(parent,p){
  const trim=p.i?0x164776:green;
  const hall=kit(parent),{b,root}=hall,extension=kit(root);
  const gate=kit(root);
  for(let j=0;j<27;j++)gate.b(0,.064+j*.124,0,2.07,.12,.16,j%2?iron:0x516368);
  const shutter=gate.seal();
  b(0,1.93,9,15.78,3.86,.22,cream);
  b(0,.56,6.47,6,1.12,.96,trim);
  b(0,1.14,6.47,6.19,.12,1.14,wood);
  for(let j=-17;j<=17;j++)b(j*.17,.52,5.97,.11,1.03,.065,p.i?0x226a8f:0xd79b54);
  for(let i=-3;i<=3;i++)for(let j=0;j<8;j++)b(i*2.2,.076,.59+j*1.1,2.18,.026,1.08,(i+j)%2?0xcdb995:0xe1d8c5);
  b(1.68,1.32,6.38,.38,.24,.32,ink);b(1.68,1.6,6.38,.56,.42,.08,iron);
  for(let i=-1;i<=1;i++){
    b(i*3.7,3.65,4,.034,.78,.034,ink);
    b(i*3.7,3.19,4,.85,.28,.85,trim,drum);b(i*3.7,3.02,4,.81,.067,.81,cream,drum);
  }
  sign(root,0,2.46,8.82,5.38,1.35,p.i?'TEAM STORE':'FRESH FROM THE OVEN',p.i?'JERSEYS    /    CUSTOM KITS':'AGEGE    •    OVEN FRESH    •    YABA',p.i?'#163650':'#065443');
  const inventory=Array.from({length:4},()=>kit(root));
  // Shelf loaves have a baked crown, a paper band and a printed seal.
  function loaf(add,x,y,z,w,d){
    add(x,y+.094,z,w,.18,d,0xb76023);
    for(let i=-2;i<=2;i++){
      const h=.253-.018*i*i;
      add(x+w*i*.19,y+.5*h,z,.203*w,h,d*.97,Math.abs(i)===2?0xc5772a:0xe09c41);
    }
    add(x,y+.128,z,w*.34,.259,d+.012,cream);
    add(x,y+.123,z-d/2-.009,w*.31,.074,.008,green);
  }
  for(const side of [-1,1]){
    const x=side*5.57;
    b(x,1.36,7.76,3.3,2.61,.2,trim);
    for(let line=0;line<4;line++){
      const y=.47+line*.54;
      b(x,y,7.46,3.42,.084,.74,wood);
      for(let i=0;i<7;i++){
        const px=x-1.33+i*.44;
        const {b}=inventory[line];
        if(p.i){
          for(let j=0;j<3;j++)b(px,y+.12+.109*j,7.43,.415,.105,.51,[0xc4311e,paint,green,yellow][(line+i)%4]);
        }else{
          loaf(b,px,y+.045,7.43,.38,.49);
        }
      }
    }
  }
  const shelves=inventory.map(k=>k.seal());
  const store=hall.seal(),display=[];
  for(let i=0;i<8;i++){
    // Lay kits in two rows, keeping sight lines across the counter clear.
    const row=Math.floor(i/4),pack=kit(root,-2.47+(i%4)*.5,1.2,p.i?6.22+row*.49:6.4);
    if(p.i){
      pack.b(0,.059,0,.474,.118,.45,i%2?green:cream);
      pack.b(0,.06,0,.082,.124,.456,i%2?cream:yellow);
    }else loaf(pack.b,0,row*.26,0,.46,.51);
    display.push(pack.seal());
  }
  extension.b(5.58,.7,3.56,2.41,1.3,1.19,trim);extension.b(5.58,1.4,3.56,2.52,.14,1.3,wood);
  if(p.i){
    extension.b(5.6,1.59,3.6,1,.23,.66,ink);extension.b(5.6,1.88,3.9,.18,.68,.23,iron);
    extension.b(5.6,2.11,3.6,1,.18,.71,yellow);
  }else for(let i=0;i<10;i++){
    const x=4.6+i*.21;
    extension.b(x,1.69,3.4,.151,.42,.151,0x891c3d,drum);extension.b(x,1.92,3.4,.108,.061,.108,cream,drum);
    extension.b(x,1.72,3.4,.156,.15,.156,paint,drum);
  }
  sign(extension.root,5.58,.86,2.95,2.19,.58,p.i?'TEAM ORDERS':'COLD ZOBO',
    p.i?'CUSTOM JERSEYS':'SABO   /   YABA',p.i?'#153b69':'#075447');
  const owner=sign(root,-3.73,1.68,.009,1.9,.57,'LOCAL OWNER','INDEPENDENT BRANCH','#153839');
  const extra=extension.seal();
  const lamp=new T.PointLight(0xffd49b,24,11,1.5);lamp.position.set(0,3.05,4.87);root.add(lamp);
  return (n,s,open,near,dt,expanded,managed)=>{
    owner.visible=!!managed;
    store.visible=n>=3;extra.visible=expanded;lamp.visible=open&&near;
    shutter.position.y=dt?T.MathUtils.damp(shutter.position.y,open?3.43:0,6,dt):open?3.43:0;
    shutter.scale.y=Math.max(.001,1-shutter.position.y/3.43);
    shutter.visible=shutter.scale.y>.008;
    shelves.forEach((m,i)=>m.visible=i<s.stock*4/capacity(p,s));
    display.forEach((m,i)=>m.visible=i<s.stock);
  };
}
function attendants(scene,p,person){
  const pos=(x,z)=>new T.Vector3(p.x+x,.55,601+z);
  function actor(i,x,z,crew=false){
    const a=person(i);scene.add(a);a.position.copy(pos(x,z));
    if(crew)uniform(a,12);
    const shade=makeContactShadow(.83,1.1,.48);shade.position.y=.028;a.add(shade);
    return a;
  }
  const builder=actor(0,.55,2.93,true),clerk=actor(1,.81,7.46);
  const clients=[actor(2,-4.55,3.96),actor(3,3.37,5.08),actor(4,-5.45,-5.43)];
  const box=kit(scene);box.b(0,0,0,.54,.32,.38,0xc79a62);box.b(0,.001,0,.08,.324,.387,cream);
  const parcel=box.seal();
  const paths=[
    [pos(-2.72,2.87),pos(-2.26,5.35),pos(-4.32,5.4),pos(-4.58,2.67)],
    [pos(3.34,5.07),pos(2.84,2.53),pos(3.84,2.11),pos(3.65,4.87)],
    [pos(5.67,-5.43),pos(-5.86,-5.43)]
  ];
  const cursor=[0,0,0],rest=[0,1,0],bench=pos(-3.15,2.12),supply=pos(2.43,2.88);
  let carrying=true;
  let assistant;
  const hires=new Map(),people=[clerk,...clients];
  const stations=[[-2.17,7.52],[4.72,6.55],[2.49,7.46]];
  const targets=[pos(-2.13,6.61),pos(4.74,7.26),pos(2.15,6.5)];
  for(const v of targets)v.y+=1.34;
  function tick(n,t,dt,working,open,player,near,account,day,hour){
    const team=account?.team;
    for(const model of hires.values())model.visible=false;
    if(near&&open&&account){
      for(const e of account.business.staff){
        if(!onDuty(p.id,e,day,hour))continue;
        const i=e.i;
        if(!hires.has(i)){
          const model=actor(p.i?[8,7,9][i]:6+i,...stations[i]);
          hires.set(i,model);people.push(model);
        }
        const model=hires.get(i);
        model.visible=true;
        const busy=player.distanceToSquared(model.position)>12||Math.sin(t*.69+i)>.33;
        face(model,busy?targets[i]:player,dt);
        model.userData.animate?.(t+i*.73,0,dt,'Idle');
        if(busy)reachFor(model,i===1?-1:1,targets[i],Math.max(0,Math.sin(t*1.83+i)));
      }
    }
    if(near&&open&&team===2&&!assistant)assistant=actor(5,-.62,7.52);
    if(assistant){
      assistant.visible=near&&open&&team===2;
      if(assistant.visible){
        face(assistant,Math.sin(t*.61)>.42?player:pos(-2.2,6.4),dt);
        assistant.userData.animate?.(t+.21,0,dt,'Idle');
        const stock=pos(-.85,6.77);stock.y+=1.37;
        reachFor(assistant,-1,stock,Math.max(0,Math.sin(t*1.96)));
      }
    }
    builder.visible=near&&working;clerk.visible=near&&open;
    parcel.visible=builder.visible&&carrying;
    if(builder.visible){
      const goal=carrying?bench:supply;
      const stride=dt?walk(builder,[goal],1.07,dt):0;
      if(builder.position.distanceTo(goal)<.1)carrying=!carrying;
      builder.userData.animate?.(t,stride,dt,stride?'Walk':'Idle');
      parcel.rotation.y=builder.rotation.y;
      parcel.position.copy(builder.position).add(new T.Vector3(-Math.sin(builder.rotation.y)*.4,1.11,-Math.cos(builder.rotation.y)*.4));
      if(parcel.visible)for(const side of [-1,1])
        reachFor(builder,side,parcel.localToWorld(new T.Vector3(side*.268,0,0)),.98,'support');
    }
    if(clerk.visible){
      face(clerk,player.distanceTo(clerk.position)<3.76?player:pos(0,5.2),dt);
      clerk.userData.animate?.(t,0,dt,'Idle');
      const till=pos(1.57,6.43);till.y+=1.41;
      reachFor(clerk,1,till,Math.max(0,Math.sin(t*1.14)));
    }
    clients.forEach((a,i)=>{
      a.visible=near&&open&&n>=4+i;
      if(!a.visible)return;
      const path=paths[i],next=path[cursor[i]];
      let stride=0;
      const playerNear=player.distanceTo(a.position)<.99;
      if(rest[i]>0||playerNear){
        rest[i]-=dt;face(a,playerNear?player:clerk.position,dt);
      }else if(dt){
        stride=walk(a,[next],1.06+i*.09,dt);
        if(a.position.distanceTo(next)<.1){cursor[i]=(cursor[i]+1)%path.length;rest[i]=1.3+1.12*(1+Math.sin(t))}
      }
      a.userData.animate?.(t+i,stride,dt,stride?'Walk':'Idle');
    });
  }
  return {tick,people,hires};
}

// Entrance plaques, rental activity and the permanent finish package share
// the same deeds as the phone. Create meshes only when a block streams in.
function residences(scene,district,person,player,clock){
  const layouts=properties.filter(p=>!p.shop).map(p=>{
    const x=p.book==='lekki'?linkX+p.x:p.id==='suite'?centerX+suiteX:p.x;
    const [signX,signZ,floorZ,ceiling,run]=p.book==='mainland'?[3.3,600.38,606,4.46,3.1]:
      p.book==='ikoyi'?[3.2,447.83,452.6,4.42,2.6]:
      p.book==='lekki'?[8.6,570.27,544.2,4.68,2.05]:[-2.6,shoreZ+39.61,shoreZ+45.45,4.05,1.4];
    return {p,x,signX,signZ,floorZ,ceiling,run};
  });
  function fit(h){
    const g=kit(scene,h.x,.55,h.floorZ);
    const c=h.p.book==='ikoyi'?0x28667a:h.p.book==='lekki'?0x8f4834:green;
    const y=h.p.book==='lekki'?.134:h.p.book==='ikoyi'?.076:h.p.book==='mainland'?.046:.049;
    const rug=h.p.id==='suite'?1.72:3.56;
    g.b(0,y,0,rug,.015,2.33,ink);
    g.b(0,y+.011,0,rug-.12,.016,2.2,cream);
    g.b(0,y+.022,0,rug-.25,.017,2.07,c);
    for(const edge of [-1,1])for(let k=-5;k<=5;k++){
      g.b(rug*.077*k,y+.034,edge*.83,.14,.01,.14,k%2?cream:yellow,cube,
        new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/4));
    }
    if(h.p.book==='mainland'){
      // Build into the existing seating, bed and wall footprints.
      const walnut=0x79452c,brass=0xe4b460,linen=0xd6b78b;
      g.b(0,2,16.76,25.8,3.97,.1,0xf6dfb3);
      for(let j=-9;j<=9;j++)g.b(j*.29,1.91,16.62,.17,3.8,.19,walnut);
      for(const side of [-1,1]){
        const x=side*7,edge=12.74*side;
        g.b(edge,1.9,6,.085,3.8,21.5,0xfbe4bc);
        for(const z of [-1.5,4.6,10.7]){
          g.b(edge-side*.09,2.06,z,.12,2.43,4.5,ink);
          g.b(edge-side*.18,2.06,z,.11,2.26,4.28,glass);
          for(let k=-2;k<=2;k++)g.b(edge-side*.26,2.06,z+k*.68,.065,2.3,.054,brass);
          for(const i of [-1,1])for(let j=0;j<5;j++)
            g.b(edge-side*(.3+.09*(j%2)),1.9,z+i*(2.12+j*.107),.14,3.6,.16,j%2?linen:cream);
        }
        for(let j=-1;j<=1;j++){
          g.b(x+j*1.29,.73,3.91,1.24,.17,1.04,0x9d613a);
          g.b(x+j*1.29,1.06,4.38,1.24,.79,.19,linen);
        }
        for(const i of [-1,1]){
          g.b(x+1.56*i,1.04,4.06,.51,.53,.21,brass,cube,new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),i*.23));
          g.b(x+1.84*i,.82,3.97,.31,.54,1.36,walnut);
          g.b(x+i*.86,1.1,12.9,1.51,.27,.87,paint);
        }
        g.b(x,.51,2,3.05,.09,1.23,linen);
        g.b(x,.7,2,.37,.3,.37,green,drum);
        for(let j=-3;j<=3;j++)g.rod(x,.81,2,x+j*.114,1.16+Math.cos(j)*.12,2+Math.sin(j)*.23,.083,0x4b8647);
        g.b(x,1.01,11.06,4.02,.22,1.14,green);
        g.b(x,1.14,10.71,4.02,.04,.13,brass);
        g.b(x,1.07,14.14,4.32,1.82,.24,walnut);
        for(let j=-7;j<=7;j++)g.b(x+j*.28,1.48,13.98,.249,.92,.16,linen);
        for(let i=-1;i<=1;i++){
          const cx=x+1.5*i;
          g.b(cx,2.61,16.63,1.36,1.84,.08,ink);
          g.b(cx,2.61,16.58,1.24,1.7,.06,i===0?0xca5934:0xda9727);
          g.b(cx,2.89,16.53,.67,.039,.67,cream,drum,new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),1.57));
          for(let k=-3;k<=3;k++)g.b(cx+k*.16,2.02+Math.sin(k+i)*.12,16.48,.15,.62+.24*Math.sin(k+i),.035,green);
        }
      }
    }
    const top=h.ceiling-.55;
    for(const offset of [-1,0,1]){
      const height=.54+.18*Math.cos(offset*2);
      g.b(offset*.67,top-height/2,0,.02,height,.02,iron);
      for(let i=0;i<6;i++)g.b(offset*.67,top-height-i*.053,0,.28+i*.053,.036,.28+i*.053,wood,drum);
      g.b(offset*.67,top-height-.29,0,.49,.038,.49,cream,drum);
    }
    h.finish=g.seal();
    h.lamp=new T.PointLight(0xffdca7,12,6,1.6);h.lamp.position.set(0,top-1,0);
    h.finish.add(h.lamp);
  }
  function update(dt,t){
    for(const h of layouts){
      const p=h.p,a=account(district,p.id),dx=h.x-player.position.x;
      const seized=hold(district,p.id);
      const near=Math.abs(dx)<35&&Math.abs(h.signZ-player.position.z)<35;
      if(near&&!h.board){
        h.board=sign(scene,h.x+h.signX,p.book==='lekki'?1.83:2.22,h.signZ,2.48,.77,'','','#153631','#fff2c9',p.book==='lekki'?Math.PI:0);
      }
      if(!h.board)continue;
      h.board.visible=near;
      if(near){
        const top=seized?'BANK SALE':a?.left?'OCCUPIED':a?.asking?'TO LET':a?'PRIVATE':'FOR SALE';
        const text=seized?'FROM DAY '+seized.until:a?.left?'RESIDENTS ONLY':a?.asking?money(a.asking)+'   /   DAY':a?'OWNER OCCUPIED':money(valuation(district,p));
        if(h.copy!==top+text){
          const map=h.board.material.map,c=map.image.getContext('2d');
          c.fillStyle=a?.asking&&!a.left?'#893719':a?'#18473d':'#13324b';c.fillRect(0,0,768,192);
          c.fillStyle='#fff5d8';c.strokeStyle='#f4cd86';c.lineWidth=6;c.strokeRect(8,8,752,176);
          c.textAlign='center';c.font='900 79px Arial';c.fillText(top,384,90,710);
          c.font='bold 48px Arial';c.fillText(text,384,153,700);
          map.needsUpdate=true;h.copy=top+text;
        }
      }
      const inside=near&&Math.abs(dx)<15&&Math.abs(player.position.z-h.floorZ)<14;
      if(inside&&district.property.units[p.id].improved&&!h.finish)fit(h);
      if(h.finish){
        h.finish.visible=inside;
        h.lamp.visible=inside&&Math.abs(dx)<6&&Math.abs(player.position.z-h.floorZ)<6;
      }
      const minute=clock();
      const home=inside&&(a?.left||seized?.leaseEnd>district.property.day)&&(minute>=1020&&minute<1380||minute>=360&&minute<600);
      if(home&&!h.actor){
        h.actor=person((a||seized).tenant,0);
        h.actor.position.set(h.x-h.run,p.book==='lekki'?.67:.58,h.floorZ);
        h.actor.add(makeContactShadow(.7,.85,.4));scene.add(h.actor);
        h.side=1;h.pause=0;
      }
      if(!h.actor)continue;
      const b=h.actor;
      b.visible=!!home;
      if(!b.visible)continue;
      const close=player.position.distanceTo(b.position)<1.35;
      let speed=0;
      if(close||h.pause>0){
        h.pause=Math.max(0,h.pause-dt);
        face(b,close?player.position:{x:h.x,z:h.floorZ+1.3},dt);
      }else if(dt){
        const target={x:h.x+h.side*h.run,z:h.floorZ};
        speed=walk(b,[target],.75,dt);
        if(Math.abs(b.position.x-target.x)<.05){h.side*=-1;h.pause=4+2*Math.sin(t)}
      }
      b.userData.animate?.(t,speed,dt,speed?'Walk':'Idle');
    }
  }
  return {update,blocks:(x,z)=>layouts.some(h=>h.actor?.visible&&Math.hypot(x-h.actor.position.x,z-h.actor.position.z)<.55)};
}

export function growthScene({scene,city,indexOutline,person,player,clock,district}){
  const homes=residences(scene,district,person,player,clock);
  const plots=projects.map(p=>{
    const s=city[p.id],ready=()=>s.built===p.finish;
    const open=()=>hours(p,s,clock());
    // Do not lower a shutter through a customer, including across a time skip.
    const access=()=>ready()&&(open()||(Math.abs(player.position.x-p.x)<7.94&&player.position.z>600.41&&player.position.z<610));
    function solid(x,z,w,d,h,inactive){
      const a=p.x+x-w/2,b=601+z-d/2;
      indexOutline([[a,b],[a+w,b],[a+w,b+d],[a,b+d]],[],.55+h,'concrete',null,inactive);
    }
    const noCrane=()=>phase(p,s)>=3;
    solid(-9.08,1.32,2.5,2.5,22,noCrane);
    solid(-4.08,-1.28,2.83,2.02,.8,ready);
    solid(0,11,16,22,14,ready);
    let installed=false;
    const pending=()=>!installed;
    function expanded(){
      // Delay installation if a person is standing in a future display.
      if(!installed&&phase(p,s)>=5){
        const dx=player.position.x-p.x,dz=player.position.z-601;
        const planter=Math.abs(Math.abs(dx)-7.33)<1.12&&Math.abs(dz+1.21)<1.12;
        const drinks=Math.abs(dx-5.58)<1.85&&Math.abs(dz-3.56)<1.23;
        installed=!planter&&!drinks;
      }
      return installed;
    }
    for(const i of [-1,1]){
      solid(7.77*i,11,.44,22,13);
      solid(4.45*i,.13,6.96,.34,4);
      solid(7.33*i,-1.21,1.02,1.02,1.3,pending);
    }
    solid(0,0,2.1,.16,3.55,access);
    solid(0,15.95,15.87,14.4,14);
    solid(0,6.47,6.18,1.09,1.23);
    solid(5.58,3.56,2.51,1.29,1.6,pending);
    for(const i of [-1,1])solid(5.57*i,7.49,3.42,.8,2.68);
    return {p,s,open,access,expanded};
  });
  function update(dt,t,compact){
    homes.update(dt,t);
    for(const a of plots){
      const {p,s}=a;
      const d=Math.hypot(player.position.x-p.x,player.position.z-609);
      const near=d<(compact?36:55),within=d<(compact?140:216);
      if(within&&!a.root){
        a.root=group(scene,p.x,.55,601);a.root.name=p.title;
        a.build=architecture(a.root,p);a.yard=yard(a.root,p);a.store=shop(a.root,p);
      }
      if(!a.root)continue;
      a.root.visible=within;
      const n=phase(p,s),working=n<4&&shift(clock());
      if(within){
        const expanded=a.expanded();
        a.build(n,a.open(),expanded);a.yard(n,t,working);a.store(n,s,a.access(),d<17,dt,expanded,account(district,p.id));
      }
      if(near&&!a.actors)a.actors=attendants(scene,p,i=>person(i,p.i));
      a.actors?.tick(n,t,dt,working,a.open(),player.position,near,account(district,p.id),district.property.day,clock()/60);
    }
  }
  const blocks=(x,z)=>homes.blocks(x,z)||plots.some(a=>a.actors?.people.some(b=>b.visible&&Math.hypot(x-b.position.x,z-b.position.z)<.55));
  let bundle;
  function carry(actor){
    if(!actor){if(bundle)bundle.visible=false;return}
    if(!bundle){
      const parcel=kit(scene);
      parcel.b(0,0,0,.48,.33,.33,0xbd814a);
      parcel.b(0,0,0,.079,.336,.335,cream);
      parcel.b(0,0,.168,.23,.101,.007,paint);
      for(let j=-6;j<=6;j++)parcel.b(j*.012,0,.174,.004,.075,.003,ink);
      bundle=parcel.seal();bundle.name='Market Road consignment';
    }
    bundle.visible=true;
    actor.getWorldQuaternion(bundle.quaternion);
    bundle.position.copy(actor.localToWorld(new T.Vector3(0,1.12,-.398)));
    for(const i of [-1,1])reachFor(actor,i,bundle.localToWorld(new T.Vector3(i*.243,-.06,0)),1,'support');
  }
  return {update,blocks,carry,employee:(id,i)=>plots.find(a=>a.p.id===id)?.actors?.hires.get(i)};
}
