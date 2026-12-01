type Point={x:number;y:number;z:number};
type Hit={point:Point;normal:Point;solidId:string|null};
export function f4ContactShadowProbes(foot:Point,radius:number):{from:Point;to:Point}[];
export function f4ContactShadowSupport(foot:Point,radius:number,hits:readonly (Hit|null)[]):{x:number;y:number;z:number;diameter:number}|null;
export function f4ContactShadowCacheValid(sample:{foot:Point;tick:number}|null,foot:Point,tick:number):boolean;
