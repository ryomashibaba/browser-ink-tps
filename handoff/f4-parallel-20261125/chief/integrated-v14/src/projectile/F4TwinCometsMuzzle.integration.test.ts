import RAPIER from '@dimforge/rapier3d-compat';
import { Entity, Vec3 } from 'playcanvas';
import { beforeAll, expect, it, vi } from 'vitest';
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

beforeAll(async () => { await RAPIER.init(); });

it.each(['center','left'] as const)('uses the genuine Twin muzzle sweep at the %s obstacle', where => {
  const world = new RAPIER.World({x:0,y:0,z:0});
  try {
    const wallX = where==='center'?0:.15;
    world.createCollider(RAPIER.ColliderDesc.cuboid(.045,1,.06).setTranslation(wallX,1,.33));
    world.step();
    const castStageSegment = (start:Vec3,end:Vec3) => {
      const ray = end.clone().sub(start);
      const length = ray.length();
      if (!length) return null;
      const hit = world.castRayAndGetNormal(new RAPIER.Ray(start,ray.normalize()),length,true);
      return hit ? {distance:hit.timeOfImpact,point:start.clone().add(ray.mulScalar(hit.timeOfImpact)),
        normal:new Vec3(hit.normal.x,hit.normal.y,hit.normal.z),solidId:'fixture-wall'} : null;
    };
    const stage=buildT21F4ResearchStage(undertowT21dConnectivityQaStage());
    const stats=new PerformanceStats();
    stats.playerGrounded=true;
    vi.spyOn(Entity.prototype,'addComponent').mockImplementation(() => null as never);
    const app={root:new Entity('twin-muzzle-test')};
    const feedback={weaponSwitch:vi.fn(),updateChargeVisual:vi.fn(),
      shot:vi.fn(),impact:vi.fn(),confirmedHumanCpuDamage:vi.fn()};
    const resources=new PlayerResources(stats);
    const cpu=Object.assign(Object.create(CpuAgentSystem.prototype),{bots:[],stats,f3dSourceGoals:null}) as CpuAgentSystem;
    const projectiles=new ProjectileSystem(app as never,
      defineTestSurfaces(new GameplayInkSystem(),stage),
      {hasF4WholeResearchTrimesh:true,castStageSegment,f4PaintAtStageHit:()=>null,castCharacterFootSupport:()=>null} as never,
      {enqueue:vi.fn()} as never,resources,new CombatTargetSystem(app as never,stats),
      cpu,feedback as never,stats);
    projectiles.enableF4PlayableShooterControls();
    projectiles.enableNativeSourceHumanPhysicalContact(() => 'HUMAN');
    projectiles.enableF4RealPhysicalHitFeedback(stage);
    projectiles.setPlayerWeapon('twin-comets');
    projectiles.resetTwinCometsLife();
    const body=new Vec3(0,.58,0), raw=new Vec3(0,1,.58), target=new Vec3(0,1,6);
    const cameraForward=new Vec3(0,0,1);
    const centerInput=raw.clone();
    // The physics detects this center obstacle, but the shared sweep
    // deliberately leaves a Twin DUALIES muzzle to its two own sweeps.
    expect(!!castStageSegment(new Vec3(0,1,0),centerInput)).toBe(where==='center');
    expect(projectiles.clipF4PlayerShooterMuzzle(body,centerInput)).toBeNull();
    expect(centerInput).toEqual(raw);
    const preview=projectiles.previewTwinCometsAim({body,muzzle:raw,target,forward:cameraForward,focused:false,grounded:true});
    expect(preview.map(c=>c.path)).toEqual(where==='center'
      ?['CLEAR_PATH','CLEAR_PATH']:['MUZZLE_BLOCKED','CLEAR_PATH']);
    const shotTicks:number[]=[];
    for(let frame=0;frame<6;frame++){
      const priorShots=stats.shotsFired;
      const muzzle=raw.clone(), direction=cameraForward.clone();
      expect(projectiles.clipF4PlayerShooterMuzzle(body,muzzle)).toBeNull();
      expect(muzzle).toEqual(raw);
      projectiles.fixedUpdate(1/60,true,false,muzzle,direction,Team.A,body,true,true,undefined,
        frame===0,{phase:'NORMAL',aimTarget:target});
      if(stats.shotsFired>priorShots)shotTicks.push(frame);
    }
    expect(shotTicks).toEqual([0,5]);
    expect(stats.shotsFired).toBe(2);
    expect(feedback.shot).toHaveBeenCalledTimes(2);
    const [left,right]=feedback.shot.mock.calls.map(call=>call[1] as Vec3);
    expect(right?.toArray()).toEqual([-.27,1,.58]);
    if(where==='center'){
      expect(left?.toArray()).toEqual([.27,1,.58]);
      expect(feedback.impact).not.toHaveBeenCalled();
      // Non-Twin weapons still use the normal center-muzzle collision.
      projectiles.setPlayerWeapon('rail-charger');
      const railOrigin=raw.clone();
      expect(projectiles.clipF4PlayerShooterMuzzle(body,railOrigin)).not.toBeNull();
      expect(railOrigin.z).toBeLessThan(.30);
    }else{
      expect(left?.z).toBeLessThan(.28);
      expect(feedback.impact).toHaveBeenCalledTimes(1);
      expect((feedback.impact.mock.calls[0]?.[1] as Vec3).z).toBeCloseTo(.27,3);
    }
  } finally {
    vi.restoreAllMocks();
    world.free();
  }
});
