type V=readonly number[];
type Pose={tick:number;weapon:string;ordinal:number;grounded:boolean;origin:V;target:V;forward:V;charge:number};
export function f4AimCue(s:{splat:boolean;hit:boolean;blocked:boolean;visible:boolean;guarded:boolean;distance:number|null;range:number|null;exactRange:boolean;charging?:boolean;lowInk?:boolean;coverPending?:boolean;shotMiss?:boolean;shotPathVerified?:boolean;nextChargeReach?:number|null;movingRisk?:boolean}):'SPLAT'|'HIT'|'LOW_INK'|'BARREL_BLOCKED'|'SHOT_PATH_MISS'|'NEUTRAL'|'OUT_OF_RANGE'|'DISTANT_TARGET'|'GUARDED_TARGET'|'CHARGE_REQUIRED'|'CHARGING'|'ON_TARGET'|'MOVING_TARGET';
export function f4AimSampleUsable(sample:Pose|null,now:Pose):boolean;
export function f4AimSampleDue(lastTick:number,tick:number):boolean;
export function f4AimMarkerVisible(p:{x:number;y:number}|null,depth:number,width:number,height:number):boolean;
export function f4AimVisual(cue:ReturnType<typeof f4AimCue>,verifiedPath:boolean,normalF4:boolean):Readonly<{glyph:string;color:string;state:string}>;
