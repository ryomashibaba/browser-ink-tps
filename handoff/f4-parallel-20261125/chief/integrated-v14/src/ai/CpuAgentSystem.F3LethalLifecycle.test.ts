import { describe, expect, it, vi } from 'vitest';
import { Vec3 } from 'playcanvas';
import RAPIER from '@dimforge/rapier3d-compat';
import { GAME_CONFIG } from '../config/game/gameConfig';
import {specialWeaponProfile,subWeaponProfile,weaponKit} from '../weapons/WeaponKitCatalog';
import { PaintEventType, PaintSource, SurfaceFlags, Team } from '../ink/types';
import { CpuAgentSystem, type CpuCombatHit, type CpuFireRequest } from './CpuAgentSystem';
import {WEAPON_ORDER} from '../weapons/WeaponCatalog';
import {shouldReissueOriginalSourceNativeTarget}
 from './OriginalSourceNativeTargetRefresh';
import {ProjectileSystem} from '../projectile/ProjectileSystem';
import {PaintSurface} from '../ink/PaintSurface';
import {GameplayInkSystem} from '../ink/GameplayInkSystem';
import {SubWeaponSystem} from '../subweapon/SubWeaponSystem';
import {weaponProfile} from '../weapons/WeaponCatalog';
import {CpuKitSystem,nativeOriginalSourceTurfSubBallisticAim,
 nativeSourceSubBallisticAim} from './CpuKitSystem';
import {nativeSourceCpuKitRuntimeAuthorized}
 from '../app/NativeSourceRoundActionWindow';

/** No simulated gameplay actors are spawned: exercise the real production
 * methods with a controlled, isolated real-CpuBot-shaped unit fixture. */
function fixture(originalF3: boolean) {
  const foot = new Vec3(0, 0, 0);
  const bot: any = {
    id: 'B1', team: Team.B, position: foot,
    hp: 50, lifeState: 'ACTIVE', mobilityState: 'GROUND',
    agent: { id: 'actual-recast-agent' }, entity: { enabled: true },
    guardEntity: { enabled: false }, weaponGuarding: false,
    weaponId: 'pulse-sprayer',
    specialPoints: 0, subCooldownSeconds: 0,
    specialDecisionCooldownSeconds: 0,
    lethalHumanDirect: false, b213ActualAttackerId: null,
    b213ActualHitTick: -1, f4LifeSerial: 1
  };
  const system: any = Object.create(CpuAgentSystem.prototype);
  system.bots = [bot];
  // The native class constructor normally initializes these two queues.
  // This isolated real-method fixture deliberately bypasses the constructor.
  system.pendingShots = [];
  system.pendingKitRequests = [];
  // Object.create bypasses the F4 Map's real constructor initializer;
  // splatBot owns an unconditional genuine in-flight cleanup.
  system.f4CenterFlights = new Map();
  system.f4ZipRuns = new Map();
  system.f4ZipRecovery = new Set();
  system.f4VisualAimTick = new Map();
  system.f4ShadowGroundedThisTick = new Set();
  system.sourceCommittedPaintAims = new Map();
  // Object.create bypasses real constructor fields, including native
  // SOURCE enemy-ink movement speed state and splat/respawn cleanup.
  system.b178NativeCpuMovementSpeed = new Map();
  system.b178NativeCpuSpeedAgent = new Map();
  system.selectedSourcePaintSaturation = new Map();
  system.selectedSourceEmptyAimStreak = new Map();
  system.nativeSourceSubScanByActor=new Map();
  system.nativeSourceSubGridScans=0;
  system.nativeSourceSubGridDeferred=0;
  system.nativeSourceSubValidAims=0;
  system.b215NativeInkDecisionsByActor = new Map();
  system.f3dSourceGoals = originalF3
    ? { chooseSourceGoal: () => false } : null;
  system.stage = {
    metadata: { id: 'undertow-t21d-partial-connectivity-qa' }
  };
  system.qaMotionGoals = new Map();
  // This isolated real-method fixture bypasses the class constructor.
  // Preserve native per-life goal-cache cleanup without weakening it.
  system.sourceLastAdmittedRouteGoal = new Map();
  system.sourceLiveNativeMotionGoal = new Map();
  system.sourceCrowdRefreshedThisLife = new Set();
  system.sourceLastPhysicalBlockedTick = new Map();
  system.sourceCrowdProjectionHold = new Map();
  system.sourceLastRecoveryAuditTick = new Map();
  system.sourceNativeMotionTick = 0;
  system.b35LastNativeTarget = new Map();
  system.phase14eFirstDrop = { cancel: vi.fn() };
  system.phase14qGroundCollision = {
    removeRealCpuFoot: vi.fn()
  };
  system.navigation = { removeAgent: vi.fn() };
  system.stats = {
    cpuCombatHits: 0, humanCpuDirectHits: 0,
    cpuSplats: 0, humanCpuDirectSplats: 0,
    cpuWeaponGuardBlocks: 0
  };
  system.b213SourceCounterfireEnabled = false;
  system.resetCpuWeaponRuntime = vi.fn();
  system.resetCpuJumpState = vi.fn();
  const shot: CpuCombatHit = {
    botId: bot.id, distance: 1, point: new Vec3(0, 0, 0),
    guarded: false
  };
  return { system, bot, shot };
}


describe('SOURCE real projectile damage rechecks the CURRENT physical life',()=>{
 it('rejects a stale CPU ray if the genuine target loses SOURCE rejoin before HP damage',()=>{
  const {system,bot}=fixture(true);
  system.phase14qF2RecoverableSteps=true;
  let live=true;
  system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>live;
  const from=new Vec3(-2,.68,0),to=new Vec3(2,.68,0);
  const ray=system.findNearestCombatHit(from,to,Team.A);
  expect(ray?.botId).toBe('B1'); // actual SOURCE 0.29m Rapier CPU capsule
  live=false; // a different source lifecycle event invalidated the old hit
  const hp=bot.hp,life=bot.lifeState;
  expect(system.applyProjectileHit(ray!,20,'HUMAN')).toBeNull();
  expect(bot.hp).toBe(hp);
  expect(bot.lifeState).toBe(life);
  expect(system.stats.cpuCombatHits).toBe(0);
  expect(system.stats.humanCpuDirectHits).toBe(0);
  expect(system.stats.cpuSplats).toBe(0);
  // Invalid guarded shot cannot use a stale shield collision either.
  system.absorbCpuGuardDamage=vi.fn(()=>true);
  expect(system.applyProjectileHit({...ray!,guarded:true},20,'HUMAN'))
   .toBeNull();
  expect(system.absorbCpuGuardDamage).not.toHaveBeenCalled();
  live=true;
  const valid=system.findNearestCombatHit(from,to,Team.A);
  expect(valid?.botId).toBe('B1');
  expect(system.applyProjectileHit(valid!,20,'HUMAN')?.realHpLoss).toBe(20);
  expect(bot.hp).toBe(30);
  expect(system.stats.cpuCombatHits).toBe(1);
  expect(system.stats.humanCpuDirectHits).toBe(1);
  expect(system.stats.cpuSplats).toBe(0);
  // Even if an adapter accidentally claims rejoin, a FIRST_DROP actor
  // remains a noncombatant until its physical Crowd/Rapier return.
  bot.mobilityState='FIRST_DROP_REJOIN';
  expect(system.applyProjectileHit(valid!,20,'CPU','A1')).toBeNull();
  expect(bot.hp).toBe(30);
 });
 it('preserves the old T20/default projectile HP contract',()=>{
  const {system,bot,shot}=fixture(false);
  expect(system.applyProjectileHit(shot,20,'HUMAN')?.realHpLoss).toBe(20);
  expect(bot.hp).toBe(30);
  expect(system.stats.humanCpuDirectHits).toBe(1);
  expect(system.stats.cpuSplats).toBe(0);
 });
});

describe('real SOURCE-only CPU sub bomb painting without invented enemies',()=>{
 const setup=(source=true)=>{
  const {system,bot}=fixture(source);
  bot.hp=100;bot.ink=100;bot.fireRemaining=0;
  bot.weaponChargeSeconds=0;bot.weaponBurstShotsRemaining=0;
  bot.weaponGuarding=false;bot.specialPoints=0;
  bot.role='SKIRMISHER';bot.subCooldownSeconds=0;
  bot.position.set(0,3,0);
  const floor=new PaintSurface('UndertowT21D:real-registered-floor',
   new Vec3(0,3,0),new Vec3(1,0,0),
   new Vec3(0,0,1),20,20,.25,
   SurfaceFlags.Paintable|SurfaceFlags.Floor,8);
  floor.ownerGrid.fill(Team.B);
  floor.ownerGrid[floor.index(50,40)]=Team.Neutral;
  const ink=new GameplayInkSystem();ink.registerSurface(floor);
  system.gameplayInk=ink;system.b215SelectedBattlePaintPacing=true;
  system.p2OuterOriginalBackfill=true;
  system.phase14qF2RecoverableSteps=true;
  system.stage.solids=[{id:'UndertowT21D:real-registered-solid'}];
  system.f3dSourceGoals=source?
   {isLiveRejoinedSourceCpu:()=>true}:null;
  system.phase14qGroundCollision.sourceFootSupport=vi.fn(()=>({
   solidId:'UndertowT21D:real-registered-solid',
   point:bot.position.clone()}));
  system.b216SourceStageAimValidated=vi.fn(()=>true);
  system.b216OriginalTurfSightChecks=0;
  system.b216OriginalTurfCoverVetoes=0;
  system.chooseCombatTarget=vi.fn(()=>null);
  system.stats.cpuSubUses=0;system.stats.cpuKitLast='';
  return {system,bot,floor};
 };
 it('genuine SOURCE native action order chooses a paid bomb instead of a simultaneous main shot',()=>{
  const {system,bot}=setup();
  bot.fireRemaining=weaponProfile(bot.weaponId).fireIntervalSeconds;
  bot.weaponGuardHp=100;bot.weaponBurstCooldown=0;
  bot.weaponRollPaintCooldown=0;bot.weaponGuardBreakSeconds=0;
  const ordinaryMain=vi.fn(),ordinaryKit=vi.fn();
  system.updateCpuWeapon=ordinaryMain;
  system.updateCpuKit=ordinaryKit;
  const previousFire=bot.fireRemaining;
  const before=Array.from(system.gameplayInk.getSurfaces()[0].ownerGrid);
  system.updateCpuWeaponsAndKit(bot,1/60,Team.A,new Vec3(0,3,55),true);
  expect(system.pendingKitRequests).toHaveLength(1);
  expect(system.pendingKitRequests[0].kind).toBe('SUB');
  expect(ordinaryMain).not.toHaveBeenCalled();
  expect(ordinaryKit).not.toHaveBeenCalled();
  expect(bot.fireRemaining).toBeCloseTo(previousFire-1/60);
  expect(bot.ink).toBe(30);
  expect(Array.from(system.gameplayInk.getSurfaces()[0].ownerGrid))
   .toEqual(before);
  // Cooldown now prevents another sub; normal CPU weapon/kit cadence
  // resumes the next native physical tick without extra ink spending.
  system.updateCpuWeaponsAndKit(bot,1/60,Team.A,new Vec3(0,3,55),true);
  expect(system.pendingKitRequests).toHaveLength(1);
  expect(ordinaryMain).toHaveBeenCalledTimes(1);
  expect(ordinaryKit).toHaveBeenCalledTimes(1);
 });
 it('real SOURCE visible enemy within SUB but outside MAIN gets one paid physical bomb ahead of floor main',()=>{
  const {system,bot}=setup();
  // Isolated unit sight is injected; this does NOT certify natural enemy
  // encounters, genuine projectile contact or stage connectivity.
  const enemy=new Vec3(10.5,3,0);
  system.b181OriginalCombatStageRay=vi.fn(()=>false);
  system.chooseCombatTarget=vi.fn(()=>enemy.clone());
  system.chooseB216OriginalSourceSubPaintAim=vi.fn(()=>new Vec3(4,3,0));
  system.updateCpuWeapon=vi.fn();
  system.updateCpuKit=vi.fn();
  system.updateCpuWeaponsAndKit(
    bot,1/60,Team.A,new Vec3(0,3,55),true);
  expect(system.pendingKitRequests).toHaveLength(1);
  expect(system.pendingKitRequests[0].kind).toBe('SUB');
  expect(system.pendingKitRequests[0].target).toEqual(enemy);
  expect(system.pendingKitRequests[0].sourceId).toBe(bot.id);
  expect(bot.ink).toBe(30);
  expect(system.stats.cpuSubUses).toBe(1);
  expect(system.updateCpuWeapon).not.toHaveBeenCalled();
  expect(system.updateCpuKit).not.toHaveBeenCalled();
  expect(system.chooseB216OriginalSourceSubPaintAim)
    .not.toHaveBeenCalled();
 });
 it('SOURCE does not preempt a main-reachable enemy or earned defensive special for an early SUB',()=>{
  for(const setupMode of ['MAIN','SPECIAL'] as const){
   const {system,bot}=setup();
   bot.hp=setupMode==='SPECIAL'?50:100;
   const enemy=new Vec3(setupMode==='MAIN'?5:10.5,3,0);
   system.b181OriginalCombatStageRay=vi.fn(()=>false);
   system.chooseCombatTarget=vi.fn(()=>enemy.clone());
   system.chooseB216OriginalSourceSubPaintAim=vi.fn(()=>new Vec3(4,3,0));
   if(setupMode==='SPECIAL'){
    bot.specialPoints=specialWeaponProfile(
      weaponKit(bot.weaponId).special).requiredPoints;
    bot.specialDecisionCooldownSeconds=0;
   }
   system.updateCpuWeapon=vi.fn();
   system.updateCpuKit=vi.fn();
   system.updateCpuWeaponsAndKit(
     bot,1/60,Team.A,new Vec3(0,3,55),true);
   expect(system.pendingKitRequests).toHaveLength(0);
   expect(bot.ink).toBe(100);
   expect(system.updateCpuWeapon).toHaveBeenCalledOnce();
   expect(system.updateCpuKit).toHaveBeenCalledOnce();
  }
 });
 it('never grants enemy SUB preemption from a fake original foot or non-native sight',()=>{
  for(const invalid of ['NO_FOOT','FAKE_SOLID','NO_NATIVE_SIGHT']){
   const {system,bot}=setup();
   const enemy=new Vec3(10.5,3,0);
   system.b181OriginalCombatStageRay=invalid==='NO_NATIVE_SIGHT'?
      null:vi.fn(()=>false);
   system.chooseCombatTarget=vi.fn(()=>enemy.clone());
   system.chooseB216OriginalSourceSubPaintAim=vi.fn(()=>null);
   if(invalid==='NO_FOOT')
    system.phase14qGroundCollision.sourceFootSupport=vi.fn(()=>null);
   if(invalid==='FAKE_SOLID')
    system.phase14qGroundCollision.sourceFootSupport=vi.fn(()=>({
      solidId:'UNREGISTERED',point:bot.position.clone()}));
   system.updateCpuWeapon=vi.fn();
   system.updateCpuKit=vi.fn();
   system.updateCpuWeaponsAndKit(
     bot,1/60,Team.A,new Vec3(0,3,55),true);
   expect(system.pendingKitRequests).toHaveLength(0);
   expect(bot.ink).toBe(100);
   expect(system.updateCpuWeapon).toHaveBeenCalledOnce();
   expect(system.updateCpuKit).toHaveBeenCalledOnce();
  }
 });
 it('real visible enemy keeps the old main-weapon-first behavior',()=>{
  const {system,bot}=setup();
  bot.weaponGuardHp=100;
  system.chooseCombatTarget=vi.fn(()=>new Vec3(5,3,1));
  system.updateCpuWeapon=vi.fn();
  system.updateCpuKit=vi.fn();
  system.updateCpuWeaponsAndKit(bot,1/60,Team.A,new Vec3(5,3,1),true);
  expect(system.pendingKitRequests).toHaveLength(0);
  expect(system.updateCpuWeapon).toHaveBeenCalledOnce();
  expect(system.updateCpuKit).toHaveBeenCalledOnce();
 });
 it('never preempts a real charge, guard, active burst or unavailable SOURCE rejoin',()=>{
  for(const state of [
    {weaponGuarding:true},{weaponChargeSeconds:.5},
    {weaponBurstShotsRemaining:2},{subCooldownSeconds:3},
    {ink:69},{mobilityState:'FIRST_DROP_REJOIN'},
    {lifeState:'SPLATTED'}
  ]){
   const {system,bot}=setup();
   bot.weaponGuardHp=100;
   Object.assign(bot,state);
   system.updateCpuWeapon=vi.fn();
   system.updateCpuKit=vi.fn();
   system.updateCpuWeaponsAndKit(bot,1/60,Team.A,new Vec3(),true);
   expect(system.pendingKitRequests).toHaveLength(0);
   expect(system.updateCpuWeapon).toHaveBeenCalledOnce();
   expect(system.updateCpuKit).toHaveBeenCalledOnce();
  }
  const old=setup(false);
  old.system.updateCpuWeapon=vi.fn();
  old.system.updateCpuKit=vi.fn();
  old.system.updateCpuWeaponsAndKit(
   old.bot,1/60,Team.A,new Vec3(),true);
  expect(old.system.pendingKitRequests).toHaveLength(0);
  expect(old.system.updateCpuWeapon).toHaveBeenCalledOnce();
  expect(old.system.updateCpuKit).toHaveBeenCalledOnce();
 });
 it('limits 60Hz full source-grid SUB scans until an actual new physical foot',()=>{
  const {system,bot}=setup();
  system.b181NativeFrame=1000;
  expect(system.chooseB216OriginalSourceSubPaintAim(bot)).not.toBeNull();
  expect(system.nativeSourceSubGridScans).toBe(1);
  expect(system.nativeSourceSubValidAims).toBe(1);
  for(let i=1;i<45;i++){
   system.b181NativeFrame=1000+i;
   expect(system.chooseB216OriginalSourceSubPaintAim(bot)).toBeNull();
  }
  expect(system.nativeSourceSubGridDeferred).toBe(44);
  expect(system.nativeSourceSubGridScans).toBe(1);
  system.b181NativeFrame=1045;
  expect(system.chooseB216OriginalSourceSubPaintAim(bot)).not.toBeNull();
  bot.position.x+=2.1;
  system.b181NativeFrame=1046;
  expect(system.chooseB216OriginalSourceSubPaintAim(bot)).toBeNull();
  expect(system.nativeSourceSubGridScans).toBe(3);
  expect(system.b216OriginalSourceBackfillSnapshot()
    .actualNativeSourceSubGridScans).toBe(3);
 });
 it('queues ONE paid real SUB at an actual unowned SOURCE grid cell and retains real cooldown',()=>{
  const {system,bot,floor}=setup();
  const before=Array.from(floor.ownerGrid);
  system.updateCpuKit(bot,Team.A,new Vec3(0,3,55),true);
  expect(system.pendingKitRequests).toHaveLength(1);
  const req=system.pendingKitRequests[0];
  expect(req.kind).toBe('SUB');
  const hit=floor.projectWorldPoint(req.target);
  expect(hit.inside).toBe(true);
  const x=Math.floor(hit.u/floor.cellSize);
  const y=Math.floor(hit.v/floor.cellSize);
  expect(floor.ownerGrid[floor.index(x,y)]).toBe(Team.Neutral);
  expect(req.sourceId).toBe('B1');
  expect(req.subId).toBe(weaponKit(bot.weaponId).sub);
  expect(bot.ink).toBe(100-subWeaponProfile(req.subId).inkCost);
  expect(bot.subCooldownSeconds).toBeGreaterThan(0);
  expect(system.stats.cpuSubUses).toBe(1);
  expect(Array.from(floor.ownerGrid)).toEqual(before);
  system.updateCpuKit(bot,Team.A,new Vec3(),true);
  expect(system.pendingKitRequests).toHaveLength(1);
  // Projectile flight, actual floor contact and ink are NOT synthesized
  // in this unit fixture: CpuKitSystem must dispatch/resolve the request.
 });
 it('does not queue a free or covered sub or convert floor paint to a special',()=>{
  const {system,bot,floor}=setup();
  bot.specialPoints=999;
  system.b216SourceStageAimValidated=vi.fn(()=>false);
  system.updateCpuKit(bot,Team.A,new Vec3(),true);
  expect(system.pendingKitRequests).toHaveLength(0);
  expect(bot.ink).toBe(100);
  system.b216SourceStageAimValidated=vi.fn(()=>true);
  // The real native retry occurs only after the 45-tick cell-scan
  // cooldown, not twice in the same physical frame.
  system.b181NativeFrame=45;
  system.updateCpuKit(bot,Team.A,new Vec3(),true);
  expect(system.pendingKitRequests).toHaveLength(1);
  expect(system.pendingKitRequests[0].kind).toBe('SUB');
  expect(bot.specialPoints).toBe(999);
  expect(floor.ownerGrid[floor.index(50,40)]).toBe(Team.Neutral);
 });
 it('fails closed without true SOURCE rejoin, registered foot, turf or affordability',()=>{
  const {system,bot,floor}=setup();
  const tryShot=()=>{system.updateCpuKit(bot,Team.A,new Vec3(),true);
   expect(system.pendingKitRequests).toHaveLength(0);};
  bot.ink=69;tryShot();bot.ink=100;
  system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>false;tryShot();
  system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
  system.phase14qGroundCollision.sourceFootSupport=()=>null;tryShot();
  system.phase14qGroundCollision.sourceFootSupport=()=>({
   solidId:'fake',point:bot.position.clone()});tryShot();
  system.phase14qGroundCollision.sourceFootSupport=()=>({
   solidId:'UndertowT21D:real-registered-solid',
   point:bot.position.clone()});
  floor.ownerGrid.fill(Team.B);tryShot();
  system.b215SelectedBattlePaintPacing=false;
  floor.ownerGrid[floor.index(50,40)]=Team.Neutral;tryShot();
  const old=setup(false);old.system.updateCpuKit(
   old.bot,Team.A,new Vec3(),true);
  expect(old.system.pendingKitRequests).toHaveLength(0);
 });
 it('preserves actual combat target priority over source floor bomb aim',()=>{
  const {system,bot}=setup();
  const enemy=new Vec3(6,3,2);
  system.chooseCombatTarget=vi.fn(()=>enemy);
  system.chooseB216OriginalSourceSubPaintAim=vi.fn(()=>new Vec3(4,3,0));
  system.updateCpuKit(bot,Team.A,new Vec3(),true);
  expect(system.chooseB216OriginalSourceSubPaintAim).not.toHaveBeenCalled();
  expect(system.pendingKitRequests).toHaveLength(1);
  expect(system.pendingKitRequests[0].target).toEqual(enemy);
 });
});

