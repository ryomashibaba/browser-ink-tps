// F4 CPU decision policy only; the caller owns real weapon/ink/physical authority.
export function chooseRailRelease(s,rail){
 const reset={heldSeconds:0,releaseFraction:null};
 if(!s||typeof rail!=="function"||![s.heldSeconds,s.dt,s.fullSeconds,s.minSeconds,s.distance,s.ink].every(Number.isFinite)||
  s.heldSeconds<0||s.dt<=0||s.fullSeconds<=0||s.minSeconds<0||s.minSeconds>s.fullSeconds||s.distance<=0||s.ink<0)return reset;
 const min=s.minSeconds/s.fullSeconds;
 const full=rail(1),minimum=rail(min);
 if(!full||!minimum||![full.range,full.inkCost,minimum.inkCost].every(Number.isFinite)||
  s.distance>full.range||s.ink+1e-6<minimum.inkCost)return reset;
 const heldSeconds=Math.min(s.fullSeconds,s.heldSeconds+s.dt);
 const fraction=heldSeconds/s.fullSeconds;
 const waiting={heldSeconds,releaseFraction:null};
 if(fraction+1e-8<min)return waiting;
 const shot=rail(fraction);
 if(!shot||![shot.range,shot.inkCost].every(Number.isFinite))return reset;
 const affordable=shot.inkCost<=s.ink+1e-6;
 const reaches=shot.range>=s.distance;
 const fullAffordable=full.inkCost<=s.ink+1e-6;
 // Close pressure still favors a quick shot. Outside pressure range, a
 // partially filled tank should use the strongest *earned* charge it can
 // pay for, rather than firing at the first reachable tick. The catalog
 // rail curve has monotonic cost/range; inspect only the next step.
 const emergency=s.turfShot!==true&&(s.distance<=5||(s.recentlyHit===true&&s.distance<=11));
 let lastAffordableStep=false;
 if(!fullAffordable&&affordable){
  const next=rail(Math.min(1,(heldSeconds+s.dt)/s.fullSeconds));
  if(!next||!Number.isFinite(next.inkCost))return reset;
  lastAffordableStep=next.inkCost>s.ink+1e-6;
 }
 const ready=fraction>=1-1e-8||lastAffordableStep||
  emergency&&fraction>=Math.max(min,.35);
 if(ready&&affordable&&reaches)return {heldSeconds,releaseFraction:fraction};
 // No charge assignment or clamping to a cheaper fraction: either the
 // actual held charge is legal and reaches, or recovery can take over.
 if(!affordable||lastAffordableStep&&!reaches)return reset;
 return waiting;
}

export function reachablePreference(origin,candidates,preferred,range){
 if(!preferred||!origin||!Array.isArray(candidates)||!Number.isFinite(range)||range<=0)return null;
 const c=candidates.find(e=>e?.id===preferred);
 return validPoint(origin)&&f4HasSampleInReach(origin,c,Math.min(32,range))?preferred:null;
}


