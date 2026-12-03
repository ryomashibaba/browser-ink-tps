// F4 tactical decisions only. Existing physical weapons and ink system own all effects.
export function recoveringInk(previous,ink,capacity){
 if(!Number.isFinite(ink)||!Number.isFinite(capacity)||capacity<=0||ink<0||ink>capacity+1e-6)return false;
 return previous===true?ink<capacity*.45:ink<=capacity*.18;
}

// Recovery is attainable on owned ink, not granted by steering. A bot
// already cut off on enemy ink may still take real cover as an escape leg.
export function recoveryRetreatTier(ink,covered,currentInk){
 if(typeof covered!=='boolean')return -1;
 if(ink==='OWN')return covered?4:2;
 if(ink==='NEUTRAL')return covered?3:1;
 if(ink==='UNKNOWN')return covered?2:0;
 return ink==='ENEMY'&&covered&&currentInk==='ENEMY'?0:-1;
}

export function recoveryAction(s){
 if(!s||s.recovering!==true)return "NORMAL";
 if(s.committed===true)return "FINISH";
 if(![s.ink,s.minCost,s.range].every(Number.isFinite)||s.minCost<=0||s.range<=0||s.ink+1e-6<s.minCost)return "RECOVER";
 if(s.visible===true&&Number.isFinite(s.distance)&&s.distance>=0&&s.distance<=Math.min(s.range,Math.max(2,s.range*.55)))return "DEFEND";
 return "RECOVER";
}

export function shouldThrowCombatSub(s){
 if(!s||!["pulse-bomb","snap-bomb","anchor-bomb","torpedo"].includes(s.subId)||s.visible!==true||s.mainTargetVisible!==false||s.committed!==false||s.recovering!==false)return false;
 if(![s.ink,s.cost,s.capacity,s.distance,s.mainRange,s.subMin,s.subMax].every(Number.isFinite)||
 s.capacity<=0||s.cost<=0||s.ink>s.capacity+1e-6||s.mainRange<=0||s.subMin<0||s.subMax<s.subMin)return false;
 return s.ink-s.cost>=s.capacity*.25-1e-6&&s.distance>s.mainRange&&s.distance>=s.subMin&&s.distance<=s.subMax;
}

// Playable F4 only: prefer a paid main in close combat, preserve recovery,
// and choose subs by their actual implemented roles. No aim or effect grant.
export function f4CombatSubIntent(s){
 const none='NONE';
 if(!s||s.visible!==true||s.committed!==false||s.recovering!==false||
    ![s.ink,s.cost,s.capacity,s.distance,s.mainRange,s.subMin,s.subMax,s.hp,s.heightDelta].every(Number.isFinite)||
    s.capacity<=0||s.cost<=0||s.ink>s.capacity+1e-6||s.hp<=0||
    s.mainRange<=0||s.subMin<0||s.subMax<s.subMin||s.distance<s.subMin||s.distance>s.subMax||
    s.ink-s.cost<s.capacity*.25-1e-6)return none;
 const main=s.mainTargetVisible===true;
 const outside=s.distance>s.mainRange&&!main;
 const edge=main&&s.distance>=s.mainRange*.85;
 const pressured=s.recentHit===true;
 const ample=s.ink-s.cost>=s.capacity*.30-1e-6;
 if(s.subId==='sprinkler')return none; // Not a direct enemy-aiming weapon.
 if(s.subId==='poison-mist'){
  // A control field helps exposed approach pressure; never pretend it
  // deals damage. Avoid replacing a close, reachable main action.
  return outside||edge&&pressured&&ample?'CONTROL':none;
 }
 if(s.subId==='curling-bomb'){
  // Ground-contact route only, small vertical difference; the actual
  // projectile still owns ricochet, paint, support and damage.
  return outside&&Math.abs(s.heightDelta)<=.55?'LANE':none;
 }
 if(!['pulse-bomb','snap-bomb','anchor-bomb','torpedo'].includes(s.subId))return none;
 if(outside)return 'POKE';
 // A distant main-range edge may be contested by a tracking torpedo or
 // contact bomb, but only under actual pressure and with spare ink.
 if(edge&&pressured&&ample&&(s.subId==='torpedo'||s.subId==='snap-bomb'))return 'PRESSURE';
 return none;
}
export function f4TurfSubAllowed(subId,ink,cost,capacity,recovering){
 if(recovering||![ink,cost,capacity].every(Number.isFinite)||capacity<=0||cost<=0||
    ink>capacity+1e-6||ink-cost<capacity*.25-1e-6)return false;
 // Mist is a control field, not a turf-paint substitute.
 return ['pulse-bomb','snap-bomb','anchor-bomb','torpedo','curling-bomb','sprinkler'].includes(subId);
}

export function mergedRecovery(previous,next){
 if(![previous,next].every(Number.isFinite)||previous<0||next<0)return null;
 return Math.max(previous,next);
}