describe('SOURCE CPU actions at last registered foot after vetoed Crowd movement',()=>{
  it('continues only real supported and rejoined SOURCE actions, never invents movement',()=>{
    const {system,bot}=fixture(true);
    system.phase14qF2RecoverableSteps=true;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
    system.stage.solids=[{id:'UndertowT21D:right-low-team-b'}];
    let supported=true,registered=true;
    system.phase14qGroundCollision.sourceFootSupport=vi.fn(()=>
      supported?{point:new Vec3(0,0,0),
        solidId:registered?'UndertowT21D:right-low-team-b':'UNREGISTERED'}:null);
    system.blockedSourceActionRows=new Map();
    system.pendingShots=[];
    system.pendingKitRequests=[];
    system.updateCpuWeapon=vi.fn(()=>{
      system.pendingShots.push({sourceId:bot.id});
    });
    system.updateCpuKit=vi.fn();
    const humanFoot=new Vec3(5,0,0);
    const act=(clockOpen=true)=>
      system.continueBlockedOriginalSourceCpuActions(
        bot,1/60,Team.A,humanFoot,true,clockOpen);
    act();
    expect(system.updateCpuWeapon).toHaveBeenCalledOnce();
    expect(system.updateCpuKit).toHaveBeenCalledOnce();
    expect(bot.position.toArray()).toEqual([0,0,0]);
    expect(system.phase14qGroundCollision.sourceFootSupport)
      .toHaveBeenCalledWith(bot.id,bot.position);

    // Rejected edge on an unsupported or unregistered ORIGINAL face
    // must remain silent, even if an adapter returns a counterfeit ID.
    supported=false;act();
    supported=true;registered=false;act();registered=true;
    // A CPU rejoining after drop or splatted cannot use this stationary path.
    supported=true;bot.mobilityState='FIRST_DROP_REJOIN';act();
    bot.mobilityState='GROUND';bot.hp=0;act();
    bot.hp=50;act(false); // Actual native last tick / TIME_UP
    system.f3dSourceGoals=null;act(); // Frozen non-SOURCE path
    system.f3dSourceGoals={isLiveRejoinedSourceCpu:()=>true};
    system.stage.metadata.id='inkworks-junction';act();
    expect(system.updateCpuWeapon).toHaveBeenCalledTimes(1);
    expect(system.updateCpuKit).toHaveBeenCalledTimes(1);
    const witness=system.blockedSourceActionSnapshot();
    expect(witness.supportedWindows).toBe(1);
    expect(witness.mainRequests).toBe(1);
    expect(witness.kitRequests).toBe(0);
    expect(witness.byActor.B1).toEqual({
      supportedWindows:1,mainRequests:1,kitRequests:0});
    expect(witness.trueProjectileLaunchesCertified).toBe(false);
    expect(witness.trueImpactCellsCertified).toBe(false);
  });
  it('restores the same authorized SOURCE Crowd goal after a genuine blocked-step proxy reset',()=>{
    const {system,bot}=fixture(true);
    system.phase14qF2RecoverableSteps=true;
    system.b35OptInNativeRefresh=true;
    const lastGoal=new Vec3(0,0,4);
    const agent={
      teleport:vi.fn(),resetMoveTarget:vi.fn(),
      position:vi.fn(()=>bot.position.clone())
    };
    bot.agent=agent;
    bot.thinkRemaining=3;
    system.stage.solids=[{id:'UndertowT21D:right-low-team-b'}];
    system.phase14qGroundCollision.sourceFootSupport=vi.fn(()=>({
      solidId:'UndertowT21D:right-low-team-b',point:bot.position.clone()
    }));
    system.navigation.auditNavMeshProjection=vi.fn((foot:Vec3)=>({
      success:true,nearestPoint:foot.clone(),distanceMeters:0
    }));
    const unrelatedAgent={
      teleport:vi.fn(),resetMoveTarget:vi.fn(),
      position:vi.fn(()=>new Vec3(1,0,3))
    };
    system.b35LastNativeTarget=new Map([
      ['B1',{agent,goal:lastGoal.clone(),repeat:0}],
      ['A1',{agent:unrelatedAgent,goal:new Vec3(1,0,3),repeat:2}]
    ]);
    const previous=system.b35LastNativeTarget.get('B1');
    expect(shouldReissueOriginalSourceNativeTarget({
      x:previous.goal.x,y:previous.goal.y,z:previous.goal.z,
      repeatedThinkCycles:previous.repeat,sameAgent:previous.agent===bot.agent
    },lastGoal)).toBe(false); // The old cache would suppress the reset target.
    const originalFoot=bot.position.clone();
    system.qaMotionGoals=new Map([
      ['B1',lastGoal.clone()],
      ['A1',new Vec3(1,0,3)]
    ]);
    system.sourceLiveNativeMotionGoal=new Map([
      ['B1',{agent,goal:lastGoal.clone()}],
      ['A1',{agent:unrelatedAgent,goal:new Vec3(1,0,3)}]
    ]);
    system.reconcileBlockedT21F2CrowdProxy(bot);
    // The reset is for MOVEMENT; the old source-audited ink heading stays
    // available until a fresh source route replaces it. This preserves
    // B4's real paid shots while the separately verified foot fallback
    // can look elsewhere only if the old ink aim has no valid target.
    expect(system.qaMotionGoals.get('B1')).toEqual(lastGoal);
    expect(system.qaMotionGoals.get('A1')).toEqual(new Vec3(1,0,3));
    expect(agent.teleport).toHaveBeenCalledOnce();
    expect(agent.resetMoveTarget).toHaveBeenCalledOnce();
    expect(bot.position.equals(originalFoot)).toBe(true); // No CPU pose write.
    expect(system.b35LastNativeTarget.has('B1')).toBe(false);
    expect(system.b35LastNativeTarget.has('A1')).toBe(true);
    expect(system.sourceLiveNativeMotionGoal.has('B1')).toBe(false);
    expect(system.sourceLiveNativeMotionGoal.has('A1')).toBe(true);
    expect(shouldReissueOriginalSourceNativeTarget(null,lastGoal)).toBe(true);
    expect(bot.thinkRemaining).toBeCloseTo(.20);
  });
  it('holds only the unsafe passive SOURCE Crowd proxy when native projection fails or is a wrong vertical island',()=>{
    for(const fail of ['ECHO','NO_POINT','WRONG_LEVEL','NO_RAPIER'] as const){
      const {system,bot}=fixture(true);
      system.phase14qF2RecoverableSteps=true;
      system.sourceCrowdProjectionHold=new Map();
      system.stage.solids=[{id:'UndertowT21D:right-low-team-b'}];
      system.sourceGroundStepEvidence=new Map();
      system.blockedSourceActionRows=new Map();
      system.sourceLiveNativeMotionGoal=new Map();
      system.sourceLastAdmittedRouteGoal=new Map();
      system.sourceLastPhysicalBlockedTick=new Map();
      system.b35LastNativeTarget=new Map();
      const original=bot.position.clone();
      const agent={
        position:vi.fn(()=>original.clone()),
        teleport:vi.fn(),resetMoveTarget:vi.fn()
      };
      bot.agent=agent;bot.thinkRemaining=1;
      system.sourceNativeMotionTick=600;
      system.phase14qGroundCollision.sourceFootSupport=vi.fn(()=>({
        solidId:fail==='NO_RAPIER'?'NOT_REGISTERED':
          'UndertowT21D:right-low-team-b',point:original.clone()
      }));
      const native=fail==='NO_POINT'?
        {success:false,nearestPoint:null,distanceMeters:null}:
        fail==='WRONG_LEVEL'?
        {success:true,nearestPoint:new Vec3(0,.21,0),distanceMeters:.21}:
        fail==='NO_RAPIER'?
        {success:true,nearestPoint:original.clone(),distanceMeters:0}:
        {success:false,nearestPoint:original.clone(),distanceMeters:0};
      system.navigation.auditNavMeshProjection=vi.fn(()=>native);
      system.navigation.closestPoint=vi.fn(()=>original.clone());
      expect(()=>system.reconcileBlockedT21F2CrowdProxy(bot)).not.toThrow();
      expect(agent.teleport).not.toHaveBeenCalled();
      expect(agent.resetMoveTarget).toHaveBeenCalledOnce();
      expect(bot.position.equals(original)).toBe(true);
      expect(system.sourceCrowdProjectionHold.get(bot.id)).toBe(600);
      expect(system.sourceLastPhysicalBlockedTick.get(bot.id)).toBe(600);
      expect(system.navigation.closestPoint).not.toHaveBeenCalled();
    }
  });
  it('retains genuine 0.244m original Rapier-floor support but does not grant an off-layer Recast path',()=>{
    const {system,bot}=fixture(true);
    system.phase14qF2RecoverableSteps=true;
    system.sourceCrowdProjectionHold=new Map();
    system.sourceGroundStepEvidence=new Map();
    system.stage.solids=[{id:'UndertowT21D:right-low-route-ramp-negative-z'}];
    system.phase14qGroundCollision.sourceFootSupport=vi.fn(()=>({
      solidId:'UndertowT21D:right-low-route-ramp-negative-z',
      point:new Vec3(bot.position.x,bot.position.y-.244,bot.position.z)
    }));
    const agent={position:vi.fn(()=>bot.position.clone()),
      teleport:vi.fn(),resetMoveTarget:vi.fn()};
    bot.agent=agent;
    system.navigation.auditNavMeshProjection=vi.fn(()=>({
      success:true,nearestPoint:bot.position.clone(),distanceMeters:0
    }));
    system.reconcileBlockedT21F2CrowdProxy(bot);
    expect(agent.teleport).toHaveBeenCalledOnce();
    expect(system.sourceCrowdProjectionHold.has(bot.id)).toBe(false);
    expect(bot.position).toEqual(new Vec3(0,0,0));
  });

  it('resumes genuine source native movement only after a held real foot revalidates',()=>{
    const {system,bot}=fixture(true);
    system.phase14qF2RecoverableSteps=true;
    system.stage.solids=[{id:'UndertowT21D:right-low-team-b'}];
    system.phase14qGroundCollision.sourceFootSupport=vi.fn(()=>({
      solidId:'UndertowT21D:right-low-team-b',
      point:bot.position.clone()
    }));
    const agent={position:vi.fn(()=>bot.position.clone()),
      teleport:vi.fn(),resetMoveTarget:vi.fn()};
    bot.agent=agent;bot.thinkRemaining=.18;
    system.sourceCrowdProjectionHold.set(bot.id,400);
    system.sourceNativeMotionTick=490;
    system.navigation.auditNavMeshProjection=vi.fn((p:Vec3)=>({
      success:true,nearestPoint:p.clone(),distanceMeters:0
    }));
    system.reconcileBlockedT21F2CrowdProxy(bot);
    expect(agent.teleport).toHaveBeenCalledOnce();
    expect(system.sourceCrowdProjectionHold.has(bot.id)).toBe(false);
    expect(bot.thinkRemaining).toBe(0);
    expect(bot.position).toEqual(new Vec3(0,0,0));
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
    expect(system.sourceMayRecoverCrowdDiscontinuity(bot)).toBe(true);
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>false;
    expect(system.sourceMayRecoverCrowdDiscontinuity(bot)).toBe(false);
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
    system.phase14qF2RecoverableSteps=false;
    expect(system.sourceMayRecoverCrowdDiscontinuity(bot)).toBe(false);
    system.phase14qF2RecoverableSteps=true;
    bot.mobilityState='FIRST_DROP_REJOIN';
    expect(system.sourceMayRecoverCrowdDiscontinuity(bot)).toBe(false);
  });

});

