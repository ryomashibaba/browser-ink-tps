/** Optional human front-route presentation. Coordinates are suggestions until
 * the ordinary native Recast/Rapier route audit supplies a supported step. */
export type FrontFoot=readonly [number,number,number];
const sane=(p:readonly number[]):p is FrontFoot=>p.length===3&&p.every(Number.isFinite);
export function f4FrontTargets(foot:FrontFoot, guide:readonly FrontFoot[]):number[]{
 if(!sane(foot)||guide.length<2||guide.some(p=>!sane(p))||
    foot[2]<27||foot[2]>76)return [];
 // Paths are authored toward the A return. Near same-height anchors lead
 // back toward center; never jump straight to a lower overlapping deck.
 const candidates=guide.flatMap((p,i)=>{
  const d=Math.hypot(p[0]-foot[0],p[2]-foot[2]);
  return p[2]<foot[2]-.65&&d>=.9&&d<=13&&Math.abs(p[1]-foot[1])<=1.35?
   [{i,d}]:[];
 });
 candidates.sort((a,b)=>a.d-b.d||a.i-b.i);
 return candidates.slice(0,2).map(x=>x.i);
}
const FRONT_ARROWS=['↑','↗','→','↘','↓','↙','←','↖'] as const;
const ARROW_SECTOR=Math.PI/4;
const ARROW_HYSTERESIS=Math.PI/30; // 6 degrees; changes beyond the adjacent edge remain immediate.
type FrontArrow=(typeof FRONT_ARROWS)[number];
export function f4FrontArrow(foot:FrontFoot,step:FrontFoot,forward:{x:number;z:number},previous?:string|null):FrontArrow|null{
 if(!sane(foot)||!sane(step)||!Number.isFinite(forward.x)||!Number.isFinite(forward.z)||
    Math.hypot(forward.x,forward.z)<.25)return null;
 const dx=step[0]-foot[0],dz=step[2]-foot[2];
 if(Math.hypot(dx,dz)<.12)return null;
 const ahead=forward.x*dx+forward.z*dz, right=-forward.z*dx+forward.x*dz;
 const bearing=Math.atan2(right,ahead);
 const previousIndex=FRONT_ARROWS.findIndex(arrow=>arrow===previous);
 if(previousIndex!==-1){
  const delta=bearing-previousIndex*ARROW_SECTOR;
  const shortest=Math.atan2(Math.sin(delta),Math.cos(delta));
  if(Math.abs(shortest)<=ARROW_SECTOR/2+ARROW_HYSTERESIS)return FRONT_ARROWS[previousIndex]??null;
 }
 return FRONT_ARROWS[(Math.round(bearing/ARROW_SECTOR)+8)%8]??null;
}
export function f4FrontSampleCurrent(now:number,at:number,foot:FrontFoot,origin:FrontFoot):boolean{
 return Number.isSafeInteger(now)&&Number.isSafeInteger(at)&&now>=at&&now-at<24&&
  sane(foot)&&sane(origin)&&Math.abs(foot[1]-origin[1])<=.48&&
  Math.hypot(foot[0]-origin[0],foot[2]-origin[2])<=1;
}
export function f4FrontStepAhead(foot:FrontFoot,step:FrontFoot,origin:FrontFoot):boolean{
 if(!sane(foot)||!sane(step)||!sane(origin))return false;
 const vx=step[0]-origin[0],vz=step[2]-origin[2];
 const remainingPlane=(step[0]-foot[0])*vx+(step[2]-foot[2])*vz;
 return remainingPlane>.08*Math.hypot(vx,vz);
}