// Provisional weapon-class tactics: rank only real body samples that the
// existing physical sight selector subsequently verifies. Never grant a hit.
// Short-range weapons favor closing threats; anchors favor a usable lane
// near their outer envelope, but still respond to immediate pressure.
const tacticalProfiles=Object.freeze({
 SHOOTER:[.48,.30,.14],DUALIES:[.37,.22,.13],
 CHARGER:[.79,.85,.10],SPLATLING:[.72,.70,.12],
 SLOSHER:[.55,.45,.15],BLASTER:[.66,.65,.12],
 ROLLER:[.30,.20,.11],BRUSH:[.24,.15,.10],
 BRELLA:[.48,.40,.20],STRINGER:[.78,.78,.12],
 SPLATANA:[.40,.32,.14]
});
const f4UrgentRadius=reach=>Math.min(2.4,Math.max(.85,reach*.22));
const validPoint=p=>!!p&&[p.x,p.y,p.z].every(Number.isFinite);
const f4Distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const f4SampleDistance=(origin,body,sample,index,reach)=>{
 if(!validPoint(sample)||(index>0&&(sample.x!==body.x||sample.z!==body.z||Math.abs(sample.y-body.y)>.4)))return Infinity;
 const distance=f4Distance(origin,sample);
 return distance>=.2&&distance<=reach?distance:Infinity;
};
// Preference and cache hints only need to know whether a legal sample exists.
function f4HasSampleInReach(origin,c,reach){
 if(!validPoint(c?.body))return false;
 return Number.isFinite(f4SampleDistance(origin,c.body,c.body,0,reach))||
  (c.alternateHitPoints??[]).some((point,i)=>Number.isFinite(f4SampleDistance(origin,c.body,point,i+1,reach)));
}
function f4AllyTargetVotes(tactics,id){
 return Array.isArray(tactics?.allyTargets)?tactics.allyTargets.filter(x=>x===id).length:0;
}
export function f4TargetCrowded(tactics,id){
 return !!id&&f4AllyTargetVotes(tactics,id)>=2;
}
function f4LongerTargetScore(id,d,reach,tactics,retaliating){
 const profile=tacticalProfiles[tactics?.weaponClass];
 if(!Array.isArray(profile))return d;
 const [ideal,bandWeight,focus]=profile;
 const fraction=d/reach;
 const votes=f4AllyTargetVotes(tactics,id);
 // One existing ally engagement is useful. Avoid three bots committing to
 // a single target when another nearly equivalent exposed lane exists.
 const teamwork=votes===1?-focus:votes>=2?.12:0;
 const retained=tactics.retainedTarget===id?-.055:0;
 // Recent damage is meaningful, not a command to ignore a more useful
 // visible lane. With no kit tactics the original preference stays absolute.
 const retaliation=retaliating?-.16:0;
 return fraction*.55+Math.abs(fraction-ideal)*bandWeight+teamwork+retained+retaliation;
}

// A still-valid distant sight cache must not mask a new point-blank enemy.
// This is only a refresh hint: the fresh selector still admits via real rays.
function f4CloseThreatNeedsRefresh(origin,candidates,cachedId,reusedPoint,reach,tactics){
 if(!Object.hasOwn(tacticalProfiles,tactics?.weaponClass??''))return false;
 const radius=f4UrgentRadius(reach);
 // The caller rechecks only the selected point. A closer alternate
 // on the same actor may be covered and cannot keep a farther aim cached.
 if(f4Distance(origin,reusedPoint)<=radius)return false;
 return candidates.some(c=>c?.id&&c.id!==cachedId&&
  f4HasSampleInReach(origin,c,radius));
}

// A distant incumbent remains valid only after all current urgent lanes are checked.
// A current short-range incumbent is not protection against an even
// closer exposed rival. Keep negative proof only for unchanged ray
// endpoints, and only briefly: no cache can grant sight or damage.
export function chooseF4CachedUrgentHandoff(state,blocked,previous,guarded){
 const {origin,incumbent,incumbentId,candidates,reach,tactics,frame}=state;
 const empty={selection:null,cover:undefined,rays:0,coverRejects:0};
 if(!validPoint(origin)||!validPoint(incumbent)||!Number.isFinite(reach)||reach<=0||
    !Object.hasOwn(tacticalProfiles,tactics?.weaponClass??'')||!Number.isSafeInteger(frame))return empty;
 const envelope=Math.min(32,reach);
 const distance=f4Distance(origin,incumbent);
 const radius=f4UrgentRadius(envelope);
 const incumbentUrgent=distance<=radius;
 // Pass over negligible nearest-point jitter to preserve aim continuity.
 const admitted=incumbentUrgent?distance-.20:radius;
 if(admitted<.2)return empty;
 const seen=[];
 for(const [i,c] of candidates.entries()){
  if(!c?.id||c.id===incumbentId||!validPoint(c.body))continue;
  const y=new Set();
  for(const [index,point] of [c.body,...(c.alternateHitPoints??[])].entries()){
   const meters=f4SampleDistance(origin,c.body,point,index,admitted);
   if(!Number.isFinite(meters)||y.has(point.y))continue;
   y.add(point.y);
   seen.push({id:c.id,point,meters,bodyDistance:f4Distance(origin,c.body),i,index});
  }
 }
 if(!seen.length)return empty;
 seen.sort((a,b)=>a.meters-b.meters||a.bodyDistance-b.bodyDistance||a.i-b.i||a.index-b.index);
 const reused=previous&&f4Distance(origin,previous.origin)===0?previous.tested:undefined;
 const tested=new Map();
 let rays=0,coverRejects=0;
 for(const {id,point} of seen){
  const key=JSON.stringify([id,point.x,point.y,point.z]);
  const prior=reused?.get(key);
  if(prior!==undefined&&frame>=prior&&frame-prior<3){tested.set(key,prior);continue;}
  // Bound extra close-incumbent probes; distant incumbents must yield to
  // any urgent visible lane (bounded by the real enemy roster).
  // Regular full-sight refresh still uses the entire legal roster.
  if(incumbentUrgent&&rays>=4)continue;
  rays++;
  if(!blocked(origin,point)){
   if(guarded?.(origin,point))continue; // mobile shield; do not cache as terrain
   return {selection:{actorId:id,target:point},cover:undefined,rays,coverRejects};
  }
  coverRejects++;
  tested.set(key,frame);
 }
 return {selection:null,cover:{origin:{...origin},tested},rays,coverRejects};
}

