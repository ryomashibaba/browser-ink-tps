type Point={x:number;y:number;z:number};
type Probe={start:Point;end:Point;reach:number;kind:'FLOOR'|'WALL';radiusU:number;radiusV:number};
export function f4ImpactSeamProbe(s:{point:Point;normal:Point;velocity:Point;radius:number;wall:boolean}):Probe|null;
export function f4ImpactSeamAccept(probe:Probe,contact:{point:Point;normal:Point;distance:number;sameSurface:boolean;mapped:boolean;paintable:boolean;activeCell:boolean;wall:boolean}):boolean;
