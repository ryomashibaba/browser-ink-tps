/** A short-lived presentation hint, never a prediction of impact or aim input.
 * Displacement is metres per 60 Hz simulation tick, not camera motion. */
export function f4MayCrossShooterLine(at:{dx:number;dz:number},along:{dx:number;dz:number},
 flightTicks:number,radius:number):boolean {
 const {dx,dz}=at;
 if(![dx,dz,along.dx,along.dz,radius].every(Number.isFinite) || radius<=0 ||
    !Number.isSafeInteger(flightTicks) || flightTicks<3) return false;
 const movement=Math.hypot(dx,dz),horizontal=Math.hypot(along.dx,along.dz);
 if(horizontal<.1 || movement<.012 || movement>.20) return false;
 const lateral=Math.abs(dx*along.dz-dz*along.dx)/horizontal;
 // A stop or a turn can invalidate this. Cap the horizon and report only
 // movement larger than a full body radius plus conservative headroom.
 return lateral*Math.min(flightTicks,24)>radius+.12;
}
