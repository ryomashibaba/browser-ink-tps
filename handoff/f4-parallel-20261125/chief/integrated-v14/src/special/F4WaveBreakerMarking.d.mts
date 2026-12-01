export type WaveBreakerMark={id:string;lifeId:string;expiresAt:number};
export const WAVE_BREAKER_MARK_TICKS:number;
export function markWaveBreakerUntil(marks:WaveBreakerMark[],id:string,lifeId:string,expiresAt:number):WaveBreakerMark[];
export function markWaveBreakerHit(marks:WaveBreakerMark[],id:string,lifeId:string,tick:number):WaveBreakerMark[];
export function liveWaveBreakerMarkIds(marks:readonly WaveBreakerMark[],tick:number,
 lifeIdFor:(id:string)=>string|null):string[];
