type State={allowed:boolean;held:boolean;pressed:boolean;previousHeld:boolean;weaponClass:string};
export function f4MainInputEdges(s:State):{held:boolean;pressed:boolean;rising:boolean;falling:boolean;instantTap:boolean};
export function f4BufferedMainIntent(s:{frame:number;instantUntil:number;pressUntil:number;chargeUntil:number;saberUntil:number;railTap:boolean;stringerTap:boolean}):boolean;
