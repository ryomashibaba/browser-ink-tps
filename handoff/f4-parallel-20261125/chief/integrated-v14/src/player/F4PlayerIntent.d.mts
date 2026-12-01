interface XZ { readonly x:number; readonly z:number }
export function f4MouseHeldAfterMask(held:boolean,buttons:number,bit:1|2):boolean;
export function f4KeepRollIntent(desired:XZ,armedDirection:XZ):boolean;
export function f4AirborneSquidSpeed(humanSpeed:number,ownSpeed:number,vx:number,vz:number,speedScale?:number):number;
export function f4WallCrestHorizontalProbe(normal:Readonly<{x:number;y:number;z:number}>,signedDistance:number,radius:number,extra:number):{x:number;z:number;distance:number}|null;
