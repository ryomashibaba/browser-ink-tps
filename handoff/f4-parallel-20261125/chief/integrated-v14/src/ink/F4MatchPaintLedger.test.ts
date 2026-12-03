import {describe,expect,it} from 'vitest';
import {Vec3} from 'playcanvas';
import {f4ProjectedPaintColumn} from '../app/F4MatchFlowExtras.mjs';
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
