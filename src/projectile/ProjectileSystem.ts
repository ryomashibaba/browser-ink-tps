import { Color, Entity, StandardMaterial, Vec3, type AppBase } from 'playcanvas';
import type { CpuAgentSystem, CpuFireRequest } from '../ai/CpuAgentSystem';
import type { CombatTargetSystem } from '../combat/CombatTargetSystem';
import type { PlayerResources } from '../combat/PlayerResources';
import { GAME_CONFIG } from '../config/game/gameConfig';
import {PLAYER_CHARACTER_PHYSICS} from '../player/PlayerCharacterPhysics';
import type {PlayerMode} from '../player/PlayerController';
import {b343CanLaunchSourceVolley} from './B343OriginalSourceVolleyBudget';
import {sourceNativeMeleePaintFoot,sourceNativeMeleeStampAllowed} from './NativeSourceMeleePaintSupport';
import {b345BoundOpeningCooldown} from './B345SourceShooterOpeningCadence';
import {B346NativeShooterWitness, type B346ShooterExitKind} from './B346NativeShooterWitness';
import {b348CandidateShooterAngles} from './B348SourceShooterAccuracyCandidate';
import {b351RealCpuDamageCue} from './B351SourceHitFeedback';
import type { PerformanceStats } from '../core/PerformanceStats';
import type { GameFeedback } from '../feedback/GameFeedback';
import { PaintEventType, PaintSource, SurfaceFlags, Team } from '../ink/types';
import type { PaintCoordinator, PaintRequest } from '../ink/PaintCoordinator';
import {sourceRegisteredPaintHitActive,
 sourceRegisteredPaintCellActive,sourceOriginalBlastPaintLineClear,
 type PaintSurface,type SurfaceRayHit} from '../ink/PaintSurface';
import type { RapierStagePhysics } from '../physics/RapierStagePhysics';
import type {StageDefinition} from '../stage/StageDefinition';
import {isT21F4OriginalTerrainStage,isT21F4ResearchStage}
 from '../stage/undertow/UndertowT21F4PhotoRouteReconstruction';
import {
  DEFAULT_WEAPON_ID,
  type WeaponId,
  type WeaponProfile,
  weaponProfile
} from '../weapons/WeaponCatalog';

/**
 * Real SOURCE MAIN/CHARGER projectile hit order: physical original Rapier
 * cover wins when nearer. Human/CPU thrown SUBs intentionally keep their
 * tested 6cm near-coplanar paint-plane tolerance while actor/HP contact
 * separately respects strict original cover. Frozen T20 stays unchanged.
 * This reads existing hits only; no stage, actor, ink or score authority.
 */
function originalSourcePaintBeforeRapier(
  paintHit:{readonly distance:number}|null,
  blockerHit:{readonly distance:number}|null,
  nativeSourcePhysical:boolean
):boolean{
  return !!paintHit&&(!blockerHit||
    paintHit.distance<=blockerHit.distance+
      (nativeSourcePhysical?0:
        GAME_CONFIG.worldInteraction.paintSurfacePriorityEpsilonMeters));
}

interface ProjectileSlot {
  active: boolean;
  position: Vec3;
  previousPosition: Vec3;
  velocity: Vec3;
  gravity: number;
  ttl: number;
  team: Team.A | Team.B;
  entity: Entity;
  sourceKind: 'HUMAN' | 'CPU';
  sourceId: string;
  /** B152 read-only QA provenance, not a collision/rasterization rule. */
  qaSourceAim?: 'A1_ORIGINAL_ALLY_SUPPORT_INK';
  weaponId: WeaponId;
  damage: number;
  paintRadius: number;
  blastRadius: number;
  blastDamage: number;
  delayedBurstSeconds: number;
  delayedBurstRadius: number;
  delayedBurstDamage: number;
  delayedBurstPaintRadius: number;
  trailPaintRadius: number;
  trailPaintCooldown: number;
  /** B346 local source-only evidence ID; never affects collision or physics. */
  b346LaunchId?:number;
}

interface DelayedBurst {
  source: PaintSource;
  actorId?: string;
  team: Team.A | Team.B;
  point: Vec3;
  seconds: number;
  radius: number;
  damage: number;
  paintRadius: number;
  weaponId: WeaponId;
}

interface DirectRayResult {
  point: Vec3;
  paintHit: SurfaceRayHit | null;
  hitCombat: boolean;
}

export class ProjectileSystem {
  private readonly slots: ProjectileSlot[] = [];
  private readonly delayedBursts: DelayedBurst[] = [];
  private readonly materialA: StandardMaterial;
  private readonly materialB: StandardMaterial;
  private readonly guardEntity: Entity;
  private readonly delta = new Vec3();
  private readonly queuedCpuShots: CpuFireRequest[] = [];
  private b343SourceVolleyAtomic=false;
  private b343RejectedVolleys=0;
  // Strictly human-selected ORIGINAL SOURCE rounds only. Rank competing
  // paid CPU shots by their LAST ACTUALLY ALLOCATED physical volley.
  // Rotating a request-array offset used to starve an actor when the
  // competing pair changed between native ticks (A/B, then B/C).
  private sourceCpuFairVolleyDispatch=false;
  private sourceCpuPhysicalGrantSerial=0;
  private readonly sourceCpuLastPhysicalGrant=new Map<string,number>();
  private b345SourceShooterOpeningEnabled=false;
  private b345RealOpeningClamps=0;
  private readonly b346ShooterWitness=new B346NativeShooterWitness();
  private b348ShooterCandidateEnabled=false;
  private b348AcceptedHumanShots=0;
  private b348GroundShots=0;
  private b348AirShots=0;
  private b348LastYaw=0;
  private b348LastPitch=0;
  private b351CueOn=false;
  private b351TrueDamageCues=0;
  // F4 nonproduction: real-source physical HUMAN capsule and hit FX
  // remain separate from the strict frozen 25-solid B351 authority.
  private f4PhysicalHitCueOn=false;
  private f4ConfirmedDamageCues=0;
  private b367Enabled=false;
  private b367SelectedRealLoadout=false;
  private b367NativeFrame=0;
  private b367RealHumanCpuHits=0;
  private readonly b367PhysicalEvents:Array<{
   sequence:number;nativeFrame:number;botId:string;weaponId:string;
   hpBefore:number;hpAfter:number;actualHpLoss:number;lethalHpZero:boolean
  }>=[];

  private b152OriginalAllyAimProjectilesSpawned=0;
  private b152OriginalAllyAimSurfaceCollisions=0;
  private readonly cpuAimDirection = new Vec3();
  private readonly tempForward = new Vec3();
  private fireCooldown = 0;
  private burstCooldown = 0;
  private burstShotsRemaining = 0;
  private splatlingStoredChargeSeconds = 0;
  private rollPaintCooldown = 0;
  private meleeCooldown = 0;
  private chargeSeconds = 0;
  private wasFireHeld = false;
  private dualiesFocusSeconds = 0;
  private guardHp = 100;
  private guardBreakSeconds = 0;
  private readonly currentHumanPosition = new Vec3();
  private readonly currentHumanAimDirection = new Vec3(0, 0, -1);
  private currentHumanTeam: Team.A | Team.B = Team.A;
  private currentHumanDamageable = false;
  private currentHumanGuarding = false;
  // Exact real PlayerController mode; immutable SOURCE 180s only.
  // Default null preserves every T20 and historical opt-in QA hit rule.
  private nativeSourceHumanPhysicalMode:(()=>PlayerMode)|null=null;
  private nativeHumanDamageCueFrame=-1;
  /** Actual SOURCE HUMAN splash HP feedback, at most once per native tick. */
  private nativeSourceHumanSplashCueFrame=-1;
  private playerWeaponId: WeaponId = DEFAULT_WEAPON_ID;

  public constructor(
    private readonly app: AppBase,
    private readonly surfaces: readonly PaintSurface[],
    private readonly physics: RapierStagePhysics,
    private readonly coordinator: PaintCoordinator,
    private readonly resources: PlayerResources,
    private readonly combatTargets: CombatTargetSystem,
    private readonly cpuAgents: CpuAgentSystem,
    private readonly feedback: GameFeedback,
    private readonly stats: PerformanceStats,
    /** F4-only mask; preserve original 17 registrations and SOURCE gates. */
    private readonly f4PhysicallyBackedPaint?: (surfaceId: string) => boolean
  ) {
    this.materialA = makeProjectileMaterial(GAME_CONFIG.visual.teamA);
    this.materialB = makeProjectileMaterial(GAME_CONFIG.visual.teamB);

    for (let i = 0; i < GAME_CONFIG.projectile.poolSize; i += 1) {
      const entity = new Entity('Projectile:' + i);
      entity.addComponent('render', {
        type: 'sphere',
        material: this.materialA,
        castShadows: false,
        receiveShadows: false
      });
      entity.enabled = false;
      this.app.root.addChild(entity);
      this.slots.push({
        active: false,
        position: new Vec3(),
        previousPosition: new Vec3(),
        velocity: new Vec3(),
        gravity: GAME_CONFIG.projectile.gravityMetersPerSecond2,
        ttl: 0,
        team: Team.A,
        entity,
        sourceKind: 'HUMAN',
        sourceId: 'human',
        weaponId: DEFAULT_WEAPON_ID,
        damage: GAME_CONFIG.combat.projectileDamage,
        paintRadius: GAME_CONFIG.projectile.paintRadiusMeters,
        blastRadius: 0,
        blastDamage: 0,
        delayedBurstSeconds: 0,
        delayedBurstRadius: 0,
        delayedBurstDamage: 0,
        delayedBurstPaintRadius: 0,
        trailPaintRadius: 0,
        trailPaintCooldown: 0
      });
    }

    this.guardEntity = new Entity('BrellaGuard');
    this.guardEntity.addComponent('render', {
      type: 'box',
      material: this.materialA,
      castShadows: false,
      receiveShadows: false
    });
    this.guardEntity.setLocalScale(1.65, 1.15, 0.08);
    this.guardEntity.enabled = false;
    this.app.root.addChild(this.guardEntity);

    this.syncWeaponStats();
  }

  /** A true CPU-to-human HP reduction is the only authority for SOURCE
   * damage feedback. Rate-limit only pooled FX/audio, never damage. */
  private confirmNativeHumanDamage(applied:number,contact:Vec3,attacker:Team.A|Team.B):void{
    if(this.nativeSourceHumanPhysicalMode===null||
       !Number.isFinite(applied)||applied<=0||
       this.b367NativeFrame===this.nativeHumanDamageCueFrame)return;
    this.nativeHumanDamageCueFrame=this.b367NativeFrame;
    this.feedback.confirmedNativeHumanDamage(attacker,contact,applied);
  }

  /** A physical contact is not a successful SOURCE player hit unless
   * actual HP was removed (the target may already be splatted). Keep
   * frozen T20 contact-counter semantics unchanged. */
  private recordCpuPlayerDamageHit(hpLoss:number):void{
    if(this.nativeSourceHumanPhysicalMode!==null&&
       (!Number.isFinite(hpLoss)||hpLoss<=0))return;
    this.stats.cpuPlayerHits+=1;
  }

  public get currentPlayerWeapon(): WeaponProfile {
    return weaponProfile(this.playerWeaponId);
  }
  /** Opt-in genuine SOURCE ONLY. Preserve T20 and normal preview behavior. */
  public enableB343OriginalSourceVolleyBudget(stage:{
    id:string;solids:number;paint:number;nav:number;scoreable:number
  }):void{
    if(stage.id!=='undertow-t21d-partial-connectivity-qa'||
       stage.solids!==25||stage.paint!==17||stage.nav!==26||
       stage.scoreable!==0||this.surfaces.length!==17)
      throw Error('B343_NONORIGINAL_SOURCE_FORBIDDEN');
    this.b343SourceVolleyAtomic=true;
  }
  /** Real canonical 25/17/26/0 SOURCE game only, after the full B343
   * physical-world gate. T20, standalone QA and projectile physics stay
   * unchanged; this only selects which paid real CPU fires first. */
  public enableSourceCpuFairVolleyDispatch():void{
    if(!this.b343SourceVolleyAtomic||this.surfaces.length!==17)
      throw Error('T21_SOURCE_CPU_FAIR_VOLLEY_REQUIRES_ORIGINAL_WORLD');
    this.sourceCpuFairVolleyDispatch=true;
  }
  public b343OriginalSourceVolleyBudgetSnapshot(){
    return {enabled:this.b343SourceVolleyAtomic,
      rejectedVolleys:this.b343RejectedVolleys,
      physicalPoolSize:this.slots.length,
      actualFreeSlots:this.slots.filter(s=>!s.active).length,
      syntheticShots:0 as const,syntheticInk:0 as const,
      scoreable:0 as const,productionAuthorized:false as const};
  }

  public enableB345SourceShooterOpening():void{
    if(!this.b343SourceVolleyAtomic||this.surfaces.length!==17)
      throw Error('B345_NONORIGINAL_SOURCE_FORBIDDEN');
    this.b345SourceShooterOpeningEnabled=true;
  }
  public b345SourceShooterOpeningSnapshot(){
    return {enabled:this.b345SourceShooterOpeningEnabled,
      realOpeningClamps:this.b345RealOpeningClamps,
      fabricatedProjectiles:0 as const,
      sourceScoreable:0 as const,
      productionAuthorized:false as const};
  }

  /** B346 source-only read-only trace requires both validated B343/B345. */
  public enableB346NativeShooterWitness():void{
    if(!this.b343SourceVolleyAtomic||
       !this.b345SourceShooterOpeningEnabled||this.surfaces.length!==17)
      throw Error('B346_EXPLICIT_FROZEN_SOURCE_ONLY');
    this.b346ShooterWitness.enable();
  }
  public b346SetRealSourceNativeTick(tick:number):void{
    this.b346ShooterWitness.setNativeTick(tick);
  }
  public b346NativeShooterWitnessSnapshot(){
    return this.b346ShooterWitness.snapshot();
  }

  /** Nonproduction only: requires B343, B345 and real physics B346. */
  public enableB348SourceShooterAccuracyCandidate():void{
   if(!this.b343SourceVolleyAtomic||
      !this.b345SourceShooterOpeningEnabled||
      !this.b346ShooterWitness.snapshot().enabled||
      this.surfaces.length!==17)
    throw Error('B348_NONORIGINAL_SOURCE_ACCURACY_FORBIDDEN');
   this.b348ShooterCandidateEnabled=true;
  }
  public b348SourceShooterAccuracySnapshot(){
   return {enabled:this.b348ShooterCandidateEnabled,
    actualAcceptedCandidateShots:this.b348AcceptedHumanShots,
    actualGroundedCandidateShots:this.b348GroundShots,
    actualAirborneCandidateShots:this.b348AirShots,
    latestActualCandidateYawDegrees:this.b348LastYaw,
    latestActualCandidatePitchDegrees:this.b348LastPitch,
    originalReferenceModelCertified:false as const,
    candidateResearchOnly:true as const,
    syntheticShots:0 as const,syntheticInk:0 as const,
    originalSource:'25/17/26/0' as const,
    productionAuthorized:false as const};
  }

  /** Explicit opt-in B351 source-only, no source geometry change. */
  public enableB351ActualHitCue():void {
    if(!this.b343SourceVolleyAtomic||
      !this.b345SourceShooterOpeningEnabled||
      !this.b346ShooterWitness.snapshot().enabled||
      !this.b348ShooterCandidateEnabled||this.surfaces.length!==17)
      throw Error('B351_SOURCE_ONLY_PRECONDITION');
    this.b351CueOn=true;
  }
  public b351ActualHitCueSnapshot(){
    return {enabled:this.b351CueOn,realDamageCues:this.b351TrueDamageCues,
      source:'25/17/26/0' as const,syntheticHits:0 as const,
      scoreable:0 as const,NintendoVisualCertified:false as const,
      productionAuthorized:false as const};
  }

