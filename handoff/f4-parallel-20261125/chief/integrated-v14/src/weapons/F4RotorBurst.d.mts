type Profile={chargeSeconds:number;firstChargeSeconds:number;minChargeSeconds:number;burstMaxShots:number};
export function f4RotorBurstPlan(profile:Profile,seconds:number):{charge:number;shots:number}|null;
export function f4RotorBurstMeter(profile:Profile,seconds:number,remaining:number):{percent:number;ring:number};
export function f4RotorBurstStep(remaining:number,s:{slotAvailable:boolean;accepted:boolean}):{remaining:number;action:'DONE'|'WAIT'|'EMIT'|'STOP'};