// F4 terrain is multi-level. A fixed original-source vertical band can
// exclude a genuinely reachable exposed body. Use a conservative 3D
// weapon envelope and the caller's actual stage ray, never a hit grant.
export function chooseF4PhysicalSight(origin,candidates,blocked,preferred=null,range=32,preferenceRange=12,tactics,guarded){
 const empty={actorId:null,target:null,rays:0,coverRejects:0};
 if(!validPoint(origin)||!Array.isArray(candidates)||typeof blocked!=='function'||!Number.isFinite(range)||range<=0)return empty;
 const reach=Math.min(32,range),pref=Number.isFinite(preferenceRange)?Math.max(0,Math.min(reach,preferenceRange)):0;
 const playsF4=Object.hasOwn(tacticalProfiles,tactics?.weaponClass??'');
 const urgentRadius=f4UrgentRadius(reach);
 // Collect legal points once per decision. The two actual ray phases
 // never recompute these distances or retry duplicate hit-volume points.
 const rows=[];
 for(const [i,c] of candidates.entries()){
  if(!c?.id||!validPoint(c.body))continue;
  const d=f4Distance(c.body,origin),points=[],vertical=new Set();
  for(const [index,point] of [c.body,...(c.alternateHitPoints??[])].entries()){
   const distance=f4SampleDistance(origin,c.body,point,index,reach);
   if(!Number.isFinite(distance)||vertical.has(point.y))continue;
   vertical.add(point.y);points.push({point,distance,index});
  }
  if(points.length)rows.push({c,i,d,points,
   retaliating:c.id===preferred&&points.some(sample=>sample.distance<=pref)});
 }
 let rays=0,coverRejects=0,guardedFallback=null;
 const check=(id,point)=>{
  rays++;
  if(blocked(origin,point)){coverRejects++;return null;}
  if(playsF4&&guarded?.(origin,point)){guardedFallback??={actorId:id,target:point};return null;}
  return {actorId:id,target:point,rays,coverRejects};
 };
 // Order urgent *points*, not actors. A blocked chest must not award
 // its rank to a farther shoulder while another closer point is exposed.
 // Probe each legal point at most once; normal kit/team lane order remains.
 if(playsF4){
  const urgent=[];
  for(const {c,points,i,d} of rows)for(const sample of points){
   if(sample.distance<=urgentRadius)urgent.push({...sample,id:c.id,i,d});
  }
  urgent.sort((a,b)=>a.distance-b.distance||a.d-b.d||a.i-b.i||a.index-b.index);
  for(const {id,point} of urgent){
   const hit=check(id,point);
   if(hit)return hit;
  }
 }
 // Rank the longer F4 lanes by their actual hit-volume point as well.
 // A covered center must not lend its ideal weapon range to a shoulder
 // in a poorer lane. Reuse the already measured distances and cast each
 // sample at most once, with stable actor and center-first ties.
 if(playsF4){
  const lanes=[];
  for(const {c,i,points} of rows)for(const {point,distance,index} of points){
   if(distance<=urgentRadius)continue;
   lanes.push({id:c.id,i,point,distance,index,
    score:f4LongerTargetScore(c.id,distance,reach,tactics,c.id===preferred&&distance<=pref)});
  }
  lanes.sort((a,b)=>a.score-b.score||a.distance-b.distance||a.i-b.i||a.index-b.index);
  for(const {id,point} of lanes){
   const hit=check(id,point);
   if(hit)return hit;
  }
  return {...(guardedFallback??{actorId:null,target:null}),rays,coverRejects};
 }
 // Do not transfer preference to an out-of-band point merely because
 // another point on the actor is in range: that closer point may be behind
 // cover. Rank the eligible and fallback samples separately, keeping the
 // existing actor ordering and center-first order within each band.
 const ordered=rows.flatMap(row=>{
  const group=(points,retaliating)=>({...row,points,retaliating,
   score:f4LongerTargetScore(row.c.id,row.d,reach,tactics,retaliating)});
  if(!row.retaliating)return [group(row.points,false)];
  const inBand=row.points.filter(p=>p.distance<=pref);
  const fallback=row.points.filter(p=>p.distance>pref);
  return fallback.length?[group(inBand,true),group(fallback,false)]:[group(inBand,true)];
 }).sort((a,b)=>(Number(b.retaliating)-Number(a.retaliating))||
  a.score-b.score||a.d-b.d||a.i-b.i);
 for(const {c,points} of ordered)for(const {point} of points){
  const hit=check(c.id,point);
  if(hit)return hit;
 }
 return {actorId:null,target:null,rays,coverRejects};
}