  /** Nonproduction F4 only. The isolated physical stage is
   * distinct from, and is NOT admitted by, B351's frozen-source gate.
   * Reuse existing physical HP-hit FX after actual human projectile
   * damage; never select a target, write HP, award turf or alter contact.
   */
  public enableF4RealPhysicalHitFeedback(stage:StageDefinition):void{
    if(!isT21F4ResearchStage(stage)||
       stage.paintSurfaces.some(s=>(s.flags&SurfaceFlags.Scoreable)!==0)||
       this.surfaces.length!==17||
       this.nativeSourceHumanPhysicalMode===null||
       this.b351CueOn)
      throw Error('F4_HIT_FEEDBACK_REQUIRES_GENUINE_PHYSICAL_LAB');
    this.f4PhysicalHitCueOn=true;
  }
  public f4RealPhysicalHitFeedbackSnapshot(){
    return {enabled:this.f4PhysicalHitCueOn,
      confirmedPhysicalHumanHitCues:this.f4ConfirmedDamageCues,
      actualHpReductionOnly:true as const,
      syntheticDamage:0 as const,scoreablePromotions:0 as const,
      stage:'UNOFFICIAL_F4_RESEARCH' as const,
      productionAuthorized:false as const};
  }

  /** The same native physical HP-hit ledger is usable in the true
   * SHA-verified, PRIVATE F4 original-terrain round. This gate adds only
   * read-only post-projectile telemetry for existing 12-weapon hits,
   * splats and respawns. It cannot create a hit, grant an arena route,
   * award turf or enable the frozen SOURCE B351 chain.
   */
  public enableF4ActualHumanCpuLifecycleEvidence(stage:StageDefinition):void{
    if(!isT21F4OriginalTerrainStage(stage)||
       !this.f4PhysicalHitCueOn||this.b351CueOn||
       !this.nativeSourceHumanPhysicalMode||
       this.b367Enabled||this.b343SourceVolleyAtomic||
       this.surfaces.length!==17||
       stage.paintSurfaces.length!==17||
       stage.paintSurfaces.some(p=>
        (p.flags&SurfaceFlags.Scoreable)!==0))
      throw Error('F4_REAL_HUMAN_CPU_LIFECYCLE_REQUIRES_ORIGINAL_LOCAL_RAPIER');
    this.b367Enabled=true;
    this.b367SelectedRealLoadout=true;
  }

  /** B367 opt-in only after the genuine B351 physical projectile pipeline.
   * Does not create an encounter, damage, impact, enemy, source floor or score. */
  public enableB367RealCpuLifecycleEvidence():void {
    if(!this.b351CueOn||!this.b343SourceVolleyAtomic||
       this.surfaces.length!==17)
     throw Error('B367_REQUIRES_GENUINE_SOURCE_SHOOTER');
    this.b367Enabled=true;
  }
  public b367RealCpuLifecycleEvidenceSnapshot(){
    return {enabled:this.b367Enabled,
     physicalHumanCpuHpHits:this.b367RealHumanCpuHits,
     events:this.b367PhysicalEvents.map(e=>({...e})),
     source:'25/17/26/0' as const,
     syntheticHits:0 as const,
     actorRelocations:0 as const,
     scoreable:0 as const,
     opponentRoutesCertified:false as const,
     productionAuthorized:false as const};
  }

  /** B384 native 12-weapon SOURCE session: evidence only, never damage.
   * Canonical SOURCE now enables B343 real physical-slot budget FIRST.
   * Accept both only after its separate, canonical-only fair dispatch gate.
   * An isolated B343 shooter QA never gains B384 life authority. */
  public enableB384SelectedSourceCpuLifeWitness(stage:{
    id:string;solids:number;paint:number;nav:number;scoreable:number
  }):void{
    if((this.b343SourceVolleyAtomic&&!this.sourceCpuFairVolleyDispatch)||
       this.surfaces.length!==17||
       stage.id!=='undertow-t21d-partial-connectivity-qa'||
       stage.solids!==25||stage.paint!==17||stage.nav!==26||
       stage.scoreable!==0)
      throw Error('B384_NATIVE_SOURCE_LIFECYCLE_AUTHORITY_HOLD');
    this.b367Enabled=true;
    this.b367SelectedRealLoadout=true;
  }

  /** A genuine resolved HP reduction is the ONLY event author.
   * Shield-only or missed attacks never enter the read-only life ledger.
   * The selected 12-weapon B384 mode also covers native charger rays. */
  private recordB367RealCpuDamage(
    resolved:ReturnType<CpuAgentSystem['applyProjectileHit']>,
    weaponId:WeaponId,expectedBotId:string,sourceKind:'HUMAN'|'CPU'
  ):void{
    if(!this.b367Enabled||sourceKind!=='HUMAN'||
       (!this.b367SelectedRealLoadout&&weaponId!=='pulse-sprayer')||
       !resolved||resolved.realHpLoss<=0||
       resolved.shieldAbsorbed||resolved.botId!==expectedBotId||
       resolved.sourceKind!=='HUMAN')return;
    this.b367RealHumanCpuHits++;
    this.b367PhysicalEvents.push({
      sequence:this.b367RealHumanCpuHits,
      nativeFrame:this.b367NativeFrame,
      botId:resolved.botId,weaponId,
      hpBefore:resolved.hpBefore,hpAfter:resolved.hpAfter,
      actualHpLoss:resolved.realHpLoss,
      lethalHpZero:resolved.lethalHpZero
    });
    if(this.b367PhysicalEvents.length>32)this.b367PhysicalEvents.shift();
  }

  public setPlayerWeapon(id: WeaponId): void {
    if (id === this.playerWeaponId) return;
    this.playerWeaponId = id;
    this.fireCooldown = Math.max(this.fireCooldown, 0.08);
    this.burstCooldown = 0;
    this.burstShotsRemaining = 0;
    this.splatlingStoredChargeSeconds = 0;
    this.rollPaintCooldown = 0;
    this.meleeCooldown = 0;
    this.chargeSeconds = 0;
    this.wasFireHeld = false;
    this.dualiesFocusSeconds = 0;
    this.guardEntity.enabled = false;
    this.stats.playerWeaponSwitches += 1;
    this.syncWeaponStats();
    this.feedback.weaponSwitch();
  }

  public notifyDualieDodge(): void {
    if (this.currentPlayerWeapon.weaponClass !== 'DUALIES') return;
    this.dualiesFocusSeconds = 0.62;
  }

  /** Real SOURCE pause is not an actual trigger release. Clear an
   * unreleased HUMAN charge before the next native 60Hz step, preventing
   * ghost CHARGER/STRINGER/SPLATANA discharge or SPLATLING burst.
   * Preserve committed bursts, physical projectiles, cooldowns, all
   * original CPU actions and the real round clock. T20 never calls this. */
  public cancelUnreleasedNativeSourceHumanFire(): void {
    if (!this.nativeSourceHumanPhysicalMode) return;
    this.wasFireHeld = false;
    this.chargeSeconds = 0;
    this.stats.playerWeaponChargePercent = 0;
    if (this.burstShotsRemaining <= 0) {
      this.splatlingStoredChargeSeconds = 0;
      this.stats.playerWeaponChargeRing = 0;
      this.stats.playerWeaponFirstRingPercent = 0;
    }
  }

  public getMovementMultiplier(fireHeld: boolean, secondaryHeld: boolean): number {
    const weaponClass = this.currentPlayerWeapon.weaponClass;
    if (weaponClass === 'BRUSH' && fireHeld) return 1.15;
    if (weaponClass === 'ROLLER' && fireHeld) return 0.92;
    if (weaponClass === 'CHARGER' && fireHeld) return 0.66;
    if (weaponClass === 'SPLATLING' && fireHeld) return 0.72;
    if (weaponClass === 'SPLATANA' && fireHeld) return 0.82;
    // SOURCE: a physically broken brella is not guarding; holding the
    // shield button must not continue the movement penalty after HP-zero
    // guard break. The frozen T20 movement contract stays unchanged.
    if (weaponClass === 'BRELLA' && secondaryHeld &&
        (this.nativeSourceHumanPhysicalMode===null ||
         (this.guardBreakSeconds<=0&&this.guardHp>0))) return 0.74;
    return 1;
  }

  public solvePlayerLaunchDirection(origin: Vec3, target: Vec3, out = new Vec3()): Vec3 {
    return this.solveLaunchDirection(origin, target, out, this.currentPlayerWeapon);
  }

  /** Actual spawned projectiles and original-surface collisions, not paint. */
  public qaOriginalAllyInkProjectilesSnapshot(){
    return {
      spawned:this.b152OriginalAllyAimProjectilesSpawned,
      originalSourceSurfaceCollisions:this.b152OriginalAllyAimSurfaceCollisions
    };
  }

  public reset(): void {
    this.b152OriginalAllyAimProjectilesSpawned=0;
    this.b152OriginalAllyAimSurfaceCollisions=0;
    this.b343RejectedVolleys=0;
    this.sourceCpuPhysicalGrantSerial=0;
    this.sourceCpuLastPhysicalGrant.clear();
    this.b345RealOpeningClamps=0;
    this.b346ShooterWitness.reset();
    this.b348AcceptedHumanShots=0;
    this.b348GroundShots=0;
    this.b348AirShots=0;
    this.b348LastYaw=0;
    this.b348LastPitch=0;
    this.b351TrueDamageCues=0;
    this.b367NativeFrame=0;
    this.nativeHumanDamageCueFrame=-1;
    this.nativeSourceHumanSplashCueFrame=-1;
    this.b367RealHumanCpuHits=0;
    this.b367PhysicalEvents.length=0;
    for (const slot of this.slots) this.deactivate(slot);
    this.delayedBursts.length = 0;
    this.fireCooldown = 0;
    this.burstCooldown = 0;
    this.burstShotsRemaining = 0;
    this.splatlingStoredChargeSeconds = 0;
    this.rollPaintCooldown = 0;
    this.meleeCooldown = 0;
    this.chargeSeconds = 0;
    this.wasFireHeld = false;
    this.dualiesFocusSeconds = 0;
    this.guardEntity.enabled = false;
    this.guardHp = 100;
    this.guardBreakSeconds = 0;
    this.queuedCpuShots.length = 0;
    this.stats.activeProjectiles = 0;
    this.stats.playerWeaponChargePercent = 0;
    this.stats.playerWeaponFirstRingPercent = 0;
    this.stats.playerWeaponChargeRing = 0;
    this.stats.playerWeaponAction = 'READY';
    this.stats.playerWeaponGuarding = false;
    this.stats.playerWeaponGuardHp = 100;
    // A new SOURCE round has no live human physical contact until its
    // first authoritative PlayerController/ProjectileSystem fixed tick.
    // Do not reuse previous-round damageability/guarding for a SUB/SPECIAL
    // area event or a CPU ray queued before the first new native tick.
    // The fresh player team, body and aim are written by fixedUpdate.
    if(this.nativeSourceHumanPhysicalMode!==null){
      this.currentHumanDamageable=false;
      this.currentHumanGuarding=false;
    }
  }

  public applyExternalAreaDamage(
    point: Vec3,
    radius: number,
    damage: number,
    team: Team.A | Team.B
  ): void {
    this.applyAreaDamage(point, radius, damage, team);
  }

  /** The real 180s SOURCE world has only the existing HUMAN capsule or
   * SQUID sphere. Use the current physical player mode to resolve enemy
   * bombs and their AoE; never change the T20/default hit approximation. */
  public enableNativeSourceHumanPhysicalContact(
    realMode:()=>PlayerMode
  ):void{
    this.nativeSourceHumanPhysicalMode=realMode;
  }

  /** All genuine SOURCE CPU weapons (real main bullet, CHARGER ray and
   * physical SUB) share the same actual HUMAN Rapier capsule / SQUID
   * sphere, current HP and team authority. Never a synthetic player hit.
   * CPU kit runs AFTER ProjectileSystem has captured this tick's KCC. */
  public findNativeSourceHumanPhysicalHit(
    from:Vec3,to:Vec3,sourceTeam:Team.A|Team.B
  ):{distance:number;point:Vec3}|null{
    if(!this.currentHumanDamageable||this.currentHumanTeam===sourceTeam||
       this.resources.currentHp<=0)return null;
    const mode=this.nativeSourceHumanPhysicalMode?.()??'HUMAN';
    const body=this.currentHumanPosition;
    const physical=PLAYER_CHARACTER_PHYSICS;
    const distance=mode==='SQUID'
      ?segmentSphereDistance(from,to,
        new Vec3(body.x,body.y+physical.squidCenterOffsetYMeters,body.z),
        physical.squidRadiusMeters)
      :segmentVerticalCapsuleDistance(from,to,body,
        physical.humanHalfHeightMeters,physical.humanRadiusMeters);
    return distance===null?null:{
      distance,point:pointOnSegment(from,to,distance)
    };
  }

  public queueCpuShot(request: CpuFireRequest): void {
    this.queuedCpuShots.push({
      sourceId: request.sourceId,
      team: request.team,
      origin: request.origin.clone(),
      bodyPosition: request.bodyPosition.clone(),
      target: request.target.clone(),
      weaponId: request.weaponId,
      charge: request.charge,
      action: request.action,
      qaSourceAim:request.qaSourceAim,
      sourceFloorPaint:request.sourceFloorPaint,
      sourceInkTransaction:request.sourceInkTransaction
    });
  }

  public solveLaunchDirection(
    origin: Vec3,
    target: Vec3,
    out = new Vec3(),
    profile: WeaponProfile = weaponProfile(DEFAULT_WEAPON_ID)
  ): Vec3 {
    const dx = target.x - origin.x;
    const dy = target.y - origin.y;
    const dz = target.z - origin.z;
    const horizontalDistance = Math.hypot(dx, dz);
    const speed = profile.speedMetersPerSecond;
    const gravity = profile.gravityMetersPerSecond2;

    if (speed <= 0 || gravity <= 0 || horizontalDistance < 1e-5) {
      out.set(dx, dy, dz);
      return out.lengthSq() > 1e-8 ? out.normalize() : out.set(0, 0, -1);
    }

    const speedSq = speed * speed;
    const discriminant = speedSq * speedSq
      - gravity * (gravity * horizontalDistance * horizontalDistance + 2 * dy * speedSq);

    if (discriminant < 0) {
      out.set(dx, dy, dz);
      return out.lengthSq() > 1e-8 ? out.normalize() : out.set(0, 0, -1);
    }

    const tanTheta = (speedSq - Math.sqrt(discriminant)) / (gravity * horizontalDistance);
    const cosTheta = 1 / Math.sqrt(1 + tanTheta * tanTheta);
    const sinTheta = tanTheta * cosTheta;
    const invHorizontal = 1 / horizontalDistance;

    return out.set(
      dx * invHorizontal * cosTheta,
      sinTheta,
      dz * invHorizontal * cosTheta
    ).normalize();
  }

