import {describe,expect,it} from 'vitest';
import {Vec3} from 'playcanvas';
import {GameplayInkSystem} from './GameplayInkSystem';
import {PaintSurface} from './PaintSurface';
import {SurfaceFlags} from './types';

function oneCellSurface(id:string){
 return new PaintSurface(id,new Vec3(0,0,0),new Vec3(1,0,0),new Vec3(0,0,-1),
  .125,.125,.125,SurfaceFlags.Paintable|SurfaceFlags.Floor,4);
}
function scanOneCell(surface:PaintSurface){
 const ink=new GameplayInkSystem();let physicalQueries=0;
 ink.setPhysicalPaintBacking(()=>{physicalQueries++;return true;});
 ink.registerSurface(surface);ink.enableF4ProvisionalTurf();
 ink.scanF4ProvisionalTurf(1,()=>true);
 return {physicalQueries,score:ink.readF4ProvisionalTurf()};
}

describe('F4 provisional floor backing precheck',()=>{
 it('keeps one live backing query for a provisional floor cell',()=>{
  const result=scanOneCell(oneCellSurface('F4ProvisionalFloor:source'));
  expect(result.physicalQueries).toBe(1);
  expect(result.score?.status).toBe('LIVE');
 });
 it('keeps the five-point Rapier gate for non-F4 floor surfaces',()=>{
  const result=scanOneCell(oneCellSurface('original-source-floor'));
  expect(result.physicalQueries).toBe(5);
  expect(result.score?.status).toBe('LIVE');
 });
 it('finishes score preparation over sparse active cells without scanning masked tile space',()=>{
  const surface=new PaintSurface('sparse-source-floor',new Vec3(0,0,0),
   new Vec3(1,0,0),new Vec3(0,0,-1),.25,.25,.125,
   SurfaceFlags.Paintable|SurfaceFlags.Floor,4);
  surface.flagsGrid.fill(0);
  surface.flagsGrid[surface.index(1,1)]=SurfaceFlags.Paintable|SurfaceFlags.Floor;
  const ink=new GameplayInkSystem();
  ink.setPhysicalPaintBacking(()=>true);ink.registerSurface(surface);
  ink.enableF4ProvisionalTurf();ink.scanF4ProvisionalTurf(1,()=>true);
  const score=ink.readF4ProvisionalTurf();
  expect(score?.status).toBe('LIVE');
  expect(score?.progress).toBe(1);
  expect(score?.totalProjectedM2).toBeCloseTo(.015625);
 });
 it('uses one exact Rapier witness only for its measured wall cell',()=>{
  const witness={u:.02,v:.03};
  const surface=new PaintSurface('F4ProvisionalWall:witness',new Vec3(0,0,0),
   new Vec3(1,0,0),new Vec3(0,0,-1),.25,.125,.125,
   SurfaceFlags.Paintable|SurfaceFlags.Wall,4,undefined,witness);
  const ink=new GameplayInkSystem(),queries:Array<[number,number]>=[];
  ink.setPhysicalPaintBacking((_surface,u,v)=>{queries.push([u,v]);return u<.125;});
  ink.registerSurface(surface);ink.enableF4ProvisionalTurf();
  expect(ink.isF4WallCellBacked(surface,0,0)).toBe(true);
  expect(queries[0]).toEqual([witness.u,witness.v]);
  expect(ink.isF4WallCellBacked(surface,1,0)).toBe(false);
  expect(queries).toHaveLength(2);
 });
});
