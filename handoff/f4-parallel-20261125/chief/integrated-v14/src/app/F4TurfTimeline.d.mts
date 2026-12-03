export const F4_TURF_TIMELINE_STEP:900;
export const F4_TURF_TIMELINE_END:10800;
export type F4TurfSample={tick:number;a:number;b:number};
export class F4TurfTimeline {
 observe(tick:number,score:unknown):void;
 reset():void;
 read():F4TurfSample[];
}
export function f4TurfTimelineView(rows:unknown):{a:string;b:string;closingChange:number;closingReversal:'A'|'B'|null;checkpoints:{seconds:number;a:number;b:number}[]}|null;