  public fixedUpdate(
    dt: number,
    fireHeld: boolean,
    secondaryHeld: boolean,
    muzzlePosition: Vec3,
    aimDirection: Vec3,
    team: Team.A | Team.B,
    playerPosition: Vec3,
    playerWeaponEnabled: boolean,
    playerDamageable: boolean
  ): void {
    this.b367NativeFrame++;
    const profile = this.currentPlayerWeapon;
    const risingFire = fireHeld && !this.wasFireHeld;
    const fallingFire = !fireHeld && this.wasFireHeld;

    this.fireCooldown = Math.max(-0.5, this.fireCooldown - dt);
    // Native physical SOURCE SHOOTER/DUALIES must start a fresh press at real cadence.
    // Both SHOOTER and DUALIES add their interval to the countdown;
    // After idle, -0.5s cooldown debt otherwise floods the first held burst.
    // Preserve genuine 60 Hz cadence, all paid ink/projectiles and
    // post-roll DUALIES focus. Other weapons and frozen T20 unchanged.
    if((this.b345SourceShooterOpeningEnabled||this.f4PhysicalHitCueOn)&&
       (profile.weaponClass==='SHOOTER'||
        profile.weaponClass==='DUALIES')&&risingFire&&
       playerWeaponEnabled){
      const bounded=b345BoundOpeningCooldown(this.fireCooldown,dt);
      if(this.b345SourceShooterOpeningEnabled&&bounded>this.fireCooldown)this.b345RealOpeningClamps++;
      this.fireCooldown=bounded;
    }
    this.burstCooldown = Math.max(-0.5, this.burstCooldown - dt);
    this.rollPaintCooldown = Math.max(-0.5, this.rollPaintCooldown - dt);
    this.meleeCooldown = Math.max(-0.5, this.meleeCooldown - dt);
    this.dualiesFocusSeconds = Math.max(0, this.dualiesFocusSeconds - dt);
    this.guardBreakSeconds = Math.max(0, this.guardBreakSeconds - dt);

    const guarding =
      profile.weaponClass === 'BRELLA' &&
      secondaryHeld &&
      this.guardBreakSeconds <= 0 &&
      this.guardHp > 0 &&
      playerWeaponEnabled;

    if (!guarding && this.guardBreakSeconds <= 0) {
      this.guardHp = Math.min(100, this.guardHp + 28 * dt);
    }
    this.stats.playerWeaponGuarding = guarding;
    this.stats.playerWeaponGuardHp = this.guardHp;
    this.currentHumanTeam = team;
    this.currentHumanPosition.copy(playerPosition);
    this.currentHumanAimDirection.copy(aimDirection);
    this.currentHumanDamageable = playerDamageable;
    this.currentHumanGuarding = guarding;
    this.updateGuardVisual(guarding, team, playerPosition, aimDirection);

    if (playerWeaponEnabled) {
      this.updatePlayerWeapon(
        dt,
        profile,
        fireHeld,
        risingFire,
        fallingFire,
        guarding,
        muzzlePosition,
        aimDirection,
        team,
        playerPosition
      );
    } else {
      this.chargeSeconds = 0;
      this.burstShotsRemaining = 0;
      this.splatlingStoredChargeSeconds = 0;
      this.stats.playerWeaponChargePercent = 0;
      this.stats.playerWeaponChargeRing = 0;
      this.stats.playerWeaponAction = 'LOCKED';
    }

    this.feedback.updateChargeVisual(
      profile,
      team,
      muzzlePosition,
      aimDirection,
      chargeFraction(profile, this.chargeSeconds),
      playerDamageable && fireHeld && isChargeWeaponClass(profile.weaponClass)
    );
    this.wasFireHeld = fireHeld;

    this.processDelayedBursts(dt);
    this.spawnQueuedCpuShots(
      team,
      playerPosition,
      playerDamageable,
      guarding,
      aimDirection
    );

    let active = 0;
    for (const slot of this.slots) {
      if (!slot.active) continue;

      slot.previousPosition.copy(slot.position);
      // Native SOURCE must resolve the physically remaining fraction of
      // its final 60 Hz tick before TTL retirement. Otherwise a genuine
      // player, CPU or Rapier contact in the last few milliseconds vanishes.
      // Never extend the true lifetime or alter frozen T20 projectile steps.
      const sourceLifetime=this.nativeSourceHumanPhysicalMode!==null;
      const flightDt=sourceLifetime?Math.min(dt,Math.max(0,slot.ttl)):dt;
      slot.ttl -= dt;
      slot.trailPaintCooldown -= dt;

      if (slot.ttl <= 0 && (!sourceLifetime || flightDt <= 0)) {
        this.finishProjectile(slot, slot.position, null, 'TTL');
        continue;
      }

      const previous = slot.position.clone();
      slot.velocity.y -= slot.gravity * flightDt;
      this.delta.copy(slot.velocity).mulScalar(flightDt);
      const next = slot.position.clone().add(this.delta);

      const paintHit = this.findNearestSurfaceHit(previous, next);
      const blockerHit = this.physics.castStageSegment(previous, next, 'ink-projectile');
      const qaHit = slot.sourceKind === 'HUMAN'
        ? this.combatTargets.findNearestHit(previous, next, slot.team)
        : null;
      const cpuHit = this.cpuAgents.findNearestCombatHit(previous, next, slot.team);
      // The original 180s player is either an actual Rapier HUMAN capsule
      // or a lowered SQUID sphere. CPU MAIN bullets must use the same
      // collision as real thrown SUBs; an HP-zero human cannot absorb a
      // second bullet later in this same native frame.
      const playerHitDistance = (
        playerDamageable &&
        slot.sourceKind === 'CPU' &&
        slot.team !== team &&
        (!this.nativeSourceHumanPhysicalMode||this.resources.currentHp>0)
      )
        ? (this.nativeSourceHumanPhysicalMode
          ? this.findNativeSourceHumanPhysicalHit(
              previous,next,slot.team)?.distance??null
          : segmentSphereDistance(
              previous,next,playerPosition,
              GAME_CONFIG.cpu.playerHitRadiusMeters))
        : null;

      // SOURCE pellets respect the nearest registered Rapier blocker.
      // The legacy near-coplanar paint tolerance remains outside SOURCE.
      const paintWins=paintHit&&originalSourcePaintBeforeRapier(
        paintHit,blockerHit,!!this.nativeSourceHumanPhysicalMode
      );
      // In genuine SOURCE combat, actor contact never passes an earlier
      // registered Rapier solid; near-coplanar paint priority is separate.
      // Frozen T20 keeps its historical contact order.
      const worldDistance = this.nativeSourceHumanPhysicalMode
        ? Math.min(paintHit?.distance??Infinity,
          blockerHit?.distance??Infinity)
        : paintWins
          ? paintHit.distance
          : (blockerHit?.distance??Infinity);

      let combatDistance = Number.POSITIVE_INFINITY;
      let combatKind: 'QA' | 'CPU' | 'PLAYER' | null = null;
      if (qaHit && qaHit.distance < combatDistance) {
        combatDistance = qaHit.distance;
        combatKind = 'QA';
      }
      if (cpuHit && cpuHit.distance < combatDistance) {
        combatDistance = cpuHit.distance;
        combatKind = 'CPU';
      }
      if (playerHitDistance !== null && playerHitDistance < combatDistance) {
        combatDistance = playerHitDistance;
        combatKind = 'PLAYER';
      }

      // SOURCE uses the actual original Rapier/paint/actor collision for
      // this entire 60Hz segment. A trail stamp at "next" BEFORE the hit
      // query used to paint THROUGH a registered wall during the terminal
      // tick (especially genuine CPU SLOSHER shots). Only a physically
      // unobstructed SOURCE segment may issue an in-flight MidDroplet.
      // The proper original paint impact remains handled below; the
      // frozen non-SOURCE trail behavior stays exactly as before.
      const sourceTerminalTrail=this.nativeSourceHumanPhysicalMode!==null&&
        (!!paintHit||!!blockerHit||
         (!!combatKind&&
          combatDistance + GAME_CONFIG.combat.hitPriorityEpsilonMeters <
           worldDistance));
      if(slot.trailPaintRadius>0&&slot.trailPaintCooldown<=0&&
         !sourceTerminalTrail){
        this.paintWorldStamp(
          slot.team,next,slot.trailPaintRadius*1.15,
          slot.trailPaintRadius*0.62,slot.velocity,1.7,
          PaintEventType.MidDroplet,
          slot.sourceKind==='HUMAN'?PaintSource.Human:PaintSource.Cpu,
          slot.sourceKind==='CPU'?slot.sourceId:undefined
        );
        slot.trailPaintCooldown=0.085;
      }

      if (
        combatKind &&
        combatDistance + GAME_CONFIG.combat.hitPriorityEpsilonMeters < worldDistance
      ) {
        let combatPoint = next.clone();
        if (combatKind === 'QA' && qaHit) {
          combatPoint = qaHit.point.clone();
          this.combatTargets.applyProjectileHit(qaHit, slot.damage);
        } else if (combatKind === 'CPU' && cpuHit) {
          combatPoint = cpuHit.point.clone();
          // Enemy HP may have absorbed this hit via guard: inspect actual
          // post-damage counter, never treat a ray match as a true hit.
          const beforeHit=this.stats.humanCpuDirectHits;
          const resolved=this.cpuAgents.applyProjectileHit(
             cpuHit,slot.damage,slot.sourceKind,
             slot.sourceKind==='CPU'?slot.sourceId:undefined);
          this.recordB367RealCpuDamage(
           resolved,slot.weaponId,cpuHit.botId,slot.sourceKind);
          const originalConfirmedCue=b351RealCpuDamageCue(
           this.b351CueOn,slot.sourceKind,slot.weaponId,beforeHit,
           this.stats.humanCpuDirectHits,this.b367SelectedRealLoadout);
          if(resolved!==null&&resolved.realHpLoss>0&&!resolved.shieldAbsorbed&&
             resolved.botId===cpuHit.botId&&resolved.sourceKind==='HUMAN'&&
             (originalConfirmedCue||this.f4PhysicalHitCueOn)){
            if(originalConfirmedCue)this.b351TrueDamageCues++;
            if(this.f4PhysicalHitCueOn)this.f4ConfirmedDamageCues++;
            this.feedback.confirmedHumanCpuDamage(slot.team,combatPoint,
              weaponProfile(slot.weaponId));
          }
        } else if (combatKind === 'PLAYER') {
          combatPoint = pointOnSegment(previous, next, combatDistance);
          if (guarding && (this.nativeSourceHumanPhysicalMode
            ? this.isNativeSourceGuardBlockingContact(
                slot,combatPoint,playerPosition,aimDirection)
            : this.isGuardBlocking(slot,playerPosition,aimDirection))) {
            this.guardHp = Math.max(0, this.guardHp - slot.damage);
            this.stats.playerWeaponGuardBlocks += 1;
            this.stats.playerWeaponGuardHp = this.guardHp;
            if (this.guardHp <= 0) {
              this.guardBreakSeconds = 2.5;
              this.guardEntity.enabled = false;
              this.stats.playerWeaponAction = 'GUARD_BREAK';
            }
          } else {
            const hpLoss=this.resources.applyDamage(slot.damage);
            this.confirmNativeHumanDamage(hpLoss,combatPoint,slot.team);
            this.recordCpuPlayerDamageHit(hpLoss);
          }
        }

        this.finishProjectile(slot, combatPoint, null,
          combatKind==='CPU'?'REAL_CPU_HIT':
          combatKind==='PLAYER'?'REAL_PLAYER_HIT':'QA_TARGET_HIT');
        continue;
      }

      if (paintWins) {
        this.enqueueImpact(
          slot.team,
          paintHit,
          slot.paintRadius,
          slot.sourceKind === 'HUMAN' ? PaintSource.Human : PaintSource.Cpu,
          slot.sourceKind === 'CPU' ? slot.sourceId : undefined,
          slot.qaSourceAim
        );
        this.finishProjectile(slot, paintHit.worldPoint, paintHit, 'ORIGINAL_PAINTABLE');
        continue;
      }

      if (blockerHit) {
        this.finishProjectile(slot, blockerHit.point, null, 'ORIGINAL_SOLID');
        continue;
      }

      // An unobstructed SOURCE shot still physically flies through its
      // remaining lifetime before being retired at the reached position.
      if(sourceLifetime&&slot.ttl<=0){
        this.finishProjectile(slot,next,null,'TTL');
        continue;
      }
      slot.position.copy(next);
      slot.entity.setPosition(slot.position);
      active += 1;
    }

    this.stats.activeProjectiles = active;
  }

  public render(alpha: number): void {
    const t = Math.max(0, Math.min(1, alpha));
    for (const slot of this.slots) {
      if (!slot.active) continue;
      slot.entity.setPosition(
        slot.previousPosition.x + (slot.position.x - slot.previousPosition.x) * t,
        slot.previousPosition.y + (slot.position.y - slot.previousPosition.y) * t,
        slot.previousPosition.z + (slot.position.z - slot.previousPosition.z) * t
      );
    }
  }

  /** SOURCE human grounded melee paints from actual ORIGINAL Rapier foot,
   * This research-branch change is static-build-only: no native Chromium.
   * not the elevated capsule center. Damage, actors, nav and clock unchanged. */
  private sourceHumanGroundMeleePaintFoot(body:Vec3):Vec3|null{
    if(!this.nativeSourceHumanPhysicalMode||
       this.nativeSourceHumanPhysicalMode()!=='HUMAN')return null;
    const hit=this.physics.castCharacterFootSupport(body,
      PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,'HUMAN');
    return sourceNativeMeleePaintFoot(body,this.stats.playerGrounded,hit);
  }

  /** Only SOURCE CPU melee: bot.position is the actual Crowd/Rapier
   * FOOT, not the HUMAN capsule center. Check the registered physical
   * support at that exact foot before selecting original ink backing.
   * Missing or displaced support cannot mint paint on another layer. */
  private sourceOriginalCpuMeleePaintFoot(foot:Vec3):Vec3|null{
    if(![foot.x,foot.y,foot.z].every(Number.isFinite))return null;
    const offset=PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters;
    const sampleBody=new Vec3(foot.x,foot.y+offset,foot.z);
    const hit=this.physics.castCharacterFootSupport(
      sampleBody,offset,'HUMAN');
    return sourceNativeMeleePaintFoot(sampleBody,true,hit);
  }

  /** Choose only the original Rapier-backed paint surface BEFORE
   * planar ranking. A closer, different layer cannot suppress supported
   * ROLLER / BRUSH / SPLATANA ink. No new collision or scoring grants. */
  private sourceNativeMeleeApprovedSurfaceId(foot:Vec3,target:Vec3):
    string|null{
    if(![foot.x,foot.y,foot.z,target.x,target.y,target.z]
      .every(Number.isFinite))return null;
    const offset=PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters;
    const hit=this.physics.castCharacterFootSupport(
      new Vec3(target.x,target.y+offset,target.z),offset,'HUMAN');
    if(!hit?.solidId)return null;
    const from=new Vec3(foot.x,foot.y+.08,foot.z);
    const to=new Vec3(hit.point.x,hit.point.y+.08,hit.point.z);
    const block=this.physics.castStageSegment(from,to,'ink-projectile');
    const id=hit.solidId+':paint';
    return sourceNativeMeleeStampAllowed(foot,target,id,hit,
      block?.distance??null)?id:null;
  }

  private sourceHumanMeleeStampOrigin(origin:Vec3,source:PaintSource):
    Vec3|undefined{
    return this.nativeSourceHumanPhysicalMode&&this.stats.playerGrounded&&
      source===PaintSource.Human?origin:undefined;
  }

