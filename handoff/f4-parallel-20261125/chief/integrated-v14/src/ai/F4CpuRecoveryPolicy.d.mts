type RecoveryInk='OWN'|'NEUTRAL'|'ENEMY'|'UNKNOWN';
export function recoveryRetreatTier(ink:RecoveryInk,covered:boolean,currentInk:RecoveryInk):number;
export function recoveringInk(previous:boolean,ink:number,capacity:number):boolean;
export function recoveryAction(s:{recovering:boolean;committed:boolean;ink:number;minCost:number;range:number;visible:boolean;distance:number}):'NORMAL'|'FINISH'|'DEFEND'|'RECOVER';
export function shouldThrowCombatSub(s:{subId:string;visible:boolean;mainTargetVisible:boolean;committed:boolean;recovering:boolean;ink:number;cost:number;capacity:number;distance:number;mainRange:number;subMin:number;subMax:number}):boolean;
export function f4CombatSubIntent(s:{subId:string;visible:boolean;mainTargetVisible:boolean;committed:boolean;recovering:boolean;ink:number;cost:number;capacity:number;distance:number;mainRange:number;subMin:number;subMax:number;hp:number;heightDelta:number;recentHit:boolean}):'NONE'|'POKE'|'PRESSURE'|'CONTROL'|'LANE';
export function f4TurfSubAllowed(subId:string,ink:number,cost:number,capacity:number,recovering:boolean):boolean;
export function mergedRecovery(previous:number,next:number):number|null;
