import RAPIER from '@dimforge/rapier3d-compat';
import { Vec3 } from 'playcanvas';
import { beforeAll, expect, it, vi } from 'vitest';
import { ProjectileSystem } from '../projectile/ProjectileSystem';
import { UndertowF3PlayablePreviewApp } from './UndertowF3PlayablePreviewApp';

beforeAll(async () => { await RAPIER.init(); });

it('checks Rail cover from the actual muzzle before calling an offset-camera target clear', () => {
  const world = new RAPIER.World({ x: 0, y: 0, z: 0 });
  try {
    const wall = world.createCollider(RAPIER.ColliderDesc.cuboid(.18,2,.2).setTranslation(.32,1,1.2));
    world.step();
    const eye = new Vec3(-.8,1,0), body = new Vec3(.2,.58,0);
    const muzzle = new Vec3(.4,1,0), target = new Vec3(0,1,6), forward = new Vec3(0,0,1);
    const castStageSegment = (from:Vec3,to:Vec3) => {
      const delta = to.clone().sub(from), length = delta.length();
      if (!length) return null;
      const ray = new RAPIER.Ray(from,delta.normalize());
      const hit = world.castRay(ray,length,true);
      return hit ? { distance:hit.timeOfImpact,point:from.clone().add(delta.mulScalar(hit.timeOfImpact)) } : null;
    };
    const findNearestCombatHit = vi.fn((): {distance:number}|null => null);
    const projectiles = Object.assign(Object.create(ProjectileSystem.prototype),{
      playerWeaponId:'rail-charger',chargeSeconds:2,f4PlayableShooterControls:true,
      physics:{hasF4WholeResearchTrimesh:true,castStageSegment},
      cpuAgents:{findNearestCombatHit},f4HumanAreaHitCount:()=>0,
    }) as ProjectileSystem;
    const canvas = {}, crosshair = { hidden:false,dataset:{ combatCue:'' },style:{},textContent:'' };
    vi.stubGlobal('document',{ pointerLockElement:canvas,getElementById:()=>null });
    const app = Object.assign(Object.create(UndertowF3PlayablePreviewApp.prototype) as {
      refreshF4CombatReticle():void;
    },{
      canvas,crosshair,stats:{humanCpuDirectHits:0,humanCpuDirectSplats:0},
      clock:{tick:20},roundClock:{tick:20},resources:{currentHp:100},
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
  } finally {
    vi.unstubAllGlobals();
    world.free();
  }
});