  private updatePlayerWeapon(
    dt: number,
    profile: WeaponProfile,
    fireHeld: boolean,
    risingFire: boolean,
    fallingFire: boolean,
    guarding: boolean,
    muzzlePosition: Vec3,
    aimDirection: Vec3,
    team: Team.A | Team.B,
    playerPosition: Vec3
  ): void {
    this.stats.playerWeaponAction = guarding ? 'GUARD' : 'READY';
    const groundedSourceMelee=this.nativeSourceHumanPhysicalMode!==null&&
      this.stats.playerGrounded&&
      (profile.weaponClass==='ROLLER'||profile.weaponClass==='BRUSH'||
       profile.weaponClass==='SPLATANA')&&(fireHeld||fallingFire);
    const paintOrigin=groundedSourceMelee?
      this.sourceHumanGroundMeleePaintFoot(playerPosition):playerPosition;

    switch (profile.weaponClass) {
      case 'SHOOTER':
        this.updateShooter(profile, fireHeld, muzzlePosition, aimDirection, team);
        break;
      case 'DUALIES':
        this.updateDualies(profile, fireHeld, muzzlePosition, aimDirection, team);
        break;
      case 'CHARGER':
        this.updateCharger(dt, profile, fireHeld, fallingFire, muzzlePosition, aimDirection, team);
        break;
      case 'BLASTER':
        this.updateBlaster(profile, fireHeld, muzzlePosition, aimDirection, team);
        break;
      case 'ROLLER':
        this.updateRoller(profile, fireHeld, risingFire, playerPosition, paintOrigin, aimDirection, team);
        break;
      case 'BRUSH':
        this.updateBrush(profile, fireHeld, playerPosition, paintOrigin, aimDirection, team);
        break;
      case 'SLOSHER':
        this.updateSlosher(profile, fireHeld, muzzlePosition, aimDirection, team);
        break;
      case 'SPLATLING':
        this.updateSplatling(dt, profile, fireHeld, fallingFire, muzzlePosition, aimDirection, team);
        break;
      case 'BRELLA':
        this.updateBrella(profile, fireHeld, guarding, muzzlePosition, aimDirection, team);
        break;
      case 'STRINGER':
        this.updateStringer(dt, profile, fireHeld, fallingFire, muzzlePosition, aimDirection, team);
        break;
      case 'SPLATANA':
        this.updateSplatana(dt, profile, fireHeld, fallingFire, playerPosition, paintOrigin, muzzlePosition, aimDirection, team);
        break;
    }
  }

  private updateShooter(
    profile: WeaponProfile,
    fireHeld: boolean,
    origin: Vec3,
    direction: Vec3,
    team: Team.A | Team.B
  ): void {
    this.stats.playerWeaponChargePercent = 0;
    if (!fireHeld || this.fireCooldown > 0) return;
    // B348 only the source-validated Pulse Sprayer research candidate.
    // The physical projectile spawning/impact and ink cost stay original.
    const hypothesis=this.b348ShooterCandidateEnabled&&
     profile.id==='pulse-sprayer'
      ?b348CandidateShooterAngles(
        this.b348AcceptedHumanShots+1,this.stats.playerGrounded)
      :null;
    let physicalDirection=direction;
    if(hypothesis){
      const yaw=rotateYaw(direction,hypothesis.yawDegrees);
      const h=Math.hypot(yaw.x,yaw.z);
      const theta=Math.atan2(yaw.y,h)+
       hypothesis.pitchDegrees*Math.PI/180;
      physicalDirection=h>1e-8
       ?new Vec3(yaw.x/h*Math.cos(theta),Math.sin(theta),
          yaw.z/h*Math.cos(theta)).normalize()
       :yaw;
    }
    if (this.fireProjectiles(profile, origin, physicalDirection, team, 1, profile.spreadDegrees, 0)) {
      if(hypothesis){
        this.b348AcceptedHumanShots++;
        if(hypothesis.grounded)this.b348GroundShots++;
        else this.b348AirShots++;
        this.b348LastYaw=hypothesis.yawDegrees;
        this.b348LastPitch=hypothesis.pitchDegrees;
      }
      this.fireCooldown += profile.fireIntervalSeconds;
      this.stats.playerWeaponAction = 'AUTO_FIRE';
    } else {
      this.fireCooldown = GAME_CONFIG.inkEconomy.dryFireRetrySeconds;
    }
  }

  private updateDualies(
    profile: WeaponProfile,
    fireHeld: boolean,
    origin: Vec3,
    direction: Vec3,
    team: Team.A | Team.B
  ): void {
    this.stats.playerWeaponChargePercent = 0;
    if (!fireHeld || this.fireCooldown > 0) {
      if (this.dualiesFocusSeconds > 0) this.stats.playerWeaponAction = 'POST_ROLL_FOCUS';
      return;
    }

    const focused = this.dualiesFocusSeconds > 0;
    const spread = focused ? 0.65 : profile.spreadDegrees;
    const cadence = focused ? 0.062 : profile.fireIntervalSeconds;
    if (this.fireProjectiles(profile, origin, direction, team, 2, spread, 0)) {
      this.fireCooldown += cadence;
      this.stats.playerWeaponAction = focused ? 'DUAL_FOCUS' : 'DUAL_FIRE';
    } else {
      this.fireCooldown = GAME_CONFIG.inkEconomy.dryFireRetrySeconds;
    }
  }

  private updateCharger(
    dt: number,
    profile: WeaponProfile,
    fireHeld: boolean,
    fallingFire: boolean,
    origin: Vec3,
    direction: Vec3,
    team: Team.A | Team.B
  ): void {
    if (fireHeld) {
      this.chargeSeconds = Math.min(profile.chargeSeconds, this.chargeSeconds + dt);
      this.stats.playerWeaponChargePercent = chargeFraction(profile, this.chargeSeconds) * 100;
      this.stats.playerWeaponAction = 'CHARGING_BEAM';
      return;
    }

    if (fallingFire && this.chargeSeconds >= profile.minChargeSeconds && this.fireCooldown <= 0) {
      const charge = chargeFraction(profile, this.chargeSeconds);
      if (this.fireChargerRay(profile, origin, direction, team, charge)) {
        this.fireCooldown = profile.fireIntervalSeconds;
        this.stats.playerWeaponAction = charge >= 0.98 ? 'FULL_CHARGE_SHOT' : 'PARTIAL_CHARGE_SHOT';
      }
    }

    this.chargeSeconds = 0;
    this.stats.playerWeaponChargePercent = 0;
  }

  private updateBlaster(
    profile: WeaponProfile,
    fireHeld: boolean,
    origin: Vec3,
    direction: Vec3,
    team: Team.A | Team.B
  ): void {
    this.stats.playerWeaponChargePercent = 0;
    if (!fireHeld || this.fireCooldown > 0) return;
    if (this.fireProjectiles(profile, origin, direction, team, 1, 0, 0)) {
      this.fireCooldown = profile.fireIntervalSeconds;
      this.stats.playerWeaponAction = 'BLAST_SHOT';
    }
  }

  private updateRoller(
    profile: WeaponProfile,
    fireHeld: boolean,
    risingFire: boolean,
    playerPosition: Vec3,
    paintOrigin: Vec3 | null,
    direction: Vec3,
    team: Team.A | Team.B
  ): void {
    this.stats.playerWeaponChargePercent = 0;

    if (risingFire && this.fireCooldown <= 0) {
      if (this.resources.tryConsumeShotInk(profile.inkCost)) {
        const airborne = !this.stats.playerGrounded;
        this.rollerFlick(profile, playerPosition, paintOrigin, direction, team, airborne);
        this.fireCooldown = profile.fireIntervalSeconds;
        this.stats.playerWeaponAction = airborne ? 'VERTICAL_FLICK' : 'HORIZONTAL_FLICK';
      }
    }

    if (
      fireHeld &&
      this.stats.playerSpeedMetersPerSecond > 0.25 &&
      this.rollPaintCooldown <= 0
    ) {
      if (this.resources.tryConsumeShotInk(profile.rollPaintInkCost)) {
        if(paintOrigin)this.paintWorldStamp(
          team,
          paintOrigin,
          profile.rollPaintRadiusMeters * 1.28,
          profile.rollPaintRadiusMeters * 0.72,
          direction,
          0.8,
          PaintEventType.Foot,PaintSource.Human,undefined,
          paintOrigin?this.sourceHumanMeleeStampOrigin(
            paintOrigin,PaintSource.Human):undefined
        );
        if (this.meleeCooldown <= 0) {
          const contact = playerPosition.clone().add(flattened(direction).mulScalar(0.72));
          this.applyMeleeDamage(contact,0.88,38,team,playerPosition,true);
          this.meleeCooldown = 0.18;
        }
        this.rollPaintCooldown = 0.075;
        this.stats.playerWeaponAction = 'ROLLING';
      }
    }
  }

  private updateBrush(
    profile: WeaponProfile,
    fireHeld: boolean,
    playerPosition: Vec3,
    paintOrigin: Vec3 | null,
    direction: Vec3,
    team: Team.A | Team.B
  ): void {
    this.stats.playerWeaponChargePercent = 0;
    if (!fireHeld || this.fireCooldown > 0) return;
    if (!this.resources.tryConsumeShotInk(profile.inkCost)) {
      this.fireCooldown = GAME_CONFIG.inkEconomy.dryFireRetrySeconds;
      return;
    }

    const forward = flattened(direction);
    const center = playerPosition.clone().add(forward.clone().mulScalar(1.05));
    this.applyMeleeDamage(center,1.22,24,team,playerPosition,true);
    if(paintOrigin)this.paintFan(team, paintOrigin, forward, 1.95, 1.35, 5, 0.42, PaintEventType.Impact);
    this.feedback.melee(team, center, profile, 0.82);
    this.fireCooldown = profile.fireIntervalSeconds;
    this.stats.playerWeaponAction = 'BRUSH_SWIPE';
  }

  private updateSlosher(
    profile: WeaponProfile,
    fireHeld: boolean,
    origin: Vec3,
    direction: Vec3,
    team: Team.A | Team.B
  ): void {
    this.stats.playerWeaponChargePercent = 0;
    if (!fireHeld || this.fireCooldown > 0) return;

    const lobDirection = direction.clone();
    lobDirection.y = Math.max(lobDirection.y, 0.16);
    lobDirection.normalize();

    if (this.fireProjectiles(profile, origin, lobDirection, team, 1, 0, 0, {
      trailPaintRadius: 0.34
    })) {
      this.fireCooldown = profile.fireIntervalSeconds;
      this.stats.playerWeaponAction = 'SLOSH';
    }
  }

  private updateSplatling(
    dt: number,
    profile: WeaponProfile,
    fireHeld: boolean,
    fallingFire: boolean,
    origin: Vec3,
    direction: Vec3,
    team: Team.A | Team.B
  ): void {
    if (this.burstShotsRemaining > 0) {
      const stage = chargeStageProgress(profile, this.splatlingStoredChargeSeconds);
      const speedMultiplier = lerp(0.55, 1.0, stage.first);
      const spread = lerp(1.8, 0.8, stage.first);
      this.stats.playerWeaponChargeRing = stage.full ? 2 : stage.firstReached ? 1 : 0;
      this.stats.playerWeaponAction = stage.full
        ? 'SPIN_BURST_R2'
        : stage.firstReached ? 'SPIN_BURST_R1' : 'SPIN_BURST_PARTIAL';

      if (this.burstCooldown <= 0) {
        // A committed genuine SOURCE SPLATLING burst must not disappear
        // merely because the finite REAL projectile pool is momentarily
        // full. Wait for an actual free slot without consuming ink,
        // inventing a projectile or accruing catch-up fire cadence.
        // Legacy T20 and other non-B343 modes remain unchanged.
        if (this.b343SourceVolleyAtomic &&
            !this.slots.some((slot) => !slot.active)) {
          this.burstCooldown = 0;
          return;
        }
        if (this.fireProjectiles(profile, origin, direction, team, 1, spread, 0, {
          speedMultiplier
        })) {
          this.burstShotsRemaining -= 1;
          this.burstCooldown += profile.burstIntervalSeconds;
          if (this.burstShotsRemaining <= 0) {
            this.splatlingStoredChargeSeconds = 0;
            this.stats.playerWeaponChargeRing = 0;
          }
        } else {
          this.burstShotsRemaining = 0;
          this.splatlingStoredChargeSeconds = 0;
          this.stats.playerWeaponChargeRing = 0;
        }
      }
      return;
    }

    if (fireHeld) {
      this.chargeSeconds = Math.min(profile.chargeSeconds, this.chargeSeconds + dt);
      const stage = chargeStageProgress(profile, this.chargeSeconds);
      this.stats.playerWeaponChargePercent = chargeFraction(profile, this.chargeSeconds) * 100;
      this.stats.playerWeaponChargeRing = stage.full ? 2 : stage.firstReached ? 1 : 0;
      this.stats.playerWeaponAction = stage.firstReached ? 'SPIN_CHARGE_R2' : 'SPIN_CHARGE_R1';
      return;
    }

    if (fallingFire && this.chargeSeconds >= profile.minChargeSeconds) {
      const stage = chargeStageProgress(profile, this.chargeSeconds);
      const firstRingShots = Math.max(3, Math.round(profile.burstMaxShots * 0.5));
      this.burstShotsRemaining = stage.firstReached
        ? Math.round(lerp(firstRingShots, profile.burstMaxShots, stage.second))
        : Math.max(3, Math.round(firstRingShots * stage.first));
      this.splatlingStoredChargeSeconds = this.chargeSeconds;
      this.burstCooldown = 0;
      this.stats.playerWeaponChargeRing = stage.full ? 2 : stage.firstReached ? 1 : 0;
      this.stats.playerWeaponAction = stage.full
        ? 'SPIN_RELEASE_R2'
        : stage.firstReached ? 'SPIN_RELEASE_R1' : 'SPIN_RELEASE_PARTIAL';
    }

    this.chargeSeconds = 0;
    this.stats.playerWeaponChargePercent = 0;
  }

  private updateBrella(
    profile: WeaponProfile,
    fireHeld: boolean,
    guarding: boolean,
    origin: Vec3,
    direction: Vec3,
    team: Team.A | Team.B
  ): void {
    this.stats.playerWeaponChargePercent = 0;
    if (guarding) {
      this.stats.playerWeaponAction = this.guardBreakSeconds > 0 ? 'GUARD_BREAK' : 'GUARD';
      return;
    }
    if (!fireHeld || this.fireCooldown > 0) return;

    if (this.fireProjectiles(profile, origin, direction, team, profile.pelletCount, profile.spreadDegrees, 0)) {
      this.fireCooldown = profile.fireIntervalSeconds;
      this.stats.playerWeaponAction = 'BRELLA_BURST';
    }
  }

  private updateStringer(
    dt: number,
    profile: WeaponProfile,
    fireHeld: boolean,
    fallingFire: boolean,
    origin: Vec3,
    direction: Vec3,
    team: Team.A | Team.B
  ): void {
    if (fireHeld) {
      this.chargeSeconds = Math.min(profile.chargeSeconds, this.chargeSeconds + dt);
      const stage = chargeStageProgress(profile, this.chargeSeconds);
      this.stats.playerWeaponChargePercent = chargeFraction(profile, this.chargeSeconds) * 100;
      this.stats.playerWeaponChargeRing = stage.full ? 2 : stage.firstReached ? 1 : 0;
      this.stats.playerWeaponAction = stage.firstReached ? 'STRING_CHARGE_R2' : 'STRING_CHARGE_R1';
      return;
    }

    if (
      fallingFire &&
      this.fireCooldown <= 0 &&
      this.chargeSeconds >= profile.minChargeSeconds
    ) {
      const charge = chargeFraction(profile, this.chargeSeconds);
      const stage = chargeStageProgress(profile, this.chargeSeconds);
      const spread = stage.firstReached
        ? lerp(profile.spreadDegrees, 0, stage.second)
        : profile.spreadDegrees;
      const directDamage = lerp(30, 35, stage.first);
      const speedMultiplier = stage.firstReached
        ? lerp(1.0, profile.chargeSpeedMultiplier, stage.second)
        : lerp(0.78, 1.0, stage.first);
      const paintMultiplier = stage.firstReached
        ? lerp(1.0, profile.chargePaintMultiplier, stage.second)
        : lerp(0.88, 1.0, stage.first);
      const inkCost = stage.firstReached
        ? lerp(6.0, 8.5, stage.second)
        : lerp(5.0, 6.0, stage.first);

      if (this.fireProjectiles(profile, origin, direction, team, 3, spread, charge, {
        inkCost,
        damageMultiplier: directDamage / profile.damage,
        speedMultiplier,
        paintMultiplier,
        delayedBurstSeconds: stage.firstReached ? 0.75 : 0,
        delayedBurstRadius: stage.firstReached ? lerp(0.78, 1.02, stage.second) : 0,
        delayedBurstDamage: stage.firstReached ? 30 : 0,
        delayedBurstPaintRadius: stage.firstReached ? lerp(0.65, 0.90, stage.second) : 0
      })) {
        this.fireCooldown = profile.fireIntervalSeconds;
        this.stats.playerWeaponAction = stage.full
          ? 'EXPLOSIVE_TRISHOT_R2'
          : stage.firstReached ? 'EXPLOSIVE_TRISHOT_R1' : 'TRISHOT';
      }
    }

    this.chargeSeconds = 0;
    this.stats.playerWeaponChargePercent = 0;
    this.stats.playerWeaponChargeRing = 0;
  }

