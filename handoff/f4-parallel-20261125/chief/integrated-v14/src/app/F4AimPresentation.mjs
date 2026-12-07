// F4 presentation only. No actor or hit, paint, score, input authority.
export function f4AimCue({splat,hit,blocked,visible,guarded,distance,range,exactRange,charging,lowInk,coverPending,shotMiss,shotPathVerified,nextChargeReach,movingRisk}){
 if(splat===true)return 'SPLAT';
 if(hit===true)return 'HIT';
 if(lowInk===true)return 'LOW_INK';
 if(blocked===true)return 'BARREL_BLOCKED';
 // A stale ballistic sample proves neither cover clearance nor an actionable target.
 if(visible!==true||coverPending===true)return 'NEUTRAL';
 if(exactRange===true&&Number.isFinite(distance)&&distance>=0&&Number.isFinite(nextChargeReach)&&distance<=nextChargeReach+.05)
  return 'CHARGE_REQUIRED';
 // A verified native contact supersedes a tactical range estimate, not an exact limit.
 if((exactRange===true||shotPathVerified!==true)&&Number.isFinite(distance)&&distance>=0&&Number.isFinite(range)&&range>0&&distance>range+0.05)
  return exactRange===true?'OUT_OF_RANGE':'DISTANT_TARGET';
 if(shotMiss===true)return 'SHOT_PATH_MISS';
 if(movingRisk===true&&guarded!==true&&charging!==true&&shotPathVerified===true)return 'MOVING_TARGET';
 return guarded===true?'GUARDED_TARGET':charging===true?'CHARGING':'ON_TARGET';
}
const point=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
const delta=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
// Prediction from an old view must not masquerade as the current ray.
// Sample at most once per six real ticks; hide stale pose/charge samples.
export function f4AimSampleUsable(sample,now){
 return !!sample&&!!now&&Number.isInteger(now.tick)&&Number.isInteger(sample.tick)&&
  now.tick>=sample.tick&&now.tick-sample.tick<=6&&sample.weapon===now.weapon&&
  sample.ordinal===now.ordinal&&sample.grounded===now.grounded&&
  [sample.origin,now.origin,sample.target,now.target,sample.forward,now.forward].every(point)&&
  delta(sample.origin,now.origin)<=.045&&delta(sample.target,now.target)<=.08&&
  delta(sample.forward,now.forward)<=.004&&
  Number.isFinite(sample.charge)&&Number.isFinite(now.charge)&&Math.abs(sample.charge-now.charge)<=.005;
}
export function f4AimSampleDue(lastTick,tick){
 return Number.isSafeInteger(tick)&&tick>=0&&
  (!Number.isSafeInteger(lastTick)||tick<lastTick||tick-lastTick>=6);
}
export function f4AimMarkerVisible(p,depth,width,height){
 return !!p&&[p.x,p.y,depth,width,height].every(Number.isFinite)&&depth<0&&
  width>0&&height>0&&p.x>=0&&p.y>=0&&p.x<=width&&p.y<=height;
}

const visual=(glyph,color,state)=>Object.freeze({glyph,color,state});
const tracking=visual('⊕','#e9fdff','camera-only');
const aimVisuals=Object.freeze({
 SPLAT:visual('✦','#ffce63','result'),
 HIT:visual('×','#fff','result'),
 LOW_INK:visual('–','#ffce63','resource'),
 BARREL_BLOCKED:visual('⊘','#ffce63','blocked'),
 SHOT_PATH_MISS:visual('○','#ffce63','blocked'),
 NEUTRAL:visual('+','#e9fdff','neutral'),
 OUT_OF_RANGE:visual('○','#a7b6c2','range'),
 DISTANT_TARGET:visual('○','#a7b6c2','range'),
 GUARDED_TARGET:visual('◇','#ffce63','guard'),
 CHARGE_REQUIRED:visual('◌','#a7b6c2','charge'),
 CHARGING:visual('◌','#a7b6c2','charge'),
 ON_TARGET:visual('⊙','#e9fdff','path-prediction'),
 MOVING_TARGET:visual('⌁','#ffce63','motion'),
});
// The visual distinction is not a new authority. The reticle can track a
// camera target without displaying the predictor's center dot; only the
// existing verified path may draw that dot. HIT stays a real result.
export function f4AimVisual(cue,verifiedPath,normalF4){
 if(cue==='ON_TARGET'&&normalF4===true&&verifiedPath!==true)return tracking;
 return Object.hasOwn(aimVisuals,cue)?aimVisuals[cue]:aimVisuals.NEUTRAL;
}
