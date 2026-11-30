export type WaveSensorPoint={x:number;y:number;z:number};
export declare function f4WavePlacementRadius(age:number,waveRadius:number):number;
export declare function f4WavePlacementContains(center:WaveSensorPoint,foot:WaveSensorPoint,
 age:number,waveRadius:number):boolean;
export declare function f4WavePlacementExpiry(placementTick:number,tick:number,
 existingExpiry?:number):number|null;
