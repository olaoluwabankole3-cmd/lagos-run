// Horizontal footprints in metres. Heading follows Three.js rotation about Y.
export const pedestrianRadius=.34;
export function footprint(x,z,yaw,halfWidth,halfLength) {
  const c=Math.cos(yaw),s=Math.sin(yaw);
  return {x,z,c,s,w:halfWidth,l:halfLength};
}
const sizes={bus:[1.055,2.285],car:[1.045,2.44],range:[1.105,2.475],g63:[1.095,2.435],gtd:[1.19,2.58],bicycle:[.33,.91],motorbike:[.46,1.26]};
const saloon=[1.07,2.30];
export function vehicleFootprint(x,z,yaw,style) {
  const [width,length]=sizes[style]??saloon;
  return footprint(x,z,yaw,width,length);
}
export function circleTouches(box,x,z,radius) {
  const dx=x-box.x,dz=z-box.z;
  const u=Math.max(0,Math.abs(dx*box.c-dz*box.s)-box.w);
  const v=Math.max(0,Math.abs(dx*box.s+dz*box.c)-box.l);
  return u*u+v*v<radius*radius;
}
function separates(a,b) {
  const dx=b.x-a.x,dz=b.z-a.z;
  const parallel=Math.abs(a.c*b.c+a.s*b.s);
  const cross=Math.abs(a.c*b.s-a.s*b.c);
  return Math.abs(dx*a.c-dz*a.s)>=a.w+b.w*parallel+b.l*cross ||
    Math.abs(dx*a.s+dz*a.c)>=a.l+b.w*cross+b.l*parallel;
}
export const footprintsOverlap=(a,b)=>!separates(a,b)&&!separates(b,a);

export function footprintProbes(box,accept) {
  for(const along of [-box.l,0,box.l]) {
    for(const side of [-box.w,0,box.w]) {
      const x=box.x+side*box.c+along*box.s;
      const z=box.z-side*box.s+along*box.c;
      if(!accept(x,z)) return false;
    }
  }
  return true;
}

// Advance in short increments so even turning at vehicle speed cannot skip a thin edge.
export function moveWithCollision(position,dx,dz,accept,slide=true) {
  if(dx===0&&dz===0) return {hitX:false,hitZ:false};
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.22));
  const stepX=dx/steps,stepZ=dz/steps;
  let hitX=false,hitZ=false;
  for(let step=0;step<steps;step++) {
    const x=position.x+stepX,z=position.z+stepZ;
    if(accept(x,z)) {position.x=x;position.z=z;continue;}
    if(!slide) return {hitX:stepX!==0,hitZ:stepZ!==0};
    if(stepX&&accept(x,position.z)) position.x=x;
    else hitX||=stepX!==0;
    if(stepZ&&accept(position.x,z)) position.z=z;
    else hitZ||=stepZ!==0;
  }
  return {hitX,hitZ};
}
