import {Vec3} from 'playcanvas';
import {expect,it,vi} from 'vitest';
import {UndertowF3PlayablePreviewApp} from './UndertowF3PlayablePreviewApp';
import {PlayerResources} from '../combat/PlayerResources';
import type {PerformanceStats} from '../core/PerformanceStats';
import {F4SpecialRuntime} from '../special/F4SpecialRuntime';
import {weaponProfile} from '../weapons/WeaponCatalog';

it('ordinary shooter sight and stage prediction follow real fractional ink payment and recovery',()=>{
 const canvas={};
 const crosshair={hidden:false,style:{},textContent:'',dataset:{combatCue:''}};
 const hint={hidden:true,textContent:''};
 const prediction=vi.fn();
 const trajectory=vi.fn(()=>wouldBlock?'BLOCKED':wouldMiss?'NO_CONTACT':guarded?'GUARD':'TARGET');
 const stats={humanCpuDirectHits:0,humanCpuDirectSplats:0,shotsFired:0,inkDryFireAttempts:0} as PerformanceStats;
 const resources=new PlayerResources(stats);
 const profile=weaponProfile('pulse-sprayer',true);
 let enemy=true, guarded=false, cameraGuarded=false, wouldBlock=false, wouldMiss=false, aimZ=4, actorId='B1';
 let attributedSplats=0;
 const clock={tick:20,get nextTick(){return this.tick+1;}};
 const actorUnlock=new Map<string,number>();
 const special=Object.assign(Object.create(F4SpecialRuntime.prototype),{active:new Map(),actorUnlock,
  f4HumanAreaHitCount:()=>0});
 const hud=Object.assign(Object.create(UndertowF3PlayablePreviewApp.prototype) as {
  refreshF4CombatReticle():void;
 },{
  canvas,crosshair,f4AimHint:hint,stats,resources,clock,roundClock:clock,f4Special:special,
  f4ResearchMode:true,b203FullRound:true,f4ProvisionalTurfRequested:true,
  f4SpecialProbe:false,matchState:'PLAYING',paused:false,stopReason:null,
  f4ReticleHits:0,f4ReticleSplats:0,f4ReticleHitTick:-Infinity,f4ReticleSplatTick:-Infinity,
  b243AimLineNotice:{style:{}},b167CombatNotice:{},twinCometsReticles:[],
  playerCameraEntity:{camera:null},cpu:{f4HumanAttributedSplatCount:()=>attributedSplats},
  player:{canShoot:true,getPosition:()=>new Vec3(),getMuzzlePosition:()=>new Vec3(0,1,0)},
  camera:{getAimDirection:()=>new Vec3(0,0,1),getAimTarget:()=>new Vec3(0,1,aimZ),
   sourceCombatAimSnapshot:()=>enemy?{id:actorId,guarded:cameraGuarded}:null},
  projectiles:{currentPlayerWeapon:profile,f4HumanAreaHitCount:()=>0,
    clipF4PlayerShooterMuzzle:()=>null,f4ShooterAimContact:trajectory,
    f4MainAimEnvelope:()=>({range:20,exactRange:false,ordinal:1,charge:0,charging:false})},
  refreshF4PredictedStageMarker:prediction
 });
 vi.stubGlobal('document',{pointerLockElement:canvas,getElementById:()=>null});
 try {
  while(resources.tryConsumeShotInk(profile.inkCost)){}
  expect(resources.canAffordShotInk(profile.inkCost)).toBe(false);
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('LOW_INK');
  expect(hint.hidden).toBe(false);
  stats.humanCpuDirectHits++;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('HIT');
  expect(hint.hidden).toBe(true);
  clock.tick+=8;
  enemy=false;
  hud.refreshF4CombatReticle();
  expect(prediction.mock.lastCall?.[0]).toBe(false);
  const shots=stats.shotsFired, dry=stats.inkDryFireAttempts;
  resources.fixedUpdate(2,'SQUID','OWN');
  expect(resources.canAffordShotInk(profile.inkCost)).toBe(true);
  hud.refreshF4CombatReticle();
  expect(prediction.mock.lastCall?.[0]).toBe(true);
  enemy=true;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('ON_TARGET');
  expect(trajectory).toHaveBeenCalledOnce();
  clock.tick+=6;
  wouldBlock=true;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('BARREL_BLOCKED');
  expect(trajectory).toHaveBeenCalledTimes(2);
  // A target swap at the same camera point invalidates the old cover result.
  actorId='B2';
  guarded=true;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('NEUTRAL');
  expect(trajectory).toHaveBeenCalledTimes(2);
  actorId='B1';
  guarded=false;
  aimZ=22;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('NEUTRAL');
  expect(trajectory).toHaveBeenCalledTimes(2);
  aimZ=6;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('NEUTRAL');
  expect(trajectory).toHaveBeenCalledTimes(2);
  actorUnlock.set('human',clock.nextTick+1);
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('NEUTRAL');
  clock.tick++; // Recovery owns the current rendered tick, not the next shot.
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('NEUTRAL');
  expect(trajectory).toHaveBeenCalledTimes(2);
  clock.tick+=5;
  wouldBlock=false;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('ON_TARGET');
  expect(trajectory).toHaveBeenCalledTimes(3);
  // Fresh hit feedback cannot lose to the preceding splat's longer TTL;
  // the native reticle falls back to the actual aim after its own timeout.
  wouldBlock=false;
  clock.tick+=20;
  stats.humanCpuDirectHits++;
  attributedSplats++;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('SPLAT');
  clock.tick+=4;
  stats.humanCpuDirectHits++;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('HIT');
  expect(hint.hidden).toBe(true);
  clock.tick+=8;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('ON_TARGET');
  // A third-person camera can see an actor between the eye and barrel.
  // Physical F4 launch keeps its forward aim instead of firing backwards.
  clock.tick+=6;
  aimZ=-.10;
  const casts=trajectory.mock.calls.length;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('NEUTRAL');
  expect(trajectory).toHaveBeenCalledTimes(casts);
  clock.tick+=6;
  aimZ=4;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('ON_TARGET');
  expect(trajectory).toHaveBeenCalledTimes(casts+1);
  wouldMiss=true;
  clock.tick+=6;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('SHOT_PATH_MISS');
  expect(hint.hidden).toBe(true); // transient aim is not advice
  clock.tick+=6;
  hud.refreshF4CombatReticle();
  expect(hint.hidden).toBe(false);
  aimZ=22;
  clock.tick+=6;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('DISTANT_TARGET');
  wouldMiss=false;
  clock.tick+=6;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('ON_TARGET');
  aimZ=4;
  // The live muzzle and the third-person camera can be on different
  // sides of a guard. The paid shot's physical path owns the shooter cue.
  guarded=true;
  cameraGuarded=false;
  clock.tick+=6;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('GUARDED_TARGET');
  guarded=false;
  cameraGuarded=true;
  clock.tick+=6;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('ON_TARGET');
  // A player crossing from one opponent to another shouldn't wait the rest of
  // the original six-tick cache interval, nor reuse the prior trajectory.
  const beforeSwap=trajectory.mock.calls.length;
  actorId='B2';
  guarded=true;
  clock.tick++;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('GUARDED_TARGET');
  expect(trajectory).toHaveBeenCalledTimes(beforeSwap+1);
  actorId='B3';
  guarded=false;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('NEUTRAL');
  expect(trajectory).toHaveBeenCalledTimes(beforeSwap+1);
  clock.tick++; // Repeated target churn cannot exceed the early-probe budget.
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('NEUTRAL');
  expect(trajectory).toHaveBeenCalledTimes(beforeSwap+1);
  clock.tick+=5;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('ON_TARGET');
  expect(trajectory).toHaveBeenCalledTimes(beforeSwap+2);
  // Losing sight clears the old result, not the ability to acquire the
  // next genuinely visible opponent when an early probe is available.
  enemy=false;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('NEUTRAL');
  const beforeReentry=trajectory.mock.calls.length;
  enemy=true;
  actorId='B1';
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('NEUTRAL');
  expect(trajectory).toHaveBeenCalledTimes(beforeReentry);
  clock.tick++;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('ON_TARGET');
  expect(trajectory).toHaveBeenCalledTimes(beforeReentry+1);
  enemy=false;
  hud.refreshF4CombatReticle();
  clock.tick++;
  enemy=true;
  hud.refreshF4CombatReticle();
  expect(crosshair.dataset.combatCue).toBe('NEUTRAL');
  expect(trajectory).toHaveBeenCalledTimes(beforeReentry+1);
  expect([stats.shotsFired,stats.inkDryFireAttempts]).toEqual([shots,dry]);
 }finally{vi.unstubAllGlobals();}
});
