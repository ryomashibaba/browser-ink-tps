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

import { CANOPY_HP, CANOPY_OPEN_DELAY, F4CanopySystem } from '../projectile/F4Canopy';
it.each(['guard-first','partial-nearer-body','full-nearer-body','closer-stage','closer-device','nearer-carrying-guard','camera-only-guard'] as const)('Rail preview agrees with paid contact order (%s)', (mode) => {
  const world = new RAPIER.World({x:0,y:0,z:0});
  try {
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
    const closer = {...bot,id:'B3',position:new Vec3(.35,.32,.75)};
    const guarding=mode==='nearer-carrying-guard';
    const guard={...closer,position:new Vec3(.35,.28,1.65),
      weaponId:'canopy-guard',weaponGuarding:true,weaponGuardBreakSeconds:0,
      weaponGuardHp:CANOPY_HP,weaponFacing:new Vec3(0,0,-1)};
    const cpu = Object.assign(Object.create(CpuAgentSystem.prototype),{
      bots:guarding?[bot,guard]:mode==='partial-nearer-body'||mode==='full-nearer-body'?[bot,closer]:[bot],stats,f3dSourceGoals:null,f4MatchCombat:new F4MatchCombatLedger(),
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
    const canopies = new F4CanopySystem(appRoot as never,{castStageSegment,castStageInkBox:()=>null} as never,()=>null as never);
    const shield = canopies.equip('B2',Team.B);
    canopies.noteShot(shield,0);
    canopies.step(shield,CANOPY_OPEN_DELAY,new Vec3(.22,.68,2.4),new Vec3(0,0,-1),true,()=>true);
    if(mode!=='camera-only-guard')Object.assign(projectiles,{canopies});
    expect(shield.phase).toBe('OPEN');
    const deviceDamage=vi.fn();
    if(mode==='closer-device')projectiles.useF4SpecialContact(()=>({distance:.8,damage:deviceDamage}));
    if(mode==='closer-stage')world.createCollider(RAPIER.ColliderDesc.cuboid(.18,2,.2).setTranslation(.32,1,1.2));
    world.step();
    expect(canopies.firstHit(muzzle,target,Team.A)).not.toBeNull();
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
        sourceCombatAimSnapshot:()=>bot.hp>0?{id:bot.id,guarded:mode==='camera-only-guard'}:null},
    });
    const tick = (held:boolean,pressed=false) => {
      const origin = muzzle.clone();
      const block = projectiles.clipF4PlayerShooterMuzzle(body,origin);
      const direction = projectiles.solveF4PlayerMainAim(origin,target,forward.clone(),block);
      projectiles.fixedUpdate(1/60,held,false,origin,direction,Team.A,body,true,true,undefined,pressed);
      clock.tick++;
      hud.refreshF4CombatReticle();
    };
    const count=mode==='partial-nearer-body'?Math.ceil(projectiles.currentPlayerWeapon.minChargeSeconds*60)+1:90;
    for(let i=0;i<count;i++)tick(true,i===0);
    expect(crosshair.dataset.combatCue).toBe(mode==='closer-stage'?'BARREL_BLOCKED':mode==='closer-device'||mode==='partial-nearer-body'||mode==='camera-only-guard'?'ON_TARGET':'GUARDED_TARGET');
    tick(false);
    if(mode==='partial-nearer-body'||mode==='closer-stage'||mode==='closer-device'||guarding||mode==='camera-only-guard')expect(shield.hp).toBe(CANOPY_HP);
    else expect(shield.hp).toBeLessThan(CANOPY_HP);
    expect(bot.hp).toBe(mode==='camera-only-guard'?0:100);
    if(guarding){expect(guard.hp).toBe(100);expect(guard.weaponGuardHp).toBeLessThan(CANOPY_HP);}
    expect(stats.humanCpuDirectHits).toBe(mode==='partial-nearer-body'||mode==='full-nearer-body'||mode==='camera-only-guard'?1:0);
    expect(deviceDamage).toHaveBeenCalledTimes(mode==='closer-device'?1:0);
  } finally {vi.restoreAllMocks();vi.unstubAllGlobals();world.free();}
});
