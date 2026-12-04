import {f4ClosingPaintReconciliation} from '../app/F4TurfTimeline.mjs';
import {describe,expect,it} from 'vitest';
import {Vec3} from 'playcanvas';
import {f4ProjectedPaintColumn} from '../app/F4MatchFlowExtras.mjs';
import {NativeSourceRoundClock} from '../app/NativeSourceRoundClock';
import {F4MatchPaintLedger} from './F4MatchPaintLedger';
import {GameplayInkSystem} from './GameplayInkSystem';
import {PaintSurface} from './PaintSurface';
import {PaintEventType,PaintSource,SurfaceFlags,Team,type PaintEvent} from './types';

const human:PaintEvent={source:PaintSource.Human,team:Team.A,surfaceId:'floor',
 tick:1,centerU:.0625,centerV:.0625,radiusU:.1,radiusV:.1,angle:0,strength:1,type:PaintEventType.Impact};
function fixture(){
 const ink=new GameplayInkSystem(),ledger=new F4MatchPaintLedger();
 for(const [id,flags,v] of [
  ['floor',SurfaceFlags.Floor,new Vec3(0,0,-1)],
  ['wall',SurfaceFlags.Wall,new Vec3(0,1,0)],
  ['unsupported',SurfaceFlags.Floor,new Vec3(0,0,-1)]
 ] as const){
  ink.registerSurface(new PaintSurface(id,new Vec3(),new Vec3(1,0,0),v,.125,.125,.125,
   flags|SurfaceFlags.Paintable,4));
 }
 ink.setPhysicalPaintBacking(surface=>surface.id!=='unsupported');
 ink.enableF4ProvisionalTurf();ink.scanF4ProvisionalTurf(8,()=>true);
 const paint=(overrides:Partial<PaintEvent>={})=>{
  const event={...human,...overrides},raster=ink.apply(event);
  ledger.observe(event,raster);return raster;
 };
 return {ink,ledger,paint};
}
const cell=.125**2;
describe('F4 personal projected paint',()=>{
 it('counts neutral gains and recaptures from the real floor raster, not team repaint',()=>{
  const {ink,ledger,paint}=fixture();
  expect(paint().f4ProvisionalProjectedAreaM2Changed).toBe(cell);
  expect(paint({source:PaintSource.Cpu,actorId:'A1'}).changedCells).toBe(0);
  expect(paint({source:PaintSource.Cpu,actorId:'B1',team:Team.B}).changedCells).toBe(1);
  expect(paint({source:PaintSource.Special,actorId:'human',type:PaintEventType.Special}).changedCells).toBe(1);
  expect(ledger.read()).toMatchObject({human:2*cell,A1:0,B1:cell});
  expect(ink.finishF4ProvisionalTurf(10800)).toMatchObject({status:'FINAL',winner:'A',areaA:cell,areaB:0});
  paint({source:PaintSource.Cpu,actorId:'B1',team:Team.B});
  expect(ledger.read()).toMatchObject({human:2*cell,B1:cell});
 });
 it('never credits wall changes, rejected cells, and unattributed or mislabeled paint',()=>{
  const {ledger,paint}=fixture();
  const wall=paint({surfaceId:'wall',type:PaintEventType.WallImpact});
  expect(wall.changedCells).toBe(1);
  expect(paint({surfaceId:'unsupported'}).changedCells).toBe(0);
  for(const input of [
   {source:PaintSource.Special}, {source:PaintSource.Cpu,actorId:'human'},
   {source:PaintSource.Cpu,actorId:'B2'}, {source:PaintSource.System,actorId:'A1'},
   {source:PaintSource.Human,actorId:'A1'}, {type:PaintEventType.Debug}
  ])ledger.observe({...human,...input},{...wall,f4ProvisionalProjectedAreaM2Changed:cell});
  expect(Object.values(ledger.read())).toEqual(Array(8).fill(0));
 });
 it('keeps previous result snapshots independent of resets and formats small gains honestly',()=>{
  const {ledger,paint}=fixture();
  paint();
  const prior=ledger.read(),rows=Object.keys(prior).map(id=>({id}));
  ledger.reset();
  expect(f4ProjectedPaintColumn(rows,prior)).toEqual(['<0.1',...Array(7).fill('0')]);
  expect(f4ProjectedPaintColumn(rows,ledger.read())).toEqual(Array(8).fill('0'));
  expect(f4ProjectedPaintColumn(rows,{...prior,B4:NaN})).toBeNull();
  const incomplete:Partial<typeof prior>={...prior};delete incomplete.A1;
  expect(f4ProjectedPaintColumn(rows,incomplete as typeof prior)).toBeNull();
 });
});

