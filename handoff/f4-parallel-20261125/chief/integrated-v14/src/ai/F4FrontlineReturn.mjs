// F4 native walking proposal policy only. No teleport, path, attack, HP,
// floor ownership or lifecycle authority. All dimensions are provisional.
const point=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const validSign=s=>s===1||s===-1;
const ownDepth=(p,s)=>-p.z*s;
// The proposed endpoint must leave room for a same-floor ally or another
// active approach. Different storeys don't reserve space from one another.
export function f4SupportLaneClear(candidate,occupants,reservations){
 if(!point(candidate)||!Array.isArray(occupants)||!Array.isArray(reservations))return false;
 const nearby=p=>point(p)&&Math.abs(p.y-candidate.y)<=.65&&dist(p,candidate)<1.5;
 return !occupants.some(nearby)&&!reservations.some(nearby);
}
export function f4RankReturnAllies({foot,forwardSign,role,allies,occupants=[],reservations=[]}){
 if(!point(foot)||!validSign(forwardSign)||!Array.isArray(allies)||
    !['FRONT','MID','ANCHOR'].includes(role)||ownDepth(foot,forwardSign)<=12||
    ownDepth(foot,forwardSign)>=36)return [];
 const behind=role==='ANCHOR'?3.8:role==='MID'?3:2.5;
 const out=[];
 for(const a of allies){
  if(!a||a.eligible!==true||typeof a.id!=='string'||!point(a.foot)||
     Math.abs(a.foot.y-foot.y)>.45||ownDepth(a.foot,forwardSign)<8||
     ownDepth(a.foot,forwardSign)>23||dist(foot,a.foot)>13||
     (a.foot.z-foot.z)*forwardSign<1)continue;
  // Stay behind the live ally, never route to their occupied capsule.
  for(const lateral of [-1.35,1.35]){
   const p={x:a.foot.x+lateral,y:a.foot.y,z:a.foot.z-forwardSign*behind};
   const travel=dist(foot,p),progress=(p.z-foot.z)*forwardSign;
   if(travel<.7||travel>10||progress<.5||ownDepth(p,forwardSign)<=12||
      !f4SupportLaneClear(p,occupants,reservations))continue;
   out.push({allyId:a.id,point:p,score:progress*.25-travel*.12});
  }
 }
 return out.sort((a,b)=>b.score-a.score||(a.allyId<b.allyId?-1:a.allyId>b.allyId?1:0));
}
export function f4ReturnJoined(foot,forwardSign,allies){
 return point(foot)&&validSign(forwardSign)&&Array.isArray(allies)&&
  allies.some(a=>a?.eligible===true&&point(a.foot)&&ownDepth(a.foot,forwardSign)>=6&&
   ownDepth(a.foot,forwardSign)<=20&&Math.abs(a.foot.y-foot.y)<=.45&&dist(foot,a.foot)<=3.5);
}
export function f4CenterHoldDue(s){
 if(!s||!point(s.foot)||!validSign(s.forwardSign)||s.recovering||
    !['ANCHOR','MID','FRONT'].includes(s.role)||!['EVEN','PRESS','REGROUP'].includes(s.posture)||
    !Number.isSafeInteger(s.tick)||!Number.isSafeInteger(s.nextTick)||s.tick<s.nextTick||
    !Array.isArray(s.allies)||!Array.isArray(s.transferPoints))return false;
 const depth=ownDepth(s.foot,s.forwardSign);
 if(depth<6.5||depth>10||s.posture==='PRESS'||s.posture!=='REGROUP'&&s.role!=='ANCHOR')return false;
 if(s.transferPoints.some(p=>point(p)&&dist(p,s.foot)<2))return false;
 // A rear guard is useful only if a real nearby ally is ahead.
 return s.allies.some(a=>a?.eligible===true&&point(a.foot)&&Math.abs(a.foot.y-s.foot.y)<=.65&&
  dist(s.foot,a.foot)<=9&&(a.foot.z-s.foot.z)*s.forwardSign>1.5);
}
export function f4CenterHoldCandidates(s){
 if(!f4CenterHoldDue(s))return [];
 return [-2,2,-1,1].map(dx=>({x:s.foot.x+dx,y:s.foot.y,z:s.foot.z}))
  .filter(p=>!s.transferPoints.some(a=>point(a)&&dist(p,a)<2)&&
    !s.allies.some(a=>a?.eligible===true&&point(a.foot)&&Math.abs(a.foot.y-p.y)<=.65&&dist(a.foot,p)<1.5));
}
