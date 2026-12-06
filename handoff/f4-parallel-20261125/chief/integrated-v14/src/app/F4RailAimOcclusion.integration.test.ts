import RAPIER from '@dimforge/rapier3d-compat';
import { Entity, Vec3 } from 'playcanvas';
import { beforeAll, expect, it, vi } from 'vitest';
import { CpuAgentSystem } from '../ai/CpuAgentSystem';
import { CombatTargetSystem } from '../combat/CombatTargetSystem';
import { F4MatchCombatLedger } from '../combat/F4MatchCombatLedger.mjs';
import { PlayerResources } from '../combat/PlayerResources';
import { PerformanceStats } from '../core/PerformanceStats';
import { GameplayInkSystem } from '../ink/GameplayInkSystem';
import { Team } from '../ink/types';
import { defineTestSurfaces } from '../stage/TestStage';
import { buildT21F4ResearchStage } from '../stage/undertow/UndertowT21F4PhotoRouteReconstruction';
import { undertowT21dConnectivityQaStage } from '../stage/undertow/UndertowSpillwayConnectivityQa';
import { ProjectileSystem } from '../projectile/ProjectileSystem';
import { railCharge } from '../weapons/WeaponCatalog';
import { GameFeedback } from '../feedback/GameFeedback';
import { UndertowF3PlayablePreviewApp } from './UndertowF3PlayablePreviewApp';

beforeAll(async () => { await RAPIER.init(); });

function collisionQuery(world:RAPIER.World) {
  return (from:Vec3,to:Vec3) => {
    const delta = to.clone().sub(from), length = delta.length();
    if (!length) return null;
    const ray = new RAPIER.Ray(from,delta.normalize());
    const hit = world.castRay(ray,length,true);
    return hit ? { distance:hit.timeOfImpact,point:from.clone().add(delta.mulScalar(hit.timeOfImpact)) } : null;
  };
}

it('checks Rail cover from the actual muzzle before calling an offset-camera target clear', () => {
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  try {
    const wall = world.createCollider(RAPIER.ColliderDesc.cuboid(.18,2,.2).setTranslation(.32,1,1.2));
    world.step();
    const eye = new Vec3(-.8,1,0), body = new Vec3(.2,.58,0);
    const muzzle = new Vec3(.4,1,0), target = new Vec3(0,1,6), forward = new Vec3(0,0,1);
    const castStageSegment = collisionQuery(world);
    const findNearestCombatHit = vi.fn((): {distance:number}|null => null);
    const resources = new PlayerResources(new PerformanceStats());
    const projectiles = Object.assign(Object.create(ProjectileSystem.prototype),{
      playerWeaponId:'rail-charger',chargeSeconds:2,f4PlayableShooterControls:true,
      physics:{hasF4WholeResearchTrimesh:true,castStageSegment},
      cpuAgents:{findNearestCombatHit},resources,f4HumanAreaHitCount:()=>0,
    }) as ProjectileSystem;
    const canvas = {}, crosshair = { hidden:false,dataset:{ combatCue:'' },style:{},textContent:'' };
    vi.stubGlobal('document',{ pointerLockElement:canvas,getElementById:()=>null });
    const app = Object.assign(Object.create(UndertowF3PlayablePreviewApp.prototype) as {
      refreshF4CombatReticle():void;
    },{
      canvas,crosshair,stats:{humanCpuDirectHits:0,humanCpuDirectSplats:0},
      clock:{tick:20},roundClock:{tick:20},resources,
      f4ResearchMode:true,b203FullRound:true,f4ProvisionalTurfRequested:true,f4SpecialProbe:false,matchState:'PLAYING',
      paused:false,stopReason:null,f4ReticleHits:0,f4ReticleSplats:0,
      f4ReticleHitTick:-Infinity,f4ReticleSplatTick:-Infinity,playerCameraEntity:{camera:null},
      b243AimLineNotice:{style:{}},twinCometsReticles:[],
      player:{canShoot:true,getPosition:()=>body.clone(),getMuzzlePosition:()=>muzzle.clone()},
      camera:{getAimTarget:()=>target.clone(),getAimDirection:()=>forward.clone(),
        sourceCombatAimSnapshot:()=>castStageSegment(eye,target)?null:{id:'cpu-1',guarded:false}},
      cpu:{f4HumanAttributedSplatCount:()=>0},projectiles,
    });
    expect(castStageSegment(eye,target)).toBeNull();
    expect(projectiles.clipF4PlayerShooterMuzzle(body,muzzle.clone())).toBeNull();
    expect(castStageSegment(muzzle,target)?.distance).toBeCloseTo(1.0022198,5);
    app.refreshF4CombatReticle();
    expect(crosshair.dataset.combatCue).toBe('BARREL_BLOCKED');
    // An actual earlier hit volume wins; near-ties still resolve to the stage.
    findNearestCombatHit.mockReturnValueOnce({distance:.9});
    app.refreshF4CombatReticle();
    expect(crosshair.dataset.combatCue).toBe('ON_TARGET');
    findNearestCombatHit.mockReturnValueOnce({distance:1});
    app.refreshF4CombatReticle();
    expect(crosshair.dataset.combatCue).toBe('BARREL_BLOCKED');
    world.removeCollider(wall,false);
    world.step();
    app.refreshF4CombatReticle();
    expect(crosshair.dataset.combatCue).toBe('ON_TARGET');
    // Camera contact is not a valid charged Rail solution behind its muzzle.
    target.set(0,1,-.5);
    app.refreshF4CombatReticle();
    expect(crosshair.dataset.combatCue).toBe('NEUTRAL');
    target.set(0,1,6);
    app.refreshF4CombatReticle();
    expect(crosshair.dataset.combatCue).toBe('ON_TARGET');
    // The current full charge cannot borrow ink from a cheaper partial.
    expect(resources.tryConsumeContactInk(82.001,1)).toBe(true);
    app.refreshF4CombatReticle();
    expect(crosshair.dataset.combatCue).toBe('LOW_INK');
    // Freeing the trigger without a shot leaves a cheaper minimum charge
    // possible. No HUD code changes, clamps, or spends the tank itself.
    const before=resources.canAffordShotInk(17.9989);
    Object.assign(projectiles,{chargeSeconds:projectiles.currentPlayerWeapon.minChargeSeconds});
    app.refreshF4CombatReticle();
    expect(crosshair.dataset.combatCue).toBe('ON_TARGET');
    expect(resources.canAffordShotInk(17.9989)).toBe(before);
    resources.reset();
    // With the wall gone and an enemy well within the minimum envelope, a
    // fresh charge must not claim the ready-to-release target presentation.
    target.set(0,1,1.5);
    Object.assign(projectiles,{chargeSeconds:0});
    app.refreshF4CombatReticle();
    expect(crosshair.dataset.combatCue).toBe('CHARGE_REQUIRED');
    target.set(0,1,30);
    app.refreshF4CombatReticle();
    expect(crosshair.dataset.combatCue).toBe('OUT_OF_RANGE');
    target.set(0,1,1.5);
    Object.assign(projectiles,{chargeSeconds:1/60});
    app.refreshF4CombatReticle();
    expect(crosshair.dataset.combatCue).toBe('CHARGING');
    Object.assign(projectiles,{chargeSeconds:projectiles.currentPlayerWeapon.minChargeSeconds});
    app.refreshF4CombatReticle();
    expect(crosshair.dataset.combatCue).toBe('ON_TARGET');
  } finally {
    vi.unstubAllGlobals();
    world.free();
  }
});

