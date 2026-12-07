import RAPIER from '@dimforge/rapier3d-compat';
import { Entity, Vec3 } from 'playcanvas';
import { beforeAll, expect, it, vi } from 'vitest';
import { ProjectileSystem } from './ProjectileSystem';
import { f4AimCue } from '../app/F4AimPresentation.mjs';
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

it.each(['clear','moving','crossing','covered','behind','unrejoined','ally','dry','front-guard','rear-guard','other-guard'] as const)(
 'paid human Pulse resolves real current-life combat in a %s fixture',kind=>{
 const world=new RAPIER.World({x:0,y:0,z:0});
 try {
  if(kind==='covered'||kind==='behind')
   world.createCollider(RAPIER.ColliderDesc.cuboid(1,2,.1).setTranslation(0,1,kind==='covered'?1.8:4.3));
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
  const app={root:new Entity('paid-contact-fixture')},stats=new PerformanceStats();
  stats.playerGrounded=true;
  const resources=new PlayerResources(stats);
  const guarding=kind==='front-guard'||kind==='rear-guard';
  const moving=kind==='moving'||kind==='crossing';
  const bot={id:'B1',team:kind==='ally'?Team.A:Team.B,position:new Vec3(0,0,moving?6:3.2),
   mobilityState:'GROUND',lifeState:'ACTIVE',hp:100,weaponGuarding:guarding,weaponId:guarding?'canopy-guard':'pulse-sprayer',
   weaponGuardHp:200,weaponGuardBreakSeconds:0,weaponFacing:new Vec3(0,0,kind==='rear-guard'?1:-1)};
  // The camera-selected target is B1. A different opponent's front
  // canopy enters the actual muzzle path in front of it.
  const intervening=kind==='other-guard'?{...bot,id:'B2',position:new Vec3(0,0,2.1),
   weaponGuarding:true,weaponId:'canopy-guard'}:null;
  const cpu=Object.assign(Object.create(CpuAgentSystem.prototype),{
   bots:intervening?[bot,intervening]:[bot],stats,stage,phase14qF2RecoverableSteps:true,f4WholeNavigation:true,
   f4ZipRecovery:new Map(),
   f4LeadEnabled:moving,b181NativeFrame:20,
   f4LeadHistory:new Map(moving?[['B1',{current:bot.position.clone(),
      previous:bot.position.clone().add(new Vec3(-.15,0,0)),tick:20,predictable:true}]]:[]),
   f3dSourceGoals:{isLiveRejoinedSourceCpu:()=>kind!=='unrejoined'}
  }) as CpuAgentSystem;
  const feedback={weaponSwitch:vi.fn(),updateChargeVisual:vi.fn(),
   shot:vi.fn(),impact:vi.fn(),confirmedHumanCpuDamage:vi.fn()};
  const projectiles=new ProjectileSystem(app as never,
   defineTestSurfaces(new GameplayInkSystem(),stage),
   {hasF4WholeResearchTrimesh:true,castStageSegment,
    f4PaintAtStageHit:()=>null,castCharacterFootSupport:()=>null} as never,
   {enqueue:vi.fn()} as never,resources,new CombatTargetSystem(app as never,stats),
   cpu,feedback as never,stats);
  projectiles.enableF4PlayableShooterControls();
  projectiles.enableNativeSourceHumanPhysicalContact(()=> 'HUMAN');
  projectiles.enableF4RealPhysicalHitFeedback(stage);
  projectiles.setPlayerWeapon('pulse-sprayer');
  const body=new Vec3(0,.58,0),raw=new Vec3(0,1,.58),target=new Vec3(0,.8,moving?6:3.2);
  // The aim preview must veto a wall before the opponent, but not a rear
  // wall after an actual eligible opponent interception; it spends no ink.
  const aimBlocked=projectiles.f4ShooterAimStageBlocked(body,raw,target,new Vec3(0,0,1));
  expect(aimBlocked).toBe(kind==='covered');
  const selected=projectiles.f4ShooterAimContact(body,raw,target,new Vec3(0,0,1),'B1');
  expect(selected).toBe(kind==='covered'?'BLOCKED':
   kind==='unrejoined'||kind==='ally'?'NO_CONTACT':kind==='front-guard'||kind==='other-guard'?'GUARD':moving?'MOVING_TARGET':'TARGET');
  if(kind==='clear'){
   const wrongActor=projectiles.f4ShooterAimContact(body,raw,target,new Vec3(0,0,1),'B2');
   expect(wrongActor).toBe('NO_CONTACT');
   const lineMiss=projectiles.f4ShooterAimContact(body,raw,new Vec3(1,.8,3.2),new Vec3(0,0,1),'B1');
   expect(lineMiss).toBe('NO_CONTACT');
  }
  // A deliberately short tactical estimate must not hide a physically
  // confirmed arrival. The real trajectory, cover and subsequent HP still
  // decide the result; an exact release limit is never overridden.
  if(kind!=='dry'){
   const cue={splat:false,hit:false,blocked:selected==='BLOCKED',visible:true,
    guarded:selected==='GUARD',distance:3.2,range:2,exactRange:false,
    shotMiss:selected==='NO_CONTACT',movingRisk:selected==='MOVING_TARGET',shotPathVerified:selected==='TARGET'||selected==='GUARD'||selected==='MOVING_TARGET'};
   const expected=selected==='TARGET'?'ON_TARGET':selected==='MOVING_TARGET'?'MOVING_TARGET':selected==='GUARD'?'GUARDED_TARGET':
    selected==='BLOCKED'?'BARREL_BLOCKED':'DISTANT_TARGET';
   expect(f4AimCue(cue)).toBe(expected);
   if(selected==='TARGET')expect(f4AimCue({...cue,exactRange:true})).toBe('OUT_OF_RANGE');
  }
  if(moving){
   const internalCpu=cpu as unknown as {b181NativeFrame:number};
   internalCpu.b181NativeFrame++;
   expect(projectiles.f4ShooterAimContact(body,raw,target,new Vec3(0,0,1),'B1')).toBe('TARGET');
   internalCpu.b181NativeFrame--;
  }
  expect(stats.shotsFired).toBe(0);
  if(kind==='behind')
   expect(projectiles.f4ShooterAimStageBlocked(body,raw,new Vec3(0,.8,6),new Vec3(0,0,1))).toBe(false);
  if(kind==='dry'){
   expect(resources.tryConsumeContactInk(100,0)).toBe(true);
   expect(resources.canAffordShotInk(projectiles.currentPlayerWeapon.inkCost)).toBe(false);
  }
  for(let tick=0;tick<35;tick++){
   if(kind==='crossing'&&tick>0)bot.position.x+=.15;
   const muzzle=raw.clone(),forward=new Vec3(0,0,1);
   projectiles.fixedUpdate(1/60,tick===0,false,muzzle,forward,Team.A,body,true,true,
    undefined,tick===0,{phase:'NORMAL',aimTarget:target});
  }
  expect(stats.shotsFired).toBe(kind==='dry'?0:1);
  expect(feedback.shot).toHaveBeenCalledTimes(kind==='dry'?0:1);
  const didHit=kind==='clear'||kind==='moving'||kind==='behind'||kind==='rear-guard';
  expect(stats.humanCpuDirectHits).toBe(didHit?1:0);
  expect(feedback.confirmedHumanCpuDamage).toHaveBeenCalledTimes(didHit?1:0);
  if(didHit)expect(bot.hp).toBeLessThan(100);
  else expect(bot.hp).toBe(100);
  if(kind==='front-guard')expect(bot.weaponGuardHp).toBeLessThan(200);
  else expect(bot.weaponGuardHp).toBe(200);
  if(intervening){
   expect(intervening.hp).toBe(100);
   expect(intervening.weaponGuardHp).toBeLessThan(200);
  }
  if(kind==='covered')expect(feedback.impact).toHaveBeenCalledTimes(1);
  expect(projectiles.f4RealPhysicalHitFeedbackSnapshot().scoreablePromotions).toBe(0);
 }finally{vi.restoreAllMocks();world.free();}
});
