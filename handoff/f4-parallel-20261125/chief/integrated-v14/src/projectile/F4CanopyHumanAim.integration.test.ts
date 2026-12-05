import RAPIER from '@dimforge/rapier3d-compat';
import { Entity, Vec3 } from 'playcanvas';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { ProjectileSystem } from './ProjectileSystem';
import { CpuAgentSystem } from '../ai/CpuAgentSystem';
import { CombatTargetSystem } from '../combat/CombatTargetSystem';
import { PlayerResources } from '../combat/PlayerResources';
import { PerformanceStats } from '../core/PerformanceStats';
import { GameplayInkSystem } from '../ink/GameplayInkSystem';
import { Team } from '../ink/types';
import { defineTestSurfaces } from '../stage/TestStage';
import { buildT21F4ResearchStage } from '../stage/undertow/UndertowT21F4PhotoRouteReconstruction';
import { undertowT21dConnectivityQaStage } from '../stage/undertow/UndertowSpillwayConnectivityQa';

beforeAll(async()=>{await RAPIER.init();});
afterEach(()=>vi.restoreAllMocks());

function setup(cover=false){
 const world=new RAPIER.World({x:0,y:0,z:0});
 if(cover)world.createCollider(RAPIER.ColliderDesc.cuboid(.3,.85,.05).setTranslation(0,1,.35));
 world.step();
 const castStageSegment=(start:Vec3,end:Vec3)=>{
  const dir=end.clone().sub(start),length=dir.length();
  if(length<=1e-8)return null;
  const hit=world.castRayAndGetNormal(new RAPIER.Ray(start,dir.normalize()),length,true);
  return hit?{distance:hit.timeOfImpact,point:start.clone().add(dir.mulScalar(hit.timeOfImpact)),
   normal:new Vec3(hit.normal.x,hit.normal.y,hit.normal.z),solidId:'fixture-cover'}:null;
 };
 vi.spyOn(Entity.prototype,'addComponent').mockImplementation(()=>null as never);
 const stage=buildT21F4ResearchStage(undertowT21dConnectivityQaStage());
 const app={root:new Entity('canopy-hand-aim-fixture')},stats=new PerformanceStats();
 stats.playerGrounded=true;
 const resources=new PlayerResources(stats);
 const cpu=Object.assign(Object.create(CpuAgentSystem.prototype),{
  bots:[],stats,stage,phase14qF2RecoverableSteps:true,f4WholeNavigation:true,
  f4ZipRecovery:new Map()
 }) as CpuAgentSystem;
 const feedback={weaponSwitch:vi.fn(),updateChargeVisual:vi.fn(),shot:vi.fn(),impact:vi.fn()};
 const shots=new ProjectileSystem(app as never,defineTestSurfaces(new GameplayInkSystem(),stage),
  {hasF4WholeResearchTrimesh:true,castStageSegment,
   f4PaintAtStageHit:()=>null,castCharacterFootSupport:()=>null} as never,
  {enqueue:vi.fn()} as never,resources,new CombatTargetSystem(app as never,stats),cpu,feedback as never,stats);
 shots.enableF4PlayableShooterControls();
 shots.enableNativeSourceHumanPhysicalContact(()=> 'HUMAN');
 shots.setPlayerWeapon('canopy-guard');
 const body=new Vec3(0,.58,0),raw=new Vec3(0,1,.58),forward=new Vec3(0,0,1);
 function tick(target:Vec3,pressed:boolean){
  const from=raw.clone(),dir=forward.clone(),contact=shots.clipF4PlayerShooterMuzzle(body,from);
  shots.solveF4PlayerMainAim(from,target,dir,contact);
  shots.fixedUpdate(1/60,pressed,false,from,dir,Team.A,body,true,true,undefined,pressed);
 }
 const pellets=()=> (shots as unknown as {slots:{active:boolean,canopyPellet?:{index:number},position:Vec3}[]}).slots;
 return {world,app,stats,resources,shots,body,raw,forward,feedback,tick,pellets};
}

it('keeps a paid Canopy fan centered on the live crosshair after braking',()=>{
 const f=setup();
 try{
  const target=new Vec3(0,1,7.35),stale=new Vec3(-2,1,7.35);
  let before:Vec3|null=null,arrival:Vec3|null=null;
  for(let i=0;i<35;i++){
   f.tick(i<8?stale:target,i===0);
   if(i===8)expect(f.feedback.shot).not.toHaveBeenCalled();
   const center=f.pellets().find(s=>s.active&&s.canopyPellet?.index===0)?.position.clone();
   if(before&&center&&before.z<target.z&&center.z>=target.z){
    arrival=before.clone().lerp(before,center,(target.z-before.z)/(center.z-before.z));break;
   }
   if(center)before=center;
  }
  expect(f.feedback.shot).toHaveBeenCalledTimes(1);
  expect(f.stats.shotsFired).toBe(1);
  expect(f.pellets().filter(slot=>slot.active&&slot.canopyPellet).length).toBe(11);
  expect(f.stats.playerInk).toBeCloseTo(94.5,4);
  expect(arrival?.x).toBeCloseTo(target.x,3);
  expect(Math.abs(arrival!.y-target.y)).toBeLessThan(.012);
 }finally{f.app.root.destroy();f.world.free();}
});

it('does not use a crosshair point beyond cover to aim around a physically blocked Canopy muzzle',()=>{
 const f=setup(true);
 try{
  const muzzle=f.raw.clone(),forward=f.forward.clone(),contact=f.shots.clipF4PlayerShooterMuzzle(f.body,muzzle);
  expect(contact?.z).toBeCloseTo(.3,4);
  expect(muzzle.z).toBeCloseTo(.28,4);
  expect(f.shots.solveF4PlayerMainAim(muzzle,new Vec3(4,1,7),forward,contact).x).toBeCloseTo(0,5);
  for(let i=0;i<18;i++)f.tick(new Vec3(4,1,7),i===0);
  expect(f.feedback.shot).toHaveBeenCalledTimes(1);
  expect(f.feedback.shot.mock.calls[0]?.[1]?.z).toBeCloseTo(.28,4);
  expect(f.feedback.impact).toHaveBeenCalled();
 }finally{f.app.root.destroy();f.world.free();}
});