describe('F3 real CPU HP-zero is a single immediate source-native splat', () => {
  it('activates genuine CPU SUB physics only for the selected 180s immutable original source',()=>{
    const original={
      fullRound:true,canonicalMode:'combat',stageId:
       'undertow-t21d-partial-connectivity-qa',
      solids:25,paint:17,links:26,scoreable:0
    };
    for(const mode of ['combat','circuit','coop','frontline'])
      expect(nativeSourceCpuKitRuntimeAuthorized({
       ...original,canonicalMode:mode})).toBe(true);
    for(const changed of [
      {fullRound:false},{canonicalMode:null},
      {canonicalMode:'preview'},{canonicalMode:'qa'},
      {stageId:'inkworks-junction'},{solids:26},
      {paint:18},{links:27},{scoreable:1}
    ])expect(nativeSourceCpuKitRuntimeAuthorized({
     ...original,...changed})).toBe(false);
  });

  it('refunds a live SOURCE CPU main shot if physical rejoin is lost before dispatch',()=>{
    const {system,bot}=fixture(true);
    system.phase14qF2RecoverableSteps=true;
    bot.ink=72;bot.inkRecoveryLockSeconds=.3;
    bot.fireRemaining=0;
    system.stats.cpuShots=0;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>false;
    expect(system.queueCpuWeaponRequest(bot,new Vec3(4,0,0),0))
      .toBe(true);
    expect(bot.ink).toBeLessThan(72);
    // Scheduler reserved cadence, but no actual round was launched.
    bot.fireRemaining=.27;
    const delivered=vi.fn();
    system.drainFireRequests(delivered);
    expect(delivered).not.toHaveBeenCalled();
    expect(system.pendingShots).toHaveLength(0);
    expect(bot.ink).toBeCloseTo(72);
    expect(bot.inkRecoveryLockSeconds).toBeCloseTo(.3);
    expect(bot.fireRemaining).toBe(0);
    expect(system.stats.cpuShots).toBe(0);
    // Only a subsequent genuine rejoin may release a paid new shot.
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
    expect(system.queueCpuWeaponRequest(bot,new Vec3(4,0,0),0))
      .toBe(true);
    bot.fireRemaining=.27;
    system.drainFireRequests(delivered);
    expect(delivered).toHaveBeenCalledOnce();
    expect(bot.fireRemaining).toBeCloseTo(.27);
    expect(system.stats.cpuShots).toBe(1);
    // A real projectile pool refusal also leaves no paid cooldown.
    bot.fireRemaining=0;
    expect(system.queueCpuWeaponRequest(bot,new Vec3(4,0,0),0))
      .toBe(true);
    bot.fireRemaining=.27;
    system.drainFireRequests((request:CpuFireRequest)=>{
      system.rollbackUndeliveredSourceCpuMainShot(request);
    });
    expect(bot.fireRemaining).toBe(0);
    expect(system.stats.cpuShots).toBe(1);
    // Another genuine ink payment after the request must keep its own
    // cooldown; the rejected projectile cannot erase later action timing.
    bot.fireRemaining=0;
    expect(system.queueCpuWeaponRequest(bot,new Vec3(4,0,0),0))
      .toBe(true);
    bot.ink-=1;
    bot.fireRemaining=.27;
    system.drainFireRequests((request:CpuFireRequest)=>{
      system.rollbackUndeliveredSourceCpuMainShot(request);
    });
    expect(bot.fireRemaining).toBeCloseTo(.27);
    expect(system.stats.cpuShots).toBe(1);
  });

  it('does not launch a paid real SOURCE CPU projectile after a same-tick genuine human HP-zero splat',()=>{
    const {system,bot,shot}=fixture(true);
    system.phase14qF2RecoverableSteps=true;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
    bot.ink=80;
    bot.inkRecoveryLockSeconds=.22;
    bot.fireRemaining=0;
    system.stats.cpuShots=0;
    const launcher:any=Object.create(ProjectileSystem.prototype);
    // Original SOURCE fixture, not the F4 whole mesh.
    launcher.physics={hasF4WholeResearchTrimesh:false};
    launcher.queuedCpuShots=[];
    launcher.slots=[{active:false}];
    launcher.cpuAimDirection=new Vec3();
    launcher.sourceCpuFairVolleyDispatch=false;
    launcher.solveLaunchDirection=vi.fn((_:Vec3,__:Vec3,out:Vec3)=>
      out.set(1,0,0));
    launcher.cpuAgents=system;
    launcher.stats={projectilePoolDrops:0};
    launcher.spawnProjectile=vi.fn((slot:any)=>{slot.active=true});
    launcher.feedback={shot:vi.fn()};

    expect(system.queueCpuWeaponRequest(bot,new Vec3(4,0,0),0))
      .toBe(true);
    const chargedInk=bot.ink;
    system.drainFireRequests((request:CpuFireRequest)=>
      launcher.queueCpuShot(request));
    expect(launcher.queuedCpuShots).toHaveLength(1);
    expect(system.stats.cpuShots).toBe(1);

    // Human CHARGER ray can kill now, before queued CPU projectile spawns.
    const confirmed=system.applyProjectileHit(shot,80,'HUMAN');
    expect(confirmed?.lethalHpZero).toBe(true);
    expect(bot.lifeState).toBe('SPLATTED');
    expect(system.pendingShots).toHaveLength(0);
    expect(launcher.queuedCpuShots).toHaveLength(1);

    launcher.spawnQueuedCpuShots(
      Team.A,new Vec3(),true,false,new Vec3());
    expect(launcher.spawnProjectile).not.toHaveBeenCalled();
    expect(launcher.feedback.shot).not.toHaveBeenCalled();
    expect(launcher.queuedCpuShots).toHaveLength(0);
    expect(system.stats.cpuShots).toBe(0);
    expect(bot.ink).toBeCloseTo(chargedInk);
    expect(system.stats.cpuSplats).toBe(1);
    expect(system.stats.humanCpuDirectSplats).toBe(1);
  });

  it('refunds a last-moment SOURCE rejoin loss without stealing a live teammate volley',()=>{
    const {system,bot}=fixture(true);
    system.phase14qF2RecoverableSteps=true;
    let liveB1=true;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=(id:string)=>
      id==='A1'||(id==='B1'&&liveB1);
    bot.ink=80;
    bot.inkRecoveryLockSeconds=.2;
    bot.fireRemaining=0;
    system.stats.cpuShots=0;
    const ally:any={
      id:'A1',team:Team.A,position:new Vec3(1,3,0),
      lifeState:'ACTIVE',hp:100,mobilityState:'GROUND',
      weaponId:'pulse-sprayer',ink:80,
      inkRecoveryLockSeconds:.1,fireRemaining:0
    };
    system.bots.push(ally);
    const launcher:any=Object.create(ProjectileSystem.prototype);
    // Original SOURCE fixture, not the F4 whole mesh.
    launcher.physics={hasF4WholeResearchTrimesh:false};
    launcher.queuedCpuShots=[];
    launcher.slots=[{active:false}];
    launcher.cpuAimDirection=new Vec3();
    launcher.sourceCpuFairVolleyDispatch=false;
    launcher.solveLaunchDirection=vi.fn((_:Vec3,__:Vec3,out:Vec3)=>
      out.set(1,0,0));
    launcher.cpuAgents=system;
    launcher.stats={projectilePoolDrops:0};
    launcher.spawnProjectile=vi.fn((slot:any)=>{slot.active=true});
    launcher.feedback={shot:vi.fn()};
    expect(system.queueCpuWeaponRequest(bot,new Vec3(4,0,0),0))
      .toBe(true);
    expect(system.queueCpuWeaponRequest(ally,new Vec3(4,3,0),0))
      .toBe(true);
    const allyCharged=ally.ink;
    bot.fireRemaining=.25;
    ally.fireRemaining=.25;
    system.drainFireRequests((request:CpuFireRequest)=>
      launcher.queueCpuShot(request));
    expect(launcher.queuedCpuShots).toHaveLength(2);

    // SOURCE rejoin invalidates after paid queue, before physical emit.
    liveB1=false;
    launcher.spawnQueuedCpuShots(
      Team.A,new Vec3(),true,false,new Vec3());
    expect(launcher.spawnProjectile).toHaveBeenCalledOnce();
    expect(launcher.feedback.shot).toHaveBeenCalledOnce();
    expect(bot.ink).toBeCloseTo(80);
    expect(bot.inkRecoveryLockSeconds).toBeCloseTo(.2);
    expect(bot.fireRemaining).toBe(0);
    expect(ally.ink).toBeCloseTo(allyCharged);
    expect(ally.fireRemaining).toBeCloseTo(.25);
    expect(system.stats.cpuShots).toBe(1);
    expect(launcher.queuedCpuShots).toHaveLength(0);
  });

  it('real SOURCE CPU CHARGER uses the same living physical player collider as SUB instead of an upper-body phantom',()=>{
    const projectile:any=Object.create(ProjectileSystem.prototype);
    projectile.currentHumanDamageable=true;
    projectile.currentHumanTeam=Team.A;
    projectile.currentHumanPosition=new Vec3(0,.87,0);
    projectile.resources={currentHp:100,applyDamage:vi.fn(()=>40)};
    projectile.stats={cpuPlayerHits:0};
    projectile.cpuAgents={findNearestCombatHit:vi.fn(()=>null)};
    projectile.physics={castStageSegment:vi.fn(()=>null)};
    projectile.findNearestSurfaceHit=vi.fn(()=>null);
    projectile.feedback={beam:vi.fn()};
    projectile.enqueueChargerLine=vi.fn();
    let mode:'HUMAN'|'SQUID'='HUMAN';
    projectile.enableNativeSourceHumanPhysicalContact(()=>mode);
    const attack=(y:number)=>{
      const request:any={sourceId:'B1',team:Team.B,charge:1,
        origin:new Vec3(-3,y,0),target:new Vec3(0,y,0)};
      projectile.fireCpuChargerRay(
        request,weaponProfile('rail-charger'),Team.A,
        projectile.currentHumanPosition,true,false,new Vec3(1,0,0));
    };
    // Valid upper HUMAN capsule, missed by old single sphere centered
    // at body y=.87 with 0.42m radius.
    attack(1.56);
    expect(projectile.resources.applyDamage).toHaveBeenCalledOnce();
    expect(projectile.stats.cpuPlayerHits).toBe(1);
    expect(projectile.feedback.beam).toHaveBeenCalledOnce();
    // Same geometry must not hit an actual low SQUID player.
    mode='SQUID';
    attack(1.56);
    expect(projectile.resources.applyDamage).toHaveBeenCalledOnce();
    expect(projectile.stats.cpuPlayerHits).toBe(1);
    // A genuine SQUID near-floor shot can hit the true Rapier sphere.
    attack(.33);
    expect(projectile.resources.applyDamage).toHaveBeenCalledTimes(2);
    expect(projectile.stats.cpuPlayerHits).toBe(2);
    // A true splat within this native tick eliminates later CPU
    // hits even if the earlier fixedUpdate caller passed alive=true.
    projectile.resources.currentHp=0;
    attack(.33);
    expect(projectile.resources.applyDamage).toHaveBeenCalledTimes(2);
    expect(projectile.stats.cpuPlayerHits).toBe(2);
    // No fabricated friendly fire from another real A-team CPU.
    projectile.resources.currentHp=100;
    projectile.fireCpuChargerRay({
      sourceId:'A1',team:Team.A,charge:1,
      origin:new Vec3(-3,.33,0),target:new Vec3(0,.33,0)
    },weaponProfile('rail-charger'),Team.A,
      projectile.currentHumanPosition,true,false,new Vec3(1,0,0));
    expect(projectile.resources.applyDamage).toHaveBeenCalledTimes(2);
    expect(projectile.stats.cpuPlayerHits).toBe(2);
    // A real collision without any resolved HP must NOT become an
    // invented SOURCE combat hit. The physical ray still completes.
    projectile.resources.applyDamage.mockReturnValue(0);
    mode='SQUID';
    attack(.33);
    expect(projectile.resources.applyDamage).toHaveBeenCalledTimes(3);
    expect(projectile.stats.cpuPlayerHits).toBe(2);
  });

  it('real SOURCE enemy SUB respects physical HUMAN capsule, SQUID sphere, living HP and native blast overlap',()=>{
    const projectile:any=Object.create(ProjectileSystem.prototype);
    projectile.currentHumanDamageable=true;
    projectile.currentHumanTeam=Team.A;
    projectile.currentHumanPosition=new Vec3(0,.87,0);
    projectile.resources={currentHp:100,applyDamage:vi.fn(()=>24)};
    projectile.stats={cpuPlayerHits:0};
    projectile.currentHumanGuarding=false;
    projectile.cpuAgents={applyAreaDamage:vi.fn()};
    projectile.combatTargets={applyAreaDamage:vi.fn()};
    // Isolated Object.create fixture bypasses the real physics constructor.
    projectile.physics={castStageSegment:vi.fn(()=>null)};
    let mode:'HUMAN'|'SQUID'='HUMAN';
    projectile.enableNativeSourceHumanPhysicalContact(()=>mode);
    const flight=(height:number)=>projectile.findNativeSourceHumanPhysicalHit(
      new Vec3(-2,height,0),new Vec3(2,height,0),Team.B);
    // Lower/upper body are inside the original Rapier HUMAN capsule,
    // although an approximate central sphere would miss them.
    const footHit=flight(.12);
    expect(footHit).not.toBeNull();
    expect(footHit.distance).toBeGreaterThan(1);
    expect(footHit.distance).toBeLessThan(2);
    expect(flight(1.58)).not.toBeNull();
    expect(flight(1.85)).toBeNull();
    expect(projectile.findNativeSourceHumanPhysicalHit(
      new Vec3(-2,.87,0),new Vec3(2,.87,0),Team.A)).toBeNull();

    // Actual SQUID Rapier sphere is low: a waist-height HUMAN hit is
    // no longer a fictitious hit on a swimmer.
    mode='SQUID';
    expect(flight(1.14)).toBeNull();
    expect(flight(.34)).not.toBeNull();

    // Real floor-contact blast catches the HUMAN capsule; the previous
    // body-center +0.68 fake height would miss a .3m explosion.
    mode='HUMAN';
    projectile.applyExternalAreaDamage(new Vec3(0,0,0),.3,24,Team.B);
    expect(projectile.resources.applyDamage).toHaveBeenCalledOnce();
    expect(projectile.stats.cpuPlayerHits).toBe(1);
    // HP zero in this same tick cannot absorb another SUB explosion or
    // count a second attacker hit.
    projectile.resources.currentHp=0;
    expect(flight(.4)).toBeNull();
    projectile.applyExternalAreaDamage(new Vec3(0,0,0),.3,24,Team.B);
    expect(projectile.resources.applyDamage).toHaveBeenCalledOnce();
    expect(projectile.stats.cpuPlayerHits).toBe(1);
  });

  it('SOURCE CPU blast and human HP obey real original wall cover, T20 remains unchanged',()=>{
    const {system,bot}=fixture(true);
    bot.position.set(2,0,0);
    bot.hp=75;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
    const projectile:any=Object.create(ProjectileSystem.prototype);
    projectile.cpuAgents=system;
    projectile.combatTargets={applyAreaDamage:vi.fn()};
    projectile.nativeSourceHumanPhysicalMode=()=> 'HUMAN';
    projectile.currentHumanDamageable=true;
    projectile.currentHumanTeam=Team.A;
    projectile.currentHumanPosition=new Vec3(2,.68,0);
    projectile.currentHumanGuarding=false;
    projectile.resources={currentHp:100,applyDamage:vi.fn(()=>20)};
    projectile.stats={cpuPlayerHits:0};
    const wall={solidId:'UndertowT21D:registered-original-cover',
      distance:.11,point:new Vec3(.11,.68,0)};
    projectile.physics={castStageSegment:vi.fn(()=>wall)};
    const explosion=new Vec3(0,.68,0);
    // SOURCE CPU: actual capsule overlap is not enough behind Rapier.
    projectile.applyExternalAreaDamage(explosion,3,20,Team.A);
    expect(bot.hp).toBe(75);
    expect(system.stats.cpuCombatHits).toBe(0);
    // SOURCE HUMAN: same native blast center and world blocker.
    projectile.applyExternalAreaDamage(explosion,3,20,Team.B);
    expect(projectile.resources.applyDamage).not.toHaveBeenCalled();
    expect(projectile.stats.cpuPlayerHits).toBe(0);
    // Clear sight with precisely the same registered actors/coordinates.
    projectile.physics.castStageSegment=vi.fn(()=>null);
    projectile.applyExternalAreaDamage(explosion,3,20,Team.A);
    expect(bot.hp).toBe(55);
    expect(system.stats.cpuCombatHits).toBe(1);
    projectile.applyExternalAreaDamage(explosion,3,20,Team.B);
    expect(projectile.resources.applyDamage).toHaveBeenCalledOnce();
    expect(projectile.stats.cpuPlayerHits).toBe(1);
    // A real SOURCE blast can overlap a target without removing HP.
    // It must not increment the native CPU->human hit counter.
    projectile.resources.applyDamage.mockReturnValue(0);
    projectile.applyExternalAreaDamage(explosion,3,20,Team.B);
    expect(projectile.resources.applyDamage).toHaveBeenCalledTimes(2);
    expect(projectile.stats.cpuPlayerHits).toBe(1);
    // Frozen legacy T20 keeps radius-only HP damage and no SOURCE ray.
    const old=fixture(false);
    old.bot.hp=75;
    expect(old.system.applyAreaDamage(explosion,3,20,Team.A)).toBe(1);
    expect(old.bot.hp).toBe(55);
  });

  it('SOURCE thrown CPU SUB strikes only a real opponent ahead of the original stage blocker',()=>{
    const make=()=>{
      const slot:any={active:true,landed:false,actorId:'B1',
        subId:'pulse-bomb',team:Team.B,
        position:new Vec3(0,3,0),previousPosition:new Vec3(),
        velocity:new Vec3(12,0,0),ttl:10,fuseSeconds:3,
        entity:{setPosition:vi.fn()}};
      const kit:any=Object.create(CpuKitSystem.prototype);
      kit.bombs=[slot];
      kit.delta=new Vec3();
      kit.nativeOriginalSourceCombatantSubContactEnabled=true;
      const realCpu={distance:.07,point:new Vec3(.07,3,0),
        botId:'A1',guarded:false};
      const realHuman={distance:.10,point:new Vec3(.10,3,0)};
      kit.cpuAgents={findNearestCombatHit:vi.fn(()=>realCpu)};
      kit.projectiles={findNativeSourceHumanPhysicalHit:
        vi.fn(()=>realHuman)};
      kit.physics={castStageSegment:vi.fn(()=>({
        distance:.17,point:new Vec3(.17,3,0),solidId:'ORIGINAL'
      }))};
      kit.findNearestSurfaceHit=vi.fn(()=>null);
      kit.onBombContact=vi.fn();
      return {kit,slot,realCpu,realHuman};
    };
    const first=make();
    first.kit.updateBombs(1/60);
    expect(first.kit.onBombContact).toHaveBeenCalledOnce();
    expect(first.kit.onBombContact.mock.calls[0][2])
      .toEqual(first.realCpu.point);
    expect(first.kit.cpuAgents.findNearestCombatHit)
      .toHaveBeenCalledOnce();
    expect(first.kit.projectiles.findNativeSourceHumanPhysicalHit)
      .toHaveBeenCalledOnce();

    const humanFirst=make();
    humanFirst.kit.cpuAgents.findNearestCombatHit=vi.fn(()=>null);
    humanFirst.kit.updateBombs(1/60);
    expect(humanFirst.kit.onBombContact.mock.calls[0][2])
      .toEqual(humanFirst.realHuman.point);

    const wallFirst=make();
    wallFirst.kit.physics.castStageSegment=vi.fn(()=>({
      distance:.04,point:new Vec3(.04,3,0),solidId:'ORIGINAL'
    }));
    wallFirst.kit.updateBombs(1/60);
    expect(wallFirst.kit.onBombContact.mock.calls[0][2])
      .toEqual(new Vec3(.04,3,0));

    const historicalQa=make();
    historicalQa.kit.nativeOriginalSourceCombatantSubContactEnabled=false;
    historicalQa.kit.updateBombs(1/60);
    expect(historicalQa.kit.cpuAgents.findNearestCombatHit)
      .not.toHaveBeenCalled();
    expect(historicalQa.kit.projectiles.findNativeSourceHumanPhysicalHit)
      .not.toHaveBeenCalled();
    expect(historicalQa.kit.onBombContact.mock.calls[0][2])
      .toEqual(new Vec3(.17,3,0));
  });

  it('genuine SOURCE combat spends CPU SUB ink and launches an existing physical bomb, but refuses an exhausted kit pool',()=>{
    const {system,bot}=fixture(true);
    bot.position.set(0,3,42);
    bot.role='SKIRMISHER';
    bot.ink=95;
    bot.inkRecoveryLockSeconds=.18;
    bot.subCooldownSeconds=0;
    bot.weaponChargeSeconds=0;
    bot.weaponBurstShotsRemaining=0;
    bot.fireRemaining=0;
    system.phase14qF2RecoverableSteps=true;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
    system.stats.cpuSubUses=0;
    system.syncStats=vi.fn();
    const target=new Vec3(1,3,48);
    system.chooseCombatTarget=vi.fn(()=>target.clone());
    const slot:any={active:false,landed:false,actorId:'-',subId:'pulse-bomb',
      team:Team.A,position:new Vec3(),previousPosition:new Vec3(),
      velocity:new Vec3(),ttl:0,fuseSeconds:0,
      entity:{render:null,enabled:false,setPosition:vi.fn(),
       setLocalScale:vi.fn()}};
    const kit:any=Object.create(CpuKitSystem.prototype);
    kit.bombs=[slot];
    kit.stats={cpuSubProjectilesLaunched:0,cpuKitPoolDrops:0};
    kit.feedback={subThrow:vi.fn()};
    kit.syncStats=vi.fn();
    kit.materialA={};kit.materialB={};

    // This is the actual existing CPU decision and SUB launch code,
    // not a manufactured projectile, Scoreable cell or enemy hit.
    system.updateCpuKit(bot,Team.A,target,true);
    expect(system.pendingKitRequests).toHaveLength(1);
    expect(system.pendingKitRequests[0].kind).toBe('SUB');
    expect(bot.ink).toBeLessThan(95);
    expect(system.stats.cpuSubUses).toBe(1);
    system.drainKitRequests((req:any)=>kit.queue(req));
    expect(system.pendingKitRequests).toHaveLength(0);
    expect(slot.active).toBe(true);
    expect(slot.actorId).toBe('B1');
    expect(slot.team).toBe(Team.B);
    expect(slot.position.y).toBeGreaterThan(bot.position.y);
    expect(slot.velocity.length()).toBeGreaterThan(0);
    expect(kit.stats.cpuSubProjectilesLaunched).toBe(1);
    expect(kit.feedback.subThrow).toHaveBeenCalledOnce();
    const afterFirst=bot.ink;
    expect(afterFirst).toBeLessThan(95);

    // The second SUB is a separate possible late-life action after
    // sufficient normal ink recovery/cooldown. Restore the resource
    // balance only in this isolated test fixture, never in game code.
    // Do not incorrectly demand two full-cost SUBs from 95 initial ink.
    bot.ink=GAME_CONFIG.inkEconomy.capacity;
    bot.inkRecoveryLockSeconds=0;
    bot.subCooldownSeconds=0;
    const beforeSecond=bot.ink;
    const oldLock=bot.inkRecoveryLockSeconds;
    // Never create a 17th/virtual slot: a real pool refusal returns only
    // the second unlaunched SUB's ink, preserving the first effect.
    system.updateCpuKit(bot,Team.A,target,true);
    expect(system.pendingKitRequests).toHaveLength(1);
    expect(bot.ink).toBeLessThan(beforeSecond);
    system.drainKitRequests((req:any)=>kit.queue(req));
    expect(kit.stats.cpuSubProjectilesLaunched).toBe(1);
    expect(kit.stats.cpuKitPoolDrops).toBe(1);
    expect(bot.ink).toBeCloseTo(beforeSecond);
    expect(bot.inkRecoveryLockSeconds).toBeCloseTo(oldLock);
    expect(system.stats.cpuSubUses).toBe(1);
    expect(slot.active).toBe(true);
  });

  it('refuses a queued original SOURCE SPECIAL after a true same-tick CPU splat, preserving death penalties',()=>{
    const {system,bot,shot}=fixture(true);
    system.phase14qF2RecoverableSteps=true;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
    system.stats.cpuSpecialActivations=1;
    bot.specialPoints=35;
    const kit:any=Object.create(CpuKitSystem.prototype);
    kit.pendingSpecials=[];
    kit.cpuAgents=system;
    kit.activateSpecial=vi.fn();
    const request:any={kind:'SPECIAL',sourceId:'B1',team:Team.B,
      position:new Vec3(),target:new Vec3(3,0,0),
      direction:new Vec3(1,0,0),
      specialId:weaponKit(bot.weaponId).special,
      rollbackBefore:{
        specialPoints:90,specialDecisionCooldownSeconds:0,
        subCooldownSeconds:0
      }};
    expect(kit.queue(request)).toBe(true);
    expect(kit.pendingSpecials).toHaveLength(1);
    expect(kit.pendingSpecials[0].rollbackBefore).toEqual(request.rollbackBefore);
    const splat=system.applyProjectileHit(shot,80,'HUMAN');
    expect(splat?.lethalHpZero).toBe(true);
    const retained=bot.specialPoints;
    kit.activatePendingSpecials();
    expect(kit.activateSpecial).not.toHaveBeenCalled();
    expect(kit.pendingSpecials).toHaveLength(0);
    expect(system.stats.cpuSpecialActivations).toBe(0);
    expect(bot.specialPoints).toBe(retained);
    expect(bot.lifeState).toBe('SPLATTED');
    expect(system.stats.cpuSplats).toBe(1);
  });

  it('does not activate SOURCE SPECIAL without a current physical return, but keeps a real teammate effect',()=>{
    const {system,bot}=fixture(true);
    system.phase14qF2RecoverableSteps=true;
    bot.specialPoints=0;
    bot.subCooldownSeconds=5;
    bot.specialDecisionCooldownSeconds=12;
    system.stats.cpuSpecialActivations=2;
    system.syncStats=vi.fn();
    let b1Rejoined=false;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=(id:string)=>
      id==='A1'||(id==='B1'&&b1Rejoined);
    const ally:any={id:'A1',team:Team.A,lifeState:'ACTIVE',
      hp:100,mobilityState:'GROUND',weaponId:'pulse-sprayer',specialPoints:0,
      specialDecisionCooldownSeconds:0,subCooldownSeconds:0};
    system.bots.push(ally);
    const kit:any=Object.create(CpuKitSystem.prototype);
    kit.pendingSpecials=[];
    kit.cpuAgents=system;
    kit.activateSpecial=vi.fn();
    const req=(id:string,team:Team.A|Team.B):any=>({
      kind:'SPECIAL',sourceId:id,team,
      position:new Vec3(),target:new Vec3(3,0,0),
      direction:new Vec3(1,0,0),
      specialId:weaponKit(bot.weaponId).special,
      rollbackBefore:{
        specialPoints:80,specialDecisionCooldownSeconds:0,
        subCooldownSeconds:0
      }
    });
    kit.queue(req('B1',Team.B));
    kit.queue(req('A1',Team.A));
    kit.activatePendingSpecials();
    expect(kit.activateSpecial).toHaveBeenCalledOnce();
    expect(kit.activateSpecial.mock.calls[0][0]).toBe('A1');
    expect(bot.specialPoints).toBe(80);
    expect(bot.specialDecisionCooldownSeconds).toBe(0);
    expect(bot.subCooldownSeconds).toBe(0);
    expect(system.stats.cpuSpecialActivations).toBe(1);
    b1Rejoined=true;
    kit.queue(req('B1',Team.B));
    kit.activatePendingSpecials();
    expect(kit.activateSpecial).toHaveBeenCalledTimes(2);
    expect(kit.activateSpecial.mock.calls[1][0]).toBe('B1');
    expect(system.stats.cpuSpecialActivations).toBe(1);
    // A queued request for an unequipped special cannot activate from
    // this genuine actor's current physical muzzle after a kit change.
    const wrong=['turf-pulse','triple-strike','drift-storm'].find(
      id=>id!==weaponKit(bot.weaponId).special)!;
    const invalid=req('B1',Team.B);
    invalid.specialId=wrong;
    system.stats.cpuSpecialActivations+=1;
    kit.queue(invalid);
    kit.activatePendingSpecials();
    expect(kit.activateSpecial).toHaveBeenCalledTimes(2);
    expect(system.stats.cpuSpecialActivations).toBe(1);
  });

  it('refunds a live SOURCE rejected SUB only, keeping original splat resource penalties',()=>{
    const {system,bot,shot}=fixture(true);
    system.phase14qF2RecoverableSteps=true;
    bot.ink=75;
    bot.inkRecoveryLockSeconds=.23;
    const subId=weaponKit(bot.weaponId).sub;
    const cost=subWeaponProfile(subId).inkCost;
    system.stats.cpuSubUses=1;
    bot.ink-=cost;
    bot.inkRecoveryLockSeconds=GAME_CONFIG.inkEconomy.recoveryLockSeconds;
    bot.subCooldownSeconds=8;
    const req={kind:'SUB',sourceId:'B1',team:Team.B,
      position:new Vec3(),target:new Vec3(4,0,0),
      direction:new Vec3(1,0,0),subId,
      sourceSubRecovery:{lockBefore:.23,expectedInkAfterCharge:bot.ink}} as const;
    system.pendingKitRequests.push(req);
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>false;
    const delivered=vi.fn(()=>true);
    system.drainKitRequests(delivered);
    expect(delivered).not.toHaveBeenCalled();
    expect(bot.ink).toBeCloseTo(75);
    expect(bot.subCooldownSeconds).toBe(0);
    expect(bot.inkRecoveryLockSeconds).toBeCloseTo(.23);
    expect(system.stats.cpuSubUses).toBe(0);
    expect(system.stats.cpuKitLast).toContain('REJOIN_HOLD');
    // A real HP-zero splat removes queued effects without granting
    // the dead CPU a refunded shot, free ink or fake physical rejoin.
    system.stats.cpuShots=0;
    expect(system.queueCpuWeaponRequest(bot,new Vec3(4,0,0),0))
      .toBe(true);
    const charged=bot.ink;
    system.stats.cpuSubUses=1;
    system.pendingKitRequests.push(req);
    // The earlier undelivered SUB was rejected while physical rejoin
    // was lost. The separately tested lethal hit occurs only after
    // this original CPU genuinely rejoined in its current life.
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
    expect(system.applyProjectileHit(shot,80,'HUMAN')?.lethalHpZero)
      .toBe(true);
    expect(bot.lifeState).toBe('SPLATTED');
    expect(system.pendingShots).toHaveLength(0);
    expect(system.pendingKitRequests).toHaveLength(0);
    expect(system.stats.cpuShots).toBe(0);
    expect(system.stats.cpuSubUses).toBe(0);
    expect(bot.ink).toBeCloseTo(charged);
  });
  it('slows native Recast steering at the SAME real enemy-ink foot and restores original speed',()=>{
    const {system,bot}=fixture(true);
    const changed=vi.fn();
    bot.agent.updateParameters=changed;
    bot.hp=GAME_CONFIG.combat.playerMaxHp;
    bot.ink=50;
    bot.inkRecoveryLockSeconds=0;
    bot.hpRecoveryDelaySeconds=0;
    system.samplePoint=new Vec3();
    system.b178RealSourceInkRecovery=true;
    system.phase14qF2RecoverableSteps=true;
    system.b178NativeCpuMovementSpeed=new Map();
    system.b178OwnNativeTicks=0;
    system.b178EnemyNativeTicks=0;
    system.b178NeutralNativeTicks=0;
    system.b179ActualEnemyHpLost=0;
    system.b179ActualOwnInkRecovered=0;
    system.b179ActualOwnRecoverTicks=0;
    const surface={isScoreable:false,
      baseFlags:SurfaceFlags.Paintable|SurfaceFlags.Floor};
    let owner:Team|null=Team.A;
    system.sampleRegisteredSourceFoot=()=>owner===null?null:
      ({owner,surface});
    system.updateResources(bot,1/60);
    expect(changed).toHaveBeenCalledWith({
      maxSpeed:GAME_CONFIG.player.squidEnemyInkSpeedMetersPerSecond});
    expect(bot.hp).toBeLessThan(GAME_CONFIG.combat.playerMaxHp);
    expect(system.b178NativeCpuMovementSpeed.get(bot.id))
      .toBe(GAME_CONFIG.player.squidEnemyInkSpeedMetersPerSecond);
    system.updateResources(bot,1/60);
    expect(changed).toHaveBeenCalledTimes(1); // not 60Hz WASM updates
    owner=Team.B;
    system.updateResources(bot,1/60);
    expect(changed).toHaveBeenLastCalledWith({
      maxSpeed:GAME_CONFIG.cpu.maxSpeedMetersPerSecond});
    expect(changed).toHaveBeenCalledTimes(2);
    owner=null; // no original registered Rapier-backed foot evidence
    system.updateResources(bot,1/60);
    expect(changed).toHaveBeenCalledTimes(2);
    owner=Team.A;
    system.updateResources(bot,1/60);
    expect(changed).toHaveBeenCalledTimes(3);
    // A physical splat must not carry a stale slow into a future life.
    system.b178NativeCpuMovementSpeed.delete(bot.id);
    system.b178NativeCpuSpeedAgent.delete(bot.id);
    expect(system.b178NativeCpuMovementSpeed.has(bot.id)).toBe(false);
    expect(system.b178NativeCpuSpeedAgent.has(bot.id)).toBe(false);
  });
  it('rebinds native enemy-ink Crowd maxSpeed after real first-drop agent replacement even with unchanged floor owner',()=>{
    const {system,bot}=fixture(true);
    const oldUpdate=vi.fn(),newUpdate=vi.fn();
    bot.agent.updateParameters=oldUpdate;
    bot.hp=GAME_CONFIG.combat.playerMaxHp;
    bot.ink=100;
    bot.inkRecoveryLockSeconds=0;
    bot.hpRecoveryDelaySeconds=0;
    system.samplePoint=new Vec3();
    system.b178RealSourceInkRecovery=true;
    system.phase14qF2RecoverableSteps=true;
    system.b178NativeCpuMovementSpeed=new Map();
    system.b178NativeCpuSpeedAgent=new Map();
    system.b178OwnNativeTicks=0;
    system.b178EnemyNativeTicks=0;
    system.b178NeutralNativeTicks=0;
    system.b179ActualEnemyHpLost=0;
    system.b179ActualOwnInkRecovered=0;
    system.b179ActualOwnRecoverTicks=0;
    system.sampleRegisteredSourceFoot=()=>({
      owner:Team.A,
      surface:{isScoreable:false,
        baseFlags:SurfaceFlags.Paintable|SurfaceFlags.Floor}
    });
    const foot=bot.position.clone(),firstAgent=bot.agent;
    system.updateResources(bot,1/60);
    expect(oldUpdate).toHaveBeenCalledOnce();
    expect(system.b178NativeCpuMovementSpeed.get(bot.id)).toBe(
      GAME_CONFIG.player.squidEnemyInkSpeedMetersPerSecond);
    // Genuine first drop swaps the Recast handle without changing
    // the REAL Rapier foot's ink owner. Old speed cache was keyed only
    // by id and silently omitted the new Agent's update.
    bot.agent={...firstAgent,updateParameters:newUpdate};
    system.updateResources(bot,1/60);
    expect(newUpdate).toHaveBeenCalledOnce();
    expect(newUpdate).toHaveBeenCalledWith({
      maxSpeed:GAME_CONFIG.player.squidEnemyInkSpeedMetersPerSecond
    });
    system.updateResources(bot,1/60);
    expect(newUpdate).toHaveBeenCalledOnce();
    expect(bot.position).toEqual(foot);
    expect(system.b178NativeCpuSpeedAgent.get(bot.id)).toBe(bot.agent);
  });
  it('does not change legacy CPU Crowd speed outside the actual SOURCE F2 world',()=>{
    const {system,bot}=fixture(true);
    bot.agent.updateParameters=vi.fn();
    system.samplePoint=new Vec3();
    system.b178RealSourceInkRecovery=true;
    system.phase14qF2RecoverableSteps=false;
    system.b178NativeCpuMovementSpeed=new Map();
    system.b178OwnNativeTicks=0;
    system.b178EnemyNativeTicks=0;
    system.b178NeutralNativeTicks=0;
    system.b179ActualEnemyHpLost=0;
    system.b179ActualOwnInkRecovered=0;
    system.b179ActualOwnRecoverTicks=0;
    system.sampleRegisteredSourceFoot=()=>({
      owner:Team.A,surface:{isScoreable:false,
        baseFlags:SurfaceFlags.Paintable|SurfaceFlags.Floor}});
    system.updateResources(bot,1/60);
    expect(bot.agent.updateParameters).not.toHaveBeenCalled();
    expect(system.b178NativeCpuMovementSpeed.size).toBe(0);
  });
  it('keeps a live CPU at the enemy-ink HP floor until it leaves enemy paint', () => {
    const { system, bot } = fixture(true);
    const minimum = GAME_CONFIG.combat.enemyInkMinimumHp;
    bot.hp = minimum;
    bot.ink = 50;
    bot.inkRecoveryLockSeconds = 0;
    bot.hpRecoveryDelaySeconds = 0;
    system.samplePoint = new Vec3();
    system.b178RealSourceInkRecovery = true;
    system.b178OwnNativeTicks = 0;
    system.b178EnemyNativeTicks = 0;
    system.b178NeutralNativeTicks = 0;
    system.b179ActualOwnInkRecovered = 0;
    system.b179ActualOwnRecoverTicks = 0;
    system.b179ActualEnemyHpLost = 0;

    const floor = {
      isScoreable: false,
      baseFlags: SurfaceFlags.Paintable | SurfaceFlags.Floor
    };
    let owner = Team.A;
    // Use the same sampled original-ink relation consumed by the actual
    // CPU updateResources method. No position, paint or HP is injected
    // between consecutive 60 Hz recovery ticks.
    system.sampleRegisteredSourceFoot = () => ({ owner, surface: floor });
    for (let tick = 0; tick < 180; tick += 1) {
      system.updateResources(bot, 1 / 60);
      expect(bot.hp).toBe(minimum);
    }
    expect(system.b178EnemyNativeTicks).toBe(180);
    expect(system.b179ActualEnemyHpLost).toBe(0);

    owner = Team.B;
    system.updateResources(bot, 1 / 60);
    expect(system.b178OwnNativeTicks).toBe(1);
    expect(bot.hp).toBeGreaterThan(minimum);
  });

  it('splats after actual human direct HP damage and rejects duplicate impacts', () => {
    const { system, bot, shot } = fixture(true);
    const hit = system.applyProjectileHit(shot, 80, 'HUMAN');
    expect(hit).toMatchObject({
      botId: 'B1', hpBefore: 50, hpAfter: 0, realHpLoss: 50,
      shieldAbsorbed: false, lethalHpZero: true
    });
    expect(bot.lifeState).toBe('SPLATTED');
    expect(bot.hp).toBe(0);
    expect(bot.entity.enabled).toBe(false);
    expect(bot.agent).toBeNull();
    expect(bot.respawnRemainingSeconds)
      .toBe(GAME_CONFIG.match.respawnSeconds);
    expect(system.stats.cpuCombatHits).toBe(1);
    expect(system.stats.humanCpuDirectHits).toBe(1);
    expect(system.stats.cpuSplats).toBe(1);
    expect(system.stats.humanCpuDirectSplats).toBe(1);
    expect(system.phase14qGroundCollision.removeRealCpuFoot)
      .toHaveBeenCalledOnce();
    expect(system.navigation.removeAgent).toHaveBeenCalledOnce();
    expect(system.findNearestCombatHit(
      new Vec3(0, 1, -2), new Vec3(0, 1, 2), Team.A
    )).toBeNull();
    expect(system.applyProjectileHit(shot, 40, 'HUMAN')).toBeNull();
    expect(system.stats.cpuSplats).toBe(1);
  });

  it('real SOURCE B4 SPLATLING preserves a paid burst shot when the native projectile pool is full',()=>{
    const {system,bot}=fixture(true);
    bot.id='B4';bot.weaponId='rotor-splatling';
    bot.position.set(0,3,0);bot.hp=100;bot.ink=82;
    bot.inkRecoveryLockSeconds=.18;bot.fireRemaining=0;
    bot.weaponChargeSeconds=0;bot.weaponBurstShotsRemaining=2;
    bot.weaponBurstCooldown=0;
    system.phase14qF2RecoverableSteps=true;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
    system.stats.cpuShots=0;
    const launcher:any=Object.create(ProjectileSystem.prototype);
    // Original SOURCE fixture, not the F4 whole mesh.
    launcher.physics={hasF4WholeResearchTrimesh:false};
    launcher.queuedCpuShots=[];launcher.slots=[];
    launcher.sourceCpuFairVolleyDispatch=false;
    launcher.cpuAimDirection=new Vec3();
    launcher.solveLaunchDirection=vi.fn((_:any,__:any,out:Vec3)=>
      out.set(1,0,0));
    launcher.cpuAgents=system;
    launcher.stats={projectilePoolDrops:0};
    launcher.spawnProjectile=vi.fn((slot:any)=>{slot.active=true});
    launcher.feedback={shot:vi.fn()};
    const profile=weaponProfile(bot.weaponId);
    const target=new Vec3(4,3,0),inkBefore=bot.ink;
    system.updateCpuSplatling(bot,profile,target,1/60,false);
    expect(system.pendingShots).toHaveLength(1);
    expect(bot.weaponBurstShotsRemaining).toBe(1);
    launcher.queueCpuShot(system.pendingShots.pop()!);
    launcher.spawnQueuedCpuShots(Team.A,new Vec3(),false,false,new Vec3());
    expect(launcher.spawnProjectile).not.toHaveBeenCalled();
    expect(launcher.stats.projectilePoolDrops).toBe(1);
    expect(bot.ink).toBeCloseTo(inkBefore);
    expect(bot.inkRecoveryLockSeconds).toBeCloseTo(.18);
    expect(bot.weaponBurstShotsRemaining).toBe(2);
    expect(bot.weaponBurstCooldown).toBe(0);
    expect(bot.fireRemaining).toBe(0);
    expect(system.stats.cpuShots).toBe(0);
    // A genuinely available physical slot now launches exactly ONE shot,
    // not an invented refund bullet or a truncated paid burst.
    launcher.slots.push({active:false});
    system.updateCpuSplatling(bot,profile,target,1/60,false);
    launcher.queueCpuShot(system.pendingShots.pop()!);
    launcher.spawnQueuedCpuShots(Team.A,new Vec3(),false,false,new Vec3());
    expect(launcher.spawnProjectile).toHaveBeenCalledOnce();
    expect(bot.weaponBurstShotsRemaining).toBe(1);
    expect(bot.ink).toBeLessThan(inkBefore);
    expect(system.stats.cpuShots).toBe(1);
  });

  it('real SOURCE A4 CHARGER retains its full charge if its paid physical ray cannot launch',()=>{
    const {system,bot}=fixture(true);
    bot.id='A4';bot.team=Team.A;bot.weaponId='rail-charger';
    bot.position.set(0,3,0);bot.hp=100;bot.ink=74;
    bot.inkRecoveryLockSeconds=.2;bot.fireRemaining=0;
    const profile=weaponProfile(bot.weaponId);
    bot.weaponChargeSeconds=profile.chargeSeconds-1/120;
    bot.weaponBurstShotsRemaining=0;bot.weaponBurstCooldown=0;
    system.phase14qF2RecoverableSteps=true;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
    system.stats.cpuShots=0;
    const noRayTarget=new Vec3(0,
      bot.position.y+GAME_CONFIG.cpu.muzzleHeightMeters,0);
    system.updateCpuCharger(bot,profile,noRayTarget,1/60,false);
    expect(system.pendingShots).toHaveLength(1);
    expect(bot.weaponChargeSeconds).toBe(0);
    const launcher:any=Object.create(ProjectileSystem.prototype);
    // Original SOURCE fixture, not the F4 whole mesh.
    launcher.physics={hasF4WholeResearchTrimesh:false};
    launcher.queuedCpuShots=[];
    launcher.sourceCpuFairVolleyDispatch=false;
    launcher.cpuAgents=system;
    launcher.queueCpuShot(system.pendingShots.pop()!);
    launcher.spawnQueuedCpuShots(Team.B,new Vec3(),false,false,new Vec3());
    expect(bot.ink).toBeCloseTo(74);
    expect(bot.inkRecoveryLockSeconds).toBeCloseTo(.2);
    expect(bot.fireRemaining).toBe(0);
    expect(bot.weaponChargeSeconds).toBeCloseTo(profile.chargeSeconds);
    expect(system.stats.cpuShots).toBe(0);
    // A later valid aim still pays for its own real shot.
    system.updateCpuCharger(bot,profile,new Vec3(4,3,0),1/60,false);
    expect(system.pendingShots).toHaveLength(1);
    expect(bot.ink).toBeLessThan(74);
    expect(bot.weaponChargeSeconds).toBe(0);
  });

  it('paid SOURCE STRINGER fires all three real arrows or refunds everything',()=>{
    const {system,bot}=fixture(true);
    system.phase14qF2RecoverableSteps=true;
    bot.weaponId='chord-stringer';
    bot.ink=88;
    bot.inkRecoveryLockSeconds=.12;
    system.stats.cpuShots=0;
    const launcher:any=Object.create(ProjectileSystem.prototype);
    // Original SOURCE fixture, not the F4 whole mesh.
    launcher.physics={hasF4WholeResearchTrimesh:false};
    launcher.queuedCpuShots=[];
    launcher.slots=[{active:false},{active:false}];
    launcher.cpuAimDirection=new Vec3();
    launcher.sourceCpuFairVolleyDispatch=false;
    launcher.solveLaunchDirection=vi.fn((_:any,__:any,out:Vec3)=>
      out.set(1,0,0));
    launcher.cpuAgents=system;
    launcher.stats={projectilePoolDrops:0};
    launcher.spawnProjectile=vi.fn((slot:any)=>{slot.active=true});
    launcher.feedback={shot:vi.fn()};
    const addPaidShot=()=>{
      expect(system.queueCpuWeaponRequest(
        bot,new Vec3(5,0,0),.7,'STRINGER_RELEASE')).toBe(true);
      const req=system.pendingShots.pop()!;
      launcher.queueCpuShot(req);
      return req;
    };
    addPaidShot();
    launcher.spawnQueuedCpuShots(
      Team.A,new Vec3(),true,false,new Vec3());
    expect(launcher.spawnProjectile).not.toHaveBeenCalled();
    expect(launcher.feedback.shot).not.toHaveBeenCalled();
    expect(launcher.stats.projectilePoolDrops).toBe(1);
    expect(bot.ink).toBeCloseTo(88);
    expect(bot.inkRecoveryLockSeconds).toBeCloseTo(.12);
    expect(system.stats.cpuShots).toBe(0);
    launcher.slots.push({active:false});
    addPaidShot();
    launcher.spawnQueuedCpuShots(
      Team.A,new Vec3(),true,false,new Vec3());
    expect(launcher.spawnProjectile).toHaveBeenCalledTimes(3);
    expect(launcher.feedback.shot).toHaveBeenCalledTimes(1);
    expect(bot.ink).toBeLessThan(88);
    expect(system.stats.cpuShots).toBe(1);
  });

  it('paid SOURCE CHARGER with coincident muzzle and target cannot lose ink without a ray',()=>{
    const {system,bot}=fixture(true);
    system.phase14qF2RecoverableSteps=true;
    bot.weaponId='rail-charger';
    bot.ink=74;
    bot.inkRecoveryLockSeconds=.2;
    system.stats.cpuShots=0;
    // The real CPU muzzle is not the body's foot.
    const target=new Vec3(0,GAME_CONFIG.cpu.muzzleHeightMeters,0);
    expect(system.queueCpuWeaponRequest(bot,target,1)).toBe(true);
    const request=system.pendingShots.pop()!;
    expect(request.origin.distance(target)).toBe(0);
    const launcher:any=Object.create(ProjectileSystem.prototype);
    // Original SOURCE fixture, not the F4 whole mesh.
    launcher.physics={hasF4WholeResearchTrimesh:false};
    launcher.queuedCpuShots=[];
    launcher.sourceCpuFairVolleyDispatch=false;
    launcher.cpuAgents=system;
    launcher.queueCpuShot(request);
    launcher.spawnQueuedCpuShots(
      Team.A,new Vec3(),false,false,new Vec3());
    expect(launcher.queuedCpuShots).toHaveLength(0);
    expect(bot.ink).toBeCloseTo(74);
    expect(bot.inkRecoveryLockSeconds).toBeCloseTo(.2);
    expect(system.stats.cpuShots).toBe(0);
  });

  it('seven real SOURCE CPUs share a scarce physical slot rather than permanent roster priority',()=>{
    const launcher:any=Object.create(ProjectileSystem.prototype);
    // Original SOURCE fixture, not the F4 whole mesh.
    launcher.physics={hasF4WholeResearchTrimesh:false};
    launcher.queuedCpuShots=[];
    launcher.slots=[{active:false}];
    launcher.surfaces=new Array(17);
    launcher.b343SourceVolleyAtomic=true;
    launcher.sourceCpuPhysicalGrantSerial=0;
    launcher.sourceCpuLastPhysicalGrant=new Map();
    launcher.sourceCpuFairVolleyDispatch=false;
    launcher.cpuAimDirection=new Vec3();
    launcher.solveLaunchDirection=vi.fn((_:any,__:any,out:Vec3)=>
      out.set(1,0,0));
    launcher.spawnProjectile=vi.fn((slot:any)=>{slot.active=true});
    launcher.cpuAgents={rollbackUndeliveredSourceCpuMainShot:vi.fn(),
      approveQueuedSourceCpuMainShotAtLaunch:vi.fn(()=>true)};
    launcher.stats={projectilePoolDrops:0};
    launcher.feedback={shot:vi.fn()};
    const req=(id:string):any=>({
      sourceId:id,team:id==='A1'?Team.A:Team.B,
      origin:new Vec3(),bodyPosition:new Vec3(),target:new Vec3(3,0,0),
      weaponId:'pulse-sprayer',charge:0,action:'PROJECTILE',
      sourceInkTransaction:{
        chargedInkCost:.95,expectedInkAfterCharge:79,
        originalRecoveryLockSeconds:0
      }
    });
    const fireBoth=()=>{
      launcher.slots[0].active=false;launcher.queueCpuShot(req('A1'));
      launcher.queueCpuShot(req('B1'));
      launcher.spawnQueuedCpuShots(
        Team.A,new Vec3(),true,false,new Vec3());
    };
    // The frozen source QA ordering is unchanged without the new opt-in.
    fireBoth();fireBoth();
    const ids=()=>launcher.spawnProjectile.mock.calls.map(
      (args:any[])=>args.find(x=>x==='A1'||x==='B1'));
    expect(ids()).toEqual(['A1','A1']);
    expect(launcher.cpuAgents.rollbackUndeliveredSourceCpuMainShot)
      .toHaveBeenCalledTimes(2);
    launcher.spawnProjectile.mockClear();
    launcher.cpuAgents.rollbackUndeliveredSourceCpuMainShot.mockClear();
    launcher.enableSourceCpuFairVolleyDispatch();
    fireBoth();fireBoth();
    expect(ids()).toEqual(['A1','B1']);
    expect(launcher.cpuAgents.rollbackUndeliveredSourceCpuMainShot)
      .toHaveBeenCalledTimes(2);
    expect(launcher.stats.projectilePoolDrops).toBe(4);
    expect(launcher.queuedCpuShots).toHaveLength(0);
    expect(launcher.slots).toHaveLength(1); // no forged capacity
  });

  it('genuine SOURCE physical-shot priority cannot starve B1 when real contenders alternate',()=>{
    const launcher:any=Object.create(ProjectileSystem.prototype);
    // Original SOURCE fixture, not the F4 whole mesh.
    launcher.physics={hasF4WholeResearchTrimesh:false};
    launcher.queuedCpuShots=[];
    launcher.slots=[{active:false}]; // one real slot, no virtual capacity
    launcher.surfaces=new Array(17);
    launcher.b343SourceVolleyAtomic=true;
    launcher.sourceCpuFairVolleyDispatch=false;
    launcher.sourceCpuPhysicalGrantSerial=0;
    launcher.sourceCpuLastPhysicalGrant=new Map();
    launcher.cpuAimDirection=new Vec3();
    launcher.solveLaunchDirection=vi.fn((_:any,__:any,out:Vec3)=>
      out.set(1,0,0));
    launcher.spawnProjectile=vi.fn((slot:any)=>{slot.active=true});
    launcher.cpuAgents={rollbackUndeliveredSourceCpuMainShot:vi.fn(),
      approveQueuedSourceCpuMainShotAtLaunch:vi.fn(()=>true)};
    launcher.stats={projectilePoolDrops:0};
    launcher.feedback={shot:vi.fn()};
    launcher.enableSourceCpuFairVolleyDispatch();
    const req=(id:string):any=>({
      sourceId:id,team:id.startsWith('A')?Team.A:Team.B,
      origin:new Vec3(),bodyPosition:new Vec3(),
      target:new Vec3(3,0,0),weaponId:'pulse-sprayer',
      charge:0,action:'PROJECTILE',
      sourceInkTransaction:{chargedInkCost:.95,
        expectedInkAfterCharge:79,originalRecoveryLockSeconds:0}
    });
    const actualWinners:string[]=[];
    const fire=(ids:string[],available=true)=>{
      launcher.slots[0].active=!available;
      const old=launcher.spawnProjectile.mock.calls.length;
      for(const id of ids)launcher.queueCpuShot(req(id));
      launcher.spawnQueuedCpuShots(Team.A,new Vec3(),true,false,new Vec3());
      const launched=launcher.spawnProjectile.mock.calls.slice(old);
      expect(launched).toHaveLength(available?1:0);
      for(const call of launched)
        actualWinners.push(call.find((x:any)=>typeof x==='string'&&
          (x==='A1'||x==='B1'||x==='B2')));
    };
    // The old index rotation gave A1,B2,A1,B2: B1 never fired.
    fire(['A1','B1']);
    fire(['B1','B2']);
    fire(['A1','B1']);
    fire(['B1','B2']);
    expect(actualWinners).toEqual(['A1','B1','A1','B2']);
    expect(launcher.stats.projectilePoolDrops).toBe(4);
    expect(launcher.cpuAgents.rollbackUndeliveredSourceCpuMainShot)
      .toHaveBeenCalledTimes(4);
    expect(launcher.slots).toHaveLength(1);
    // Pool exhaustion never records fictitious grants.
    const before=launcher.sourceCpuPhysicalGrantSerial;
    fire(['A1','B1'],false);
    expect(launcher.sourceCpuPhysicalGrantSerial).toBe(before);
    expect(launcher.cpuAgents.rollbackUndeliveredSourceCpuMainShot)
      .toHaveBeenCalledTimes(6);
  });

  it('one genuine solo SOURCE shot affects priority at the next contested tick',()=>{
    const launcher:any=Object.create(ProjectileSystem.prototype);
    // Original SOURCE fixture, not the F4 whole mesh.
    launcher.physics={hasF4WholeResearchTrimesh:false};
    launcher.queuedCpuShots=[];
    launcher.slots=[{active:false}];
    launcher.surfaces=new Array(17);
    launcher.b343SourceVolleyAtomic=true;
    launcher.sourceCpuFairVolleyDispatch=false;
    launcher.sourceCpuPhysicalGrantSerial=0;
    launcher.sourceCpuLastPhysicalGrant=new Map();
    launcher.cpuAimDirection=new Vec3();
    launcher.solveLaunchDirection=vi.fn((_:any,__:any,out:Vec3)=>
      out.set(1,0,0));
    launcher.spawnProjectile=vi.fn((slot:any)=>{slot.active=true});
    launcher.cpuAgents={rollbackUndeliveredSourceCpuMainShot:vi.fn(),
      approveQueuedSourceCpuMainShotAtLaunch:vi.fn(()=>true)};
    launcher.stats={projectilePoolDrops:0};
    launcher.feedback={shot:vi.fn()};
    launcher.enableSourceCpuFairVolleyDispatch();
    const req=(id:string):any=>({
      sourceId:id,team:id.startsWith('A')?Team.A:Team.B,
      origin:new Vec3(),bodyPosition:new Vec3(),
      target:new Vec3(3,0,0),weaponId:'pulse-sprayer',
      charge:0,action:'PROJECTILE',
      sourceInkTransaction:{chargedInkCost:.95,
        expectedInkAfterCharge:79,originalRecoveryLockSeconds:0}
    });
    launcher.queueCpuShot(req('A1'));
    launcher.spawnQueuedCpuShots(Team.A,new Vec3(),true,false,new Vec3());
    expect(launcher.sourceCpuLastPhysicalGrant.get('A1')).toBe(1);
    launcher.slots[0].active=false;
    launcher.queueCpuShot(req('A1'));
    launcher.queueCpuShot(req('B1'));
    launcher.spawnQueuedCpuShots(Team.A,new Vec3(),true,false,new Vec3());
    const ids=launcher.spawnProjectile.mock.calls.map(
      (args:any[])=>args.find(x=>x==='A1'||x==='B1'));
    expect(ids).toEqual(['A1','B1']);
    expect(launcher.sourceCpuLastPhysicalGrant.get('B1')).toBe(2);
    expect(launcher.stats.projectilePoolDrops).toBe(1);
  });

  it('genuine SOURCE B1 floor ink waits only for a physically launched paid projectile',()=>{
    const {system,bot}=fixture(true);
    bot.weaponId='pulse-sprayer';bot.hp=100;bot.ink=70;
    bot.inkRecoveryLockSeconds=.14;bot.fireRemaining=0;
    system.phase14qF2RecoverableSteps=true;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
    system.qaTurfShotCooldown=new Map([['B1',0]]);
    system.qaTurfShotsByActor=new Map();
    system.stats.cpuShots=0;system.stats.cpuSourceTurfShots=0;
    const launcher:any=Object.create(ProjectileSystem.prototype);
    // Original SOURCE fixture, not the F4 whole mesh.
    launcher.physics={hasF4WholeResearchTrimesh:false};
    launcher.queuedCpuShots=[];
    launcher.slots=[]; // true pool refusal; no synthetic physical slot
    launcher.cpuAimDirection=new Vec3();
    launcher.solveLaunchDirection=vi.fn((_:any,__:any,out:Vec3)=>
      out.set(1,0,0));
    launcher.spawnProjectile=vi.fn((slot:any)=>{slot.active=true});
    launcher.cpuAgents=system;
    launcher.stats={projectilePoolDrops:0};
    launcher.feedback={shot:vi.fn()};
    const target=new Vec3(4,0,0);
    const queueRealPaidTurf=()=>{
      expect(system.queueCpuWeaponRequest(
        bot,target,0,'PROJECTILE',undefined,true)).toBe(true);
      system.recordQaSourceTurfShot(bot);
      const request=system.pendingShots.pop()!;
      expect(request.sourceFloorPaint).toBe(true);
      launcher.queueCpuShot(request);
    };
    queueRealPaidTurf();
    expect(bot.ink).toBeLessThan(70);
    expect(system.qaTurfShotCooldown.get('B1')).toBe(.85);
    expect(system.qaTurfShotsByActor.get('B1')).toBe(1);
    launcher.spawnQueuedCpuShots(Team.A,new Vec3(),false,false,new Vec3());
    expect(launcher.spawnProjectile).not.toHaveBeenCalled();
    expect(launcher.stats.projectilePoolDrops).toBe(1);
    expect(bot.ink).toBeCloseTo(70);
    expect(bot.inkRecoveryLockSeconds).toBeCloseTo(.14);
    expect(bot.fireRemaining).toBe(0);
    expect(system.qaTurfShotCooldown.get('B1')).toBe(0);
    expect(system.qaTurfShotsByActor.get('B1')).toBe(0);
    expect(system.stats.cpuSourceTurfShots).toBe(0);
    expect(system.stats.cpuShots).toBe(0);
    // A physical slot now genuinely exists; only the second paid
    // request may reserve a real paint aim and consume its ink.
    launcher.slots=[{active:false}];
    queueRealPaidTurf();
    launcher.spawnQueuedCpuShots(Team.A,new Vec3(),false,false,new Vec3());
    expect(launcher.spawnProjectile).toHaveBeenCalledOnce();
    expect(bot.ink).toBeLessThan(70);
    expect(system.qaTurfShotCooldown.get('B1')).toBe(.85);
    expect(system.qaTurfShotsByActor.get('B1')).toBe(1);
    expect(system.stats.cpuSourceTurfShots).toBe(1);
    expect(system.stats.cpuShots).toBe(1);
  });

  it('does not cancel a newer SOURCE paid paint reservation after an older shot is rejected',()=>{
    const {system,bot}=fixture(true);
    bot.weaponId='pulse-sprayer';bot.hp=100;bot.ink=90;
    bot.inkRecoveryLockSeconds=0;bot.fireRemaining=0;
    system.phase14qF2RecoverableSteps=true;
    system.qaTurfShotCooldown=new Map([['B1',0]]);
    system.qaTurfShotsByActor=new Map();
    system.stats.cpuShots=0;system.stats.cpuSourceTurfShots=0;
    const target=new Vec3(4,0,0);
    expect(system.queueCpuWeaponRequest(
      bot,target,0,'PROJECTILE',undefined,true)).toBe(true);
    system.recordQaSourceTurfShot(bot);
    const rejected=system.pendingShots.pop()!;
    // Another genuine weapon charge is paid before the earlier
    // reject arrives. Do not erase that actor's newer timing.
    bot.ink-=weaponProfile(bot.weaponId).inkCost;
    system.qaTurfShotCooldown.set('B1',.63);
    system.rollbackUndeliveredSourceCpuMainShot(rejected);
    expect(system.qaTurfShotCooldown.get('B1')).toBe(.63);
    expect(system.qaTurfShotsByActor.get('B1')).toBe(1);
    expect(system.stats.cpuSourceTurfShots).toBe(1);
  });

  it('actual SOURCE CPU pool exhaustion conserves ink and prevents partial dualies volleys',()=>{
    const {system,bot}=fixture(true);
    system.phase14qF2RecoverableSteps=true;
    bot.weaponId='twin-comets';
    bot.ink=83;
    bot.inkRecoveryLockSeconds=.25;
    system.stats.cpuShots=0;
    expect(system.queueCpuWeaponRequest(bot,new Vec3(4,0,0),0))
      .toBe(true);
    const paid=system.pendingShots[0]!;
    expect(bot.ink).toBeLessThan(83);
    expect(system.stats.cpuShots).toBe(1);
    expect(paid.sourceInkTransaction).toMatchObject({
      expectedInkAfterCharge:bot.ink,originalRecoveryLockSeconds:.25
    });
    const launcher:any=Object.create(ProjectileSystem.prototype);
    // Original SOURCE fixture, not the F4 whole mesh.
    launcher.physics={hasF4WholeResearchTrimesh:false};
    launcher.queuedCpuShots=[];
    launcher.slots=[{active:false}]; // One real slot, dualies requires two
    launcher.cpuAimDirection=new Vec3();
    launcher.solveLaunchDirection=vi.fn((_:any,__:any,out:Vec3)=>
      out.set(1,0,0));
    launcher.spawnProjectile=vi.fn();
    launcher.cpuAgents=system;
    launcher.stats={projectilePoolDrops:0};
    launcher.feedback={shot:vi.fn()};
    launcher.queueCpuShot(paid);
    launcher.spawnQueuedCpuShots(Team.A,new Vec3(),true,false,new Vec3());
    expect(launcher.spawnProjectile).not.toHaveBeenCalled();
    expect(launcher.queuedCpuShots).toHaveLength(0);
    expect(launcher.stats.projectilePoolDrops).toBe(1);
    expect(bot.ink).toBeCloseTo(83);
    expect(bot.inkRecoveryLockSeconds).toBeCloseTo(.25);
    expect(system.stats.cpuShots).toBe(0);
    // A new physical capacity (not a fabricated weapon/ink refill)
    // is needed before the real CPU can expend the next accepted shot.
    expect(system.queueCpuWeaponRequest(bot,new Vec3(4,0,0),0))
      .toBe(true);
    const second=system.pendingShots.at(-1)!;
    launcher.slots=[{active:false},{active:false}];
    launcher.spawnProjectile=vi.fn((slot:any)=>{slot.active=true});
    launcher.queueCpuShot(second);
    launcher.spawnQueuedCpuShots(Team.A,new Vec3(),true,false,new Vec3());
    expect(launcher.spawnProjectile).toHaveBeenCalledTimes(2);
    expect(bot.ink).toBeLessThan(83);
    expect(system.stats.cpuShots).toBe(1);
  });

  it('genuine SOURCE newborn upper-spawn CPU cannot spend weapons or dispatch attacks before its new lower rejoin',()=>{
    const {system,bot}=fixture(true);
    const ally:any={id:'A1',team:Team.A,lifeState:'ACTIVE',
      hp:100,mobilityState:'GROUND'};
    system.bots.push(ally);
    let physicalReturn=false;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=(id:string)=>
      id==='A1'||(id==='B1'&&physicalReturn);
    expect(system.sourceCpuMayStartActions(bot)).toBe(false);
    expect(system.sourceCpuMayStartActions(ally)).toBe(true);
    const shots:string[]=[],kits:string[]=[];
    system.pendingShots=[{sourceId:'B1'},{sourceId:'A1'}];
    system.pendingKitRequests=[{sourceId:'B1'},{sourceId:'A1'}];
    system.drainFireRequests((x:any)=>shots.push(x.sourceId));
    system.drainKitRequests((x:any)=>{kits.push(x.sourceId);return true});
    expect(shots).toEqual(['A1']);
    expect(kits).toEqual(['A1']);
    expect(system.pendingShots).toHaveLength(0);
    expect(system.pendingKitRequests).toHaveLength(0);
    // A new original F2 drop + physical Recast/Rapier return alone
    // unlocks paid weapon actions without granting an invented route.
    physicalReturn=true;
    expect(system.sourceCpuMayStartActions(bot)).toBe(true);
    system.pendingShots=[{sourceId:'B1'}];
    system.pendingKitRequests=[{sourceId:'B1'}];
    system.drainFireRequests((x:any)=>shots.push(x.sourceId));
    system.drainKitRequests((x:any)=>{kits.push(x.sourceId);return true});
    expect(shots).toEqual(['A1','B1']);
    expect(kits).toEqual(['A1','B1']);
    bot.hp=0;
    expect(system.sourceCpuMayStartActions(bot)).toBe(false);
    bot.hp=100;bot.lifeState='SPLATTED';
    expect(system.sourceCpuMayStartActions(bot)).toBe(false);
    // Original T20 does not acquire SOURCE rejoin restrictions.
    system.f3dSourceGoals=null;
    expect(system.sourceCpuMayStartActions(bot)).toBe(true);
  });

  it('removes pre-dispatch fire and kit requests of a truly splatted SOURCE CPU, not its ally', () => {
    const { system, bot, shot } = fixture(true);
    system.bots.push({
      id: 'A1', team: Team.A, lifeState: 'ACTIVE', hp: 100,
      mobilityState: 'GROUND'
    });
    system.pendingShots = [{ sourceId: 'B1' }, { sourceId: 'A1' }];
    system.pendingKitRequests = [{ sourceId: 'B1' }, { sourceId: 'A1' }];
    system.applyProjectileHit(shot, 80, 'HUMAN');
    expect(system.pendingShots.map((x: any) => x.sourceId)).toEqual(['A1']);
    expect(system.pendingKitRequests.map((x: any) => x.sourceId)).toEqual(['A1']);
    const shots: string[] = [];
    const kits: string[] = [];
    system.drainFireRequests((x: any) => shots.push(x.sourceId));
    system.drainKitRequests((x: any) => { kits.push(x.sourceId); return true; });
    expect(shots).toEqual(['A1']);
    expect(kits).toEqual(['A1']);
    // Neither a delayed stale action nor a false respawn shot is emitted.
    system.pendingShots.push({ sourceId: 'B1' });
    system.drainFireRequests((x: any) => shots.push(x.sourceId));
    expect(shots).toEqual(['A1']);
    bot.lifeState = 'ACTIVE';
    bot.hp = 100;
    bot.mobilityState = 'GROUND';
    system.pendingShots.push({ sourceId: 'B1' });
    system.drainFireRequests((x: any) => shots.push(x.sourceId));
    expect(shots).toEqual(['A1', 'B1']);
  });


  it('continues only source-authorized REAL splatling burst shots after the painted aim becomes unavailable for fresh selection',()=>{
    const {system,bot}=fixture(true);
    bot.weaponId='rotor-splatling';
    bot.position.set(0,3,0);
    bot.weaponFacing=new Vec3(0,0,1);
    bot.hp=100;bot.ink=100;bot.fireRemaining=0;
    bot.weaponBurstShotsRemaining=2;bot.weaponBurstCooldown=0;
    bot.weaponChargeSeconds=0;bot.weaponRollPaintCooldown=0;
    bot.weaponGuardHp=100;bot.weaponGuardBreakSeconds=0;
    system.sourceCommittedPaintAims=new Map([['B1',{
      weaponId:'rotor-splatling',target:new Vec3(2,3,0)
    }]]);
    system.phase14qF2RecoverableSteps=true;
    system.b216SourceStageAimValidated=vi.fn(()=>true);
    system.sampleRegisteredSourceFoot=vi.fn(()=>({owner:Team.B,
      surface:{isScoreable:false}}));
    system.gameplayInk={sampleWorld:vi.fn(()=>({
      surface:{isScoreable:false}
    }))};
    system.qaTurfShotCooldown=new Map([['B1',.85]]);
    system.qaTurfShotsByActor=new Map();
    system.b215SelectedBattlePaintPacing=true;
    system.b64InkAngleSweepEnabled=false;
    system.chooseOriginalSourceTurfTarget=vi.fn(()=>null);
    system.chooseCombatTarget=vi.fn(()=>null);
    system.b216OriginalTurfSightChecks=0;
    system.b216OriginalTurfCoverVetoes=0;
    system.stats.cpuSourceTurfShots=0;system.stats.cpuShots=0;

    system.updateCpuWeapon(bot,1/60,Team.A,new Vec3(),true);
    expect(system.pendingShots).toHaveLength(1);
    expect(system.pendingShots[0].sourceId).toBe('B1');
    expect(system.pendingShots[0].sourceFloorPaint).toBe(true);
    expect(bot.ink).toBeLessThan(100);
    expect(bot.weaponBurstShotsRemaining).toBe(1);
    const inkAfterFirst=bot.ink;
    bot.weaponBurstCooldown=0;

    // A real blocking Rapier source solid vetoes the next shot despite
    // the remembered aim. No invented impact, projectile or ink spend.
    system.b216SourceStageAimValidated=vi.fn(()=>false);
    system.updateCpuWeapon(bot,1/60,Team.A,new Vec3(),true);
    expect(system.pendingShots).toHaveLength(1);
    expect(bot.ink).toBe(inkAfterFirst);
    expect(bot.weaponBurstShotsRemaining).toBe(0);
    expect(system.sourceCommittedPaintAims.has('B1')).toBe(false);
  });

  it('real B4 burst redirects an OWN committed center only to a genuine unowned original cell with Rapier sight',()=>{
    const {system,bot}=fixture(true);
    bot.id='B4';bot.weaponId='rotor-splatling';
    bot.position.set(0,3,0);bot.hp=100;
    const surface=new PaintSurface('UndertowT21D:verified-original-ink',
      new Vec3(0,3,0),new Vec3(1,0,0),new Vec3(0,0,1),
      4,4,.2,SurfaceFlags.Paintable|SurfaceFlags.Floor,4);
    surface.ownerGrid.fill(Team.B);
    const neutral=surface.index(12,12);
    surface.ownerGrid[neutral]=Team.Neutral;
    const ink=new GameplayInkSystem();
    ink.registerSurface(surface);
    const prior=surface.localToWorld(2.1,2.1);
    const realNeutral=surface.localToWorld(2.5,2.5);
    system.gameplayInk=ink;
    system.sourceCommittedPaintAims=new Map([['B4',{
      weaponId:bot.weaponId,target:prior.clone()
    }]]);
    system.sampleRegisteredSourceFoot=vi.fn(()=>({
      surface,owner:Team.B
    }));
    system.b216SourceStageAimValidated=vi.fn(()=>true);
    system.b216OriginalTurfSightChecks=0;
    system.b216OriginalTurfCoverVetoes=0;
    const before=Array.from(surface.ownerGrid);
    const revalidate=()=>system.revalidateSourceCommittedPaintAim(
      bot,weaponProfile(bot.weaponId));
    const redirected=revalidate();
    expect(redirected?.distance(realNeutral)).toBeLessThan(1e-5);
    expect(system.sourceCommittedPaintAims.get('B4').target
      .distance(realNeutral)).toBeLessThan(1e-5);
    expect(Array.from(surface.ownerGrid)).toEqual(before);
    expect(ink.snapshot().percentB).toBe(0);
    // No invented path or projectile may replace a genuine blocked shot.
    system.sourceCommittedPaintAims.set('B4',{
      weaponId:bot.weaponId,target:prior.clone()
    });
    system.b216SourceStageAimValidated=vi.fn(
      (_:unknown,target:{x:number;z:number})=>
        Math.hypot(target.x-realNeutral.x,
          target.z-realNeutral.z)>.1);
    expect(revalidate()?.distance(prior)).toBeLessThan(1e-5);
    expect(system.sourceCommittedPaintAims.get('B4').target
      .distance(prior)).toBeLessThan(1e-5);
    // An inactive neutral source cell never becomes an ink target.
    surface.flagsGrid[neutral]=0;
    system.b216SourceStageAimValidated=vi.fn(()=>true);
    expect(revalidate()?.distance(prior)).toBeLessThan(1e-5);
    // A future actual raster that repaints the neutral cell must not
    // revive stale OWN-center-neighbor targeting.
    surface.flagsGrid[neutral]=surface.baseFlags;
    surface.ownerGrid[neutral]=Team.B;
    expect(revalidate()?.distance(prior)).toBeLessThan(1e-5);
  });

  it('keeps a real SOURCE charger charging at an independently reverified floor aim, then clears it on splat',()=>{
    const {system,bot}=fixture(true);
    bot.weaponId='rail-charger';bot.hp=100;bot.ink=100;
    bot.position.set(0,3,0);bot.weaponFacing=new Vec3(0,0,1);
    bot.weaponChargeSeconds=.01;bot.weaponBurstShotsRemaining=0;
    bot.weaponBurstCooldown=0;bot.weaponRollPaintCooldown=0;
    bot.weaponGuardHp=100;bot.weaponGuardBreakSeconds=0;
    bot.fireRemaining=0;
    system.sourceCommittedPaintAims=new Map([['B1',{
      weaponId:'rail-charger',target:new Vec3(2,3,0)
    }]]);
    system.phase14qF2RecoverableSteps=true;
    system.b216SourceStageAimValidated=vi.fn(()=>true);
    system.sampleRegisteredSourceFoot=vi.fn(()=>({owner:Team.B,
      surface:{isScoreable:false}}));
    system.gameplayInk={sampleWorld:vi.fn(()=>({
      surface:{isScoreable:false}
    }))};
    system.qaTurfShotCooldown=new Map([['B1',.85]]);
    system.qaTurfShotsByActor=new Map();
    system.b215SelectedBattlePaintPacing=true;
    system.b64InkAngleSweepEnabled=false;
    system.chooseOriginalSourceTurfTarget=vi.fn(()=>null);
    system.chooseCombatTarget=vi.fn(()=>null);
    system.b216OriginalTurfSightChecks=0;
    system.b216OriginalTurfCoverVetoes=0;
    system.stats.cpuSourceTurfShots=0;system.stats.cpuShots=0;

    system.updateCpuWeapon(bot,1/60,Team.A,new Vec3(),true);
    expect(bot.weaponChargeSeconds).toBeGreaterThan(.01);
    expect(system.pendingShots).toHaveLength(0);
    expect(bot.ink).toBe(100);

    system.applyProjectileHit({
      botId:'B1',distance:1,point:new Vec3(),guarded:false
    },120,'HUMAN');
    expect(bot.lifeState).toBe('SPLATTED');
    expect(system.sourceCommittedPaintAims.has('B1')).toBe(false);
  });
  it('source main and kit sight reject non-rejoined or dead native CPU opponents',()=>{
    const {system,bot}=fixture(true);
    bot.role='PAINTER';bot.position.set(0,3,0);
    bot.weaponId='pulse-sprayer';
    const enemy:any={
      id:'A1',team:Team.A,position:new Vec3(3,3,0),
      hp:100,lifeState:'ACTIVE',mobilityState:'GROUND'
    };
    system.bots.push(enemy);
    system.b181OriginalCombatStageRay=vi.fn(()=>false);
    system.b181CachedCombat=new Map();
    system.b181NativeFrame=30;
    system.b212NativeLeadEnabled=false;
    system.b213SourceCounterfireEnabled=false;
    system.b181ActualStageRays=0;
    system.b181ActualSourceOcclusions=0;
    system.b181VisibleSelections=0;
    let rejoined=false;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=(id:string)=>
      id==='A1'&&rejoined;
    const aim=()=>system.chooseCombatTarget(
      bot,Team.B,new Vec3(),false,1/60,true);
    expect(aim()).toBeNull();
    rejoined=true;expect(aim()).not.toBeNull();
    enemy.hp=0;expect(aim()).toBeNull();
    enemy.hp=100;enemy.lifeState='SPLATTED';
    expect(aim()).toBeNull();
    enemy.lifeState='ACTIVE';enemy.mobilityState='FIRST_DROP_FALL';
    expect(aim()).toBeNull();
    enemy.mobilityState='GROUND';rejoined=false;
    expect(aim()).toBeNull();
    rejoined=true;expect(aim()).not.toBeNull();
  });

  it('native SOURCE respawn clears old-life rejoin before restoring actual HP and high spawn',()=>{
    const {system,bot}=fixture(true);
    bot.slot=0;
    bot.lifeState='SPLATTED';bot.hp=0;
    bot.previousPosition=new Vec3();
    bot.jumpStartPosition=new Vec3();
    bot.jumpTargetPosition=new Vec3();
    bot.weaponFacing=new Vec3(0,0,1);
    bot.jumpMarker={enabled:false};
    bot.entity.setLocalEulerAngles=vi.fn();
    bot.entity.setPosition=vi.fn();
    system.spawnPosition=vi.fn(()=>new Vec3(0,9,-40));
    system.navigation.addAgent=vi.fn(()=>({id:'new-real-native-agent'}));
    system.phase14qGroundCollision.syncRealCpuFoot=vi.fn();
    system.stats.cpuRespawns=0;
    const expireOldLife=vi.fn(()=>{
      expect(bot.lifeState).toBe('SPLATTED');
      expect(bot.hp).toBe(0);
    });
    system.f3dSourceGoals.onNativeSourceCpuRespawn=expireOldLife;
    // This CPU's previous life had already exhausted its one bounded
    // native proxy recovery and recorded a real blocked physical step.
    system.sourceCrowdRefreshedThisLife.add('B1');
    system.sourceLastPhysicalBlockedTick.set('B1',420);
    system.sourceLastRecoveryAuditTick.set('B1',430);
    system.sourceLiveNativeMotionGoal.set('B1',{
      agent:bot.agent,goal:new Vec3(5,3,-40)
    });
    system.b178NativeCpuSpeedAgent.set('B1',bot.agent);
    system.respawnBot(bot);
    expect(system.b178NativeCpuSpeedAgent.has('B1')).toBe(false);
    expect(system.sourceCrowdRefreshedThisLife.has('B1')).toBe(false);
    expect(system.sourceLastPhysicalBlockedTick.has('B1')).toBe(false);
    expect(system.sourceLastRecoveryAuditTick.has('B1')).toBe(false);
    expect(system.sourceLiveNativeMotionGoal.has('B1')).toBe(false);
    expect(expireOldLife).toHaveBeenCalledTimes(1);
    expect(expireOldLife).toHaveBeenCalledWith('B1');
    expect(expireOldLife.mock.invocationCallOrder[0]).toBeLessThan(
      system.phase14qGroundCollision.syncRealCpuFoot.mock.invocationCallOrder[0]);
    expect(bot.lifeState).toBe('ACTIVE');
    expect(bot.hp).toBe(GAME_CONFIG.combat.playerMaxHp);
    expect(bot.position.toArray()).toEqual([0,9,-40]);
    expect(system.stats.cpuRespawns).toBe(1);
  });

  it('ordinary SOURCE aim without optional stage sight never attacks a stale respawn foot',()=>{
    const {system,bot}=fixture(true);
    bot.position.set(0,3,0);
    bot.role='PAINTER';
    system.targetPoint=new Vec3();
    system.b181OriginalCombatStageRay=null;
    const opponent:any={
      id:'A1',team:Team.A,lifeState:'ACTIVE',hp:100,
      mobilityState:'GROUND',position:new Vec3(3,3,0)
    };
    system.bots.push(opponent);
    let sourceRejoined=false;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=(id:string)=>
      id==='A1'&&sourceRejoined;
    const target=()=>system.chooseCombatTarget(
      bot,Team.B,new Vec3(),false,1/60,true);
    expect(target()).toBeNull(); // respawn awaiting real first drop
    sourceRejoined=true;expect(target()?.x).toBe(3);
    opponent.hp=0;expect(target()).toBeNull();
    opponent.hp=100;opponent.mobilityState='FIRST_DROP_REJOIN';
    expect(target()).toBeNull();
    opponent.mobilityState='GROUND';sourceRejoined=false;
    expect(target()).toBeNull();
    sourceRejoined=true;expect(target()?.x).toBe(3);
    // Without SOURCE opt-in, retain the frozen legacy closest-actor aim.
    system.f3dSourceGoals=null;
    opponent.hp=0;
    expect(target()?.x).toBe(3);
  });

  it('keeps the frozen T20 late splat path and does not touch source feet', () => {
    const { system, bot, shot } = fixture(false);
    expect(system.applyProjectileHit(shot, 80, 'HUMAN')?.lethalHpZero)
      .toBe(true);
    expect(bot.hp).toBe(0);
    expect(bot.lifeState).toBe('ACTIVE');
    expect(system.stats.cpuSplats).toBe(0);
    expect(system.phase14qGroundCollision.removeRealCpuFoot)
      .not.toHaveBeenCalled();
  });

  it('does not splat on a nonlethal real shot', () => {
    const { system, bot, shot } = fixture(true);
    const hit = system.applyProjectileHit(shot, 18, 'HUMAN');
    expect(hit?.hpAfter).toBe(32);
    expect(hit?.lethalHpZero).toBe(false);
    expect(bot.lifeState).toBe('ACTIVE');
    expect(system.stats.cpuSplats).toBe(0);
  });

  it('native CPU projectile splats but cannot earn human direct splat credit', () => {
    const { system, bot, shot } = fixture(true);
    const hit = system.applyProjectileHit(shot, 90, 'CPU', 'A1');
    expect(hit?.lethalHpZero).toBe(true);
    expect(bot.lifeState).toBe('SPLATTED');
    expect(system.stats.cpuSplats).toBe(1);
    expect(system.stats.humanCpuDirectHits).toBe(0);
    expect(system.stats.humanCpuDirectSplats).toBe(0);
  });

  it('genuine SOURCE CPU MAIN/CHARGER/SUB hit rays use original .29m Rapier body, not inflated old spheres',()=>{
    const {system,bot}=fixture(true);
    bot.hp=100;bot.position.set(0,0,0);
    system.phase14qF2RecoverableSteps=true;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
    // At torso height the old three .34m balls count a .32m offset as
    // a hit, although the actual shared Rapier cylinder radius is .29m.
    const edgeFrom=new Vec3(.32,.68,-3);
    const edgeTo=new Vec3(.32,.68,3);
    expect(system.findNearestCombatHit(edgeFrom,edgeTo,Team.A)).toBeNull();
    system.f3dSourceGoals=null; // Frozen T20 must retain legacy estimate
    expect(system.findNearestCombatHit(edgeFrom,edgeTo,Team.A)?.botId).toBe('B1');
    system.f3dSourceGoals={
      chooseSourceGoal:()=>false,isLiveRejoinedSourceCpu:()=>true
    };
    const inside=system.findNearestCombatHit(
      new Vec3(.28,.68,-3),new Vec3(.28,.68,3),Team.A);
    expect(inside?.botId).toBe('B1');
    expect(inside?.guarded).toBe(false);
    expect(inside?.distance).toBeGreaterThan(2.9);
    expect(inside?.distance).toBeLessThan(3);
    // Real upper hemisphere is a rounded cap, not an extra full ball
    // high above the original .68m CPU middle.
    const crown=system.findNearestCombatHit(
      new Vec3(0,1.30,-3),new Vec3(0,1.30,3),Team.A);
    expect(crown?.botId).toBe('B1');
    expect(crown?.distance).toBeGreaterThan(2.7);
    expect(crown?.distance).toBeLessThan(3);
    const above=system.findNearestCombatHit(
      new Vec3(0,1.38,-3),new Vec3(0,1.38,3),Team.A);
    expect(above).toBeNull();
  });

  it('SOURCE shots cannot hit a pre-rejoin/drop CPU ghost, but resumed live body is hittable',()=>{
    const {system,bot}=fixture(true);
    bot.hp=100;bot.position.set(0,0,0);
    system.phase14qF2RecoverableSteps=true;
    let live=false;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>live;
    const shoot=()=>system.findNearestCombatHit(
      new Vec3(0,.68,-2),new Vec3(0,.68,2),Team.A);
    bot.mobilityState='FIRST_DROP_REJOIN';
    expect(shoot()).toBeNull();
    bot.mobilityState='GROUND';
    expect(shoot()).toBeNull(); // active before physical rejoin is not enough
    live=true;
    const returned=shoot();
    expect(returned?.botId).toBe('B1');
    expect(returned?.distance).toBeCloseTo(2-.29,5);
    bot.hp=0;expect(shoot()).toBeNull();
    bot.hp=100;bot.mobilityState='JUMP_TRAVEL';
    expect(shoot()).toBeNull();
  });

  it('canonical SOURCE area combat does not damage a first-drop or pre-rejoin CPU ghost',()=>{
    const {system,bot}=fixture(true);
    system.phase14qF2RecoverableSteps=true;
    let actuallyRejoined=false;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>actuallyRejoined;
    bot.hp=65;
    const blast=()=>system.applyAreaDamage(
      new Vec3(0,.68,0),1.2,35,Team.A,undefined,true);
    for(const state of ['FIRST_DROP_FALL','FIRST_DROP_REJOIN','GROUND']){
      bot.mobilityState=state;
      expect(blast()).toBe(0);
      expect(bot.hp).toBe(65);
      expect(bot.lifeState).toBe('ACTIVE');
      expect(system.stats.cpuCombatHits).toBe(0);
    }
    // The same unchanged in-range blast becomes a real HP hit only
    // after this exact CPU life truly rejoins existing SOURCE Rapier.
    actuallyRejoined=true;
    expect(blast()).toBe(1);
    expect(bot.hp).toBe(30);
    expect(blast()).toBe(1);
    expect(bot.hp).toBe(0);
    expect(bot.lifeState).toBe('SPLATTED');
    expect(system.stats.cpuSplats).toBe(1);
    expect(blast()).toBe(0); // already-splatted body never absorbs an AoE
    expect(system.stats.cpuSplats).toBe(1);
  });

  it('SOURCE HUMAN SUB explosion gates both blast rings on real CPU rejoin, without altering legacy T20',()=>{
    const profile=subWeaponProfile('pulse-bomb');
    const {system,bot}=fixture(true);
    bot.hp=100;
    let actuallyRejoined=false;
    system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>actuallyRejoined;
    const sub:any=Object.create(SubWeaponSystem.prototype);
    sub.enableNativeSourceHumanSubBodyContact();
    sub.cpuAgents=system;
    sub.combatTargets={applyAreaDamage:vi.fn()};
    sub.physics={castStageSegment:vi.fn(()=>null)};
    sub.paintExplosion=vi.fn();
    sub.feedback={subBurst:vi.fn()};
    sub.stats={playerSubExplosions:0};
    sub.deactivate=vi.fn();
    const bomb:any={active:true,team:Team.A,
      position:new Vec3(1,.68,0)};
    bot.mobilityState='FIRST_DROP_REJOIN';
    sub.explode(bomb,profile,'CONTACT_IMPACT');
    expect(bot.hp).toBe(100);
    expect(system.stats.cpuCombatHits).toBe(0);
    expect(system.stats.cpuSplats).toBe(0);
    expect(sub.paintExplosion).toHaveBeenCalledOnce();
    // Existing genuine landing and rejoin permits the unchanged bomb.
    bot.mobilityState='GROUND';actuallyRejoined=true;
    // A registered original wall blocks both genuine SOURCE blast rings.
    sub.physics.castStageSegment=vi.fn((from:Vec3,to:Vec3)=>({
      solidId:'UndertowT21D:original-opaque-wall',
      distance:.09,point:from.clone().add(
       to.clone().sub(from).normalize().mulScalar(.09))
    }));
    sub.explode(bomb,profile,'CONTACT_IMPACT');
    expect(bot.hp).toBe(100);
    expect(system.stats.cpuCombatHits).toBe(0);
    // Only an independently unobstructed, still-live original CPU body
    // may take ordinary SUB damage; do not award hit/ink to wall tests.
    sub.physics.castStageSegment=vi.fn(()=>null);
    sub.explode(bomb,profile,'CONTACT_IMPACT');
    expect(bot.hp).toBeLessThan(100);
    expect(system.stats.cpuCombatHits).toBeGreaterThan(0);
    expect(sub.paintExplosion).toHaveBeenCalledTimes(3);
    // Frozen T20 has no SOURCE rejoin authority to check; preserve its
    // historical radius and pending first-drop damage semantics.
    const old=fixture(false);
    old.bot.mobilityState='FIRST_DROP_REJOIN';
    expect(old.system.applyAreaDamage(
      new Vec3(0,.68,0),1.2,15,Team.A)).toBe(1);
    expect(old.bot.hp).toBe(35);
  });

  it('native area damage independently removes a lethally struck CPU once', () => {
    const { system, bot } = fixture(true);
    const hits = system.applyAreaDamage(new Vec3(0, .68, 0), 3, 90, Team.A);
    expect(hits).toBe(1);
    expect(bot.lifeState).toBe('SPLATTED');
    expect(system.stats.cpuSplats).toBe(1);
    expect(system.stats.humanCpuDirectSplats).toBe(0);
    expect(system.applyAreaDamage(new Vec3(0, .68, 0), 3, 90, Team.A))
      .toBe(0);
    expect(system.stats.cpuSplats).toBe(1);
  });

  it('a real canopy guard absorbs the shot without HP loss or splat', () => {
    const { system, bot, shot } = fixture(true);
    bot.weaponId = 'canopy-guard';
    bot.weaponGuarding = true;
    bot.weaponGuardHp = 100;
    bot.weaponGuardBreakSeconds = 0;
    const guardHit = system.applyProjectileHit(
      { ...shot, guarded: true }, 40, 'HUMAN'
    );
    expect(guardHit?.shieldAbsorbed).toBe(true);
    expect(guardHit?.realHpLoss).toBe(0);
    expect(bot.hp).toBe(50);
    expect(bot.lifeState).toBe('ACTIVE');
    expect(system.stats.cpuSplats).toBe(0);
    expect(system.stats.cpuWeaponGuardBlocks).toBe(1);
  });

  it('genuine SOURCE HUMAN bomb uses the real CPU capsule at blast boundary',()=>{
    const profile=subWeaponProfile('pulse-bomb');
    expect(profile.outerDamage).toBeGreaterThan(0);
    const fireRealExplosion=(sourceEnabled:boolean)=>{
      const {system,bot}=fixture(true);
      bot.hp=100;
      const bomb:any={
        active:true,team:Team.A,
        // The physical CPU capsule reaches .29m beyond its central
        // axis: this real blast overlaps by .17m, but an old point
        // sample at the CPU center lies OUTSIDE the true blast radius.
        position:new Vec3(profile.outerDamageRadiusMeters+.12,.68,0)
      };
      const sub:any=Object.create(SubWeaponSystem.prototype);
      sub.nativeSourceHumanSubBodyContactEnabled=false;
      if(sourceEnabled)sub.enableNativeSourceHumanSubBodyContact();
      sub.cpuAgents=system;
      sub.combatTargets={applyAreaDamage:vi.fn()};
      sub.physics={castStageSegment:vi.fn(()=>null)};
      sub.paintExplosion=vi.fn();
      sub.feedback={subBurst:vi.fn()};
      sub.stats={playerSubExplosions:0};
      sub.deactivate=vi.fn();
      sub.explode(bomb,profile,'CONTACT_IMPACT');
      return {sub,system,bot,bomb};
    };
    const legacy=fireRealExplosion(false);
    expect(legacy.bot.hp).toBe(100);
    expect(legacy.system.stats.cpuCombatHits).toBe(0);
    const real=fireRealExplosion(true);
    expect(real.bot.hp).toBe(100-profile.outerDamage);
    expect(real.system.stats.cpuCombatHits).toBe(1);
    expect(real.bot.lifeState).toBe('ACTIVE');
    expect(real.sub.stats.playerSubExplosions).toBe(1);
    expect(real.sub.deactivate).toHaveBeenCalledWith(real.bomb);
    expect(real.sub.paintExplosion).toHaveBeenCalledOnce();
    expect(real.sub.combatTargets.applyAreaDamage).toHaveBeenCalled();
  });

  it('genuine SOURCE HUMAN inner bomb blast also uses existing physical CPU capsule',()=>{
    const profile=subWeaponProfile('pulse-bomb');
    expect(profile.innerExtraDamage).toBeGreaterThan(0);
    const {system,bot}=fixture(true);
    bot.hp=100;
    const real:any=Object.create(SubWeaponSystem.prototype);
    real.nativeSourceHumanSubBodyContactEnabled=false;
    real.enableNativeSourceHumanSubBodyContact();
    real.cpuAgents=system;
    real.combatTargets={applyAreaDamage:vi.fn()};
    real.physics={castStageSegment:vi.fn(()=>null)};
    real.paintExplosion=vi.fn();
    real.feedback={subBurst:vi.fn()};
    real.stats={playerSubExplosions:0};
    real.deactivate=vi.fn();
    // A capsule-side contact just inside INNER blast radius, while
    // the CPU center lies outside that smaller radius.
    const point=new Vec3(profile.innerDamageRadiusMeters+.12,.68,0);
    const bomb:any={team:Team.A,position:point,active:true};
    real.explode(bomb,profile,'CONTACT_IMPACT');
    expect(bot.hp).toBe(0);
    expect(bot.lifeState).toBe('SPLATTED');
    expect(system.stats.cpuSplats).toBe(1);
    expect(system.stats.humanCpuDirectSplats).toBe(0);
    expect(real.stats.playerSubExplosions).toBe(1);
    expect(real.deactivate).toHaveBeenCalledOnce();
  });

  it('true SOURCE human SUB hits a living real CPU before original cover, but not through it or in T20',()=>{
    // Exercise the existing production 60Hz bomb flight method without
    // manufacturing stage surfaces, enemy actors or fake damage events.
    const bomb:any={
      active:true,landed:false,subId:'pulse-bomb',team:Team.A,
      position:new Vec3(0,2,0),previousPosition:new Vec3(),
      velocity:new Vec3(120,0,0),ttl:2,fuseSeconds:.5,
      entity:{setPosition:vi.fn()}
    };
    const stageHit={
      distance:1,point:new Vec3(1,2,0),solidId:'REGISTERED_SOURCE_WALL'
    };
    const enemyHit={
      botId:'B1',distance:.5,point:new Vec3(.5,2,0),guarded:false
    };
    const sub:any=Object.create(SubWeaponSystem.prototype);
    sub.bombs=[bomb];
    sub.delta=new Vec3();
    sub.physics={castStageSegment:vi.fn(()=>stageHit)};
    sub.cpuAgents={findNearestCombatHit:vi.fn(()=>enemyHit)};
    sub.findNearestSurfaceHit=vi.fn(()=>null);
    sub.onContact=vi.fn();
    const flight=()=>{
      bomb.active=true;bomb.landed=false;bomb.ttl=2;
      bomb.position.set(0,2,0);bomb.velocity.set(120,0,0);
      sub.onContact.mockClear();
      sub.fixedUpdate(1/60);
    };
    // Frozen T20 never acquires unapproved actor collision.
    flight();
    expect(sub.cpuAgents.findNearestCombatHit).not.toHaveBeenCalled();
    expect(sub.onContact).toHaveBeenCalledWith(
      bomb,subWeaponProfile('pulse-bomb'),stageHit.point,
      'RAPIER_STAGE_SOLID',stageHit.solidId);
    sub.enableNativeSourceHumanSubBodyContact();
    flight();
    expect(sub.onContact).toHaveBeenCalledWith(
      bomb,subWeaponProfile('pulse-bomb'),enemyHit.point,
      'NATIVE_SOURCE_CPU_BODY','B1');
    // The same genuine 25-solid cover still protects the opponent.
    sub.cpuAgents.findNearestCombatHit.mockReturnValue({
      ...enemyHit,distance:1.4,point:new Vec3(1.4,2,0)});
    flight();
    expect(sub.onContact).toHaveBeenCalledWith(
      bomb,subWeaponProfile('pulse-bomb'),stageHit.point,
      'RAPIER_STAGE_SOLID',stageHit.solidId);
    // Existing closer original paintable surface stays authoritative.
    sub.cpuAgents.findNearestCombatHit.mockReturnValue(enemyHit);
    const paintHit={distance:.2,worldPoint:new Vec3(.2,2,0),
      surface:{id:'REGISTERED_SOURCE_PAINT'}};
    sub.findNearestSurfaceHit.mockReturnValue(paintHit);
    flight();
    expect(sub.onContact).toHaveBeenCalledWith(
      bomb,subWeaponProfile('pulse-bomb'),paintHit.worldPoint,
      'PAINT_SURFACE_SEGMENT','REGISTERED_SOURCE_PAINT');
  });
  it('SOURCE HUMAN/CPU SUB body collision cannot pass a nearer original Rapier blocker',()=>{
    // A different SOURCE paint plane 5cm BEHIND a registered Rapier
    // solid must not intercept thrown bombs or damage an actor behind it.
    // A plane on the SAME backing may still use the genuine 6cm tolerance.
    const stageHit={distance:.48,point:new Vec3(.48,2,0),solidId:'SOURCE_WALL'};
    const paintHit={distance:.53,worldPoint:new Vec3(.53,2,0),
      surface:{id:'SOURCE_PAINT'}};
    const actorHit={botId:'B1',distance:.49,
      point:new Vec3(.49,2,0),guarded:false};
    const makeBomb=()=>({
      active:true,landed:false,subId:'pulse-bomb',team:Team.A,
      actorId:'A1',position:new Vec3(0,2,0),previousPosition:new Vec3(),
      velocity:new Vec3(120,0,0),ttl:2,fuseSeconds:.5,
      entity:{setPosition:vi.fn()}
    });
    const human:any=Object.create(SubWeaponSystem.prototype);
    human.bombs=[makeBomb()];human.delta=new Vec3();
    human.physics={castStageSegment:vi.fn(()=>stageHit)};
    human.cpuAgents={findNearestCombatHit:vi.fn(()=>actorHit)};
    human.findNearestSurfaceHit=vi.fn(()=>paintHit);
    human.onContact=vi.fn();
    human.enableNativeSourceHumanSubBodyContact();
    human.fixedUpdate(1/60);
    expect(human.cpuAgents.findNearestCombatHit).toHaveBeenCalledOnce();
    // The old 6cm paint bias may not cross a DIFFERENT Rapier wall.
    // Physical original wall is now the only permitted contact here.
    expect(human.onContact).toHaveBeenCalledWith(
      human.bombs[0],subWeaponProfile('pulse-bomb'),stageHit.point,
      'RAPIER_STAGE_SOLID',stageHit.solidId);

    const cpu:any=Object.create(CpuKitSystem.prototype);
    cpu.bombs=[makeBomb()];cpu.delta=new Vec3();
    cpu.nativeOriginalSourceCombatantSubContactEnabled=true;
    cpu.physics={castStageSegment:vi.fn(()=>stageHit)};
    cpu.cpuAgents={findNearestCombatHit:vi.fn(()=>actorHit)};
    cpu.projectiles={findNativeSourceHumanPhysicalHit:vi.fn(()=>null)};
    cpu.findNearestSurfaceHit=vi.fn(()=>paintHit);
    cpu.onBombContact=vi.fn();
    cpu.updateBombs(1/60);
    expect(cpu.cpuAgents.findNearestCombatHit).toHaveBeenCalledOnce();
    expect(cpu.onBombContact).toHaveBeenCalledWith(
      cpu.bombs[0],subWeaponProfile('pulse-bomb'),stageHit.point);
  });

  it('SOURCE HUMAN and CPU CHARGER rays cannot damage an actor behind near-coplanar real cover',()=>{
    const stageHit={distance:.48,point:new Vec3(.48,2,0),solidId:'SOURCE_WALL'};
    const paintHit={distance:.53,worldPoint:new Vec3(.53,2,0),
      surface:{id:'SOURCE_PAINT'}};
    const actorHit={botId:'B1',distance:.49,
      point:new Vec3(.49,2,0),guarded:false};
    const ray:any=Object.create(ProjectileSystem.prototype);
    ray.nativeSourceHumanPhysicalMode=()=> 'HUMAN';
    ray.findNearestSurfaceHit=vi.fn(()=>paintHit);
    ray.physics={castStageSegment:vi.fn(()=>stageHit)};
    ray.combatTargets={findNearestHit:vi.fn(()=>null)};
    ray.cpuAgents={findNearestCombatHit:vi.fn(()=>actorHit),
      applyProjectileHit:vi.fn()};
    const result=ray.resolveDirectRay(new Vec3(0,2,0),
      new Vec3(1,0,0),2,Team.A,100);
    expect(result.hitCombat).toBe(false);
    expect(ray.cpuAgents.applyProjectileHit).not.toHaveBeenCalled();

    // The same source-ordering issue also affected CPU CHARGER->real HUMAN.
    const cpuRay:any=Object.create(ProjectileSystem.prototype);
    cpuRay.nativeSourceHumanPhysicalMode=()=> 'HUMAN';
    cpuRay.findNearestSurfaceHit=vi.fn(()=>paintHit);
    cpuRay.physics={castStageSegment:vi.fn(()=>stageHit)};
    cpuRay.cpuAgents={findNearestCombatHit:vi.fn(()=>null)};
    cpuRay.findNativeSourceHumanPhysicalHit=vi.fn(()=>
      ({distance:.49,point:new Vec3(.49,2,0)}));
    cpuRay.resources={currentHp:100,applyDamage:vi.fn()};
    cpuRay.feedback={beam:vi.fn()};
    cpuRay.enqueueChargerLine=vi.fn();
    cpuRay.stats={cpuPlayerHits:0};
    const cpuRequest:any={
      sourceId:'A1',team:Team.A,origin:new Vec3(0,2,0),
      target:new Vec3(3,2,0),charge:1
    };
    cpuRay.fireCpuChargerRay(cpuRequest,weaponProfile('rail-charger'),
      Team.B,new Vec3(.49,2,0),true,false,new Vec3(1,0,0));
    expect(cpuRay.resources.applyDamage).not.toHaveBeenCalled();
    expect(cpuRay.feedback.beam).toHaveBeenCalledOnce();
  });

});


  it('real SOURCE A3 SLOSHER in-flight ink cannot project through registered Rapier cover',()=>{
    const projectile:any=Object.create(ProjectileSystem.prototype);
    projectile.nativeSourceHumanPhysicalMode=()=> 'HUMAN';
    const midair=new Vec3(0,1,0);
    const makeSurface=(id:string,height:number)=>({
      id,baseFlags:SurfaceFlags.Paintable,
      widthMeters:1,heightMeters:1,
      widthCells:1,heightCells:1,cellSize:1,
      flagsGrid:new Uint16Array([SurfaceFlags.Paintable]),
      isCellActive:vi.fn(()=>true),index:vi.fn(()=>0),
      projectWorldPoint:vi.fn(()=>({
        inside:true,planeDistance:1-height,u:0,v:0
      })),
      localToWorld:vi.fn(()=>new Vec3(0,height,0)),
      uAxis:new Vec3(1,0,0),vAxis:new Vec3(0,0,1)
    });
    const hidden=makeSurface('HIDDEN_FLOOR',.8);
    const visible=makeSurface('VISIBLE_FLOOR',.5);
    projectile.surfaces=[hidden,visible];
    projectile.physics={castStageSegment:vi.fn((_a:Vec3,b:Vec3)=>{
      // The nearest projected face is behind a real solid at 5cm,
      // whereas the next ORIGINAL paintable face is unobstructed.
      return b.y===.8?{distance:.05,solidId:'SOURCE_WALL'}:null;
    })};
    projectile.coordinator={enqueue:vi.fn()};
    const stamp=(mode:PaintEventType)=>
      projectile.paintWorldStamp(Team.A,midair,.4,.3,
        new Vec3(0,-1,0),1.7,mode,PaintSource.Cpu,'A3');
    expect(stamp(PaintEventType.MidDroplet)).toBe(true);
    expect(projectile.coordinator.enqueue).toHaveBeenCalledOnce();
    expect(projectile.coordinator.enqueue.mock.calls[0]![0])
      .toMatchObject({
        surfaceId:'VISIBLE_FLOOR',source:PaintSource.Cpu,
        actorId:'A3',type:PaintEventType.MidDroplet
      });
    expect(projectile.physics.castStageSegment).toHaveBeenCalledTimes(2);
    // The old projected-ranking path stays frozen for non-SOURCE:
    // a legacy stamp does not acquire this new collision veto.
    projectile.nativeSourceHumanPhysicalMode=null;
    projectile.coordinator.enqueue.mockClear();
    projectile.physics.castStageSegment.mockClear();
    expect(stamp(PaintEventType.MidDroplet)).toBe(true);
    expect(projectile.coordinator.enqueue.mock.calls[0]![0].surfaceId)
      .toBe('HIDDEN_FLOOR');
    expect(projectile.physics.castStageSegment).not.toHaveBeenCalled();
  });

  it('real SOURCE in-flight paint fails closed if all nearby faces are physically covered',()=>{
    const projectile:any=Object.create(ProjectileSystem.prototype);
    projectile.nativeSourceHumanPhysicalMode=()=> 'SQUID';
    projectile.surfaces=[{
      id:'BEHIND_ORIGINAL_WALL',baseFlags:SurfaceFlags.Paintable,
      widthMeters:1,heightMeters:1,
      widthCells:1,heightCells:1,cellSize:1,
      flagsGrid:new Uint16Array([SurfaceFlags.Paintable]),
      isCellActive:vi.fn(()=>true),index:vi.fn(()=>0),
      projectWorldPoint:vi.fn(()=>({
        inside:true,planeDistance:.4,u:0,v:0
      })),
      localToWorld:vi.fn(()=>new Vec3(0,.6,0)),
      uAxis:new Vec3(1,0,0),vAxis:new Vec3(0,0,1)
    }];
    projectile.physics={castStageSegment:vi.fn(()=>({
      distance:.1,solidId:'REGISTERED_SOURCE_WALL'
    }))};
    projectile.coordinator={enqueue:vi.fn()};
    const stamp=()=>projectile.paintWorldStamp(
      Team.B,new Vec3(0,1,0),.3,.3,new Vec3(0,-1,0),1.7,
      PaintEventType.MidDroplet,PaintSource.Cpu,'A3');
    expect(stamp()).toBe(false);
    expect(projectile.coordinator.enqueue).not.toHaveBeenCalled();
    // This is flight-specific: an ordinary, already-collision-resolved
    // impact retains its existing PaintCoordinator/ownerGrid behavior.
    expect(projectile.paintWorldStamp(
      Team.B,new Vec3(0,1,0),.3,.3,new Vec3(0,-1,0),1.7,
      PaintEventType.Impact,PaintSource.Cpu,'A3')).toBe(true);
    expect(projectile.physics.castStageSegment).toHaveBeenCalledOnce();
    expect(projectile.coordinator.enqueue).toHaveBeenCalledOnce();
    projectile.coordinator.enqueue.mockClear();
    projectile.surfaces[0].projectWorldPoint.mockReturnValue({
      inside:true,planeDistance:NaN,u:0,v:0
    });
    expect(stamp()).toBe(false);
    expect(projectile.coordinator.enqueue).not.toHaveBeenCalled();
    expect(projectile.physics.castStageSegment).toHaveBeenCalledOnce();
  });

