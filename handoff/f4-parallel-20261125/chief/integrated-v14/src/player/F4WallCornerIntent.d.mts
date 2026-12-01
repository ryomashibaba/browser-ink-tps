type Direction={x:number;z:number;y?:number};
export function f4WallCornerDirections(desired:Direction,previousNormal:Direction):{x:number;z:number}[];
export function f4WallCornerContactEligible(desired:Direction,previousNormal:Direction,newNormal:Direction,threshold:number):boolean;
export function f4WallCrestSnapAllowed(crestAuthorized:boolean,verticalSpeed:number):boolean;