  private updateSplatana(
    dt: number,
    profile: WeaponProfile,
    fireHeld: boolean,
    fallingFire: boolean,
    playerPosition: Vec3,
    paintOrigin: Vec3 | null,
    origin: Vec3,
    direction: Vec3,
    team: Team.A | Team.B
  ): void {
    if (fireHeld) {
      this.chargeSeconds = Math.min(profile.chargeSeconds, this.chargeSeconds + dt);
      this.stats.playerWeaponChargePercent = chargeFraction(profile, this.chargeSeconds) * 100;
      this.stats.playerWeaponAction = 'SABER_CHARGE';
      return;
    }

    if (fallingFire && this.fireCooldown <= 0) {
      const charge = chargeFraction(profile, this.chargeSeconds);
      if (this.resources.tryConsumeShotInk(profile.inkCost)) {
        const forward = flattened(direction);
        const center = playerPosition.clone().add(forward.clone().mulScalar(charge >= 0.62 ? 1.15 : 0.92));
        const meleeDamage = charge >= 0.62 ? 95 : 42;
        const meleeRadius = charge >= 0.62 ? 1.05 : 0.82;
        this.applyMeleeDamage(center,meleeRadius,meleeDamage,team,playerPosition,true);
        if(paintOrigin)this.paintSlash(team, paintOrigin, forward, charge);

        const slot = this.slots.find((candidate) => !candidate.active);
        if (slot) {
          this.spawnProjectile(
            slot,
            profile,
            origin,
            direction,
            team,
            profile.speedMetersPerSecond * lerp(1, profile.chargeSpeedMultiplier, charge),
            profile.gravityMetersPerSecond2,
            profile.lifeSeconds,
            profile.visualDiameterMeters * lerp(1, 1.55, charge),
            lerp(profile.damage, profile.damage * 1.65, charge),
            profile.paintRadiusMeters * lerp(1, profile.chargePaintMultiplier, charge),
            0,
            0,
            0,
            0,
            0,
            0,
            0
          );
        }

        this.feedback.melee(team, center, profile, charge >= 0.62 ? 1.45 : 0.95);
        this.fireCooldown = profile.fireIntervalSeconds;
        this.stats.playerWeaponAction = charge >= 0.62 ? 'CHARGED_SLASH' : 'QUICK_SLASH';
      }
    }

    this.chargeSeconds = 0;
    this.stats.playerWeaponChargePercent = 0;
  }

  private rollerFlick(
    profile: WeaponProfile,
    playerPosition: Vec3,
    paintOrigin: Vec3 | null,
    direction: Vec3,
    team: Team.A | Team.B,
    airborne: boolean
  ): void {
    const forward = flattened(direction);
    const center = playerPosition.clone().add(forward.clone().mulScalar(airborne ? 1.65 : 1.25));
    this.applyMeleeDamage(center,airborne ? 1.05 : 1.55,
      airborne ? 72 : 58,team,playerPosition,true);

    if(paintOrigin&&airborne){
      for (let i = 1; i <= 5; i += 1) {
        const point = paintOrigin.clone().add(forward.clone().mulScalar(i * 0.85));
        this.paintWorldStamp(team, point, 0.48, 0.26, forward, 1.2, PaintEventType.Impact);
      }
    }else if(paintOrigin){
      this.paintFan(team, paintOrigin, forward, 2.9, 2.4, 7, 0.58, PaintEventType.Impact);
    }

    this.feedback.melee(team, center, profile, airborne ? 1.15 : 1.45);
  }

  private fireChargerRay(
    profile: WeaponProfile,
    origin: Vec3,
    direction: Vec3,
    team: Team.A | Team.B,
    charge: number
  ): boolean {
    if (!this.resources.tryConsumeShotInk(profile.inkCost)) return false;

    const range = lerp(11, 30, charge);
    const damage = lerp(profile.damage * 0.72, profile.damage * profile.chargeDamageMultiplier, charge);
    const paintRadius = profile.paintRadiusMeters * lerp(0.72, profile.chargePaintMultiplier, charge);
    const result = this.resolveDirectRay(origin, direction, range, team, damage);

    if (result.paintHit) {
      this.enqueueChargerLine(team, result.paintHit, direction, paintRadius, charge);
    }

    this.feedback.beam(team, origin, result.point, profile);
    return true;
  }

  private resolveDirectRay(
    origin: Vec3,
    direction: Vec3,
    range: number,
    team: Team.A | Team.B,
    damage: number
  ): DirectRayResult {
    const rayDirection = direction.clone().normalize();
    const end = origin.clone().add(rayDirection.clone().mulScalar(range));

    const paintHit = this.findNearestSurfaceHit(origin, end);
    const blockerHit = this.physics.castStageSegment(origin, end, 'ink-projectile');
    const qaHit = this.combatTargets.findNearestHit(origin, end, team);
    const cpuHit = this.cpuAgents.findNearestCombatHit(origin, end, team);

    // SOURCE human charger paint never passes a nearer original wall.
    const paintWins=paintHit&&originalSourcePaintBeforeRapier(
      paintHit,blockerHit,!!this.nativeSourceHumanPhysicalMode
    );
    // Genuine SOURCE rays must respect the nearest real stage blocker,
    // independent of the small paint/solid visual priority tolerance.
    const worldDistance = this.nativeSourceHumanPhysicalMode
      ? Math.min(paintHit?.distance??range,
        blockerHit?.distance??range)
      : paintWins
        ? paintHit.distance
        : (blockerHit?.distance??range);

    let combatDistance = Number.POSITIVE_INFINITY;
    let combatKind: 'QA' | 'CPU' | null = null;
    if (qaHit && qaHit.distance < combatDistance) {
      combatDistance = qaHit.distance;
      combatKind = 'QA';
    }
    if (cpuHit && cpuHit.distance < combatDistance) {
      combatDistance = cpuHit.distance;
      combatKind = 'CPU';
    }

    if (
      combatKind &&
      combatDistance + GAME_CONFIG.combat.hitPriorityEpsilonMeters < worldDistance
    ) {
      if (combatKind === 'QA' && qaHit) this.combatTargets.applyProjectileHit(qaHit, damage);
      if (combatKind === 'CPU' && cpuHit) {
        const beforeHit=this.stats.humanCpuDirectHits;
        const resolved=this.cpuAgents.applyProjectileHit(cpuHit,damage,'HUMAN');
        // Native CHARGER uses a physical collision-ordered ray, not a
        // projectile slot. Record only its REAL post-shield HP outcome.
        this.recordB367RealCpuDamage(resolved,
         this.currentPlayerWeapon.id,cpuHit.botId,'HUMAN');
        // Confirmed physical HP reduction, not a ray overlap, owns the cue.
        const originalConfirmedCue=b351RealCpuDamageCue(
         this.b351CueOn,'HUMAN',this.currentPlayerWeapon.id,
         beforeHit,this.stats.humanCpuDirectHits,this.b367SelectedRealLoadout);
        if(resolved!==null&&resolved.realHpLoss>0&&!resolved.shieldAbsorbed&&
           resolved.botId===cpuHit.botId&&resolved.sourceKind==='HUMAN'&&
           (originalConfirmedCue||this.f4PhysicalHitCueOn)){
          if(originalConfirmedCue)this.b351TrueDamageCues++;
          if(this.f4PhysicalHitCueOn)this.f4ConfirmedDamageCues++;
          this.feedback.confirmedHumanCpuDamage(team,cpuHit.point,
           this.currentPlayerWeapon);
        }
      }
      return {
        point: origin.clone().add(rayDirection.mulScalar(combatDistance)),
        paintHit: null,
        hitCombat: true
      };
    }

    if (paintWins && paintHit) {
      return { point: paintHit.worldPoint.clone(), paintHit, hitCombat: false };
    }

    if (blockerHit) {
      return { point: blockerHit.point.clone(), paintHit: null, hitCombat: false };
    }

    return { point: end, paintHit: null, hitCombat: false };
  }

  private enqueueChargerLine(
    team: Team.A | Team.B,
    hit: SurfaceRayHit,
    direction: Vec3,
    radius: number,
    charge: number,
    source: PaintSource = PaintSource.Human,
    actorId?: string
  ): void {
    const uDir = direction.dot(hit.surface.uAxis);
    const vDir = direction.dot(hit.surface.vAxis);
    const mag = Math.hypot(uDir, vDir);
    const normalizedU = mag > 1e-5 ? uDir / mag : 1;
    const normalizedV = mag > 1e-5 ? vDir / mag : 0;
    const length = lerp(1.4, 4.2, charge);

    this.coordinator.enqueue({
      source,
      actorId,
      team,
      surfaceId: hit.surface.id,
      centerU: hit.u - normalizedU * length * 0.42,
      centerV: hit.v - normalizedV * length * 0.42,
      radiusU: length * 0.52,
      radiusV: radius * 0.46,
      angle: Math.atan2(normalizedV, normalizedU),
      type: (hit.surface.baseFlags & SurfaceFlags.Wall) !== 0
        ? PaintEventType.WallImpact
        : PaintEventType.Impact,
      strength: 1
    });
  }

  private fireProjectiles(
    profile: WeaponProfile,
    origin: Vec3,
    direction: Vec3,
    team: Team.A | Team.B,
    count: number,
    spreadDegrees: number,
    charge: number,
    options?: {
      trailPaintRadius?: number;
      delayedBurstSeconds?: number;
      delayedBurstRadius?: number;
      delayedBurstDamage?: number;
      delayedBurstPaintRadius?: number;
      inkCost?: number;
      damageMultiplier?: number;
      speedMultiplier?: number;
      paintMultiplier?: number;
    }
  ): boolean {
    // B343 SOURCE QA: reject a real all-or-nothing volley before ink spend
    // when insufficient physical slots exist. No fabricated paint/shots.
    if(this.b343SourceVolleyAtomic){
      const available=this.slots.filter(slot=>!slot.active).length;
      if(!b343CanLaunchSourceVolley(available,count)){
        this.b343RejectedVolleys++;
        return false;
      }
    }
    if (!this.resources.tryConsumeShotInk(options?.inkCost ?? profile.inkCost)) return false;

    const damageMultiplier = options?.damageMultiplier ??
      (profile.weaponClass === 'STRINGER'
        ? lerp(0.72, profile.chargeDamageMultiplier, charge)
        : 1);
    const speedMultiplier = options?.speedMultiplier ??
      (profile.weaponClass === 'STRINGER'
        ? lerp(0.88, profile.chargeSpeedMultiplier, charge)
        : 1);
    const paintMultiplier = options?.paintMultiplier ??
      (profile.weaponClass === 'STRINGER'
        ? lerp(0.78, profile.chargePaintMultiplier, charge)
        : 1);

    let spawned = 0;
    for (let i = 0; i < count; i += 1) {
      const slot = this.slots.find((candidate) => !candidate.active);
      if (!slot) {
        this.stats.projectilePoolDrops += 1;
        break;
      }

      const offset =
        count <= 1
          ? 0
          : (i / (count - 1) - 0.5) * spreadDegrees;
      const shotDirection = rotateYaw(direction, offset);

      this.spawnProjectile(
        slot,
        profile,
        origin,
        shotDirection,
        team,
        profile.speedMetersPerSecond * speedMultiplier,
        profile.gravityMetersPerSecond2,
        profile.lifeSeconds,
        profile.visualDiameterMeters * (1 + charge * 0.18),
        profile.damage * damageMultiplier,
        profile.paintRadiusMeters * paintMultiplier,
        profile.blastRadiusMeters,
        profile.blastDamage,
        options?.trailPaintRadius ?? 0,
        options?.delayedBurstSeconds ?? 0,
        options?.delayedBurstRadius ?? 0,
        options?.delayedBurstDamage ?? 0,
        options?.delayedBurstPaintRadius ?? 0
      );
      spawned += 1;
    }

    if (spawned > 0) {
      this.feedback.shot(team, origin, profile, true);
      return true;
    }
    return false;
  }

  private spawnQueuedCpuShots(
    humanTeam: Team.A | Team.B,
    playerPosition: Vec3,
    playerDamageable: boolean,
    guarding: boolean,
    playerAimDirection: Vec3
  ): void {
    if (this.queuedCpuShots.length === 0) return;

    // SOURCE-only: roster order alone starves later actors when just one
    // physical slot is free. Rotating by THIS TICK's request-array index
    // also starves B1 for alternating [A1,B1] / [B1,B2] contenders.
    // A real successful physical launch advances that actor to the back.
    // An unlaunched (pool-full, invalid or stale-life) shot keeps priority.
    // A single real shot also counts, so a subsequent multi-CPU volley
    // cannot be monopolized by the actor that just fired alone.
    const fairSource=this.sourceCpuFairVolleyDispatch&&
      this.queuedCpuShots.every(req=>req.sourceInkTransaction!==undefined);
    const ordered=fairSource&&this.queuedCpuShots.length>1?
      [...this.queuedCpuShots].sort((a,b)=>
        (this.sourceCpuLastPhysicalGrant.get(a.sourceId)??0)-
        (this.sourceCpuLastPhysicalGrant.get(b.sourceId)??0))
      :this.queuedCpuShots;

    for (const request of ordered) {
      // CPU requests were paid in CpuAgentSystem.fixedUpdate. Human CHARGER
      // hitscan resolves earlier in THIS ProjectileSystem.fixedUpdate; a
      // newly splatted CPU must not fire its pre-queued original SOURCE
      // shot after death. This SOURCE-only check leaves normal T20 intact.
      if(request.sourceInkTransaction&&
         !this.cpuAgents.approveQueuedSourceCpuMainShotAtLaunch(request))
        continue;
      const profile = weaponProfile(request.weaponId);

      if (profile.weaponClass === 'CHARGER') {
        this.fireCpuChargerRay(
          request,
          profile,
          humanTeam,
          playerPosition,
          playerDamageable,
          guarding,
          playerAimDirection
        );
        continue;
      }

      if (request.action === 'ROLLER_FLICK') {
        this.executeCpuRollerFlick(request, profile);
        continue;
      }
      if (request.action === 'ROLLER_ROLL') {
        this.executeCpuRollerRoll(request, profile);
        continue;
      }
      if (request.action === 'BRUSH_SWIPE') {
        this.executeCpuBrushSwipe(request, profile);
        continue;
      }
      if (request.action === 'STRINGER_RELEASE') {
        this.executeCpuStringerRelease(request, profile);
        continue;
      }
      if (request.action === 'SPLATANA_RELEASE') {
        this.executeCpuSplatanaRelease(request, profile);
        continue;
      }

      this.solveLaunchDirection(
        request.origin,
        request.target,
        this.cpuAimDirection,
        profile
      );
      if (this.cpuAimDirection.lengthSq() <= 1e-8){
        if(request.sourceInkTransaction)
          this.cpuAgents.rollbackUndeliveredSourceCpuMainShot(request);
        continue;
      }

      let direction = this.cpuAimDirection.clone();
      let count = 1;
      let spread = 0;
      let trailPaintRadius = 0;
      let speedMultiplier = 1;

      if (profile.weaponClass === 'DUALIES') {
        count = 2;
        spread = profile.spreadDegrees;
      } else if (
        profile.weaponClass === 'BRELLA' ||
        request.action === 'BRELLA_BURST'
      ) {
        count = profile.pelletCount;
        spread = profile.spreadDegrees;
      } else if (profile.weaponClass === 'SLOSHER') {
        // Preserve the solved ballistic direction to an audited SOURCE
        // floor. Raising it after solving overshoots nearby floor patches.
        // Ordinary combat, legacy CPU shots and human sloshes keep their lob.
        if(!request.sourceFloorPaint){
          direction.y = Math.max(direction.y, 0.16);
          direction.normalize();
        }
        trailPaintRadius = 0.34;
      } else if (profile.weaponClass === 'SPLATLING') {
        spread = 0.8;
        speedMultiplier = 1.0;
      }

      // Native SOURCE 7-CPU volley is paid before human-first physics
      // execution. Reject the ENTIRE volley when fewer physical slots
      // remain: never charge a paid dualies/brella attack for 0 or
      // partially spawned projectiles. Real HUMAN gets first access.
      if(request.sourceInkTransaction&&
         this.slots.filter(slot=>!slot.active).length<count){
        this.stats.projectilePoolDrops+=1;
        this.cpuAgents.rollbackUndeliveredSourceCpuMainShot(request);
        continue;
      }
      let spawned = 0;
      for (let i = 0; i < count; i += 1) {
        const slot = this.slots.find((candidate) => !candidate.active);
        if (!slot) {
          this.stats.projectilePoolDrops += 1;
          break;
        }

        const offset =
          count <= 1
            ? 0
            : (i / (count - 1) - 0.5) * spread;
        const shotDirection = rotateYaw(direction, offset);

        this.spawnProjectile(
          slot,
          profile,
          request.origin,
          shotDirection,
          request.team,
          profile.speedMetersPerSecond * speedMultiplier,
          profile.gravityMetersPerSecond2,
          profile.lifeSeconds,
          profile.visualDiameterMeters,
          profile.damage,
          profile.paintRadiusMeters,
          profile.blastRadiusMeters,
          profile.blastDamage,
          trailPaintRadius,
          0,
          0,
          0,
          0,
          'CPU',
          request.sourceId,
          request.qaSourceAim
        );
        spawned += 1;
      }

      if (spawned > 0) {
        this.noteActualSourceCpuPhysicalGrant(request,spawned);
        this.feedback.shot(request.team, request.origin, profile, false);
      }
    }

    this.queuedCpuShots.length = 0;
  }