// Try only the caller's current real hit-volume sample offsets, in order.
// A ray is optical admission only; actual weapon collision still owns damage.
export function chooseF4LaunchPoint(origin,body,offsets,range,blocked){
 const valid=p=>!!p&&[p.x,p.y,p.z].every(Number.isFinite);
 if(!valid(origin)||!valid(body)||!Array.isArray(offsets)||!Number.isFinite(range)||range<=0||typeof blocked!=='function')
  return {point:null,offsetY:null,reason:'OUT_OF_RANGE'};
 const seen=new Set();
 let inRange=false;
 for(const offsetY of offsets){
  if(!Number.isFinite(offsetY)||seen.has(offsetY))continue;
  seen.add(offsetY);
  const point={x:body.x,y:body.y+offsetY,z:body.z};
  const d=Math.hypot(point.x-origin.x,point.y-origin.y,point.z-origin.z);
  if(!Number.isFinite(d)||d<1e-6||d>range)continue;
  inRange=true;
  if(!blocked(origin,point))return {point,offsetY,reason:null};
 }
 return {point:null,offsetY:null,reason:inRange?'COVERED':'OUT_OF_RANGE'};
}

// F4 cache uses the same 3D envelope as fresh sight. The caller MUST
// reray the returned current physical point; cached visibility is not authority.
export function reuseF4PhysicalSight(cached,frame,origin,candidates,range,tactics,checkUrgentAtHandoff=false){
 const valid=p=>!!p&&[p.x,p.y,p.z].every(Number.isFinite);
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
 if(!cached?.actorId||!Number.isSafeInteger(cached.frame)||!Number.isSafeInteger(frame)||
    frame<cached.frame||frame-cached.frame>=8||!valid(origin)||!valid(cached.origin)||
    !valid(cached.target)||!Array.isArray(candidates)||!Number.isFinite(range)||range<=0||
    distance(origin,cached.origin)>.20)return null;
 const actor=candidates.find(c=>c?.id===cached.actorId);
 if(!valid(actor?.body))return null;
 const reach=Math.min(32,range);
 let best=null,bestDelta=Infinity;
 for(const [i,p] of [actor.body,...(actor.alternateHitPoints??[])].entries()){
  if(!valid(p)||(i>0&&(p.x!==actor.body.x||p.z!==actor.body.z||Math.abs(p.y-actor.body.y)>.4)))continue;
  const d=distance(origin,p),delta=distance(cached.target,p);
  if(d<.2||d>reach||delta>.20||delta>=bestDelta)continue;
  best=p;bestDelta=delta;
 }
 if(best&&!checkUrgentAtHandoff&&f4CloseThreatNeedsRefresh(origin,candidates,actor.id,best,reach,tactics))return null;
 // New allied focus invalidates a non-urgent estimate once. The fresh
 // selection rerays all admitted samples; covered alternatives grant no hit.
 if(best&&cached.teamFocusCrowded===false&&Object.hasOwn(tacticalProfiles,tactics?.weaponClass??'')&&
    f4TargetCrowded(tactics,actor.id)&&distance(origin,best)>f4UrgentRadius(reach)&&
    candidates.some(c=>c?.id&&c.id!==actor.id&&!f4TargetCrowded(tactics,c.id)&&f4HasSampleInReach(origin,c,reach)))return null;
 return best;
}
