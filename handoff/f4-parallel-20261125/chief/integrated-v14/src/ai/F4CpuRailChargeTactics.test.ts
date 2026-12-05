import {describe,expect,it,vi} from 'vitest';
import {Vec3} from 'playcanvas';
import RAPIER from '@dimforge/rapier3d-compat';
import {PaintEventType,PaintSource,SurfaceFlags,Team} from '../ink/types';
import {PaintSurface} from '../ink/PaintSurface';
import {RapierStagePhysics} from '../physics/RapierStagePhysics';
import {ProjectileSystem} from '../projectile/ProjectileSystem';
import {CpuAgentSystem} from './CpuAgentSystem';
import {chooseRailRelease} from './F4CpuAttackPolicy.mjs';
import {railCharge,weaponProfile} from '../weapons/WeaponCatalog';

const profile=weaponProfile('rail-charger',true);
const tick=1/60;
const simulate=(ink:number,distance:number,recentlyHit=false)=>{
 let heldSeconds=0;
 let releases:ReturnType<typeof chooseRailRelease>[]=[];
 for(let frame=0;frame<90;frame++){
  const result=chooseRailRelease({heldSeconds,dt:tick,fullSeconds:profile.chargeSeconds,
   minSeconds:profile.minChargeSeconds,distance,ink,recentlyHit},railCharge);
  heldSeconds=result.heldSeconds;
  if(result.releaseFraction!==null){releases.push(result);break;}
 }
 return releases[0]??null;
};

describe('F4 Rail CPU paid partial-charge decisions',()=>{
 it('charges to the last affordable simulation tick instead of releasing the first reachable weak shot',()=>{
  const shot=simulate(12,12);
  expect(shot).not.toBeNull();
  const f=shot!.releaseFraction!;
  expect(f).toBeCloseTo(37/60);
  expect(shot!.heldSeconds).toBeCloseTo(f*profile.chargeSeconds);
  expect(railCharge(f).inkCost).toBeLessThanOrEqual(12);
  expect(railCharge(f+tick).inkCost).toBeGreaterThan(12);
  expect(railCharge(f).range).toBeGreaterThanOrEqual(12);
 });
 it('retains the full shot and existing quick release under close pressure',()=>{
  expect(simulate(24,19)?.releaseFraction).toBeCloseTo(1);
  expect(simulate(12,4)?.releaseFraction).toBeCloseTo(.35);
  expect(simulate(12,10,true)?.releaseFraction).toBeCloseTo(.35);
 });
 it('can use its last affordable shot under pressure before the preferred quick-charge threshold',()=>{
  const shot=simulate(7,4);
  expect(shot?.releaseFraction).toBeCloseTo(18/60);
  expect(railCharge(shot!.releaseFraction!).inkCost).toBeLessThanOrEqual(7);
 });
 it('never releases an unaffordable or out-of-range shot or rolls back earned charge',()=>{
  expect(simulate(3,4)).toBeNull();
  expect(simulate(12,20)).toBeNull();
  expect(simulate(50,25)).toBeNull();
  expect(chooseRailRelease({heldSeconds:.6,dt:tick,fullSeconds:1,
   minSeconds:profile.minChargeSeconds,ink:7,distance:4,recentlyHit:false},railCharge))
   .toEqual({heldSeconds:0,releaseFraction:null});
 });
});

it('queues only the earned fraction on the native CPU charger update',()=>{
 const system=Object.create(CpuAgentSystem.prototype);
 system.f4WholeNavigation=true;
 system.cpuTargetInRange=()=>true;
 system.queueCpuWeaponRequest=vi.fn(()=>true);
 system.b181NativeFrame=0;
 const bot={position:new Vec3(0,0,0),weaponChargeSeconds:0,fireRemaining:0,
  ink:12,b213ActualHitTick:-1};
 const target=new Vec3(12,1,0);
 for(let i=0;i<36;i++)system.updateCpuCharger(bot,profile,target,tick,false);
 expect(system.queueCpuWeaponRequest).not.toHaveBeenCalled();
 system.updateCpuCharger(bot,profile,target,tick,false);
 expect(system.queueCpuWeaponRequest).toHaveBeenCalledTimes(1);
 const call=system.queueCpuWeaponRequest.mock.calls[0];
 expect(call[0]).toBe(bot);
 expect(call[1]).toBe(target);
 expect(call[2]).toBeCloseTo(37/60);
 expect(call[3]).toBe('PROJECTILE');
 expect(call[5]).toBe(false);
 expect(bot.weaponChargeSeconds).toBe(0);
 expect(bot.fireRemaining).toBe(profile.fireIntervalSeconds);
});

