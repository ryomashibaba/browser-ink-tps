export interface F4ConcreteWallTile {axis:3;plane:number;planeKey:string;normal:readonly number[];uAxis:readonly number[];vAxis:readonly number[];minU:number;minV:number;width:number;height:number;mask:Uint8Array;positions:number[];cells:number;lowest:number;legacyCandidate?:boolean;tiltedFromVertical:boolean}
export interface F4WallWitness {readonly point:readonly number[];readonly normal:readonly number[]}
export const F4_WALL_CONTACT_WITNESS:F4WallWitness;
export function traceF4WallWitness(vertices:Float32Array|number[],groups:ReadonlyArray<{name:string;triangles:number}>,witness:F4WallWitness):{material:string;triangle:number;distance:number;vertices:Float32Array}|null;
export function f4WallRowContainsWitness(row:F4ConcreteWallTile,witness:F4WallWitness):boolean;
export function extractF4ConcreteWallTiles(vertices:Float32Array|number[],limit?:number,includeLow?:boolean,maxAbsNormalY?:number,witness?:F4WallWitness|null):F4ConcreteWallTile[];