it('attributes actual last-30s margin changes on the native round boundary, independently from cumulative area',()=>{
 const ink=new GameplayInkSystem(),ledger=new F4MatchPaintLedger(),clock=new NativeSourceRoundClock();
 ink.registerSurface(new PaintSurface('floor',new Vec3(),new Vec3(1,0,0),new Vec3(0,0,-1),
  .25,.125,.125,SurfaceFlags.Floor|SurfaceFlags.Paintable,4));
 ink.setPhysicalPaintBacking(()=>true);
 ink.enableF4ProvisionalTurf();ink.scanF4ProvisionalTurf(8,()=>true);
 const paint=(actorId:string,team:Team.A|Team.B,u=.0625)=>{
  const event:PaintEvent={...human,actorId,team,tick:clock.tick,centerU:u,
   source:actorId==='human'?PaintSource.Human:PaintSource.Cpu,radiusU:.05,radiusV:.05};
  ledger.observe(event,ink.apply(event),clock.tick);
 };
 for(let i=0;i<9000;i++)expect(clock.advancePlayingTick()).toBe(false);
 paint('A1',Team.A);
 const before=ink.readF4ProvisionalTurf()!;
 expect(ledger.readClosingLead()).toEqual({human:0,A1:0,A2:0,A3:0,B1:0,B2:0,B3:0,B4:0});
 clock.advancePlayingTick();
 paint('B1',Team.B); // Actual enemy takeover: +2×cell margin.
 paint('B2',Team.B); // Allied overpaint: no ownership change.
 while(clock.tick<10799)clock.advancePlayingTick();
 expect(clock.advancePlayingTick()).toBe(true);
 paint('human',Team.A,.1875); // Last authoritative frame: neutral gain +cell margin.
 const final=ink.finishF4ProvisionalTurf(clock.tick)!;
 expect(final.status).toBe('FINAL');
 const closing=ledger.readClosingLead();
 expect(closing).toEqual({human:cell,A1:0,A2:0,A3:0,B1:2*cell,B2:0,B3:0,B4:0});
 expect(final.areaA!-final.areaB!-(before.areaA!-before.areaB!)).toBe(closing.human-closing.B1);
 const samples=Array.from({length:12},(_,index)=>{
  const score=index===11?final:before;
  return {tick:(index+1)*900,a:score.percentA!,b:score.percentB!};
 });
 expect(f4ClosingPaintReconciliation(samples,final,closing))
  .toEqual({observed:-cell,tracked:-cell,residual:0});
 expect(f4ClosingPaintReconciliation(samples,final,{...closing,B1:0}))
  .toEqual({observed:-cell,tracked:cell,residual:-2*cell});
 expect(f4ClosingPaintReconciliation(samples.slice(1),final,closing)).toBeNull();
 expect(f4ClosingPaintReconciliation(samples,{...final,status:'HOLD'},closing)).toBeNull();
 expect(f4ClosingPaintReconciliation(samples,final,{...closing,B1:-cell})).toBeNull();

 expect(ledger.read()).toMatchObject({human:cell,A1:cell,B1:cell,B2:0});
 paint('B2',Team.B,.1875);
 expect(ledger.readClosingLead()).toEqual(closing);
 expect(ink.readF4ProvisionalTurf()).toEqual(final);
 ledger.reset();
 expect(ledger.readClosingLead()).toEqual({human:0,A1:0,A2:0,A3:0,B1:0,B2:0,B3:0,B4:0});
 expect(closing.B1).toBe(2*cell);
});

it('keeps the frozen scoreboard and additional-floor evidence unchanged when a read result is edited',()=>{
 const ink=new GameplayInkSystem();
 const id='F4ProvisionalFloor:recapture';
 ink.registerSurface(new PaintSurface(id,new Vec3(),new Vec3(1,0,0),new Vec3(0,0,-1),
  .125,.125,.125,SurfaceFlags.Floor|SurfaceFlags.Paintable,4));
 ink.setPhysicalPaintBacking(()=>true);
 ink.enableF4ProvisionalTurf(true);
 ink.scanF4ProvisionalTurf(8,()=>true);
 expect(ink.apply({...human,surfaceId:id}).changedCells).toBe(1);
 const score=ink.finishF4ProvisionalTurf(10800)!;
 expect(score).toMatchObject({status:'FINAL',winner:'A',extraFloor:{registeredTiles:1,areaA:cell}});
 const exported=ink.readF4ProvisionalTurf()!;
 exported.extraFloor!.areaA=0;
 exported.extraFloor!.registeredTiles=0;
 expect(ink.readF4ProvisionalTurf()).toMatchObject({status:'FINAL',winner:'A',
  extraFloor:{registeredTiles:1,areaA:cell}});
});