describe('SOURCE real CPU respawn executes on native tick 150',()=>{
 function fullCpuTickFixture(nativeSource:boolean){
  const cpu:any=Object.create(CpuAgentSystem.prototype);
  const bot:any={id:'B1',lifeState:'SPLATTED',
   respawnRemainingSeconds:GAME_CONFIG.match.respawnSeconds,
   position:new Vec3(0,0,0)};
  cpu.bots=[bot];
  cpu.f3dSourceGoals=nativeSource?{}:null;
  cpu.sourceNativeMotionTick=0;
  cpu.phase14qHumanCrowd=null;
  cpu.phase14qGroundCollision=null;
  // This fixture runs the real fixedUpdate countdown without an actual
  // Recast world. Navigation still advances once each native SOURCE tick.
  cpu.navigation={fixedUpdate:vi.fn()};
  cpu.b212NativeLeadEnabled=false;
  cpu.b181OriginalCombatStageRay=null;
  cpu.f4ResearchCombatStageRay=null;
  cpu.b181NativeFrame=0;
  cpu.b212PreviousHuman=null;
  cpu.f4ShadowGroundedThisTick=new Set();
  cpu.syncStats=vi.fn();
  cpu.b234ObserveRealCpu=vi.fn();
  cpu.respawnBot=vi.fn(()=>{bot.lifeState='ACTIVE'});
  const tick=()=>cpu.fixedUpdate(1/60,true,Team.A,new Vec3(),false);
  return {cpu,bot,tick};
 }
 it('actual CPU fixedUpdate keeps CPU splatted through 149 and restores exactly at 150',()=>{
  const x=fullCpuTickFixture(true);
  for(let tick=1;tick<150;tick++){
   x.tick();
   expect(x.bot.lifeState).toBe('SPLATTED');
   expect(x.cpu.respawnBot).not.toHaveBeenCalled();
  }
  x.tick();
  expect(x.cpu.respawnBot).toHaveBeenCalledOnce();
  expect(x.bot.lifeState).toBe('ACTIVE');
  expect(x.bot.respawnRemainingSeconds).toBeLessThan(1e-9);
 });
 it('historical non-SOURCE countdown is not implicitly retimed',()=>{
  const x=fullCpuTickFixture(false);
  for(let tick=0;tick<150;tick++)x.tick();
  expect(x.cpu.respawnBot).not.toHaveBeenCalled();
  expect(x.bot.respawnRemainingSeconds).toBeGreaterThan(0);
  x.tick();
  expect(x.cpu.respawnBot).toHaveBeenCalledOnce();
 });
});


