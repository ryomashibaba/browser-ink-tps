import {f4TurfPresentation} from './F4PlayerPresentation.mjs';
// Observation only. Sample the native round clock and the raster tally after
// paint applies. Eleven 15-second checkpoints plus the frozen final tally.
export const F4_TURF_TIMELINE_STEP=900;
export const F4_TURF_TIMELINE_END=10800;

function checked(tick,score){
 if(!Number.isSafeInteger(tick)||tick<F4_TURF_TIMELINE_STEP||tick>F4_TURF_TIMELINE_END||
    tick%F4_TURF_TIMELINE_STEP!==0||score?.status!==(tick===F4_TURF_TIMELINE_END?'FINAL':'LIVE'))return null;
 const {percentA:a,percentB:b}=score;
 if(![a,b].every(n=>Number.isFinite(n)&&n>=0&&n<=100)||a+b>100.000001)return null;
 return {tick,a,b};
}

export class F4TurfTimeline {
 #samples=[];
 observe(tick,score){
  const row=checked(tick,score);
  if(!row||tick<=(this.#samples.at(-1)?.tick??0))return;
  this.#samples.push(row);
 }
 reset(){this.#samples=[];}
 read(){return this.#samples.map(row=>({...row}));}
}

// Real results may be held independently of the timeline, and a previous
// round's otherwise valid snapshots must not be paired with a new tally.
export function f4FinalTurfTimelineView(rows,score){
 const final=f4TurfPresentation(score,'TIME_UP');
 if(final.kind!=='FINAL'||!Array.isArray(rows))return null;
 const end=rows.at(-1);
 if(end?.tick!==F4_TURF_TIMELINE_END||end.a!==final.a||end.b!==final.b)return null;
 return f4TurfTimelineView(rows);
}

export function f4TurfTimelineView(rows){
 if(!Array.isArray(rows)||rows.length!==F4_TURF_TIMELINE_END/F4_TURF_TIMELINE_STEP||
    !rows.every((r,i)=>r?.tick===(i+1)*F4_TURF_TIMELINE_STEP&&
      [r.a,r.b].every(n=>Number.isFinite(n)&&n>=0&&n<=100)&&r.a+r.b<=100.000001))return null;
 // Compare displayed tenths of a percentage point so that the replay
 // does not claim a lead where the two numbers shown to players are tied.
 const lead=r=>Math.round(r.a*10)-Math.round(r.b*10);
 const endLead=lead(rows.at(-1)),beforeLead=lead(rows.at(-3)); // 150s to 180s
 const closingChange=(endLead-beforeLead)/10;
 const closingReversal=beforeLead*endLead<0?(endLead>0?'A':'B'):null;
 const points=key=>rows.map(r=>(r.tick/F4_TURF_TIMELINE_END*240).toFixed(2)+','+
   (80-r[key]*.8).toFixed(2)).join(' ');
 return {a:points('a'),b:points('b'),closingChange,closingReversal,checkpoints:rows.filter(r=>r.tick%1800===0).map(r=>({
  seconds:r.tick/60,a:r.a,b:r.b
 }))};
}