it('only displays HIT after real Rail release applies enemy HP damage', () => {
  const world = new RAPIER.World({x:0,y:0,z:0});
  try {
    const wall = world.createCollider(RAPIER.ColliderDesc.cuboid(.18,2,.2).setTranslation(.32,1,1.2));
    world.step();
    const castStageSegment = collisionQuery(world);
    const body = new Vec3(.2,.58,0), muzzle = new Vec3(.4,1,0);
    const target = new Vec3(0,1,6), forward = new Vec3(0,0,1);
    const stage = buildT21F4ResearchStage(undertowT21dConnectivityQaStage());
    const stats = new PerformanceStats();
    const appRoot = { root:new Entity('test-rail-contact') };
    vi.spyOn(Entity.prototype,'addComponent').mockImplementation(() => null as never);
    const bot = {id:'B1',team:Team.B,lifeState:'ACTIVE',mobilityState:'GROUND',hp:100,
      position:new Vec3(0,.32,6),weaponId:'needle-smg',weaponGuarding:false};
    const cpu = Object.assign(Object.create(CpuAgentSystem.prototype),{
      bots:[bot],stats,f3dSourceGoals:null,f4MatchCombat:new F4MatchCombatLedger(),
    }) as CpuAgentSystem;
    // Renderer and paint collection alone are stubbed. Input charge/release,
    // stage collision, CPU hit volumes, HP, and HUD counters stay real.
    const feedback = {weaponSwitch:vi.fn(),updateChargeVisual:vi.fn(),
      beam:vi.fn(),confirmedHumanCpuDamage:vi.fn()};
    const resources = new PlayerResources(stats);
    const projectiles = new ProjectileSystem(appRoot as never,
      defineTestSurfaces(new GameplayInkSystem(),stage),
      {hasF4WholeResearchTrimesh:true,castStageSegment,f4PaintAtStageHit:()=>null} as never,
      {enqueue:vi.fn()} as never,resources,new CombatTargetSystem(appRoot as never,stats),
      cpu,feedback as never,stats);
    projectiles.enableF4PlayableShooterControls();
    projectiles.enableNativeSourceHumanPhysicalContact(() => 'HUMAN');
    projectiles.enableF4RealPhysicalHitFeedback(stage);
    projectiles.setPlayerWeapon('rail-charger');
    const canvas = {}, crosshair = {hidden:false,dataset:{combatCue:''},style:{},textContent:''};
    const confirmation = {hidden:true,textContent:''};
    vi.stubGlobal('document',{pointerLockElement:canvas,getElementById:()=>null});
    const clock = {tick:20};
    const hud = Object.assign(Object.create(UndertowF3PlayablePreviewApp.prototype) as {
      refreshF4CombatReticle():void;
    },{
      canvas,crosshair,stats,clock,roundClock:clock,resources,cpu,projectiles,
      f4CombatConfirmation:confirmation,f4ResearchMode:true,b203FullRound:true,
      f4ProvisionalTurfRequested:true,f4SpecialProbe:false,matchState:'PLAYING',
      paused:false,stopReason:null,f4ReticleHits:0,f4ReticleSplats:0,
      f4ReticleHitTick:-Infinity,f4ReticleSplatTick:-Infinity,
      playerCameraEntity:{camera:null},b243AimLineNotice:{style:{}},twinCometsReticles:[],
      player:{canShoot:true,getPosition:()=>body.clone(),getMuzzlePosition:()=>muzzle.clone()},
      camera:{getAimTarget:()=>target.clone(),getAimDirection:()=>forward.clone(),
        sourceCombatAimSnapshot:()=>bot.hp>0?{id:bot.id,guarded:false}:null},
    });
    const tick = (held:boolean,pressed=false) => {
      const origin = muzzle.clone();
      const block = projectiles.clipF4PlayerShooterMuzzle(body,origin);
      const direction = projectiles.solveF4PlayerMainAim(origin,target,forward.clone(),block);
      projectiles.fixedUpdate(1/60,held,false,origin,direction,Team.A,body,true,true,undefined,pressed);
      clock.tick++;
      hud.refreshF4CombatReticle();
    };
    const fire = () => {
      for (let i=0;i<90;i++) tick(true,i===0);
      tick(false);
    };
    fire();
    expect([bot.hp,stats.humanCpuDirectHits,feedback.beam.mock.calls.length]).toEqual([100,0,1]);
    expect(feedback.confirmedHumanCpuDamage).not.toHaveBeenCalled();
    expect(confirmation.hidden).toBe(true);
    world.removeCollider(wall,false);
    world.step();
    for (let i=0;i<90;i++) tick(false);
    tick(true,true);
    expect([bot.hp,stats.humanCpuDirectHits,feedback.beam.mock.calls.length]).toEqual([100,0,1]);
    // At this distance the pre-minimum envelope matters. Move the opponent
    // briefly inside that envelope to verify real first-tick charge feedback,
    // then restore native encounter distance before completing the release.
    bot.position.z=1.5;
    target.z=1.5;
    hud.refreshF4CombatReticle();
    expect(crosshair.dataset.combatCue).toBe('CHARGING');
    bot.position.z=6;
    target.z=6;
    for (let i=1;i<90;i++) tick(true);
    // A fully charged Rail should draw its true maximum line when clear.
    expect(feedback.updateChargeVisual.mock.lastCall?.[6]).toBeCloseTo(railCharge(1).range,6);
    // The current ray still terminates at real cover, not merely at the
    // full charge distance. The wall remains behind the target.
    const remoteCover = world.createCollider(RAPIER.ColliderDesc.cuboid(4,2,.1).setTranslation(0,1,19.5));
    world.step();
    tick(true);
    const covered = feedback.updateChargeVisual.mock.lastCall?.[6];
    expect(covered).toBeGreaterThan(19);
    expect(covered).toBeLessThan(19.5);
    world.removeCollider(remoteCover,false);
    world.step();
    // Same native sample is still held, but a fresh physical down proves
    // the old trigger was released. The previously earned beam still hits.
    tick(true,true);
    expect([bot.hp,stats.humanCpuDirectHits,feedback.beam.mock.calls.length]).toEqual([0,1,2]);
    expect(feedback.confirmedHumanCpuDamage).toHaveBeenCalledTimes(1);
    expect(confirmation).toEqual({hidden:false,textContent:'HIT'});
    expect(crosshair.dataset.combatCue).toBe('HIT');
    for (let i=0;i<27;i++) tick(false);
    expect(confirmation.hidden).toBe(true);
  } finally {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    world.free();
  }
});

it('draws the physically limited Rail guide without reapplying the old 18m visual cap',()=>{
 const make=()=>({enabled:false,setPosition:vi.fn(),lookAt:vi.fn(),setLocalScale:vi.fn()});
 const bar=make(),origin=new Vec3();
 const feedback=Object.assign(Object.create(GameFeedback.prototype),{
  chargeBars:[bar],chargeCore:make(),chargeDots:[make(),make(),make()]
 });
 const show=(limit:number,exact:boolean)=>feedback.updateChargerCharge(
  origin,new Vec3(0,0,1),new Vec3(1,0,0),new Vec3(0,1,0),1,limit,exact);
 show(21,true);
 expect(bar.enabled).toBe(true);
 expect(bar.setLocalScale.mock.lastCall?.[2]).toBe(21);
 show(.005,true);
 expect(bar.enabled).toBe(false);
 show(21,false);
 expect(bar.setLocalScale.mock.lastCall?.[2]).toBe(18);
});