describe('selected SOURCE B1 per-actor main-shot evidence',()=>{
 it('distinguishes an actual insufficient-ink rejection from a real projectile request',()=>{
  const {system,bot}=fixture(true);
  bot.weaponId='pulse-sprayer';bot.ink=0;
  bot.fireRemaining=0;bot.position.set(0,3,0);
  system.phase14qF2RecoverableSteps=true;
  system.b215SelectedBattlePaintPacing=true;
  system.b215RealWeaponCooldownPaintScansDeferred=0;
  system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
  const before=bot.position.clone();
  const accepted=system.queueCpuWeaponRequest(bot,new Vec3(2,3,0),
   0,'PROJECTILE',undefined,true);
  expect(accepted).toBe(false);
  expect(system.pendingShots).toHaveLength(0);
  expect(bot.position.equals(before)).toBe(true);
  expect(bot.ink).toBe(0);
  expect(system.b215RealSourceBattlePaintPacingSnapshot().byActor.B1)
   .toMatchObject({
    weaponId:'pulse-sprayer',
    insufficientInkMainShotAttempts:1,backfillStageSightVetoes:0,
    weaponReadyPaintChecks:0,approvedPaintAimChecks:0,
    noApprovedPaintAimChecks:0
   });
 });
});

describe('selected SOURCE real weapon-ready no-aim drought',()=>{
 it('keeps the bounded dense fallback disabled until P2 120 genuine missed aims',()=>{
  const {system,bot}=fixture(true);
  bot.position.set(0,3,0);bot.hp=100;bot.ink=100;
  bot.weaponId='pulse-sprayer';bot.fireRemaining=0;
  bot.weaponChargeSeconds=0;bot.weaponBurstShotsRemaining=0;
  system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
  system.b215SelectedBattlePaintPacing=true;
  system.phase14qF2RecoverableSteps=true;
  system.phase14qGroundCollision={sourceFootSupport:()=>null};
  system.b64InkAngleSweepEnabled=true;
  system.qaTurfShotCooldown=new Map([['B1',0]]);
  system.selectedSourcePaintSaturation=new Map();
  system.selectedSourceEmptyAimStreak=new Map();
  system.selectedSourceDenseSearches=0;
  system.selectedSourceDenseApprovedAims=0;
  system.chooseB64SourceLateralInkTarget=vi.fn(()=>null);
  system.chooseOriginalSourceTurfTarget=vi.fn(()=>null);
  system.chooseCombatTarget=vi.fn(()=>null);
  system.updateCpuWeaponFacing=vi.fn();
  system.cpuTargetInRange=vi.fn(()=>true);
  system.queueCpuWeaponRequest=vi.fn(()=>true);
  system.recordQaSourceTurfShot=vi.fn();
  const approved=new Vec3(1,3,0);
  const search=vi.fn((_:unknown,physical:boolean,dense:boolean)=>
   physical&&dense?approved:null);
  system.chooseB216ActualOriginalPaintBackfill=search;
  for(let n=0;n<120;n++){
   bot.fireRemaining=0;
   system.updateCpuWeapon(bot,1/60,Team.A,new Vec3(),true);
  }
  expect(search.mock.calls.some(args=>args[2]===true)).toBe(false);
  expect(system.queueCpuWeaponRequest).not.toHaveBeenCalled();
  system.p2OuterOriginalBackfill=true;
  for(let n=0;n<119;n++){
   bot.fireRemaining=0;
   system.updateCpuWeapon(bot,1/60,Team.A,new Vec3(),true);
  }
  expect(search.mock.calls.some(args=>args[2]===true)).toBe(false);
  bot.fireRemaining=0;
  system.updateCpuWeapon(bot,1/60,Team.A,new Vec3(),true);
  expect(search.mock.calls.filter(args=>args[2]===true)).toHaveLength(1);
  expect(system.queueCpuWeaponRequest).toHaveBeenCalledWith(
   bot,approved,0,'PROJECTILE',undefined,true);
  expect(system.b215RealSourceBattlePaintPacingSnapshot().byActor.B1)
   .toMatchObject({insufficientInkMainShotAttempts:0,
    approvedPaintAimChecks:1,noApprovedPaintAimChecks:239});
  expect(system.selectedSourceEmptyAimStreak.has('B1')).toBe(false);
 });
});
describe('selected SOURCE 180s impact-feedback patrol ink continuation',()=>{
 it('prefers independently certified physical-foot paint after eight actual unchanged ORIGINAL impacts only',()=>{
  const {system,bot}=fixture(true);
  bot.position.set(0,3,0);bot.hp=100;bot.ink=100;
  bot.weaponId='pulse-sprayer';
  bot.weaponFacing=new Vec3(1,0,0);
  bot.fireRemaining=0;bot.weaponBurstCooldown=0;
  bot.weaponRollPaintCooldown=0;bot.weaponGuardBreakSeconds=0;
  bot.weaponGuardHp=100;bot.weaponGuarding=false;
  bot.weaponChargeSeconds=0;bot.weaponBurstShotsRemaining=0;
  system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
  system.b215SelectedBattlePaintPacing=true;
  system.phase14qF2RecoverableSteps=true;
  system.phase14qGroundCollision={sourceFootSupport:()=>null};
  system.b64InkAngleSweepEnabled=true;
  system.b216SourceStageAimValidated=vi.fn(()=>true);
  system.selectedSourcePaintSaturation=new Map();
  system.qaTurfShotCooldown=new Map([['B1',0]]);
  system.qaTurfShotsByActor=new Map();
  const oldPatrolAim=new Vec3(3,3,0),newFootAim=new Vec3(0,3,1.7);
  system.chooseB64SourceLateralInkTarget=vi.fn(()=>oldPatrolAim);
  system.chooseB216ActualOriginalPaintBackfill=vi.fn(
   ():Vec3|null=>newFootAim);
  system.chooseOriginalSourceTurfTarget=vi.fn(()=>null);
  system.chooseCombatTarget=vi.fn(()=>null);
  system.updateCpuWeaponFacing=vi.fn();
  // This isolated test exercises POST-RASTER AIM ordering. Weapon-range
  // correctness is covered by the existing real B216/W9 integration.
  system.cpuTargetInRange=vi.fn(()=>true);
  system.queueCpuWeaponRequest=vi.fn(()=>true);
  system.recordQaSourceTurfShot=vi.fn();
  const fire=()=>{
   // Each comparison represents the next *weapon-ready* native decision;
   // the preceding real main shot correctly set its own cooldown.
   bot.fireRemaining=0;
   system.queueCpuWeaponRequest.mockClear();
   system.chooseB216ActualOriginalPaintBackfill.mockClear();
   system.updateCpuWeapon(bot,1/60,Team.A,new Vec3(),true);
  };
  fire();
  expect(system.queueCpuWeaponRequest.mock.calls[0][1])
   .toEqual(oldPatrolAim);
  expect(system.chooseB216ActualOriginalPaintBackfill)
   .not.toHaveBeenCalled();
  expect(system.b215RealSourceBattlePaintPacingSnapshot().byActor.B1)
   .toMatchObject({weaponReadyPaintChecks:1,
    approvedPaintAimChecks:1,noApprovedPaintAimChecks:0,
    checksWithoutNativeGoal:1,originalStageSightVetoes:0,
    weaponId:'pulse-sprayer'});
  for(let n=0;n<7;n++)
   system.observeSelectedSourceOriginalCpuImpact('B1','ALREADY_TEAM_OWNED');
  fire();
  expect(system.queueCpuWeaponRequest.mock.calls[0][1])
   .toEqual(oldPatrolAim);
  system.observeSelectedSourceOriginalCpuImpact('B1','NO_ELIGIBLE_CELLS');
  fire();
  expect(system.chooseB216ActualOriginalPaintBackfill)
   .toHaveBeenCalledWith(bot,true);
  expect(system.queueCpuWeaponRequest.mock.calls[0][1])
   .toEqual(newFootAim);
  // When the original-foot angular backfill misses, the LIVE eight-
  // impact saturation (not a synthetic shot) now also checks ACTUAL
  // unpainted grid cells before repeating an already-OWN paint aim.
  const gridCellAim=new Vec3(2.3,3,-1.1);
  system.chooseB216ActualOriginalPaintBackfill.mockReturnValue(null);
  system.chooseB216OriginalUnpaintedGridAim=vi.fn(()=>gridCellAim);
  fire();
  expect(system.chooseB216OriginalUnpaintedGridAim)
   .toHaveBeenCalledWith(bot);
  expect(system.queueCpuWeaponRequest.mock.calls[0][1])
   .toEqual(gridCellAim);
  // Changed ink or actual 1.5m+ CPU travel clears only this actor's
  // plateau bias, without changing movement or inserting an ink event.
  system.observeSelectedSourceOriginalCpuImpact('B1','CHANGED');
  fire();
  expect(system.queueCpuWeaponRequest.mock.calls[0][1])
   .toEqual(oldPatrolAim);
  for(let n=0;n<8;n++)
   system.observeSelectedSourceOriginalCpuImpact('B1','NO_ELIGIBLE_CELLS');
  bot.position.set(1.6,3,0);
  system.observeSelectedSourceOriginalCpuImpact('B1','ALREADY_TEAM_OWNED');
  fire();
  expect(system.queueCpuWeaponRequest.mock.calls[0][1])
   .toEqual(oldPatrolAim);
  system.b215SelectedBattlePaintPacing=false;
  for(let n=0;n<12;n++)
   system.observeSelectedSourceOriginalCpuImpact('B1','ALREADY_TEAM_OWNED');
  expect(system.selectedSourcePaintSaturation.get('B1')?.unchangedImpacts)
   .toBe(1);
 });
 it('does not infer saturation from unknown, nonliving, or unrejoined CPU',()=>{
  const {system,bot}=fixture(true);
  bot.position.set(0,3,0);
  system.selectedSourcePaintSaturation=new Map();
  system.b215SelectedBattlePaintPacing=true;
  system.b216SourceStageAimValidated=vi.fn(()=>true);
  system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
  system.observeSelectedSourceOriginalCpuImpact('UNKNOWN','NO_ELIGIBLE_CELLS');
  system.observeSelectedSourceOriginalCpuImpact('B1','OTHER_ZERO_CHANGE');
  expect(system.selectedSourcePaintSaturation.size).toBe(0);
  system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>false;
  system.observeSelectedSourceOriginalCpuImpact('B1','ALREADY_TEAM_OWNED');
  expect(system.selectedSourcePaintSaturation.size).toBe(0);
  system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
  bot.lifeState='SPLATTED';
  system.observeSelectedSourceOriginalCpuImpact('B1','ALREADY_TEAM_OWNED');
  expect(system.selectedSourcePaintSaturation.size).toBe(0);
 });
});


