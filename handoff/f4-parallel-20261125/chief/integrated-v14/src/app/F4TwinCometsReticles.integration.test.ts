import RAPIER from '@dimforge/rapier3d-compat';
import { Vec3 } from 'playcanvas';
import { beforeAll, expect, it, vi } from 'vitest';
import { PlayerResources } from '../combat/PlayerResources';
import type { PerformanceStats } from '../core/PerformanceStats';
import { weaponProfile } from '../weapons/WeaponCatalog';
import { ProjectileSystem } from '../projectile/ProjectileSystem';
import { F4SpecialRuntime } from '../special/F4SpecialRuntime';
import { UndertowF3PlayablePreviewApp } from './UndertowF3PlayablePreviewApp';

beforeAll(async () => { await RAPIER.init(); });

it('distinguishes independently clipped Twin Comets barrels and restores the right stance after roll', () => {
  const world = new RAPIER.World({x:0,y:0,z:0});
  try {
    const nearWall = world.createCollider(RAPIER.ColliderDesc.cuboid(.052,1,.07).setTranslation(.15,1,.33));
    const distantWall = world.createCollider(RAPIER.ColliderDesc.cuboid(2,1,.08).setTranslation(0,1,2));
    world.step();
    const castStageSegment = (start:Vec3,end:Vec3) => {
      const ray = end.clone().sub(start);
      const length = ray.length();
      if (!length) return null;
      const hit = world.castRay(new RAPIER.Ray(start,ray.normalize()),length,true);
      return hit ? {distance:hit.timeOfImpact,point:start.clone().add(ray.mulScalar(hit.timeOfImpact))} : null;
    };
    const shootCadence = new Map([['human',{weaponId:'twin-comets',shots:1}]]);
    const projectiles = Object.assign(Object.create(ProjectileSystem.prototype),{
      playerWeaponId:'twin-comets',f4PlayableShooterControls:true,shooterCadence:shootCadence,
      physics:{hasF4WholeResearchTrimesh:true,castStageSegment},
    }) as ProjectileSystem;
    const reticles = Array.from({length:2},() => ({
      hidden:true,textContent:'',dataset:{barrel:'',path:''},style:{left:'',top:'',borderStyle:'',color:''},
    }));
    type Phase='NORMAL'|'ROLL_LOCK'|'FOCUSED';
    const player = {twinCometsPhase:'NORMAL' as Phase,
      getMuzzlePosition:() => new Vec3(0,1,.58),getPosition:() => new Vec3(0,.58,0)};
    let inViewport = true;
    const project = vi.fn((point:Vec3) => new Vec3(inViewport?100+point.x*100:Infinity,100,0));
    const app = Object.assign(Object.create(UndertowF3PlayablePreviewApp.prototype) as {
      refreshTwinCometsReticles(active:boolean):void;
    },{
      player,projectiles,stats:{playerGrounded:true},twinCometsReticles:reticles,
      canvas:{getBoundingClientRect:() => ({left:20,top:10,width:200,height:200})},
      playerCameraEntity:{camera:{viewMatrix:{transformPoint:(point:Vec3) => new Vec3(0,0,-point.z)},worldToScreen:project}},
      camera:{getAimDirection:() => new Vec3(0,0,1),getAimTarget:() => new Vec3(0,1,6)},
    });
    const draw = () => app.refreshTwinCometsReticles(true);
    const state = () => reticles.map(r => [r.hidden,r.dataset.barrel,r.dataset.path,r.textContent,r.style.borderStyle]);

    draw();
    expect(state()).toEqual([
      [false,'LEFT','MUZZLE_BLOCKED','×','solid'],[false,'RIGHT','TERRAIN_CONTACT','','dotted'],
    ]);
    expect(project.mock.calls[0]?.[0].z).toBeLessThan(.58);
    expect(project.mock.calls[1]?.[0].z).toBeCloseTo(1.92,5);
    shootCadence.set('human',{weaponId:'twin-comets',shots:2});
    draw();
    expect(reticles.map(r => r.dataset.path)).toEqual(['MUZZLE_BLOCKED','TERRAIN_CONTACT']);
    expect(shootCadence.get('human')?.shots).toBe(2); // preview doesn't advance shots
    player.twinCometsPhase='ROLL_LOCK';
    draw();
    expect(reticles.every(r => r.hidden)).toBe(true);
    player.twinCometsPhase='FOCUSED';
    draw();
    expect(state()[0]).toEqual([false,'CENTER','TERRAIN_CONTACT','','dotted']);
    expect(reticles[1]?.hidden).toBe(true);
    player.twinCometsPhase='NORMAL';
    world.removeCollider(nearWall,false);
    world.removeCollider(distantWall,false);
    world.step();
    draw();
    expect(state()).toEqual([
      [false,'LEFT','CLEAR_PATH','','solid'],[false,'RIGHT','CLEAR_PATH','','solid'],
    ]);
    inViewport=false;
    draw();
    expect(reticles.every(r => r.hidden)).toBe(true);
    inViewport=true;
    draw();
    app.refreshTwinCometsReticles(false);
    expect(reticles.every(r => r.hidden)).toBe(true);
  } finally {
    world.free();
  }
});

