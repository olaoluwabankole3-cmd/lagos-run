export function createMarinaOffice(layout, floor) {
  const [originX, originZ] = layout.origin;
  const length = Math.hypot(...layout.direction);
  const dx = layout.direction[0] / length, dz = layout.direction[1] / length;
  const [t0, t1, s0, s1] = layout.room;
  const [d0, d1] = layout.door;
  const [r0, r1] = layout.bridgeOpening;
  const [l0, l1, l2, l3] = layout.landing;
  const height = floor + 1.91;
  const walls = [
    {rect:[t0-.09,t0,s0-.08,s1], top:height},
    {rect:[t1,t1+.11,s0-.08,s1], top:height},
    {rect:[t0,t1,s0-.11,s0], top:height},
    {rect:[t0,d0+.035,s1,s1+.092], top:height},
    {rect:[d1-.035,t1,s1,s1+.092], top:height},
    {rect:[d0-.055,d0+.13,s1-1.22,s1], top:height},
    {rect:[20.77,21.53,-6.22,-5.46],top:floor+4.25},
    {rect:[28.63,29.57,-6,-5.06],top:floor+5.10},
    {rect:layout.counter, top:floor+1.04},
    {rect:[l0-.25,r0,-3.825,-3.713], top:floor+.96},
    {rect:[r1,l1+.25,-3.825,-3.713], top:floor+.96},
  ];
  const local = (x, z) => {
    const ux=x-originX, uz=z-originZ;
    return [ux*dx+uz*dz,-ux*dz+uz*dx];
  };
  const point = (along,side) => ({
    x:originX+dx*along-dz*side, y:floor, z:originZ+dz*along+dx*side,
  });
  const contains=([t,s],[a,b,c,d],margin=0)=>t>=a-margin&&t<=b+margin&&s>=c-margin&&s<=d+margin;
  const distanceSquared=([a,b],[c,d])=>(a-c)**2+(b-d)**2;

  return {
    floor,
    point,
    containsRoom(x,z) { return contains(local(x,z),layout.room); },
    supports(x,z,radius=0) {
      return contains(local(x,z),[l0,l1,l2,l3],-radius);
    },
    contact(x,z,radius) {
      const [a,b]=local(x,z);
      for(const wall of walls) {
        const [l,r,u,v]=wall.rect;
        if(!contains([a,b],wall.rect,radius))continue;
        const [distance,i,j]=[[a-l,-1,0],[r-a,1,0],[b-u,0,-1],[v-b,0,1]].sort((a,b)=>a[0]-b[0])[0];
        const nx=i*dx-j*dz,nz=i*dz+j*dx;
        return {x:x+distance*nx,z:z+distance*nz,nx,nz,kind:wall.top===height?'wood':wall.top>height?'tree':'metal'};
      }
      return null;
    },
    blocks(x,z,radius) {
      const p=local(x,z);
      return walls.some(wall=>contains(p,wall.rect,radius));
    },
    blocksCamera(x,y,z,radius) {
      if(y<floor-radius||y>floor+2.67+radius) return false;
      const p=local(x,z);
      if(contains(p,[t0-.4,t1+.4,s0-.3,s1+.31],radius)&&y>=floor+2.15-radius) return true;
      if(contains(p,[d0,d1,s1,s1+.092],radius)&&y>=height-radius) return true;
      return walls.some(wall=>y<=wall.top+radius&&contains(p,wall.rect,radius));
    },
    canTalk(x,z) {
      const p=local(x,z);
      return contains(p,layout.room)&&distanceSquared(p,layout.clerk)<2.8**2;
    },
    canCollect(x,z) {
      const p=local(x,z);
      return contains(p,layout.room)&&p[0]<layout.counter[0]&&distanceSquared(p,layout.paper)<1.50**2;
    },
  };
}