  /** Only completed physical projectile allocation changes SOURCE priority.
   * Never grant a turn to a rejected volley or a hitscan/paint-only effect. */
  private noteActualSourceCpuPhysicalGrant(
    request:CpuFireRequest,spawned:number
  ):void{
    if(!this.sourceCpuFairVolleyDispatch||
       !request.sourceInkTransaction||spawned<=0)return;
    this.sourceCpuLastPhysicalGrant.set(
      request.sourceId,++this.sourceCpuPhysicalGrantSerial);
  }

  private executeCpuRollerFlick(
    request: CpuFireRequest,
    profile: WeaponProfile
  ): void {
    const forward = flattened(
      request.target.clone().sub(request.bodyPosition)
    );
    const center = request.bodyPosition.clone()
      .add(forward.clone().mulScalar(1.25));

    this.applyMeleeDamage(center,1.55,58,request.team,request.origin);
    const originalFoot=request.sourceInkTransaction?
      this.sourceOriginalCpuMeleePaintFoot(request.bodyPosition):null;
    if(!request.sourceInkTransaction||originalFoot)this.paintFan(
      request.team,
      request.bodyPosition,
      forward,
      2.9,
      2.4,
      7,
      0.58,
      PaintEventType.Impact,
      PaintSource.Cpu,
      request.sourceId,
      originalFoot??undefined
    );
    this.feedback.melee(request.team, center, profile, 1.45);
  }

  private executeCpuRollerRoll(
    request: CpuFireRequest,
    profile: WeaponProfile
  ): void {
    const forward = flattened(
      request.target.clone().sub(request.bodyPosition)
    );
    const originalFoot=request.sourceInkTransaction?
      this.sourceOriginalCpuMeleePaintFoot(request.bodyPosition):null;
    if(!request.sourceInkTransaction||originalFoot)this.paintWorldStamp(
      request.team,
      request.bodyPosition,
      profile.rollPaintRadiusMeters * 1.28,
      profile.rollPaintRadiusMeters * 0.72,
      forward,
      0.8,
      PaintEventType.Foot,
      PaintSource.Cpu,
      request.sourceId,
      originalFoot??undefined
    );
    const contact = request.bodyPosition.clone()
      .add(forward.clone().mulScalar(0.72));
    this.applyMeleeDamage(contact,0.88,38,request.team,request.origin);
  }

  private executeCpuBrushSwipe(
    request: CpuFireRequest,
    profile: WeaponProfile
  ): void {
    const forward = flattened(
      request.target.clone().sub(request.bodyPosition)
    );
    const center = request.bodyPosition.clone()
      .add(forward.clone().mulScalar(1.05));

    this.applyMeleeDamage(center,1.22,24,request.team,request.origin);
    const originalFoot=request.sourceInkTransaction?
      this.sourceOriginalCpuMeleePaintFoot(request.bodyPosition):null;
    if(!request.sourceInkTransaction||originalFoot)this.paintFan(
      request.team,
      request.bodyPosition,
      forward,
      1.95,
      1.35,
      5,
      0.42,
      PaintEventType.Impact,
      PaintSource.Cpu,
      request.sourceId,
      originalFoot??undefined
    );
    this.feedback.melee(request.team, center, profile, 0.82);
  }

  private executeCpuStringerRelease(
    request: CpuFireRequest,
    profile: WeaponProfile
  ): void {
    this.solveLaunchDirection(
      request.origin,
      request.target,
      this.cpuAimDirection,
      profile
    );
    if (this.cpuAimDirection.lengthSq() <= 1e-8) {
      // A paid SOURCE stringer without a valid physical launch vector
      // releases no original projectile and may not consume native ink.
      if(request.sourceInkTransaction)
        this.cpuAgents.rollbackUndeliveredSourceCpuMainShot(request);
      return;
    }

    // One real STRINGER volley always requires three existing physical
    // projectile slots. Do not emit a truncated charged three-arrow
    // pattern while charging full CPU ink for a partial volley.
    if(request.sourceInkTransaction&&
       this.slots.filter(slot=>!slot.active).length<3){
      this.stats.projectilePoolDrops+=1;
      this.cpuAgents.rollbackUndeliveredSourceCpuMainShot(request);
      return;
    }
    const charge = clamp(request.charge, 0, 1);
    const chargeSeconds = charge * profile.chargeSeconds;
    const stage = chargeStageProgress(profile, chargeSeconds);
    const spread = stage.firstReached
      ? lerp(profile.spreadDegrees, 0, stage.second)
      : profile.spreadDegrees;
    const directDamage = lerp(30, 35, stage.first);
    const speedMultiplier = stage.firstReached
      ? lerp(1.0, profile.chargeSpeedMultiplier, stage.second)
      : lerp(0.78, 1.0, stage.first);
    const paintMultiplier = stage.firstReached
      ? lerp(1.0, profile.chargePaintMultiplier, stage.second)
      : lerp(0.88, 1.0, stage.first);

    let spawned = 0;
    for (let i = 0; i < 3; i += 1) {
      const slot = this.slots.find((candidate) => !candidate.active);
      if (!slot) {
        this.stats.projectilePoolDrops += 1;
        break;
      }

      const offset = (i / 2 - 0.5) * spread;
      const direction = rotateYaw(this.cpuAimDirection, offset);
      this.spawnProjectile(
        slot,
        profile,
        request.origin,
        direction,
        request.team,
        profile.speedMetersPerSecond * speedMultiplier,
        profile.gravityMetersPerSecond2,
        profile.lifeSeconds,
        profile.visualDiameterMeters * (1 + charge * 0.18),
        directDamage,
        profile.paintRadiusMeters * paintMultiplier,
        0,
        0,
        0,
        stage.firstReached ? 0.75 : 0,
        stage.firstReached ? lerp(0.78, 1.02, stage.second) : 0,
        stage.firstReached ? 30 : 0,
        stage.firstReached ? lerp(0.65, 0.90, stage.second) : 0,
        'CPU',
        request.sourceId
      );
      spawned += 1;
    }

    if (spawned > 0) {
      this.noteActualSourceCpuPhysicalGrant(request,spawned);
      this.feedback.shot(request.team, request.origin, profile, false);
    }
  }

  private executeCpuSplatanaRelease(
    request: CpuFireRequest,
    profile: WeaponProfile
  ): void {
    const charge = clamp(request.charge, 0, 1);
    const forward = flattened(
      request.target.clone().sub(request.bodyPosition)
    );
    const center = request.bodyPosition.clone().add(
      forward.clone().mulScalar(charge >= 0.62 ? 1.15 : 0.92)
    );
    const meleeDamage = charge >= 0.62 ? 95 : 42;
    const meleeRadius = charge >= 0.62 ? 1.05 : 0.82;

    this.applyMeleeDamage(
      center,
      meleeRadius,
      meleeDamage,
      request.team,
      request.origin
    );
    const originalFoot=request.sourceInkTransaction?
      this.sourceOriginalCpuMeleePaintFoot(request.bodyPosition):null;
    if(!request.sourceInkTransaction||originalFoot)this.paintSlash(
      request.team,
      request.bodyPosition,
      forward,
      charge,
      PaintSource.Cpu,
      request.sourceId,
      originalFoot??undefined
    );

    this.solveLaunchDirection(
      request.origin,
      request.target,
      this.cpuAimDirection,
      profile
    );
    const slot = this.slots.find((candidate) => !candidate.active);
    if (slot && this.cpuAimDirection.lengthSq() > 1e-8) {
      this.spawnProjectile(
        slot,
        profile,
        request.origin,
        this.cpuAimDirection,
        request.team,
        profile.speedMetersPerSecond *
          lerp(1, profile.chargeSpeedMultiplier, charge),
        profile.gravityMetersPerSecond2,
        profile.lifeSeconds,
        profile.visualDiameterMeters * lerp(1, 1.55, charge),
        lerp(profile.damage, profile.damage * 1.65, charge),
        profile.paintRadiusMeters *
          lerp(1, profile.chargePaintMultiplier, charge),
        0,
        0,
        0,
        0,
        0,
        0,
        0,
        'CPU',
        request.sourceId
      );
    } else if (!slot) {
      this.stats.projectilePoolDrops += 1;
    }

    this.feedback.melee(
      request.team,
      center,
      profile,
      charge >= 0.62 ? 1.45 : 0.95
    );
  }

  private fireCpuChargerRay(
    request: CpuFireRequest,
    profile: WeaponProfile,
    humanTeam: Team.A | Team.B,
    playerPosition: Vec3,
    playerDamageable: boolean,
    guarding: boolean,
    playerAimDirection: Vec3
  ): void {
    const direction = request.target.clone().sub(request.origin);
    if (direction.lengthSq() <= 1e-8) {
      // The actual CPU charger ray cannot paint or deal damage when
      // origin and target coincide. Return SOURCE-only precharged ink.
      if(request.sourceInkTransaction)
        this.cpuAgents.rollbackUndeliveredSourceCpuMainShot(request);
      return;
    }
    direction.normalize();

    const charge = Math.max(0, Math.min(1, request.charge));
    const range = lerp(11, 30, charge);
    const damage = lerp(
      profile.damage * 0.72,
      profile.damage * profile.chargeDamageMultiplier,
      charge
    );
    const paintRadius =
      profile.paintRadiusMeters *
      lerp(0.72, profile.chargePaintMultiplier, charge);
    const end = request.origin.clone().add(direction.clone().mulScalar(range));

    const paintHit = this.findNearestSurfaceHit(request.origin, end);
    const blockerHit = this.physics.castStageSegment(
      request.origin,
      end,
      'ink-projectile'
    );
    const cpuHit = this.cpuAgents.findNearestCombatHit(
      request.origin,
      end,
      request.team
    );
    // The genuine SOURCE CPU CHARGER must not fall back to the old
    // single ball while MAIN and SUB are physical-capsule accurate.
    // Same team, live HP, actual KCC body and ORIGINAL cover apply.
    const playerHitDistance = (
      playerDamageable &&
      request.team !== humanTeam &&
      (!this.nativeSourceHumanPhysicalMode||this.resources.currentHp>0)
    )
      ? (this.nativeSourceHumanPhysicalMode
        ? this.findNativeSourceHumanPhysicalHit(
            request.origin,end,request.team)?.distance??null
        : segmentSphereDistance(
            request.origin,end,playerPosition,
            GAME_CONFIG.cpu.playerHitRadiusMeters))
      : null;

    // SOURCE CPU charger paint obeys the same physical wall-first gate.
    const paintWins=paintHit&&originalSourcePaintBeforeRapier(
      paintHit,blockerHit,!!this.nativeSourceHumanPhysicalMode
    );
    // Genuine SOURCE rays must respect the nearest real stage blocker,
    // independent of the small paint/solid visual priority tolerance.
    const worldDistance = this.nativeSourceHumanPhysicalMode
      ? Math.min(paintHit?.distance??range,
        blockerHit?.distance??range)
      : paintWins
        ? paintHit.distance
        : (blockerHit?.distance??range);

    let combatDistance = Number.POSITIVE_INFINITY;
    let combatKind: 'CPU' | 'PLAYER' | null = null;
    if (cpuHit && cpuHit.distance < combatDistance) {
      combatDistance = cpuHit.distance;
      combatKind = 'CPU';
    }
    if (
      playerHitDistance !== null &&
      playerHitDistance < combatDistance
    ) {
      combatDistance = playerHitDistance;
      combatKind = 'PLAYER';
    }

    let endPoint = end;
    let linePaintHit: SurfaceRayHit | null = null;

    if (
      combatKind &&
      combatDistance +
        GAME_CONFIG.combat.hitPriorityEpsilonMeters <
        worldDistance
    ) {
      endPoint = pointOnSegment(
        request.origin,
        end,
        combatDistance
      );
      if (combatKind === 'CPU' && cpuHit) {
        this.cpuAgents.applyProjectileHit(cpuHit,damage,'CPU',request.sourceId);
      } else if (combatKind === 'PLAYER') {
        if (
          guarding &&
          (this.nativeSourceHumanPhysicalMode!==null
            ? this.isNativeSourceGuardBlockingIncoming(
                direction,endPoint,playerPosition,playerAimDirection)
            : this.isGuardBlockingPoint(
                request.origin,playerPosition,playerAimDirection))
        ) {
          this.guardHp = Math.max(0, this.guardHp - damage);
          this.stats.playerWeaponGuardBlocks += 1;
          this.stats.playerWeaponGuardHp = this.guardHp;
          if (this.guardHp <= 0) {
            this.guardBreakSeconds = 2.5;
            this.guardEntity.enabled = false;
            this.stats.playerWeaponAction = 'GUARD_BREAK';
          }
        } else {
          const hpLoss=this.resources.applyDamage(damage);
          this.confirmNativeHumanDamage(hpLoss,endPoint,request.team);
          this.recordCpuPlayerDamageHit(hpLoss);
        }
      }
    } else if (paintWins && paintHit) {
      endPoint = paintHit.worldPoint.clone();
      linePaintHit = paintHit;
    } else if (blockerHit) {
      endPoint = blockerHit.point.clone();
    }

    if (linePaintHit) {
      this.enqueueChargerLine(
        request.team,
        linePaintHit,
        direction,
        paintRadius,
        charge,
        PaintSource.Cpu,
        request.sourceId
      );
    }

    this.feedback.beam(
      request.team,
      request.origin,
      endPoint,
      profile
    );
  }