describe('F3 native registered-source turf weapon coverage',()=>{
  it('five previously idle CPU classes select paid real-class weapons without fabricating any enemy or moving an actor',()=>{
    const cases=[
      ['metro-roller','ROLLER_FLICK'],
      ['dash-brush','BRUSH_SWIPE'],
      ['canopy-guard','BRELLA_BURST'],
      ['chord-stringer','STRINGER_RELEASE'],
      ['ink-saber','SPLATANA_RELEASE']
    ] as const;
    expect(WEAPON_ORDER).toHaveLength(12);
    for(const [kit,expected] of cases){
      const {system,bot}=fixture(true);
      bot.weaponId=kit;bot.hp=100;bot.ink=100;
      bot.position=new Vec3(0,3.1,48);
      bot.weaponFacing=new Vec3(0,0,1);
      bot.weaponChargeSeconds=0;bot.weaponBurstShotsRemaining=0;
      bot.weaponBurstCooldown=0;bot.weaponRollPaintCooldown=0;
      bot.weaponGuardBreakSeconds=0;bot.weaponGuardHp=100;
      bot.weaponGuarding=false;bot.fireRemaining=0;
      bot.agent={};
      system.phase14qF2RecoverableSteps=true;
      system.phase14qGroundCollision={};
      system.b64InkAngleSweepEnabled=false;
      system.b215SelectedBattlePaintPacing=false;
      system.p2OuterOriginalBackfill=false;
      system.qaTurfShotCooldown=new Map();
      system.stats.cpuSourceTurfShots=0;
      system.stats.cpuShots=0;
      system.chooseCombatTarget=vi.fn(()=>null);
      // The original floor candidate and line-of-fire checks are
      // separately exercised by B216; this tests actual CPU class dispatch.
      const floor=new Vec3(0,3.1,49.7);
      system.chooseOriginalSourceTurfTarget=vi.fn(()=>floor);
      system.queueCpuWeaponRequest=vi.fn(()=>true);
      const before=bot.position.clone();
      const frames=kit==='chord-stringer'||kit==='ink-saber'?75:1;
      for(let i=0;i<frames;i++)
       system.updateCpuWeapon(bot,1/60,Team.A,new Vec3(0,3.1,56),false);
      expect(system.chooseOriginalSourceTurfTarget,
       kit+' should seek real original floor without an enemy').toHaveBeenCalled();
      const calls=system.queueCpuWeaponRequest.mock.calls;
      expect(calls.length,kit+' actual weapon class action').toBeGreaterThan(0);
      expect(calls[0][3],kit).toBe(expected);
      expect(calls[0][1]).toEqual(floor);
      expect(bot.position).toEqual(before);
    }
  });
});

