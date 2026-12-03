type Point=Readonly<{x:number;y:number;z:number}>;
export function chooseRailRelease(state:{heldSeconds:number;dt:number;fullSeconds:number;minSeconds:number;distance:number;ink:number;recentlyHit:boolean},rail:(fraction:number)=>{range:number;inkCost:number}):{heldSeconds:number;releaseFraction:number|null};
export function reachablePreference(origin:Point,candidates:ReadonlyArray<{id:string;body:Point}>,preferred:string|null,range:number):string|null;
export type F4SightTactics=Readonly<{weaponClass:string;allyTargets?:readonly string[];retainedTarget?:string|null}>;
export function chooseF4PhysicalSight(origin:Point,candidates:ReadonlyArray<{id:string;body:Point;alternateHitPoints?:ReadonlyArray<Point>}>,blocked:(from:Point,to:Point)=>boolean,preferred?:string|null,range?:number,preferenceRange?:number,tactics?:F4SightTactics):{actorId:string|null;target:Point|null;rays:number;coverRejects:number};
export function chooseF4LaunchPoint(origin:Point,body:Point,offsets:ReadonlyArray<number>,range:number,blocked:(from:Point,to:Point)=>boolean):{point:Point|null;offsetY:number|null;reason:'OUT_OF_RANGE'|'COVERED'|null};
export function f4TargetCrowded(tactics:F4SightTactics|undefined,id:string|null):boolean;
export function reuseF4PhysicalSight(cached:Readonly<{frame:number;actorId:string|null;origin:Point;target:Point|null;teamFocusCrowded?:boolean}>,frame:number,origin:Point,candidates:ReadonlyArray<{id:string;body:Point;alternateHitPoints?:ReadonlyArray<Point>}>,range:number,tactics?:F4SightTactics):Point|null;