describe('native F4 Rail turf action',()=>{
 const exercise=(ink:number, target:Vec3, f4=true, frames=60)=>{
  const system=Object.create(CpuAgentSystem.prototype);
  Object.assign(system,{f4WholeNavigation:f4,phase14qF2RecoverableSteps:true,
   f3dSourceGoals:{},stats:{cpuShots:0,cpuSourceTurfShots:0},pendingShots:[],
   qaTurfShotCooldown:new Map(),qaTurfShotsByActor:new Map()});
  const bot={id:'A1',team:Team.A,weaponId:'rail-charger',position:new Vec3(),
   weaponChargeSeconds:0,fireRemaining:0,inkRecoveryLockSeconds:0,
   ink,b213ActualHitTick:-1};
  for(let i=0;i<frames&&system.pendingShots.length===0;i++){
   system.updateCpuCharger(bot,weaponProfile('rail-charger',f4),target,tick,true);
  }
  return {bot, system, shots:system.pendingShots};
 };
 it('pays for a reachable turf shot before a fractional tank would dry-fire at full charge',()=>{
  const aim=new Vec3(5,0,0);
  const {bot,system,shots}=exercise(10,aim, true,30);
  expect(shots).toHaveLength(1);
  const shot=shots[0];
  expect(shot.sourceFloorPaint).toBe(true);
  expect(shot.charge).toBeCloseTo(29/60);
  expect(shot.target).toEqual(aim);
  expect(railCharge(shot.charge).range).toBeGreaterThanOrEqual(shot.origin.distance(aim));
  expect(bot.ink).toBeCloseTo(10-railCharge(shot.charge).inkCost);
  expect(shot.sourceInkTransaction.chargedInkCost).toBeCloseTo(railCharge(shot.charge).inkCost);
  expect(system.stats.cpuSourceTurfShots).toBe(1);
 });
 it('dispatches that paid fractional ray into a physically backed floor impact',async()=>{
  await RAPIER.init();
  const physics=new RapierStagePhysics(tick,{
   metadata:{id:'isolated-rail',displayName:'Isolated rail test',
    worldBounds:{minX:-8,maxX:8,minZ:-4,maxZ:4},teamASpawn:[0,0,0],
    teamBSpawn:[0,0,0],teamASpawnSlots:[],teamBSpawnSlots:[],tacticalNodes:[],splatZones:[]},
   solids:[{id:'rail-fixture-floor',center:[0,-.1,0],size:[16,.2,8],
    projectileBlocker:true,cameraBlocker:true,render:false,material:'dark'}],
   paintSurfaces:[]
  });
  try{
   // Opt the isolated plane into production's F4 registered paint matching.
   // The backing and incoming beam still have to intersect a real Rapier collider.
   Object.assign(physics,{f4WholeResearchTrimeshActive:true});
   const floor=new PaintSurface('F4ProvisionalFloor:rail-fixture',new Vec3(),
    new Vec3(1,0,0),new Vec3(0,0,-1),16,8,.125,
    SurfaceFlags.Paintable|SurfaceFlags.Floor,4);
   physics.step();
   const aim=new Vec3(5,0,0);
   const {shots}=exercise(10,aim,true,30);
   const subject=Object.create(ProjectileSystem.prototype);
   const enqueue=vi.fn(),beam=vi.fn();
   Object.assign(subject,{physics,surfaces:[floor],coordinator:{enqueue},feedback:{beam},
    cpuAgents:{findNearestCombatHit:()=>null},nativeSourceHumanPhysicalMode:()=> 'HUMAN',
    stats:{cpuProjectilePaintHits:0},f4VisualShotTicks:new Map()});
   subject.fireCpuChargerRay(shots[0],weaponProfile('rail-charger',true),
    Team.B,new Vec3(),false,false,new Vec3());
   expect(beam.mock.calls[0]![2].distance(aim)).toBeLessThan(1e-4);
   expect(enqueue).toHaveBeenCalledWith(expect.objectContaining({
    source:PaintSource.Cpu,actorId:'A1',surfaceId:floor.id,
    type:PaintEventType.Impact,radiusU:railCharge(shots[0].charge).impact
   }));
   expect(subject.stats.cpuProjectilePaintHits).toBe(1);
  }finally{physics.world.free();}
 });
 it('keeps a full reachable turf shot despite point-blank distance',()=>{
  const {bot,shots}=exercise(25,new Vec3(2,0,0));
  expect(shots).toHaveLength(1);
  expect(shots[0].charge).toBeCloseTo(1);
  expect(bot.ink).toBeCloseTo(7);
 });
 it('refuses to debit ink for a floor aim outside the paid muzzle range',()=>{
  const {bot,shots}=exercise(10,new Vec3(18,0,0));
  expect(shots).toHaveLength(0);
  expect(bot.ink).toBe(10);
 });
 it('does not hold a charge when a minimum shot cannot be afforded',()=>{
  const {bot,shots}=exercise(1,new Vec3(3,0,0),true,1);
  expect(shots).toHaveLength(0);
  expect(bot.weaponChargeSeconds).toBe(0);
  expect(bot.ink).toBe(1);
 });
});