describe('genuine B-side defender reacts to actual close HUMAN source sight',()=>{
 const setup=()=>{
  const {system,bot}=fixture(true);
  bot.position.set(0,3,-40);bot.role='PAINTER';
  bot.weaponId='pulse-sprayer';
  const enemy:any={id:'A1',team:Team.A,position:new Vec3(2,3,-40),
   hp:100,lifeState:'ACTIVE',mobilityState:'GROUND'};
  system.bots.push(enemy);
  system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
  system.b181OriginalCombatStageRay=vi.fn(()=>false);
  system.b181CachedCombat=new Map();system.b181NativeFrame=100;
  system.b181NativeHumanColliderMode='HUMAN';
  system.b181ActualStageRays=0;
  system.b181ActualSourceOcclusions=0;
  system.b181VisibleSelections=0;
  system.b212NativeLeadEnabled=false;
  system.b213SourceCounterfireEnabled=false;
  const human=new Vec3(5,3.68,-40);
  const target=()=>system.chooseCombatTarget(
   bot,Team.A,human,true,1/60,true) as Vec3|null;
  return {system,bot,enemy,human,target};
 };
 it('prioritizes in-reach visible player and never fabricates HP, shot or movement',()=>{
  const {system,bot,enemy,human,target}=setup();
  const pos=bot.position.clone(),opponent=enemy.position.clone();
  expect(target()?.x).toBe(5);
  expect(system.b181OriginalCombatStageRay).toHaveBeenCalled();
  expect(bot.position).toEqual(pos);
  expect(enemy.position).toEqual(opponent);
  expect(system.stats.cpuCombatHits).toBe(0);
  human.x=8;system.b181NativeFrame++;
  expect(target()?.x).toBe(2);
  human.x=5;system.b181NativeFrame++;
  expect(target()?.x).toBe(5);
 });
 it('cannot prefer blocked, off-side or far human; frozen behavior stays nearest',()=>{
  const {system,human,target}=setup();
  system.b181OriginalCombatStageRay=vi.fn((_:unknown,to:{x:number})=>
   to.x===5);
  expect(target()?.x).toBe(2);
  system.b181CachedCombat.clear();
  system.b181OriginalCombatStageRay=vi.fn(()=>false);
  human.z=40;system.b181NativeFrame++;
  expect(target()?.x).toBe(2);
  human.z=-40;human.x=11.8;
  system.b181CachedCombat.clear();system.b181NativeFrame++;
  expect(target()?.x).toBe(2);
  human.x=5;system.b181CachedCombat.clear();
  system.f3dSourceGoals=null;system.b181NativeFrame++;
  expect(target()?.x).toBe(2);
 });
});

describe('genuine SOURCE CPU sight follows the real human collider mode',()=>{
 function nativeSight(){
  const {system,bot}=fixture(true);
  bot.position.set(0,3,0);
  bot.role='SKIRMISHER';bot.weaponId='pulse-sprayer';
  const rays=vi.fn((_:unknown,to:{y:number})=>to.y>=3.9);
  system.b181OriginalCombatStageRay=rays;
  system.b181CachedCombat=new Map();
  system.b181NativeFrame=10;
  system.b181ActualStageRays=0;
  system.b181ActualSourceOcclusions=0;
  system.b181VisibleSelections=0;
  system.b212NativeLeadEnabled=false;
  system.b213SourceCounterfireEnabled=false;
  system.b181NativeHumanColliderMode='HUMAN';
  const body=new Vec3(5,4.2,0);
  const target=()=>system.chooseCombatTarget(
   bot,Team.A,body,true,1/60,true) as Vec3|null;
  return {system,bot,body,rays,target};
 }
 it('cannot target a covered HUMAN torso but can shoot the authentic lower SQUID hit sphere',()=>{
  const {system,body,rays,target}=nativeSight();
  expect(target()).toBeNull();
  expect(rays).toHaveBeenCalledTimes(3);
  system.b181NativeHumanColliderMode='SQUID';
  system.b181NativeFrame++;
  const aim=target();
  expect(aim).not.toBeNull();
  expect(aim!.x).toBe(body.x);
  expect(aim!.y).toBeCloseTo(
   body.y-(GAME_CONFIG.player.humanColliderHalfHeightMeters+
    GAME_CONFIG.player.humanColliderRadiusMeters-
    GAME_CONFIG.player.squidColliderRadiusMeters),6);
  expect(aim!.y).toBeLessThan(3.9);
  // This is only a real visible aiming point; not a fabricated HP hit.
  expect(system.stats.humanCpuDirectHits).toBe(0);
  expect(system.stats.cpuCombatHits).toBe(0);
 });
 it('drops cached SQUID sight when native collider returns to HUMAN behind cover',()=>{
  const {system,body,target}=nativeSight();
  system.b181NativeHumanColliderMode='SQUID';
  expect(target()?.y).toBeLessThan(3.9);
  system.b181NativeHumanColliderMode='HUMAN';
  system.b181NativeFrame++;
  expect(target()).toBeNull();
  expect(body.y).toBe(4.2);
 });
});

describe('F4 nearby turf fallback uses actual adjacent backed cells',()=>{
 const setup=(backed=true,covered=false,other=false,playable=true)=>{
  const {system,bot}=fixture(true);
  system.f4WholeNavigation=true;system.f4PlayableTactics=playable;
  system.b181NativeFrame=0;system.f4FloorAimMissTick=new Map();
  system.f4RoundRemaining=60;
  bot.hp=100;bot.ink=100;bot.fireRemaining=0;
  bot.weaponId='needle-smg';
  system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
  system.phase14qGroundCollision.sourceFootSupport=()=>({point:bot.position.clone()});
  system.f4ResearchCombatStageRay=vi.fn(()=>covered);
  const angle=Math.PI/32;
  const probe=new Vec3(1.7*Math.cos(angle),0,1.7*Math.sin(angle));
  const floor=new PaintSurface('F4ProvisionalFloor:adjacent-turf',probe.clone(),
   new Vec3(1,0,0),new Vec3(0,0,-1),1.5,1.5,.125,
   SurfaceFlags.Paintable|SurfaceFlags.Floor,4);
  floor.ownerGrid.fill(Team.B);
  const projected=floor.projectWorldPoint(probe);
  const x=Math.floor(projected.u/floor.cellSize)+3,y=Math.floor(projected.v/floor.cellSize);
  const u=(x+.5)*floor.cellSize,v=(y+.5)*floor.cellSize;
  const target=floor.localToWorld(u,v);
  floor.ownerGrid[floor.index(x,y)]=Team.A;
  const ink=new GameplayInkSystem();
  ink.setPhysicalPaintBacking((surface,su,sv)=>backed||surface!==floor||
   Math.floor(su/floor.cellSize)!==x||Math.floor(sv/floor.cellSize)!==y);
  ink.registerSurface(floor);
  let direct:Vec3|null=null;
  if(other){
   direct=new Vec3(1.7*Math.cos(angle+Math.PI),0,1.7*Math.sin(angle+Math.PI));
   const directFloor=new PaintSurface('F4ProvisionalFloor:direct-turf',direct,
    new Vec3(1,0,0),new Vec3(0,0,-1),.5,.5,.125,
    SurfaceFlags.Paintable|SurfaceFlags.Floor,4);
   directFloor.ownerGrid.fill(Team.Neutral);ink.registerSurface(directFloor);
  }
  system.gameplayInk=ink;
  const choose=()=>system.chooseF4NearbyTurfTarget(bot,weaponProfile(bot.weaponId,true));
  return {system,bot,floor,target,direct,choose};
 };
 it('selects an actual backed enemy neighbor beside a fully owned ring sample',()=>{
  const {system,bot,floor,target,choose}=setup();
  const before=floor.ownerGrid.slice(),foot=bot.position.clone();
  expect(choose()?.distance(target)).toBeLessThan(1e-6);
  expect(system.pendingShots).toHaveLength(0);
  expect(bot.position).toEqual(foot);
  expect(bot.ink).toBe(100);
  expect(floor.ownerGrid).toEqual(before);
 });
 it('rejects an adjacent cell with no physical backing',()=>{
  const {system,bot,choose}=setup(false);
  expect(choose()).toBeNull();
  expect(system.f4FloorAimMissTick.get(bot.id)).toBe(0);
 });
 it('does not authorize an adjacent target through real stage cover',()=>{
  const {system,choose}=setup(true,true);
  expect(choose()).toBeNull();
  expect(system.f4ResearchCombatStageRay).toHaveBeenCalled();
 });
 it('keeps a direct valid sample ahead of adjacent fallback',()=>{
  const {direct,choose}=setup(true,false,true);
  expect(choose()?.distance(direct!)).toBeLessThan(1e-6);
 });
 it('separates same-tick paid teammate paint only when another legal cell is available',()=>{
  const {system,bot,direct,target,choose}=setup(true,false,true);
  const ink=system.gameplayInk as GameplayInkSystem;
  const angle=Math.PI/32+Math.PI*1.5;
  const distinct=new Vec3(1.7*Math.cos(angle),0,1.7*Math.sin(angle));
  const floor=new PaintSurface('F4ProvisionalFloor:separate',distinct,
   new Vec3(1,0,0),new Vec3(0,0,-1),.5,.5,.125,
   SurfaceFlags.Paintable|SurfaceFlags.Floor,4);
  ink.registerSurface(floor);
  const first=choose()!;
  expect(first.distance(direct!)).toBeLessThan(1e-6);
  const ally={...bot,id:'B2',ink:0,inkRecoveryLockSeconds:0,position:new Vec3(.5,0,0)};
  system.bots.push(ally);
  system.phase14qF2RecoverableSteps=true;
  system.stats.cpuShots=0;
  system.qaTurfShotCooldown=new Map();
  const pay=(aim=first)=>system.queueCpuWeaponRequest(ally,aim,0,'PROJECTILE',undefined,true);
  expect(pay()).toBe(false); // no paid projectile, no claim.
  expect(choose()?.distance(first)).toBeLessThan(1e-6);
  ally.ink=100;
  expect(pay()).toBe(true);
  expect(system.pendingShots).toHaveLength(1);
  const expectedPaidInk=ally.ink;
  expect(choose()?.distance(distinct)).toBeLessThan(1e-6);
  expect(bot.ink).toBe(100);
  expect(ally.ink).toBe(expectedPaidInk);
  expect(floor.ownerGrid.every(owner=>owner===Team.Neutral)).toBe(true);
  // Another physical floor at the same x/z must not claim this floor.
  system.pendingShots[0].target=first.clone().add(new Vec3(0,1.75,0));
  expect(choose()?.distance(first)).toBeLessThan(1e-6);
  system.pendingShots[0].target=first;
  system.pendingShots[0].sourceFloorPaint=undefined;
  expect(choose()?.distance(first)).toBeLessThan(1e-6);
  system.pendingShots[0].sourceFloorPaint=true;
  system.pendingShots[0].team=Team.A;
  expect(choose()?.distance(first)).toBeLessThan(1e-6);
  system.pendingShots[0].team=Team.B;
  ally.f4LifeSerial++;
  expect(choose()?.distance(first)).toBeLessThan(1e-6);
  ally.f4LifeSerial--;
  ally.lifeState='SPLATTED';
  expect(choose()?.distance(first)).toBeLessThan(1e-6);
  ally.lifeState='ACTIVE';
  system.f4ResearchCombatStageRay=vi.fn((_:unknown,to:Vec3)=>to.distance(distinct)<.10||to.distance(target)<.10);
  expect(choose()?.distance(first)).toBeLessThan(1e-6); // overlap is better than losing the only clear lane.
 });
 it('checks a distinct physically clear floor lane just outside a crowded six-ray shortlist',async()=>{
  const {system,bot,choose}=setup();
  await RAPIER.init();
  const world=new RAPIER.World({x:0,y:0,z:0});
  try{
   const ink=new GameplayInkSystem();
   world.createCollider(RAPIER.ColliderDesc.cuboid(2.5,.1,2.5).setTranslation(0,-.1,0));
   ink.setPhysicalPaintBacking((floor,u,v)=>{
    const point=floor.localToWorld(u,v);
    const from=new Vec3(point.x,.03,point.z);
    return world.castRay(new RAPIER.Ray(from,new Vec3(0,-1,0)),.06,true)!==null;
   });
   const positions=Array.from({length:7},(_,i)=>{
    const a=Math.PI/32+i*Math.PI/4;
    return new Vec3(1.7*Math.cos(a),0,1.7*Math.sin(a));
   });
   const floors=positions.map((point,i)=>new PaintSurface('F4ProvisionalFloor:shortlist-'+i,
    point,new Vec3(1,0,0),new Vec3(0,0,-1),.625,.625,.125,
    SurfaceFlags.Paintable|SurfaceFlags.Floor,4));
   for(const [i,floor] of floors.entries()){
    floor.ownerGrid.fill(i===6?Team.Neutral:Team.A);
    ink.registerSurface(floor);
   }
   const addObstruction=(i:number)=>{
    const p=positions[i]!;
    world.createCollider(RAPIER.ColliderDesc.ball(.095).setTranslation(
     p.x*.5,GAME_CONFIG.cpu.muzzleHeightMeters*.5,p.z*.5));
   };
   for(let i=1;i<=5;i++)addObstruction(i);
   world.step();
   system.gameplayInk=ink;
   const ray=vi.fn((from:Vec3,to:Vec3)=>{
    const direction=to.clone().sub(from),distance=direction.length();
    const a=new RAPIER.Ray(from,direction.normalize());
    return world.castRay(a,distance,true)!==null;
   });
   system.f4ResearchCombatStageRay=ray;
   const first=choose()!;
   expect(first.distance(positions[0]!)).toBeLessThan(1e-6);
   expect(ray).toHaveBeenCalledTimes(1);
   const ally={...bot,id:'B2',ink:100,inkRecoveryLockSeconds:0,position:new Vec3(.5,0,0)};
   system.bots.push(ally);
   system.phase14qF2RecoverableSteps=true;
   system.stats.cpuShots=0;
   system.qaTurfShotCooldown=new Map();
   expect(system.queueCpuWeaponRequest(ally,first,0,'PROJECTILE',undefined,true)).toBe(true);
   const paidInk=ally.ink;
   const before=floors.map(floor=>floor.ownerGrid.slice());
   ray.mockClear();
   const selected=choose()!;
   expect(selected.distance(positions[6]!)).toBeLessThan(1e-6);
   expect(ray).toHaveBeenCalledTimes(7);
   // The single extra independent probe also helps when cover closes
   // the paid lane after it was queued. It cannot invent a visible overlap.
   const transient=world.createCollider(RAPIER.ColliderDesc.ball(.095).setTranslation(
    first.x*.5,GAME_CONFIG.cpu.muzzleHeightMeters*.5,first.z*.5));
   world.step();
   ray.mockClear();
   expect(choose()?.distance(positions[6]!)).toBeLessThan(1e-6);
   expect(ray).toHaveBeenCalledTimes(7);
   world.removeCollider(transient,true);
   // If the distinct lane is covered too, keep the verified paid-overlap fallback.
   addObstruction(6);
   world.step();
   ray.mockClear();
   expect(choose()!.distance(first)).toBeLessThan(1e-6);
   expect(ray).toHaveBeenCalledTimes(7);
   expect(ally.ink).toBe(paidInk);
   expect(bot.ink).toBe(100);
   expect(system.pendingShots).toHaveLength(1);
   expect(floors.map(floor=>floor.ownerGrid)).toEqual(before);
  }finally{world.free();}
 });
 it('separates allied floor paint across ticks only while a paid native projectile is in flight',async()=>{
  const {system,bot,direct,target,choose}=setup(true,false,true);
  const first=choose()!;
  expect(first.distance(direct!)).toBeLessThan(1e-6);
  const ally={...bot,id:'B2',ink:100,inkRecoveryLockSeconds:0,position:new Vec3(.5,0,0)};
  system.bots.push(ally);
  system.phase14qF2RecoverableSteps=true;
  system.stats.cpuShots=0;
  system.qaTurfShotCooldown=new Map();
  const launcher:any=Object.create(ProjectileSystem.prototype);
  const slot:any={active:false,position:new Vec3(),previousPosition:new Vec3(),velocity:new Vec3(),
   entity:{setLocalScale:vi.fn(),setPosition:vi.fn()}};
  Object.assign(launcher,{
   cpuAgents:system,
   queuedCpuShots:[],slots:[],cpuAimDirection:new Vec3(),
   sourceCpuFairVolleyDispatch:false,
   currentHumanTeam:Team.A,
   f4EnemyProjectileEvidence:{spawned:0,terrain:0,expired:0},
   stats:{projectilePoolDrops:0,projectileImpacts:0},feedback:{shot:vi.fn(),impact:vi.fn()},
   b367NativeFrame:0,f4VisualShotTicks:new Map(),
   physics:{hasF4WholeResearchTrimesh:true,castCharacterFootSupport:()=>null}
  });
  const launch=(floor=true,aim=first)=>{
   expect(system.queueCpuWeaponRequest(ally,aim,0,'PROJECTILE',undefined,floor)).toBe(true);
   system.drainFireRequests((request:CpuFireRequest)=>launcher.queueCpuShot(request));
   launcher.spawnQueuedCpuShots(Team.A,new Vec3(),false,false,new Vec3());
   expect(system.pendingShots).toHaveLength(0);
   expect(launcher.queuedCpuShots).toHaveLength(0);
  };
  launch();
  expect(launcher.stats.projectilePoolDrops).toBe(1);
  expect(ally.ink).toBe(100);
  expect(choose()?.distance(first)).toBeLessThan(1e-6); // unlaunched, refunded.
  launcher.slots.push(slot);
  launch();
  expect(slot.active).toBe(true);
  expect(slot.velocity.lengthSq()).toBeGreaterThan(0);
  expect(ally.ink).toBeLessThan(100);
  const afterPay=ally.ink;
  system.b181NativeFrame++;
  expect(choose()?.distance(target)).toBeLessThan(1e-6); // no pending requests.
  expect(bot.ink).toBe(100);
  expect(ally.ink).toBe(afterPay);
  await RAPIER.init();
  const world=new RAPIER.World({x:0,y:0,z:0});
  try{
   const wall=world.createCollider(RAPIER.ColliderDesc.cuboid(.16,.20,.16).setTranslation(
    target.x*.5,GAME_CONFIG.cpu.muzzleHeightMeters*.5,target.z*.5));
   world.step();
   system.f4ResearchCombatStageRay=(from:Vec3,to:Vec3)=>{
    const delta=to.clone().sub(from),distance=delta.length();
    return world.castRay(new RAPIER.Ray(from,delta.mulScalar(1/distance)),distance,true)!==null;
   };
   expect(choose()?.distance(first)).toBeLessThan(1e-6); // sole legal lane is still used.
   world.removeCollider(wall,false);
   world.step();
   expect(choose()?.distance(target)).toBeLessThan(1e-6);
   // Resolve an early physical impact before the planned floor landing.
   const velocity=slot.velocity.clone().normalize();
   const blocker=slot.position.clone().add(velocity.clone().mulScalar(.4));
   world.createCollider(RAPIER.ColliderDesc.ball(.08).setTranslation(blocker.x,blocker.y,blocker.z));
   world.step();
   const impact=world.castRay(new RAPIER.Ray(slot.position,velocity),.7,true);
   expect(impact).not.toBeNull();
   const hit=slot.position.clone().add(velocity.mulScalar(impact!.timeOfImpact));
   launcher.finishProjectile(slot,hit,null,'ORIGINAL_SOLID');
   expect(slot.active).toBe(false);
   expect(launcher.f4EnemyProjectileEvidence.terrain).toBe(1);
  }finally{world.free();}
  system.f4ResearchCombatStageRay=()=>false;
  expect(choose()?.distance(first)).toBeLessThan(1e-6); // early impact releases claim.
  launch();
  expect(choose()?.distance(target)).toBeLessThan(1e-6);
  launcher.finishProjectile(slot,slot.position.clone(),null,'TTL');
  expect(launcher.f4EnemyProjectileEvidence.expired).toBe(1);
  expect(choose()?.distance(first)).toBeLessThan(1e-6);
  launch(false);
  expect(slot.active).toBe(true);
  expect(choose()?.distance(first)).toBeLessThan(1e-6); // unrelated reuse cannot renew claim.
  launcher.deactivate(slot);
  launch();
  expect(choose()?.distance(target)).toBeLessThan(1e-6);
  ally.f4LifeSerial++;
  expect(choose()?.distance(target)).toBeLessThan(1e-6); // the physical shot remains, not the old bot.
  launcher.deactivate(slot);
  expect(choose()?.distance(first)).toBeLessThan(1e-6);
 });
 it.each(['unpaid','paid','launched','covered','combat','support','other-level','other-cell','stale'] as const)(
  'ordinary paid SOURCE goal paint coordinates with an actual nearby alternative (%s)',async scenario=>{
  const {system,bot,direct,target}=setup(true,false,true);
  await RAPIER.init();
  const world=new RAPIER.World({x:0,y:0,z:0});
  try{
   const primary=direct!;
   world.createCollider(RAPIER.ColliderDesc.cuboid(3.5,.1,3.5).setTranslation(0,-.1,0));
   if(scenario==='covered')world.createCollider(RAPIER.ColliderDesc.ball(.105).setTranslation(
    target.x*.5,GAME_CONFIG.cpu.muzzleHeightMeters*.5,target.z*.5));
   world.step();
   const ink=system.gameplayInk as GameplayInkSystem;
   ink.setPhysicalPaintBacking((surface,u,v)=>{
    const point=surface.localToWorld(u,v);
    return world.castRay(new RAPIER.Ray(new Vec3(point.x,.03,point.z),new Vec3(0,-1,0)),.06,true)!==null;
   });
   system.f4ResearchCombatStageRay=(from:Vec3,to:Vec3)=>{
    const delta=to.clone().sub(from),length=delta.length();
    return world.castRay(new RAPIER.Ray(from,delta.mulScalar(1/length)),length,true)!==null;
   };
   bot.weaponFacing=new Vec3(1,0,0);
   bot.weaponChargeSeconds=0;bot.weaponBurstShotsRemaining=0;bot.weaponBurstCooldown=0;
   bot.weaponRollPaintCooldown=0;bot.weaponGuardBreakSeconds=0;bot.weaponGuardHp=100;
   bot.inkRecoveryLockSeconds=0;
   system.phase14qF2RecoverableSteps=true;
   system.b64InkAngleSweepEnabled=false;system.b215SelectedBattlePaintPacing=false;
   system.p2OuterOriginalBackfill=false;
   system.qaTurfShotCooldown=new Map();system.qaTurfShotsByActor=new Map();
   system.stats.cpuShots=0;system.stats.cpuSourceTurfShots=0;
   system.samplePoint=new Vec3();system.targetPoint=new Vec3();
   system.qaMotionGoals.set(bot.id,primary.clone().mulScalar(2.10/1.7));
   const combat=new Vec3(1,0,1);
   system.chooseCombatTarget=()=>scenario==='combat'?combat:null;
   if(scenario==='support')system.f3dSourceGoals.chooseSourceAllySupportInkTarget=
     (_:string,_2:Vec3,out:Vec3)=>(out.copy(primary),true);
   expect(system.chooseOriginalSourceTurfTarget(bot)!.distance(primary)).toBeLessThan(1e-6);
   const ally={...bot,id:'B2',ink:scenario==='unpaid'?0:100,position:new Vec3(.5,0,0)};
   system.bots.push(ally);
   // A physically different floor level or an actual neighboring cell is
   // not the claimed primary. Only numerical cell-edge noise is tolerated.
   const allyAim=scenario==='other-level'?primary.clone().add(new Vec3(0,1.75,0)):
     scenario==='other-cell'?primary.clone().add(new Vec3(0,0,.03)):primary;
   expect(system.queueCpuWeaponRequest(ally,allyAim,0,'PROJECTILE',undefined,true))
    .toBe(scenario!=='unpaid');
   if(scenario==='stale')ally.f4LifeSerial++;
   if(scenario==='launched'){
    const launcher:any=Object.create(ProjectileSystem.prototype);
    const slot={active:false,ttl:0,position:new Vec3(),previousPosition:new Vec3(),velocity:new Vec3(),
     entity:{setLocalScale:vi.fn(),setPosition:vi.fn()}};
    Object.assign(launcher,{
     cpuAgents:system,queuedCpuShots:[],slots:[slot],cpuAimDirection:new Vec3(),
     sourceCpuFairVolleyDispatch:false,currentHumanTeam:Team.A,
     f4EnemyProjectileEvidence:{spawned:0,terrain:0,expired:0},
     stats:{projectilePoolDrops:0,projectileImpacts:0},feedback:{shot:vi.fn(),impact:vi.fn()},
     b367NativeFrame:0,f4VisualShotTicks:new Map(),
     physics:{hasF4WholeResearchTrimesh:true,castCharacterFootSupport:()=>null}
    });
    system.drainFireRequests((request:CpuFireRequest)=>launcher.queueCpuShot(request));
    launcher.spawnQueuedCpuShots(Team.A,new Vec3(),false,false,new Vec3());
    expect(slot.active).toBe(true);
    expect(system.pendingShots).toHaveLength(0);
    system.b181NativeFrame++;
   }
   const before=ally.ink,foot=bot.position.clone();
   const outsideChanged=ink.getSurfaces().map(floor=>floor.ownerGrid.slice());
   system.updateCpuWeapon(bot,1/60,Team.A,combat,false);
   const requests=(system.pendingShots as CpuFireRequest[]).filter(x=>x.sourceId===bot.id);
   expect(requests).toHaveLength(1);
   expect(requests[0]!.target.distance((scenario==='paid'||scenario==='launched')?target:scenario==='combat'?combat:primary)).toBeLessThan(1e-6);
   expect(requests[0]!.sourceFloorPaint===true).toBe(scenario!=='combat');
   expect(system.f4FloorAimMissTick.has(bot.id)).toBe(false);
   expect(bot.ink).toBeLessThan(100);
   expect(ally.ink).toBe(before);
   expect(bot.position).toEqual(foot);
   expect(ink.getSurfaces().map(floor=>floor.ownerGrid)).toEqual(outsideChanged);
  }finally{world.free();}
 });
 it('keeps two live Rotor burst lanes despite the ordinary turf cooldown',()=>{
  const {system,bot,direct,target,choose}=setup(true,false,true);
  const first=choose()!;
  expect(first.distance(direct!)).toBeLessThan(1e-6);
  const axis=Math.PI/32+Math.PI*1.5;
  const fresh=new Vec3(1.7*Math.cos(axis),0,1.7*Math.sin(axis));
  system.gameplayInk.registerSurface(new PaintSurface('F4ProvisionalFloor:unclaimed-after-two-flights',
   fresh,new Vec3(1,0,0),new Vec3(0,0,-1),.5,.5,.125,
   SurfaceFlags.Paintable|SurfaceFlags.Floor,4));
  const ally={...bot,id:'B2',weaponId:'rotor-splatling',ink:100,inkRecoveryLockSeconds:0,
   position:new Vec3(.5,0,0),weaponBurstShotsRemaining:8,weaponBurstCooldown:0,f4RotorBurstCharge:.85};
  const rotor=weaponProfile(ally.weaponId,true);
  system.bots.push(ally);
  system.phase14qF2RecoverableSteps=true;
  system.stats.cpuShots=0;
  system.qaTurfShotCooldown=new Map();
  system.qaTurfShotsByActor=new Map();
  system.stats.cpuSourceTurfShots=0;
  const launcher:any=Object.create(ProjectileSystem.prototype);
  const slots=Array.from({length:2},()=>({
   active:false,ttl:0,position:new Vec3(),previousPosition:new Vec3(),velocity:new Vec3(),
   entity:{setLocalScale:vi.fn(),setPosition:vi.fn()},f4PaidFloorLaunch:undefined
  }));
  Object.assign(launcher,{
   cpuAgents:system,queuedCpuShots:[],slots,cpuAimDirection:new Vec3(),sourceCpuFairVolleyDispatch:false,
   currentHumanTeam:Team.A,f4EnemyProjectileEvidence:{spawned:0,terrain:0,expired:0},
   stats:{projectilePoolDrops:0,projectileImpacts:0},feedback:{shot:vi.fn(),impact:vi.fn()},
   b367NativeFrame:0,f4VisualShotTicks:new Map(),
   physics:{hasF4WholeResearchTrimesh:true,castCharacterFootSupport:()=>null}
  });
  const tick=()=>{
   for(let i=0;i<4;i++){
    system.advanceCpuWeaponTimers(ally,1/60,true);
    system.b181NativeFrame++;
    launcher.b367NativeFrame++;
   }
  };
  const launch=(aim:Vec3,floor=true)=>{
   system.updateCpuSplatling(ally,rotor,aim,1/60,floor);
   expect(system.pendingShots).toHaveLength(1);
   system.drainFireRequests((request:CpuFireRequest)=>launcher.queueCpuShot(request));
   launcher.spawnQueuedCpuShots(Team.A,new Vec3(),false,false,new Vec3());
   expect(system.pendingShots).toHaveLength(0);
   expect(launcher.queuedCpuShots).toHaveLength(0);
  };
  launch(first);
  expect(choose()!.distance(fresh)).toBeLessThan(1e-6);
  expect(system.qaTurfShotCooldown.get(ally.id)).toBe(.85);
  system.updateCpuSplatling(ally,rotor,fresh,1/60,true);
  expect(system.pendingShots).toHaveLength(0); // real burst cadence still blocks this tick.
  tick();
  expect(system.qaTurfShotCooldown.get(ally.id)).toBeGreaterThan(0);
  launch(fresh);
  const [one,two]=slots;
  expect(one?.active&&two?.active).toBe(true);
  expect(one?.f4PaidFloorLaunch).not.toBe(two?.f4PaidFloorLaunch);
  expect(ally.ink).toBeLessThan(100);
  const paid=ally.ink;
  expect(choose()!.distance(target)).toBeLessThan(1e-6);
  // Splatting the shooter does not despawn either already paid projectile.
  // A teammate still avoids both lanes, even through a respawn.
  ally.lifeState='SPLATTED'; ally.hp=0;
  expect(choose()!.distance(target)).toBeLessThan(1e-6);
  ally.f4LifeSerial++; ally.lifeState='ACTIVE'; ally.hp=100;
  expect(choose()!.distance(target)).toBeLessThan(1e-6);
  launcher.finishProjectile(one,one!.position.clone(),null,'TTL');
  expect(two?.active).toBe(true);
  expect(choose()!.distance(first)).toBeLessThan(1e-6);
  expect(ally.ink).toBe(paid);
  expect(bot.ink).toBe(100);
  tick();
  launch(first,false);
  expect(one?.active).toBe(true);
  expect(choose()!.distance(first)).toBeLessThan(1e-6);
 });
 it('takes a distinct adjacent capture before repeating an already paid direct lane',async()=>{
  const {system,bot,direct,target,choose}=setup(true,false,true);
  const first=choose()!;
  expect(first.distance(direct!)).toBeLessThan(1e-6);
  const ally={...bot,id:'B2',ink:100,inkRecoveryLockSeconds:0,position:new Vec3(.5,0,0)};
  system.bots.push(ally);
  system.phase14qF2RecoverableSteps=true;
  system.stats.cpuShots=0;
  system.qaTurfShotCooldown=new Map();
  expect(system.queueCpuWeaponRequest(ally,first,0,'PROJECTILE',undefined,true)).toBe(true);
  const priorInk=ally.ink;
  await RAPIER.init();
  const world=new RAPIER.World({x:0,y:0,z:0});
  try{
   const ray=vi.fn((from:Vec3,to:Vec3)=>{
    const delta=to.clone().sub(from),distance=delta.length();
    return world.castRay(new RAPIER.Ray(from,delta.mulScalar(1/distance)),distance,true)!==null;
   });
   system.f4ResearchCombatStageRay=ray;
   const selected=choose()!;
   expect(selected.distance(target)).toBeLessThan(1e-6);
   expect(ray.mock.calls.length).toBeLessThanOrEqual(12);
   expect(system.pendingShots).toHaveLength(1);
   expect(bot.ink).toBe(100);
   expect(ally.ink).toBe(priorInk);
   // A physical wall on the adjacent ray leaves the paid direct lane
   // available; coverage is a hard constraint, cooperation is not.
   const wall=world.createCollider(RAPIER.ColliderDesc.cuboid(.16,.20,.16).setTranslation(
    target.x*.5,GAME_CONFIG.cpu.muzzleHeightMeters*.5,target.z*.5));
   world.step();
   expect(choose()?.distance(first)).toBeLessThan(1e-6);
   world.removeCollider(wall,false);
   world.step();
   const reopened=choose()!;
   expect(reopened.distance(target)).toBeLessThan(1e-6);
   bot.inkRecoveryLockSeconds=0;
   expect(system.queueCpuWeaponRequest(bot,reopened,0,'PROJECTILE',undefined,true)).toBe(true);
   expect(system.pendingShots).toHaveLength(2);
   expect(bot.ink).toBeLessThan(100);
   expect(system.pendingShots[1].target.distance(system.pendingShots[0].target)).toBeGreaterThan(3);
  }finally{world.free();}
 });
 it('does not enable the new fallback in the non-playable research mode',()=>{
  const {choose}=setup(true,false,false,false);
  expect(choose()).toBeNull();
 });
});

