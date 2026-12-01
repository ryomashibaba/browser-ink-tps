// Shared read-only F4 Rotor burst plan and presentation.
const clamp01=x=>Math.max(0,Math.min(1,x));
export function f4RotorBurstPlan(profile,seconds){
 const {chargeSeconds:full,firstChargeSeconds:first,minChargeSeconds:min,burstMaxShots:max}=profile??{};
 if(![full,first,min,max,seconds].every(Number.isFinite)||full<=0||first<=0||first>full||min<0||min>first||
    !Number.isInteger(max)||max<3||seconds+1e-8<min)return null;
 const charge=Math.max(0,Math.min(full,seconds));
 const p=clamp01((charge-min)/Math.max(first-min,1e-6));
 const q=first<full?clamp01((charge-first)/(full-first)):0;
 const half=Math.max(3,Math.round(max*.5));
 const shots=charge+1e-6>=first?Math.round(half+(max-half)*q):Math.max(3,Math.round(half*p));
 return {charge,shots:Math.min(max,shots)};
}
export function f4RotorBurstMeter(profile,seconds,remaining){
 const plan=f4RotorBurstPlan(profile,seconds);
 if(!plan||!Number.isInteger(remaining)||remaining<=0||remaining>plan.shots)
  return {percent:0,ring:0};
 const charge=plan.charge*remaining/plan.shots;
 return {percent:100*clamp01(charge/profile.chargeSeconds),
  ring:charge+1e-6>=profile.chargeSeconds?2:charge+1e-6>=profile.firstChargeSeconds?1:0};
}
// Pool pressure is not an emitted shot. No catch-up cadence, no resource
// bypass. A real cancellation still clears the committed remainder.
export function f4RotorBurstStep(remaining,{slotAvailable,accepted}){
 if(!Number.isInteger(remaining)||remaining<=0)return {remaining:0,action:'DONE'};
 if(slotAvailable!==true)return {remaining,action:'WAIT'};
 return accepted===true?{remaining:remaining-1,action:'EMIT'}:{remaining:0,action:'STOP'};
}
