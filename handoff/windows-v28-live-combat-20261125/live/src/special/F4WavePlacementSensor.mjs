// Version 7.2.0 GP0 sensor parameters from Leanny/splat3 data/parameter/720/weapon/WeaponSpShockSonar.game__GameParameterTable.json.
// F4 uses real feet, conservatively approximating the original body/cylinder overlap.
// This code never grants damage, paint, score or target visibility on its own.
export function f4WavePlacementRadius(age, waveRadius) {
  if (!Number.isSafeInteger(age) || age<4 || age>57 || !Number.isFinite(waveRadius) || waveRadius<=0) return 0;
  // Version 720 generator data: discrete, conservative thresholds.
  return waveRadius*(age>=18?.615:age>=10?.4:.19);
}

export function f4WavePlacementContains(center, foot, age, waveRadius) {
  if (![center,foot].every(p=>p && [p.x,p.y,p.z].every(Number.isFinite))) return false;
  const radius=f4WavePlacementRadius(age,waveRadius);
  if(radius<=0) return false;
  const scale=waveRadius/20; // GP0 raw wave radius: 20 units; local F4 radius is 5.6m.
  const dy=foot.y-center.y;
  return dy>=-5.2*scale && dy<=2.8*scale && Math.hypot(foot.x-center.x,foot.z-center.z)<=radius;
}

export function f4WavePlacementExpiry(placementTick,tick,existingExpiry=0) {
  if (!Number.isSafeInteger(placementTick)||placementTick<0||!Number.isSafeInteger(tick)||tick-placementTick<4||tick-placementTick>57||tick>=10800) return null;
  // Provisional interpretation of MarkingFrame=45: refresh while in range, never shorten a longer mark.
  return Math.max(Number.isSafeInteger(existingExpiry)?existingExpiry:0, tick+45);
}