describe('F4 low ink finishes only an existing supported turf commitment',()=>{
 const setup=(kind:'missing'|'clear'|'covered')=>{
  const {system,bot}=fixture(true);
  system.f4WholeNavigation=true;system.f4PlayableTactics=true;
  system.phase14qF2RecoverableSteps=true;
  system.f4ResearchCombatStageRay=vi.fn(()=>kind==='covered');
  system.phase14qGroundCollision.sourceFootSupport=vi.fn(()=>({point:bot.position.clone()}));
  system.gameplayInk={sampleWorld:vi.fn(()=>({surface:{isScoreable:false},owner:Team.Neutral}))};
  system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
  system.f3dSourceGoals.chooseSourceAllySupportInkTarget=vi.fn(()=>false);
  system.b215SelectedBattlePaintPacing=true;
  system.b64InkAngleSweepEnabled=false;system.p2OuterOriginalBackfill=true;
  system.qaTurfShotCooldown=new Map();
  system.chooseCombatTarget=vi.fn(()=>null);
  system.chooseOriginalSourceTurfTarget=vi.fn(()=>new Vec3(1.5,0,0));
  system.chooseF4NearbyTurfTarget=vi.fn(()=>new Vec3(1.5,0,0));
  system.chooseB216ActualOriginalPaintBackfill=vi.fn(()=>new Vec3(1.5,0,0));
  system.updateCpuKit=vi.fn();
  bot.weaponId='ink-saber';bot.hp=100;bot.ink=10;
  bot.weaponFacing=new Vec3(1,0,0);
  bot.weaponChargeSeconds=15/60;bot.weaponBurstShotsRemaining=0;
  bot.weaponBurstCooldown=0;bot.weaponRollPaintCooldown=0;
  bot.weaponGuardHp=100;bot.weaponGuardBreakSeconds=0;
  bot.fireRemaining=0;bot.inkRecoveryLockSeconds=0;
  system.stats.cpuShots=0;
  const retained=new Vec3(1,0,0);
  if(kind!=='missing')system.sourceCommittedPaintAims.set(bot.id,{weaponId:bot.weaponId,target:retained});
  const tick=()=>system.updateCpuWeaponsAndKit(bot,1/60,Team.A,new Vec3(),true);
  const noNewSearch=()=>{
   expect(system.f3dSourceGoals.chooseSourceAllySupportInkTarget).not.toHaveBeenCalled();
   expect(system.chooseOriginalSourceTurfTarget).not.toHaveBeenCalled();
   expect(system.chooseF4NearbyTurfTarget).not.toHaveBeenCalled();
   expect(system.chooseB216ActualOriginalPaintBackfill).not.toHaveBeenCalled();
   expect(system.updateCpuKit).not.toHaveBeenCalled();
  };
  return {system,bot,retained,tick,noNewSearch};
 };
 it('finishes the retained physical aim once and then returns to recovery',()=>{
  const {system,bot,retained,tick,noNewSearch}=setup('clear');
  tick();
  expect(system.pendingShots).toHaveLength(1);
  expect(system.pendingShots[0]).toMatchObject({target:retained,sourceFloorPaint:true,charge:1});
  expect(bot.ink).toBe(4);
  expect(bot.weaponChargeSeconds).toBe(0);
  tick();
  expect(system.pendingShots).toHaveLength(1);
  expect(bot.ink).toBe(4);
  noNewSearch();
 });
 it('settles the physically committed turf swing rather than borrowing it for newly visible combat',()=>{
  const {system,bot,retained,tick,noNewSearch}=setup('clear');
  system.chooseCombatTarget.mockReturnValue(new Vec3(3,1,0));
  tick();
  expect(system.pendingShots).toHaveLength(1);
  expect(system.pendingShots[0]).toMatchObject({target:retained,sourceFloorPaint:true,charge:1});
  expect(bot.ink).toBe(4);
  noNewSearch();
 });
 it('cancels a newly blocked turf commitment without spending it on a visible opponent',()=>{
  const {system,bot,tick,noNewSearch}=setup('covered');
  system.chooseCombatTarget.mockReturnValue(new Vec3(3,1,0));
  tick();
  expect(system.pendingShots).toHaveLength(0);
  expect(bot.ink).toBe(10);
  expect(bot.weaponChargeSeconds).toBe(0);
  expect(system.sourceCommittedPaintAims.has(bot.id)).toBe(false);
  noNewSearch();
 });
 it('keeps normal combat priority and an uncommitted close recovery defense',()=>{
  for(const survives of [false,true]){
   const {system,bot,tick}=setup('clear');
   if(survives){
    bot.ink=100; // Not recovering: keep ordinary combat priority over turf.
   }else{
    // No charge or retained turf: an independently visible close enemy
    // still authorizes the existing low-ink defense path.
    bot.weaponChargeSeconds=0;
    system.sourceCommittedPaintAims.clear();
   }
   const enemy=new Vec3(3,1,0);
   system.chooseCombatTarget.mockReturnValue(enemy);
   tick();
   expect(system.pendingShots).toHaveLength(1);
   expect(system.pendingShots[0].target).toEqual(enemy);
   expect(system.pendingShots[0].sourceFloorPaint).toBeUndefined();
  }
 });
 for(const kind of ['missing','covered'] as const){
  it('cancels the charge rather than starting new turf work: '+kind,()=>{
   const {system,bot,tick,noNewSearch}=setup(kind);
   tick();tick();
   expect(system.pendingShots).toHaveLength(0);
   expect(bot.ink).toBe(10);
   expect(bot.weaponChargeSeconds).toBe(0);
   expect(system.sourceCommittedPaintAims.has(bot.id)).toBe(false);
   noNewSearch();
  });
 }
});

describe('F4 Saber real CPU swing cadence and payment',()=>{
 const setup=(distance:number,ink=100,whole=true)=>{
  const {system,bot}=fixture(true);
  system.f4WholeNavigation=whole;
  system.phase14qF2RecoverableSteps=false;
  system.qaTurfShotCooldown=new Map();
  bot.weaponId='ink-saber';bot.hp=100;bot.ink=ink;
  bot.position.set(0,0,0);bot.weaponFacing=new Vec3(1,0,0);
  bot.weaponChargeSeconds=0;bot.weaponBurstShotsRemaining=0;
  bot.weaponBurstCooldown=0;bot.weaponRollPaintCooldown=0;
  bot.weaponGuardHp=100;bot.weaponGuardBreakSeconds=0;
  bot.fireRemaining=0;bot.inkRecoveryLockSeconds=0;
  system.stats.cpuShots=0;
  const target=new Vec3(distance,GAME_CONFIG.cpu.muzzleHeightMeters,0);
  system.chooseCombatTarget=vi.fn(()=>target);
  const tick=()=>system.updateCpuWeapon(bot,1/60,Team.A,new Vec3(),true);
  return {system,bot,tick};
 };
 it('pays exactly three ink for one horizontal reservation every 16 native ticks',()=>{
  const {system,bot,tick}=setup(5);
  tick();
  expect(system.pendingShots).toHaveLength(1);
  expect(system.pendingShots[0]).toMatchObject({
   weaponId:'ink-saber',action:'SPLATANA_RELEASE',charge:1/16,
   f4SourceLifeSerial:1
  });
  expect(bot.ink).toBe(97);
  expect(bot.fireRemaining).toBe(16/60);
  for(let i=0;i<15;i++)tick();
  expect(system.pendingShots).toHaveLength(1);
  expect(bot.ink).toBe(97);
  tick();
  expect(system.pendingShots).toHaveLength(2);
  expect(bot.ink).toBe(94);
  expect(system.stats.cpuShots).toBe(2);
 });
 it('starts the next charged swing at exactly 22 ticks and pays six ink only on release',()=>{
  const {system,bot,tick}=setup(1);
  for(let i=0;i<15;i++)tick();
  expect(system.pendingShots).toHaveLength(0);
  expect(bot.ink).toBe(100);
  tick();
  expect(system.pendingShots).toHaveLength(1);
  expect(system.pendingShots[0]).toMatchObject({
   weaponId:'ink-saber',action:'SPLATANA_RELEASE',charge:1
  });
  expect(bot.ink).toBe(94);
  expect(bot.fireRemaining).toBe(22/60);
  for(let i=0;i<21;i++)tick();
  expect(bot.weaponChargeSeconds).toBe(0);
  expect(system.pendingShots).toHaveLength(1);
  tick();
  expect(bot.fireRemaining).toBe(0);
  expect(bot.weaponChargeSeconds).toBeCloseTo(1/60,10);
  for(let i=0;i<15;i++)tick();
  expect(system.pendingShots).toHaveLength(2);
  expect(bot.ink).toBe(88);
 });
 it('downgrades a close attack to a paid horizontal swing with insufficient charged ink',()=>{
  const {system,bot,tick}=setup(1,5);
  tick();
  expect(system.pendingShots).toHaveLength(1);
  expect(system.pendingShots[0].charge).toBeCloseTo(1/16,10);
  expect(bot.ink).toBe(2);
  for(let i=0;i<16;i++)tick();
  expect(system.pendingShots).toHaveLength(1);
  expect(bot.ink).toBe(2);
 });
 it('keeps non-F4 Saber timer semantics unchanged',()=>{
  const {system,bot}=setup(5,100,false);
  bot.fireRemaining=16/60;
  for(let i=0;i<16;i++)system.advanceCpuWeaponTimers(bot,1/60);
  expect(bot.fireRemaining).toBeGreaterThan(0);
  expect(bot.fireRemaining).toBeLessThan(1e-8);
 });
});

describe('selected SOURCE genuine STRINGER/SPLATANA charge target continuity',()=>{
 for(const weaponId of ['chord-stringer','ink-saber'] as const){
  it('finishes an actual paid charge despite raster aim switching or disappearing: '+weaponId,()=>{
   const {system,bot}=fixture(true);
   bot.weaponId=weaponId;bot.hp=100;bot.ink=100;
   bot.position.set(0,3,0);bot.weaponFacing=new Vec3(1,0,0);
   bot.weaponChargeSeconds=0;bot.weaponBurstShotsRemaining=0;
   bot.weaponBurstCooldown=0;bot.weaponRollPaintCooldown=0;
   bot.weaponGuardHp=100;bot.weaponGuardBreakSeconds=0;
   bot.fireRemaining=0;bot.inkRecoveryLockSeconds=0;
   system.stats.cpuShots=0;system.stats.cpuSourceTurfShots=0;
   system.phase14qF2RecoverableSteps=true;
   system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
   system.b215SelectedBattlePaintPacing=true;
   system.b64InkAngleSweepEnabled=false;
   system.p2OuterOriginalBackfill=false;
   system.qaTurfShotCooldown=new Map([['B1',0]]);
   system.qaTurfShotsByActor=new Map();
   system.b216SourceStageAimValidated=vi.fn(()=>true);
   system.sampleRegisteredSourceFoot=vi.fn(()=>({
    owner:Team.B,surface:{isScoreable:false}
   }));
   system.gameplayInk={sampleWorld:vi.fn(()=>({
    surface:{isScoreable:false},owner:Team.Neutral
   }))};
   system.b216OriginalTurfSightChecks=0;
   system.b216OriginalTurfCoverVetoes=0;
   system.chooseCombatTarget=vi.fn(()=>null);
   const original=new Vec3(2,3,0),other=new Vec3(1.7,3,1.6);
   let proposal:Vec3|null=original;
   system.chooseOriginalSourceTurfTarget=vi.fn(()=>proposal);
   system.updateCpuWeapon(bot,1/60,Team.A,new Vec3(),true);
   expect(bot.weaponChargeSeconds).toBeGreaterThan(0);
   expect(system.sourceCommittedPaintAims.get('B1')?.target)
    .toEqual(original);
   proposal=other; // new visual patch must not redirect a live charge
   system.updateCpuWeapon(bot,1/60,Team.A,new Vec3(),true);
   expect(system.sourceCommittedPaintAims.get('B1')?.target)
    .toEqual(original);
   proposal=null; // physical floor aim stays valid between scan misses
   system.updateCpuWeapon(bot,1/60,Team.A,new Vec3(),true);
   expect(bot.weaponChargeSeconds).toBeGreaterThan(2/60);
   expect(system.pendingShots).toHaveLength(0);
   for(let tick=0;tick<50&&system.pendingShots.length===0;tick++)
    system.updateCpuWeapon(bot,1/60,Team.A,new Vec3(),true);
   // A true charged source request: queue/ink payment via real method,
   // not a fabricated projectile, GPU ink, score or actor foot.
   expect(system.pendingShots).toHaveLength(1);
   expect(system.pendingShots[0]?.weaponId).toBe(weaponId);
   expect(system.pendingShots[0]?.target).toEqual(original);
   expect(bot.ink).toBeLessThan(100);
   expect(system.stats.cpuShots).toBe(1);
  });
  it('fails closed when the current ORIGINAL stage ray invalidates its stored aim: '+weaponId,()=>{
   const {system,bot}=fixture(true);
   bot.weaponId=weaponId;bot.hp=100;bot.ink=100;
   bot.position.set(0,3,0);bot.weaponFacing=new Vec3(1,0,0);
   bot.weaponChargeSeconds=.16;bot.weaponBurstShotsRemaining=0;
   bot.weaponBurstCooldown=0;bot.weaponRollPaintCooldown=0;
   bot.weaponGuardHp=100;bot.weaponGuardBreakSeconds=0;
   bot.fireRemaining=0;
   system.phase14qF2RecoverableSteps=true;
   system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
   system.b215SelectedBattlePaintPacing=true;
   system.p2OuterOriginalBackfill=false;
   system.b64InkAngleSweepEnabled=false;
   system.qaTurfShotCooldown=new Map([['B1',0]]);
   system.qaTurfShotsByActor=new Map();
   system.b216SourceStageAimValidated=vi.fn(()=>false);
   system.sampleRegisteredSourceFoot=vi.fn(()=>({
    owner:Team.B,surface:{isScoreable:false}
   }));
   system.gameplayInk={sampleWorld:vi.fn(()=>({
    surface:{isScoreable:false},owner:Team.Neutral
   }))};
   system.b216OriginalTurfSightChecks=0;
   system.b216OriginalTurfCoverVetoes=0;
   system.sourceCommittedPaintAims=new Map([['B1',{
    weaponId,target:new Vec3(2,3,0)
   }]]);
   system.chooseOriginalSourceTurfTarget=vi.fn(()=>null);
   system.chooseCombatTarget=vi.fn(()=>null);
   system.updateCpuWeapon(bot,1/60,Team.A,new Vec3(),true);
   expect(bot.weaponChargeSeconds).toBe(0);
   expect(system.sourceCommittedPaintAims.has('B1')).toBe(false);
   expect(system.pendingShots).toHaveLength(0);
   expect(bot.ink).toBe(100);
  });
 }
});

describe('true SOURCE original unpainted-floor SUB ballistic launch',()=>{
 it('keeps the catalog throw speed / upward boost and lands near the ORIGINAL target at 60Hz',()=>{
  for(const subId of ['pulse-bomb','snap-bomb','anchor-bomb'] as const){
   const profile=subWeaponProfile(subId);
   const origin=new Vec3(0,3.7,0);
   const target=new Vec3(5,3,0);
   const aim=nativeOriginalSourceTurfSubBallisticAim(origin,target,profile);
   expect(aim).not.toBeNull();
   expect(aim!.length()).toBeCloseTo(1,6);
   const velocity=aim!.clone().mulScalar(profile.throwSpeedMetersPerSecond);
   velocity.y+=profile.upwardBoostMetersPerSecond;
   const body=origin.clone();
   let closest=Infinity,atTarget:Vec3|null=null;
   for(let i=0;i<Math.ceil(profile.maxFlightSeconds*60);i++){
    velocity.y-=profile.gravityMetersPerSecond2/60;
    body.add(velocity.clone().mulScalar(1/60));
    const delta=Math.hypot(body.x-target.x,body.z-target.z);
    if(delta<closest){closest=delta;atTarget=body.clone();}
    if(body.x>target.x+.4)break;
   }
   expect(closest).toBeLessThan(.23);
   expect(Math.abs(atTarget!.y-target.y)).toBeLessThan(.30);
   // No caller-side raster, score, special, or CPU foot was mutated.
   expect(origin).toEqual(new Vec3(0,3.7,0));
   expect(target).toEqual(new Vec3(5,3,0));
  }
 });
 it('fails closed for an unreachable or invalid turf target and preserves legacy throws',()=>{
  const profile=subWeaponProfile('pulse-bomb');
  const foot=new Vec3(0,3.7,0);
  expect(nativeOriginalSourceTurfSubBallisticAim(
   foot,new Vec3(500,3,0),profile)).toBeNull();
  expect(nativeOriginalSourceTurfSubBallisticAim(
   foot,new Vec3(Number.NaN,3,0),profile)).toBeNull();
  const {system,bot}=fixture(true);
  bot.ink=100;bot.subCooldownSeconds=0;bot.inkRecoveryLockSeconds=0;
  bot.position.set(0,3,0);
  system.phase14qF2RecoverableSteps=true;
  system.b215SelectedBattlePaintPacing=true;
  system.f3dSourceGoals.isLiveRejoinedSourceCpu=()=>true;
  system.stage.metadata.id='undertow-t21d-partial-connectivity-qa';
  system.queueCpuPaidSub(bot,'pulse-bomb',new Vec3(5,3,0),
   new Vec3(1,0,0),true);
  expect(system.pendingKitRequests[0]?.sourceTurfSubAim).toBe(true);
  expect(system.pendingKitRequests).toHaveLength(1);
  // A normal enemy SUB throw keeps the pre-existing trajectory.
  system.queueCpuPaidSub(bot,'pulse-bomb',new Vec3(5,3,0),
   new Vec3(1,0,0),false);
  // SOURCE turf flag must not appear on any attack against a real actor.
  expect(system.pendingKitRequests[0]?.sourceTurfSubAim).toBe(true);
  const old=fixture(false);
  old.bot.ink=100;old.bot.subCooldownSeconds=0;
  old.system.queueCpuPaidSub(old.bot,'pulse-bomb',new Vec3(5,3,0),
   new Vec3(1,0,0),true);
  expect(old.system.pendingKitRequests[0]?.sourceTurfSubAim).toBeUndefined();
 });
});

describe('actual player SOURCE reticle F uses SUB physics, never MAIN gravity',()=>{
 it('a real SOURCE reticle floor contact is reached by the chosen SUB independent of main weapon aiming',()=>{
  const origin=new Vec3(0,3.7,0),reticle=new Vec3(5,3,0);
  for(const subId of ['pulse-bomb','snap-bomb','anchor-bomb'] as const){
   const sub=subWeaponProfile(subId);
   const mainAim=ProjectileSystem.prototype.solveLaunchDirection(
    origin,reticle,new Vec3(),weaponProfile('pulse-sprayer'));
   const nativeSub=nativeSourceSubBallisticAim(origin,reticle,sub);
   expect(nativeSub).not.toBeNull();
   // The main-weapon and SUB launch solutions must be distinct; the
   // actual discrepancy varies by physical catalog weapon (and can be
   // only ~0.024 in Vec3 norm at this 5m reticle).
   expect(nativeSub!.distance(mainAim)).toBeGreaterThan(.005);
   const velocity=nativeSub!.clone().mulScalar(
    sub.throwSpeedMetersPerSecond);
   velocity.y+=sub.upwardBoostMetersPerSecond;
   const simulated=origin.clone();
   let nearest=Infinity,nearY=Infinity;
   for(let i=0;i<Math.ceil(sub.maxFlightSeconds*60);i++){
    velocity.y-=sub.gravityMetersPerSecond2/60;
    simulated.add(velocity.clone().mulScalar(1/60));
    const xz=Math.hypot(simulated.x-reticle.x,simulated.z-reticle.z);
    if(xz<nearest){nearest=xz;nearY=simulated.y;}
    if(simulated.x>reticle.x+.4)break;
   }
   expect(nearest).toBeLessThan(.23);
   expect(Math.abs(nearY-reticle.y)).toBeLessThan(.30);
   expect(origin).toEqual(new Vec3(0,3.7,0));
   expect(reticle).toEqual(new Vec3(5,3,0));
  }
 });
 it('unreachable or nonfinite reticle falls back instead of inventing SUB reach',()=>{
  const sub=subWeaponProfile('pulse-bomb'),origin=new Vec3(0,3.7,0);
  expect(nativeSourceSubBallisticAim(origin,new Vec3(90,3,0),sub))
   .toBeNull();
  expect(nativeSourceSubBallisticAim(origin,
   new Vec3(Number.NaN,3,0),sub)).toBeNull();
 });
});
