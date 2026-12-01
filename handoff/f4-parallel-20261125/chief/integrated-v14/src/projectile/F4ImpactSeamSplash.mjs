// Bounded secondary droplets from actual ordinary shooter impacts.
// A proposal is not paint. Both the first physical contact and the
// existing registered/backed CPU raster must accept the destination.
const finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
const limit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function f4ImpactSeamProbe({point,normal,velocity,radius,wall}){
 if(!finite(point)||!finite(normal)||!finite(velocity)||!Number.isFinite(radius)||radius<.12||radius>2||
    typeof wall!=='boolean')return null;
 const len=Math.hypot(normal.x,normal.y,normal.z);
 if(len<.95||len>1.05)return null;
 const n={x:normal.x/len,y:normal.y/len,z:normal.z/len};
 const into=velocity.x*n.x+velocity.y*n.y+velocity.z*n.z;
 if(into>=-.05)return null; // No backside or departing impact.
 const reach=limit(radius*.80,.14,.48);
 const gap=.045;
 const start={x:point.x+n.x*gap,y:point.y+n.y*gap,z:point.z+n.z*gap};
 if(wall){
  if(Math.abs(n.y)>.15)return null;
  // Downward runoff from the exposed face; never enter the wall.
  const horizontal=Math.hypot(n.x,n.z);
  if(horizontal<.98)return null;
  return {start,end:{x:start.x,y:start.y-reach,z:start.z},reach,
    kind:'FLOOR',radiusU:limit(radius*.36,.07,.19),radiusV:limit(radius*.29,.06,.15)};
 }
 if(n.y<.94)return null; // No crest projection off a steep ramp.
 const speed=Math.hypot(velocity.x,velocity.z);
 if(speed<.1)return null;
 // Short forward splash at the surface, only when the first actual
 // contact is a wall facing the incoming movement.
 return {start,end:{x:start.x+velocity.x/speed*reach,y:start.y,z:start.z+velocity.z/speed*reach},
   reach,kind:'WALL',radiusU:limit(radius*.30,.07,.16),radiusV:limit(radius*.36,.07,.19)};
}
export function f4ImpactSeamAccept(probe,contact){
 if(!probe||!contact||!finite(contact.point)||!finite(contact.normal)||
    !Number.isFinite(contact.distance)||contact.distance<.005||
    contact.distance>probe.reach+1e-6||contact.sameSurface!==false||
    contact.mapped!==true||contact.paintable!==true||contact.activeCell!==true)return false;
 const n=contact.normal,len=Math.hypot(n.x,n.y,n.z);
 if(len<.95||len>1.05)return false;
 const d={x:probe.end.x-probe.start.x,y:probe.end.y-probe.start.y,z:probe.end.z-probe.start.z};
 if((d.x*n.x+d.y*n.y+d.z*n.z)/Math.max(probe.reach,1e-6)>-.25)return false;
 if(probe.kind==='FLOOR')return contact.wall===false&&n.y/len>=.94;
 if(probe.kind==='WALL')return contact.wall===true&&Math.abs(n.y/len)<=.15;
 return false;
}
