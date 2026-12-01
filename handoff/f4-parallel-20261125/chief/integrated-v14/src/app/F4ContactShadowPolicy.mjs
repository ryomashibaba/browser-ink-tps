// Optical-only local contact shadows; no motion, surface or ink authority.
const finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
export function f4ContactShadowProbes(foot,radius){
 if(!finite(foot)||!Number.isFinite(radius)||radius<.12||radius>.34)return [];
 // Eight perimeter samples plus center. The visible disc is smaller
 // than the sampled ring, allowing bounded interpolation without overhang.
 return [{x:foot.x,z:foot.z},...Array.from({length:8},(_,i)=>({
  x:foot.x+Math.cos(i*Math.PI/4)*radius,z:foot.z+Math.sin(i*Math.PI/4)*radius
 }))].map(p=>({from:{x:p.x,y:foot.y+.18,z:p.z},to:{x:p.x,y:foot.y-.13,z:p.z}}));
}
export function f4ContactShadowSupport(foot,radius,hits){
 if(!finite(foot)||!Number.isFinite(radius)||radius<.12||radius>.34||!Array.isArray(hits)||hits.length!==9)return null;
 const c=hits[0];
 if(!c||typeof c.solidId!=='string'||!c.solidId||!finite(c.point)||Math.abs(c.point.y-foot.y)>.10)return null;
 for(const hit of hits){
  if(!hit||hit.solidId!==c.solidId||!finite(hit.point)||!finite(hit.normal)||
     hit.normal.y<.995||Math.abs(hit.point.y-c.point.y)>.018)return null;
 }
 return {x:foot.x,y:c.point.y+.012,z:foot.z,diameter:radius*1.3};
}
export function f4ContactShadowCacheValid(sample,foot,tick){
 return !!sample&&finite(foot)&&finite(sample.foot)&&Number.isSafeInteger(tick)&&
  Number.isSafeInteger(sample.tick)&&tick>=sample.tick&&tick-sample.tick<=12&&
  Math.hypot(foot.x-sample.foot.x,foot.z-sample.foot.z)<=.035&&
  Math.abs(foot.y-sample.foot.y)<=.015;
}