  private spawnProjectile(
    slot: ProjectileSlot,
    profile: WeaponProfile,
    origin: Vec3,
    direction: Vec3,
    team: Team.A | Team.B,
    speed: number,
    gravity: number,
    life: number,
    visualDiameter: number,
    damage: number,
    paintRadius: number,
    blastRadius: number,
    blastDamage: number,
    trailPaintRadius: number,
    delayedBurstSeconds: number,
    delayedBurstRadius: number,
    delayedBurstDamage: number,
    delayedBurstPaintRadius: number,
    sourceKind: 'HUMAN' | 'CPU' = 'HUMAN',
    sourceId = 'human',
    qaSourceAim?: 'A1_ORIGINAL_ALLY_SUPPORT_INK'
  ): void {
    slot.active = true;
    slot.ttl = life;
    slot.team = team;
    slot.sourceKind = sourceKind;
    slot.sourceId = sourceId;
    slot.qaSourceAim=sourceKind==='CPU'&&sourceId==='A1'?
      qaSourceAim:undefined;
    if(slot.qaSourceAim==='A1_ORIGINAL_ALLY_SUPPORT_INK')
      this.b152OriginalAllyAimProjectilesSpawned++;
    slot.weaponId = profile.id;
    slot.gravity = gravity;
    slot.damage = damage;
    slot.paintRadius = paintRadius;
    slot.blastRadius = blastRadius;
    slot.blastDamage = blastDamage;
    slot.delayedBurstSeconds = delayedBurstSeconds;
    slot.delayedBurstRadius = delayedBurstRadius;
    slot.delayedBurstDamage = delayedBurstDamage;
    slot.delayedBurstPaintRadius = delayedBurstPaintRadius;
    slot.trailPaintRadius = trailPaintRadius;
    slot.trailPaintCooldown = 0;
    slot.position.copy(origin);
    slot.previousPosition.copy(origin);
    slot.velocity.copy(direction).normalize().mulScalar(speed);
    slot.b346LaunchId=undefined;
    // Only REAL human shooter sphere slots; this never spawns a second bullet.
    if(sourceKind==='HUMAN'&&sourceId==='human'&&
       profile.weaponClass==='SHOOTER'){
      slot.b346LaunchId=this.b346ShooterWitness.launch({
        slotName:slot.entity.name,weaponId:profile.id,
        worldPosition:[slot.position.x,slot.position.y,slot.position.z],
        worldVelocity:[slot.velocity.x,slot.velocity.y,slot.velocity.z],
        gravity:slot.gravity,lifeSeconds:slot.ttl,paintRadius:slot.paintRadius,
        nativeGroundedAtLaunch:this.stats.playerGrounded
      });
    }

    const meshInstance = slot.entity.render?.meshInstances[0];
    if (meshInstance) meshInstance.material = team === Team.A ? this.materialA : this.materialB;

    slot.entity.setLocalScale(visualDiameter, visualDiameter, visualDiameter);
    slot.entity.setPosition(origin);
    slot.entity.enabled = true;
  }

  private finishProjectile(
    slot: ProjectileSlot,
    point: Vec3,
    paintHit: SurfaceRayHit | null,
    reason:B346ShooterExitKind='TTL'
  ): void {
    if(slot.b346LaunchId!==undefined){
      this.b346ShooterWitness.exit(slot.b346LaunchId,{
        reason,
        worldPosition:[point.x,point.y,point.z],
        originalPaintSurfaceId:paintHit?.surface.id??null
      });
      slot.b346LaunchId=undefined;
    }
    const profile = weaponProfile(slot.weaponId);
    const paintSource =
      slot.sourceKind === 'HUMAN' ? PaintSource.Human : PaintSource.Cpu;

    if (slot.blastRadius > 0 && slot.blastDamage > 0) {
      this.applyAreaDamage(point,slot.blastRadius,slot.blastDamage,
        slot.team,undefined,false,
        slot.sourceKind==='HUMAN'?slot.weaponId:undefined);
      this.paintWorldStamp(
        slot.team,
        point,
        slot.blastRadius * 0.72,
        slot.blastRadius * 0.72,
        slot.velocity,
        1.2,
        PaintEventType.Bomb,
        paintSource,
        slot.sourceKind === 'CPU' ? slot.sourceId : undefined
      );
    }

    // SOURCE STRINGER fuses are attached to actual physical contacts:
    // a projectile that simply exhausts its range in open air has not
    // stuck to any real player/CPU or original paintable/solid. Do not
    // create a delayed damage center at an unsupported air position.
    if (slot.delayedBurstSeconds > 0 &&
        (this.nativeSourceHumanPhysicalMode===null||reason!=='TTL')) {
      this.stats.stringerFuses += 1;
      this.feedback.stringerFuse(
        slot.team,
        point,
        slot.delayedBurstSeconds
      );
      this.delayedBursts.push({
        source: paintSource,
        actorId: slot.sourceKind === 'CPU' ? slot.sourceId : undefined,
        team: slot.team,
        point: point.clone(),
        seconds: slot.delayedBurstSeconds,
        radius: slot.delayedBurstRadius,
        damage: slot.delayedBurstDamage,
        paintRadius: slot.delayedBurstPaintRadius,
        weaponId: slot.weaponId
      });
    }

    // The only SOURCE terrain impact painting is an accepted original
    // paint-surface contact (enqueueImpact). Projecting a HUMAN shot's
    // TTL/actor/solid endpoint onto a nearby unrelated surface paints
    // phantom ink without an actual impact. Keep frozen T20 unchanged.
    if (this.nativeSourceHumanPhysicalMode===null &&
        !paintHit && slot.paintRadius > 0 && slot.sourceKind === 'HUMAN') {
      this.paintWorldStamp(
        slot.team,
        point,
        slot.paintRadius * 0.9,
        slot.paintRadius * 0.7,
        slot.velocity,
        0.52,
        PaintEventType.Impact,
        paintSource
      );
    }

    this.feedback.impact(slot.team, point, profile);
    this.stats.projectileImpacts += 1;
    this.deactivate(slot);
  }

  private processDelayedBursts(dt: number): void {
    for (let i = this.delayedBursts.length - 1; i >= 0; i -= 1) {
      const burst = this.delayedBursts[i]!;
      burst.seconds -= dt;
      if (burst.seconds > 0) continue;

      this.applyAreaDamage(burst.point,burst.radius,burst.damage,
        burst.team,undefined,false,
        burst.source===PaintSource.Human?burst.weaponId:undefined);
      this.paintWorldStamp(
        burst.team,
        burst.point,
        burst.paintRadius,
        burst.paintRadius,
        new Vec3(1, 0, 0),
        1.0,
        PaintEventType.Bomb,
        burst.source,
        burst.actorId
      );
      this.feedback.stringerBurst(
        burst.team,
        burst.point,
        weaponProfile(burst.weaponId),
        burst.radius
      );
      this.stats.stringerBursts += 1;
      this.delayedBursts.splice(i, 1);
    }
  }

  /** Use ONLY existing original Rapier solid queries to reject melee
   * targets behind registered cover in genuine SOURCE human/CPU play. */
  private sourceMeleeLineClear(from:Vec3,to:Vec3):boolean{
    if(![from.x,from.y,from.z,to.x,to.y,to.z]
      .every(Number.isFinite))return false;
    const distance=from.distance(to);
    if(distance<=1e-8)return true;
    const block=this.physics.castStageSegment(from,to,'ink-projectile');
    // A Rapier hit 1cm before the actual actor body is real wall cover,
    // NOT the actor's own paint-plane backing. Unlike paint stamps,
    // genuine SOURCE melee / explosion HP has no plane-alignment permit.
    // Preserve an unobstructed ray and a stage contact AT/AFTER the
    // physical body, while failing closed on all earlier registered solids.
    return !block||Number.isFinite(block.distance)&&
      block.distance>=distance;
  }

  private applyAreaDamage(
    point: Vec3,
    radius: number,
    damage: number,
    team: Team.A | Team.B,
    sourceMeleeOrigin?:Vec3,
    sourceHumanMelee=false,
    /** Real HUMAN MAIN projectile explosion or STRINGER fuse only. */
    sourceHumanExplosiveWeaponId?:WeaponId
  ): void {
    // In the selected 25/17/26/0 physical SOURCE round, real Rapier
    // cover blocks blast HP too, not only melee HP. This reads existing
    // registered solids; it never changes explosion radius, damage,
    // paint, actor positions, or legacy T20 bomb behavior.
    const meleeClear=this.nativeSourceHumanPhysicalMode?
      (body:Vec3)=>this.sourceMeleeLineClear(
       sourceMeleeOrigin??point,body):undefined;
    // Only the four canonical 25/17/26/0 physical SOURCE rounds enable
    // the real shared CPU Rapier-capsule hit shape. All other hit modes
    // retain the historical center approximation.
    // CpuAgentSystem increments this ONLY on actual enemy CPU HP loss,
    // after the real capsule/life, team, guard and Rapier cover gates.
    // Its returned hit count can include absorbed guard impacts, so
    // NEVER use that count to authorize a hit confirmation.
    // Historical external/melee consumers may not have a splash-feedback
    // stats fixture. Only genuine SOURCE HUMAN explosive feedback reads it.
    const sourceHumanSplash=this.nativeSourceHumanPhysicalMode!==null&&
      sourceHumanExplosiveWeaponId!==undefined&&
      team===this.currentHumanTeam;
    const realHitsBefore=sourceHumanSplash?this.stats.cpuCombatHits:NaN;
    this.cpuAgents.applyAreaDamage(point,radius,damage,team,meleeClear,
      this.nativeSourceHumanPhysicalMode!==null,
      sourceHumanMelee&&!!meleeClear&&team===this.currentHumanTeam);
    if(sourceHumanSplash&&Number.isFinite(realHitsBefore)&&
       this.stats.cpuCombatHits>realHitsBefore&&
       this.nativeSourceHumanSplashCueFrame!==this.b367NativeFrame){
      this.nativeSourceHumanSplashCueFrame=this.b367NativeFrame;
      this.feedback.confirmedHumanCpuDamage(team,point,
        weaponProfile(sourceHumanExplosiveWeaponId));
    }
    this.combatTargets.applyAreaDamage(point, radius, damage, team);

    if (
      !this.currentHumanDamageable ||
      team === this.currentHumanTeam ||
      radius <= 0 ||
      damage <= 0
    ) {
      return;
    }

    if(this.nativeSourceHumanPhysicalMode){
      // In the real SOURCE round playerPosition is Rapier BODY center.
      // Adding the CPU-foot +.68m offset moved blast damage ABOVE the
      // human capsule. Test actual 3D blast sphere vs true player shape.
      // Dead players are never damaged again in the same physical tick.
      if(this.resources.currentHp<=0||!nativeSourceHumanInBlast(
        point,radius,this.currentHumanPosition,
        this.nativeSourceHumanPhysicalMode())||
        meleeClear&&!meleeClear(this.currentHumanPosition))return;
    }else{
      // Frozen T20 and historical QA remain byte-for-byte compatible.
      const dx = this.currentHumanPosition.x - point.x;
      const dy = this.currentHumanPosition.y + 0.68 - point.y;
      const dz = this.currentHumanPosition.z - point.z;
      if (dx * dx + dy * dy + dz * dz > radius * radius) return;
    }

    // An actual CPU SUB/SPECIAL explosion centered on the human body
    // has no supported horizontal attack side. Do not grant a free
    // front-shield block solely because the source equals body center.
    // The existing physical radius, true HP and Rapier cover decide it.
    // Frozen T20 retains its historical center-point guard rule.
    const areaDx=point.x-this.currentHumanPosition.x;
    const areaDz=point.z-this.currentHumanPosition.z;
    const sourceAreaHasSide=this.nativeSourceHumanPhysicalMode===null||
      areaDx*areaDx+areaDz*areaDz>1e-8;
    // SOURCE shield protection cannot extend into the physical rear
    // hemisphere for SUB/SPECIAL blast contacts. The legacy point guard
    // accepts dots down to -0.10; keep that tolerance ONLY for frozen T20.
    // No new shield angle or blast radius is inferred from original data.
    // Only query forward when a real guard is active. Native CPU blast
    // and old headless life/cover fixtures do not necessarily carry
    // a human aim vector, and must still apply authentic HP damage.
    const sourceAreaInFront=this.nativeSourceHumanPhysicalMode===null||
      (this.currentHumanGuarding===true&&
       !!this.currentHumanAimDirection&&
       flattened(this.currentHumanAimDirection).dot(
        new Vec3(areaDx,0,areaDz))>0);
    if (
      this.currentHumanGuarding &&
      sourceAreaHasSide &&
      sourceAreaInFront &&
      this.isGuardBlockingPoint(
        point,
        this.currentHumanPosition,
        this.currentHumanAimDirection
      )
    ) {
      this.guardHp = Math.max(0, this.guardHp - damage);
      this.stats.playerWeaponGuardBlocks += 1;
      this.stats.playerWeaponGuardHp = this.guardHp;
      if (this.guardHp <= 0) {
        this.guardBreakSeconds = 2.5;
        this.guardEntity.enabled = false;
        this.stats.playerWeaponAction = 'GUARD_BREAK';
      }
      return;
    }

    const hpLoss=this.resources.applyDamage(damage);
    this.confirmNativeHumanDamage(hpLoss,point,team);
    this.recordCpuPlayerDamageHit(hpLoss);
  }

  private applyMeleeDamage(
    point: Vec3,
    radius: number,
    damage: number,
    team: Team.A | Team.B,
    sourceMeleeOrigin?:Vec3,
    sourceHumanMelee=false
  ): void {
    this.applyAreaDamage(point,radius,damage,team,sourceMeleeOrigin,
      sourceHumanMelee);
  }

  private paintFan(
    team: Team.A | Team.B,
    origin: Vec3,
    forward: Vec3,
    distance: number,
    width: number,
    count: number,
    radius: number,
    type: PaintEventType,
    source: PaintSource = PaintSource.Human,
    actorId?: string,
    verifiedSourceCpuFoot?: Vec3
  ): void {
    const right = new Vec3(-forward.z, 0, forward.x);
    for (let i = 0; i < count; i += 1) {
      const t = count <= 1 ? 0.5 : i / (count - 1);
      const lateral = (t - 0.5) * width;
      const point = origin.clone()
        .add(forward.clone().mulScalar(distance * (0.72 + 0.18 * Math.abs(t - 0.5))))
        .add(right.clone().mulScalar(lateral));
      this.paintWorldStamp(
        team,
        point,
        radius,
        radius * 0.72,
        forward,
        0.85,
        type,
        source,
        actorId,
        verifiedSourceCpuFoot??this.sourceHumanMeleeStampOrigin(origin,source)
      );
    }
  }

  private paintSlash(
    team: Team.A | Team.B,
    origin: Vec3,
    forward: Vec3,
    charge: number,
    source: PaintSource = PaintSource.Human,
    actorId?: string,
    verifiedSourceCpuFoot?: Vec3
  ): void {
    const length = lerp(1.8, 3.6, charge);
    const width = lerp(0.55, 0.9, charge);
    for (let i = 1; i <= 4; i += 1) {
      const point = origin.clone().add(forward.clone().mulScalar(length * i / 4));
      this.paintWorldStamp(
        team,
        point,
        width,
        width * 0.42,
        forward,
        0.9,
        PaintEventType.Impact,
        source,
        actorId,
        verifiedSourceCpuFoot??this.sourceHumanMeleeStampOrigin(origin,source)
      );
    }
  }

