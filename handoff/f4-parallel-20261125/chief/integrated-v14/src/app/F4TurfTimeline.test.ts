import {describe,expect,it} from 'vitest';
import {Vec3} from 'playcanvas';
import {NativeSourceRoundClock} from './NativeSourceRoundClock';
import {F4TurfTimeline,f4TurfTimelineView,f4FinalTurfTimelineView} from './F4TurfTimeline.mjs';
import {GameplayInkSystem} from '../ink/GameplayInkSystem';
import {PaintSurface} from '../ink/PaintSurface';
import {PaintEventType,PaintSource,SurfaceFlags,Team} from '../ink/types';

const tally=(a:number,b:number,status='LIVE')=>({status,percentA:a,percentB:b});
describe('F4 turf timeline',()=>{
 it('uses actual raster changes, the native fixed clock, and only the frozen final sample',()=>{
  const timeline=new F4TurfTimeline(),clock=new NativeSourceRoundClock(),ink=new GameplayInkSystem();
  ink.registerSurface(new PaintSurface('floor',new Vec3(),new Vec3(1,0,0),new Vec3(0,0,-1),
    .25,.125,.125,SurfaceFlags.Paintable|SurfaceFlags.Floor,4));
  ink.setPhysicalPaintBacking(()=>true);ink.enableF4ProvisionalTurf();ink.scanF4ProvisionalTurf(2,()=>true);
  for(let i=1;i<=10800;i++){
   const last=clock.advancePlayingTick(),tick=clock.tick;
   if(tick===900||tick===10800)ink.apply({tick,team:tick===900?Team.A:Team.B,
    source:PaintSource.Human,surfaceId:'floor',centerU:.0625,centerV:.0625,
    radiusU:.05,radiusV:.05,angle:0,strength:1,type:PaintEventType.Impact});
   if(last)ink.finishF4ProvisionalTurf(tick);
   if(tick%900===0)timeline.observe(tick,ink.readF4ProvisionalTurf());
  }
  const rows=timeline.read(),view=f4TurfTimelineView(rows);
  expect(rows).toHaveLength(12);
  expect(rows[0]).toEqual({tick:900,a:50,b:0});
  expect(rows[11]).toEqual({tick:10800,a:0,b:50});
  expect(view?.checkpoints.at(-1)).toEqual({seconds:180,a:0,b:50});
  expect(view?.b.endsWith('240.00,40.00')).toBe(true);
  expect(view?.a.split(' ')).toHaveLength(12);
  timeline.reset();
  expect(f4TurfTimelineView(timeline.read())).toBeNull();
  expect(rows).toHaveLength(12);
 });
 it('never combines a previous timeline with a different or held final score',()=>{
  const rows=Array.from({length:12},(_,i)=>({tick:(i+1)*900,a:31.25,b:25}));
  const tally={status:'FINAL',winner:'A',progress:1,areaA:5,areaB:4,neutralArea:7,totalProjectedM2:16,
    percentA:31.25,percentB:25} as const;
  expect(f4FinalTurfTimelineView(rows,tally)?.checkpoints.at(-1)?.a).toBe(31.25);
  expect(f4FinalTurfTimelineView(rows,{...tally,winner:'B'})).toBeNull();
  expect(f4FinalTurfTimelineView(rows,{...tally,status:'LIVE'})).toBeNull();
  expect(f4FinalTurfTimelineView(rows,{...tally,areaA:6,neutralArea:6,percentA:37.5})).toBeNull();
 });
 it('ignores invalid, repeated, premature final or inconsistent samples',()=>{
  const timeline=new F4TurfTimeline();
  timeline.observe(0,tally(10,20));timeline.observe(1000,tally(10,20));
  timeline.observe(900,tally(65,80));timeline.observe(900,tally(20,30,'FINAL'));
  timeline.observe(900,tally(15,25));timeline.observe(900,tally(35,10));
  timeline.observe(10800,tally(10,10));timeline.observe(1800,tally(NaN,0));
  expect(timeline.read()).toEqual([{tick:900,a:15,b:25}]);
  expect(f4TurfTimelineView(timeline.read())).toBeNull();
 });
 it('reports the final 30-second swing only from the two verified samples',()=>{
  const rows=Array.from({length:12},(_,i)=>({tick:(i+1)*900,a:22,b:25}));
  rows[11]={tick:10800,a:31.2,b:24.7};
  expect(f4TurfTimelineView(rows)).toMatchObject({closingChange:9.5,closingReversal:'A'});
  expect(f4TurfTimelineView(rows.map(r=>({...r,a:r.b,b:r.a})))).toMatchObject({
    closingChange:-9.5,closingReversal:'B',
  });
  rows[9]={tick:9000,a:25.01,b:25};
  expect(f4TurfTimelineView(rows)).toMatchObject({closingChange:6.5,closingReversal:null});
 });
 it('withholds a chart if any real checkpoint is missing or invalid',()=>{
  const timeline=new F4TurfTimeline();
  for(let i=1;i<=12;i++){
   if(i===3)continue;
   timeline.observe(i*900,tally(0,40,i===12?'FINAL':'LIVE'));
  }
  expect(f4TurfTimelineView(timeline.read())).toBeNull();
  const rows=Array.from({length:12},(_,i)=>({tick:(i+1)*900,a:40,b:10}));
  expect(f4TurfTimelineView(rows)?.checkpoints.map(x=>x.seconds)).toEqual([30,60,90,120,150,180]);
  rows[11]!.tick=11700;
  expect(f4TurfTimelineView(rows)).toBeNull();
 });
});
