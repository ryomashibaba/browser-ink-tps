import {expect,it} from 'vitest';
import {Vec3} from 'playcanvas';
import {GameplayInkSystem} from './GameplayInkSystem';
import {PaintSurface} from './PaintSurface';
import {PaintEventType,PaintSource,SurfaceFlags,Team} from './types';

it.each([false,true])('finishes a match after real raster painting beside an unscored wall cell (scanned=%s)',scanned=>{
  const surface=new PaintSurface('mixed-floor',new Vec3(),new Vec3(1,0,0),new Vec3(0,0,-1),
    2,1,1,SurfaceFlags.Paintable|SurfaceFlags.Floor,2);
  surface.flagsGrid[surface.index(1,0)]=SurfaceFlags.Paintable|SurfaceFlags.Wall;
  const ink=new GameplayInkSystem();
  ink.setPhysicalPaintBacking(()=>true);
  ink.registerSurface(surface);
  ink.enableF4ProvisionalTurf();
  if(scanned)ink.scanF4ProvisionalTurf(1,()=>true);
  const paint=(u:number,team:Team.A|Team.B)=>ink.apply({
    surfaceId:surface.id,centerU:u,centerV:.5,radiusU:.3,radiusV:.3,angle:0,
    tick:1,strength:1,type:PaintEventType.Impact,source:PaintSource.Human,team
  });

  expect(paint(1.5,Team.B).changedCells).toBe(1);
  expect(surface.ownerGrid[surface.index(1,0)]).toBe(Team.B);
  expect(ink.readF4ProvisionalTurf()?.progress).toBe(scanned?1:0);
  expect(paint(.5,Team.B).changedCells).toBe(1);
  ink.scanF4ProvisionalTurf(2,()=>true);
  expect(ink.readF4ProvisionalTurf()).toMatchObject({
    status:'LIVE',progress:1,areaA:0,areaB:1,totalProjectedM2:1
  });
  expect(paint(.5,Team.A).changedCells).toBe(1);
  expect(ink.finishF4ProvisionalTurf(10800)).toMatchObject({
    status:'FINAL',winner:'A',areaA:1,areaB:0,totalProjectedM2:1
  });
});