  private paintWorldStamp(
    team: Team.A | Team.B,
    worldPoint: Vec3,
    radiusU: number,
    radiusV: number,
    worldDirection: Vec3,
    maxPlaneDistance: number,
    type: PaintEventType,
    source: PaintSource = PaintSource.Human,
    actorId?: string,
    originalMeleeSourceFoot?: Vec3
  ): boolean {
    let best:
      | {
          surface: PaintSurface;
          u: number;
          v: number;
          planeDistance: number;
        }
      | null = null;

    // SOURCE flight ink is projected from a genuine in-air physical
    // droplet onto nearby paintable faces. A clear projectile SEGMENT
    // alone cannot prove this perpendicular stamp ray is unobstructed:
    // the nearest visible original floor may lie behind a real wall.
    // Keep frozen T20 and ordinary non-flight stamp ranking unchanged.
    const verifyPhysicalSourceTrail=
      typeof this.nativeSourceHumanPhysicalMode==='function'&&
      type===PaintEventType.MidDroplet&&
      (source===PaintSource.Human||source===PaintSource.Cpu);
    // Only grounded SOURCE human melee uses the original foot and
    // physically backed paint ID. All other game modes use the old ranking.
    const sourceSupportedId=originalMeleeSourceFoot
      ?this.sourceNativeMeleeApprovedSurfaceId(originalMeleeSourceFoot,worldPoint)
      :null;
    if(originalMeleeSourceFoot&&!sourceSupportedId)return false;
    for (const surface of this.surfaces) {
      if (this.f4PhysicallyBackedPaint &&
          !this.f4PhysicallyBackedPaint(surface.id)) continue;
      if(sourceSupportedId&&surface.id!==sourceSupportedId)continue;
      if ((surface.baseFlags & SurfaceFlags.Paintable) === 0) continue;
      const projected = surface.projectWorldPoint(worldPoint);
      if (!projected.inside || projected.planeDistance > maxPlaneDistance) continue;
      // SOURCE-only in-flight ink cannot authorize a paintable face with
      // invalid projection coordinates: NaN compares false to distance
      // thresholds and previously could win the nearest-face ranking.
      if(verifyPhysicalSourceTrail&&
         (!Number.isFinite(projected.u)||
          !Number.isFinite(projected.v)||
          !Number.isFinite(projected.planeDistance)||
          projected.planeDistance<0||
          !sourceRegisteredPaintCellActive(surface,projected.u,projected.v)))
        continue;
      if(verifyPhysicalSourceTrail){
        const face=surface.localToWorld(projected.u,projected.v);
        const meters=worldPoint.distance(face);
        if(![meters,face.x,face.y,face.z].every(Number.isFinite))continue;
        // Share the EXACT existing registered Rapier-cover check with
        // genuine SOURCE human/CPU bomb/SPECIAL stamps. A different
        // original wall 1cm before the target is real cover; only the
        // paint surface's OWN backing can use 6cm face alignment.
        if(meters>1e-8){
          const blocker=this.physics.castStageSegment(
            worldPoint,face,'ink-projectile');
          if(!sourceOriginalBlastPaintLineClear(
            worldPoint,face,surface,blocker))continue;
        }
      }
      if (!best || projected.planeDistance < best.planeDistance) {
        best = {
          surface,
          u: projected.u,
          v: projected.v,
          planeDistance: projected.planeDistance
        };
      }
    }

    if (!best) return false;

    const dir = worldDirection.lengthSq() > 1e-8
      ? worldDirection.clone().normalize()
      : new Vec3(1, 0, 0);
    const du = dir.dot(best.surface.uAxis);
    const dv = dir.dot(best.surface.vAxis);

    this.coordinator.enqueue({
      source,
      actorId,
      team,
      surfaceId: best.surface.id,
      centerU: best.u,
      centerV: best.v,
      radiusU,
      radiusV,
      angle: Math.atan2(dv, du),
      type,
      strength: 1
    });
    return true;
  }

  private updateGuardVisual(
    guarding: boolean,
    team: Team.A | Team.B,
    playerPosition: Vec3,
    aimDirection: Vec3
  ): void {
    this.guardEntity.enabled = guarding;
    if (!guarding) return;

    const forward = flattened(aimDirection);
    const point = playerPosition.clone().add(forward.clone().mulScalar(0.9));
    point.y += 0.48;
    this.guardEntity.setPosition(point);
    const yaw = Math.atan2(forward.x, forward.z) * 180 / Math.PI;
    this.guardEntity.setLocalEulerAngles(0, yaw, 0);

    const meshInstance = this.guardEntity.render?.meshInstances[0];
    if (meshInstance) {
      meshInstance.material = team === Team.A ? this.materialA : this.materialB;
    }
  }

  /** Native SOURCE uses the ACTUAL projectile/body contact, not the
   * previous 60Hz slot position. For a projectile born inside the human
   * capsule the contact can equal its center: infer its incoming side
   * from the real projectile velocity instead of granting a free block.
   * Frozen T20 keeps the original slot-position rule. */
  private isNativeSourceGuardBlockingContact(
    slot: ProjectileSlot,
    contactPoint: Vec3,
    playerPosition: Vec3,
    aimDirection: Vec3
  ): boolean {
    return this.isNativeSourceGuardBlockingIncoming(
      slot.velocity,contactPoint,playerPosition,aimDirection
    );
  }

  /** SOURCE MAIN and CPU CHARGER use the SAME physical contact point.
   * A ray that starts inside the real HUMAN capsule has zero contact
   * offset; only its real incoming direction can establish shield side.
   * Never infer a front-side hit from a centered muzzle position. */
  private isNativeSourceGuardBlockingIncoming(
    incomingVelocity:Vec3,
    contactPoint:Vec3,
    playerPosition:Vec3,
    aimDirection:Vec3
  ):boolean{
    const attackSide=contactPoint.clone().sub(playerPosition);
    attackSide.y=0;
    if(attackSide.lengthSq()<=1e-8){
      attackSide.copy(incomingVelocity).mulScalar(-1);
      attackSide.y=0;
      if(attackSide.lengthSq()<=1e-8)return false;
    }
    // A contact on the rear HALF of the true physical human body is
    // never in front of its shield. Legacy T20's -0.10 tolerance let
    // slightly-rear lateral shots count as blocks. Do not invent a more
    // specific Nintendo guard cone without original geometry evidence.
    if(flattened(aimDirection).dot(attackSide)<=0)return false;
    return this.isGuardBlockingPoint(
      playerPosition.clone().add(attackSide),
      playerPosition,aimDirection
    );
  }

  private isGuardBlocking(
    slot: ProjectileSlot,
    playerPosition: Vec3,
    aimDirection: Vec3
  ): boolean {
    return this.isGuardBlockingPoint(
      slot.position,
      playerPosition,
      aimDirection
    );
  }

  private isGuardBlockingPoint(
    attackerPoint: Vec3,
    playerPosition: Vec3,
    aimDirection: Vec3
  ): boolean {
    if (this.guardBreakSeconds > 0 || this.guardHp <= 0) return false;
    const forward = flattened(aimDirection);
    const toProjectile = attackerPoint.clone().sub(playerPosition);
    toProjectile.y = 0;
    if (toProjectile.lengthSq() <= 1e-8) return true;
    toProjectile.normalize();
    return forward.dot(toProjectile) > -0.10;
  }

  private syncWeaponStats(): void {
    const profile = this.currentPlayerWeapon;
    this.stats.playerWeaponId = profile.id;
    this.stats.playerWeaponName = profile.displayName;
    this.stats.playerWeaponClass = profile.classLabel;
    this.stats.playerWeaponChargePercent = 0;
    this.stats.playerWeaponFirstRingPercent =
      profile.firstChargeSeconds > 0 && profile.chargeSeconds > 0
        ? profile.firstChargeSeconds / profile.chargeSeconds * 100
        : 0;
    this.stats.playerWeaponChargeRing = 0;
    this.stats.playerWeaponAction = 'READY';
    this.stats.playerWeaponGuarding = false;
    this.stats.playerWeaponGuardHp = this.guardHp;
  }

  private deactivate(slot: ProjectileSlot): void {
    slot.active = false;
    slot.entity.enabled = false;
  }

  private findNearestSurfaceHit(from: Vec3, to: Vec3): SurfaceRayHit | null {
    let best: SurfaceRayHit | null = null;
    for (const surface of this.surfaces) {
      if (this.f4PhysicallyBackedPaint &&
          !this.f4PhysicallyBackedPaint(surface.id)) continue;
      const hit = surface.intersectSegment(from, to);
      // Genuine SOURCE bullets and CHARGER rays may hit only an ACTIVE
      // paint cell. Otherwise a ghost paint-plane stops live physical
      // shots even though gameplay ink cannot be changed there.
      // Still resolve the independent original Rapier solid afterwards.
      // Frozen T20's original plane-first behavior is unchanged.
      if(hit&&(!this.nativeSourceHumanPhysicalMode||
          sourceRegisteredPaintHitActive(surface,hit))&&
          (!best||hit.distance<best.distance))best=hit;
    }
    return best;
  }

  private enqueueImpact(
    team: Team.A | Team.B,
    hit: SurfaceRayHit,
    paintRadius: number,
    source: PaintSource,
    actorId?: string,
    qaSourceAim?: 'A1_ORIGINAL_ALLY_SUPPORT_INK'
  ): void {
    const isWall = (hit.surface.baseFlags & SurfaceFlags.Wall) !== 0;
    const request: PaintRequest = {
      source,
      actorId,
      qaSourceAim,
      team,
      surfaceId: hit.surface.id,
      centerU: hit.u,
      centerV: hit.v,
      radiusU: paintRadius * 1.12,
      radiusV: paintRadius,
      angle: 0,
      type: isWall ? PaintEventType.WallImpact : PaintEventType.Impact,
      strength: 1
    };
    this.coordinator.enqueue(request);
    if(source===PaintSource.Cpu&&actorId==='A1'&&
       qaSourceAim==='A1_ORIGINAL_ALLY_SUPPORT_INK')
      this.b152OriginalAllyAimSurfaceCollisions++;
    if (source === PaintSource.Cpu) this.stats.cpuProjectilePaintHits += 1;
  }
}

function makeProjectileMaterial(rgb: readonly [number, number, number]): StandardMaterial {
  const material = new StandardMaterial();
  material.diffuse = new Color(rgb[0], rgb[1], rgb[2]);
  material.emissive = new Color(rgb[0] * 0.45, rgb[1] * 0.45, rgb[2] * 0.45);
  material.useMetalness = true;
  material.metalness = 0.1;
  material.gloss = 0.88;
  material.update();
  return material;
}

function chargeFraction(profile: WeaponProfile, seconds: number): number {
  if (profile.chargeSeconds <= 1e-6) return 0;
  return clamp(seconds / profile.chargeSeconds, 0, 1);
}

function chargeStageProgress(
  profile: WeaponProfile,
  seconds: number
): {
  first: number;
  second: number;
  firstReached: boolean;
  full: boolean;
} {
  const fullSeconds = Math.max(profile.chargeSeconds, 1e-6);
  const firstSeconds = profile.firstChargeSeconds > 0
    ? Math.min(profile.firstChargeSeconds, fullSeconds)
    : fullSeconds;
  const minSeconds = Math.min(profile.minChargeSeconds, firstSeconds);
  const first = clamp(
    (seconds - minSeconds) / Math.max(firstSeconds - minSeconds, 1e-6),
    0,
    1
  );
  const second = firstSeconds < fullSeconds
    ? clamp((seconds - firstSeconds) / (fullSeconds - firstSeconds), 0, 1)
    : 0;
  return {
    first,
    second,
    firstReached: seconds + 1e-6 >= firstSeconds,
    full: seconds + 1e-6 >= fullSeconds
  };
}

function rotateYaw(direction: Vec3, degrees: number): Vec3 {
  if (Math.abs(degrees) <= 1e-6) return direction.clone().normalize();
  const radians = degrees * Math.PI / 180;
  const c = Math.cos(radians);
  const s = Math.sin(radians);
  return new Vec3(
    direction.x * c - direction.z * s,
    direction.y,
    direction.x * s + direction.z * c
  ).normalize();
}

function flattened(direction: Vec3): Vec3 {
  const result = new Vec3(direction.x, 0, direction.z);
  return result.lengthSq() > 1e-8 ? result.normalize() : result.set(0, 0, -1);
}

function segmentSphereDistance(
  from: Vec3,
  to: Vec3,
  center: Vec3,
  radius: number
): number | null {
  const segment = to.clone().sub(from);
  const length = segment.length();
  if (length <= 1e-8) return null;
  const direction = segment.mulScalar(1 / length);
  const offset = from.clone().sub(center);
  const b = offset.dot(direction);
  const c = offset.dot(offset) - radius * radius;
  if (c > 0 && b > 0) return null;
  const discriminant = b * b - c;
  if (discriminant < 0) return null;
  const distance = Math.max(0, -b - Math.sqrt(discriminant));
  return distance <= length ? distance : null;
}

/** True Rapier HUMAN capsule: vertical axial half-segment plus two sphere
 * caps. Return FIRST finite collision distance along this genuine flight,
 * rather than approximating a tall player with one small head-height ball. */
function segmentVerticalCapsuleDistance(
  from:Vec3,to:Vec3,body:Vec3,halfHeight:number,radius:number
):number|null{
  const low=new Vec3(body.x,body.y-halfHeight,body.z);
  const high=new Vec3(body.x,body.y+halfHeight,body.z);
  let best:number|null=null;
  for(const cap of [low,high]){
    const d=segmentSphereDistance(from,to,cap,radius);
    if(d!==null&&(best===null||d<best))best=d;
  }
  const dx=to.x-from.x,dz=to.z-from.z;
  const dy=to.y-from.y;
  const length=Math.hypot(dx,dy,dz);
  if(length<=1e-8)return best;
  const fx=from.x-body.x,fz=from.z-body.z;
  const a=dx*dx+dz*dz,c=fx*fx+fz*fz-radius*radius;
  if(c<=0&&from.y>=low.y&&from.y<=high.y)return 0;
  if(a>1e-12){
    const b=2*(fx*dx+fz*dz);
    const disc=b*b-4*a*c;
    if(disc>=0){
      for(const t of [(-b-Math.sqrt(disc))/(2*a),
                      (-b+Math.sqrt(disc))/(2*a)]){
        if(t<0||t>1)continue;
        const y=from.y+dy*t;
        if(y<low.y||y>high.y)continue;
        const d=t*length;
        if(best===null||d<best)best=d;
      }
    }
  }
  return best;
}

/** Sphere/capsule collision uses the SAME dimensions as PlayerController.
 * Radius is explosion radius, not a fabricated actor or scoreable zone. */
function nativeSourceHumanInBlast(
  point:Vec3,radius:number,body:Vec3,mode:PlayerMode
):boolean{
  const physical=PLAYER_CHARACTER_PHYSICS;
  const axisY=mode==='SQUID'
    ?body.y+physical.squidCenterOffsetYMeters:
    Math.max(body.y-physical.humanHalfHeightMeters,
      Math.min(body.y+physical.humanHalfHeightMeters,point.y));
  const effectiveRadius=radius+(mode==='SQUID'
    ?physical.squidRadiusMeters:physical.humanRadiusMeters);
  const dx=point.x-body.x,dy=point.y-axisY,dz=point.z-body.z;
  return dx*dx+dy*dy+dz*dz<=effectiveRadius*effectiveRadius;
}

function pointOnSegment(from: Vec3, to: Vec3, distance: number): Vec3 {
  const direction = to.clone().sub(from);
  const length = direction.length();
  if (length <= 1e-8) return from.clone();
  return from.clone().add(direction.mulScalar(distance / length));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}


function isChargeWeaponClass(weaponClass: WeaponProfile['weaponClass']): boolean {
  return weaponClass === 'CHARGER' ||
    weaponClass === 'SPLATLING' ||
    weaponClass === 'STRINGER' ||
    weaponClass === 'SPLATANA';
}
