import * as T from '/three.module.js';

// Metres, Y up, nose toward -Z. The doors own their windows and mirrors.
export function sportsCoupe(color,{component:part,batchParts:batch,skyCoat,plateTexture,makeContactShadow}){
 const root=new T.Group(),V=(...p)=>new T.Vector3(...p),pi=Math.PI;
 const material=(color,metalness=.1,roughness=.42)=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide});
 const paint=new T.MeshPhysicalMaterial({color,metalness:.41,roughness:.24,clearcoat:1,clearcoatRoughness:.12,side:T.DoubleSide});
 paint.name='Automotive paint';skyCoat(paint,.18);
 const glass=material(0x19242c,.3,.14);glass.name='Safety glazing';glass.transparent=true;glass.opacity=.69;glass.depthWrite=false;skyCoat(glass,.61);
 const trim=material(0x11151b,.24,.34),rubber=material(0x18191c,.01,.78),alloy=material(0x9aa0a8,.75,.27),black=material(0x050608,0,.89),gun=material(0x414650,.7,.32);
 skyCoat(alloy,.43);skyCoat(gun,.27);
 const red=material(0x8d060b,.33,.26),brake=material(0xba0712),led=material(0xf6fcff),amber=material(0xf68c21);
 led.name="Running lamps";
 brake.emissive.set(0xff0510);led.emissive.set(0xd9f1ff);led.emissiveIntensity=1.2;
 const sphere=new T.SphereGeometry(1,20,12);
 const oval=(g,m,x,y,z,w,h,d)=>part(g,m,x,y,z,w,h,d,sphere);
 function line(g,m,pts,r,steps=18){
  const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)));
  return part(g,m,0,0,0,1,1,1,new T.TubeGeometry(curve,steps,r,6));
 }
 function sheet(g,m,rows){
  const geo=new T.BufferGeometry(),ids=[],n=rows[0].length;
  for(let i=1;i<rows.length;i++)for(let j=1;j<n;j++){
   const a=(i-1)*n+j-1;ids.push(a,a+n,a+1,a+1,a+n,a+n+1);
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3));geo.setIndex(ids);geo.computeVertexNormals();
  return part(g,m,0,0,0,1,1,1,geo);
 }
 const range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
 // Stations define the shoulder width, fender crown and hood / deck centre.
 const station=[
 [-2.18,.69,.562,.599],[-2.11,.803,.629,.66],[-1.94,.877,.701,.72],
 [-1.60,.928,.786,.767],[-1.235,.93,.84,.798],[-.87,.901,.833,.832],
 [-.63,.897,.838,.846],[0,.886,.849,.845],[.57,.918,.869,.858],
 [.92,.95,.92,.854],[1.235,.955,.936,.854],[1.56,.934,.884,.874],
 [1.91,.901,.828,.906],[2.08,.859,.806,.952],[2.153,.782,.763,.925]];
 function at(z){
  let k=1;while(k<station.length-1&&station[k][0]<z)k++;
  const a=station[k-1],b=station[k],t=(z-a[0])/(b[0]-a[0]);
  return [1,2,3].map(i=>{
   const slope=j=>{const l=station[Math.max(j-1,0)],r=station[Math.min(j+1,station.length-1)];return (r[i]-l[i])/(r[0]-l[0])};
   return a[i]+(b[i]-a[i])*t*t*(3-2*t)+(b[0]-a[0])*t*(1-t)*((1-t)*slope(k-1)-t*slope(k));
  });
 }
 const nose=-2.18,tail=2.153,hinge=-.797,latch=.767;
 const bands=[[nose,hinge,57],[hinge,latch,36],[latch,tail,57]];
 const doors={},wheels=[],detail=new T.Group();root.add(detail);
 part(root,black,0,.208,0,1.34,.095,4.12);
 for(const s of [-1,1]){
  const pivot=new T.Group(),door=new T.Group();doors[s]=pivot;
  pivot.name=s<0?'Left door':'Right door';pivot.position.set(.887*s,0,hinge);
  door.position.copy(pivot.position).negate();pivot.add(door);root.add(pivot);
  const pins=(points)=>points.map(([x,y,z])=>[s*x,y,z]);
  function section(z){
   const [w,h,c]=at(z),d=Math.abs(Math.abs(z)-1.235);
   const bottom=d<.365?.342+Math.sqrt(.365**2-d*d):.177;
   const inset=.045*Math.exp(-((z-.13)**2)/.38);
   const side=(u)=>bottom+(h-bottom)*u;
   return pins([[w-.069,bottom,z],[w-.018,side(.07),z],[w-.011,side(.18),z],
    [w-.019-inset,side(.4),z],[w-.014-inset*.55,side(.63),z],[w,side(.82),z],
    [w-.003,side(.91),z],[w-.029,h-.009,z],[w-.099,h,z],
    [w-.144,h-.012,z],[w-.183,h-.022,z]]);
  }
  for(const [lo,hi,count] of bands){
   const zs=range(lo,hi,count);
   sheet(lo===hinge?door:root,paint,zs.map(section));
   if(lo!==hinge){
    sheet(root,paint,zs.map(z=>{
     const a=section(z).at(-1),c=at(z)[2];
     return [a,[a[0]*.83,(a[1]+c)*.5,z],[a[0]*.61,c+.005,z],[a[0]*.26,c+.007,z],[0,c,z]];
    }));
   }
  }
  for(const z of [hinge,latch])line(root,trim,section(z).slice(1,9),.003,12);
  for(const z of [-1.235,1.235]){
   const arc=range(0,pi,36).map(t=>[s*(at(z+.37*Math.cos(t))[0]-.012),.342+.368*Math.sin(t),z+.37*Math.cos(t)]);
   line(root,paint,arc,.014,36);
   sheet(root,black,arc.map(([x,y,z])=>[[x,y,z],[x-s*.25,y,z]]));
  }
  line(root,trim,pins([[.898,.192,-.86],[.894,.157,-.51],[.909,.157,.57],[.931,.22,.853]]),.034);
  line(door,trim,pins([[.868,.31,.24],[.887,.388,.48],[.907,.516,.626],[.92,.731,.713]]),.022);
  oval(door,paint,s*.91,.763,.543,.016,.022,.091);
  line(door,trim,pins([[.821,.862,-.514],[.89,.894,-.53],[.957,.927,-.55]]),.021);
  oval(door,trim,.986*s,.942,-.549,.112,.057,.081);
  oval(door,alloy,.986*s,.95,-.493,.092,.038,.014);
  line(door,led,pins([[.961,.929,-.626],[1.038,.933,-.612],[1.087,.937,-.56]]),.005,10);
  // Sloping greenhouse and frameless door glass.
  const frames=[[-.797,.746,.818],[-.57,.701,.976],[-.28,.648,1.162],[-.13,.63,1.228],[.09,.623,1.268],[.39,.63,1.26],[.63,.642,1.216],[.767,.65,1.171],[1.02,.681,1.093],[1.26,.70,1.012],[1.58,.709,.933],[1.835,.713,.879]];
  const upper=frames.map(([z,w,h])=>[s*w,h,z]),base=frames.map(([z])=>section(z).at(-1));
  sheet(door,glass,upper.slice(0,8).map((p,i)=>[base[i],p]));
  sheet(root,paint,upper.slice(7).map((p,i)=>[base[i+7],p]));
  line(door,trim,base.slice(0,8),.014);
  line(root,paint,upper,.028,35);
  line(door,trim,[base[7],upper[7]],.026,6);
  line(root,trim,upper.slice(0,8),.013);
  const cab=frames.map(([z,w,y])=>[[s*w,y,z],[s*w*.87,y+.025,z],[s*w*.62,y+.042,z],[s*w*.26,y+.037,z],[0,y+.028,z]]);
  sheet(root,glass,cab.slice(0,4));sheet(root,paint,cab.slice(3,7));sheet(root,glass,cab.slice(6));
  line(root,trim,cab[3],.012);line(root,trim,cab[6],.012);
  part(door,trim,s*.776,.561,.016,.062,.449,1.46);
  part(door,gun,s*.732,.663,-.11,.041,.041,.38);
  oval(detail,rubber,s*.39,.359,.181,.282,.085,.3);
  oval(detail,trim,s*.39,.662,.433,.254,.377,.111).rotation.x=.19;
  oval(detail,rubber,s*.39,1.01,.50,.147,.132,.079);
  for(const sign of [-1,1])oval(detail,trim,s*.39+sign*.202,.634,.368,.058,.261,.104).rotation.x=.24;
 }
 for(const z of [nose,tail]){
  const [w,h,c]=at(z);
  sheet(root,paint,range(-1,1,32).map(u=>{
   const x=u*w;
   return [[x*(w-.069)/w,.177,z],[x*(w-.018)/w,.217,z],[x*(w-.011)/w,.277,z],[x*(w-.019)/w,.403,z],[x*(w-.014)/w,.177+.63*(h-.177),z],[x,.177+.82*(h-.177),z],[x*.996,.177+.91*(h-.177),z],[x*.964,c+(h-.009-c)*Math.abs(u)**4,z]];
  }));
 }
 part(root,trim,0,.73,-.651,1.44,.19,.30);
 part(root,trim,0,.81,1.21,1.42,.084,1.29);
 part(detail,trim,0,.433,.06,.194,.283,1.24);
 const steering=part(detail,rubber,-.403,.825,-.29,1,1,1,new T.TorusGeometry(.162,.017,8,32));
 steering.rotation.x=-.35;
 oval(detail,trim,-.403,.82,-.30,.071,.059,.032);
 part(detail,gun,-.403,.819,-.30,.319,.027,.021);
 oval(root,trim,0,.177,-2.144,.746,.034,.101);
 oval(root,trim,0,.292,2.121,.806,.143,.084);
 for(let j=-2;j<=2;j++)part(root,trim,j*.153,.243,2.167,.019,.144,.109);
 for(const s of [-1,1]){
  const path=a=>a.map(([x,y,z])=>[x*s,y,z]);
  // Recessed intake vanes, projector housings and rear reflectors.
  for(let j=0;j<5;j++){
    part(root,gun,s*(.532-j*.006),.246+j*.041,-2.194,.168+j*.019,.009,.012);
  }
  line(root,gun,path([[.1,.193,-2.185],[.46,.186,-2.18],[.65,.192,-2.167],[.789,.21,-2.09]]),.012,16);
  line(root,red,path([[.625,.426,2.176],[.736,.432,2.17],[.822,.456,2.102]]),.014,12);
  part(root,trim,s*.608,.363,2.17,.24,.028,.018);
  sheet(root,black,[[[.012*s,.205,-2.195],[.39*s,.205,-2.195]],[[.012*s,.468,-2.19],[.274*s,.468,-2.19]]]);
  sheet(root,trim,[[[.436*s,.226,-2.19],[.626*s,.226,-2.19]],[[.34*s,.443,-2.19],[.648*s,.465,-2.19]]]);
  for(let j=0;j<7;j++)part(root,gun,s*(.198-.007*j),.235+j*.032,-2.197,.364-.014*j,.006,.006);
  const eyes=[[.298,.516,-2.18],[.465,.55,-2.181],[.65,.56,-2.172],[.773,.595,-2.112],[.826,.64,-2.02]];
  line(root,trim,path(eyes),.052);
  line(root,led,path(eyes.map(([x,y,z])=>[x,y-.022,z-.049])),.009);
  for(let i=0;i<4;i++){
    oval(root,alloy,s*(.432+i*.064),.554+i*.003,-2.229,.029,.022,.009);
    oval(root,led,s*(.432+i*.064),.554+i*.003,-2.234,.018,.012,.008);
  }
  const lights=[[.354,.638,2.15],[.421,.711,2.159],[.624,.726,2.154],[.771,.718,2.137],[.858,.73,2.055],[.903,.769,1.959]];
  line(root,trim,path(lights),.053);
  line(root,brake,path(lights.map(([x,y,z])=>[x+.009,y+.012,z+.051])),.014);
  line(root,red,path([[.421,.684,2.201],[.62,.689,2.199],[.745,.69,2.186]]),.01);
  part(root,alloy,s*.594,.303,2.205,1,1,1,new T.TorusGeometry(.075,.011,9,28));
  part(root,black,s*.594,.303,2.201,1,1,1,new T.CircleGeometry(.075,28));
  part(root,trim,s*.762,.213,0,.204,.087,1.64);
  part(root,trim,s*.705,.545,-.81,.24,.564,.058);
  part(root,trim,s*.705,.545,.78,.24,.564,.058);
  batch(doors[s].children[0]);
  for(const z of [-1.235,1.235]){
   const pivot=new T.Group(),wheel=new T.Group();
   root.add(pivot);pivot.position.set(s*.80,.342,z);pivot.add(wheel);
   wheels.push({pivot,wheel,front:z<0});
   const lathe=(mat,profile)=>part(wheel,mat,0,0,0,1,1,1,new T.LatheGeometry(profile.map(([r,x])=>new T.Vector2(r,x)),44).rotateZ(pi/2));
   const tread=[[.23,-.121],[.284,-.13],[.303,-.125],[.333,-.105],[.342,-.086]];
   for(const x of [-.065,-.022,.022,.065])tread.push([.342,x-.005],[.335,x],[.342,x+.005]);
   lathe(rubber,[...tread,[.342,.086],[.333,.105],[.303,.125],[.284,.13],[.23,.121]]);
   lathe(gun,[[.229,.121],[.239,.128],[.242,.129],[.246,.122]]);
   for(const r of [.262,.289,.307])lathe(trim,[[r,.126],[r+.002,.132],[r+.004,.126]]);
   lathe(gun,[[.238,-.12],[.244,.119],[.232,.126],[.224,.116],[.224,-.12]]);
   const disc=(m,x,r,d)=>part(wheel,m,x*s,0,0,1,1,1,new T.CylinderGeometry(r,r,d,36).rotateZ(pi/2));
   disc(gun,0,.226,.061);disc(alloy,.054,.185,.012);disc(trim,.102,.063,.064);disc(alloy,.136,.029,.005);
   for(let k=0;k<20;k++){
     const a=k*pi*.1;
     part(wheel,trim,s*.061,.157*Math.cos(a),.157*Math.sin(a),.003,.012,.012).rotation.x=a;
   }
   oval(pivot,red,s*.076,.01,.144,.018,.085,.038);
   for(let i=0;i<5;i++){
    const p=(a,r,x)=>[s*x,r*Math.cos(a),r*Math.sin(a)],a=i*2*pi/5;
    for(const d of [-1,1])line(wheel,gun,[p(a+d*.23,.048,.123),p(a+d*.14,.124,.113),p(a+d*.34,.236,.122)],.014,7);
    oval(wheel,alloy,...p(a,.044,.137),.006,.007,.007);
   }
   batch(wheel);
  }
 }
 line(root,paint,[[-.81,.799,2.132],[-.47,.91,2.15],[0,.937,2.156],[.47,.91,2.15],[.81,.799,2.132]],.024);
 part(root,brake,0,.879,2.163,.414,.018,.014);
 part(root,new T.MeshBasicMaterial({map:plateTexture}),0,.538,2.165,.45,.15,.017);
 for(const [z,y] of [[-2.189,.543],[2.162,.748]])oval(root,alloy,0,y,z,.053,.032,.01);
 batch(detail,[steering]);batch(root);
 root.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
 const contact=makeContactShadow(3.25,5.35);contact.position.y=.022;root.add(contact);
 root.userData.wheel=steering;
 root.userData.door=(side,t)=>doors[side].rotation.y=side*t*1.13;
 root.userData.doorPivot=side=>doors[side];
 root.userData.distant=v=>{detail.visible=!v};
 root.userData.driveArt=(dt,speed,steer=0,stop=0,hand=0)=>{
  for(const {wheel,pivot,front} of wheels){
   if(front||!hand)wheel.rotation.x=(wheel.rotation.x-dt*speed/.342)%(Math.PI*2);
   if(front)pivot.rotation.y=-steer*.39;
  }
  steering.rotation.z=-steer*.85;brake.emissiveIntensity=.36+stop*1.72;
 };
 root.userData.axles=wheels.map(({front,pivot,mount})=>{
    const hub=pivot??mount,{x,y,z}=hub.position;
    return {hub,x,y,z,radius:.342,index:(front?0:2)+(x>0?1:0)};
  });
  return root;
}