it('gates Twin Comets predictions on real special ownership and next-shot ink', () => {
  const active = new Map<string,string>();
  const actorUnlock = new Map<string,number>();
  // Use the real gameplay ownership function and its two distinct gates.
  const f4Special = Object.assign(Object.create(F4SpecialRuntime.prototype),{active,actorUnlock}) as F4SpecialRuntime;
  const reticle={hidden:true,textContent:'',dataset:{},style:{}};
  const preview = vi.fn(() => [{point:new Vec3(0,1,4),path:'CLEAR_PATH'}]);
  const stats={humanCpuDirectHits:0,humanCpuDirectSplats:0,playerGrounded:true} as PerformanceStats;
  const resources=new PlayerResources(stats);
  const twin=weaponProfile('twin-comets',true);
  const crosshair={hidden:false,dataset:{combatCue:''},textContent:'',style:{}};
  const canvas={getBoundingClientRect:() => ({left:20,top:10,width:200,height:200})};
  const clock={tick:10_823}, roundClock={tick:20,get nextTick(){return this.tick+1;}};
  try {
    vi.stubGlobal('document',{pointerLockElement:canvas,getElementById:()=>null});
    const app = Object.assign(Object.create(UndertowF3PlayablePreviewApp.prototype) as {
      refreshF4CombatReticle():void;
    },{
      canvas,crosshair,clock,roundClock,f4Special,
      stats,
      resources,cpu:{f4HumanAttributedSplatCount:()=>0},
      f4ResearchMode:true,b203FullRound:true,f4ProvisionalTurfRequested:true,
      matchState:'PLAYING',f4SpecialProbe:false,paused:false,stopReason:null,
      f4ReticleHits:0,f4ReticleSplats:0,f4ReticleHitTick:-Infinity,f4ReticleSplatTick:-Infinity,
      b243AimLineNotice:{style:{}},
      projectiles:{currentPlayerWeapon:twin,f4HumanAreaHitCount:()=>0,previewTwinCometsAim:preview},
      player:{twinCometsPhase:'NORMAL',canShoot:true,getPosition:()=>new Vec3(),
        getMuzzlePosition:()=>new Vec3(0,1,.58)},
      camera:{getAimDirection:()=>new Vec3(0,0,1),getAimTarget:()=>new Vec3(0,1,4),
        sourceCombatAimSnapshot:()=>({id:'cpu',guarded:false})},
      twinCometsReticles:[reticle],
      playerCameraEntity:{camera:{viewMatrix:{transformPoint:()=>new Vec3(0,0,-1)},
        worldToScreen:()=>new Vec3(100,100,0)}},
    });
    const draw=() => app.refreshF4CombatReticle();
    draw();
    expect(preview).toHaveBeenCalledOnce();
    expect(crosshair.hidden).toBe(true);
    expect(reticle.hidden).toBe(false);
    active.set('human','life-1');
    draw();
    expect(reticle.hidden).toBe(true);
    expect(crosshair).toMatchObject({hidden:false,textContent:'+',dataset:{combatCue:'NEUTRAL'}});
    expect(preview).toHaveBeenCalledOnce();
    active.delete('human');
    actorUnlock.set('human',22);
    roundClock.tick=20;
    draw();
    expect(crosshair.hidden).toBe(false);
    expect(preview).toHaveBeenCalledOnce();
    roundClock.tick=21;
    draw();
    expect(crosshair.hidden).toBe(true);
    expect(reticle.hidden).toBe(false);
    expect(preview).toHaveBeenCalledTimes(2);
    while(resources.tryConsumeShotInk(twin.inkCost)){}
    expect(stats.playerInkPercent).toBeGreaterThan(0);
    expect(resources.canAffordShotInk(twin.inkCost)).toBe(false);
    draw();
    expect(crosshair).toMatchObject({hidden:false,textContent:'–',dataset:{combatCue:'LOW_INK'}});
    expect(reticle.hidden).toBe(true);
    expect(preview).toHaveBeenCalledTimes(2);
    active.set('human','life-2');
    draw();
    expect(crosshair).toMatchObject({hidden:false,textContent:'+',dataset:{combatCue:'NEUTRAL'}});
    expect(reticle.hidden).toBe(true);
    active.delete('human');
    resources.fixedUpdate(2,'SQUID','OWN');
    expect(resources.canAffordShotInk(twin.inkCost)).toBe(true);
    draw();
    expect(crosshair.hidden).toBe(true);
    expect(reticle.hidden).toBe(false);
    expect(preview).toHaveBeenCalledTimes(3);
  } finally {
    vi.unstubAllGlobals();
  }
});
