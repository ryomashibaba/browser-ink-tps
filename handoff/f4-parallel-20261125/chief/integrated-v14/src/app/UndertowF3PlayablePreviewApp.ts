/// <reference types="vite/client" />
/**
 * F3 source-grounded PLAYABLE LAB PREVIEW. Deliberately unreachable from
 * production/default routes. Genuine human input/KCC, original 25 source
 * solids, original 17 paintable but UNSCORED surfaces, GPU ink, seven
 * original Crowd CPUs, physical Rapier actor collisions and original drops.
 * Not a claim of full Undertow match logic or approved Visual Freeze.
 */
import {F4PointerLockRequest} from './F4PointerLockRequest';
import {keepF4RoundActionVisible} from './F4RoundControlLayout';
import {
 AppBase,AppOptions,CameraComponentSystem,Color,ContainerHandler,
 createGraphicsDevice,DEVICETYPE_WEBGL2,Entity,FILLMODE_FILL_WINDOW,
 LightComponentSystem,RenderComponentSystem,RESOLUTION_AUTO,
 TextureHandler,Vec3
} from 'playcanvas';
import {CpuAgentSystem} from '../ai/CpuAgentSystem';
import {f4BelowInstalledGeometry,f4WalkableSupportNormal} from '../stage/F4PhysicalStageSafety.mjs';
import {prepareF4ProvisionalWalls} from '../stage/F4ProvisionalWalls';
import {prepareF4ProvisionalFloors} from '../stage/F4ProvisionalFloors';
import {CpuKitSystem,nativeSourceSubBallisticAim} from '../ai/CpuKitSystem';
import {CombatTargetSystem} from '../combat/CombatTargetSystem';
import {PlayerResources} from '../combat/PlayerResources';
import {ThirdPersonCamera,sourceRegisteredPaintHitActive} from '../camera/ThirdPersonCamera';
import {GAME_CONFIG} from '../config/game/gameConfig';
import {FixedStepClock} from '../core/FixedStepClock';
import {F4MatchPaintLedger} from '../ink/F4MatchPaintLedger';
import {F4TurfTimeline,F4_TURF_TIMELINE_STEP} from './F4TurfTimeline.mjs';
import {NativeSourceRoundClock,NATIVE_SOURCE_TICK_RATE} from './NativeSourceRoundClock';
import {PerformanceStats} from '../core/PerformanceStats';
import {GameFeedback} from '../feedback/GameFeedback';
import {SourcePracticeAudio} from '../audio/SourcePracticeAudio';
import {GameplayInkSystem} from '../ink/GameplayInkSystem';
import {f4ProvisionalTurfLabel} from '../ink/F4ProvisionalTurf.mjs';
import {f4ZipReticleDirection} from '../player/F4ZipReticleAim.mjs';
import {GpuInkAtlas} from '../ink/GpuInkAtlas';
import {UndertowF3OwnerGpuTrial} from './UndertowF3OwnerGpuTrial';
import {UndertowF3SourceInkFeedback} from './UndertowF3SourceInkFeedback';
import {UndertowF3SourcePaintRun,b25MayQuickRetryInRealSourceWorld,
 type B56PracticeVariant} from './UndertowF3SourcePaintRun';
import {sourcePracticeObjectiveView} from './UndertowF3PracticeObjectiveView';
import {summarizeB165OriginalAllyPractice}
 from './B165OriginalAllyPracticeProgress';
import {getB166OriginalAllyRendezvous}
 from './B166OriginalAllyRendezvous';
import {sourceB167EnemyCombatCue,b167PlayerVisibleEnemyCue} from './B167NativeEnemyCombatCue';
import {b368RealNativeEnemyFrontier} from './B368RealNativeEnemyFrontier';
import {b364RealSourceCrosshair} from './B364RealSourceCrosshair';
import {f4AimHintState,type F4AimHintState} from './F4AimHint';
import {f4FrontArrow,f4FrontSampleCurrent,f4FrontStepAhead,f4FrontTargets,type FrontFoot} from './F4FrontRoute';
import {f4AimCue,f4AimVisual,f4AimSampleUsable,f4AimSampleDue,f4AimMarkerVisible} from './F4AimPresentation.mjs';
import {shouldPresentB168NativePractice} from './B168NativePracticePresentation';
import {B183OriginalHumanDescent} from './B183OriginalHumanDescent';
import {b185OriginalDropGuidance} from './B185OriginalDropGuidance';
import {B186RealOriginalSourceCircuit} from './B186RealOriginalSourceCircuit';
import {B387RoundMilestones} from './UndertowF3SourceSessionBoard';
import {b371RealSourceMissionCue} from './B371RealSourceMissionCue';
import {UndertowF3KineticView,B27_SOURCE_BASE_FOV_DEGREES}
 from '../camera/UndertowF3KineticView';
import {PaintCoordinator} from '../ink/PaintCoordinator';
import {isB152ExactAllySupportInkImpact}
 from './W10B152AllyPaintProvenance';
import {sourceCoopEligible,sourceCoopNavigationUrl,sourceFullRoundCanArmWhilePaused,
 sourceOriginalCoopCanArmAtReady,b423UseRealSourceWorldReplay}
 from './B193SourceCoopMode';
import {b207CombatRoundUrl} from './B207SourceCombatRound';
import {b211RealNativeRoster,createB211RealBattleRoster} from './B211NativeBattleRoster';
import {B367RealCpuCombatTimeline} from './B367RealCpuCombatTimeline';
import {b473RealSourceCombatLifeReadoutSelected} from './B473RealSourceCombatLifeReadout';
import {b474OriginalFrontSteeringRefreshSelected} from './B474OriginalFrontSteeringRefresh';
import {b475RealFrontlineReadyMode,b475MayArmRealSourceFrontlineReady}
 from './B475RealFrontlineReadyChallenge';
import {b476OriginalFrontlineObjectiveLayout}
 from './B476OriginalFrontlineObjectiveLayout';
import {b477ActualSourceCpuJoinCue} from './B477ActualSourceCpuJoinCue';
import {b483RealFrontlineTeammateCommandSelected,
 b483MayRequestTrueFrontlineA1Order,
 b483ClassicPracticeAllowsLiveA1Order,
 b483OriginalAllyCommandFeedback,
 b483MayDispatchPhysicalPlayerCPress} from './B483RealFrontlineTeammateCommand';
import {b481ActualSourcePaintOpportunity} from './B481ActualSourcePaintOpportunity';
import {b337NativeNearbyActiveSourceCells} from './B337ActualLocalActiveCell';
import {createB286CompactSourceTeam} from './B286SourceCompactTeam';
import {b214EligibleSourceBattleInk} from './B214SelectedSourceBattleInk';
import {b216RealSourcePaintShotLineClear} from '../ai/B216OriginalSourceBackfillInk';
import {B217ActualNativePaintTempo} from './B217ActualNativePaintTempo';
import {b209OriginalRampEdge,createB209OriginalRampEdgeCoach} from './B209OriginalRampEdge';
import {UNDERTOW_RIGHT_LOW_ROUTE_RAMPS} from '../stage/undertow/UndertowSpillwayRouteRampGeometry';
import {b195NativeCoopMissionView} from './B195NativeCoopMissionView';
import {b197CoopReplayDecision} from './B197CoopReplayDecision';
import {b154OriginalTeamInkOptIn,b154OriginalCpuImpactRasterOutcome}
 from './W10B154OriginalTeamInkMode';
import {buildB155OriginalSourceConnectivityReview}
 from './W10B155OriginalSourceConnectivityReview';
import {triageB156OriginalGaps}
 from './W10B156OriginalGapTriage';
import {auditB157OriginalBidirectionalGaps}
 from './W10B157OriginalBidirectionalSourceAudit';
import {renderB157OriginalUnderpassPointMap}
 from './W10B157OriginalUnderpassPointMap';
import {matchB158OriginalSourceFaces}
 from './W10B158OriginalSourceFaceRecastMatch';
import {examineB159OriginalSourceFaceProjections}
 from './W10B159OriginalFaceNavMeshProjection';
import {b218OriginalRouteFaceChainSeams} from './B218OriginalRouteFaceChainSeams';
import {b219TriageOriginalNavmeshSourceFailure} from './B219OriginalUnderpassDisconnection';
import {b220AuditOriginalRecastSeamWitnesses} from './B220OriginalNativeRecastSeamProbe';
import {PaintEventType,PaintSource,SurfaceFlags,Team} from '../ink/types';
import {b415StepNativeInkLoop,b415ReadableInstruction,
 b415CanonicalOriginalRoundEnabled,type B415InkLoop} from './B415LiveInkLoop';
import {b417RealSourcePaintedCellView} from './B417SourcePaintedCellView';
import {sourceRegisteredPaintCellActive,type PaintSurface} from '../ink/PaintSurface';
import type {CrowdAgent} from 'recast-navigation';
import {PlayerInput} from '../input/PlayerInput';
import {initializeRecastNavigation,RecastStageNavigation}
 from '../navigation/RecastStageNavigation';
import {initializeRapier,RapierStagePhysics} from '../physics/RapierStagePhysics';
import {PlayerController} from '../player/PlayerController';
import {PLAYER_CHARACTER_PHYSICS} from '../player/PlayerCharacterPhysics';
import {createF4PauseCameraOptions} from './F4PauseCameraOptions';
import {f4ForwardAimTarget,ProjectileSystem} from '../projectile/ProjectileSystem';
import {SubWeaponSystem,type SubWeaponNativeExplosionWitness}
 from '../subweapon/SubWeaponSystem';
import {stepF4CurlingInput} from '../subweapon/F4SubRules';
import {weaponKit,subWeaponProfile} from '../weapons/WeaponKitCatalog';
import {WEAPON_ORDER,weaponProfile} from '../weapons/WeaponCatalog';
import {eligibleB378SourcePracticeWeapon} from './B378SourcePracticeWeaponSelection';
import {b380NativeWeaponGuidance} from './B380NativePlayerWeaponGuide';
import {b382NativeSourceUserSubEnabled} from './B382NativeSourceUserSubGate';
import {b384SourceCircuitHref,b384SourceCircuitSelected} from './B384SourceCircuit';
import {b389NativeNewRoundHref,b389NativeBootWeapon} from './B389NativeSourceRoundReplay';
import {sourcePlayPortalReturnUrl,sourceFinishedReplayAction,
 sourceFinishedReplayHref,sourceReplayHotkeyAction,sourceF4WholeBootWeapon,
 sourcePlayStoreWeaponSelection,sourceCanonicalPlayableMode,
 sourceHumanFullRoundPrestartGuard,
 sourceFreshSelectedModeHref,sourceCoopPracticeFreshReplayHref,
 sourcePausedFreshRoundHref,sourceOriginalFallFreshWorldHref,
 sourceStoppedWorldMenuHref} from './SourcePlayPortal';
import {b388VisibleNativeDescentWarning,b388SuppressDuplicateRampWarning,
 b245SourceFullRoundA1Choice,b245RealSourceLocalRampGuide,
 b245OriginalLandingRimWarning,
 b245NativeStopReason,b245LocalSourceBuildProvenance}
 from './B245SourcePresentation';
import {buildTestStage,defineTestSurfaces,installF4InkGeometry} from '../stage/TestStage';
import {UNDERTOW_T21D_PARTIAL_BLOCKOUT_GEOMETRY as frozen}
 from '../stage/undertow/UndertowSpillwayBlockoutGeometry';
import {UNDERTOW_T21D_CONNECTIVITY_PROBES,undertowT21dConnectivityQaStage}
 from '../stage/undertow/UndertowSpillwayConnectivityQa';
import {buildT21F4ResearchStage,buildT21F4PhotoRouteExperiment,f4OriginalCorridorEndpoints,
 t21F4PlayableCorridorGuide}
 from '../stage/undertow/UndertowT21F4PhotoRouteReconstruction';
import {parseT21F4OriginalTerrain,t21F4OriginalHumanReturnGuide,
 t21F4RetainedSeedModelVertices,type T21F4OriginalTerrain}
 from '../stage/undertow/UndertowT21F4OriginalTerrain';
import {UndertowPhase14ECpuHandoff,nearestT21SourceSupportedLanding}
 from '../stage/undertow/UndertowPhase14ECpuHandoff';
import {UndertowPhase14QSharedActorCollision}
 from '../stage/undertow/UndertowPhase14QSharedActorCollision';
import {planSourceSupportedT21QaSpawnSlots,
 withProvisionalT21QaSpawnMetadata}
 from '../stage/undertow/UndertowPhase14QSourceSpawnPlan';
import {UndertowF3SourceTraffic,type F3TrafficCpu}
 from './UndertowF3SourceTraffic';
import {UndertowF3NativeHumanCrowd} from './UndertowF3NativeHumanCrowd';
import {createF3SourceRadar} from './UndertowF3SourceRadar';
import {f4FloorPaintEvidence} from './F4FloorRadarSamples.mjs';
import {installCompactF4Hud} from './CompactF4Hud.mjs';
import {f4HumanDeathRecap} from './F4DeathRecap';
import {installF4MatchFlowExtras as installF4PlayerPresentation} from './F4MatchFlowExtras.mjs';
import {f4TurfHoldDetail} from './F4PlayerPresentation.mjs';
import {f4SpecialName} from '../special/F4SpecialNames';
import {F4SpecialRuntime} from '../special/F4SpecialRuntime';
import {createF3PlayableHud,sourceF3RealAimLineCue,sourceFullHudRefreshDue} from './UndertowF3PlayableHud';
import {b343SourceShooterPracticeHref} from '../projectile/B343OriginalSourceVolleyBudget';
import {installB245SourcePresentation} from './B245SourcePresentation';
import {describeB141RealOriginalAlly,b141PlayerAllyHudLine}
 from './UndertowF3OriginalAllyProximity';
import {createF3SourceSessionBoard} from './UndertowF3SourceSessionBoard';
import {nativeSourceRoundActionWindow,nativeSourceCpuCanStartActionsBeforeTickEnd,nativeSourceHumanPrePhysicsActionOpen,
 nativeSourceCpuKitRuntimeAuthorized,
 nativeSourceHumanRespawnElapsedTicks,nativeSourceReviewRestoredPaused}
 from './NativeSourceRoundActionWindow';
import {applyB379NativePlayerWeaponMobility,resolveF4SpecialSecondary} from './B379NativePlayerWeaponMobility';
import {createB160SourceCpuActivityView}
 from './B160SourceCpuActivityView';
import {b69PreviewAimView,b69NextSourcePreviewHref}
 from './UndertowF3PreviewAimReview';
import {createB70OwnerAimComparisonUI}
 from './UndertowF3OwnerAimComparisonUI';
import {W10B62NativeSessionEvidence} from './UndertowF3NativeSessionEvidence';
import {sourceCpuInkTempo} from './UndertowF3CpuInkTempo';
import {W10B112HumanGroundLedger,
 b112NativeHumanKeysEvidenceAllowed} from './W10B112HumanGroundLedger';
import {auditB114OriginalFootprint,b114NeedsFullOriginalPerimeterWitness}
 from './W10B114OriginalFootprintAudit';
import {inspectB120OriginalFirstDropBoundary} from './W10B120OriginalSourceBoundary';
import {sourceNativeInputProjection,sourceNativeEditingHotkeyTarget}
 from './SourceNativeInputProjection';
import {inspectB124ActualRaisedSourceBoundary}
 from './W10B124OriginalRaisedSourceBoundary';
import {createF3OriginalRaisedEdgeCoach,originalRaisedSourceEdgeStatus,
 b130EdgeCanvasToViewport}
 from './UndertowF3OriginalEdgeGuidance';
import {inspectB130OriginalFlatSource} from './W10B130OriginalFlatEdge';
import {buildB113NativeFloorTrace} from './W10B113NativeFloorTrace';
import {buildF3eOriginalSourceCoverage}
 from './UndertowF3EOriginalSourceCoverage';
import {UndertowF3ESourceSurvey} from './UndertowF3ESourceSurvey';
import {loadF3gWholeSource,f3gSourceLayerVisibility,F3H_SOURCE_VISUAL_MODES,
 type F3HSourceVisualMode,type F3GPackManifest}
 from './UndertowF3GWholeSourcePreview';
import {loadF3iEnvironmentReview,type F3iEnvironmentManifest}
 from './UndertowF3IEnvironmentPreview';
import {originalVisualRegistration,originalCanonicalSourceVisualRegistration,
 originalF4LocalResearchVisualRegistration,applyOriginalVisualRegistration}
 from './UndertowF3OriginalVisualRegistration';
import {loadF3kGallery} from './UndertowF3KFamilyGallery';
import {b254ActorRenderFlags,B254_NATIVE_VISUAL_AUTHORITY,
 type B254NativeVisualMode} from './B254NativeActorVisualIsolation';
import {b255ActorReviewEligible,B255_ACTOR_REVIEW_AUTHORITY,
 type B255ActorPresentation} from './B255SourceActorReview';
import {b248ExistingSourceActorVisual,b248SetF4ActorArt} from './B248SourceActorVisuals';
import {F4ContactShadowArt} from './F4ContactShadowArt';
import {b399ActorIntersectsCameraAim,B399_CLEAR_SIGHT_AUTHORITY,
 b399NativeRealVAllowed}
 from './B399NativeCameraAimClearance';
import {b400RealOriginalSourceGridRecap,b400Real180SourceEndGate,
 b400SourceGridDownloadRecap,type B400SourceRecap}
 from './B400RealOriginalSourceGridRecap';
import {B401NativeLiveSourceInkOwnership,b401SourceHudLine,
 b401ReplaceSourceGridFooter} from './B401NativeLiveSourceInkOwnership';
import {createSourcePracticeInkBalance} from './SourcePracticeInkBalance';
import {b289RealSourceInPlayArtEligible,B289_NATIVE_ART_AUTHORITY}
 from './B289NativeInPlayActorArtGate';
import {b288FrozenVisualStudyEligible,B288_ART_RESEARCH_AUTHORITY}
 from './B288NativeSourceActorArtGate';
import {b268VariantAccepted,b268RenderResearchGate,B268_VISUAL_AUTHORITY,
 type B268RenderVariant} from './B268SourceActorComposition';
import {b256SourceOpticalEligible,B256_OPTICAL_AUTHORITY}
 from './B256SourceOpticalAperture';
import {B257_SCREEN_PROBES,B257_AUDIT_AUTHORITY,b257AuditEligible}
 from './B257OriginalSourceDepthAudit';
import {b258CameraEligible,B258_CAMERA_AUTHORITY,
 type B258CameraProfile} from './B258OriginalCameraComposition';
import {loadF3lTexturedSource,b253VerifiedInkVisualOptIn}
 from './UndertowF3LTexturedSourcePreview';
import {B259_RASTER_MASKS,b259RasterEligible,b259UvVisible,
 b259NativeVisible,B259_RASTER_AUTHORITY,type B259RasterMask}
 from './B259SourceRasterLayers';
import {B260_SOURCE_TARGETS,b260Target,b260SourceGate,b260DrawVisible,
 b260NestedDrawGroupVisible,B260_SOURCE_AUTHORITY} from './B260SourceMaterialAttribution';
import {b261SourceGate,classifyB261SourceDrawState} from './B261SourceRenderOrderAudit';
import {b262QaFocusEligible,b262FocusPresentation} from './B262SourceQaFocusStudy';
import {b263ScreenWitnessGate,b263ReadNativeInkProjection} from './B263RealInkScreenWitness';
import {b293Eligible,b293QuantifyInkProjections} from './B293ActualInkViewport';
import {b294ClassifySourceAtlasBindings,b294ParameterData} from './B294NativeInkAtlasMaterialProof';
import {b298PaintDrawEligible} from './B298RealPaintDrawGate';
import {b300NativeToneEligible,B300_NATIVE_NEUTRAL_TONES,
 type B300NativeTone} from './B300OriginalNativeInkNeutralToneTrial';
import {b302NativeTeamAEligible,B302_NATIVE_TEAM_A_TONES,
 type B302NativeTeamATone} from './B302RealInkTeamColorTrial';
import {b304CameraEligible,B304_REAL_FOV,
 type B304RealFov} from './B304NativePaintedCameraFovTrial';
import {b305NativeActorDrawEligible,b307ActorDrawVisibilityProof}
 from './B305GenuineNativeActorOcclusion';
import {surfaceTextureUvRect} from '../ink/AtlasCoordinates';
import {b264SourceRayGate,b264SelectNativeVisibleProjectionSamples,
 b264ClassifyNativePaintSightline} from './B264RealInkOpticalSightlines';
import {b271RegistrationGate,b271NativeFootprintProbes,
 b271ClassifyOpticalPhysicalRay,B271_REGISTRATION_AUTHORITY}
 from './B271MultiSurfaceRegistration';
import {b308NativeRouteOpportunityGate,b308NativePathIsOnlyCandidate,
 b308SummarizeNativeOriginalSurfaces} from './B308NativeOriginalOtherPaintRoute';
import {b310CheckOriginalTripleRoutes} from './B310RealThreeSourceFootProbes';
import {b312ValidateOriginalOwnerFrame,b312JudgeRealHumanSecondSurface,
 type B312RealReadOnlyFrame} from './B312NativeOriginalSecondHumanInk';
import {selectVerifiedSourcePresentation,sourceF3kShowroomEligible,
 nativeF3iBackdropVisible,B29_SOURCE_VISUAL_AUTHORITY}
 from './UndertowF3VerifiedSourcePresentation';
import {installB250SourceView,type B250SourceView} from './B250SourceStageReadability';
import {installB251SourceOpticalSeparation,type B251OpticalView}
 from './B251SourceOpticalSeparation';
import {buildF3OriginalOpticalStructures}
 from './UndertowF3OriginalSourceContext';

const STEP=1/NATIVE_SOURCE_TICK_RATE;
function recordF4StartupTiming(canvas:HTMLCanvasElement,name:string,start:number){
 if(!new URL(location.href).searchParams.has('t21F4Central'))return;
 let timing:Record<string,number>={};
 try{timing=JSON.parse(canvas.dataset.t21F4StartupTiming??'{}');}catch{}
 timing[name]=Math.round((performance.now()-start)*10)/10;
 canvas.dataset.t21F4StartupTiming=JSON.stringify(timing);
}
type W10B14Actor={
 id:string;position:Vec3;previousPosition:Vec3;entity:Entity;
 lifeState:'ACTIVE'|'SPLATTED';hp:number;
 agent:CrowdAgent|null;
 thinkRemaining:number;paintRemaining:number;fireRemaining:number;
 jumpCooldownSeconds:number;
};
const PROJECT='Undertow T21 · F3 Play Lab';
export class UndertowF3PlayablePreviewApp{
 static async boot(canvas:HTMLCanvasElement,ui:HTMLElement){
  const qaParams=new URL(location.href).searchParams;
  const bootStarted=performance.now();
  if(qaParams.has('t21F4Central')&&
    (qaParams.get('t21F4Central')!=='research'||
     qaParams.get('t21Play')!=='preview'||
     qaParams.get('t21QaDrive')!=='source'||
     qaParams.get('t21W10B203')!=='fullRound'||
     qaParams.get('t21QaInput')==='deterministic'))
   throw Error('F4_EXPLICIT_NONPRODUCTION_HUMAN_RESEARCH_ONLY');
  // This URL flag is only valid in the existing human F4 local preview.
  if(qaParams.has('t21F4Trimesh')&&
     originalF4LocalResearchVisualRegistration(location.href)===null)
   throw Error('T21_F4_TRIMESH_EXPLICIT_LOCAL_RESEARCH_ONLY');
  if(qaParams.has('t21CpuKits')&&
     (qaParams.get('t21CpuKits')!=='qa'||qaParams.get('t21QaDrive')!=='source'))
   throw Error('T21_F3_CPU_KITS_REQUIRE_EXPLICIT_SOURCE_QA');
  if(qaParams.get('t21Play')!=='preview'||
     frozen.activationReady!==false)
   throw Error('T21_F3_EXPLICIT_NONPRODUCTION_PREVIEW_ONLY');
  let terrain:T21F4OriginalTerrain|undefined;
  if(qaParams.has('t21F4Terrain')){
   if(qaParams.getAll('t21F4Terrain').join()!=='original'||
      qaParams.getAll('t21F4Central').join()!=='research'||
      qaParams.has('production')||qaParams.has('scoreable')||
      !['localhost','127.0.0.1','[::1]'].includes(location.hostname))
    throw Error('F4_ORIGINAL_TERRAIN_LOCAL_RESEARCH_ONLY');
   const terrainStarted=performance.now();
   const response=await fetch('/__t21-f4-original-terrain',{
    cache:'no-store',mode:'same-origin',redirect:'error'
   });
   if(!response.ok||!response.headers.get('Content-Type')?.startsWith('application/json'))
    throw Error('F4_ORIGINAL_TERRAIN_LOCAL_SEED_REQUIRED');
   terrain=parseT21F4OriginalTerrain(await response.json());
   recordF4StartupTiming(canvas,'terrainSeedFetchParseMs',terrainStarted);
  }
  const rapierInitStarted=performance.now(),recastInitStarted=performance.now();
  await Promise.all([
   initializeRapier().then(()=>recordF4StartupTiming(canvas,'rapierWasmInitMs',rapierInitStarted)),
   initializeRecastNavigation().then(()=>recordF4StartupTiming(canvas,'recastWasmInitMs',recastInitStarted))
  ]);
  recordF4StartupTiming(canvas,'nativeWasmInitWallMs',rapierInitStarted);
  const deviceStarted=performance.now();
  const device=await createGraphicsDevice(canvas,{
   deviceTypes:[DEVICETYPE_WEBGL2],antialias:true,depth:true,
   stencil:false,powerPreference:'high-performance'
  });
  recordF4StartupTiming(canvas,'graphicsDeviceMs',deviceStarted);
  const options=new AppOptions();
  options.graphicsDevice=device;
  options.componentSystems=[
   RenderComponentSystem,CameraComponentSystem,LightComponentSystem
  ];
  options.resourceHandlers=[TextureHandler,ContainerHandler];
  const app=new AppBase(canvas);
  app.init(options);
  app.setCanvasFillMode(FILLMODE_FILL_WINDOW);
  app.setCanvasResolution(RESOLUTION_AUTO);
  const sceneStarted=performance.now();
  const preview=new UndertowF3PlayablePreviewApp(app,canvas,ui,terrain);
  recordF4StartupTiming(canvas,'appSynchronousConstructionMs',sceneStarted);
  recordF4StartupTiming(canvas,'bootToAppConstructedMs',bootStarted);
  return preview;
 }

 private readonly stats=new PerformanceStats();
 private readonly clock=new FixedStepClock(NATIVE_SOURCE_TICK_RATE,8,.25);
 private readonly ink=new GameplayInkSystem();
 private readonly rawStage=undertowT21dConnectivityQaStage();
 private readonly f4ResearchMode=new URL(location.href).searchParams
  .get('t21F4Central')==='research';
 private readonly f4ShooterReceiptQa=this.f4ResearchMode&&
  new URL(location.href).searchParams.get('t21F4ShotReceipt')==='qa';
 // Opt-in single-world render/collision research; standard SOURCE unaffected.
 private readonly f4WholeTrimeshRequested=
  originalF4LocalResearchVisualRegistration(location.href)!==null;
 private f4WholeTrimeshInstalled=false;
 private readonly f4ProvisionalTurfRequested=this.f4ResearchMode&&this.f4WholeTrimeshRequested&&
  import.meta.env.DEV&&['127.0.0.1','localhost','[::1]'].includes(location.hostname)&&
  sessionStorage.getItem('t21F4ProvisionalTurf')==='on'&&sessionStorage.getItem('t21F4SpecialProbe')!=='physical'&&
  new URL(location.href).searchParams.get('t21QaInput')!=='deterministic';
 private get f4ProvisionalTurfEnabled():boolean{return this.f4ProvisionalTurfRequested&&this.b203FullRound;}
 private f4WholeStudyNav:RecastStageNavigation|null=null;
 private f4WholeCpuConnected=false;
 private finishedResultNavigationPending=false;
 /** F4-only read-only triangle centroids for genuine human WASD review.
  * These steering points are not certified human collision or navigation. */
 private readonly f4HumanResearchGuide:ReturnType<typeof t21F4PlayableCorridorGuide>|null;
 private readonly f4HumanOriginalReturnGuide:ReturnType<typeof t21F4PlayableCorridorGuide>|null;
 /** Negative-side original-slope anchors and research survey hints. */
 private readonly f4HumanNegativeReturnCandidate:ReturnType<typeof t21F4PlayableCorridorGuide>|null;
 // F4 research UI only: shows verified native steering suggestions in live
 // windowed play. Never mutates real input, Rapier, Recast or source terrain.
 private f4ReturnCoach:HTMLElement|null=null;
 private f4ReturnCoachIndex=0;
 private f4ReturnCoachActive=false;
 private f4FrontLastAudit=-Infinity;
 private f4FrontStep:{at:number;origin:FrontFoot;target:FrontFoot}|null=null;
 private f4ReturnCoachRoute:'return'|'negative-candidate'='return';
 private readonly f4OriginalCorridorsPresent:boolean;
 private readonly physics:RapierStagePhysics;
 private b45SourceSurfaces:readonly PaintSurface[]=[];
 private f4PhysicalPaintSurfaces:PaintSurface[]=[];
 private f4TraceSourceWallContacts:((contacts:readonly {point:readonly number[];
  normal:readonly number[]}[])=>unknown)|null=null;
 private readonly f4FloorRasterEvidence:{tick:number;surfaceId:string;type:PaintEventType;
  point:number[];eligible:number;changed:number;alreadyOwned:number}[]=[];
 private readonly f4DeniedFloorRasterEvidence:typeof this.f4FloorRasterEvidence=[];
 private readonly f4WallRasterEvidence:typeof this.f4FloorRasterEvidence=[];
 private nav:RecastStageNavigation;
 /** Read-only original underpass gap review; never CPU path authority. */
 private readonly b155SourceConnectivityReview:
  ReturnType<typeof buildB155OriginalSourceConnectivityReview>;
 private readonly b157OriginalBidirectionalSourceAudit:
  ReturnType<typeof auditB157OriginalBidirectionalGaps>;
 private readonly b158OriginalSourceFaceRecastMatch:
  ReturnType<typeof matchB158OriginalSourceFaces>;
 private readonly b159OriginalFaceNavMeshProjection:
  ReturnType<typeof examineB159OriginalSourceFaceProjections>;
 private readonly b218OriginalRouteFaceSeams:
  ReturnType<typeof b218OriginalRouteFaceChainSeams>;
 private readonly b219OriginalSourceBlockerTriage:
  ReturnType<typeof b219TriageOriginalNavmeshSourceFailure>;
 private readonly b220NativeSourceSeamProbes:
  ReturnType<typeof b220AuditOriginalRecastSeamWitnesses>;
 private readonly shared:UndertowPhase14QSharedActorCollision;
 // B102 opt-in read-only mirror of ACTUAL original Rapier KCC results.
 // No approvals, velocities, poses, colliders or NavLinks are changed.
 // B149: explicit URL opt-in, 60Hz READ-ONLY native pair monitoring.
 // Never affects FIXED/ALLY steering, Rapier KCC, or actor pose.
 private readonly b151AllyActualInk={
  impactEvents:0,changedImpactCells:0
 };
 private readonly b152ProvenAllyAimInk={
  impactEvents:0,changedImpactCells:0,zeroChangedInkImpacts:0
 };
 // B154 authentic per-CPU accepted ink; source-only observation, no bonus.
 private readonly b154AcceptedCpuInk=new Map<string,{
  stampEvents:number;changedCells:number;
  impactEvents:number;impactChangedCells:number;footChangedCells:number;
  originalImpactChangedEvents:number;
  originalImpactAlreadyOwnedEvents:number;
  originalImpactNoEligibleEvents:number;
  originalImpactOtherZeroEvents:number;
  originalImpactEligibleCells:number;
  originalImpactAlreadyOwnedCells:number;
 }>();
 private readonly b149ActualContact={
  enabled:new URL(location.href).searchParams.get('t21QaDrive')==='source'&&
   new URL(location.href).searchParams.get('t21W10B149')==='contactTrace',
  source:'ACTUAL_PLAYER_KCC_AND_REAL_A1_SHARED_RAPIER_COLLIDER' as const,
  actualNearNativeFrames:0,actualNativeKccA1Contacts:0,
  observedCapsuleOverlapFrames:0,originalGroundedNearFrames:0,
  originalSourceSupportFailuresNear:0,sharedActorPoseDesyncNear:0,
  minimumRealPairDistanceMeters:null as number|null,
  minimumPositiveRadialCapsuleClearanceMeters:null as number|null,
  firstNearNativeTick:null as number|null,
  lastNearNativeTick:null as number|null,
  nearFramesSourceOnly:true as const,actorPositionWritten:false as const,
  continuousBetweenFrameContactCertified:false as const,
  fullOriginal4v4Certified:false as const
 };
 private readonly b102OriginalA3Kcc={
  enabled:false,a3NativeAudits:0,a3Rejected:0,
  humanProximateRapierBlocks:0,
  // W10-B107: genuine *native tick* span/streak evidence, read only.
  // A cumulative count alone cannot establish persistent obstruction.
  firstHumanProximateBlockTick:null as number|null,
  lastHumanProximateBlockTick:null as number|null,
  consecutiveHumanProximateBlockTicks:0,
  longestHumanProximateBlockStreak:0,
  distinctHumanProximateBlockTicks:0,
  firstBlocked:[] as Array<{
   tick:number;cause:string;colliderOwnerIds:readonly string[];
   a3Foot:[number,number,number];humanPosition:[number,number,number];
   horizontalSeparationMeters:number
  }>
 };
 private readonly cpu:CpuAgentSystem;
 /** Explicit source QA only. Never enabled by ordinary T20/T21 routes. */
 private readonly cpuKitQaEnabled=new URL(location.href).searchParams.get('t21QaDrive')==='source'&&
  new URL(location.href).searchParams.get('t21CpuKits')==='qa';
 private readonly cpuKit:CpuKitSystem|null;
 private cpuKitArtificialGaugeArms=0;
 private cpuKitManualSubQa=0;
 private cpuKitManualSpecialQa=0;
 private readonly traffic:UndertowF3SourceTraffic;
 private readonly humanCrowd:UndertowF3NativeHumanCrowd;
 private readonly player:PlayerController;
 private readonly resources:PlayerResources;
 private readonly camera:ThirdPersonCamera;
 private readonly sourceAudio:SourcePracticeAudio;
 private readonly playerCameraEntity:Entity;
 private readonly input:PlayerInput;
 private readonly coordinator:PaintCoordinator;
 private readonly atlas:GpuInkAtlas;
 private readonly projectiles:ProjectileSystem;
 private readonly humanSub:SubWeaponSystem;
 /** Real F-key human practice sub on verified original surfaces only.
  * Deterministic source QA must explicitly opt in to avoid changing
  * B32-B35 baseline or scripted combat tests.
  */
 private f4SharedBombsEnabled=false;
 private f4CurlingHeldFrames:number|null=null;
 private sourceWeaponKit(id:Parameters<typeof weaponKit>[0]){
  return weaponKit(id,this.f4SharedBombsEnabled);
 }
 private get humanSubAvailable():boolean {
  return this.b38HumanSubEnabled || this.f4WholeTrimeshInstalled&&this.f4SharedBombsEnabled;
 }
 private readonly b38HumanSubEnabled=(()=>{
  const q=new URL(location.href).searchParams;
  return q.get('t21QaDrive')!=='source'||
   q.get('t21W10B38')==='humanSub'||sourceCoopEligible(q)||
   b382NativeSourceUserSubEnabled(q);
 })();
 private readonly feedback:GameFeedback;
 private readonly f4FeedbackDirection=new Vec3();
 private readonly f4FeedbackPosition=new Vec3();
 private readonly humanSpawn:Vec3;
 private readonly panel:HTMLElement;
 private b262QaReopenButton:HTMLButtonElement|null=null;
  private b298HiddenTick:number|null=null;
 private b300TrialMode:B300NativeTone='ORIGINAL';
 private b300TrialStartedTick:number|null=null;
 private b300OriginalParameterRefs:Map<string,Float32Array>|null=null;
 private b302TrialMode:B302NativeTeamATone='ORIGINAL';
 private b302TrialStartedTick:number|null=null;
 private b302OriginalParameterRefs:Map<string,Float32Array>|null=null;
 private b304TrialMode:B304RealFov='ORIGINAL';
 private b304TrialStartedTick:number|null=null;
 private b304OriginalFov:number|null=null;
 private b305ActorHiddenTick:number|null=null;
 private readonly status:HTMLElement;
 private readonly radar:ReturnType<typeof createF3SourceRadar>;
 private readonly practiceHud:ReturnType<typeof createF3PlayableHud>;
 private readonly compactF4Hud:ReturnType<typeof installCompactF4Hud>|null;
 private f4PlayerPresentation:ReturnType<typeof installF4PlayerPresentation>|null=null;
 private f4HumanSubActionOpen=false;
 private readonly f4Special: F4SpecialRuntime|null;
 private readonly f4SpecialProbe: boolean;
 private readonly f4ZipResearchEnabled:boolean;
 private readonly f4ZipResearchAimed:boolean;
 private f4SpecialLife=1;
 private f4HumanDeathTick:number|null=null;
 private readonly f4HumanLifePairs:{deathTick:number;respawnTick:number;elapsedTicks:number;hpAfter:number}[]=[];
 private f4HumanPlay=this.newF4HumanPlay();
 private readonly f4HumanMotionStart=new Vec3();
 private newF4HumanPlay(){
  return {ticks:0,moveIntentTicks:0,shiftIntentTicks:0,planarTravelM:0,moveIntentTravelM:0,
   humanMoveTicks:0,humanMoveM:0,ownSquidTicks:0,ownSquidMoveTicks:0,ownSquidMoveM:0,
   extraFloorContactTicks:0,extraFloorOwnSquidTicks:0,squidOwnInkRecovered:0,
   minBodyZ:null as number|null,maxBodyZ:null as number|null,
   extraFloorHumanChangedCells:0,extraFloorHumanChangedAreaM2:0,
   tiles:new Map<string,{changedCells:number;events:number;minImpactZ:number;maxImpactZ:number}>()};
 }
 private readF4HumanPlay(){
  return {...this.f4HumanPlay,tiles:[...this.f4HumanPlay.tiles].map(([id,row])=>({id,...row})),
   note:'Per-tick physical travel excludes life teleports; changed cells are transitions, not unique cells or final score.'};
 }
 private f4SpecialSecondaryHeld=false;
 private readonly b202PauseOverlay:HTMLElement;
 private readonly f4PauseCameraOptions?:ReturnType<typeof createF4PauseCameraOptions>;
 private readonly b167CombatNotice:HTMLElement;
 private readonly b368EnemyFrontierHud:HTMLElement|null;
 private readonly b243AimLineNotice:HTMLElement;
 // B183 original-source native first-drop game challenge, without route writes.
 private readonly b183DropNotice:HTMLElement;
 private readonly b183Drop=new B183OriginalHumanDescent();
 private readonly b186Circuit=new B186RealOriginalSourceCircuit();
 private readonly b387Round=new B387RoundMilestones();
 private b185LatestOriginalDropCue:
  ReturnType<typeof b185OriginalDropGuidance>|null=null;
 private readonly b183DropPlayEnabled=(()=>{
  const q=new URL(location.href).searchParams;
  return q.get('t21Play')==='preview'&&
   q.get('t21QaDrive')==='source'&&
   q.get('t21W10B183')==='firstDropPlay'&&
   !sourceCoopEligible(q);
 })();
 private b141RealAllyIndicator:HTMLElement|null=null;
 private readonly b129EdgeCoach:ReturnType<typeof createF3OriginalRaisedEdgeCoach>;
 private readonly b209RampEdgeCoach:ReturnType<typeof createB209OriginalRampEdgeCoach>;
 private readonly b58SessionBoard:ReturnType<typeof createF3SourceSessionBoard>;
 private readonly b205RoundClock:HTMLElement|null;
 // Cache stable SOURCE 180s ink/contest DOM. Do not spend live WebGL
 // frames re-querying the same nine nodes; replace stale cache on detach.
 private b414HudNodes:{
  root:HTMLElement;gauge:HTMLElement;contest:HTMLElement;
  inkText:HTMLElement;fill:HTMLElement;loop:HTMLElement;
  contestText:HTMLElement;teamAFill:HTMLElement;teamBFill:HTMLElement
 }|null=null;
 private b417LastDrawnSampleTick:number|null=null;
 private b417LastDrawnTotals:string|null=null;
 private readonly b211Roster:ReturnType<typeof createB211RealBattleRoster>|null;
 private readonly b367CombatNotice:HTMLElement|null;
 private readonly b367Timeline=new B367RealCpuCombatTimeline();
 private readonly b286CompactTeam:ReturnType<typeof createB286CompactSourceTeam>|null;
 private readonly b217NativePaintTempo=new B217ActualNativePaintTempo();
 private readonly b160CpuInkActivityView:
  ReturnType<typeof createB160SourceCpuActivityView>;
 private b70OwnerComparison:ReturnType<typeof createB70OwnerAimComparisonUI>|null=null;
 private readonly b62NativeEvidence=new W10B62NativeSessionEvidence();
 // W10-B112 read-only source-foot forensic witness, QA opt-in only.
 private readonly b112GroundLedger=new W10B112HumanGroundLedger();
 private b113FloorWarning:HTMLElement|null=null;
 // Observed native lower landing boundary; read-only visual truth.
 private p1LowerEdgeRisk:{distance:number;solidId:string;
  state:'ACTUAL_FOOT_OUTSIDE_REGISTERED_LANDING'|
   'NO_VERIFIED_SAME_HEIGHT_SUPPORT_1_5M_CENTREWARD'}|null=null;
 private p1LiveLocalRampCue:ReturnType<typeof b245RealSourceLocalRampGuide>|null=null;
 private readonly b112GroundEnabled=(()=>{
  const q=new URL(location.href).searchParams;
  return q.get('t21QaDrive')==='source'&&
   q.getAll('t21QaDrive').length===1&&
   q.get('t21W10B112')==='humanGround'&&
   q.getAll('t21W10B112').length===1;
 })();
 // Fixed once: deterministic QA movement must never claim real keyboard data.
 private readonly b112RealHumanAxesEligible=b112NativeHumanKeysEvidenceAllowed(
  new URL(location.href).searchParams);
 // B36: normal source-practice can reclaim view-space when pointer-locked.
 // Deterministic source QA keeps its prior DOM layout unless opted in.
 private readonly b36FocusEnabled=(()=>{
  const params=new URL(location.href).searchParams;
  return params.get('t21QaDrive')!=='source'||
   params.get('t21W10B36')==='playFocus'||
   params.get('t21W10B192')==='humanCombat'||sourceCoopEligible(params);
 })();
 private readonly b25RunCard:HTMLElement;
 private b56NextVariant:B56PracticeVariant='CLASSIC';
 private readonly structures:ReturnType<typeof buildF3OriginalOpticalStructures>;
 private readonly sourceCompletion:ReturnType<typeof buildF3eOriginalSourceCoverage>;
 private b250SourceView:B250SourceView|null=null;
 private b251OpticalView:B251OpticalView|null=null;
 private wholeSourceStatus:'OFF'|'LOADING'|'READY'|'MISSING'|'ERROR'='OFF';
 private wholeSourceTriangles=0;
 private wholeSourceGroups=0;
 private wholeSourceError='';
 private wholeSourceRoot:Entity|null=null;
 private sourceVisualMode:F3HSourceVisualMode='SOLID';
 private sourceSetVisualMode:((mode:F3HSourceVisualMode)=>F3HSourceVisualMode)|null=null;
 private sourceSetRegisteredFloorPriority:((on:boolean)=>void)|null=null;
 private realPlayerFloorPriority=false;
 private sourceCoverage:F3GPackManifest['coverage'];
 private environmentRoot:Entity|null=null;
 private environmentManifest:F3iEnvironmentManifest|null=null;
 private environmentError='';
 // Only verified F3L may display unregistered F3I scenery in native play.
 // Preserve the explicit B toggle across an F3L T comparison.
 // F3I source scenery has NO certified registration/collision. A real
 // game starts with only verified F3L and registered stage; B opts in.
 private nativeEnvironmentPreferred=false;
 private familyGallery:Awaited<ReturnType<typeof loadF3kGallery>>=null;
 private galleryIndex=-1;
 private galleryWasPaused=false;
 private galleryError='';
 private texturedF3l:Awaited<ReturnType<typeof loadF3lTexturedSource>>=null;
 private texturedF3lStatus:'OFF'|'LOADING'|'READY'|'MISSING'|'ERROR'='OFF';
 private texturedF3lError='';
 private texturedF3lActive=false;
 private b253InkSafeVisualEnabled=false;
 private readonly b29ExplicitFullSourceReview=
  new URL(location.href).searchParams.get('t21FullSource')==='review';
 private readonly b29PreferFlat=
  new URL(location.href).searchParams.get('t21F3lPref')==='flat';
 // Canonical live SOURCE previously had only the simplified stage;
 // verified original models were confined to a separate review URL.
 private readonly nativeVerifiedStageVisualEligible=
  sourceCanonicalPlayableMode(location.href)!==null;
 private readonly b29OriginalVisualPose=originalVisualRegistration(
  new URL(location.href).searchParams)??
  originalCanonicalSourceVisualRegistration(location.href)??
  originalF4LocalResearchVisualRegistration(location.href);
 private readonly survey:UndertowF3ESourceSurvey;
 private surveyWasPaused=false;
 private readonly surveyButton:HTMLButtonElement;
 private readonly p=new Vec3();
 private readonly aim=new Vec3();
 private readonly target=new Vec3();
 private readonly muzzle=new Vec3();
 private readonly visual=new Vec3();
 // Full source rounds wait for the player's first real mouse lock.
 // The entire native world stays frozen, including staging and the clock.
 private paused=(()=>{
  const p=new URL(location.href).searchParams;
  return p.get('t21Play')==='preview'&&(
   p.get('t21W10B203')==='fullRound'||
   p.get('t21QaDrive')==='source'&&
   p.get('t21QaInput')==='deterministic'&&
   p.get('t21KccAudit')==='readOnly'&&p.get('t21QaPauseOnBoot')==='1');
 })();
 private stopReason:string|null=null;
 /** FIRST true native PLAYER STOP only; local manual export, never upload. */
 private firstNativeStopReceipt:Record<string,unknown>|null=null;
 private respawnFrames=0;
 private nativeHumanSplatTick:number|null=null;
 // B201: full native-world mission pause, resumed only on real pointer relock.
 private resumeAfterRealPointerLock=false;
 /** Opt-in REAL 180s source session, without any turf scoring. */
 private readonly b203FullRound=(()=>{
  const p=new URL(location.href).searchParams;
  return p.get('t21Play')==='preview'&&p.get('t21W10B203')==='fullRound';
 })();
 // Keep 7/7 physical staging movement safety for genuine human
 // full-round URLs with opt-in research/view flags. No QA or replay grant.
 private readonly nativeLiveSourcePrestart=
  this.b203FullRound&&sourceHumanFullRoundPrestartGuard(location.href);
 private readonly b384Circuit=b384SourceCircuitSelected(new URL(location.href).searchParams);
 // Opt-in, entirely visual F5 SOURCE 180s camera clearance study.
 private b399ClearSightEnabled=new URL(location.href).searchParams
  .get('t21W10B399')==='clearAim';
 private readonly b399Hidden=new Set<string>();
 private b400FinalOriginalGrid:B400SourceRecap|null=null;
 private readonly b401LiveSourceInk=new B401NativeLiveSourceInkOwnership();
 private readonly sourcePracticeInkBalance:ReturnType<typeof createSourcePracticeInkBalance>;
 private b203EverLockedRealPointer=false;
 private f4PrestartScoreUiState='';
 private f4ScorePreparationStartedAt=0;
 private f4PointerLockIssue='';
 private renderedFrames=0;
 // Live frame callback intervals, bounded; not a GPU timer or RTX FPS claim.
 /** Profiling is strictly opt-in on the source QA route; no global game hooks. */
 private readonly b20ProfileEnabled=new URL(location.href).searchParams.get('t21W10B20')==='profile';
 private readonly b20Profile:Record<string,{calls:number;totalMs:number;peakMs:number}>={};
 private b20RenderStartMs=0;
 private readonly sourceFrameIntervalsMs:number[]=[];
 private lastSourceFrameAtMs=Number.NaN;
 private lastRealFirePressMeasured=0;
 private realPointerToAcceptedShotMs:number|null=null;
 private realPointerToShotSamples=0;
 private readonly obstructionNotice:HTMLElement;
 private readonly b23InkFeedback=new UndertowF3SourceInkFeedback();
 private readonly b43BombWitnesses:SubWeaponNativeExplosionWitness[]=[];
 private readonly crosshair:HTMLElement;
 private readonly f4AimHint:HTMLElement|null;
 private f4AimHintState:F4AimHintState|null=null;
 private readonly f4PredictedStageMarker:HTMLElement|null;
 private f4AimLastSampleTick=-Infinity;
 private f4ShooterCoverTick=-Infinity;
 private f4ShooterReacquireTick=-Infinity;
 private f4ShooterSawEmptyCamera=false;
 private f4ShooterCoverSample:{
  pose:Parameters<typeof f4AimSampleUsable>[1];actorId:string;contact:ReturnType<ProjectileSystem['f4ShooterAimContact']>;
 }|null=null;
 private f4AimSample:{pose:Parameters<typeof f4AimSampleUsable>[1];point:Vec3|null}|null=null;
 private readonly f4CombatConfirmation:HTMLElement|null;
 private readonly twinCometsReticles:readonly HTMLElement[];
 private f4ReticleHits=0;
 private f4ReticleSplats=0;
 private f4ReticleHitTick=-Infinity;
 private f4ReticleSplatTick=-Infinity;
 private readonly b23PaintMarker:HTMLElement;
 private readonly b25Run=new UndertowF3SourcePaintRun();
 private readonly b27KineticView=new UndertowF3KineticView();
 private readonly b27KineticEnabled=(()=>{
  const q=new URL(location.href).searchParams;
  return q.get('t21Play')==='preview'&&
   (q.get('t21QaDrive')!=='source'||q.get('t21W10B27')==='kinetic');
 })();
 private readonly b25RunButton:HTMLButtonElement;
 private readonly b168PracticeClearToast:HTMLElement;
 private readonly b195CoopHud:HTMLElement|null;
 private b195PreviousA1ImpactCount=0;
 private b195PreviousA1ChangedCells=0;
 private b195A1PulseUntilTick=0;
 private b415InkLoop:B415InkLoop|null=null;
 private b168LastPresentedNativeTick=-1;
 // Read-only on-screen CLEAR cue expires after 600 genuine game ticks.
 private b168AuthenticToastFirstTick:number|null=null;
 private readonly b25RunProgress:HTMLElement;
 private readonly b21QualityButton:HTMLButtonElement;
 private readonly b22Trial:UndertowF3OwnerGpuTrial;
 private readonly b22StartButton:HTMLButtonElement;
 private readonly b22SaveButton:HTMLButtonElement;
 private readonly b22TrialStatus:HTMLElement;
 private sourceRenderQuality:'NATIVE'|'PERFORMANCE'='NATIVE';
 private readonly sourceNativePixelRatioLimit:number;
 /** Explicit source-QA-only benchmark; no production or always-on GPU timer. */
 private readonly b21QaEnabled=new URL(location.href).searchParams.get('t21W10B21')==='renderAB';
 private b21ProbeActive=false;
 private b21RenderBegin=0;
 private readonly b21RenderSamplesMs:number[]=[];
 private radarVisible=true;
 private matchState:'STAGING'|'PLAYING'|'TIME_UP'='STAGING';
 private readonly roundClock=new NativeSourceRoundClock();
 private readonly f4MatchPaint=new F4MatchPaintLedger();
 private readonly f4TurfTimeline=new F4TurfTimeline();
 private get remainingSeconds():number{return this.roundClock.remainingSeconds;}
 private humanSplats=0;
 private humanRespawns=0;
 /** Browser-only original-floor witness; never a certified 4v4 encounter. */
 private w10b14:{
  target:W10B14Actor;armed:boolean;splatSeen:boolean;
  qaHumanFoot:Vec3;sourceSolidId:string;mouseInputOnly:boolean;
  nativeRespawnFoot:Vec3;
 }|null=null;
 private constructor(
  private readonly app:AppBase,
  private readonly canvas:HTMLCanvasElement,
  ui:HTMLElement,
  terrain?:T21F4OriginalTerrain
 ){
  this.sourceNativePixelRatioLimit=app.graphicsDevice.maxPixelRatio;
  if(this.rawStage.solids!==frozen.solids||
     this.rawStage.paintSurfaces!==frozen.paintSurfaces||
     this.rawStage.navigationLinks!==frozen.navigationLinks||
     frozen.solids.length!==25||frozen.paintSurfaces.length!==17||
     frozen.navigationLinks.length!==26)
    throw Error('T21_F3_IMMUTABLE_SOURCE_PACKAGE_CHANGED');
  const world=app.scene.layers.getLayerByName('World');
  if(!world)throw Error('T21_F3_NO_WORLD_LAYER');
  app.scene.ambientLight=new Color(.55,.64,.70);
  const sun=new Entity('T21F3:Sun');
  sun.addComponent('light',{type:'directional',intensity:1.85,
   color:new Color(1,.96,.88),castShadows:false});
  sun.setEulerAngles(42,24,0);app.root.addChild(sun);
  const cameraEntity=new Entity('T21F3:PlayerCamera');
  cameraEntity.addComponent('camera',{
   clearColor:new Color(.027,.052,.083,1),nearClip:.08,
   farClip:400,fov:63,layers:[world.id]
  });
  app.root.addChild(cameraEntity);
  this.playerCameraEntity=cameraEntity;
  if(this.b27KineticEnabled&&cameraEntity.camera?.fov!==B27_SOURCE_BASE_FOV_DEGREES)
   throw Error('T21_B27_ORIGINAL_CAMERA_BASE_FOV_CHANGED');
  const terrainBuildStarted=performance.now();
  const physicalStage=this.f4ResearchMode
   ?buildT21F4ResearchStage(this.rawStage,terrain):this.rawStage;
  recordF4StartupTiming(canvas,'researchTerrainDefinitionBuildMs',terrainBuildStarted);
  const originalCorridors=f4OriginalCorridorEndpoints(physicalStage);
  this.f4OriginalCorridorsPresent=originalCorridors.length>0;
  this.f4HumanResearchGuide=terrain?
   (originalCorridors.length?originalCorridors.flat():null):this.f4ResearchMode?
   t21F4PlayableCorridorGuide(buildT21F4PhotoRouteExperiment().repairs,'POSITIVE_Z'):null;
  const returnGuide=terrain?t21F4OriginalHumanReturnGuide(terrain):[];
  this.f4HumanOriginalReturnGuide=returnGuide.length?[...returnGuide,
   UNDERTOW_T21D_CONNECTIVITY_PROBES.find(probe=>probe.id==='right-low-ramp-positive-z')!.to
  ]:null;
  const negativeGuide=terrain?t21F4OriginalHumanReturnGuide(terrain,-1):[];
  this.f4HumanNegativeReturnCandidate=negativeGuide.length?[...negativeGuide,
   UNDERTOW_T21D_CONNECTIVITY_PROBES.find(probe=>probe.id==='right-low-ramp-negative-z')!.to
  ]:null;
  this.canvas.dataset.t21F4CentralResearch=terrain
   ?originalCorridors.length?'UNOFFICIAL_LOCAL_ORIGINAL_CORRIDORS':'UNOFFICIAL_51_SOLIDS_LOCAL_ORIGINAL_TERRAIN'
   :this.f4ResearchMode
   ?'UNOFFICIAL_51_SOLIDS_SAME_RECAST_RAPIER':'OFF';
  // F3E optical survey MUST retain its original frozen 25-solid authority;
  // the real F4 Recast/Rapier simulation already uses physicalStage.
  this.survey=new UndertowF3ESourceSurvey(app,cameraEntity,world.id,this.rawStage);
  const recastStageStarted=performance.now();
  this.nav=new RecastStageNavigation(physicalStage,this.stats);
  recordF4StartupTiming(canvas,'recastPrimaryMeshBuildMs',recastStageStarted);
  const rapierStageStarted=performance.now();
  this.physics=new RapierStagePhysics(STEP,physicalStage);
  this.physics.step();
  recordF4StartupTiming(canvas,'rapierPrimaryStageBuildMs',rapierStageStarted);
  // Preserve independent original-source audit, even in 51-solid play.
  const sourceAuditStarted=performance.now();
  const sourceAuditNav=this.f4ResearchMode
   ?new RecastStageNavigation(this.rawStage,new PerformanceStats()):this.nav;
  const sourceAuditPhysics=this.f4ResearchMode
   ?new RapierStagePhysics(STEP,this.rawStage):this.physics;
  if(this.f4ResearchMode)sourceAuditPhysics.step();
  // B155/F4: read real original Recast paths and Rapier stage rays
  // once per boot; never fabricate missing walkway or NavLink.
  this.b155SourceConnectivityReview=
   buildB155OriginalSourceConnectivityReview(
    this.rawStage,sourceAuditNav,sourceAuditPhysics);
  // B157: reversed REAL Recast reachability for the existing two gaps
  // plus read-only Rapier casts at the native Recast terminal points.
  // Original movement, stage, navigation, CPU and score stay frozen.
  this.b157OriginalBidirectionalSourceAudit=
   auditB157OriginalBidirectionalGaps(
    this.rawStage,sourceAuditNav,sourceAuditPhysics,this.b155SourceConnectivityReview);
  // B158: exact previously CI #688 source triangles already held in repo,
  // CI #691 negative path trial still honored; NO solid/nav/paint changes.
  this.b158OriginalSourceFaceRecastMatch=
   matchB158OriginalSourceFaces(this.b157OriginalBidirectionalSourceAudit);
  // B159: read-only original Temple01 source Face → current actual
  // Recast nearest polygon and original Rapier registered collider.
  // 42 finite samples, without adding geometry or navigation.
  this.b159OriginalFaceNavMeshProjection=
   examineB159OriginalSourceFaceProjections(
    this.rawStage,sourceAuditNav,sourceAuditPhysics,
    this.b158OriginalSourceFaceRecastMatch);
  // B218 read-only geometry: the exact CI688 source face chain is not
  // physical terrain, a traversable Recast path or player KCC authority.
  this.b218OriginalRouteFaceSeams=b218OriginalRouteFaceChainSeams();
  // B219 ranks actual original source geometric and native projection
  // blockers. This cannot make any CPU cross a missing source passage.
  this.b219OriginalSourceBlockerTriage=
   b219TriageOriginalNavmeshSourceFailure(
    this.b218OriginalRouteFaceSeams,this.b159OriginalFaceNavMeshProjection);
  // B220 actual native audit queries at ORIGINAL source-face centroids;
  // read-only: neither Recast paths nor stage rays authorize a KCC move.
  this.b220NativeSourceSeamProbes=b220AuditOriginalRecastSeamWitnesses(
   this.rawStage,sourceAuditNav,sourceAuditPhysics,
   this.b219OriginalSourceBlockerTriage);
  const slots=planSourceSupportedT21QaSpawnSlots(
   this.rawStage,sourceAuditNav,sourceAuditPhysics);
  // F4 boot-only SOURCE audits are complete. Release their independent
  // WASM worlds; live CPU movement retains this.nav and this.physics.
  // Do not free the shared SOURCE worlds outside F4 research.
  if(this.f4ResearchMode){
   sourceAuditNav.destroy();
   sourceAuditPhysics.world.free();
  }
  recordF4StartupTiming(canvas,'sourceAuditNavRapierMs',sourceAuditStarted);
  const originalStage=withProvisionalT21QaSpawnMetadata(this.rawStage,slots);
  const stage=this.f4ResearchMode
   ?buildT21F4ResearchStage(originalStage,terrain):originalStage;
  const surfaces=defineTestSurfaces(this.ink,originalStage);
  this.b45SourceSurfaces=[...surfaces];
  this.f4PhysicalPaintSurfaces=surfaces;
  if(surfaces.length!==17||surfaces.some(s=>s.isScoreable))
   throw Error('T21_F3_UNAUTHORIZED_TURF_SCORING');
  const atlasSize=Math.min(4096,app.graphicsDevice.maxTextureSize);
  if(atlasSize<2048)throw Error('T21_F3_GPU_MIN_ATLAS_2048');
  // Only the nonproduction F3 preview skips no-op idle atlas-camera
  // render-target passes. The production/default GpuInkAtlas remains unchanged.
  this.atlas=new GpuInkAtlas(app,surfaces,atlasSize,64,
   GAME_CONFIG.ink.atlasGutterPixels,true);
  if(this.f4ProvisionalTurfEnabled)this.atlas.enableF4QueueOptimization();
  // Only actual human-operated 180s SOURCE rounds get pigment depth/wet
  // glints on the EXISTING 17 registered paint surfaces. The standalone
  // production renderer and every SOURCE QA baseline retain old shading.
  const realSourceWetInkLook=this.b203FullRound&&
   new URL(location.href).searchParams.get('t21QaInput')!=='deterministic';
  // The atlas and paint authority retain all SOURCE registrations. Only
  // draw a registered paint plane when its corresponding floor is present.
  const visibleSurfaces=originalCorridors.length&&!this.f4WholeTrimeshRequested?surfaces.filter(surface=>
   !stage.paintSurfaces.some(s=>s.id===surface.id&&s.backingSolidId&&
    !stage.solids.some(solid=>solid.id===s.backingSolidId))):surfaces;
  const testStageStarted=performance.now();
  buildTestStage(app,stage,visibleSurfaces,this.atlas,realSourceWetInkLook);
  recordF4StartupTiming(canvas,'testStageConstructionMs',testStageStarted);
  this.canvas.dataset.t21SourceWetInkLook=
   realSourceWetInkLook?'SOURCE_VISUAL_ONLY':'OFF';
  if(this.b203FullRound&&
     new URL(location.href).searchParams.get('t21QaInput')!=='deterministic'){
   // Validate the frozen glass split against SOURCE and bind the materials
   // to the meshes actually rendered in the local original F4 stage.
   this.b250SourceView=installB250SourceView(app,cameraEntity,this.rawStage,
    originalCorridors.length?stage:this.rawStage);
   this.canvas.dataset.t21B250Readability='READABLE';
  }
  // Reviewed true-original optical structure triangles only. All 25
  // original Rapier solids remain the sole physical stage authority.
  this.structures=buildF3OriginalOpticalStructures(app);
  // Original visual reference is read-only and source-frozen, not the
  // 51-solid experimental physics authority.
  this.sourceCompletion=buildF3eOriginalSourceCoverage(
   app,this.rawStage,terrain!==undefined);
  // Actual SOURCE play must never present unregistered source-study
  // floor faces as its default fallback. The real 25 registered solids
  // and matching ink meshes already render via buildTestStage above.
  // Keep all exact-source reference meshes mounted for explicit F8/manual
  // study, but don't draw them over a missing/loading F3L game stage.
  if(this.nativeVerifiedStageVisualEligible){
   this.sourceCompletion.root.enabled=false;
   this.structures.root.enabled=false;
  }
  // K1 optics are activated by the existing B245 REAL PLAYER/QA view
  // change below; never silently alter an original QA/ART comparison.
  // B251 only applies to actual 180s source player rounds. Optical
  // vertices stay pinned and no Rapier/NavMesh/ink authority is changed.
  if(this.b203FullRound&&
     new URL(location.href).searchParams.get('t21QaInput')!=='deterministic'){
   this.b251OpticalView=installB251SourceOpticalSeparation(
    app,this.structures.root,this.sourceCompletion.root);
   // ART HOLD: keep the source display unchanged outside explicit A/B QA.
   this.canvas.dataset.t21B251OpticalSeparation='ORIGINAL';
  }
  this.canvas.dataset.t21F3eMassingMode=this.sourceCompletion.getVisualMode();
  // Read-only truth: fired shots alone are not proof of real ink impact.
  this.coordinator=new PaintCoordinator(this.ink,this.atlas,this.stats,
   (event,changedCells,raster)=>{
    this.b23InkFeedback.accept(event,changedCells,raster);
    // The terminal fixed step applies paint before the score is frozen.
    // The raster supplies no new projected area after that freeze.
    if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&!this.stopReason&&
       this.roundClock.tick>0&&(this.matchState==='PLAYING'||this.matchState==='TIME_UP'))
     this.f4MatchPaint.observe(event,raster,this.roundClock.tick);
    if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&event.source===PaintSource.Human&&
       event.type!==PaintEventType.Debug){
     const surface=this.ink.getSurface(event.surfaceId);
     if(surface&&(surface.baseFlags&SurfaceFlags.Wall)){
      const p=surface.localToWorld(event.centerU,event.centerV);
      this.f4WallRasterEvidence.push({tick:event.tick,surfaceId:event.surfaceId,type:event.type,
       point:[p.x,p.y,p.z],eligible:raster.rasterEligibleCells,changed:changedCells,
       alreadyOwned:raster.rasterAlreadyTeamOwnedCells});
      if(this.f4WallRasterEvidence.length>64)this.f4WallRasterEvidence.shift();
     }
     if(surface&&!(surface.baseFlags&SurfaceFlags.Wall)){
      const p=surface.localToWorld(event.centerU,event.centerV);
      const row={tick:event.tick,surfaceId:event.surfaceId,type:event.type,point:[p.x,p.y,p.z],
       eligible:raster.rasterEligibleCells,changed:changedCells,alreadyOwned:raster.rasterAlreadyTeamOwnedCells};
      this.f4FloorRasterEvidence.push(row);
      if(this.f4FloorRasterEvidence.length>64)this.f4FloorRasterEvidence.shift();
      if(row.eligible===0){this.f4DeniedFloorRasterEvidence.push(row);
       if(this.f4DeniedFloorRasterEvidence.length>64)this.f4DeniedFloorRasterEvidence.shift();}
     }
    }
    if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&event.source===PaintSource.Human&&
       event.type!==PaintEventType.Debug&&changedCells>0&&event.surfaceId.startsWith('F4ProvisionalFloor:')){
     const surface=this.ink.getSurface(event.surfaceId);
     if(surface){
      const z=surface.localToWorld(event.centerU,event.centerV).z,h=this.f4HumanPlay;
      const row=h.tiles.get(event.surfaceId)??{changedCells:0,events:0,minImpactZ:z,maxImpactZ:z};
      row.changedCells+=changedCells;row.events++;row.minImpactZ=Math.min(row.minImpactZ,z);row.maxImpactZ=Math.max(row.maxImpactZ,z);
      h.tiles.set(event.surfaceId,row);h.extraFloorHumanChangedCells+=changedCells;
      h.extraFloorHumanChangedAreaM2+=raster.f4ProvisionalProjectedAreaM2Changed??0;
     }
    }
    if(event.source===PaintSource.Special)this.f4Special?.notePaint(changedCells);
    if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&this.f4Special&&
       this.matchState==='PLAYING'&&event.gaugeEligible!==false&&
       event.type!==PaintEventType.Special&&event.type!==PaintEventType.Debug&&
       (raster.f4ProvisionalProjectedAreaM2Changed??0)>0){
     const actor=event.source===PaintSource.Human?{
      actorId:'human',lifeId:String(this.f4SpecialLife),team:Team.A as const,
      weapon:this.projectiles.currentPlayerWeapon.id,alive:this.resources.currentHp>0
     }:event.source===PaintSource.Cpu&&event.actorId?this.cpu.f4NaturalActor(event.actorId):null;
     if(actor&&actor.team===event.team&&
        (event.f4GaugeLaunchLife===undefined||event.f4GaugeLaunchLife===actor.lifeId)&&
        !(actor.actorId==='human'&&this.player.f4ZipNaturalActive))
      this.f4Special.creditNaturalPaint(actor,actor.alive,raster.f4ProvisionalProjectedAreaM2Changed??0);
    }
    // B154: real rasterized changes from ALL seven native original CPUs.
    // A projectile request, candidate or a fake actor is never paint.
    if(event.source===PaintSource.Cpu&&event.actorId&&
       ['A1','A2','A3','B1','B2','B3','B4'].includes(event.actorId)){
     const ink=this.b154AcceptedCpuInk.get(event.actorId)??{
      stampEvents:0,changedCells:0,
      impactEvents:0,impactChangedCells:0,footChangedCells:0,
      originalImpactChangedEvents:0,originalImpactAlreadyOwnedEvents:0,
      originalImpactNoEligibleEvents:0,originalImpactOtherZeroEvents:0,
      originalImpactEligibleCells:0,originalImpactAlreadyOwnedCells:0
     };
     ink.stampEvents++;
     ink.changedCells+=changedCells;
     if(event.type===PaintEventType.Impact||
        event.type===PaintEventType.WallImpact){
      ink.impactEvents++;
      ink.impactChangedCells+=changedCells;
      // Genuine post-raster evidence: an OWN-covered floor is different
      // from a projectile impact reaching no eligible original ink cell.
      const outcome=b154OriginalCpuImpactRasterOutcome(event,raster);
      if(outcome){
       // The selected real 180s source battle may react to repeated
       // ACTUAL unchanged impacts, never requested/virtual CPU shots.
       // No normal/other SOURCE game changes its aim policy.
       this.cpu?.observeSelectedSourceOriginalCpuImpact(
        event.actorId,outcome);
       ink.originalImpactEligibleCells+=raster.rasterEligibleCells;
       ink.originalImpactAlreadyOwnedCells+=raster.rasterAlreadyTeamOwnedCells;
       if(outcome==='CHANGED')ink.originalImpactChangedEvents++;
       else if(outcome==='ALREADY_TEAM_OWNED')
        ink.originalImpactAlreadyOwnedEvents++;
       else if(outcome==='NO_ELIGIBLE_CELLS')
        ink.originalImpactNoEligibleEvents++;
       else ink.originalImpactOtherZeroEvents++;
      }
     }
     if(event.type===PaintEventType.Foot)
      ink.footChangedCells+=changedCells;
     this.b154AcceptedCpuInk.set(event.actorId,ink);
    }
    // B151: read the actual per-actor CPU PaintCoordinator outcome only.
    // Target proposals, shot requests and Foot paint are not impacts.
    if(this.canvas.dataset.t21B150AllyInk==='SOURCE_ONLY_OPT_IN'&&
       event.source===PaintSource.Cpu&&event.actorId==='A1'&&
       (event.type===PaintEventType.Impact||
        event.type===PaintEventType.WallImpact)){
     this.b151AllyActualInk.impactEvents++;
     this.b151AllyActualInk.changedImpactCells+=changedCells;
     // B152: genuine source aim -> weapon shot -> physical projectile ->
     // original stage collision -> authoritative paint result.
     if(isB152ExactAllySupportInkImpact(event)){
      this.b152ProvenAllyAimInk.impactEvents++;
      this.b152ProvenAllyAimInk.changedImpactCells+=changedCells;
      if(changedCells===0)this.b152ProvenAllyAimInk.zeroChangedInkImpacts++;
     }
    }
   });
  // Ordinary human input remains unchanged; QA-only axis drive is accepted
  // solely by the opt-in nonproduction fixed-tick source laboratory.
  const qa=new URL(location.href).searchParams;
  this.input=new PlayerInput(canvas,
   qa.get('t21Play')==='preview'&&qa.get('t21QaDrive')==='source'&&
   qa.get('t21QaInput')==='deterministic'&&qa.get('t21KccAudit')==='readOnly',
   this.nativeLiveSourcePrestart);
  this.camera=new ThirdPersonCamera(canvas,cameraEntity,surfaces,this.physics);
  this.sourceAudio=new SourcePracticeAudio(canvas);
  this.camera.enableSourcePracticeControls();
  if(this.f4ProvisionalTurfEnabled)this.camera.enableF4StableAim();
  if(qa.get('t21B258')==='cameraStudy'&&
     qa.get('t21Play')==='preview'&&
     qa.get('t21FullSource')==='review')
   this.camera.enableB258ResearchCamera();
  if(this.b27KineticEnabled)
   document.addEventListener('pointerlockchange',()=>{
    if(document.pointerLockElement!==this.canvas)
     this.resetW10B27KineticLens();
   });
  // In a genuine human-operated SOURCE full round, allow the existing
  // camera to recover its sightline around ORIGINAL registered blockers.
  // This only selects a camera shoulder through real Rapier camera casts:
  // no walkability, floor, actor, KCC, nav or scoring authority changes.
  // Pinned deterministic SOURCE QA retains its one-ray baseline unless
  // it explicitly opts into the legacy B26 smartVisibility comparison.
  if(qa.get('t21QaDrive')!=='source'||
     qa.get('t21W10B26')==='smartVisibility'||
     (this.b203FullRound&&qa.get('t21QaInput')!=='deterministic'))
   this.camera.enableSourcePracticeSmartOcclusion();
  this.player=new PlayerController(app,this.physics,this.input,
   this.camera,this.ink,this.stats);
  // Genuine human SOURCE only: physical KCC ground contact, not a nearby
  // optical false bridge, controls the floor-ink resource effects.
  if(this.f4ResearchMode)this.player.enableF4KccAudit();
  this.player.setNativeSourceGroundInkGuard(
   this.nativeLiveSourcePrestart,
   this.nativeLiveSourcePrestart?this.rawStage.paintSurfaces:undefined);
  this.player.setTeam(Team.A);
  if(this.f4ProvisionalTurfEnabled){
   this.input.enableF4ProvisionalControls();
   this.player.enableF4ProvisionalControls();
  }
  this.humanSpawn=new Vec3(
   slots.teamASlots[3]![0],
   slots.teamASlots[3]![1]+PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters+.15,
   slots.teamASlots[3]![2]
  );
  this.player.teleport(this.humanSpawn);
  this.resources=new PlayerResources(this.stats);
  // B86: never spawn two generic sandbox combat dummies at unauthenticated
  // original-world coordinates. Genuine seven Recast/Rapier CPUs remain
  // damageable through CpuAgentSystem; 25/17/26/0 source authority unchanged.
  const combatTargets=new CombatTargetSystem(app,this.stats,false);
  this.feedback=new GameFeedback(app,canvas);
  this.shared=new UndertowPhase14QSharedActorCollision(this.physics,stage,true);
  const b102Args=new URL(location.href).searchParams;
  if(b102Args.get('t21QaDrive')==='source'&&
     b102Args.get('t21W10B93')==='upperDetour'&&
     b102Args.get('t21W10B102')==='contactProbe'){
   this.b102OriginalA3Kcc.enabled=true;
   const nativeAudit=this.shared.auditGroundStep.bind(this.shared);
   this.shared.auditGroundStep=(actorId,from,to,dt)=>{
    const actual=nativeAudit(actorId,from,to,dt);
    if(actorId==='A3'){
     this.b102OriginalA3Kcc.a3NativeAudits++;
     if(!actual.approved){
      this.b102OriginalA3Kcc.a3Rejected++;
      const human=this.player.getPosition();
      const distance=Math.hypot(from.x-human.x,from.z-human.z);
      const originalDynamic=actual.colliderOwnerIds.includes(
       'REAL_PLAYER_OR_UNREGISTERED_DYNAMIC_ACTOR');
      if(originalDynamic&&distance<1.2){
       const proof=this.b102OriginalA3Kcc;
       proof.humanProximateRapierBlocks++;
       // One true Rapier rejection per native tick, never synthesize steps.
       // Multiple actual vetoes in one tick count once for duration/streak.
       const nativeTick=this.clock.tick;
       if(proof.lastHumanProximateBlockTick!==nativeTick){
        proof.consecutiveHumanProximateBlockTicks=
         proof.lastHumanProximateBlockTick===nativeTick-1?
          proof.consecutiveHumanProximateBlockTicks+1:1;
        proof.longestHumanProximateBlockStreak=Math.max(
         proof.longestHumanProximateBlockStreak,
         proof.consecutiveHumanProximateBlockTicks);
        proof.distinctHumanProximateBlockTicks++;
        proof.firstHumanProximateBlockTick??=nativeTick;
        proof.lastHumanProximateBlockTick=nativeTick;
       }
       if(this.b102OriginalA3Kcc.firstBlocked.length<12)
        this.b102OriginalA3Kcc.firstBlocked.push({
         tick:this.clock.tick,cause:actual.cause,
         colliderOwnerIds:actual.colliderOwnerIds,
         a3Foot:[from.x,from.y,from.z],
         humanPosition:[human.x,human.y,human.z],
         horizontalSeparationMeters:distance
        });
      }
     }
    }
    return actual;
   };
  }
  const adapter=new UndertowPhase14ECpuHandoff(stage,true);
  // Native eighth Crowd steering neighbour exists ONLY where the true
  // HUMAN Rapier foot is source-supported. Midair has no fake NavMesh foot.
  this.humanCrowd=new UndertowF3NativeHumanCrowd(this.nav,stage);
  this.cpu=new CpuAgentSystem(app,this.nav,this.ink,this.coordinator,
   this.stats,stage,Team.A,adapter,this.shared,this.humanCrowd,true);
  const bots=(this.cpu as unknown as {bots:(F3TrafficCpu&{entity:Entity})[]}).bots;
  if(this.f4WholeTrimeshRequested)
   for(const bot of bots)bot.entity.enabled=false;
  // Optional real-ink ownerGrid goal ranking across ONLY previously
  // audited original-side source foot candidates. Existing fixed
  // trusted-input QA stays deterministic without the explicit B31 flag.
  const b31Params=new URL(location.href).searchParams;
  // B248: no Actor or SOURCE physics changes, purely original 3D silhouettes.
   if(this.b203FullRound&&b31Params.get('t21QaInput')!=='deterministic'){
    this.player.enableB248Visual();this.cpu.enableB248Visuals();
    this.canvas.dataset.t21B248Visual='EIGHT_NATIVE_ACTORS_RENDER_ONLY';
    this.canvas.dataset.t21B249VisualPose='NATIVE_ACTOR_FACING_STRIDE';
   }
   const b193Coop=sourceCoopEligible(b31Params);
  this.canvas.dataset.t21B193Coop=b193Coop?'REAL_A1_ORIGINAL_SOURCE':'OFF';
  this.canvas.dataset.t21B203FullRound=
   this.b203FullRound?'REAL_180S_SOURCE_PLAY':'OFF';
  if(b193Coop)this.b56NextVariant='ALLY_SYNC';
  // W10-B32 measured the genuine B31 adaptive mode below the fixed
  // source-patrol painting throughput in an independent real-Chrome A/B.
  // Keep the new logic available for explicit source-only experiments,
  // but restore proven fixed patrol as the normal user-facing default.
  // Explicit research-only B34 physical-stall escape; proven
  // FIXED source patrol remains the ordinary player default.
  const b34Recover=b31Params.get('t21W10B34')==='stallRecovery';
  const b33StableGoals=b34Recover||
   b31Params.get('t21W10B33')==='stableGoals';
  const b31Enabled=b33StableGoals||
   b31Params.get('t21W10B31')==='inkGoals';
  // User-selected SOURCE practice only; fixed patrol remains default.
  const b192HumanCombatEnabled=
   b31Params.get('t21Play')==='preview'&&
   b31Params.get('t21QaDrive')==='source'&&
   b31Params.get('t21W10B192')==='humanCombat';
  // B473: only the existing user-selected B207 ORIGINAL-SOURCE mode.
  // This merely observes physical HUMAN projectile -> genuine CPU life.
  const b473NativeLifeReadout=b473RealSourceCombatLifeReadoutSelected(b31Params);
  this.canvas.dataset.t21B473NativeLifeReadout=b473NativeLifeReadout?
   'ACTUAL_HUMAN_CPU_HP_ONLY':'OFF';
  this.canvas.dataset.t21B192HumanCombat=
   b192HumanCombatEnabled?'REAL_SOURCE_ONLY':'OFF';
  const b214BattleInk=!this.f4ResearchMode&&b214EligibleSourceBattleInk(b31Params)&&
   b192HumanCombatEnabled&&this.b203FullRound;
  this.canvas.dataset.t21B214NativeBattleInk=b214BattleInk?
   'REAL_SOURCE_INK_ECONOMY':'OFF';
  // B483 uses existing B471/B150 ally support in the same native B441
  // player session. The original B193 separate ALLY_SYNC remains intact.
  const b483FrontlineA1=b483RealFrontlineTeammateCommandSelected(b31Params);
  this.canvas.dataset.t21B483RealFrontlineAlly=b483FrontlineA1?
   'REAL_SOURCE_A1_PLAYER_C_KEY':'OFF';
  const realAllyRally=b193Coop||b483FrontlineA1||
   b31Params.get('t21W10B137')==='allyRally';
  const realAllyInk=b193Coop||b483FrontlineA1||
   b31Params.get('t21W10B150')==='allyInk';
  const b441OptIn=b31Params.get('t21Play')==='preview'&&
   b31Params.get('t21QaDrive')==='source'&&this.b203FullRound&&
   b31Params.get('t21W10B441')==='sourceFrontline';
  const b448OptIn=b441OptIn&&
   b31Params.get('t21W10B448')==='realA3Front';
  // F2/F3 integration: the ordinary B207 game should use the ALREADY
  // proven original-source, strictly path-verified same-side CPU patrol,
  // rather than remaining on a fixed exhausted source aim indefinitely.
  // This is not B448's extra A3 research permission, nor any new route.
  const ordinarySourceCombat=b214BattleInk&&
   sourceCanonicalPlayableMode(location.href)==='combat';
  const realOriginalCombatPatrol=b441OptIn||ordinarySourceCombat;
  this.traffic=new UndertowF3SourceTraffic(
   stage,this.nav,slots,bots,this.physics,this.ink,
   b31Enabled,b33StableGoals,b34Recover,
   b31Params.get('t21QaDrive')==='source'&&
   b31Params.get('t21W10B93')==='upperDetour',
   realAllyRally,
   b31Params.get('t21QaDrive')==='source'&&
   realAllyRally&&realAllyInk,
   b192HumanCombatEnabled,b193Coop,realOriginalCombatPatrol,
   b448OptIn,b214BattleInk);
  this.canvas.dataset.t21B448RealA3OriginalGoal=b448OptIn?
   'STRICT_REAL_CPU_A3_ORIGINAL_GOAL_REAUTHORIZATION':'OFF';
  this.canvas.dataset.t21B441OriginalFrontline=b441OptIn?
   'SOURCE_ONLY_INDEPENDENT_FRONTLINE_RESEARCH':'OFF';
  // B475 grants only the user-selected B441 CLASSIC mission READY UI.
  this.canvas.dataset.t21B475RealFrontlineReady=b475RealFrontlineReadyMode(b31Params)?
   'ACTUAL_SOURCE_CLASSIC_PREARM':'OFF';
  this.canvas.dataset.t21B471RealPlayerAllyOrder=
   (b193Coop||b483FrontlineA1)&&this.b203FullRound?
    'SOURCE_COOP_C_KEY':'OFF';
  // Read-only evidence for genuine user R replay key acceptance.
  // No key, CPU, physics, paint, tick, or scoring authority granted.
  this.canvas.dataset.t21B200RealKeyRDecision='NOT_RECEIVED';
  this.canvas.dataset.t21B150AllyInk=
   b31Params.get('t21QaDrive')==='source'&&
   realAllyRally&&realAllyInk?'SOURCE_ONLY_OPT_IN':'OFF';
  this.canvas.dataset.t21B137AllyRally=
   realAllyRally?
    'ORIGINAL_GROUNDED_ALLY_EXPERIMENT':'FIXED_PATROL_DEFAULT';
  this.cpu.useF3dOriginalSourceGoals(this.traffic);
  // The F4 lab's Rapier world also owns CPU optical cover.
  // Original B181/B212/B213 remain strictly 25-solid SOURCE only.
  if(this.f4ResearchMode)this.cpu.enableF4ResearchCpuCombatSight(
    (from,to)=>!!this.physics.castStageSegment(
      new Vec3(from.x,from.y,from.z),
      new Vec3(to.x,to.y,to.z),'ink-projectile'));
  // SOURCE combat uses actual CPU hit volumes on the unmodified center ray.
  // Projectiles still independently resolve muzzle-side cover, flight and HP.
  // F4 research uses its own collision solids and must NOT opt into
  // B181/B212/B213's frozen-25-only SOURCE combat authority. Read-only
  // center-ray selection may still inspect the live, real Rapier CPU
  // capsules. It changes no HP, projectile, CPU AI, stage or scoring.
  if((b192HumanCombatEnabled&&this.b203FullRound)||this.f4ResearchMode)
   this.camera.enableSourceCombatAim((from,to)=>
    this.cpu.findNearestCombatHit(from,to,Team.A));
  // B234: actual 7 real CpuAgentSystem actors, *read-only* source collision
  // readiness in unchanged 25-solid F3. No fake source floor activation.
  if(b31Params.get('t21QaDrive')==='source'&&
     b31Params.get('t21W10B234')==='realCpuGapReadiness'){
   this.cpu.enableB234OriginalGapReadinessReadOnly(this.physics);
   this.canvas.dataset.t21B234RealCpuGapQa='FROZEN_25_READ_ONLY';
  }
  // B64 experimental native source-floor aim. Existing FIXED source CPU
  // remains default: this does NOT modify Recast/Crowd target steering.
  const b68NormalPreviewSweep=
   b31Params.get('t21Play')==='preview'&&
   b31Params.get('t21QaDrive')===null&&
   b31Params.get('t21W10B68')==='previewSweep';
  // B68 separate FULL normal-preview quality QA. Explicit opt-in,
  // nonproduction only; the ordinary F3 preview remains proven FIXED.
  // No experimental-source normal-default promotion without separate
  // measured, independently reviewed full-session evidence.
  // B154: combine independently tested source A1 support + seven-source-
  // CPU lateral ink behind a THIRD explicit source QA flag only.
  const b154TeamCoverage=b154OriginalTeamInkOptIn(b31Params);
  if((b31Params.get('t21QaDrive')==='source'&&
       b31Params.get('t21W10B64')==='inkAngleSweep')||
      b68NormalPreviewSweep||b154TeamCoverage||b214BattleInk)
   this.cpu.enableB64NativeSourceInkAngleSweep();
  // Optional real CPU resource economy on original, uns cored paint.
  // No default source SWEEP/FIXED or production behavior change.
  if(b31Params.get('t21Play')==='preview'&&
     b31Params.get('t21QaDrive')==='source'&&
     b31Params.get('t21W10B64')==='inkAngleSweep'&&
     b31Params.get('t21W10B178')==='sourceInkRecovery'||
     b214BattleInk)
   this.cpu.enableB178OriginalSourceInkRecovery();
  // B180 requires BOTH existing B178 source-ink policy and B64 source
  // paint aiming. This only ranks actual ownerGrid cells as shot targets.
  if(b31Params.get('t21Play')==='preview'&&
     b31Params.get('t21QaDrive')==='source'&&
     b31Params.get('t21W10B64')==='inkAngleSweep'&&
     b31Params.get('t21W10B178')==='sourceInkRecovery'&&
     b31Params.get('t21W10B180')==='originalUnpaintedPatches'||
     b214BattleInk)
   this.cpu.enableB180OriginalPatchPaintAim();
  // B181 opt-in: only real original Rapier stage cover may veto a
  // native opponent combat aim. No actor/route/score authority added.
  if(!this.f4ResearchMode&&b31Params.get('t21Play')==='preview'&&
     b31Params.get('t21QaDrive')==='source'&&
     (b31Params.get('t21W10B181')==='originalCombatSight'||
      b192HumanCombatEnabled))
    this.cpu.enableB181OriginalSourceCombatSight((from,to)=>
      !!this.physics.castStageSegment(
        new Vec3(from.x,from.y,from.z),
        new Vec3(to.x,to.y,to.z),'ink-projectile'));
  // Genuine B207 source combat only: leading modifies accepted CPU aim,
  // with an EXTRA original Rapier cover check, not a collision/route edit.
  if(!this.f4ResearchMode&&b192HumanCombatEnabled&&this.b203FullRound){
    this.cpu.enableB212OriginalPhysicalMovingEnemyAim();
    this.cpu.enableB213SourcePhysicalCounterfire();
    if(b214BattleInk){
      this.cpu.enableB215SourceBattleNativeWeaponReadyPaintPacing();
      // B216: existing original Rapier target support at BOTH endpoints
      // plus original-stage projectile blocker; never a traversable route.
      this.cpu.enableB216OriginalSourceFloorSightBackfill(
       (muzzle,target,actualFoot)=>{
        const f=new Vec3(actualFoot.x,actualFoot.y,actualFoot.z);
        const t=new Vec3(target.x,target.y,target.z);
        const footHit=this.physics.castStageSegment(
         new Vec3(f.x,f.y+.55,f.z),new Vec3(f.x,f.y-.55,f.z),
         'ink-projectile');
        const targetHit=this.physics.castStageSegment(
         new Vec3(t.x,t.y+.55,t.z),new Vec3(t.x,t.y-.55,t.z),
         'ink-projectile');
        if(!footHit||!targetHit)return false;
        const block=this.physics.castStageSegment(
         new Vec3(muzzle.x,muzzle.y,muzzle.z),
         new Vec3(t.x,t.y+.07,t.z),'ink-projectile');
        // Both endpoints require actual ORIGINAL registered Rapier support.
        // Do not require the same support SOLID for a projectile: a genuine
        // ink shot can reach another original floor without a walkable
        // Recast link. Actual blocking cover still wins; no route granted.
        return b216RealSourcePaintShotLineClear({
         actualFoot:f,actualTarget:t,footSupport:footHit,
         targetSupport:targetHit,firstStageBlock:block
        });
       });
      // Original-verified patrol destinations plus actual paid paint
      // recovery now share the SAME ordinary B207 seven-CPU SOURCE world.
      // The B216 real original Rapier/ownerGrid/weapon gates still decide
      // which projectile may fire; no Actor jump, score or new floor.
      if(realOriginalCombatPatrol)
        this.cpu.enableP2OriginalOuterSourceBackfill();
    }
  }
  this.canvas.dataset.t21B154TeamCoverage=
   b154TeamCoverage?'SOURCE_ONLY_EXPERIMENT':'DISABLED';
  this.canvas.dataset.t21B68NormalPreviewSweep=
   b68NormalPreviewSweep?'EXPERIMENTAL_ONLY':'NOT_ENABLED';
  // Original T21 preview retains the verified fixed native steering.
  // B474: B441 explicitly selected original-frontline CPU (and its real
  // B440 co-op browser witness) reuse the already guarded B35 same-agent
  // duplicate-target suppression. Changed original goals reissue promptly.
  // Normal source modes, original T20 and physical KCC remain unchanged.
  const b474NativeSteering=b474OriginalFrontSteeringRefreshSelected(b31Params);
  this.canvas.dataset.t21B474NativeSteering=b474NativeSteering?
   'BOUNDED_REAL_SOURCE_GOAL_REISSUE':'OFF';
  // B207's newly enabled STRICT same-side original patrol must also
  // keep a still-valid native Crowd goal instead of reissuing it every
  // think cycle. B35 suppresses only identical requests on the same agent.
  // No physical Actor, Recast path, T20 mode or score changes.
  if(b474NativeSteering||ordinarySourceCombat||
     b31Params.get('t21W10B35')==='nativeTargetRefresh')
   this.cpu.enableB35SourceNativeRetargetSuppression();
  this.projectiles=new ProjectileSystem(app,surfaces,this.physics,
   this.coordinator,this.resources,combatTargets,this.cpu,
   this.feedback,this.stats);
  this.f4Special=this.f4ResearchMode&&this.b203FullRound&&this.f4WholeTrimeshRequested?
   new F4SpecialRuntime(app,this.physics,this.projectiles):null;
  if(this.f4Special&&import.meta.env.DEV&&b31Params.get('t21QaInput')!=='deterministic'){
   this.feedback.enableF4Presentation();
   this.sourceAudio.enableF4Mixer();
   this.cpu.useF4LifeFeedback((kind,team,position)=>{
    if(kind==='splat')this.feedback.splat(team,position);else this.feedback.respawn(team,position);
   });
   this.f4Special.useF4PresentationCue((kind,team,position,phase)=>{
    if(phase==='activation')this.feedback.f4SpecialEvent(kind,team,position);
    else this.feedback.f4DevicePulse(kind,team,position);
   });
  }
  this.f4SpecialProbe=Boolean(this.f4Special)&&import.meta.env.DEV&&
   ['127.0.0.1','localhost','[::1]'].includes(location.hostname)&&
   sessionStorage.getItem('t21F4SpecialProbe')==='physical'&&b31Params.get('t21QaInput')!=='deterministic';
  if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe){
   this.projectiles.enableF4PlayableShooterControls();
   this.coordinator.enableF4PlayablePaint();
   this.cpu.enableF4PlayableTactics();
   this.cpu.setF4CanopyTacticalRay((from,to,team)=>!!this.projectiles.findF4CanopyHit(
    new Vec3(from.x,from.y,from.z),new Vec3(to.x,to.y,to.z),team));
   this.traffic.enableF4PlayableRecovery();
  }
  const zipResearchMode=sessionStorage.getItem('t21F4ZipKccResearch');
  this.f4ZipResearchAimed=this.f4SpecialProbe&&zipResearchMode==='wall-return-aimed';
  this.f4ZipResearchEnabled=this.f4SpecialProbe&&
   (zipResearchMode==='wall-return'||this.f4ZipResearchAimed);
  const f4ProbeCpu=this.f4SpecialProbe?sessionStorage.getItem('t21F4SpecialProbeCpu'):null;
  if(f4ProbeCpu&&/^(A[123]|B[1234])$/.test(f4ProbeCpu)&&this.f4Special){
   const runtime=this.f4Special;
   const nextRoundTick=()=>this.roundClock.nextTick;
   this.cpu.useF4PhysicalSpecialProbe({actorId:f4ProbeCpu,
    step:({foot,aim,team,weapon,hasOpponent,canStart,lifeId})=>runtime.actorTick(nextRoundTick(),{
     actorId:f4ProbeCpu,lifeId,team,weapon
    },{
     origin:this.projectiles.clipF4SpecialMuzzle(foot,
      foot.clone().add(new Vec3(0,GAME_CONFIG.cpu.muzzleHeightMeters,0))),
     foot:foot.clone(),forward:aim.clone(),trigger:hasOpponent,holdThrow:false,
     releaseThrow:false,cannon:false,airborne:false
    },true,hasOpponent&&canStart),
    cancel:()=>runtime.cancelActor(f4ProbeCpu,nextRoundTick())
   });
  }
  if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&this.f4Special){
   const runtime=this.f4Special;
   runtime.useNaturalReadyCue(()=>this.feedback.specialReady());
   const tick=()=>this.roundClock.nextTick;
   this.cpu.useF4NaturalSpecial({
    tick,
    zipReady:actor=>runtime.cpuZipReady(actor,tick()),
    zipConsume:actor=>runtime.consumeCpuZip(actor,tick()),
    zipActivated:(actor,foot)=>this.feedback.f4SpecialEvent('zipcaster',actor.team,foot.clone().add(new Vec3(0,GAME_CONFIG.cpu.muzzleHeightMeters,0))),
    zipEnd:id=>runtime.endCpuZip(id),
    wantsTick:id=>runtime.wantsNaturalCpuTick(id,tick()),
    step:({actorId,lifeId,team,weapon,foot,aim,target,canStart,hp,ink,recentHit,grounded,teamPopulation})=>{
     const actor={actorId,lifeId,team,weapon};
     const origin=this.projectiles.clipF4SpecialMuzzle(foot,foot.clone().add(new Vec3(0,GAME_CONFIG.cpu.muzzleHeightMeters,0)));
     // Preserve the actual selected target through muzzle clipping.
     const delta=target?.clone().sub(origin);
     const distance=delta?.length()??null;
     const forward=delta&&delta.lengthSq()>1e-8?delta.normalize():aim.clone();
     return runtime.naturalCpuTick(tick(),actor,{origin,forward,foot:foot.clone(),cpuTarget:target?.clone(),
      trigger:false,holdThrow:false,releaseThrow:false,cannon:false,airborne:!grounded},
      {canStart,distance,hp,ink,recentHit,grounded,teamPopulation});
    },cancel:id=>runtime.cancelActor(id,tick()),
    splat:actor=>{runtime.cancelActor(actor.actorId,tick());runtime.syncNaturalActor(actor,false);}
   });
  }
  // The four authenticated, human-selected SOURCE-only 180s game
  // entrances now reuse the proven real physical-slot budget: a full
  // projectile pool must NOT spend the human's real ink for zero shots.
  // Explicit older B343 QA remains selectable; T20, deterministic
  // scripts and all unknown/extra-param URLs retain their old behavior.
  const playableOriginalSourceRound=this.b203FullRound&&
    sourceCanonicalPlayableMode(location.href)!==null;
  if((b31Params.get('t21W10B343')==='sourceVolleyAtomic'&&
      b31Params.get('t21QaDrive')==='source'&&this.b203FullRound)||
     playableOriginalSourceRound){
    const s=this.rawStage;
    this.projectiles.enableB343OriginalSourceVolleyBudget({
      id:s.metadata.id,solids:s.solids.length,paint:s.paintSurfaces.length,
      nav:s.navigationLinks?.length??0,
      scoreable:s.paintSurfaces.filter(p=>
       (p.flags&SurfaceFlags.Scoreable)!==0).length});
  }
  // Rotate paid, physically valid CPU shots between the seven genuine
  // original SOURCE actors when simultaneous volleys contend. This
  // does not add projectile slots or change original CPU destinations.
  if(playableOriginalSourceRound)
    this.projectiles.enableSourceCpuFairVolleyDispatch();
  // Native SOURCE player SHOOTER no longer releases up to 0.5 seconds
  // of idle cooldown debt as a first-click bullet flood. The existing
  // B345 one-real-tick clamp is limited to authenticated playable SOURCE
  // rounds or independently opted-in legacy frozen-source QA.
  if(playableOriginalSourceRound||
     (b31Params.get('t21W10B345')==='sourceShooterOpening'&&
      b31Params.get('t21QaDrive')==='source'&&this.b203FullRound))
    this.projectiles.enableB345SourceShooterOpening();
  if(b31Params.get('t21W10B346')==='nativeShooterPhysicsWitness'&&
     b31Params.get('t21QaDrive')==='source'&&this.b203FullRound)
    this.projectiles.enableB346NativeShooterWitness();
  if(b31Params.get('t21W10B348')==='sourceShooterAccuracyCandidate'&&
     b31Params.get('t21QaDrive')==='source'&&this.b203FullRound)
    this.projectiles.enableB348SourceShooterAccuracyCandidate();
  if(b31Params.get('t21W10B351')==='realCpuHitCue'&&
     b31Params.get('t21QaDrive')==='source'&&this.b203FullRound)
    this.projectiles.enableB351ActualHitCue();
  if(b31Params.get('t21W10B367')==='realCpuLifecycle'&&
     b192HumanCombatEnabled&&this.b203FullRound&&
     b31Params.get('t21QaDrive')==='source')
    this.projectiles.enableB367RealCpuLifecycleEvidence();
  // B384 plus the ordinary B207 readout use the SAME proven native HP
  // system. Unlike historical B351, both observe actual selected-weapon
  // physical hits only; neither creates an attack, route or score.
  else if((this.b384Circuit||b473NativeLifeReadout)&&
     b192HumanCombatEnabled&&this.b203FullRound){
    this.projectiles.enableB384SelectedSourceCpuLifeWitness({
     id:this.rawStage.metadata.id,
     solids:this.rawStage.solids.length,
     paint:this.rawStage.paintSurfaces.length,
     nav:this.rawStage.navigationLinks?.length??0,
     scoreable:this.rawStage.paintSurfaces.filter(
      s=>(s.flags&SurfaceFlags.Scoreable)!==0).length
    });
  }
  // Reuse the already-shipped player sub weapon pipeline; this is not
  // a fabricated source Actor, collider, NavLink or scoreable surface.
  this.humanSub=new SubWeaponSystem(app,surfaces,this.physics,
   this.coordinator,this.resources,combatTargets,this.cpu,
   this.feedback,this.stats,
   new URL(location.href).searchParams.get('t21QaDrive')==='source'&&
   new URL(location.href).searchParams.get('t21W10B38')==='humanSub'
    ?witness=>{
      this.b43BombWitnesses.push(witness);
      if(this.b43BombWitnesses.length>32)this.b43BombWitnesses.shift();
     }:undefined);
  this.f4SharedBombsEnabled=this.f4WholeTrimeshRequested&&this.b203FullRound&&
   new URL(location.href).searchParams.get('t21QaInput')!=='deterministic';
  this.stats.playerSubWeaponName=subWeaponProfile(
   this.sourceWeaponKit(this.projectiles.currentPlayerWeapon.id).sub).displayName;
  // The genuine human-selected 180s SOURCE game previously built ZERO
  // CPU SUB/SPECIAL runtime objects: legitimate CPU kit choices were
  // rejected/refunded every tick. Connect the existing real projectile,
  // Rapier collision and paint systems only with exact ORIGINAL SOURCE
  // 25/17/26/0 provenance. Special points still need actual earned gauge
  // (0 scoreable surfaces grant none); no synthetic QA gauges are enabled.
  // Historical explicit kit QA stays independently opt-in.
  const nativeSourceCpuKits=nativeSourceCpuKitRuntimeAuthorized({
   fullRound:this.b203FullRound,
   canonicalMode:sourceCanonicalPlayableMode(location.href),
   stageId:this.rawStage.metadata.id,
   solids:this.rawStage.solids.length,
   paint:this.rawStage.paintSurfaces.length,
   links:this.rawStage.navigationLinks?.length??0,
   scoreable:this.rawStage.paintSurfaces.filter(s=>
    (s.flags&SurfaceFlags.Scoreable)!==0).length
  });
  this.cpuKit=(this.cpuKitQaEnabled||nativeSourceCpuKits)
   ?new CpuKitSystem(app,surfaces,
   this.physics,this.coordinator,this.projectiles,this.cpu,
   this.feedback,this.stats,nativeSourceCpuKits) : null;
  if(nativeSourceCpuKits){
   this.projectiles.enableNativeSourceHumanPhysicalContact(
    ()=>this.player.currentMode);
   // Only the already-authorized 25/17/26/0 full SOURCE game can give
   // the human SUB real CPU-body contact. No T20 or QA mode drift.
   this.humanSub.enableNativeSourceHumanSubBodyContact();
  }else if(this.f4ResearchMode&&this.b203FullRound){
   // F4 is an unofficial research stage. Reuse the real HUMAN
   // Rapier capsule/squid ball for enemy MAIN projectile contact, never
   // grant frozen 25-solid B181/B212/B351 combat authority or SUB/score.
   this.projectiles.enableNativeSourceHumanPhysicalContact(
    ()=>this.player.currentMode);
   this.projectiles.enableF4RealPhysicalHitFeedback(stage);
  }
  if(this.f4ResearchMode)this.humanSub.useF4CanopyCover(this.projectiles);
  if(this.f4SharedBombsEnabled){
   this.humanSub.enableF4Bombs(this.projectiles);
   if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe){
    const launchLife=(id:string):string|null=>{
     const special=this.f4Special;
     if(!special)return null;
     // The native clock includes pre-round CPU staging; special ownership
     // is keyed to the actual 180-second battle clock at physical launch.
     const roundTick=this.roundClock.tick;
     if(id==='human'){
      const lifeId=String(this.f4SpecialLife);
      return this.resources.currentHp>0&&!this.player.f4ZipNaturalActive&&
       !special.naturalPaintBlocked(id,lifeId,roundTick)?lifeId:null;
     }
     const actor=this.cpu.f4NaturalActor(id);
     return actor?.alive&&!special.naturalPaintBlocked(id,actor.lifeId,roundTick)?actor.lifeId:null;
    };
    this.humanSub.useF4GaugeLaunchLife(launchLife);
    this.projectiles.useF4GaugeLaunchLife(launchLife);
   }
   this.cpu.enableF4SharedBombs();
   this.cpu.enableF4FlightLead();
  }
  ui.innerHTML='';
  this.panel=document.createElement('section');
  this.panel.id='t21-f3-play-panel';
  this.panel.style.cssText='position:fixed;left:14px;top:14px;z-index:40;'+
   'width:min(330px,calc(100vw - 28px));box-sizing:border-box;'+
   'max-height:calc(100vh - 28px);overflow-y:auto;overscroll-behavior:contain;'+
   'color:#eaf9ff;background:rgba(5,15,28,.90);'+
   'border:1px solid rgba(95,225,249,.46);border-radius:14px;'+
   'padding:12px 14px;font:12px/1.45 ui-monospace,monospace;'+
   'box-shadow:0 15px 48px #0008;pointer-events:auto';
  this.panel.innerHTML='<h2 style="font:800 16px system-ui;margin:0 0 6px">'+
   PROJECT+'</h2><p style="margin:0;color:#9ce8ed">'+
   'Source-only practice · NOT a scored 4v4 match</p>'+
   '<p style="margin:7px 0 9px;color:#ffcea9;font:700 11px system-ui">'+
   'Two map sectors remain disconnected · no turf winner</p>'+
   '<div id="t21-f3-b155-source-routes" role="status" style="'+
    'margin:7px 0;padding:7px;border:1px solid #ffce8b55;'+
    'border-radius:6px;font:11px/1.4 system-ui;color:#ffe7bd">'+
    'Original underpass ±Z connectivity: UNVERIFIED'+
   '</div>'+
   '<details style="margin:5px 0 8px;padding:5px;border:1px solid #48697b">'+
    '<summary style="cursor:pointer;color:#d8eaff">F4 source gap map'+
    ' (original endpoints & real Recast terminals; no road)</summary>'+
    '<div id="t21-f3-b157-original-map" style="margin-top:6px"></div>'+
   '</details>'+
   '<div style="display:flex;gap:8px;flex-wrap:wrap">'+
   '<button id="t21-f3-pause" type="button">Pause (P)</button>'+
   '<button id="t21-f3-reset" type="button">Reset (R)</button></div>'+
   '<div id="t21-f3-b69-aim-review" hidden style="margin-top:9px;'+
    'padding:9px;border:1px solid #5e9aaf;border-radius:9px;'+
    'background:#0c2839">'+
    '<div id="t21-f3-b69-aim-current" style="font:800 11px system-ui;'+
     'letter-spacing:.2px;color:#85edf1"></div>'+
    '<p id="t21-f3-b69-aim-detail" style="font:11px/1.45 system-ui;'+
     'color:#d2e7ea;margin:5px 0 8px"></p>'+
    '<button id="t21-f3-b69-switch" type="button" style="'+
     'padding:8px;width:100%;border-radius:7px;cursor:pointer;'+
     'border:1px solid #7be2e7;color:#defdff;background:#185267;'+
     'font:800 11px system-ui"></button>'+
    '<div style="font:10px/1.4 system-ui;color:#e5b993;margin-top:5px">'+
     'Manual opt-in only. Switching starts a fresh UNSCORED session.'+
     ' Save your previous local evidence first.</div>'+
   '</div>'+
   '<div style="margin-top:9px;padding:8px;border:1px solid #4ad4e277;border-radius:8px">'+
   '<div style="font:700 11px system-ui;color:#a9f1ef">OWNER GPU · 36s LIVE PLAY COMPARISON</div>'+
   '<div id="t21-f3-b22-status" role="status" style="font:11px/1.5 system-ui;'+
   'color:#d3e4e9;margin:5px 0">Optional · 12s Native / 12s 75% / 12s Native</div>'+
   '<button id="t21-f3-b22-start" type="button">START LIVE GPU TRIAL</button>'+
   '<button id="t21-f3-b22-save" type="button" hidden>SAVE LOCAL QA JSON</button>'+
   '</div>'+
   '<details id="t21-f3-diagnostics" style="margin-top:9px;max-height:min(62vh,540px);overflow:auto">'+
   '<summary style="cursor:pointer;color:#80e4ed;font:700 12px system-ui">'+
   'Developer telemetry &amp; source controls</summary>'+
   '<div id="t21-f3-live" style="white-space:pre-line;margin:11px 0;font-size:11px"></div>'+
   '<div style="display:flex;gap:8px;flex-wrap:wrap">'+
   '<button id="t21-f3-render-quality" type="button">Render quality: NATIVE</button>'+
   '<button id="t21-f3-structures" type="button">Original source: ON</button>'+
   '<button id="t21-f3-completion" type="button">Source terrain study: ON</button>'+
   '<button id="t21-f3g-full" type="button" hidden>Full source OBJ: ON</button>'+ 
   '<button id="t21-f3h-visual-mode" type="button" hidden>F3H view: SOLID (H)</button>'+ 
   '<button id="t21-f3i-environment" type="button" hidden>F3I source backdrop: OFF (B)</button>'+ 
   '<button id="t21-f3k-gallery" type="button" hidden>Source parts showroom (G)</button>'+ 
   '<button id="t21-f3l-textured" type="button" hidden>F3L original textures: OFF (T)</button></div>'+
   '<p style="color:#ffd8a0;margin:8px 0 0">'+
   'Source models are OPTICAL ONLY where collision is unverified. No invented bridge, NavLink or Turf score.</p></details>'+
   '<p style="color:#adc6d4;margin:9px 0 0;font:11px/1.5 system-ui">'+
   'Click to lock mouse · WASD move · Space jump · Shift squid · Left fire · F sub (source practice) · Q shoulder · M radar · Esc/P pause mission · click stage to resume</p>';
  ui.appendChild(this.panel);
  if(this.f4ResearchMode&&this.f4HumanOriginalReturnGuide){
   const coach=document.createElement('div');
   coach.id='t21-f4-human-return-coach';
   coach.hidden=true;
   coach.setAttribute('role','status');
   coach.setAttribute('aria-live','off');
   coach.dataset.t21F4ResearchOnly='true';
   coach.dataset.t21F4Certified='false';
   coach.style.cssText='position:fixed;left:14px;bottom:64px;z-index:45;'+
    'max-width:min(290px,calc(100vw - 28px));box-sizing:border-box;padding:9px 12px;'+
    'border:1px solid #79d7d0;border-radius:9px;'+
    'background:rgba(6,24,32,.90);color:#e3f9f7;'+
    'font:700 12px/1.4 system-ui;white-space:pre-line;'+
    'pointer-events:none';
   ui.appendChild(coach);
   this.f4ReturnCoach=coach;
  }
  // B262 opt-in diagnostic, source QA only; full controls remain one click away.
  if(b31Params.get('t21B262')==='qaFocusAudit'){
   const tab=document.createElement('button');
   tab.id='t21-f3-b262-restore-qa-panel';
   tab.type='button';tab.hidden=true;tab.textContent='QA PANEL';
   tab.setAttribute('aria-label','Restore original source QA diagnostics');
   tab.style.cssText='position:fixed;left:14px;top:14px;z-index:45;'+
    'padding:9px 13px;border-radius:9px;border:1px solid #7ac9e9;'+
    'background:#0b2538;color:#e9fbff;font:700 12px system-ui;'+
    'box-shadow:0 6px 18px #0007;cursor:pointer;pointer-events:auto';
   tab.addEventListener('click',()=>this.setB262QaPanelFocused(false));
   ui.appendChild(tab);this.b262QaReopenButton=tab;
  }
  // B188: the verified original drop is one-way. Failed witness or
  // completed source-local practice needs a *new* real physics session,
  // never a mid-game fabricated source player teleport or stage reset.
  // The same click target starts source practice or retries it.
  {
   const button=document.createElement('button');
   button.id=this.b183DropPlayEnabled?
    't21-f3-b188-retry-source-circuit':'t21-f3-b183-start-descent';
   button.type='button';
   button.textContent=this.b183DropPlayEnabled?
    b31Params.get('t21W10B343')==='sourceVolleyAtomic'?
     'RETRY SHOOTER + CPU7 + ORIGINAL CIRCUIT (FRESH WORLD)':
     'RETRY ORIGINAL DESCENT → RAMP → INK (NEW PHYSICAL SESSION)':
    'PLAY ORIGINAL DESCENT → RAMP → INK (SOURCE QA)';
   button.dataset.originalSourceOnly='true';
   button.dataset.scoreablePromotions='0';
   button.dataset.retryActorTeleport='false';
   button.dataset.retryNativeTickInjection='false';
   button.style.cssText='display:block;width:100%;margin-top:9px;'+
    'padding:10px 7px;background:#134b63;color:#dbffff;'+
    'border:1px solid #55d6e0;border-radius:8px;'+
    'font:750 11px/1.4 system-ui;cursor:pointer';
   button.addEventListener('click',()=>{
    if(document.pointerLockElement===this.canvas||
      this.survey.snapshot().active||
      ['ARMED','RUNNING'].includes(this.b22Trial.snapshot().status)||
      ['ARMED','RUNNING'].includes(this.b25Run.snapshot().status))
     return;
    // B365 selected shooter retry must NOT silently lose its physical
    // bullet spread, genuine 7-CPU combat or real source-circuit goal.
    // Construct a clean new SOURCE world; no previous physics or actors.
    if(this.b183DropPlayEnabled&&this.b203FullRound&&
       b192HumanCombatEnabled&&
       b31Params.get('t21W10B343')==='sourceVolleyAtomic'){
     const replay=b343SourceShooterPracticeHref(window.location.href,true);
     if(replay)window.location.assign(replay);
     return;
    }
    // B384 retry: genuine fresh 180s world, not the old shortened descent mode.
    if(this.b183DropPlayEnabled&&this.b203FullRound&&
       b192HumanCombatEnabled&&this.b384Circuit){
     const url=b384SourceCircuitHref(window.location.href,true);
     if(url)window.location.assign(url);
     return;
    }
    // Historical independent original-source descent mode unchanged.
    const dest=new URL(window.location.pathname,window.location.origin);
    dest.searchParams.set('t21Play','preview');
    dest.searchParams.set('t21QaDrive','source');
    dest.searchParams.set('t21W10B183','firstDropPlay');
    if(b192HumanCombatEnabled)
     dest.searchParams.set('t21W10B192','humanCombat');
    if(b193Coop)dest.searchParams.set('t21W10B193','allyCoop');
    window.location.assign(dest.href);
   });
   this.panel.appendChild(button);
  }
  // The combat mode is selected through a NEW browser session, never
  // by moving live CPU actors, changing original floors or adding score.
  if(b31Params.get('t21QaDrive')==='source'){
   const combat=document.createElement('button');
   combat.id='t21-f3-b192-combat-mode';
   combat.type='button';
   combat.textContent=b192HumanCombatEnabled?
    'REAL SOURCE COMBAT · ON (RESTART TO DISABLE)':
    'TRY REAL SOURCE COMBAT (NEW PHYSICAL SESSION)';
   combat.dataset.sourceOnly='true';
   combat.dataset.scoreable='0';
   combat.dataset.actorTeleports='0';
   combat.dataset.certifiedOpponentRoutes='0';
   combat.style.cssText='display:block;width:100%;margin-top:7px;'+
    'padding:10px;background:#183f49;border:1px solid #65c8ba;'+
    'border-radius:8px;color:#defff6;font:750 11px system-ui;'+
    'cursor:pointer';
   combat.addEventListener('click',()=>{
    if(document.pointerLockElement===this.canvas||
       this.survey.snapshot().active)return;
    const dest=new URL(window.location.href);
    dest.searchParams.set('t21Play','preview');
    dest.searchParams.set('t21QaDrive','source');
    if(b192HumanCombatEnabled)dest.searchParams.delete('t21W10B192');
    else {dest.searchParams.set('t21W10B192','humanCombat');
     dest.searchParams.delete('t21W10B193');}
    window.location.assign(dest.href);
   });
   this.panel.appendChild(combat);
  }
  // B208: make combat mode accessible from ordinary F3 preview, not
  // just ?t21QaDrive=source. A clean genuine world is still mandatory.
  {
   // B207: a fresh native 180s battle-lab session in one user click.
   // The original opposing footpaths remain UNVERIFIED (0/12).
   const round=document.createElement('button');
   round.id='t21-f3-b207-combat-round';round.type='button';
   round.dataset.originalSourceOnly='true';round.dataset.scoreable='0';
   round.dataset.originalOpponentRoutesCertified='0';
   round.dataset.officialWinner='NONE';round.dataset.actorTeleports='0';
   round.disabled=b192HumanCombatEnabled&&this.b203FullRound;
   round.textContent=round.disabled?
    '180s SOURCE COMBAT SELECTED · ENEMY ROUTES HOLD':
    'PLAY 180s SOURCE COMBAT · 7 REAL CPU · ROUTES HOLD';
   round.style.cssText='display:block;width:100%;margin-top:7px;'+
    'padding:11px;border-radius:8px;cursor:pointer;'+
    'background:#244b61;border:1px solid #87c8eb;color:#e9faff;'+
    'font:800 11px/1.5 system-ui';
   round.addEventListener('click',()=>{
    if(round.disabled||document.pointerLockElement===this.canvas||
       this.stopReason||this.survey.snapshot().active||this.galleryIndex>=0||
       ['ARMED','RUNNING'].includes(this.b25Run.snapshot().status)||
       ['ARMED','RUNNING'].includes(this.b22Trial.snapshot().status))return;
    window.location.assign(b207CombatRoundUrl(
      window.location.href,this.projectiles.currentPlayerWeapon.id));
   });
   this.panel.appendChild(round);
   if(round.disabled){
    const note=document.createElement('p');
    note.id='t21-f3-b207-source-combat-caveat';
    note.textContent='Real 7 CPU, original Rapier + Recast and physical hits only. '+
     'Opposing routes are 0/12; no enemy encounter, splat or Turf result is guaranteed.';
    note.style.cssText='color:#f5d6aa;font:650 10px/1.5 system-ui;margin:6px 0';
    round.insertAdjacentElement('afterend',note);
   }
  }
  // B386: ordinary playable preview one-click 12-kit original SOURCE circuit.
   const b384Active=this.b384Circuit&&this.b183DropPlayEnabled&&
    this.b203FullRound&&b192HumanCombatEnabled;
   const multi=document.createElement('button');
   multi.id='t21-f3-b384-source-circuit';
   multi.type='button';
   multi.dataset.originalSourceOnly='true';
   multi.dataset.scoreablePromotions='0';
   multi.dataset.actorRelocations='0';
   multi.textContent=b384Active?
    'EXIT 12-WEAPON SOURCE CIRCUIT · FRESH WORLD':
    'PLAY 180s ORIGINAL CIRCUIT · CHOOSE 1 OF 12 WEAPONS';
   multi.style.cssText='display:block;width:100%;margin:6px 0;'+
    'padding:11px;border-radius:9px;border:1px solid #85c9f1;'+
    'background:#173d65;color:#ecf8ff;cursor:pointer;'+
    'font:800 11px/1.45 system-ui';
   multi.addEventListener('click',()=>{
    if(document.pointerLockElement===this.canvas||this.stopReason||
       this.survey.snapshot().active||this.galleryIndex>=0||
       ['ARMED','RUNNING'].includes(this.b25Run.snapshot().status)||
       ['ARMED','RUNNING'].includes(this.b22Trial.snapshot().status))return;
    const url=b384SourceCircuitHref(window.location.href,!b384Active,
     this.projectiles.currentPlayerWeapon.id);
    if(url)window.location.assign(url);
   });
  this.panel.querySelector('#t21-f3-b207-combat-round')!
   .insertAdjacentElement('beforebegin',multi);
  // User-facing switch in the actual nonproduction 180s round menu.
  if(this.b203FullRound&&b31Params.get('t21QaInput')!=='deterministic'){
   const clear=document.createElement('button');
   clear.id='t21-f3-b399-clear-aim';clear.type='button';
   clear.dataset.sourceOnly='true';clear.dataset.productionAuthorized='false';
   const label=()=>{
    clear.textContent='CAMERA AIM CLEARANCE: '+
     (this.b399ClearSightEnabled?'ON':'OFF')+
     ' · VISUAL ONLY · F5 ART HOLD';
    clear.dataset.t21B399Enabled=String(this.b399ClearSightEnabled);
   };
   clear.style.cssText='display:block;width:100%;margin:6px 0;'+
    'padding:9px;border-radius:8px;border:1px solid #9aaec1;'+
    'background:#173247;color:#e5f4ff;cursor:pointer;'+
    'font:700 11px/1.5 system-ui';
   clear.addEventListener('click',()=>{
    if(document.pointerLockElement===this.canvas||!this.paused||
       this.stopReason||this.matchState==='TIME_UP')return;
    this.b399SetEnabled(!this.b399ClearSightEnabled);
   });
   label();multi.insertAdjacentElement('afterend',clear);
  }
  // B193: real selected coop joins the preexisting native A1 rally,
  // projectile ink, human sub, and 60Hz ALLY_SYNC play objective.
  // The choice always boots a clean original world. No actor teleport.
  {
   const coop=document.createElement('button');
   coop.id='t21-f3-b193-ally-coop';
   coop.type='button';
   coop.dataset.originalSourceOnly='true';
   coop.dataset.scoreable='0';
   coop.dataset.actorTeleports='0';
   coop.dataset.productionAuthorized='false';
   coop.textContent=b193Coop?
    'A1 CO-OP ON · RETURN TO SOLO SOURCE PLAY':
    'PLAY WITH REAL ALLY A1 · SOURCE CO-OP';
   coop.style.cssText='display:block;width:100%;padding:10px;'+
    'margin-top:8px;border:1px solid #68dabb;border-radius:8px;'+
    'color:#e3fff0;background:#174c48;cursor:pointer;'+
    'font:800 11px/1.45 system-ui';
   coop.addEventListener('click',()=>{
    if(document.pointerLockElement===this.canvas||
       this.survey.snapshot().active||this.galleryIndex>=0||
       ['ARMED','RUNNING'].includes(this.b25Run.snapshot().status))return;
    window.location.assign(sourceFreshSelectedModeHref(
     window.location.href,this.projectiles.currentPlayerWeapon.id,
     b193Coop?'combat':'coop')??sourceCoopNavigationUrl(
     window.location.href,!b193Coop));
   });
   this.panel.querySelector('h2')!.insertAdjacentElement('afterend',coop);
   if(b193Coop){
    const note=document.createElement('p');
    note.id='t21-f3-b193-coop-guide';
    note.textContent='START REAL A1 CO-OP, move on actual original floor, '+
      'shoot and use F sub. A1 must physically rejoin; only its actual '+
      'projectile impact ink counts. Practice, not official Turf.';
    note.style.cssText='color:#b2f4d8;font:650 11px/1.5 system-ui;margin:6px 0';
    coop.insertAdjacentElement('afterend',note);
   }
  }
  // B203: ordinary player chooses a fresh source-backed 180s round.
  {
   const button=document.createElement('button');
   button.id='t21-f3-b203-full-round';button.type='button';
   button.dataset.sourceOnly='true';button.dataset.scoreable='0';
   button.dataset.original4v4Certified='false';
   button.textContent=this.b203FullRound?
    '180s SOURCE ROUND ON · EXIT TO PRACTICE':
    'PLAY FULL 180s SOURCE ROUND · NO OFFICIAL WINNER';
   button.style.cssText='display:block;width:100%;padding:12px;margin:8px 0;'+
    'border-radius:10px;background:#12485b;border:1px solid #75d1e7;'+
    'color:#f2feff;cursor:pointer;font:800 11px/1.45 system-ui';
   button.addEventListener('click',()=>{
    if(document.pointerLockElement===this.canvas||this.stopReason||
       this.galleryIndex>=0||this.survey.snapshot().active||
       ['ARMED','RUNNING'].includes(this.b25Run.snapshot().status)||
       ['ARMED','RUNNING'].includes(this.b22Trial.snapshot().status))return;
    const dest=new URL(window.location.href);
    dest.searchParams.set('t21Play','preview');
    if(this.b203FullRound)dest.searchParams.delete('t21W10B203');
    else dest.searchParams.set('t21W10B203','fullRound');
    window.location.assign(dest.href);
   });
   this.panel.querySelector('h2')!.insertAdjacentElement('afterend',button);
  }

  // A playable SOURCE-shooter slice, not another independent QA panel.
  // Only explicit user navigation reboots the real source-backed physics.
  if(b31Params.get('t21QaDrive')==='source'){
   const active=this.b203FullRound&&
    this.b183DropPlayEnabled&&
    b31Params.get('t21W10B192')==='humanCombat'&&
    b31Params.get('t21W10B343')==='sourceVolleyAtomic'&&
    b31Params.get('t21W10B345')==='sourceShooterOpening'&&
    b31Params.get('t21W10B346')==='nativeShooterPhysicsWitness'&&
    b31Params.get('t21W10B348')==='sourceShooterAccuracyCandidate'&&
    b31Params.get('t21W10B351')==='realCpuHitCue'&&
    b31Params.get('t21W10B367')==='realCpuLifecycle'&&
    b31Params.get('t21W10B368')==='physicalEnemyFrontier'&&
    b31Params.get('t21W10B355')==='realInkHud'&&
    b31Params.get('t21W10B356')==='realImpactReticle';
   const button=document.createElement('button');
   button.id='t21-f3-source-shooter-practice';
   button.type='button';
   button.dataset.originalSourceOnly='true';
   button.dataset.scoreable='0';
   button.dataset.productionAuthorized='false';
   button.dataset.actorTeleports='0';
   button.textContent=active?
    'EXIT SHOOTER + ORIGINAL CIRCUIT · FRESH BASELINE':
    'PLAY 180s REAL SHOOTER + CPU7 · ORIGINAL DROP / RAMP / INK';
   button.style.cssText='display:block;width:100%;margin:7px 0;'+
    'padding:12px 9px;border-radius:9px;border:1px solid #8fe6d1;'+
    'background:#145747;color:#e3fff4;cursor:pointer;'+
    'font:800 11px/1.45 system-ui';
   button.addEventListener('click',()=>{
    if(document.pointerLockElement===this.canvas||
       this.survey.snapshot().active||this.galleryIndex>=0||
       ['ARMED','RUNNING'].includes(this.b25Run.snapshot().status)||
       ['ARMED','RUNNING'].includes(this.b22Trial.snapshot().status))return;
    const href=b343SourceShooterPracticeHref(window.location.href,!active);
    if(href)window.location.assign(href);
   });
   this.panel.querySelector('#t21-f3-b203-full-round')!
    .insertAdjacentElement('afterend',button);

  }
  this.status=this.panel.querySelector('#t21-f3-live') as HTMLElement;
  // B69: an ordinary preview user can explicitly compare the already
  // B68-proven original source ink candidate and return to baseline with
  // ONE click. Never display this on source QA, real game or production.
  const b69=b69PreviewAimView(window.location.search);
  const aimPanel=this.panel.querySelector<HTMLElement>(
   '#t21-f3-b69-aim-review')!;
  if(b69){
   aimPanel.hidden=false;
   aimPanel.dataset.t21B69ActiveMode=b69.mode;
   aimPanel.dataset.t21B69OfficialScoreable='0';
   aimPanel.dataset.t21B69CpuDefaultPromoted='false';
   aimPanel.querySelector<HTMLElement>('#t21-f3-b69-aim-current')!
    .textContent=b69.headline;
   aimPanel.querySelector<HTMLElement>('#t21-f3-b69-aim-detail')!
    .textContent=b69.detail;
   const switchButton=aimPanel.querySelector<HTMLButtonElement>(
    '#t21-f3-b69-switch')!;
   switchButton.textContent=b69.switchLabel;
   switchButton.dataset.t21B69NextMode=b69.nextMode;
   switchButton.addEventListener('click',()=>{
    // The normal source preview retains every original collision, bot
    // foot and source-only stage authority. This is a manual NEW session
    // navigation, not a mid-tick CPU path/behavior mutation.
    if(document.pointerLockElement===this.canvas||this.stopReason)return;
    if(['ARMED','RUNNING'].includes(this.b22Trial.snapshot().status)){
     aimPanel.querySelector<HTMLElement>('#t21-f3-b69-aim-detail')!
      .textContent='Finish the ongoing real GPU comparison first.';
     return;
    }
    window.location.assign(b69NextSourcePreviewHref(
     window.location.pathname,b69.nextMode));
   });
  }
  this.canvas.dataset.t21B69ActiveMode=b69?.mode??'QA_OR_NOT_PREVIEW';
  this.canvas.dataset.t21B69DefaultCpuPromoted='false';
  this.b22Trial=new UndertowF3OwnerGpuTrial(
   quality=>this.configureSourceRenderQuality(quality),
   ()=>[this.canvas.width,this.canvas.height]);
  this.b22StartButton=this.panel.querySelector('#t21-f3-b22-start') as HTMLButtonElement;
  this.b22SaveButton=this.panel.querySelector('#t21-f3-b22-save') as HTMLButtonElement;
  this.b22TrialStatus=this.panel.querySelector('#t21-f3-b22-status') as HTMLElement;
  this.b22StartButton.addEventListener('click',()=>{
   if(this.paused||this.stopReason||this.galleryIndex>=0||
      this.survey.snapshot().active||this.matchState==='TIME_UP'||
      document.pointerLockElement===this.canvas||
      ['ARMED','RUNNING'].includes(this.b25Run.snapshot().status)){
    this.b22TrialStatus.textContent='Finish or interrupt Paint Run before GPU comparison.';
    return;
   }
   if(this.b22Trial.arm()){
    this.b22SaveButton.hidden=true;
    this.b22TrialStatus.textContent='ARMED · click game view to lock pointer and play.';
   }
  });
  this.b22SaveButton.addEventListener('click',()=>this.saveW10B22OwnerReport());
  this.b21QualityButton=this.panel.querySelector('#t21-f3-render-quality') as HTMLButtonElement;
  this.b21QualityButton.addEventListener('click',()=>{
   if(document.pointerLockElement===this.canvas||this.stopReason||
      this.galleryIndex>=0||this.survey.snapshot().active||
      ['ARMED','RUNNING'].includes(this.b22Trial.snapshot().status))return;
   this.configureSourceRenderQuality(
    this.sourceRenderQuality==='NATIVE'?'PERFORMANCE':'NATIVE');
  });
  this.panel.querySelector('#t21-f3-pause')?.addEventListener('click',()=>this.togglePause());
  this.panel.querySelector('#t21-f3-reset')?.addEventListener('click',()=>this.restart());
  // W10-B113: one optional local evidence click, no auto-upload or new physics.
  if(this.b112GroundEnabled){
   const capture=document.createElement('section');
   capture.id='t21-f3-b113-floor-capture';
   capture.dataset.sourceOnly='true';capture.dataset.sourceScoreable='0';
   capture.style.cssText='margin:9px 0;padding:9px;border:1px solid #f1b86e;'+
    'border-radius:8px;background:rgba(60,35,12,.88);color:#ffe5c3';
   const title=document.createElement('div');
   title.textContent='REAL ORIGINAL FLOOR SUPPORT · QA ONLY';
   title.style.cssText='font:800 11px/1.4 system-ui';
   const state=document.createElement('div');
   state.id='t21-f3-b113-floor-state';
   state.textContent='Native 60Hz source foot observation';
   state.style.cssText='font:600 10px/1.5 system-ui;margin:5px 0';
   const button=document.createElement('button');
   button.type='button';button.id='t21-f3-b113-floor-save';
   button.textContent='SAVE REAL FLOOR TRACE JSON';
   button.style.cssText='padding:7px 9px;width:100%;border:1px solid #ffc98e;'+
    'border-radius:6px;background:#442b16;color:#fff1d7;'+
    'font:800 10px system-ui;cursor:pointer';
   button.addEventListener('click',()=>this.saveW10B113NativeFoot());
   const note=document.createElement('div');
   note.textContent='Esc to release mouse, then click save. Suspect does NOT prove a floor hole.';
   note.style.cssText='font:500 9px/1.5 system-ui;margin-top:5px';
   capture.append(title,state,button,note);
   const controls=this.panel.querySelector('#t21-f3-reset')?.parentElement;
   if(!controls)throw Error('B113_PLAY_CONTROLS_MISSING');
   controls.insertAdjacentElement('afterend',capture);
  }
  this.panel.querySelector('#t21-f3-structures')?.addEventListener('click',()=>{
   if(this.f4WholeTrimeshInstalled)return;
   this.releaseFullSourceForLegacyReference();
   this.structures.root.enabled=!this.structures.root.enabled;
   const btn=this.panel.querySelector('#t21-f3-structures') as HTMLButtonElement;
   btn.textContent='Original source: '+(this.structures.root.enabled?'ON':'OFF');
  });
  this.panel.querySelector('#t21-f3-completion')?.addEventListener('click',()=>{
   if(this.f4WholeTrimeshInstalled)return;
   this.releaseFullSourceForLegacyReference();
   this.sourceCompletion.root.enabled=!this.sourceCompletion.root.enabled;
   const btn=this.panel.querySelector('#t21-f3-completion') as HTMLButtonElement;
   btn.textContent='Source terrain study: '+
    (this.sourceCompletion.root.enabled?'ON':'OFF');
  });
  this.panel.querySelector('#t21-f3g-full')?.addEventListener('click',()=>{
   if(this.f4WholeTrimeshInstalled)return;
   // The native game must NEVER switch to unsplit F3G FloorLine/FloorFence
   // geometry: its flat groups cannot distinguish false bridges from walls.
   // Native only loads individually pinned F3L UV: no F3G root exists.
   if(this.nativeVerifiedStageVisualEligible){
    if(this.texturedF3lStatus!=='READY'||!this.texturedF3l)return;
    this.setNativeVerifiedOpticalScene(!this.texturedF3l.root.enabled);
    return;
   }
   if(!this.wholeSourceRoot)return;
   const currentlyOn=this.wholeSourceRoot.enabled||!!this.texturedF3l?.root.enabled;
   const next=!currentlyOn;
   const layers=f3gSourceLayerVisibility(next,
    this.texturedF3lActive&&!!this.texturedF3l);
   this.wholeSourceRoot.enabled=layers.flatSource;
   if(this.texturedF3l)this.texturedF3l.root.enabled=layers.texturedSource;
   this.sourceCompletion.root.enabled=layers.legacySourceStudy;
   this.structures.root.enabled=layers.legacyOriginalStructures;
   const btn=this.panel.querySelector('#t21-f3g-full') as HTMLButtonElement;
   btn.textContent='Full source OBJ: '+((this.wholeSourceRoot.enabled||!!this.texturedF3l?.root.enabled)?'ON':'OFF');
   const ref=this.panel.querySelector('#t21-f3-completion') as HTMLButtonElement;
   ref.textContent='Source terrain study: '+
    (this.sourceCompletion.root.enabled?'ON':'OFF');
   const optical=this.panel.querySelector('#t21-f3-structures') as HTMLButtonElement;
   optical.textContent='Original source: '+
    (this.structures.root.enabled?'ON':'OFF');
   this.refresh();
  });
  this.panel.querySelector('#t21-f3h-visual-mode')?.addEventListener('click',()=>
   this.cycleSourceVisualMode());
  this.panel.querySelector('#t21-f3i-environment')?.addEventListener('click',()=>
   this.toggleF3iEnvironment());
  this.panel.querySelector('#t21-f3k-gallery')?.addEventListener('click',()=>
   this.cycleSourceGallery());
  this.panel.querySelector('#t21-f3l-textured')?.addEventListener('click',()=>
   this.toggleTexturedF3l());
  this.surveyButton=document.createElement('button');
  this.surveyButton.id='t21-f3-source-survey';
  this.surveyButton.textContent='SURVEY STAGE (V) · next viewpoint';
  this.surveyButton.style.cssText='position:fixed;bottom:16px;left:16px;'+
   'z-index:55;pointer-events:auto;border:1px solid #49cedb;'+
   'border-radius:8px;background:#051627;color:#e0fbff;'+
   'box-shadow:0 10px 28px #0008;padding:10px 15px;'+
   'font:700 12px ui-monospace,monospace;cursor:pointer';
  this.surveyButton.addEventListener('click',()=>this.toggleSurvey());
  ui.appendChild(this.surveyButton);
  const cross=document.createElement('div');
  this.crosshair=cross;
  cross.id='t21-f3-crosshair';
  cross.setAttribute('aria-hidden','true');
  cross.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);'+
   'z-index:9;pointer-events:none;font:900 28px monospace;'+
   'color:#e9fdff;text-shadow:0 1px 7px #001';
  // The same dark outline keeps the center legible over both teams' ink and
  // bright concrete without coloring the scenery or adding an aim overlay.
  if(this.f4ResearchMode&&this.b203FullRound)
   cross.style.textShadow='-1px 0 #06121f,1px 0 #06121f,0 -1px #06121f,0 1px #06121f,0 1px 5px #001';
  cross.textContent='+';
  ui.appendChild(cross);
  this.f4AimHint=this.f4ResearchMode&&this.b203FullRound?document.createElement('span'):null;
  if(this.f4AimHint){
   const hint=this.f4AimHint;
   hint.id='t21-f4-aim-hint';hint.hidden=true;
   hint.style.cssText='position:fixed;left:50%;top:calc(50% + 27px);z-index:9;pointer-events:none;'+
    'transform:translateX(-50%);padding:3px 8px;border-radius:8px;background:#040b17ed;color:#fff4d4;'+
    'font:700 12px/16px system-ui,sans-serif;white-space:nowrap;border:1px solid #9c825b;box-shadow:0 1px 4px #0018';
   hint.setAttribute('aria-hidden','true');
   ui.appendChild(hint);
  }
  this.f4PredictedStageMarker=this.f4ResearchMode&&this.b203FullRound?document.createElement('span'):null;
  if(this.f4PredictedStageMarker){
   const marker=this.f4PredictedStageMarker;
   marker.id='t21-f4-predicted-stage-contact';
   marker.hidden=true;marker.setAttribute('aria-hidden','true');
   marker.dataset.predictionOnly='true';
   marker.style.cssText='position:fixed;z-index:8;pointer-events:none;width:7px;height:7px;'+
    'border:1px solid #e9fdff;opacity:.65;transform:translate(-50%,-50%) rotate(45deg);'+
    'box-shadow:0 0 2px #001b';
   ui.appendChild(marker);
  }
  this.twinCometsReticles=this.f4ResearchMode?[0,1].map(i=>{
   const reticle=document.createElement('span');
   reticle.className='t21-f4-twin-comets-reticle';
   reticle.dataset.barrel=i===0?'LEFT':'RIGHT';
   reticle.setAttribute('aria-hidden','true');
   reticle.hidden=true;
   reticle.style.cssText='position:fixed;z-index:10;pointer-events:none;'+
    'width:10px;height:10px;border:1.5px solid #e9fdff;border-radius:50%;'+
    'font:800 10px/8px system-ui;text-align:center;'+
    'transform:translate(-50%,-50%);box-shadow:0 0 3px 1px #001b';
   ui.appendChild(reticle);
   return reticle;
  }):[];
  this.f4CombatConfirmation=this.f4ResearchMode&&this.b203FullRound?
   document.createElement('div'):null;
  if(this.f4CombatConfirmation){
   this.f4CombatConfirmation.id='t21-f4-combat-confirmation';
   this.f4CombatConfirmation.hidden=true;
   this.f4CombatConfirmation.style.cssText=
    'position:fixed;left:50%;top:calc(50% + 62px);transform:translateX(-50%);'+
    'z-index:9;pointer-events:none;padding:2px 6px;border-radius:4px;'+
    'background:#061a26df;color:#e9fdff;font:800 12px/1.35 system-ui';
   ui.appendChild(this.f4CombatConfirmation);
  }
  this.b23PaintMarker=document.createElement('div');
  this.b23PaintMarker.id='t21-f3-b23-human-ink-confirmation';
  this.b23PaintMarker.dataset.originalSourceOnly='true';
  this.b23PaintMarker.dataset.productionAuthority='NONE';
  this.b23PaintMarker.dataset.scoreablePromotion='0';
  this.b23PaintMarker.setAttribute('aria-label',
   'Actual human ink contact on original paintable surface, not score');
  this.b23PaintMarker.hidden=true;
  this.b23PaintMarker.style.cssText=
   'position:fixed;left:50%;top:clamp(108px,16vh,144px);'+
   'transform:translateX(-50%);z-index:11;pointer-events:none;'+
   'min-width:120px;padding:5px 11px;border-radius:20px;'+
   'border:1px solid rgba(88,245,245,.45);'+
   'background:rgba(8,29,43,.83);color:#96f5f5;'+
   'font:800 12px/1.2 system-ui,sans-serif;text-align:center;'+
   'letter-spacing:.8px;text-shadow:0 1px 5px #001;'+
   'box-shadow:0 4px 18px #0019';
  ui.appendChild(this.b23PaintMarker);
  // Warn only on genuine original-stage camera collision. Q remains manual;
  // no invented transparent wall or gameplay physics override.
  this.obstructionNotice=document.createElement('div');
  this.obstructionNotice.id='t21-f3-camera-obstruction';
  this.obstructionNotice.hidden=true;
  this.obstructionNotice.style.cssText='position:fixed;left:50%;top:calc(50% + 72px);'+
   'transform:translateX(-50%);z-index:10;pointer-events:none;'+
   'padding:4px 9px;border-radius:7px;background:rgba(10,25,38,.86);'+
   'color:#fff1bd;font:700 11px system-ui;white-space:nowrap';
  this.obstructionNotice.textContent='CAMERA BLOCKED · Q: change shoulder';
  ui.appendChild(this.obstructionNotice);
  const practiceHud=createF3PlayableHud(ui);
  this.compactF4Hud=this.f4ResearchMode&&this.b203FullRound?
   installCompactF4Hud(practiceHud,{
    visible:()=>ui.dataset.t21B245Presentation==='PLAYER'&&
     ui.dataset.t21B245Inspect!=='true'&&this.canvas.dataset.t21B262QaFocus!=='ON'&&
     document.pointerLockElement===this.canvas&&!this.paused&&!this.stopReason&&
     !this.survey.snapshot().active&&this.galleryIndex<0,
    readDeathRecap:()=>this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&this.f4WholeTrimeshInstalled&&
     this.resources.currentHp===0?f4HumanDeathRecap(this.cpu.f4HumanDeathFor(String(this.f4SpecialLife))):null,
    readKit:()=>{
     const weapon=this.projectiles.currentPlayerWeapon;
     const sub=this.sourceWeaponKit(weapon.id).sub;
     const profile=subWeaponProfile(sub);
     return {weapon:weapon.displayName,sub:profile.displayName,subCost:profile.inkCost,
      subUsable:this.f4HumanSubActionOpen&&this.humanSub.canStartF4HumanSub(sub),
      special:f4SpecialName(weapon.id),probe:this.f4SpecialProbe,
      live:this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe?{
       mode:this.player.currentMode,canShoot:this.player.canShoot,
       weaponInputLocked:this.f4SpecialLocksNextWeaponInput(),
       weaponClass:weapon.weaponClass,dodgeCharges:this.stats.playerWeaponDodgeCharges,
       // Fixed-cost shooter and native dualie shots share the live payment gate.
       // Charge, dodge, contact and special actions keep their own costs.
       mainAffordable:weapon.weaponClass==='SHOOTER'||weapon.twinComets===true?
        this.resources.canAffordShotInk(weapon.inkCost):undefined,
       action:this.stats.playerWeaponAction,charge:this.stats.playerWeaponChargePercent,
       heldChargeStage:this.projectiles.f4HeldChargeStage,chargeReleasePending:this.projectiles.f4ChargeReleasePending,
       recovery:this.stats.playerInkRecoveryState}:undefined,
      turfLabel:this.f4ProvisionalTurfEnabled?this.f4FloorRegistrationNotice()||f4ProvisionalTurfLabel(this.ink.readF4ProvisionalTurf())||'暫定得点準備':'',
      controls:'WASD 移動 · Space ジャンプ · Shift イカ · 左クリック 射撃 · F サブ'+
       (this.f4ZipResearchEnabled&&weapon.id==='arc-blaster'?
        (this.player.f4ZipResearchStatus==='RETURNED'?' · 接地帰還完了':
         this.player.f4ZipResearchStatus==='HOLD'?' · 往復停止 · G で再試行':
         this.f4ZipResearchAimed?' · 壁を照準して G（研究往復）':
         ' · G 壁往復検証（開始地点から正面約10 m）'):
        this.f4SpecialProbe?' · G 単独検証':this.f4ProvisionalTurfEnabled?' · G スペシャル':'')};
    },
    readSpecial:()=>{
     if(this.f4ZipResearchEnabled&&this.projectiles.currentPlayerWeapon.id==='arc-blaster'){
      const active=this.player.f4ZipResearchActive;
      return {authorityComplete:false,executorReady:false,active,
       probeState:active?'ACTIVE':'AVAILABLE',probeControls:active?
        '物理往復実行中 · 原作フック適格性 HOLD':
        this.f4ZipResearchAimed?'接地して壁を照準 · G · 原作適格性 HOLD':'固定地点往復検証 · 原作適格性 HOLD'};
     }
     if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&this.f4Special){
      const actor={actorId:'human',lifeId:String(this.f4SpecialLife),team:Team.A as const,weapon:this.projectiles.currentPlayerWeapon.id};
      const view=this.f4Special.naturalPresentation(actor);
      if(actor.weapon==='arc-blaster'){
       const active=this.player.f4ZipNaturalActive;
       // HUD admission mirrors the actual natural ZIP input gate; wall geometry is still checked on G.
       const nextTick=this.roundClock.nextTick;
       return {...view,active,executorReady:this.f4WholeTrimeshInstalled&&this.ink.readF4ProvisionalTurf()?.status==='LIVE',
        ready:!active&&this.player.canShoot&&this.remainingSeconds>750/60&&
         this.f4Special.naturalZipReady(actor,nextTick),
        readyControls:'壁を照準して G 発動',
        probeControls:this.player.f4ZipNaturalCanFire?'左クリック 射撃 · F 再フック · G 帰還 · '+Math.ceil(this.player.f4ZipNaturalTicksLeft/60)+'秒':
         active?'ショクワンダー移動中':'壁を照準して G 発動'};
      }
      return {...view,executorReady:view.executorReady&&this.f4WholeTrimeshInstalled,
       ready:view.ready&&this.player.canShoot&&this.matchState==='PLAYING'&&!this.stopReason&&
        document.pointerLockElement===this.canvas};
     }
     return this.f4SpecialProbe&&this.f4Special?this.f4Special.actorPresentation({
      actorId:'human',lifeId:String(this.f4SpecialLife),team:Team.A,
      weapon:this.projectiles.currentPlayerWeapon.id
     }):null;
    }
   }):null;
  this.practiceHud=this.compactF4Hud??practiceHud;
  // A compact real-paint balance inside the normal full-round HUD.
  // B401 remains the only SOURCE owner-grid authority, never Turf scoring.
  this.sourcePracticeInkBalance=createSourcePracticeInkBalance(this.practiceHud.root);
  // B202: a real player-visible way to resume the existing frozen
  // Rapier/Recast/ink world, not a restart or fabricated native tick.
  const pauseOverlay=document.createElement('section');
  pauseOverlay.id='t21-f3-b202-real-pause';
  pauseOverlay.hidden=true;
  pauseOverlay.dataset.originalSourceOnly='true';
  pauseOverlay.dataset.officialWinner='NONE';
  pauseOverlay.dataset.sourceScoreable='0';
  pauseOverlay.setAttribute('role','dialog');
  pauseOverlay.setAttribute('aria-label','Source practice paused');
  pauseOverlay.style.cssText='position:fixed;left:50%;top:37%;'+
   'transform:translate(-50%,-50%);width:min(410px,calc(100vw - 32px));'+
   'z-index:45;box-sizing:border-box;padding:20px;pointer-events:none;'+
   'color:#edfff9;background:rgba(4,27,40,.96);text-align:center;'+
   'border:2px solid #82ebd6;border-radius:17px;'+
   'box-shadow:0 16px 60px #001b;font:700 12px/1.6 system-ui;display:none';
  const pauseTitle=document.createElement('div');
  pauseTitle.id='t21-f3-b242-round-focus-title';
  pauseTitle.textContent='PAUSED · REAL SOURCE WORLD';
  pauseTitle.style.cssText='font:850 17px/1.4 system-ui;color:#bdfff1';
  const pauseInfo=document.createElement('p');
  pauseInfo.id='t21-f3-b202-remaining';
  pauseInfo.style.cssText='color:#c9ebe8;margin:9px 0 12px';
  const f4ReadyStatus=document.createElement('p');
  f4ReadyStatus.id='t21-f4-ready-status';
  f4ReadyStatus.setAttribute('role','status');
  f4ReadyStatus.style.cssText='margin:8px 0;color:#ffd9ae;font:650 12px/1.5 system-ui';
  f4ReadyStatus.hidden=true;
  const resumeButton=document.createElement('button');
  resumeButton.id='t21-f3-b202-resume';
  resumeButton.type='button';
  resumeButton.textContent='RESUME THIS ROUND · SAME REAL WORLD';
  resumeButton.style.cssText='padding:12px;width:100%;border-radius:9px;'+
   'border:1px solid #bcffe9;background:#14604f;color:#edfff8;'+
   'font:850 12px/1.45 system-ui;cursor:pointer;pointer-events:auto';
  const f4LockRequest=new F4PointerLockRequest();
  const showF4LockRejection=()=>{
   if(document.pointerLockElement===this.canvas){
    if(!this.paused)return;
    document.exitPointerLock();
   }
   this.canvas.dataset.t21F4PointerLockRequest='REJECTED';
   // This is caller-facing recovery guidance, not a weaker input gate.
   this.f4PointerLockIssue='ブラウザがマウス操作を拒否しました。単独Chromeのゲーム画面を選択して再試行してください。';
   this.refreshF4ReadyStatus();
   this.refreshB25PaintRun();
  };
  const requestRoundPointerLock=()=>{
   if(this.stopReason||this.matchState==='TIME_UP'||
      this.f4LiveWorldPending()||this.f4InitialScorePending()||
      this.survey.snapshot().active||this.galleryIndex>=0||
      !(this.b203FullRound||
        this.resumeAfterRealPointerLock&&this.b25Run.snapshot().status==='RUNNING'))return;
   if(!this.f4ProvisionalTurfEnabled||this.f4SpecialProbe){
    void this.canvas.requestPointerLock();return;
   }
   if(!this.paused||document.pointerLockElement===this.canvas)return;
   f4LockRequest.begin(!document.hidden&&document.hasFocus(),
    ()=>this.canvas.requestPointerLock(),()=>{
     this.f4PointerLockIssue='';
     this.canvas.dataset.t21F4PointerLockRequest='REQUESTED';
     this.refreshF4ReadyStatus();
     this.refreshB25PaintRun();
    },showF4LockRejection);
  };
  if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe)
   this.camera.useSourcePointerLockGesture(requestRoundPointerLock,()=>
    !this.paused&&!this.stopReason&&this.matchState!=='TIME_UP'&&!document.hidden&&document.hasFocus());
  resumeButton.addEventListener('click',()=>{
   if(this.stopReason){
    // Exact source-fall STOP never resumes the old native physics.
    // The existing resume UI can only navigate to a wholly fresh world.
    const fresh=this.sourcePhysicalFallRecoveryHref();
    if(fresh){
     this.canvas.dataset.t21SourceFallButton='NEW_WORLD_OLD_STOP_PRESERVED';
     if(fresh===window.location.href)window.location.reload();
     else window.location.assign(fresh);
    }
    return;
   }
   requestRoundPointerLock();
  });
  // B378: Existing physical weapon profiles become playable in source
  // 180s only before first pointer lock; never disturb genuine B343's
  // immutable baseline shooter or the seven CPU loadouts.
  if(this.b203FullRound&&
     new URL(location.href).searchParams.get('t21W10B343')===null){
   const kitLabel=document.createElement('label');
   kitLabel.id='t21-f3-b378-native-practice-loadout';
   kitLabel.style.cssText='display:block;margin:10px 0;text-align:left;'+
    'color:#bff5e8;font:750 11px/1.5 system-ui;pointer-events:auto';
   kitLabel.textContent='PRACTICE WEAPON · experimental profiles (not original-certified)';
   const choose=document.createElement('select');
   choose.id='t21-f3-b378-weapon';
   choose.setAttribute('aria-label','Choose existing physical source practice weapon');
   choose.dataset.originalWeaponParametersCertified='false';
   choose.style.cssText='display:block;margin:5px 0 0;width:100%;'+
    'padding:8px 9px;border-radius:8px;border:1px solid #6bcbb8;'+
    'background:#0b3241;color:#e4fff8;font:700 12px system-ui;'+
    'pointer-events:auto;cursor:pointer';
   for(const id of WEAPON_ORDER){
    const option=document.createElement('option');
    option.value=id;
    const profile=weaponProfile(id);
    option.textContent=profile.classLabel+' · '+profile.displayName;
    choose.appendChild(option);
   }
   // B389: apply only a legal existing B378 kit in a fresh STAGING
   // world. This changes no CPU, stage, native tick, paint or clock.
   choose.dataset.b389NativeReplayKit=this.applySourceBootReplayKit(location.href)?
    'VERIFIED_PREGAME_SELECTION':'NONE';
   choose.value=this.projectiles.currentPlayerWeapon.id;
   choose.addEventListener('change',()=>{
    const approved=eligibleB378SourcePracticeWeapon({
     requestedId:choose.value,fullSource180Seconds:this.b203FullRound,
     firstPointerAlreadyLocked:this.b203EverLockedRealPointer,
     realPointerLocked:document.pointerLockElement===this.canvas,
     matchState:this.matchState,stopReason:this.stopReason,
     sourceShooterBenchmark:
      new URL(location.href).searchParams.get('t21W10B343')!==null
    });
    if(approved){
     this.projectiles.setPlayerWeapon(approved);
     this.cpu.setF4ContactPracticeLoadout(Boolean(this.projectiles.currentPlayerWeapon.contactWeapon),
      Boolean(this.projectiles.currentPlayerWeapon.canopy));
     // Show the chosen EXISTING real sub kit immediately, not the default
     // pulse bomb stale label until the next actual physical F throw.
     this.stats.playerSubWeaponName=subWeaponProfile(this.sourceWeaponKit(approved).sub).displayName;
     // Source-only menu return must remember the CURRENT READY kit.
     // Store no actors, CPU, physics, clock, painting, or scoring data.
     if(sourcePlayPortalReturnUrl(window.location.href)&&
        !new URLSearchParams(window.location.search).has('t21QaInput')){
      try{sourcePlayStoreWeaponSelection(window.localStorage,approved);}
      catch{/* Storage is optional; actual native kit stays selected. */}
     }
     this.refresh();
    }else choose.value=this.projectiles.currentPlayerWeapon.id;
   });
   kitLabel.appendChild(choose);
   pauseOverlay.appendChild(kitLabel);
  }
  const pauseHint=document.createElement('div');
  pauseHint.textContent='Esc/P pauses · click game view also resumes · NO OFFICIAL TURF RESULT';
  pauseHint.style.cssText='margin-top:9px;color:#b9d9e4;font:600 10px/1.5 system-ui';
  pauseOverlay.append(pauseTitle,pauseInfo,f4ReadyStatus,resumeButton,pauseHint);
  if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&
     new URLSearchParams(window.location.search).get('t21QaInput')!=='deterministic'){
   this.f4PauseCameraOptions=createF4PauseCameraOptions(document,this.camera,()=>
    this.paused&&!this.stopReason&&this.matchState!=='TIME_UP'&&
    !pauseOverlay.hidden&&document.pointerLockElement===null);
   pauseOverlay.appendChild(this.f4PauseCameraOptions.root);
  }
  if(this.nativeLiveSourcePrestart||this.f4WholeTrimeshRequested){
   this.b21QualityButton.style.cssText='width:100%;margin-top:8px;'+
    'padding:8px;border:1px solid #75cbd9;border-radius:8px;'+
    'background:#17394d;color:#edfff8;font:inherit;pointer-events:auto';
   pauseOverlay.appendChild(this.b21QualityButton);
  }
  // The original STOP overlay now saves its FIRST causal witness in one
  // local user click. No new HUD, automatic upload, gameplay restart,
  // source authority or diagnostic tick is created.
  if(this.b203FullRound){
   const stopSave=document.createElement('button');
   stopSave.id='t21-f3-first-native-stop-save';
   stopSave.type='button';stopSave.hidden=true;
   stopSave.textContent='SAVE FIRST SAFE STOP DETAILS · LOCAL JSON';
   stopSave.style.cssText='display:none;width:100%;margin-top:8px;'+
    'padding:10px;border-radius:8px;border:1px solid #eebc79;'+
    'background:#513820;color:#fff0d4;font:750 11px system-ui;'+
    'cursor:pointer;pointer-events:auto';
   stopSave.addEventListener('click',()=>{
    if(!this.paused||!this.stopReason||!this.firstNativeStopReceipt||
       document.pointerLockElement===this.canvas)return;
    const evidence=this.firstNativeStopReceipt;
    const file=new Blob([JSON.stringify(evidence,null,2)+'\\n'],
     {type:'application/json'});
    const href=URL.createObjectURL(file);
    const link=document.createElement('a');
    link.href=href;
    link.download='T21_FIRST_NATIVE_SAFE_STOP_TICK_'+
     String(evidence.tick??'UNKNOWN')+'.json';
    link.style.display='none';
    document.body.appendChild(link);link.click();link.remove();
    window.setTimeout(()=>URL.revokeObjectURL(href),15000);
   });
   pauseOverlay.insertBefore(stopSave,pauseHint);
  }
  // The actual READY/PAUSE dialog is visible in PLAYER view (F8 not needed).
  // Real user choice on the current SOURCE world; never changes the 60Hz clock.
  if(this.b203FullRound){
   const clear=document.createElement('button');
   clear.id='t21-f3-b399-ready-toggle';
   clear.type='button';
   clear.dataset.sourceOnly='true';
   clear.dataset.productionAuthorized='false';
   clear.textContent='CAMERA AIM CLEARANCE: '+
     (this.b399ClearSightEnabled?'ON':'OFF')+
     ' · VISUAL ONLY / ART HOLD';
   clear.dataset.t21B399Enabled=String(this.b399ClearSightEnabled);
   clear.style.cssText='display:block;width:100%;margin:8px 0;'+
    'padding:9px;border:1px solid #7db8c9;border-radius:8px;'+
    'background:#173c53;color:#e5f8ff;cursor:pointer;'+
    'pointer-events:auto;font:700 11px system-ui';
   clear.addEventListener('click',()=>{
    if(!this.paused||document.pointerLockElement===this.canvas||
       this.stopReason||this.matchState==='TIME_UP')return;
    this.b399SetEnabled(!this.b399ClearSightEnabled);
   });
   pauseOverlay.insertBefore(clear,resumeButton);
  }
  // SOURCE F3/F5 playable flow: expose ALREADY AUTHENTIC A1 cooperation
  // in the normal READY dialog. The older QA-panel switch is not visible
  // from PLAYER view. Only a user click boots a FRESH original world
  // through the already source-gated B193 URL; no state/actor writes.
  if(b245SourceFullRoundA1Choice(b31Params)){
   const allyChoice=document.createElement('button');
   allyChoice.id='t21-f3-ready-real-a1-coop';
   allyChoice.type='button';
   allyChoice.textContent=b193Coop?
    'EXIT A1 CO-OP · NEW SOLO SOURCE WORLD':
    'PLAY WITH REAL ALLY A1 · NEW SOURCE WORLD';
   allyChoice.dataset.originalSourceOnly='true';
   allyChoice.dataset.scoreable='0';
   allyChoice.dataset.actorTeleports='0';
   allyChoice.dataset.productionAuthorized='false';
   allyChoice.style.cssText='display:block;width:100%;margin:8px 0;'+
    'padding:10px;border-radius:8px;border:1px solid #70d6b2;'+
    'background:#174c48;color:#e3fff0;cursor:pointer;'+
    'pointer-events:auto;font:800 11px/1.45 system-ui';
   allyChoice.addEventListener('click',()=>{
    if(document.pointerLockElement===this.canvas||
       this.matchState==='TIME_UP'||this.stopReason||
       (this.matchState==='PLAYING'&&!this.paused)||
       this.survey.snapshot().active||this.galleryIndex>=0||
       ['ARMED','RUNNING'].includes(this.b25Run.snapshot().status))
      return;
    allyChoice.disabled=true;
    // B193 generates a new clean Stage/Recast/Rapier session and
    // explicitly strips incompatible B384 opponent-combat parameters.
    window.location.assign(sourceFreshSelectedModeHref(
     window.location.href,this.projectiles.currentPlayerWeapon.id,
     b193Coop?'combat':'coop')??sourceCoopNavigationUrl(
     window.location.href,!b193Coop));
   });
   pauseOverlay.insertBefore(allyChoice,resumeButton);
  }
  // Actual user-initiated clean restart in ALL FOUR canonical SOURCE modes.
  // Keep the selected real human kit, never reset live CPU/paint/clock.
  if(this.b203FullRound&&sourceCanonicalPlayableMode(window.location.href)!==null){
   const replay=document.createElement('button');
   replay.id='t21-f3-b389-new-source-round';
   replay.type='button';replay.hidden=true;replay.disabled=true;
   replay.dataset.originalScoreable='0';
   replay.textContent='RESTART SAME SOURCE MODE · SAME WEAPON · FRESH WORLD';
   replay.style.cssText='display:none;width:100%;margin-top:10px;'+
    'padding:10px;border-radius:8px;background:#19394a;'+
    'border:1px solid #59aecd;color:#deffff;'+
    'font:800 11px system-ui;cursor:pointer;pointer-events:auto';
   replay.addEventListener('click',()=>{
    if(this.survey.snapshot().active||this.galleryIndex>=0)return;
    const url=sourcePausedFreshRoundHref({
     href:window.location.href,weaponId:this.projectiles.currentPlayerWeapon.id,
     matchState:this.matchState,paused:this.paused,
     everLockedRealPointer:this.b203EverLockedRealPointer,
     pointerLocked:document.pointerLockElement===this.canvas,
     stopped:!!this.stopReason,originalSolids:this.rawStage.solids.length,
     originalPaint:this.rawStage.paintSurfaces.length,
     originalLinks:this.rawStage.navigationLinks?.length??0,
     scoreable:this.b45SourceSurfaces.filter(s=>s.isScoreable).length
    });
    if(!url)return;
    replay.disabled=true;
    if(url===window.location.href)window.location.reload();
    else window.location.assign(url);
   });
   pauseOverlay.appendChild(replay);
  }
  // Switching real SOURCE mode starts a completely new physics world.
  // Actor/CPU positions, score, game clock, stage never mutated here.
  const sourceModeMenu=this.b203FullRound?
   sourcePlayPortalReturnUrl(window.location.href):null;
  if(sourceModeMenu){
   const menu=document.createElement('button');
   menu.id='t21-f3-source-mode-menu-ready';
   menu.type='button';
   menu.textContent='CHOOSE SOURCE GAME MODE · NEW ROUND';
   menu.dataset.originalSourceOnly='true';
   menu.dataset.scoreable='0';
   menu.dataset.actorRelocations='0';
   menu.dataset.productionAuthorized='false';
   menu.style.cssText='display:block;width:100%;margin-top:10px;'+
    'padding:10px;border-radius:8px;background:#123047;'+
    'border:1px solid #83ccdb;color:#e2fdff;'+
    'font:800 11px/1.4 system-ui;cursor:pointer;pointer-events:auto';
   menu.addEventListener('click',()=>{
    if(this.survey.snapshot().active||this.galleryIndex>=0)return;
    if(this.stopReason){
     // The stopped world stays frozen. A user click only goes to the
     // already-existing clean SOURCE launcher; no in-place physics reset.
     const safe=sourceStoppedWorldMenuHref({
      href:window.location.href,stopReason:this.stopReason,
      paused:this.paused,
      pointerLocked:document.pointerLockElement===this.canvas,
      matchState:this.matchState,originalSolids:this.rawStage.solids.length,
      originalPaint:this.rawStage.paintSurfaces.length,
      originalLinks:this.rawStage.navigationLinks?.length??0,
      scoreable:this.b45SourceSurfaces.filter(s=>s.isScoreable).length
     });
     if(!safe)return;
     menu.disabled=true;window.location.assign(safe);return;
    }
    if(document.pointerLockElement===this.canvas||
       this.matchState==='TIME_UP'||
       this.matchState==='PLAYING'&&!this.paused)return;
    menu.disabled=true;window.location.assign(sourceModeMenu);
   });
   pauseOverlay.appendChild(menu);
  }
  if(this.f4WholeTrimeshRequested&&this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe)
   keepF4RoundActionVisible(pauseOverlay,resumeButton);
  ui.appendChild(pauseOverlay);
  this.b202PauseOverlay=pauseOverlay;
  // B167 genuine opponent awareness, always read-only and scoreless.
  const combatNotice=document.createElement('aside');
  combatNotice.id='t21-f3-b167-combat-cue';
  combatNotice.setAttribute('aria-label','Original physical opponent contact cue');
  combatNotice.dataset.productionAuthority='NONE';
  combatNotice.dataset.originalScoreable='0';
  combatNotice.dataset.originalCrossMapPathCertified='false';
  combatNotice.style.cssText='position:fixed;top:104px;left:50%;'+
   'transform:translateX(-50%);z-index:38;pointer-events:none;'+
   'max-width:min(440px,94vw);box-sizing:border-box;padding:6px 12px;'+
   'border-radius:10px;background:rgba(5,18,33,.84);'+
   'border:1px solid rgba(255,159,195,.56);color:#ffe4ee;'+
   'font:750 11px/1.45 system-ui;text-align:center;'+
   'box-shadow:0 8px 22px #0019';
  combatNotice.hidden=true;ui.appendChild(combatNotice);
  this.b167CombatNotice=combatNotice;
  // B368 is a single small PLAYER information row showing native physical
  // CPU proximity only. No HUD element grants a new path or hit.
  if(b192HumanCombatEnabled&&this.b203FullRound&&
     (b31Params.get('t21W10B368')==='physicalEnemyFrontier'||
      this.b384Circuit)){
   const front=document.createElement('aside');
   front.id='t21-f3-b368-real-enemy-frontier';
   front.hidden=true;
   front.dataset.sourceScoreable='0';
   front.dataset.crossTeamRouteCertified='false';
   front.dataset.actualEncounterCertified='false';
   front.dataset.projectileHitCertified='false';
   front.dataset.actorRelocations='0';
   front.dataset.gameplayWrites='0';
   front.setAttribute('aria-live','off');
   front.style.cssText='position:fixed;left:14px;bottom:84px;'+
    'z-index:37;pointer-events:none;width:min(278px,calc(100vw - 28px));'+
    'box-sizing:border-box;padding:7px 10px;'+
    'border:1px solid #5a9bba;border-radius:8px;'+
    'background:rgba(4,28,40,.93);color:#d9f4ff;'+
    'font:700 10px/1.4 system-ui;font-variant-numeric:tabular-nums';
   ui.appendChild(front);this.b368EnemyFrontierHud=front;
  }else this.b368EnemyFrontierHud=null;
  // B243 real full-round reticle. Never implies projectile hits or
  // a certified path to an opponent; the existing hit HUD remains authoritative.
  const aimLine=document.createElement('div');
  aimLine.id='t21-f3-b243-source-aim-line';
  aimLine.hidden=true;aimLine.dataset.realSourceOnly='true';
  aimLine.dataset.projectileHitCertified='false';
  aimLine.dataset.enemyContactCertified='false';
  aimLine.dataset.originalScoreable='0';
  aimLine.style.cssText=
   'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);'+
   'z-index:11;pointer-events:none;text-align:center;color:#d8e5ed';
  const aimCross=document.createElement('span');
  aimCross.textContent='+';
  aimCross.setAttribute('aria-hidden','true');
  aimCross.style.cssText='display:block;font:900 22px/20px system-ui;'+
   'text-shadow:0 1px 5px #001a';
  // The dedicated F4 reticle owns the center glyph. Keep the aim caption
  // in its existing position without drawing a plus over HIT/SPLAT.
  if(this.f4ResearchMode&&this.b203FullRound)aimCross.style.visibility='hidden';
  const aimLabel=document.createElement('span');
  aimLabel.id='t21-f3-b243-source-aim-caption';
  aimLabel.style.cssText='position:absolute;left:50%;top:99px;'+
   'transform:translateX(-50%);white-space:nowrap;'+
   'padding:4px 8px;border-radius:7px;border:1px solid #6b8798;'+
   'background:rgba(4,21,35,.85);font:800 10px/1.4 system-ui;'+
   'letter-spacing:.3px';
  aimLine.append(aimCross,aimLabel);ui.appendChild(aimLine);
  this.b243AimLineNotice=aimLine;
  const dropNotice=document.createElement('aside');
  dropNotice.id='t21-f3-b183-real-first-drop';
  dropNotice.dataset.originalSourceOnly='true';
  dropNotice.dataset.scoreablePromotions='0';
  dropNotice.dataset.crossTeamRouteCertified='false';
  dropNotice.dataset.officialWinner='NONE';
  dropNotice.setAttribute('role','status');
  dropNotice.style.cssText='position:fixed;right:16px;bottom:100px;'+
   'max-width:min(325px,calc(100vw - 32px));z-index:36;'+
   'pointer-events:none;padding:10px 14px;'+
   'border-radius:11px;border:1px solid #59d3e0;'+
   'background:rgba(5,26,39,.91);color:#defaff;'+
   'font:750 12px/1.5 system-ui;box-shadow:0 12px 32px #0019';
  dropNotice.hidden=!this.b183DropPlayEnabled;
  dropNotice.style.whiteSpace='pre-line';
  dropNotice.textContent='NATIVE SOURCE DESCENT · Wait for PLAYING, then descend from genuine upper source floor to original lower floor · UNSCORED';
  ui.appendChild(dropNotice);
  this.b183DropNotice=dropNotice;
  // Actual native teammate orientation for explicitly opted-in gameplay.
  if(this.canvas.dataset.t21B137AllyRally==='ORIGINAL_GROUNDED_ALLY_EXPERIMENT'){
   const indicator=document.createElement('div');
   indicator.id='t21-f3-b141-real-ally';
   indicator.dataset.t21B141PhysicalOnly='REAL_RAPIER_AND_KCC';
   indicator.dataset.t21B141Scoreable='0';
   indicator.dataset.t21B141CertifiedRoute='false';
   indicator.setAttribute('role','status');
   // Move physical A1 status off the actual player reticle and muzzle line.
   indicator.style.cssText='position:fixed;left:16px;bottom:78px;'+
    'z-index:12;pointer-events:none;'+
    'max-width:min(370px,calc(100vw - 32px));padding:7px 11px;'+
    'border-radius:9px;border:1px solid #5fdfdb88;'+
    'background:rgba(4,29,40,.87);color:#e5fcff;'+
    'font:700 11px/1.4 system-ui;text-align:left;overflow-wrap:anywhere';
   // B483: left-side practice occupies the lower-left; show the
   // actual A1 order/status above it rather than obscuring the player.
   if(b483FrontlineA1){
    indicator.style.top='104px';
    indicator.style.bottom='auto';
    indicator.style.left='14px';
    indicator.dataset.t21B483RealAllyStatus='REAL_SOURCE_COMMAND_ONLY';
   }
   indicator.hidden=true;
   ui.appendChild(indicator);
   this.b141RealAllyIndicator=indicator;
  }
  this.b129EdgeCoach=createF3OriginalRaisedEdgeCoach(ui,world=>{
   const camera=this.playerCameraEntity.camera;
   const device=this.app.graphicsDevice;
   if(!camera||device.width<=0||device.height<=0)return null;
   const worldPoint=new Vec3(world[0],world[1]+.12,world[2]);
   const p=camera.worldToScreen(worldPoint);
   // PlayCanvas 2.22.1 returns CSS pixels already (clientRect), not the
   // graphics device's physical pixel resolution. Avoid DPR double scaling.
   // WorldToScreen.z is clip depth, NOT a camera-front/behind flag.
   const viewZ=camera.viewMatrix.transformPoint(worldPoint).z;
   const bounds=this.canvas.getBoundingClientRect();
   return b130EdgeCanvasToViewport(bounds,p,viewZ,
    {width:window.innerWidth,height:window.innerHeight});
  });
  this.b209RampEdgeCoach=createB209OriginalRampEdgeCoach(ui);
  if(this.b112GroundEnabled||this.nativeLiveSourcePrestart){
   const warning=document.createElement('div');
   warning.id='t21-f3-b113-ground-warning';
   warning.hidden=true;
   warning.style.cssText='position:fixed;left:50%;bottom:76px;'+
    'transform:translateX(-50%);z-index:44;pointer-events:none;'+
    'max-width:min(440px,calc(100vw - 36px));'+
    'padding:10px 14px;border-radius:10px;border:1px solid #ffc07f;'+
    'background:rgba(56,28,17,.93);color:#fff4dd;text-align:center;'+
    'font:800 11px/1.4 system-ui;box-shadow:0 10px 30px #0009;'+
    'display:none';
   warning.setAttribute('role','status');
   warning.textContent='POSSIBLE UNSUPPORTED DESCENT · Esc → SAVE FLOOR TRACE (QA)';
   ui.appendChild(warning);
   this.b113FloorWarning=warning;
  }
  // B58: native session telemetry, not a fabricated Turf scoreboard.
  // Activity and end screen are read from the same 60Hz F3 snapshot.
  this.b58SessionBoard=createF3SourceSessionBoard(
   ui,()=>this.restart(),()=>this.saveW10B62NativeEvidence());
  if(sourceModeMenu){
   const endMenu=document.createElement('button');
   endMenu.id='t21-f3-source-mode-menu-after-match';
   endMenu.type='button';
   endMenu.textContent='CHANGE SOURCE GAME MODE · BACK TO MENU';
   endMenu.dataset.originalSourceOnly='true';
   endMenu.dataset.scoreable='0';
   endMenu.dataset.officialWinner='NONE';
   endMenu.dataset.actorRelocations='0';
   endMenu.style.cssText='display:block;width:100%;margin-top:9px;'+
    'padding:12px;border-radius:9px;background:#17394d;'+
    'color:#e5faff;border:1px solid #75cbd9;cursor:pointer;'+
    'font:800 12px system-ui';
   endMenu.addEventListener('click',()=>this.leaveFinishedSourceForMenu());
   this.b58SessionBoard.finish.querySelector('#t21-f3-b59-restart')
    ?.parentElement?.appendChild(endMenu);
  }
  if(b423UseRealSourceWorldReplay(
    new URLSearchParams(window.location.search),'TIME_UP')){
   const restart=this.b58SessionBoard.finish
    .querySelector<HTMLButtonElement>('#t21-f3-b59-restart');
   if(restart){
    restart.textContent='REPLAY REAL A1 CO-OP · NEW SOURCE WORLD';
    restart.dataset.t21B423FreshSourceWorld='true';
    restart.dataset.officialWinner='NONE';
   }
  }
  if(this.b384Circuit||this.f4WholeTrimeshRequested){
   const text=this.f4WholeTrimeshRequested?
    'REPLAY F4 · SAME WEAPON (R)':'REPLAY SAME WEAPON · NEW ORIGINAL-SOURCE 180s WORLD';
   const a=this.b58SessionBoard.root.querySelector<HTMLButtonElement>(
    '#t21-f3-b58-restart');
   const b=this.b58SessionBoard.finish.querySelector<HTMLButtonElement>(
    '#t21-f3-b59-restart');
   if(a)a.textContent=text;
   if(b)b.textContent=text;
  }
  // B205: genuine user-selected full 180s clock and native life activity.
  const round=this.b203FullRound?document.createElement('aside'):null;
  this.b205RoundClock=round;
  this.b211Roster=b192HumanCombatEnabled&&this.b203FullRound?
   createB211RealBattleRoster(ui):null;
  if(b192HumanCombatEnabled&&this.b203FullRound&&
     (b31Params.get('t21W10B367')==='realCpuLifecycle'||
      this.b384Circuit||b473NativeLifeReadout)){
   const n=document.createElement('aside');
   n.id='t21-f3-b367-real-cpu-lifecycle';
   n.hidden=true;
   n.dataset.originalScoreable='0';
   n.dataset.nativeEnemyRouteCertified='false';
   n.dataset.gameplayWrites='0';
   n.style.cssText='position:fixed;top:158px;left:50%;'+
    'transform:translateX(-50%);z-index:39;pointer-events:none;'+
    'max-width:min(340px,calc(100vw - 24px));padding:7px 10px;'+
    'background:rgba(3,28,42,.91);border:1px solid #5a9b9b;'+
    'border-radius:8px;color:#c8fff0;'+
    'font:800 11px/1.4 system-ui;text-align:center';
   ui.appendChild(n);this.b367CombatNotice=n;
  }else this.b367CombatNotice=null;
  // B286: small genuine source team-state HUD in PLAYER presentation only.
  // QA/deterministic modes continue to use the full B211 evidence panel.
  this.b286CompactTeam=this.b211Roster&&
   new URL(location.href).searchParams.get('t21QaInput')!=='deterministic'?
   createB286CompactSourceTeam(ui):null;
  if(round){
   round.id='t21-f3-b205-real-round';
   round.dataset.originalSourceOnly='true';
   round.dataset.officialWinner='NONE';
   round.dataset.scoreable='0';
   round.style.cssText='position:fixed;right:14px;top:14px;z-index:37;'+
    'width:210px;max-width:calc(100vw - 28px);box-sizing:border-box;'+
    'padding:10px 12px;border:1px solid #68d9dd;border-radius:12px;'+
    'background:rgba(4,26,39,.92);color:#e9fff9;text-align:right;'+
    'pointer-events:none;font:700 11px/1.5 system-ui;';
   round.setAttribute('aria-label','Real 180 second source round activity, not a Turf score');
   ui.appendChild(round);
  }
  // B160: visible seven actual original CPU ink contributors on existing
  // unscored local practice UI, with no team winner or gameplay writes.
  this.b160CpuInkActivityView=createB160SourceCpuActivityView(
   ui,this.b58SessionBoard.finish);
  // B70: only normal F3 preview. Persist only after the owner's button
  // click and real B62 completion; source QA/production never get storage.
  if(b69){
   this.b70OwnerComparison=createB70OwnerAimComparisonUI(
    this.b58SessionBoard.finish,b69.mode,()=>this.snapshot(),
    ()=>this.b62NativeEvidence.report()!==null);
  }
  const challenge=document.createElement('section');
  challenge.id='t21-f3-b25-paint-run';
  challenge.dataset.sourceOnly='true';
  challenge.dataset.scoreable='0';
  challenge.dataset.productionAuthority='NONE';
  challenge.style.cssText='position:fixed;bottom:18px;right:16px;z-index:39;'+
   'box-sizing:border-box;width:min(256px,calc(100vw - 32px));'+
   'background:linear-gradient(145deg,rgba(6,29,42,.94),rgba(10,39,55,.94));'+
   'border:1px solid rgba(95,232,245,.48);border-radius:12px;'+
   'padding:10px 12px;box-shadow:0 10px 30px #0009;'+
   'color:#edfcff;font:600 11px/1.4 system-ui,sans-serif';
  this.b25RunCard=challenge;
  challenge.dataset.t21B53SourceObjectives='REAL_HUMAN_INK_AND_RAPIER_GROUND';
  challenge.dataset.t21B161AllySyncAvailable=
   this.canvas.dataset.t21B150AllyInk==='SOURCE_ONLY_OPT_IN'&&
   this.canvas.dataset.t21B137AllyRally===
    'ORIGINAL_GROUNDED_ALLY_EXPERIMENT'?'true':'false';
  challenge.dataset.t21B161OfficialWinner='NONE';
  challenge.dataset.t21B193CoopActive=String(b193Coop);
  challenge.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:5px">'+
   '<strong style="letter-spacing:.9px;color:#93f3ee">'+
    (b193Coop?'REAL A1 COOPERATIVE PLAY':'SOURCE PAINT RUN')+'</strong>'+
   '<small style="color:#ffcb9d;font-size:9px">PRACTICE · UNSCORED</small></div>'+
   '<div id="t21-f3-b55-record" role="status" style="font:700 10px/1.5 system-ui;'+
    'color:#ffe2a2;margin:8px 0 2px">SESSION BEST · NO CLEAR YET</div>'+
   '<button id="t21-f3-b56-variant" type="button" style="width:100%;'+
    'font:700 10px system-ui;background:#173c4c;color:#c9f9fc;'+
    'border:1px solid #58c6d1;border-radius:6px;padding:5px;'+
    'margin:5px 0;cursor:pointer">NEXT RUN · CLASSIC</button>'+
   '<div id="t21-f3-b56-route" style="display:none;color:#ffc98f;'+
    'font:700 10px/1.5 system-ui;margin:5px 0"></div>'+
   '<div id="t21-f3-b57-relay" style="display:none;border:1px solid #2e7483;'+
    'border-radius:8px;padding:7px;margin:6px 0;background:#092735">'+
    '<div id="t21-f3-b57-phase" style="color:#ffc88c;font:800 11px/1.5 system-ui">LEG 1 / 3</div>'+
    '<div style="height:6px;background:#ffffff20;border-radius:8px;'+
     'overflow:hidden;margin:5px 0 4px">'+
     '<div id="t21-f3-b57-paint-bar" style="width:0%;height:100%;background:#ffb66b"></div></div>'+
    '<div id="t21-f3-b57-count" style="font:700 10px system-ui;color:#edfcff">0 / 60 NEW CELLS</div>'+
    '</div>'+
   '<div id="t21-f3-b161-ally" style="display:none;padding:6px 7px;'+
    'margin:5px 0;border:1px solid #53a8aa;border-radius:7px;'+
    'color:#aaf3dd;font:700 10px/1.5 system-ui">'+
    '<strong id="t21-f3-b165-heading">A1 COOPERATIVE SOURCE INK</strong>'+
    '<div id="t21-f3-b165-status" role="status" aria-live="polite" '+
     'style="margin:4px 0;color:#f5d5a4">Start to earn real human + A1 ink</div>'+
    '<div style="display:flex;justify-content:space-between;gap:4px">'+
     '<span>REAL A1 SOURCE IMPACT</span>'+
     '<strong id="t21-f3-b165-ink-label">0 / 30</strong></div>'+
    '<div style="height:7px;background:#ffffff20;border-radius:7px;'+
     'overflow:hidden;margin:4px 0 6px">'+
     '<div id="t21-f3-b165-ink-bar" style="width:0%;height:100%;'+
     'background:#72e9a6"></div></div>'+
    '<div id="t21-f3-b165-impacts">0 genuine A1 impact events · UNSCORED</div>'+
    '<div id="t21-f3-b166-tactics" role="status" aria-live="off" '+
     'style="border-top:1px solid #ffffff28;margin-top:7px;'+
     'padding-top:6px;color:#d4f4ee;font:600 10px/1.5 system-ui">'+
     'A1 true native rendezvous · pending actual foot positions</div>'+
    '</div>'+
   '<div id="t21-f3-b25-progress" style="white-space:pre-line;color:#d4edf2;margin:8px 0">'+
   'Paint 180 real cells and travel 12 m on original floor in 60 sim seconds.</div>'+
   '<div id="t21-f3-b53-objectives" style="display:none;margin:9px 0 8px">'+
    '<div style="display:flex;justify-content:space-between"><span>REAL PAINT</span>'+
    '<strong id="t21-f3-b53-paint-label">0 / 180</strong></div>'+
    '<div style="height:7px;background:#ffffff23;border-radius:8px;overflow:hidden;margin:3px 0 9px">'+
     '<div id="t21-f3-b53-paint-bar" style="width:0%;height:100%;background:#4ae2e9"></div></div>'+
    '<div style="display:flex;justify-content:space-between"><span>GROUNDED MOVE</span>'+
    '<strong id="t21-f3-b53-ground-label">0 / 12 m</strong></div>'+
    '<div style="height:7px;background:#ffffff23;border-radius:8px;overflow:hidden;margin:3px 0 7px">'+
     '<div id="t21-f3-b53-ground-bar" style="width:0%;height:100%;background:#f4a0c8"></div></div>'+
    '<div id="t21-f3-b53-next" style="color:#ffdc9a;font-size:10px">NEXT · PAINT</div>'+
   '</div>'+
   '<button id="t21-f3-b25-start" type="button" style="width:100%;'+
   'font:800 11px system-ui;background:#49d6df;color:#092231;'+
   'border:0;border-radius:7px;padding:8px;cursor:pointer">'+
   (b193Coop?'START REAL A1 CO-OP':'START PAINT RUN')+'</button>';
  ui.appendChild(challenge);
  // B168: a real native 60Hz objective CLEAR appears immediately,
  // without waiting for slow WebGL frame cadence.
  const clearToast=document.createElement('div');
  clearToast.id='t21-f3-b168-real-practice-clear';
  clearToast.setAttribute('role','status');
  clearToast.setAttribute('aria-live','polite');
  clearToast.dataset.sourceOnly='true';
  clearToast.dataset.officialTurfWinner='NONE';
  clearToast.dataset.sourceScoreable='0';
  clearToast.style.cssText='position:fixed;left:50%;bottom:14%;'+
   'transform:translateX(-50%);z-index:37;pointer-events:none;'+
   'max-width:min(520px,92vw);padding:12px 19px;'+
   'border-radius:15px;background:rgba(5,42,49,.94);'+
   'border:2px solid #77f5d0;color:#dffff5;'+
   'text-shadow:0 1px 6px #002;font:850 14px/1.6 system-ui;'+
   'text-align:center;box-shadow:0 14px 40px #001a';
  clearToast.hidden=true;
  ui.appendChild(clearToast);
  this.b168PracticeClearToast=clearToast;
  this.b195CoopHud=b193Coop?this.createB195CoopHud(ui):null;
  this.b25RunButton=challenge.querySelector('#t21-f3-b25-start') as HTMLButtonElement;
  this.b25RunProgress=challenge.querySelector('#t21-f3-b25-progress') as HTMLElement;
  challenge.querySelector<HTMLButtonElement>('#t21-f3-b56-variant')!
   .addEventListener('click',()=>{
    const state=this.b25Run.snapshot().status;
    // A dedicated co-op world always runs a genuine ALLY_SYNC mission;
    // changing to CLASSIC would lose the actual A1 objective silently.
    if(b193Coop||this.canvas.dataset.t21B475RealFrontlineReady===
       'ACTUAL_SOURCE_CLASSIC_PREARM'||
       state==='ARMED'||state==='RUNNING')return;
    const genuineAllyPracticeAvailable=
     this.canvas.dataset.t21B150AllyInk==='SOURCE_ONLY_OPT_IN'&&
     this.canvas.dataset.t21B137AllyRally===
      'ORIGINAL_GROUNDED_ALLY_EXPERIMENT';
    this.b56NextVariant=this.b56NextVariant==='CLASSIC'?'SWITCHBACK':
     this.b56NextVariant==='SWITCHBACK'?'PAINT_RELAY':
     this.b56NextVariant==='PAINT_RELAY'?'SOURCE_SWEEP':
     this.b56NextVariant==='SOURCE_SWEEP'&&genuineAllyPracticeAvailable?
      'ALLY_SYNC':'CLASSIC';
    this.refreshB25PaintRun();
   });
  this.b25RunButton.addEventListener('click',()=>{
   // B197: genuine full world restart for co-op terminal states ONLY.
   // The old B25 local retry is not a physical reset after a one-way drop.
   const replay=b197CoopReplayDecision({
    originalSourceCoop:b193Coop,
    practiceStatus:this.b25Run.snapshot().status,
    sessionEnded:this.matchState==='TIME_UP',
    nativeStopped:!!this.stopReason
   });
   if(replay.replay){
    if(!this.requestFreshSourceCoopReplay())
     this.b25RunProgress.textContent='Press ESC and close gallery/survey before replay.';
    return;
   }
   const permittedReadyCoopArm=sourceOriginalCoopCanArmAtReady({
    fullRound:this.b203FullRound,originalCoop:b193Coop,
    paused:this.paused,everLockedRealPointer:this.b203EverLockedRealPointer,
    nativeTick:this.clock.tick,matchState:this.matchState,
    practiceStatus:this.b25Run.snapshot().status,stopReason:this.stopReason
   });
   const permittedReadyFrontline=b475MayArmRealSourceFrontlineReady(
    b31Params,{
     stage:[this.rawStage.solids.length,
      this.rawStage.paintSurfaces.length,
      this.rawStage.navigationLinks?.length??0,
      this.rawStage.paintSurfaces.filter(s=>
       (s.flags&SurfaceFlags.Scoreable)!==0).length],
     nativeTick:this.clock.tick,paused:this.paused,
     fullRound:this.b203FullRound,
     everLockedPointer:this.b203EverLockedRealPointer,
     pointerLocked:document.pointerLockElement===this.canvas,
     matchState:this.matchState,practiceStatus:this.b25Run.snapshot().status,
     variant:this.b56NextVariant,stopReason:this.stopReason
    });
   // Real canonical SOURCE combat/circuit may arm a local challenge at
   // genuine fresh READY before the same 180-second round begins.
   // This neither starts a match nor changes its clock, actors or ink.
   const permittedReadyCanonicalArm=this.b203FullRound&&
    !b193Coop&&!permittedReadyFrontline&&this.paused&&
    !this.b203EverLockedRealPointer&&this.clock.tick===0&&
    this.matchState==='STAGING'&&this.b25Run.snapshot().status==='IDLE'&&
    !this.stopReason&&
    ['combat','circuit'].includes(sourceCanonicalPlayableMode(location.href)??'');
   const permittedPausedArm=sourceFullRoundCanArmWhilePaused({
    enabled:this.b203FullRound,paused:this.paused,
    awaitingPointerRelock:this.resumeAfterRealPointerLock,
    realPointerPreviouslyLocked:this.b203EverLockedRealPointer,
    matchState:this.matchState,
    practiceStatus:this.b25Run.snapshot().status,
    stopReason:this.stopReason
   });
   if(document.pointerLockElement===this.canvas||
      (this.paused&&!permittedPausedArm&&!permittedReadyCoopArm&&
       !permittedReadyFrontline&&!permittedReadyCanonicalArm)||this.stopReason||
      this.matchState==='TIME_UP'||this.survey.snapshot().active||
      this.galleryIndex>=0||['ARMED','RUNNING'].includes(this.b22Trial.snapshot().status)){
    this.b25RunProgress.textContent='Exit pause/survey and unlock mouse before arming.';
    return;
   }
   if(this.b56NextVariant==='ALLY_SYNC'&&
      (this.canvas.dataset.t21B150AllyInk!=='SOURCE_ONLY_OPT_IN'||
       this.canvas.dataset.t21B137AllyRally!==
        'ORIGINAL_GROUNDED_ALLY_EXPERIMENT')){
    this.b25RunProgress.textContent=
     'ALLY SYNC requires explicit original A1 rally + ink opt-in.';
    return;
   }
   if(permittedReadyFrontline?
      this.b25Run.armNativeFrontlineReady():
      permittedReadyCanonicalArm?
      this.b25Run.armNativeCanonicalReady(this.b56NextVariant):
      this.b25Run.arm(this.b56NextVariant,permittedReadyCoopArm)){
    this.b25RunProgress.textContent=permittedReadyFrontline?
     'REAL B441 SOURCE CLASSIC ARMED · START 180s · 7/7 PHYSICAL CPU JOIN REQUIRED':
     permittedReadyCoopArm?
      'A1 CO-OP ARMED · Now press START 180s. The 60s mission begins after real CPU 7/7 rejoin.':
      permittedReadyCanonicalArm?
       'SOURCE CHALLENGE ARMED · START 180s · WAIT REAL 7/7 CPU':
       'ARMED · Click stage for real pointer lock and 60Hz resume.';
    this.b25RunButton.textContent='PAINT RUN ARMED';
    this.b25RunButton.disabled=true;
    // Real click updates the dual objective display immediately;
    // do not wait for the next WebGL render callback.
    this.refreshB25PaintRun();
   }
  });
  const coordinatedF4Lock=this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe;
  if(coordinatedF4Lock)
   document.addEventListener('pointerlockerror',()=>f4LockRequest.rejectEvent(showF4LockRejection));
  document.addEventListener('pointerlockchange',()=>this.refreshB36PlayFocus());
  document.addEventListener('pointerlockchange',()=>{
   if(document.pointerLockElement===this.canvas){
    if(!coordinatedF4Lock){this.acceptNativeCanvasLock();return;}
    this.observeCoordinatedF4CanvasLock(f4LockRequest,()=>{
     resumeButton.textContent='RESUME THIS ROUND · SAME REAL WORLD';
    });
    return;
   }
   if(coordinatedF4Lock)this.observeCoordinatedF4LockLoss(f4LockRequest);
   const running=this.b25Run.snapshot().status==='RUNNING';
   if((running&&this.matchState==='PLAYING'||
       this.b203FullRound&&this.b203EverLockedRealPointer&&this.matchState!=='TIME_UP')&&
      !this.stopReason){
    this.pauseSourceRoundOnFocusLoss();return;
   }
   if(running)this.b25Run.abort('PLAYER_POINTER_UNLOCKED');
   this.refreshB25PaintRun();
  });
  // Returning focus alone never resumes and cannot redeem an old gesture.
  const focusLost=()=>this.handleRoundFocusLoss(coordinatedF4Lock?f4LockRequest:null);
  window.addEventListener('blur',focusLost);
  if(coordinatedF4Lock)window.addEventListener('pagehide',focusLost);
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden)focusLost();
  });
  // The radar is an original 25-solid visual reference, never movement
  // authority: F4's true 51-solid collision/Recast worlds stay separate.
  this.radar=createF3SourceRadar(ui,this.rawStage,this.b45SourceSurfaces,
   ()=>this.f4ProvisionalTurfEnabled&&this.f4WholeTrimeshInstalled,
   ()=>this.f4PhysicalPaintSurfaces,
   ()=>this.f4Special?.markedEnemyIds(this.clock.tick)??[]);
  // B245 player view preserves all QA nodes, snapshots, physics and controls.
  installB245SourcePresentation(ui,()=>{
   // The existing B441 SOURCE browser runner is a real 7-CPU human mode
   // but may lack B448's optional portal parameter. Accept its independently
   // constrained B475 gate without changing gameplay or source authority.
   const query=new URL(location.href).searchParams;
   const nativeHumanMode=this.b203FullRound&&
    query.get('t21QaInput')!=='deterministic'&&
    (sourceCanonicalPlayableMode(location.href)!==null||
     b475RealFrontlineReadyMode(query));
   // F8 QA displays the original exact-source architectural references.
   // Real PLAYER displays reference-only floor shapes as faint optics,
   // while approved stage Rapier colliders keep their original rendering.
   const priority=nativeHumanMode&&ui.dataset.t21B245Presentation==='PLAYER';
   this.realPlayerFloorPriority=priority;
   this.sourceCompletion.setRegisteredFloorPriority(priority);
   // F3G/F3L replace F3E's visual study after loading: same real
   // PLAYER/F8 floor priority, with unchanged source and native physics.
   this.sourceSetRegisteredFloorPriority?.(priority);
   this.texturedF3l?.setRegisteredFloorPriority(
    this.f4WholeTrimeshInstalled?false:priority);
   this.refreshB36PlayFocus();
  });
  // KeyQ also belongs to source-only camera shoulder. Capture only a
  // legitimately accepted in-world practice retry before camera bubble
  // listeners; when Q is not eligible, the usual shoulder toggle remains.
  window.addEventListener('keydown',ev=>{
   if(ev.code!=='KeyQ'||ev.repeat||ev.shiftKey||ev.altKey||
      ev.ctrlKey||ev.metaKey||sourceNativeEditingHotkeyTarget(ev.target))return;
   // F3/F5 actual Q restarts only the native 60s local challenge.
   // Do not reset live 180s clock, ink, CPU, Player, stage or score.
   if(ev.code==='KeyQ'&&!ev.shiftKey){
    const previous=this.b25Run.snapshot();
    const foot=this.player.getPosition(this.p);
    // The real HUMAN capsule foot is 0.87 m below its center.
    // The old +/-0.65 m projectile ray misses genuine KCC floor support.
    // Use existing character-mode original Rapier support, not new terrain.
    const hit=this.physics.castCharacterFootSupport(
     foot,PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,'HUMAN');
    const physicalOriginal=!!hit&&this.rawStage.solids.some(
     s=>s.id===hit.solidId);
    const allowed=b25MayQuickRetryInRealSourceWorld({
     mode:sourceCanonicalPlayableMode(location.href),
     phase:this.matchState,paused:this.paused,stopReason:this.stopReason,
     pointerLocked:document.pointerLockElement===this.canvas,
     nativeTick:this.clock.tick,remainingSeconds:this.remainingSeconds,
     hp:this.resources.currentHp,grounded:this.stats.playerGrounded,
     registeredOriginalFoot:physicalOriginal,
     cpuRejoined:this.traffic.snapshot().physicalRejoins.length,
     stage:[this.rawStage.solids.length,this.b45SourceSurfaces.length,
      this.rawStage.navigationLinks?.length??0,
      this.b45SourceSurfaces.filter(s=>s.isScoreable).length],
     practiceStatus:previous.status,practiceVariant:previous.practiceVariant,
     surveyActive:this.survey.snapshot().active,
     galleryActive:this.galleryIndex>=0
    });
    if(allowed&&this.b25Run.arm(previous.practiceVariant)){
     ev.preventDefault();
     // A successful genuine practice retry owns this Q input: do not
     // also switch the live camera shoulder or change saved preferences.
     ev.stopImmediatePropagation();
     this.canvas.dataset.t21F3QuickPractice='GENUINE_LOCAL_REARM';
     this.canvas.dataset.t21F3QuickPracticeTick=String(this.clock.tick);
     this.refreshB25PaintRun();
    }
   }
  },true);
  window.addEventListener('keydown',ev=>{
   if(ev.repeat||ev.altKey||ev.ctrlKey||ev.metaKey||
      sourceNativeEditingHotkeyTarget(ev.target))return;
   if(ev.code==='KeyP')this.togglePause();
   if(ev.code==='Escape')this.handleNativeRoundEscape(coordinatedF4Lock?f4LockRequest:null);
   // Real full-round SOURCE R is an end-screen replay command only.
   // Never reset live CPU, paint, physics or clock from a keypress.
   if(ev.code==='KeyR'){
    // Keep native physics STOP unchanged. Only a previously verified
    // original-floor fallout permits explicit NEW-WORLD SOURCE re-entry.
    if(this.b203FullRound&&this.stopReason){
     const target=ev.target;
     const editing=target instanceof HTMLElement&&
      (target.isContentEditable||
       target.closest('input,textarea,select,[contenteditable]')!==null);
     const fresh=sourceOriginalFallFreshWorldHref({
      href:window.location.href,
      weaponId:this.projectiles.currentPlayerWeapon.id,
      stopReason:this.stopReason,matchState:this.matchState,
      paused:this.paused,nativeTick:this.clock.tick,
      originalSolids:this.rawStage.solids.length,
      originalPaint:this.rawStage.paintSurfaces.length,
      originalLinks:this.rawStage.navigationLinks?.length??0,
      scoreable:this.b45SourceSurfaces.filter(s=>s.isScoreable).length,
      repeat:ev.repeat,
      modified:ev.shiftKey||ev.altKey||ev.ctrlKey||ev.metaKey,editing
     });
     if(fresh){
      ev.preventDefault();ev.stopImmediatePropagation();
      this.canvas.dataset.t21SourceFallKeyR='NEW_WORLD_ONLY_OLD_STOP_PRESERVED';
      if(fresh===window.location.href)window.location.reload();
      else window.location.assign(fresh);
      return;
     }
    }
    if(this.b203FullRound){
     const target=ev.target;
     const editing=target instanceof HTMLElement&&
      (target.isContentEditable||
       target.closest('input,textarea,select,[contenteditable]')!==null);
     const nativeReplay=this.b195CoopHud?.querySelector<HTMLButtonElement>(
      '#t21-f3-b200-replay');
     const visibleCoopReplay=!!b193Coop&&(
      (!this.b25RunButton.disabled&&
       this.b25RunButton.textContent?.includes('REPLAY REAL A1 CO-OP')===true)||
      (!!nativeReplay&&!nativeReplay.hidden&&!nativeReplay.disabled&&
       nativeReplay.style.display!=='none'));
     const decision=sourceReplayHotkeyAction({
      ...this.sourceFinishedReplayEvidence(),
      code:ev.code,repeat:ev.repeat,
      modified:ev.shiftKey||ev.altKey||ev.ctrlKey||ev.metaKey,
      editing,practiceStatus:this.b25Run.snapshot().status,
      coOpReplayVisible:visibleCoopReplay
     });
     this.canvas.dataset.t21B200RealKeyRDecision=decision;
     if(decision==='CLICK_REAL_REPLAY'||
        decision==='RELOAD_NATIVE_SOURCE_WORLD'){
      // Bootstrap capture already delegated this genuine R event.
      // Consume it before any later legacy bubble key handlers.
      ev.preventDefault();ev.stopImmediatePropagation();this.restart();
     }else if(decision==='NAVIGATE_FRESH_COOP_CLEAR'){
      // Same real new-world route as the already authorized mission button.
      // Never mutate current physics, actors, paint, clock or official score.
      ev.preventDefault();ev.stopImmediatePropagation();
      if(!this.requestFreshSourceCoopReplay()){
       this.canvas.dataset.t21B200RealKeyRDecision='REPLAY_UI_BLOCKED';
       this.b25RunProgress.textContent=
        'REPLAY BLOCKED · UNLOCK MOUSE / CLOSE GALLERY OR SURVEY';
      }
     }else if(decision==='BLOCK'&&
      sourceCanonicalPlayableMode(window.location.href)!==null){
      // Bootstrap delegated the native CLEAR/STOP candidate, but the
      // stronger live-state/UI gate denied it. Never leak an invalid R
      // to legacy in-place CPU/ink reset keyboard handlers.
      ev.stopImmediatePropagation();
     }
    }else if(b193Coop){
     window.location.assign(sourceCoopNavigationUrl(window.location.href,true));
    }else this.restart();
   }
   const b483ActualSelected=this.canvas.dataset.t21B483RealFrontlineAlly===
    'REAL_SOURCE_A1_PLAYER_C_KEY';
   const b483Practice=this.b25Run.snapshot();
   const b483ActualReady=b483MayRequestTrueFrontlineA1Order({
    selected:b483ActualSelected,
    stage:[this.rawStage.solids.length,
     this.rawStage.paintSurfaces.length,
     this.rawStage.navigationLinks?.length??0,
     this.rawStage.paintSurfaces.filter(x=>
      (x.flags&SurfaceFlags.Scoreable)!==0).length],
    nativeTick:this.clock.tick,matchState:this.matchState,
    paused:this.paused,stopReason:this.stopReason,
    pointerLocked:document.pointerLockElement===this.canvas,
    playerHp:this.resources.currentHp,
    originalCpuRejoins:this.traffic.snapshot().physicalRejoins.length,
    practiceVariant:b483Practice.practiceVariant,
    practiceStatus:b483Practice.status
   });
   if(b483MayDispatchPhysicalPlayerCPress({
      code:ev.code,repeat:ev.repeat,coOpSelected:b193Coop,
      fullRound:this.b203FullRound,
      practiceVariant:b483Practice.practiceVariant,
      practiceStatus:b483Practice.status,
      frontlineReady:b483ActualReady
     })&&
      document.pointerLockElement===this.canvas&&
      this.matchState==='PLAYING'&&!this.paused&&!this.stopReason&&
      this.resources.currentHp>0){
    ev.preventDefault();
    // Only a real player key can arm an A1 request. Traffic still needs
    // actual 60Hz Rapier feet, native path checks, and non-owned real ink.
    const accepted=this.traffic.b471RequestTruePlayerOriginalAllyCoverage(
     b483ActualSelected);
    if(b483ActualSelected)
     this.canvas.dataset.t21B485RealCKeyResult=accepted?
      'REAL_ORDER_PENDING_ORIGINAL_RECAST':
      'HOLD_UNSAFE_OR_ALREADY_MOVING';
    this.refresh();
   }
   if(ev.code==='KeyM'){
     this.radarVisible=!this.radarVisible;
     this.radar.canvas.parentElement!.style.display=
       this.radarVisible?'':'none';
     this.canvas.dataset.t21F3RadarVisible=this.radarVisible?'true':'false';
   }
   // Genuine PLAYER V controls existing B399 near-lens friendly visual
   // clearance DURING gameplay. Unlocked V keeps historical survey.
   // Physical actor collision, camera direction and score never change.
   if(ev.code==='KeyV'){
    const target=ev.target,editing=target instanceof HTMLElement&&
     (target.isContentEditable||
      target.closest('input,textarea,select,[contenteditable]')!==null);
    if(b399NativeRealVAllowed({
     code:ev.code,mode:sourceCanonicalPlayableMode(location.href),
     fullRound:this.b203FullRound,stage:[
      this.rawStage.solids.length,this.rawStage.paintSurfaces.length,
      this.rawStage.navigationLinks?.length??0,
      this.b45SourceSurfaces.filter(s=>s.isScoreable).length],
     phase:this.matchState,paused:this.paused,stopped:Boolean(this.stopReason),
     locked:document.pointerLockElement===this.canvas,
     hp:this.resources.currentHp,repeat:ev.repeat,
     modified:ev.shiftKey||ev.altKey||ev.ctrlKey||ev.metaKey,editing
    })){
     ev.preventDefault();this.b399SetEnabled(!this.b399ClearSightEnabled);
     this.canvas.dataset.t21B399RealVHotkey=this.b399ClearSightEnabled?'ON':'OFF';
     this.canvas.dataset.t21B399RealVHotkeyTick=String(this.clock.tick);
    }
   }
   // Do not let gameplay G (special request in PlayerInput) open the
   // gallery and disable the camera while actual pointer-locked play runs.
   // Source-review shortcuts are intentionally available only unlocked.
   if(document.pointerLockElement===this.canvas)return;
   if(ev.code==='KeyV')this.toggleSurvey();
   if(ev.code==='KeyH'){
    if(ev.shiftKey)this.toggleW10B28SourceMassing();
    else this.cycleSourceVisualMode();
   }
   if(ev.code==='KeyB')this.toggleF3iEnvironment();
   if(ev.code==='KeyG')this.cycleSourceGallery();
   if(ev.code==='KeyT')this.toggleTexturedF3l();
   if(ev.code==='KeyY')this.toggleW10B30SourceCutaway();
  });
  const renderer=(app.graphicsDevice as {deviceType?:string}).deviceType;
  if(renderer!=='webgl2')throw Error('T21_F3_REAL_WEBGL2_REQUIRED');
  canvas.dataset.t21F3Ready='READY';
  canvas.dataset.t21F3Renderer=renderer;
  canvas.dataset.t21F3SourceStage=stage.metadata.id;
  canvas.dataset.t21F3Production='FORBIDDEN';
  const api={snapshot:()=>this.snapshot(),
   f4PhysicalSpecial:()=>this.f4Special?.snapshot()??null,
   f4ProvisionalTurf:()=>this.f4ProvisionalTurfEnabled?this.ink.readF4ProvisionalTurf():null,
   f4FloorDiagnosis:()=>this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&this.f4WholeTrimeshInstalled?{
    tick:this.clock.tick,matchState:this.matchState,body:this.player.getPosition().toArray(),
    contacts:this.projectiles.f4FloorContactEvidence(),
    raster:this.f4FloorRasterEvidence.map(row=>({...row,point:[...row.point]})),
    deniedRaster:this.f4DeniedFloorRasterEvidence.map(row=>({...row,point:[...row.point]})),
    wallRaster:this.f4WallRasterEvidence.map(row=>({...row,point:[...row.point]})),
    queue:this.coordinator.f4PaintQueueEvidence(),
    note:'Actual direct human projectile contacts and CPU-authoritative raster observations; queue is current backlog, not GPU pixel readback.'
   }:null,
   f4TraceObservedWallContacts:(contacts?:readonly {point:readonly number[];
    normal:readonly number[]}[])=>{
    if(!this.f4ProvisionalTurfEnabled||!this.f4WholeTrimeshInstalled)return null;
    const trace=this.f4TraceSourceWallContacts;this.f4TraceSourceWallContacts=null;
    return trace?.(contacts??this.projectiles.f4FloorContactEvidence().walls)??null;
   },
   f4CurrentCameraAimTarget:()=>this.f4ProvisionalTurfEnabled&&this.f4WholeTrimeshInstalled?
    this.camera.getAimTarget(new Vec3()).toArray():null,
   // Current physical muzzle segment, not an injected shot or paint event.
   f4CurrentMuzzlePaintRay:()=>{
    if(!this.f4ProvisionalTurfEnabled||!this.f4WholeTrimeshInstalled||
       !this.physics.hasF4WholeResearchTrimesh||this.matchState!=='PLAYING'||
       this.paused||this.stopReason||document.pointerLockElement!==this.canvas)return null;
    const direction=this.camera.getAimDirection(new Vec3());
    const muzzle=this.player.getMuzzlePosition(direction,new Vec3());
    const target=this.camera.getAimTarget(new Vec3());
    const delta=target.clone().sub(muzzle);
    if(delta.lengthSq()<=1e-10)return null;
    const end=target.clone().add(delta.normalize().mulScalar(.005));
    const hit=this.physics.castStageSegment(muzzle,end,'ink-projectile');
    const mapped=this.physics.f4PaintAtStageHit(hit,this.f4PhysicalPaintSurfaces);
    return {tick:this.clock.tick,muzzle:muzzle.toArray(),cameraTarget:target.toArray(),
     hitPoint:hit?.point.toArray()??null,hitNormal:hit?.normal?.toArray()??null,
     hitDistance:hit?.distance??null,surfaceId:mapped?.surface.id??null,
     u:mapped?.u??null,v:mapped?.v??null,
     wall:!!mapped&&(mapped.surface.baseFlags&SurfaceFlags.Wall)!==0,
     note:'Read-only current straight muzzle ray; does not prove weapon range, ballistic contact or paint.'};
   },
   // Predict only the next physical ordinary shooter trajectory; no input,
   // projectile, ownership, or gameplay state is injected.
   f4PreviewShooterStageContact:()=>{
    if(!this.f4ProvisionalTurfEnabled||!this.f4WholeTrimeshInstalled||
       this.matchState!=='PLAYING'||this.paused||this.stopReason||!this.player.canShoot||
       this.resources.currentHp<=0||document.pointerLockElement!==this.canvas)return null;
    const forward=this.camera.getAimDirection(new Vec3());
    return this.projectiles.previewF4ShooterStageContact(this.player.getPosition(new Vec3()),
     this.player.getMuzzlePosition(forward,new Vec3()),this.camera.getAimTarget(new Vec3()),forward);
   },
   f4PreviewRailStageContact:()=>{
    if(!this.f4ProvisionalTurfEnabled||!this.f4WholeTrimeshInstalled||
       this.matchState!=='PLAYING'||this.paused||this.stopReason||!this.player.canShoot||
       this.resources.currentHp<=0||document.pointerLockElement!==this.canvas)return null;
    const forward=this.camera.getAimDirection(new Vec3());
    return this.projectiles.previewF4RailStageContact(this.player.getPosition(new Vec3()),
     this.player.getMuzzlePosition(forward,new Vec3()),this.camera.getAimTarget(new Vec3()),forward);
   },
   // Read-only per-wall audit. No shot, ownership mutation, gauge or GPU write.
   f4AuditWallContactsOnStage:()=>{
    if(!this.f4ProvisionalTurfEnabled||!this.f4WholeTrimeshInstalled||
       !this.physics.hasF4WholeResearchTrimesh)
     return {status:'HOLD',reason:'F4_STAGE_NOT_READY',walls:[]};
    const walls=this.f4PhysicalPaintSurfaces.filter(s=>s.id.startsWith('F4ProvisionalWall:'));
    const results=walls.map(surface=>{
     const active:number[]=[];
     for(let y=0;y<surface.heightCells;y++)for(let x=0;x<surface.widthCells;x++){
      const u=(x+.5)*surface.cellSize,v=(y+.5)*surface.cellSize;
      if(sourceRegisteredPaintCellActive(surface,u,v))active.push(surface.index(x,y));
     }
     const samples:{point:number[];side:number;status:string;hitPoint:number[]|null;
      mapped:string|null;cellBacked:boolean}[]=[];
     const indices=[...new Set([.15,.5,.85].map(f=>active[Math.floor((active.length-1)*f)]))];
     for(const index of indices){
      if(index===undefined)continue;
      const x=index%surface.widthCells,y=Math.floor(index/surface.widthCells);
      const point=surface.localToWorld((x+.5)*surface.cellSize,(y+.5)*surface.cellSize);
      const cellBacked=this.ink.isF4WallCellBacked(surface,x,y);
      for(const side of [-1,1]){
       const from=point.clone().add(surface.normal.clone().mulScalar(.5*side));
       const to=point.clone().sub(surface.normal.clone().mulScalar(.10*side));
       const hit=this.physics.castStageSegment(from,to,'ink-projectile');
       const mapped=this.physics.f4PaintAtStageHit(hit,this.f4PhysicalPaintSurfaces);
       const status=!hit?'NO_HIT':hit.point.distance(point)>.06?'OTHER_CONTACT':
        !mapped?'UNMAPPED':mapped.surface!==surface?'OTHER_SURFACE':
        !cellBacked?'RASTER_BACKING_DENIED':'MAPPED_AND_BACKED';
       samples.push({point:[point.x,point.y,point.z],side,status,
        hitPoint:hit?[hit.point.x,hit.point.y,hit.point.z]:null,
        mapped:mapped?.surface.id??null,cellBacked});
      }
     }
     return {surfaceId:surface.id,activeCells:active.length,samples};
    });
    return {status:'OBSERVED',walls:results,note:'Read-only actual Rapier contact and raster backing; not live paint or GPU pixels.'};
   },
   // Read-only Recast + Rapier route from the current grounded human to a
   // supported stance beside one exact, registered and backed wall cell.
   // This is a control aid only: it never moves the capsule or fires.
   f4AuditWallApproach:(surfaceId:string,wallPoint:readonly number[],side:number)=>{
    if(!this.f4ProvisionalTurfEnabled||!this.f4WholeTrimeshInstalled||
       !this.physics.hasF4WholeResearchTrimesh||this.matchState!=='PLAYING'||
       this.paused||this.stopReason||this.player.currentMode!=='HUMAN'||
       !this.stats.playerGrounded||document.pointerLockElement!==this.canvas||
       !Number.isInteger(side)||Math.abs(side)!==1||wallPoint.length!==3||
       !wallPoint.every(Number.isFinite))
     return {status:'HOLD',reason:'LIVE_GROUNDED_NATIVE_INPUT_REQUIRED'};
    const surface=this.f4PhysicalPaintSurfaces.find(s=>s.id===surfaceId&&
     s.id.startsWith('F4ProvisionalWall:'));
    if(!surface)return {status:'HOLD',reason:'REGISTERED_WALL_NOT_FOUND'};
    const point=new Vec3(wallPoint[0]!,wallPoint[1]!,wallPoint[2]!);
    const projection=surface.projectWorldPoint(point);
    if(!projection.inside||projection.planeDistance>.06)
     return {status:'HOLD',reason:'POINT_OUTSIDE_REGISTERED_WALL'};
    const cellX=Math.floor(projection.u/surface.cellSize),
     cellY=Math.floor(projection.v/surface.cellSize);
    if(!sourceRegisteredPaintCellActive(surface,
       (cellX+.5)*surface.cellSize,(cellY+.5)*surface.cellSize)||
       !this.ink.isF4WallCellBacked(surface,cellX,cellY))
     return {status:'HOLD',reason:'WALL_CELL_NOT_ACTIVE_AND_RAPIER_BACKED'};
    const body=this.player.getPosition(new Vec3());
    const off=PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters;
    const foot=new Vec3(body.x,body.y-off,body.z);
    const bodySupport=this.physics.castCharacterFootSupport(body,off,'HUMAN');
    if(!bodySupport||Math.abs(bodySupport.point.y-foot.y)>.25)
     return {status:'HOLD',reason:'CURRENT_RAPIER_SUPPORT_MISSING'};
    const nav=this.f4WholeStudyNav??this.nav;
    // Explore actual support layers near the target height, not just the
    // uppermost floor. Filter blocked stances before expensive path audits.
    const heights=[point.y+.5,point.y+2,point.y+4,point.y+8,
     point.y-.5,point.y-2,point.y-4,point.y-8,Math.max(body.y,point.y)+12];
    const distances=[1.5,2,2.5,3,4,5,6,8];
    const candidates=distances.flatMap(distance=>
     heights.map(startY=>({distance,startY})));
    const seenSupports=new Set<string>();
    const attempts=[];
    for(const {distance,startY} of candidates){
     const x=point.x+surface.normal.x*side*distance;
     const z=point.z+surface.normal.z*side*distance;
     const from=new Vec3(x,startY,z);
     const to=new Vec3(x,Math.min(body.y,point.y)-24,z);
     const support=this.physics.castStageSegment(from,to,'ink-projectile');
     const firstHit=support?{point:support.point.toArray(),
      normal:support.normal?.toArray()??[0,0,0],solidId:support.solidId??null}:null;
     const attempt:{clearance:number;firstHit:typeof firstHit;floorPoint?:number[];
      navProjection?:number|null;navPath?:Readonly<Record<string,unknown>>;
      capsuleRoute?:Readonly<Record<string,unknown>>;
      stanceRay?:{mappedSurfaceId:string|null;hitPoint:number[]|null};
      step?:{point:number[]|null;projection:number|null;support:string|null;gap:number|null};
      reason?:string}={clearance:distance,firstHit};
     if(!support?.normal||!f4WalkableSupportNormal(
        support.normal.y,PLAYER_CHARACTER_PHYSICS.maxSlopeClimbAngleRadians)){
      attempt.reason='NO_WALKABLE_FIRST_SEGMENT_HIT';attempts.push(attempt);continue;
     }
     const key=distance+':'+Math.round(support.point.y*1000);
     if(seenSupports.has(key))continue;
     seenSupports.add(key);
     const goalFoot=support.point.clone();
     attempt.floorPoint=goalFoot.toArray();
     const goalBody=goalFoot.clone().add(new Vec3(0,off,0));
     // Approximate human chest-to-cell sightline (not the real muzzle,
     // weapon range, camera aim or actual shot). Live preview remains required.
     const sightStart=goalBody.clone().add(new Vec3(0,.42,0));
     const sightDelta=point.clone().sub(sightStart);
     if(sightDelta.lengthSq()<=1e-10){
      attempt.reason='STANCE_RAY_DEGENERATE';attempts.push(attempt);continue;
     }
     const sightEnd=point.clone().add(sightDelta.normalize().mulScalar(.005));
     const sightHit=this.physics.castStageSegment(sightStart,sightEnd,'ink-projectile');
     const sightMapped=this.physics.f4PaintAtStageHit(sightHit,this.f4PhysicalPaintSurfaces);
     attempt.stanceRay={mappedSurfaceId:sightMapped?.surface.id??null,
      hitPoint:sightHit?.point.toArray()??null};
     if(!sightHit||sightHit.point.distance(point)>.10||sightMapped?.surface!==surface){
      attempt.reason='STANCE_WALL_SIGHTLINE_BLOCKED_OR_UNMAPPED';attempts.push(attempt);continue;
     }
     const goalSupport=this.physics.castCharacterFootSupport(goalBody,off,'HUMAN');
     if(!goalSupport||Math.abs(goalSupport.point.y-goalFoot.y)>.25){
      attempt.reason='RAPIER_FOOT_SUPPORT_MISMATCH';attempts.push(attempt);continue;
     }
     const projected=nav.auditNavMeshProjection(goalFoot);
     attempt.navProjection=projected.distanceMeters;
     const native=nav.auditPath(foot,goalFoot,.50);
     attempt.navPath={querySuccess:native.querySuccess,reachedTarget:native.reachedTarget,
      pointCount:native.pointCount,startSnap:native.startSnapDistanceMeters,
      endSnap:native.endSnapDistanceMeters,endpointError:native.endpointErrorMeters};
     if(!native.querySuccess||!native.reachedTarget||native.pointCount<2||
        native.startSnapDistanceMeters>.50||native.endSnapDistanceMeters>.30){
      attempt.reason='RECAST_PATH_NOT_CONNECTED';attempts.push(attempt);continue;
     }
     const routeFeet=[foot,...native.nativePathPoints,goalFoot];
     const capsuleRoute=routeFeet.slice(1).map((p,index)=>{
      const a=routeFeet[index]!;
      return this.player.auditF4HumanRouteSegment(
       new Vec3(a.x,a.y+off,a.z),new Vec3(p.x,p.y+off,p.z));
     });
     const blockedSegment=capsuleRoute.findIndex(segment=>!segment.clear);
     let firstUnsupportedFoot:number[]|null=null,supportSamples=0;
     for(let legIndex=1;legIndex<routeFeet.length&&!firstUnsupportedFoot;legIndex++){
      const a=routeFeet[legIndex-1]!,b=routeFeet[legIndex]!;
      const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
      const count=Math.max(1,Math.ceil(Math.hypot(dx,dy,dz)/.75));
      for(let sampleIndex=1;sampleIndex<=count;sampleIndex++){
       const t=sampleIndex/count;
       const footY=a.y+dy*t,bodyAt=new Vec3(a.x+dx*t,footY+off,a.z+dz*t);
       const supportAt=this.physics.castCharacterFootSupport(bodyAt,off,'HUMAN');
       supportSamples++;
       if(!supportAt?.normal||!f4WalkableSupportNormal(
          supportAt.normal.y,PLAYER_CHARACTER_PHYSICS.maxSlopeClimbAngleRadians)||
          Math.abs(bodyAt.y-off-supportAt.point.y)>.25){
        firstUnsupportedFoot=[bodyAt.x,footY,bodyAt.z];break;
       }
      }
     }
     attempt.capsuleRoute={segments:capsuleRoute.length,clear:blockedSegment<0,
      blockedSegment:blockedSegment<0?null:blockedSegment,
      obstruction:blockedSegment<0?null:capsuleRoute[blockedSegment],
      supportSamples,continuousSupport:!firstUnsupportedFoot,firstUnsupportedFoot};
     let length=0;
     for(let legIndex=1;legIndex<routeFeet.length;legIndex++){
      const a=routeFeet[legIndex-1]!,b=routeFeet[legIndex]!;
      length+=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);
     }
     const start=native.nativePathPoints[0]!;
     const next=native.nativePathPoints.slice(1).find(p=>
      Math.hypot(p.x-start.x,p.z-start.z)>.001);
     if(!next){attempt.reason='RECAST_PATH_NO_FORWARD_CORNER';attempts.push(attempt);continue;}
     const leg=Math.hypot(next.x-start.x,next.z-start.z);
     const t=Math.min(1,1.25/leg);
     const look=new Vec3(start.x+(next.x-start.x)*t,
      start.y+(next.y-start.y)*t,start.z+(next.z-start.z)*t);
     const projectedStep=nav.auditNavMeshProjection(look);
     const step=projectedStep.nearestPoint;
     const stepBody=step?new Vec3(step.x,step.y+off,step.z):null;
     const stepSupport=stepBody?
      this.physics.castCharacterFootSupport(stepBody,off,'HUMAN'):null;
     const stepGap=step&&stepSupport?Math.abs(stepSupport.point.y-step.y):null;
     attempt.step={point:step?[step.x,step.y,step.z]:null,
      projection:projectedStep.distanceMeters,support:stepSupport?.solidId??null,
      gap:stepGap};
     if(!projectedStep.success||!step||projectedStep.distanceMeters===null||
        projectedStep.distanceMeters>.30||!stepSupport||stepGap===null||stepGap>.25){
      attempt.reason='RECAST_FIRST_STEP_LACKS_RAPIER_FOOT';attempts.push(attempt);continue;
     }
     const forward=this.camera.getFlatForward(new Vec3());
     const dx=step.x-foot.x,dz=step.z-foot.z,planar=Math.hypot(dx,dz);
     const moveForward=planar>1e-6?(dx*forward.x+dz*forward.z)/planar:0;
     const moveRight=planar>1e-6?(-dx*forward.z+dz*forward.x)/planar:0;
     const suggestedKeys=[...(moveForward>.38?['KeyW']:moveForward<-.38?['KeyS']:[]),
      ...(moveRight>.38?['KeyD']:moveRight<-.38?['KeyA']:[])];
     const remaining=Math.hypot(goalFoot.x-foot.x,goalFoot.z-foot.z);
     attempts.push({...attempt,reason:'RECAST_ROUTE_ACCEPTED_WITH_LIVE_KCC_REQUIRED'});
     return {status:'RECAST_RAPIER_SUPPORTED',surfaceId,
      wallCell:{x:cellX,y:cellY,point:point.toArray(),side},
      body:body.toArray(),foot:foot.toArray(),bodySupport:bodySupport.solidId,
      approachFoot:goalFoot.toArray(),approachBody:goalBody.toArray(),
      approachSupport:goalSupport.solidId,wallClearanceMeters:distance,
      shortGoal:[step.x,step.y,step.z],stepSupport:stepSupport.solidId,
      pathPoints:native.nativePathPoints.map(p=>[p.x,p.y,p.z]),
      pathLengthMeters:length,remainingMeters:remaining,
      suggestedKeys,cameraRelativeAxes:[moveRight,moveForward],
      reachedApproach:remaining<.65,attempts};
    }
    return {status:'HOLD',reason:'NO_CONNECTED_RECAST_PATH_WITH_RAPIER_SUPPORT',attempts};
   },
   f4AuditPaintHitIndexOnStage:()=>{
    if(!this.f4ProvisionalTurfEnabled||!this.f4WholeTrimeshInstalled||
       !this.physics.hasF4WholeResearchTrimesh||this.f4PhysicalPaintSurfaces.length===0)
     return {status:'HOLD',reason:'F4_STAGE_OR_SURFACES_NOT_READY',tested:0,mismatches:[]};
    const surfaces=this.f4PhysicalPaintSurfaces;
    const mismatches:{surfaceId:string;indexed:string|null;exhaustive:string|null}[]=[];
    const unmappedFloorSamples:{surfaceId:string;point:number[];planeDistance:number;
     inside:boolean;activeCell:boolean;backed:boolean;normalAlignment:number|null;
     hitNormal:number[]|null}[]=[];
    let rays=0,hits=0,floorRays=0,floorHits=0,floorMapped=0;
    for(const surface of surfaces){
     const floor=(surface.baseFlags&SurfaceFlags.Floor)!==0;
     let sample=surface.center.clone(),sampleU=surface.widthMeters*.5,sampleV=surface.heightMeters*.5;
     if(floor){
      let found=false;
      for(let y=0;y<surface.heightCells&&!found;y++)for(let x=0;x<surface.widthCells;x++){
       const u=Math.min((x+.5)*surface.cellSize,surface.widthMeters-.0001);
       const v=Math.min((y+.5)*surface.cellSize,surface.heightMeters-.0001);
       if(sourceRegisteredPaintCellActive(surface,u,v)){
        sampleU=u;sampleV=v;sample=surface.localToWorld(u,v);found=true;break;
       }
      }
      if(!found)continue;
     }
     const normal=floor?surface.normal:new Vec3(0,1,0);
     const hit=this.physics.castStageSegment(
      sample.clone().add(normal.clone().mulScalar(.5)),
      sample.clone().sub(normal.clone().mulScalar(.5)),'ink-projectile');
     rays++;
     if(floor)floorRays++;
     if(!hit)continue;
     hits++;
     if(floor)floorHits++;
     const comparison=this.physics.compareF4PaintAtStageHit(hit,surfaces);
     if(floor&&comparison.indexed)floorMapped++;
     if(floor&&!comparison.indexed&&unmappedFloorSamples.length<32){
      const projection=surface.projectWorldPoint(hit.point);
      const activeCell=sourceRegisteredPaintCellActive(surface,sampleU,sampleV);
      const backed=projection.inside&&activeCell?
       this.physics.hasF4PaintBacking(surface,sampleU,sampleV):false;
      const normalAlignment=hit.normal?hit.normal.dot(surface.normal):null;
      unmappedFloorSamples.push({surfaceId:surface.id,point:[hit.point.x,hit.point.y,hit.point.z],
       planeDistance:projection.planeDistance,inside:projection.inside,activeCell,backed,normalAlignment,
       hitNormal:hit.normal?[hit.normal.x,hit.normal.y,hit.normal.z]:null});
     }
     if(!comparison.equal&&mismatches.length<16)
      mismatches.push({surfaceId:surface.id,indexed:comparison.indexed,exhaustive:comparison.exhaustive});
    }
    return {status:mismatches.length?'MISMATCH':'PASS',tested:rays,stageHits:hits,
     surfaceCount:surfaces.length,mismatches,floorActiveSamples:{tested:floorRays,stageHits:floorHits,
      mapped:floorMapped,unmapped:floorHits-floorMapped,unmappedSamples:unmappedFloorSamples},
     note:'Read-only Rapier rays start from real active mask cells (or registered surface centers) and compare indexed with exhaustive paint-plane evaluation on each actual stage hit.'};
   },
   f4ActualMotionEvidence:()=>this.f4ProvisionalTurfEnabled&&this.f4WholeCpuConnected?{
    nativeTick:this.clock.tick,matchState:this.matchState,remainingSeconds:this.remainingSeconds,
    human:{body:this.player.getPosition().toArray(),hp:this.resources.currentHp,grounded:this.stats.playerGrounded,
     locomotionState:this.stats.playerLocomotionState,wallSurfaceId:this.stats.playerWallSurface,
     inkRelation:this.stats.playerInkRelation,
     pointerLocked:document.pointerLockElement===this.canvas,inputAvailable:this.input.sourceLiveInputAvailable,
     moveX:this.input.moveX,moveY:this.input.moveY},humanPlay:this.readF4HumanPlay(),
    traffic:this.traffic.f4WholeMotionEvidence(),
    cpuFootEvidence:this.traffic.f4WholeMotionEvidence()?.cpu.map(cpu=>{
     const point=new Vec3(...cpu.foot);
     const hit=this.physics.castCharacterFootSupport(point,0,'HUMAN');
     const navProjection=this.nav.auditNavMeshProjection(point);
     const projectedPoint=navProjection.nearestPoint;
     const registeredSupport=this.shared.sourceFootSupport(cpu.id,point);
     const projectedFloorHit=projectedPoint?this.physics.castCharacterFootSupport(
      new Vec3(projectedPoint.x,point.y,projectedPoint.z),0,'HUMAN'):null;
     return {id:cpu.id,foot:cpu.foot,rejoined:cpu.rejoined,
      mobilityState:cpu.mobilityState,lastMovedTick:cpu.lastMovedTick,
      sourceFloorHit:hit?{solidId:hit.solidId,point:hit.point.toArray(),
       normal:hit.normal?.toArray()??null}:null,
      navProjection,registeredSupport:registeredSupport?{
       solidId:registeredSupport.solidId,point:registeredSupport.point.toArray()}:null,
      projectedFloorHit:projectedFloorHit?{
       solidId:projectedFloorHit.solidId,point:projectedFloorHit.point.toArray()}:null,
      sameFloorProjectionGate:!!projectedPoint&&
       this.shared.canRejoinF4WholeProjection?.(point,projectedPoint)===true,
      sameFloorSeamProjectionGate:!!projectedPoint&&
       this.shared.canRejoinF4SameFloorSeamProjection?.(
        cpu.id,point,projectedPoint)===true};
    }),
    cpuDrops:this.cpu.f4DropMotionEvidence().map(drop=>{
     const trafficFoot=this.traffic.f4WholeMotionEvidence()?.cpu.find(cpu=>cpu.id===drop.id)?.foot;
     const physicalFoot=drop.lastStep?.foot??trafficFoot;
     const point=physicalFoot?new Vec3(...physicalFoot):null;
     const supportHit=point?this.physics.castCharacterFootSupport(point,0,'HUMAN'):null;
     const targetPoint=new Vec3(...drop.target);
     const targetHit=this.physics.castCharacterFootSupport(targetPoint,0,'HUMAN');
     return {...drop,sourceSupport:!!point&&
       this.shared.sourceFootSupport(drop.id,point)!==null,
      trafficFoot:trafficFoot??null,
      navProjection:point?this.nav.auditNavMeshProjection(point):null,
      sourceFloorHit:supportHit?{solidId:supportHit.solidId,point:supportHit.point.toArray(),
       normal:supportHit.normal?.toArray()??null}:null,
      targetFloorHit:targetHit?{solidId:targetHit.solidId,point:targetHit.point.toArray(),
       normal:targetHit.normal?.toArray()??null}:null};
    })
   }:null,
   f4ZipKccResearch:()=>this.f4ZipResearchEnabled||this.f4ProvisionalTurfEnabled?this.player.f4ZipResearchSnapshot():null,
   f4ActualCombatEvidence:()=>this.f4WholeTrimeshInstalled?{
    humanLifePairs:this.f4HumanLifePairs.map(p=>({...p})),pendingDeathTick:this.f4HumanDeathTick,
    projectile:this.projectiles.f4ActualEnemyProjectileEvidence(),
    aim:this.cpu.f4AimEvidenceSnapshot(),
    localCombat:this.traffic.snapshot().sourcePatrol.f4LocalCombatProposals
   }:null,
   auditF4ZipGeometry:(rangeM:number)=>{
    if(!this.f4SpecialProbe||!this.f4WholeTrimeshInstalled||this.resources.currentHp<=0)
     return {status:'HOLD',reason:'F4_LIVE_PROBE_UNAVAILABLE'};
    this.camera.getAimDirection(this.aim);
    this.player.getMuzzlePosition(this.aim,this.muzzle);
    const origin=this.projectiles.clipF4SpecialMuzzle(this.player.getPosition(new Vec3()),this.muzzle);
    return this.player.auditF4ZipGeometry(origin,this.aim,rangeM);
   },
   // Bounded read-only search from the actual grounded human position.
   // A physical wall candidate is NOT original hook authorization.
   auditF4ZipWallCandidates:(rangeM:number)=>{
    if(!this.f4SpecialProbe||!this.f4WholeTrimeshInstalled||
       this.resources.currentHp<=0||this.player.currentMode!=='HUMAN'||
       !this.stats.playerGrounded||!Number.isFinite(rangeM)||rangeM<=0||rangeM>64)
     return {status:'HOLD',reason:'F4_LIVE_GROUNDED_PROBE_REQUIRED',rays:0,candidates:[]};
    const body=this.player.getPosition(new Vec3());
    const walls:{yawDeg:number;elevationDeg:number;distanceM:number;aim:Vec3;origin:Vec3}[]=[];
    let rays=0,nonWall=0,misses=0;
    for(const elevationDeg of [0,15,30])for(let yawDeg=0;yawDeg<360;yawDeg+=22.5){
     const yaw=yawDeg*Math.PI/180,pitch=elevationDeg*Math.PI/180;
     const aim=new Vec3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),
      Math.cos(yaw)*Math.cos(pitch));
     const origin=this.projectiles.clipF4SpecialMuzzle(body,this.player.getMuzzlePosition(aim));
     const hit=this.physics.castStageSegment(origin,origin.clone().add(aim.clone().mulScalar(rangeM)),
      'ink-projectile');
     rays++;
     if(!hit?.normal||hit.distance<=.05||hit.normal.lengthSq()<1e-8){misses++;continue;}
     if(Math.abs(hit.normal.clone().normalize().y)>.35){nonWall++;continue;}
     walls.push({yawDeg,elevationDeg,distanceM:hit.distance,aim,origin});
    }
    walls.sort((a,b)=>a.distanceM-b.distanceM);
    const selected:typeof walls=[];
    for(const wall of walls){
     // Avoid spending the three capsule audits on nearly identical rays.
     if(selected.some(s=>s.aim.dot(wall.aim)>.94))continue;
     selected.push(wall);
     if(selected.length===3)break;
    }
    const candidates=selected.map(w=>({yawDeg:w.yawDeg,elevationDeg:w.elevationDeg,
     distanceM:w.distanceM,geometry:this.player.auditF4ZipGeometry(w.origin,w.aim,rangeM)}));
    return {status:'HOLD',reason:!walls.length?'NO_SAMPLED_WALL_FIRST_CONTACT':
     'ORIGINAL_HOOK_AUTHORITY_AND_LIVE_KCC_UNVERIFIED',rays,nonWall,misses,
     wallFirstContacts:walls.length,candidates};
   },
   auditF4HumanResearchPath:(index:number,route?:'return'|'negative-candidate')=>
    this.auditF4HumanResearchPath(index,route),
   // B454 reads true post-CPU-KCC 60Hz trace only under B441 research URL.
   b454OriginalCpuFootTrace:()=>this.traffic.b454ReadOnlyOriginalNativeFootTrace(),
   b484ActualA1CKeyFollowThrough:()=>this.traffic.b484RealOriginalA1OrderTrace(),
   b486ActualOriginalEnemyDistances:()=>this.traffic.b486ReadOnlyTrueNativeOriginalEncounter(),
   b487ActualOriginalCrossTeamTopology:()=>this.traffic.b487ReadOnlyOriginalCrossTeamConnectivity(),
   b488OriginalCrossTeamGapDecision:()=>this.traffic.b488ReadOnlyOriginalCrossTeamGapDecision(),
    setB250StageReadability:(on:boolean)=>this.setB250StageReadability(on),
    setB251OpticalSeparation:(on:boolean)=>this.setB251OpticalSeparation(on),
    setB253SourceUvLiveInk:(on:boolean)=>this.setB253SourceUvLiveInk(on),
    setB254NativeVisualIsolation:(mode:B254NativeVisualMode)=>
     this.setB254NativeVisualIsolation(mode),
    setB255SourceActorPresentation:(mode:B255ActorPresentation)=>
     this.setB255SourceActorPresentation(mode),
    setB268SourceActorComposition:(mode:B268RenderVariant)=>
     this.setB268SourceActorComposition(mode),
    setB288FrozenSourceActorVisual:(mode:B268RenderVariant)=>
     this.setB288FrozenSourceActorVisual(mode),
    setB289RealInPlayActorVisual:(mode:B268RenderVariant,origin:readonly [number,number,number])=>
     this.setB289RealInPlayActorVisual(mode,origin),
    setB256SourceOpticalAperture:(on:boolean)=>
     this.setB256SourceOpticalAperture(on),
    auditB257OriginalDepthComposition:()=>
     this.auditB257OriginalDepthComposition(),
    setB258OriginalCameraProfile:(name:B258CameraProfile)=>
     this.setB258OriginalCameraProfile(name),
    setB259SourceRasterLayer:(mask:B259RasterMask)=>
     this.setB259SourceRasterLayer(mask),
    setB260SourceMaterialHidden:(name:string|null)=>
     this.setB260SourceMaterialHidden(name),
    auditB261SourceRenderOrder:()=>this.auditB261SourceRenderOrder(),
    setB262QaPanelFocused:(on:boolean)=>this.setB262QaPanelFocused(on),
    auditB263NativePaintProjection:()=>this.auditB263NativePaintProjection(),
    auditB293ActualInkViewport:(origin:readonly [number,number,number])=>
     this.auditB293ActualInkViewport(origin),
    auditB308NativeOtherPaintSurfaceRoutes:(origin:readonly [number,number,number])=>
     this.auditB308NativeOtherPaintSurfaceRoutes(origin),
    auditB312NativeHumanOwnerLedger:()=>this.auditB312NativeHumanOwnerLedger(),
    auditK3NativeOwnRampCells:()=>this.auditK3NativeOwnRampCells(),
    judgeB312NativeHumanSecondSource:(before:B312RealReadOnlyFrame,
      after:B312RealReadOnlyFrame,targetId:string)=>
     b312JudgeRealHumanSecondSurface(before,after,targetId),
    auditB294SourceInkShaderBindings:(origin:readonly [number,number,number])=>
     this.auditB294SourceInkShaderBindings(origin),
    setB298NativePaintDrawHidden:(hidden:boolean,origin:readonly [number,number,number])=>
     this.setB298NativePaintDrawHidden(hidden,origin),
    setB300NativeNeutralTone:(tone:B300NativeTone,origin:readonly [number,number,number])=>
     this.setB300NativeNeutralTone(tone,origin),
    setB302NativeTeamATone:(tone:B302NativeTeamATone,origin:readonly [number,number,number])=>
     this.setB302NativeTeamATone(tone,origin),
    setB304NativePaintedCameraFov:(fov:B304RealFov,origin:readonly [number,number,number])=>
     this.setB304NativePaintedCameraFov(fov,origin),
    setB305RealActorDrawHidden:(hidden:boolean,origin:readonly [number,number,number])=>
     this.setB305RealActorDrawHidden(hidden,origin),
    auditB264RealInkOpticalSightlines:()=>this.auditB264RealInkOpticalSightlines(),
    auditB271OriginalMultiSurfaceRegistration:()=>
     this.auditB271OriginalMultiSurfaceRegistration(),
   auditB45OriginalColliderRays:()=>this.auditB45OriginalColliderRays(),
   auditB47NativeBallisticReplay:()=>this.auditB47NativeBallisticReplay(),
   auditB48NativeSourceBallisticCandidates:()=>
    this.auditB48NativeSourceBallisticCandidates(),
   pause:()=>{this.paused=true;this.refresh();return this.snapshot();},
   advanceQaTicks:(count:number)=>this.advanceQaTicks(count),
   qaDriveTicks:(x:number,y:number,count:number)=>this.qaDriveTicks(x,y,count),
   armCpuKitsQa:()=>this.armCpuKitsQa(),
   fireCpuKitQa:(kind:'SUB'|'SPECIAL')=>this.fireCpuKitQa(kind),
   startW10B14RenderWitness:()=>this.startW10B14RenderWitness(),
   armW10B14RealProjectiles:()=>this.armW10B14RealProjectiles(),
   w10B14RenderWitness:()=>this.w10B14RenderWitness(),
   inspectW10B15NativePad:()=>this.inspectW10B15NativePad(),
   auditW10B16NaturalEnemyAccess:()=>this.auditW10B16NaturalEnemyAccess(),
   startW10B21FrozenRenderProbe:()=>this.startW10B21FrozenRenderProbe(),
   setW10B21FrozenQuality:(quality:'NATIVE'|'PERFORMANCE')=>
    this.setW10B21FrozenQuality(quality),
   resume:()=>{if(!this.stopReason)this.paused=false;this.refresh();return this.snapshot();},
   finishedReplayEvidence:()=>this.sourceFinishedReplayEvidence(),
   restart:()=>{this.restart();return this.snapshot();}};
  (window as unknown as {__t21F3?:typeof api}).__t21F3=api;
  app.on('update',(dt:number)=>this.update(dt));
  if(this.b21QaEnabled){
   app.on('prerender',()=>{if(this.b21ProbeActive)this.b21RenderBegin=performance.now();});
   app.on('postrender',()=>{
    if(!this.b21ProbeActive||!this.b21RenderBegin)return;
    const elapsed=performance.now()-this.b21RenderBegin;
    if(elapsed>=0&&Number.isFinite(elapsed)){
     if(this.b21RenderSamplesMs.length===40)this.b21RenderSamplesMs.shift();
     this.b21RenderSamplesMs.push(elapsed);
    }
    this.b21RenderBegin=0;
   });
  }
  if(this.b20ProfileEnabled){
   app.on('prerender',()=>{this.b20RenderStartMs=performance.now();});
   app.on('postrender',()=>{
    const started=this.b20RenderStartMs;
    this.b20RenderStartMs=0;
    this.b20ProfileStop('playcanvasRenderSubmission',started);
   });
  }
  window.addEventListener('resize',()=>this.resizeSourceCanvas());
  this.camera.update(this.player.getPosition(this.visual));
  this.refresh();
  app.start();
  if(this.b29ExplicitFullSourceReview)
   void this.loadWholeSource();
  else if(this.nativeVerifiedStageVisualEligible||this.f4WholeTrimeshRequested)
   void this.loadAvailableNativeOriginalOptics(terrain);
 }

 /** Use only a pre-existing same-origin, hash-verified original display
  * pack inside canonical SOURCE rounds. No asset download, collider,
  * Actor/NavMesh/ink/score or URL mutation. A missing pack leaves the
  * present 25-solid registered stage rendering unchanged.
  */
 private async loadAvailableNativeOriginalOptics(terrain?:T21F4OriginalTerrain):Promise<void>{
  if(!(this.nativeVerifiedStageVisualEligible||this.f4WholeTrimeshRequested)||
     this.texturedF3lStatus!=='OFF')return;
  // Native four-mode SOURCE needs only the independently hash-verified F3L
  // UV materials, not the extra 57,578-triangle F3G flat GPU scene.
  // F3G's unsplit DETAIL/METAL groups contain unlicensed FloorLine/Fence
  // bridge markings. Keep existing 25-solid gameplay visuals until F3L
  // has passed its own exact source/UV/texture SHA verification.
  let installed:Awaited<ReturnType<typeof loadF3lTexturedSource>>=null;
  let restoreF4InkGeometry:(()=>void)|undefined;
  const visualKey=this.app.root.findByName('T21F3:Sun');
  const f4VisualPolish=visualKey instanceof Entity&&!!visualKey.light&&
   this.f4ResearchMode&&this.f4WholeTrimeshRequested&&
   this.b203FullRound&&import.meta.env.DEV&&
   ['127.0.0.1','localhost','[::1]'].includes(location.hostname)&&
   sessionStorage.getItem('t21F4ProvisionalTurf')==='on'&&
   sessionStorage.getItem('t21F4SpecialProbe')!=='physical'&&
   sessionStorage.getItem('t21F4VisualPolish')!=='off'&&
   new URL(location.href).searchParams.get('t21QaInput')!=='deterministic';
  let f4WallVertices:Float32Array|null=null;
  let floorInstallation:ReturnType<typeof prepareF4ProvisionalFloors>=null;
  const rollbackFloors=()=>{
   const floors=floorInstallation;if(!floors)return;floorInstallation=null;
   for(const page of floors.pages)this.coordinator.detachF4FloorAtlas(page.atlas);
   for(const surface of floors.surfaces){
    this.ink.unregisterF4ProvisionalSurface(surface);
    const index=this.f4PhysicalPaintSurfaces.indexOf(surface);
    if(index>=0)this.f4PhysicalPaintSurfaces.splice(index,1);
   }
   floors.root.destroy();for(const page of floors.pages)page.atlas.destroy();
  };
  let wallInstallation:ReturnType<typeof prepareF4ProvisionalWalls>=null;
  const rollbackWalls=()=>{
   const walls=wallInstallation;if(!walls)return;
   wallInstallation=null;
   this.coordinator.detachF4WallAtlas(walls.atlas);
   for(const surface of walls.surfaces){
    this.ink.unregisterF4ProvisionalSurface(surface);
    const index=this.f4PhysicalPaintSurfaces.indexOf(surface);
    if(index>=0)this.f4PhysicalPaintSurfaces.splice(index,1);
   }
   walls.root.destroy();walls.atlas.destroy();
   this.canvas.dataset.t21F4ProvisionalWalls='ROLLED_BACK';
  };
  try{
   const uv=new URL('t21-f3g-source/f3l-original-textured.json',
    document.baseURI);
   if(uv.origin!==location.origin)return;
   // The F3L loader itself checks HTTP status, manifest and every pinned
   // binary/texture digest. A second HEAD probe may fail on static hosts
   // that still serve the genuine GET: do not block native SOURCE optics.
   if(this.stopReason)return;
   this.texturedF3lStatus='LOADING';
   if(this.f4WholeTrimeshRequested&&!terrain)
    throw Error('F4_ORIGINAL_TERRAIN_LOCAL_SEED_REQUIRED');
   const retainedSeedVertices=this.f4WholeTrimeshRequested&&terrain
    ?t21F4RetainedSeedModelVertices(terrain):undefined;
   installed=await loadF3lTexturedSource(this.app,false,false,
    retainedSeedVertices,f4VisualPolish);
   if(!installed){
    this.texturedF3lStatus='MISSING';
    if(this.f4WholeTrimeshRequested)
     this.canvas.dataset.t21F4ResearchTrimesh='MISSING_F3L_PACK';
    return;
   }
   if(this.b29OriginalVisualPose)
    applyOriginalVisualRegistration(installed.root,this.b29OriginalVisualPose);
   if(retainedSeedVertices){
    if(!this.b29OriginalVisualPose)
     throw Error('T21_F4_RESEARCH_VISUAL_POSE_MISSING');
    const stageRoot=this.app.root.findByName('StageRoot');
    if(!(stageRoot instanceof Entity))
     throw Error('T21_F4_RESEARCH_STAGE_ROOT_MISSING');
    const {originalStatic,retainedSeed,walkableTriangleCount,wholeNavWorld,wallConcreteWorld,floorConcreteWorld,
     traceWallContacts}=
     installed.takeWholeF4ResearchWorldVertices();
    this.f4TraceSourceWallContacts=traceWallContacts;
    f4WallVertices=wallConcreteWorld;
    // Keep F4 paused unless Recast accepts the exact world geometry
    // about to be installed in Rapier.
    const wholeRecastStarted=performance.now();
    try{
     this.f4WholeStudyNav=new RecastStageNavigation(
      this.rawStage,new PerformanceStats(),wholeNavWorld);
     recordF4StartupTiming(this.canvas,'recastWholeGeometryBuildMs',wholeRecastStarted);
    }catch(error){
     this.canvas.dataset.t21F4FullNavError=String(error).slice(0,240);
     throw error;
    }
    const wholeRapierStarted=performance.now();
    const triangles=this.physics.installF4WholeResearchTrimesh(originalStatic,retainedSeed);
    recordF4StartupTiming(this.canvas,'rapierWholeTrimeshInstallMs',wholeRapierStarted);
    this.f4WholeTrimeshInstalled=true;
    // The F3L root draws all stage geometry. Existing backed ink cells
    // render over it without the old opaque neutral paint planes.
    this.ink.setPhysicalPaintBacking((surface,u,v)=>
     this.physics.hasF4PaintBacking(surface,u,v));
    if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe){
     try{
      const floorBuildStarted=performance.now();
      const floors=floorInstallation=prepareF4ProvisionalFloors(this.app,this.ink,floorConcreteWorld,
       f4VisualPolish,visualKey instanceof Entity?visualKey.up:undefined);
      recordF4StartupTiming(this.canvas,'additionalFloorExtractionRegistrationMs',floorBuildStarted);
      if(floors){
       for(const surface of floors.surfaces)if(this.ink.getSurface(surface.id))throw Error('F4_DUPLICATE_FLOOR');
       for(const page of floors.pages)this.coordinator.attachF4FloorAtlas(page.atlas,page.surfaces);
       for(const surface of floors.surfaces){this.ink.registerSurface(surface);this.f4PhysicalPaintSurfaces.push(surface);}
       this.canvas.dataset.t21F4ProvisionalFloors=String(floors.surfaces.length);
      }else this.canvas.dataset.t21F4ProvisionalFloors='HOLD_NO_ADDITIONAL_FLOOR';
     }catch(error){rollbackFloors();this.canvas.dataset.t21F4ProvisionalFloors='HOLD '+String(error).slice(0,180);}
    }
    // Defer score admission until all provisional wall surfaces are registered.
    restoreF4InkGeometry=installF4InkGeometry(this.app,stageRoot,
     this.b45SourceSurfaces,wholeNavWorld,f4VisualPolish,
     visualKey instanceof Entity?visualKey.up:undefined);
    this.sourceCompletion.root.enabled=false;
    this.structures.root.enabled=false;
    this.canvas.dataset.t21F4ResearchTrimesh='READY';
    this.canvas.dataset.t21F4StageStudy='CPU_CROWD_TICKS_OFF';
    this.canvas.dataset.t21F4ResearchTrimeshTriangles=String(triangles);
    this.canvas.dataset.t21F4NavGeometry='WHOLE_COLLIDER_GEOMETRY';
    // Input triangles are not a claim that any particular route is usable.
    this.canvas.dataset.t21F4ResearchNavInputTriangles=String(wholeNavWorld.length/9);
    this.canvas.dataset.t21F4ResearchWalkableInputTriangles=String(walkableTriangleCount);
    this.canvas.dataset.t21F4ResearchRetainedCenterTriangles=String(retainedSeedVertices.center.length/9);
    this.canvas.dataset.t21F4ResearchRetainedIngressTriangles=String(retainedSeedVertices.ingress.length/9);
   }
   this.texturedF3l=installed;
   installed.setRegisteredFloorPriority(
    this.f4WholeTrimeshInstalled?false:this.realPlayerFloorPriority);
   this.texturedF3lStatus='READY';
   const button=this.panel.querySelector('#t21-f3l-textured') as HTMLButtonElement|null;
   if(button)button.hidden=false;
   // Native opt-in now loads F3L without F3G. The existing full-source
   // switch must use verified F3L directly, not a missing flat root.
   const full=this.panel.querySelector('#t21-f3g-full') as HTMLButtonElement|null;
   if(full)full.hidden=false;
   // No intermediate flat optical scene, no aliasing to gameplay solids:
   // this is an atomic visible switch from the existing registered stage.
   if(!this.stopReason)this.setNativeVerifiedOpticalScene(true);
   if(this.f4WholeTrimeshInstalled&&!this.f4LiveWorldPending()&&
      document.pointerLockElement===this.canvas&&document.hasFocus()&&
      !document.hidden&&!this.stopReason){
    this.paused=false;
    this.refreshB25PaintRun();
   }
   if(this.f4WholeStudyNav){
    // The live actors use the same full geometry installed in Rapier.
    this.cpu.useF4WholeNavigation(this.f4WholeStudyNav);
    if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe){
     this.cpu.useF4VoidCheck((footY,grounded)=>this.matchState==='PLAYING'&&
      f4BelowInstalledGeometry(this.physics.f4ResearchBottomY,footY+2,grounded));
    }
    this.cpu.setF4ContactPracticeLoadout(Boolean(this.projectiles.currentPlayerWeapon.contactWeapon),
      Boolean(this.projectiles.currentPlayerWeapon.canopy));
    this.traffic.useF4WholeNavigation(this.f4WholeStudyNav,
     (id,foot)=>!!this.shared.sourceFootSupport(id,foot),
     (foot,point)=>this.shared.canRejoinF4WholeProjection(foot,point),
     this.f4HumanOriginalReturnGuide,this.f4HumanNegativeReturnCandidate);
    this.nav=this.f4WholeStudyNav;
    this.f4WholeCpuConnected=true;
    this.canvas.dataset.t21F4StageStudy='SAME_WORLD_CPU';
    if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&f4WallVertices){
     try{
      const wallBuildStarted=performance.now();
      const walls=wallInstallation=prepareF4ProvisionalWalls(this.app,this.physics,f4WallVertices,
       f4VisualPolish,visualKey instanceof Entity?visualKey.up:undefined,
       probe=>{this.canvas.dataset.t21F4WallProbe=JSON.stringify(probe);});
      recordF4StartupTiming(this.canvas,'wallSeedRegistrationMs',wallBuildStarted);
      if(walls){
       // Original 17-surface QA list remains separate. Existing weapon
       // runtimes share the mutable physical array, not a copied snapshot.
       for(const surface of walls.surfaces){
        if(this.ink.getSurface(surface.id))throw Error('F4_DUPLICATE_WALL');
       }
       this.coordinator.attachF4WallAtlas(walls.atlas);
       for(const surface of walls.surfaces){this.ink.registerSurface(surface);this.f4PhysicalPaintSurfaces.push(surface);}
       this.canvas.dataset.t21F4ProvisionalWalls=String(walls.surfaces.length);
      }else this.canvas.dataset.t21F4ProvisionalWalls='HOLD_NO_ACCESSIBLE_CONCRETE';
     }catch(error){rollbackWalls();this.canvas.dataset.t21F4ProvisionalWalls='HOLD '+String(error).slice(0,180);}
    }
    // registerSurface invalidates the provisional accumulator. Initialize
    // only after the complete surface set is fixed, before first live tick.
    if(this.f4ProvisionalTurfEnabled){
     const paintIndexStartedAt=performance.now();
     this.physics.prepareF4PaintHitIndex(this.f4PhysicalPaintSurfaces);
     recordF4StartupTiming(this.canvas,'paintHitIndexBuildMs',paintIndexStartedAt);
     this.f4ScorePreparationStartedAt=performance.now();
     this.ink.enableF4ProvisionalTurf(!this.f4SpecialProbe);
    }
   }
   // Optical only: retain the existing single directional light and draw budget.
   // Apply only after the actual F4 geometry and CPU world are connected.
   if(f4VisualPolish&&this.f4WholeTrimeshInstalled&&this.f4WholeCpuConnected){
    if(visualKey instanceof Entity&&visualKey.light){
     this.app.scene.ambientLight=new Color(.62,.68,.74);
     visualKey.light.intensity=1.65;
     visualKey.light.color=new Color(1,.97,.91);
     this.canvas.dataset.t21F4VisualPolish='ON';
     this.cpu.enableF4CombatVisualFacing();
    }
   }
   // Preserve the same separately verified source background as the
   // prior native loader. It remains unregistered and strictly optical.
   if(!this.stopReason&&!this.f4WholeTrimeshInstalled){
    try{
     const environment=await loadF3iEnvironmentReview(this.app);
     if(environment){
      if(this.b29OriginalVisualPose)
       applyOriginalVisualRegistration(environment.root,this.b29OriginalVisualPose);
      this.environmentRoot=environment.root;
      this.environmentManifest=environment.manifest;
      environment.root.enabled=true;
      this.canvas.dataset.t21F3iEnvironment='ON';
      const backdrop=this.panel.querySelector('#t21-f3i-environment') as HTMLButtonElement|null;
      if(backdrop&&environment.manifest.backgroundTriangleCount>0){
       backdrop.hidden=false;
       backdrop.textContent='F3J source scenery: ON (B)';
      }
      // F3L may have been toggled off during asynchronous F3I loading.
      this.syncNativeSourceEnvironmentVisibility();
     }
    }catch(error){
     this.environmentError=String(error).slice(0,240);
    }
   }
  }catch(error){
   rollbackWalls();rollbackFloors();
   this.f4WholeStudyNav?.destroy();
   this.f4WholeStudyNav=null;
   if(this.f4WholeTrimeshInstalled){
    this.physics.restoreF4ResearchStaticStage();
    this.ink.setPhysicalPaintBacking(null);
    this.f4WholeTrimeshInstalled=false;
    restoreF4InkGeometry?.();
   }
   if(this.f4WholeTrimeshRequested){
    installed?.disable();
    this.canvas.dataset.t21F4ResearchTrimesh='ERROR';
   }
   // Optional high-detail graphics can never disable source-native movement
   // or fabricate missing collision; keep the unchanged registered stage.
   this.texturedF3lStatus='ERROR';
   this.texturedF3lError=String(error).slice(0,240);
   this.restoreNativeRegisteredStageWhenUvUnverified();
  }finally{
   this.refresh();
  }
 }

 /** Switching to either legacy reference layer must not superimpose it
  * on an already active F3G/F3L full-source optical floor.
  * Real source Stage/Rapier/paint/CPU remain entirely unchanged.
  */
 private releaseFullSourceForLegacyReference(){
  if(this.f4WholeTrimeshInstalled)return;
  if(!this.wholeSourceRoot?.enabled&&!this.texturedF3l?.root.enabled)return;
  if(this.wholeSourceRoot)this.wholeSourceRoot.enabled=false;
  if(this.texturedF3l)this.texturedF3l.root.enabled=false;
  this.sourceCompletion.root.enabled=false;
  this.structures.root.enabled=false;
  this.syncNativeSourceEnvironmentVisibility();
  const button=this.panel.querySelector('#t21-f3g-full') as HTMLButtonElement|null;
  if(button)button.textContent='Full source OBJ: OFF';
 }

 private restoreNativeRegisteredStageWhenUvUnverified():void{
  if(!this.nativeVerifiedStageVisualEligible)return;
  // F3L unavailable: fall back to the ALREADY RENDERED registered
  // collision/paint stage, not to F3E's unregistered floor-like source
  // study. Never promote or display a speculative bridge as walkable.
  if(this.wholeSourceRoot)this.wholeSourceRoot.enabled=false;
  if(this.texturedF3l)this.texturedF3l.root.enabled=false;
  this.sourceCompletion.root.enabled=false;
  this.structures.root.enabled=false;
  this.texturedF3lActive=false;
  this.syncNativeSourceEnvironmentVisibility();
  this.canvas.dataset.t21F3lOriginalTexture='OFF';
  const full=this.panel.querySelector('#t21-f3g-full') as HTMLButtonElement|null;
  if(full)full.textContent='Full source OBJ: OFF';
  const study=this.panel.querySelector('#t21-f3-completion') as HTMLButtonElement|null;
  if(study)study.textContent='Source terrain study: OFF';
  const structures=this.panel.querySelector('#t21-f3-structures') as HTMLButtonElement|null;
  if(structures)structures.textContent='Original source: OFF';
 }

 /** F3I source scenery has no certified coordinate/collision authority.
  * In canonical SOURCE, never leave it above registered-only 25-solid view.
  * Explicit F3G review keeps the independent historical backdrop control. */
 private syncNativeSourceEnvironmentVisibility():void{
  if(!this.nativeVerifiedStageVisualEligible||!this.environmentRoot)return;
  const show=nativeF3iBackdropVisible(
   !!this.texturedF3l?.root.enabled,this.nativeEnvironmentPreferred);
  this.environmentRoot.enabled=show;
  this.canvas.dataset.t21F3iEnvironment=show?'ON':'OFF';
  const b=this.panel.querySelector('#t21-f3i-environment') as HTMLButtonElement|null;
  if(b)b.textContent='F3J source scenery: '+(show?'ON':'OFF')+' (B)';
 }

 private async loadWholeSource(){
  if(this.wholeSourceStatus!=='OFF')return;
  this.wholeSourceStatus='LOADING';
  this.refresh();
  try{
   const installed=await loadF3gWholeSource(this.app);
   if(this.b29OriginalVisualPose)
    applyOriginalVisualRegistration(installed.root,this.b29OriginalVisualPose);
   this.wholeSourceRoot=installed.root;
   // Keep the 25-solid SOURCE stage visible during async UV verification.
   // Unsplit F3G can display unlicensed FloorLine/FloorFence as walkable.
   if(this.nativeVerifiedStageVisualEligible)installed.root.enabled=false;
   this.wholeSourceTriangles=installed.manifest.includedOriginalTriangles;
   this.wholeSourceGroups=installed.manifest.groups.length;
   this.sourceCoverage=installed.manifest.coverage;
   this.sourceSetVisualMode=installed.setVisualMode;
   this.sourceSetRegisteredFloorPriority=installed.setRegisteredFloorPriority;
   this.sourceSetVisualMode(this.sourceVisualMode);
   this.sourceSetRegisteredFloorPriority(this.realPlayerFloorPriority);
   // Review may show F3G immediately. Real native PLAYER instead retains
   // its current registered-floor view until F3L is fully hash-verified.
   if(!this.nativeVerifiedStageVisualEligible){
    this.sourceCompletion.root.enabled=false;
    this.structures.root.enabled=false;
   }
   const f3eButton=this.panel.querySelector('#t21-f3-completion') as HTMLButtonElement|null;
   if(f3eButton)f3eButton.textContent='Source terrain study: OFF';
   const f3Button=this.panel.querySelector('#t21-f3-structures') as HTMLButtonElement|null;
   if(f3Button)f3Button.textContent='Original source: OFF';
   this.wholeSourceStatus='READY';
   const button=this.panel.querySelector('#t21-f3g-full') as HTMLButtonElement|null;
   if(button){button.hidden=false;button.textContent='Full source OBJ: ON';}
   const modeButton=this.panel.querySelector('#t21-f3h-visual-mode') as HTMLButtonElement|null;
   if(modeButton)modeButton.hidden=false;
   try{
    const environment=await loadF3iEnvironmentReview(this.app);
    if(environment){
     if(this.b29OriginalVisualPose)
      applyOriginalVisualRegistration(environment.root,this.b29OriginalVisualPose);
     this.environmentRoot=environment.root;
     this.environmentManifest=environment.manifest;
     // F3J scenery is visible BY DEFAULT only inside the existing
     // exact-SHA T21 full-source review gate. No stage registration.
     environment.root.enabled=true;
     this.canvas.dataset.t21F3iEnvironment='ON';
     const btn=this.panel.querySelector('#t21-f3i-environment') as HTMLButtonElement|null;
     if(btn&&environment.manifest.backgroundTriangleCount>0){
      btn.hidden=false;
      btn.textContent='F3J source scenery: ON (B)';
     }
    }
   }catch(error){
    // F3I failures do not turn off an independently certified F3G source scene.
    this.environmentError=String(error).slice(0,240);
   }
   // Native SOURCE 180s never opens the separately normalized actor
   // showroom. Skip its file fetches, mesh uploads and spare camera
   // entirely; retain the exact gallery in explicit F3G review only.
   if(sourceF3kShowroomEligible(this.b29ExplicitFullSourceReview,
     this.nativeVerifiedStageVisualEligible)){
    try{
     this.familyGallery=await loadF3kGallery(this.app);
     const button=this.panel.querySelector('#t21-f3k-gallery') as HTMLButtonElement|null;
     if(button&&this.familyGallery)button.hidden=false;
    }catch(error){
     this.galleryError=String(error).slice(0,240);
    }
   }
   this.texturedF3lStatus='LOADING';
   try{
    this.texturedF3l=await loadF3lTexturedSource(this.app,
      new URL(location.href).searchParams.get('t21B256')==='opticalAperture',
      new URL(location.href).searchParams.get('t21B257')==='depthAudit');
    if(this.texturedF3l&&this.b29OriginalVisualPose)
     applyOriginalVisualRegistration(this.texturedF3l.root,this.b29OriginalVisualPose);
    this.texturedF3l?.setRegisteredFloorPriority(this.realPlayerFloorPriority);
    this.texturedF3lStatus=this.texturedF3l?'READY':'MISSING';
    const button=this.panel.querySelector('#t21-f3l-textured') as HTMLButtonElement|null;
    if(button&&this.texturedF3l)button.hidden=false;
    // Visible verified original UV textures are the default in explicit
    // full-source review, replacing the previously hidden-until-T behavior.
    // No source pack means the pinned F3G flat stage simply stays active.
    const choice=selectVerifiedSourcePresentation({
     fullSourceReviewRequested:this.b29ExplicitFullSourceReview||
      this.nativeVerifiedStageVisualEligible,
     flatSourceVerified:this.wholeSourceStatus==='READY',
     texturedSourceVerified:this.texturedF3lStatus==='READY'&&!!this.texturedF3l,
     prefersFlat:this.b29PreferFlat,
     nativeRegisteredFloorOnly:this.nativeVerifiedStageVisualEligible
    });
    const wasVisible=this.nativeVerifiedStageVisualEligible||
     !!this.wholeSourceRoot?.enabled;
    if(choice==='F3L_ORIGINAL_UV'&&this.texturedF3l){
     this.texturedF3lActive=true;
     this.wholeSourceRoot!.enabled=false;
     this.texturedF3l.root.enabled=wasVisible;
     this.canvas.dataset.t21F3lOriginalTexture='ON';
     if(button)button.textContent='F3L original textures: ON (T)';
     // Commit the two optical layer changes together only AFTER F3L
     // verification: no temporary flat false bridge during native play.
     if(this.nativeVerifiedStageVisualEligible)
      this.setNativeVerifiedOpticalScene(true);
    }else if(this.texturedF3l){
     this.texturedF3l.root.enabled=false;
     this.canvas.dataset.t21F3lOriginalTexture='OFF';
    }
    if(choice==='F3E_REFERENCE')
     this.restoreNativeRegisteredStageWhenUvUnverified();
   }catch(error){
    this.texturedF3lStatus='ERROR';
    this.texturedF3lError=String(error).slice(0,240);
    this.restoreNativeRegisteredStageWhenUvUnverified();
   }
  }catch(e){
   this.wholeSourceError=String(e).slice(0,320);
   this.wholeSourceStatus=this.wholeSourceError.includes('NOT_INSTALLED_HTTP_404')
    ?'MISSING':'ERROR';
  }
  this.refresh();
 }

 private saveW10B22OwnerReport(){
  const report=this.b22Trial.report();
  if(!report||this.b22Trial.snapshot().status!=='COMPLETE')return;
  const payload={...report,
   exportedAt:new Date().toISOString(),
   browserUserAgent:navigator.userAgent,
   screenPixelRatio:window.devicePixelRatio,
   app:'Browser Ink TPS T21 opt-in source-only practice'};
  const file=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const href=URL.createObjectURL(file);
  const link=document.createElement('a');
  link.href=href;
  link.download='T21_W10B22_OWNER_REAL_GPU_TRIAL.json';
  link.style.display='none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(()=>URL.revokeObjectURL(href),15_000);
 }
 /** W10-B113 one explicit browser-local source-floor evidence save.
  * No automatic uploads, manufactured geometry or score authority. */
 private saveW10B113NativeFoot(){
  if(!this.b112GroundEnabled||
     document.pointerLockElement===this.canvas)return;
  const s=this.snapshot();
  if(!s.b112OriginalHumanGround.enabled)
   throw Error('B113_NATIVE_GROUND_NOT_ENABLED');
  const report=buildB113NativeFloorTrace({
   nativeTick:s.tick,
   humanBody:[s.player.position[0]!,s.player.position[1]!,s.player.position[2]!],
   originalSourceSolids:s.originalSourceSolids,
   originalPaintSurfaces:s.originalPaintSurfaces,
   originalSourceNavigationLinks:s.originalSourceNavigationLinks??0,
   sourceScoreablePromotions:s.sourceScoreablePromotions,
   productionAuthorized:s.productionAuthorized,
   unrestricted4v4Certified:s.unrestricted4v4Certified,
   matchState:s.matchState,stopReason:s.stopReason,
   footLedger:s.b112OriginalHumanGround
  });
  const file=new Blob([JSON.stringify(report,null,2)+'\n'],
   {type:'application/json'});
  const href=URL.createObjectURL(file);
  const link=document.createElement('a');
  link.href=href;
  link.download='T21_W10B113_ORIGINAL_FLOOR_TRACE_TICK_'+s.tick+'.json';
  link.style.display='none';
  document.body.appendChild(link);
  link.click();link.remove();
  window.setTimeout(()=>URL.revokeObjectURL(href),15000);
 }
 /** B62: user-initiated save after real native TIME_UP only.
  * Counts and rates, no positions, private source data or auto uploads.
  */
 private saveW10B62NativeEvidence(){
  if(this.matchState!=='TIME_UP'||this.stopReason)return;
  const report=this.b62NativeEvidence.report();
  if(!report)return;
  // Owner-click only. Include final B400 counts, never original map mesh,
  // grid cell raster, world coordinates, score, or private source records.
  const evidence={...report,
   originalSourceGridReadOnly:b400SourceGridDownloadRecap(
    this.b400FinalOriginalGrid),
   // F4 only: retain the privacy-limited SOURCE summary, but distinguish
   // actual provisional ownership from the permanently unscored official grid.
   ...(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe?{
    provisionalMatch:{mode:'F4_PROVISIONAL_TURF',officialCertification:false,
     floorRegistration:this.canvas.dataset.t21F4ProvisionalFloors??'NOT_REGISTERED',
     nativeTick:this.clock.tick,roundTick:this.roundClock.tick,
     score:this.ink.readF4ProvisionalTurf()}
   }:{})};
  const bytes=new Blob([JSON.stringify(evidence,null,2)+'\n'],
   {type:'application/json'});
  const url=URL.createObjectURL(bytes);
  const a=document.createElement('a');
  a.href=url;
  a.download='T21_W10B62_REAL_SOURCE_NATIVE_180S_SESSION.json';
  a.style.display='none';
  document.body.appendChild(a);
  a.click();a.remove();
  window.setTimeout(()=>URL.revokeObjectURL(url),15000);
 }
 private updateW10B22OwnerTrial(){
  const status=this.b22Trial.snapshot().status;
  if(status!=='ARMED'&&status!=='RUNNING')return;
  // Derive owner-visible state only from the REAL current simulation.
  const progress=this.traffic.snapshot();
  const now=performance.now();
  this.b22Trial.frame(now,{
   inputActive:document.pointerLockElement===this.canvas,
   paused:this.paused,
   stopped:!!this.stopReason,
   physicsTick:this.clock.tick,
   realHumanShots:this.stats.shotsFired,
   cpuInkImpacts:this.stats.cpuProjectilePaintHits,
   cpuPatrolMeters:progress.sourcePatrol.travelMeters,
   originalSolids:this.rawStage.solids.length,
   originalPaintSurfaces:this.rawStage.paintSurfaces.length,
   originalNavLinks:this.rawStage.navigationLinks?.length??0,
   scoreablePromotions:0,
   cameraBlocked:this.camera.sourcePracticeViewSnapshot().geometryClipped
  });
  const trial=this.b22Trial.snapshot(now);
  if(trial.status==='RUNNING')
   this.b22TrialStatus.textContent='LIVE '+trial.label+
    ' · '+trial.secondsLeft+'s left · keep playing; original 4v4 remains HOLD.';
  if(trial.status==='COMPLETE'){
   this.b22TrialStatus.textContent='COMPLETE · NATIVE restored. Save JSON locally.';
   this.b22SaveButton.hidden=false;
  }
  if(trial.status==='ABORTED')
   this.b22TrialStatus.textContent='ABORTED · '+trial.stopReason+
    ' · NATIVE restored. Start again if needed.';
 }
 private setB254NativeVisualIsolation(mode:B254NativeVisualMode){
  const p=new URL(location.href).searchParams;
  // The B253 original UV material may reveal opaque native actor proxies
  // THROUGH an unregistered source wall. This diagnosis is NEVER gameplay.
  if(!this.paused||this.matchState!=='STAGING'||this.stopReason||
     this.b203FullRound||!this.b253InkSafeVisualEnabled||
     this.survey.snapshot().active||this.galleryIndex>=0||
     document.pointerLockElement===this.canvas||
     !this.texturedF3l?.root.enabled||
     !b253VerifiedInkVisualOptIn(p,
      this.texturedF3l.manifest.totalTriangles,
      this.texturedF3l.manifest.textures.length))
   throw Error('B254_ONLY_FROZEN_RESEARCH_VIEW_CAN_HIDE_ACTOR_RENDER');
  const actor=this.app.root.findByName('Player') as Entity|null;
  const bots=(this.cpu as unknown as {
   bots:{id:string;entity:Entity}[]
  }).bots;
  if(!actor?.render||bots.length!==7||
     bots.some(b=>!b.entity.render)||
     this.canvas.dataset.t21B248Visual==='EIGHT_NATIVE_ACTORS_RENDER_ONLY')
   throw Error('B254_NATIVE_ACTOR_RENDER_SOURCE_DRIFT');
  const flags=b254ActorRenderFlags(mode);
  actor.render.enabled=flags.playerVisible;
  for(const b of bots)b.entity.render!.enabled=flags.cpuVisible;
  this.canvas.dataset.t21B254VisualIsolation=mode;
  return {mode,cpuRendersVisible:flags.cpuVisible?7:0,
   playerRenderVisible:flags.playerVisible,
   sourceCpuCount:bots.length,sourceIdLabels:bots.map(b=>b.id),
   ...B254_NATIVE_VISUAL_AUTHORITY};
 }
 /** B255: reversible native SOURCE render-only A/B under explicit URL. */
 private setB255SourceActorPresentation(mode:B255ActorPresentation){
  if(mode!=='CAPSULE'&&mode!=='HUMANOID')
   throw Error('B255_UNKNOWN_ACTOR_STUDY_MODE');
  const params=new URL(location.href).searchParams;
  const actor=this.app.root.findByName('Player') as Entity|null;
  const bots=(this.cpu as unknown as {bots:{id:string;entity:Entity}[]}).bots;
  if(!b255ActorReviewEligible(params,{
   paused:this.paused,staging:this.matchState==='STAGING',
   stopped:!!this.stopReason,fullRound:this.b203FullRound,
   pointerLocked:document.pointerLockElement===this.canvas,
   otherStudyActive:this.survey.snapshot().active||this.galleryIndex>=0,
   inkSafeEnabled:this.b253InkSafeVisualEnabled,
   verifiedUvActive:!!this.texturedF3l?.root.enabled&&
    this.texturedF3lStatus==='READY',
   sourceTriangles:this.texturedF3l?.manifest.totalTriangles??0,
   verifiedTextures:this.texturedF3l?.manifest.textures.length??0,
   existingCpuActors:bots.length,registeredSolids:this.rawStage.solids.length,
   paintableSurfaces:this.rawStage.paintSurfaces.length,
   genuineLinks:this.rawStage.navigationLinks?.length??0,
   scoreableSurfaces:0
  })||!actor?.render||bots.some(b=>!b.entity.render)||
     (this.canvas.dataset.t21B254VisualIsolation!==undefined&&
      this.canvas.dataset.t21B254VisualIsolation!=='ALL'))
   throw Error('B255_ONLY_GENUINE_FROZEN_UV_ACTOR_STUDY');
  const humanoid=mode==='HUMANOID';
  this.player.setB248VisualShown(humanoid);
  this.cpu.setB248VisualsShown(humanoid);
  this.canvas.dataset.t21B248Visual='B255_RESEARCH_ACTOR_DRAW_ONLY';
  this.canvas.dataset.t21B255ActorPresentation=mode;
  return {mode,existingPlayerActor:1,existingCpuActors:bots.length,
   genuineCpuIds:bots.map(b=>b.id),nativeCapsulesVisible:!humanoid,
   humanoidVisualsVisible:humanoid,...B255_ACTOR_REVIEW_AUTHORITY};
 }
 /** B268: one original-source-only frozen actor silhouette A/B/A.
  * Eight existing actor render children, no gameplay or camera changes. */
 private setB268SourceActorComposition(mode:B268RenderVariant){
  if(!b268VariantAccepted(mode))
   throw Error('B268_INVALID_SOURCE_ACTOR_RESEARCH_STYLE');
  const uv=this.texturedF3l;
  const actor=this.app.root.findByName('Player') as Entity|null;
  const bots=(this.cpu as unknown as {bots:{id:string;entity:Entity}[]}).bots;
  const p=new URL(location.href).searchParams;
  if(mode==='B269_REAR_IDENTITY'&&p.get('t21B269')!=='rearIdentity')
   throw Error('B269_OPT_IN_ORIGINAL_SOURCE_ACTOR_ART_RESEARCH_REQUIRED');
  if(!uv||!actor?.render||bots.length!==7||
     !b268RenderResearchGate(p,{
      paused:this.paused,staging:this.matchState==='STAGING',
      stopped:!!this.stopReason,fullRound:this.b203FullRound,
      pointerLocked:document.pointerLockElement===this.canvas,
      verifiedUv:this.texturedF3lStatus==='READY'&&uv.root.enabled,
      inkSafe:this.b253InkSafeVisualEnabled,
      humanoid:this.canvas.dataset.t21B255ActorPresentation==='HUMANOID',
      surveyActive:this.survey.snapshot().active||this.galleryIndex>=0,
      cameraBaseline:(this.canvas.dataset.t21B258CameraProfile??'BASELINE')==='BASELINE',
      qaFocusOff:this.canvas.dataset.t21B262QaFocus!=='ON',
      b256Off:this.canvas.dataset.t21B256OpticalAperture!=='ON',
      solidCount:this.rawStage.solids.length,
      paintSurfaceCount:this.rawStage.paintSurfaces.length,
      navCount:this.rawStage.navigationLinks?.length??0,scoreableCount:0,
      triangles:uv.manifest.totalTriangles,
      textureCount:uv.manifest.textures.length,cpuCount:bots.length,
      rasterBaseline:(this.canvas.dataset.t21B259RasterLayer??'BASELINE')==='BASELINE',
      metalRestored:!this.canvas.dataset.t21B260HiddenMaterial
     })||
     (this.canvas.dataset.t21B254VisualIsolation!==undefined&&
      this.canvas.dataset.t21B254VisualIsolation!=='ALL')||
     !this.b45SourceSurfaces.every(s=>!s.isScoreable&&
      this.ink.getSurface(s.id)===s))
   throw Error('B268_FROZEN_PINNED_SOURCE_ACTOR_STUDY_UNAUTHORIZED');
  const actors=[actor,...bots.map(b=>b.entity)];
  if(actors.some(a=>!a.render||
    a.children.filter(x=>x.name==='B248:GEAR_VISUAL').length!==1))
   throw Error('B268_ORIGINAL_ACTOR_RENDER_IDENTITY_DRIFT');
  const visuals=actors.map(a=>b248ExistingSourceActorVisual(a));
  if(visuals.some(v=>!v))
   throw Error('B268_EXISTING_ACTOR_RENDER_KIT_NOT_INSTALLED');
  const old=this.canvas.dataset.t21B268ActorComposition??'B248_ORIGINAL';
  if(!b268VariantAccepted(old))
   throw Error('B268_UNVERIFIED_PREVIOUS_ACTOR_STYLE');
  for(const visual of visuals)visual!.setResearchVariant(mode);
  this.canvas.dataset.t21B268ActorComposition=mode;
  return {mode,priorStyle:old,existingNativeActors:actors.length,
   existingCpuActorIds:bots.map(b=>b.id),source:'25/17/26/0' as const,
   realOriginalPaintSurfaces:this.b45SourceSurfaces.length,
   ...B268_VISUAL_AUTHORITY};
 }
 /** B288: never alter source actor world position, physics, real ink
  * or score; only change the existing B248/B268/B269 art mesh.
  * Explicit frozen source combat mode and strict original 25/17/26/0. */
 private setB288FrozenSourceActorVisual(mode:B268RenderVariant){
  const player=this.app.root.findByName('Player') as Entity|null;
  const bots=(this.cpu as unknown as {bots:{id:string;entity:Entity}[]}).bots;
  const actors=player?[player,...bots.map(b=>b.entity)]:[];
  const visuals=actors.map(x=>b248ExistingSourceActorVisual(x));
  const scoreable=this.b45SourceSurfaces.filter(s=>s.isScoreable).length;
  const eligible=b288FrozenVisualStudyEligible({
   url:new URL(location.href).searchParams,
   selectedNativeCombat:this.canvas.dataset.t21B192HumanCombat==='REAL_SOURCE_ONLY',
   fullRound:this.b203FullRound,paused:this.paused,nativeTick:this.clock.tick,
   matchState:this.matchState,stopReason:this.stopReason,
   pointerLocked:document.pointerLockElement===this.canvas,
   surveyActive:this.survey.snapshot().active,
   galleryActive:this.galleryIndex>=0,
   nativeRenderer:this.canvas.dataset.t21F3Renderer??'',
   originalSolids:this.rawStage.solids.length,
   originalPaint:this.rawStage.paintSurfaces.length,
   originalLinks:this.rawStage.navigationLinks?.length??0,
   scoreable,cpuActorIds:bots.map(b=>b.id),
   playerRenderInstalled:!!player?.render&&
    !!player.children.find(x=>x.name==='B248:GEAR_VISUAL'),
   sourceVisualsInstalled:actors.filter((a,i)=>
    !!a.render&&!!visuals[i]&&
    a.children.filter(x=>x.name==='B248:GEAR_VISUAL').length===1).length,
   actorBodyRelocations:this.snapshot().cpu.physicalFootRelocations
  },mode);
  if(!eligible)throw Error('B288_FROZEN_REAL_SOURCE_ACTOR_STUDY_UNAUTHORIZED');
  const previous=this.canvas.dataset.t21B288SourceActorStyle??'B248_ORIGINAL';
  if(!b268VariantAccepted(previous))
   throw Error('B288_UNKNOWN_PRIOR_ACTOR_STYLE');
  for(const visual of visuals)visual!.setResearchVariant(mode);
  this.canvas.dataset.t21B288SourceActorStyle=mode;
  return {mode,previous,actualRealCpuIds:bots.map(b=>b.id),
   ...B288_ART_RESEARCH_AUTHORITY};
 }
 /** B289 art study: after true source human movement and real ink,
  * compare existing actor art on the SAME genuinely paused native round. */
 private setB289RealInPlayActorVisual(mode:B268RenderVariant,
  origin:readonly [number,number,number]){
  if(origin.length!==3||origin.some(x=>!Number.isFinite(x)))
   throw Error('B289_INVALID_NATIVE_INITIAL_FOOT');
  const actual=this.snapshot();
  const here=actual.player.position;
  const meters=Math.hypot(
   (here[0]??NaN)-origin[0],(here[1]??NaN)-origin[1],
   (here[2]??NaN)-origin[2]);
  const player=this.app.root.findByName('Player') as Entity|null;
  const bots=(this.cpu as unknown as {bots:{id:string;entity:Entity}[]}).bots;
  const actors=player?[player,...bots.map(x=>x.entity)]:[];
  const visuals=actors.map(x=>b248ExistingSourceActorVisual(x));
  const valid=b289RealSourceInPlayArtEligible({
   url:new URL(location.href).searchParams,
   selectedNativeCombat:this.canvas.dataset.t21B192HumanCombat==='REAL_SOURCE_ONLY',
   fullRound:this.b203FullRound,paused:this.paused,nativeTick:this.clock.tick,
   matchState:this.matchState,stopReason:this.stopReason,
   pointerLocked:document.pointerLockElement===this.canvas,
   surveyActive:this.survey.snapshot().active,
   galleryActive:this.galleryIndex>=0,nativeRenderer:actual.renderer,
   originalSolids:this.rawStage.solids.length,
   originalPaint:this.rawStage.paintSurfaces.length,
   originalLinks:this.rawStage.navigationLinks?.length??0,
   scoreable:this.b45SourceSurfaces.filter(x=>x.isScoreable).length,
   cpuActorIds:bots.map(x=>x.id),
   playerRenderInstalled:!!player?.render&&
    !!player.children.find(x=>x.name==='B248:GEAR_VISUAL'),
   sourceVisualsInstalled:actors.filter((x,i)=>!!x.render&&
    !!visuals[i]&&
    x.children.filter(y=>y.name==='B248:GEAR_VISUAL').length===1).length,
   actorBodyRelocations:actual.cpu.physicalFootRelocations,
   acceptedHumanShots:actual.shotsFired,
   actualHumanPaintCells:actual.b23HumanInkFeedback.humanChangedCells,
   genuinePlayerTravelMeters:meters,
   timeRemainingSeconds:actual.timeRemainingSeconds
  },mode);
  if(!valid)throw Error('B289_REAL_NATIVE_INPLAY_ART_STUDY_UNAUTHORIZED');
  const previous=this.canvas.dataset.t21B289ActorVariant??'B248_ORIGINAL';
  if(!b268VariantAccepted(previous))
   throw Error('B289_BAD_PREVIOUS_REAL_ACTOR_RENDER');
  for(const visual of visuals)visual!.setResearchVariant(mode);
  this.canvas.dataset.t21B289ActorVariant=mode;
  return {mode,previous,actualPlayerTravelMeters:meters,
   realHumanShots:actual.shotsFired,
   realHumanChangedCells:actual.b23HumanInkFeedback.humanChangedCells,
   realOriginalTick:actual.tick,
   actualCpuIds:bots.map(x=>x.id),...B289_NATIVE_ART_AUTHORITY};
 }
 /** B256 shader-only aperture in authentic, pinned, nonproduction SOURCE UV.
  * Uses screen-relative fragment attenuation, never a synthetic collision. */
 private setB256SourceOpticalAperture(on:boolean){
  const p=new URL(location.href).searchParams;
  if(!this.texturedF3l||!b256SourceOpticalEligible(p,{
   paused:this.paused,staging:this.matchState==='STAGING',
   fullRound:this.b203FullRound,stopReason:!!this.stopReason,
   pointerLocked:document.pointerLockElement===this.canvas,
   verifiedUv:this.texturedF3lStatus==='READY'&&
    !!this.texturedF3l.root.enabled,
   inkSafe:this.b253InkSafeVisualEnabled,
   humanoid:this.canvas.dataset.t21B255ActorPresentation==='HUMANOID',
   sourceTriangles:this.texturedF3l.manifest.totalTriangles,
   textures:this.texturedF3l.manifest.textures.length,
   solids:this.rawStage.solids.length,paintable:this.rawStage.paintSurfaces.length,
   navLinks:this.rawStage.navigationLinks?.length??0,scoreable:0
  }))
   throw Error('B256_UNAUTHORIZED_OR_UNVERIFIED_SOURCE_OPTICAL_APERTURE');
  const out=this.texturedF3l.setB256OpticalAperture(
   on,this.canvas.width,this.canvas.height);
  this.canvas.dataset.t21B256OpticalAperture=on?'ON':'OFF';
  return {...out,...B256_OPTICAL_AUTHORITY};
 }
 /** B257: read-only exact source optical ray vs real certified Rapier ray.
  * Never changes camera, actor, original triangles or physical stage. */
 private auditB257OriginalDepthComposition(){
  const p=new URL(location.href).searchParams;
  const texture=this.texturedF3l;
  const bots=(this.cpu as unknown as {bots:{id:string;entity:Entity}[]}).bots;
  if(!texture||!b257AuditEligible(p,{
   paused:this.paused,staging:this.matchState==='STAGING',
   fullRound:this.b203FullRound,pointerLocked:document.pointerLockElement===this.canvas,
   stopped:!!this.stopReason,
   otherStudy:this.survey.snapshot().active||this.galleryIndex>=0,
   verifiedUv:this.texturedF3lStatus==='READY'&&!!texture.root.enabled,
   inkSafe:this.b253InkSafeVisualEnabled,
   humanoid:this.canvas.dataset.t21B255ActorPresentation==='HUMANOID',
   b256Active:this.canvas.dataset.t21B256OpticalAperture==='ON',
   solids:this.rawStage.solids.length,
   paintable:this.rawStage.paintSurfaces.length,
   links:this.rawStage.navigationLinks?.length??0,scoreable:0,
   triangles:texture.manifest.totalTriangles,
   textures:texture.manifest.textures.length,cpuCount:bots.length
  }))throw Error('B257_ONLY_REAL_FROZEN_NATIVE_SOURCE_DEPTH_AUDIT');
  const cam=this.playerCameraEntity.camera;
  if(!cam)throw Error('B257_NO_NATIVE_SOURCE_CAMERA');
  const width=this.canvas.width,height=this.canvas.height;
  const vec=(v:Vec3):[number,number,number]=>[v.x,v.y,v.z];
  const actorProjection=(id:string,v:Vec3)=>{
   const screen=cam.worldToScreen(v);
   const head=cam.worldToScreen(new Vec3(v.x,v.y+1.4,v.z));
   return {id,worldPositionMeters:vec(v),
    screenCenterPx:[screen.x,screen.y,screen.z],
    screenHeadPx:[head.x,head.y,head.z],
    projectedHeadToCenterPx:Math.hypot(head.x-screen.x,head.y-screen.y),
    insideCanvas:screen.x>=0&&screen.x<=width&&
     screen.y>=0&&screen.y<=height};
  };
  const samples=B257_SCREEN_PROBES.map(({id,x,y})=>{
   const from=cam.screenToWorld(x*width,y*height,cam.nearClip);
   const to=cam.screenToWorld(x*width,y*height,60);
   const optical=texture.auditB257OriginalStaticRay(from,to);
   const physical=this.physics.castStageSegment(from,to,'camera');
   return {id,screenUv:[x,y],rayOriginMeters:vec(from),
    rayEndMeters:vec(to),originalTrianglesScanned:optical.scannedTriangles,
    originalOpticalNearest:optical.nearest,
    originalOpticalFirstSixGroups:optical.nearestGroups,
    certifiedRapierNearest:physical?{
     solidId:physical.solidId,distanceMeters:physical.distance,
     pointMeters:vec(physical.point)
    }:null,
    opticalBeforeCertifiedRapier:!!optical.nearest&&
     (!physical||optical.nearest.distanceMeters<physical.distance),
    opticalMinusRapierDistanceMeters:optical.nearest&&physical?
     optical.nearest.distanceMeters-physical.distance:null};
  });
  const player=this.player.getPosition(new Vec3());
  return {
   schema:'B257_NATIVE_CAMERA_OPTICAL_AND_RAPIER_3D_RAY_AUDIT',
   sameFrozenSourceTick:this.clock.tick,
   cameraWorldMeters:vec(this.playerCameraEntity.getPosition()),
   cameraForwardWorld:vec(this.playerCameraEntity.forward),
   viewportPixels:[width,height],
   cameraSettings:this.camera.sourcePracticeViewSnapshot(),
   actualActorScreenProjections:[
    actorProjection('HUMAN',player),
    ...bots.map(b=>actorProjection(b.id,b.entity.getPosition()))
   ],
   rays:samples,
   opticalMaterialGroups:texture.manifest.materials.length,
   sourceOriginalTriangles:texture.manifest.totalTriangles,
   verifiedSourceTextures:texture.manifest.textures.length,
   originalActorPlacementMatricesRecovered:false,
   ...B257_AUDIT_AUTHORITY
  };
 }
 /** B259: exact existing native StageRoot and original UV DRAW entities.
  * This is a paused diagnostic, not a game presentation candidate.
  * Rapier stage, paint atlas, actor poses and Recast never change.
  */
 private setB259SourceRasterLayer(mask:B259RasterMask){
  if(!B259_RASTER_MASKS.includes(mask))
   throw Error('B259_UNKNOWN_SOURCE_RASTER_LAYER');
  const uv=this.texturedF3l;
  const stage=this.app.root.findByName('StageRoot') as Entity|null;
  const bots=(this.cpu as unknown as {bots:{id:string;entity:Entity}[]}).bots;
  if(!uv||!b259RasterEligible(new URL(location.href).searchParams,{
   paused:this.paused,staging:this.matchState==='STAGING',
   stopped:!!this.stopReason,fullRound:this.b203FullRound,
   pointerLocked:document.pointerLockElement===this.canvas,
   otherStudy:this.survey.snapshot().active||this.galleryIndex>=0,
   verifiedUv:this.texturedF3lStatus==='READY'&&!!uv.root.enabled,
   inkSafe:this.b253InkSafeVisualEnabled,
   humanoid:this.canvas.dataset.t21B255ActorPresentation==='HUMANOID',
   b256Active:this.canvas.dataset.t21B256OpticalAperture==='ON',
   cameraBaseline:(this.canvas.dataset.t21B258CameraProfile??'BASELINE')==='BASELINE',
   solids:this.rawStage.solids.length,
   paintable:this.rawStage.paintSurfaces.length,
   links:this.rawStage.navigationLinks?.length??0,scoreable:0,
   triangles:uv.manifest.totalTriangles,
   textures:uv.manifest.textures.length,cpuCount:bots.length
  })||!stage?.enabled)
   throw Error('B259_FROZEN_PINNED_SOURCE_LAYER_AUDIT_UNAUTHORIZED');
  const materials=uv.manifest.materials;
  const original=uv.root.children;
  const paint=stage.children.filter(c=>c.name.startsWith('PaintSurface:'));
  const solids=stage.children.filter(c=>!c.name.startsWith('PaintSurface:'));
  const renderSolids=this.rawStage.solids.filter(s=>s.render);
  if(original.length!==materials.length||
     original.some((c,i)=>!(c instanceof Entity)||!c.render||
      c.name!=='T21F3L:ORIGINAL_STATIC_'+materials[i]!.name+'_NO_COLLISION')||
     paint.length!==17||paint.some(c=>!(c instanceof Entity)||!c.render||
      !this.b45SourceSurfaces.some(s=>c.name==='PaintSurface:'+s.id))||
     solids.length!==renderSolids.length||
     solids.some(c=>!renderSolids.some(s=>s.id===c.name)))
   throw Error('B259_SOURCE_RENDER_IDENTITY_NOT_VERIFIED');
  // GraphNode.enabled removes and reinserts MeshInstances into render layers.
  // For 0.09..0.86-alpha original UV, that can alter transparent draw
  // ordering EVEN AFTER the nodes are re-enabled. Only change the existing
  // MeshInstance.visible bit: never detach any renderer or alter alpha/depth.
  const collectMeshes=(root:Entity)=>{
   const all:Array<{visible:boolean}>=[];
   const stack:Entity[]=[root];
   while(stack.length){
    const node=stack.pop()!;
    if(node.render)all.push(...node.render.meshInstances);
    for(const child of node.children){
     if(!(child instanceof Entity))
      throw Error('B259_UNKNOWN_SOURCE_DRAW_NODE');
     stack.push(child);
    }
   }
   if(!all.length)throw Error('B259_SOURCE_DRAW_MESHES_MISSING');
   return all;
  };
  const originalMeshes=original.map(c=>collectMeshes(c as Entity));
  const paintMeshes=paint.map(c=>collectMeshes(c as Entity));
  const solidMeshes=solids.map(c=>collectMeshes(c as Entity));
  const previous=(this.canvas.dataset.t21B259RasterLayer??'BASELINE') as B259RasterMask;
  if(!B259_RASTER_MASKS.includes(previous))
   throw Error('B259_UNEXPECTED_PRIOR_DRAW_MASK');
  // Never mutate half the scene if another system changed rendering.
  if(originalMeshes.some((row,i)=>row.some(m=>
     m.visible!==b259UvVisible(previous,materials[i]!.kind)))||
     paintMeshes.some(row=>row.some(m=>
      m.visible!==b259NativeVisible(previous,'PAINT')))||
     solidMeshes.some(row=>row.some(m=>
      m.visible!==b259NativeVisible(previous,'SOLID'))))
   throw Error('B259_SOURCE_RENDER_VISIBILITY_DRIFT');
  originalMeshes.forEach((row,i)=>row.forEach(m=>{
   m.visible=b259UvVisible(mask,materials[i]!.kind);
  }));
  for(const row of paintMeshes)for(const m of row)
   m.visible=b259NativeVisible(mask,'PAINT');
  for(const row of solidMeshes)for(const m of row)
   m.visible=b259NativeVisible(mask,'SOLID');
  this.canvas.dataset.t21B259RasterLayer=mask;
  return {mask,originalGroups:original.length,
   originalTriangles:uv.manifest.totalTriangles,
   originalVisibleGroups:materials.filter(m=>b259UvVisible(mask,m.kind)).length,
   realPaintSurfaces:paint.length,realSolidRenderGroups:solids.length,
   paintDrawVisible:b259NativeVisible(mask,'PAINT'),
   solidDrawVisible:b259NativeVisible(mask,'SOLID'),
   exactSourceRenderIdentityVerified:true,...B259_RASTER_AUTHORITY};
 }
 /** B260 original SHA-verified UV material optical isolation only.
  * Never alter physics, paint, actor, alpha/depth or source mesh bytes. */
 private setB260SourceMaterialHidden(name:string|null){
  if(name!==null&&!b260Target(name))
   throw Error('B260_UNKNOWN_ORIGINAL_UV_MATERIAL');
  const uv=this.texturedF3l;
  const stage=this.app.root.findByName('StageRoot') as Entity|null;
  const bots=(this.cpu as unknown as {bots:{id:string;entity:Entity}[]}).bots;
  if(!uv||!stage?.enabled||!b260SourceGate(
   new URL(location.href).searchParams,{
    paused:this.paused,staging:this.matchState==='STAGING',
    stopped:!!this.stopReason,fullRound:this.b203FullRound,
    pointerLocked:document.pointerLockElement===this.canvas,
    otherStudy:this.survey.snapshot().active||this.galleryIndex>=0,
    verifiedUv:this.texturedF3lStatus==='READY'&&!!uv.root.enabled,
    inkSafe:this.b253InkSafeVisualEnabled,
    humanoid:this.canvas.dataset.t21B255ActorPresentation==='HUMANOID',
    b256Active:this.canvas.dataset.t21B256OpticalAperture==='ON',
    cameraBaseline:(this.canvas.dataset.t21B258CameraProfile??'BASELINE')==='BASELINE',
    solids:this.rawStage.solids.length,
    paintable:this.rawStage.paintSurfaces.length,
    links:this.rawStage.navigationLinks?.length??0,scoreable:0,
    triangles:uv.manifest.totalTriangles,
    textures:uv.manifest.textures.length,cpuCount:bots.length
   },this.canvas.dataset.t21B259RasterLayer??'BASELINE'))
   throw Error('B260_FROZEN_PINNED_SOURCE_MATERIAL_AUDIT_UNAUTHORIZED');
  const source=uv.manifest.materials,children=uv.root.children;
  if(source.length!==children.length||
     !B260_SOURCE_TARGETS.every(t=>
      source.filter(m=>m.name===t.name&&m.kind===t.kind).length===1)||
     source.reduce((sum,m)=>sum+m.triangles,0)!==57578)
   throw Error('B260_ORIGINAL_MATERIAL_SOURCE_IDENTITY_INVALID');
  const prior=this.canvas.dataset.t21B260HiddenMaterial||null;
  if(prior!==null&&!b260Target(prior))
   throw Error('B260_UNKNOWN_PREVIOUS_MATERIAL');
  const rows=children.map((child,i)=>{
   const expected='T21F3L:ORIGINAL_STATIC_'+source[i]!.name+'_NO_COLLISION';
   if(!(child instanceof Entity)||child.name!==expected||
      !child.render||child.render.meshInstances.length!==1)
    throw Error('B260_SOURCE_RENDERER_PROVENANCE_INVALID');
   return child.render.meshInstances;
  });
  if(rows.some((row,i)=>row.some(mesh=>
       mesh.visible!==b260DrawVisible(source[i]!.name,prior))))
   throw Error('B260_ORIGINAL_MATERIAL_RENDERER_DRIFT');
  const paint=stage.children.filter(c=>c.name.startsWith('PaintSurface:'));
  const solids=stage.children.filter(c=>!c.name.startsWith('PaintSurface:'));
  // Certified original solids can be footprint parents with multiple
  // existing rendered child pieces (TestStage.buildSolid). Checking
  // parent.render rejects valid stage geometry; recurse without changing it.
  if(paint.length!==17||paint.some(c=>!(c instanceof Entity)||!c.render||
      !this.b45SourceSurfaces.some(surface=>c.name==='PaintSurface:'+surface.id)||
      !b260NestedDrawGroupVisible(c))||
     solids.length!==this.rawStage.solids.filter(s=>s.render).length||
     solids.some(c=>!(c instanceof Entity)||
      !this.rawStage.solids.some(s=>s.id===c.name&&s.render)||
      !b260NestedDrawGroupVisible(c)))
   throw Error('B260_NATIVE_PAINT_OR_SOLIDS_DISPLAY_DRIFT');
  rows.forEach((row,i)=>row.forEach(m=>{
   m.visible=b260DrawVisible(source[i]!.name,name);
  }));
  this.canvas.dataset.t21B260HiddenMaterial=name??'';
  const selected=b260Target(name);
  return {hiddenMaterial:name,materialKind:selected?.kind??null,
   hiddenTriangles:source.find(m=>m.name===name)?.triangles??0,
   sourceMaterialGroups:source.length,
   originalVisibleGroups:source.filter(m=>b260DrawVisible(m.name,name)).length,
   verifiedSourceTextures:uv.manifest.textures.length,
   actualPaintDisplayGroups:paint.length,
   existingSolidDisplayGroups:solids.length,
   exactSourceMaterialIdentityVerified:true,...B260_SOURCE_AUTHORITY};
 }
 /** B261 read-only actual rendering pass audit, no draw-state changes. */
 private auditB261SourceRenderOrder(){
  const uv=this.texturedF3l;
  const stage=this.app.root.findByName('StageRoot') as Entity|null;
  const bots=(this.cpu as unknown as {bots:{id:string;entity:Entity}[]}).bots;
  if(!uv||!stage?.enabled||!b261SourceGate(
   new URL(location.href).searchParams,{
    paused:this.paused,staging:this.matchState==='STAGING',
    stopped:!!this.stopReason,fullRound:this.b203FullRound,
    pointerLocked:document.pointerLockElement===this.canvas,
    otherStudy:this.survey.snapshot().active||this.galleryIndex>=0,
    verifiedUv:this.texturedF3lStatus==='READY'&&!!uv.root.enabled,
    inkSafe:this.b253InkSafeVisualEnabled,
    humanoid:this.canvas.dataset.t21B255ActorPresentation==='HUMANOID',
    b256Active:this.canvas.dataset.t21B256OpticalAperture==='ON',
    cameraBaseline:(this.canvas.dataset.t21B258CameraProfile??'BASELINE')==='BASELINE',
    solids:this.rawStage.solids.length,
    paintable:this.rawStage.paintSurfaces.length,
    links:this.rawStage.navigationLinks?.length??0,scoreable:0,
    triangles:uv.manifest.totalTriangles,textures:uv.manifest.textures.length,
    cpuCount:bots.length
   },this.canvas.dataset.t21B259RasterLayer??'BASELINE',
   this.canvas.dataset.t21B260HiddenMaterial||null))
   throw Error('B261_FROZEN_SOURCE_RENDER_ORDER_GATE_UNAUTHORIZED');
  const materials=uv.manifest.materials;
  const index=materials.findIndex(m=>m.name==='Fld_Temple01_Glass01'&&
   m.kind==='GLASS');
  if(index<0||materials.filter(m=>m.name==='Fld_Temple01_Glass01').length!==1||
     uv.root.children.length!==materials.length||
     materials.reduce((n,m)=>n+m.triangles,0)!==57578)
   throw Error('B261_SOURCE_MATERIAL_IDENTITY_DRIFT');
  const target=uv.root.children[index];
  if(!(target instanceof Entity)||target.name!==
      'T21F3L:ORIGINAL_STATIC_Fld_Temple01_Glass01_NO_COLLISION'||
     !target.render||target.render.meshInstances.length!==1)
   throw Error('B261_GLASS_RENDER_IDENTITY_DRIFT');
  const paint=stage.children.filter(c=>c.name.startsWith('PaintSurface:'));
  const world=this.app.scene.layers.getLayerByName('World');
  if(!world||paint.length!==17||paint.some(c=>
    !(c instanceof Entity)||!c.render||c.render.meshInstances.length!==1||
    !this.b45SourceSurfaces.some(s=>c.name==='PaintSurface:'+s.id)))
   throw Error('B261_NATIVE_PAINT_RENDER_IDENTITY_DRIFT');
  const glass=target.render.meshInstances[0]!,m=glass.material;
  const paintFacts=paint.map(c=>{
   const e=c as Entity,mesh=e.render!.meshInstances[0]!,mat=mesh.material;
   return {name:e.name,layers:[...e.render!.layers],
    visible:mesh.visible,blendType:mat.blendType,depthWrite:mat.depthWrite,
    depthTest:mat.depthTest,drawBucket:mesh.drawBucket};
  });
  return {nativeTick:this.clock.tick,
   ...classifyB261SourceDrawState({
    glass:{name:materials[index]!.name,kind:materials[index]!.kind,
     layers:[...target.render.layers],visible:glass.visible,
     blendType:m.blendType,depthWrite:m.depthWrite,
     depthTest:m.depthTest,drawBucket:glass.drawBucket},
    paint:paintFacts,
    world:{id:world.id,opaqueSortMode:world.opaqueSortMode,
     transparentSortMode:world.transparentSortMode}
   })};
 }
 /** B262 frozen QA panel visibility study: no PlayCanvas/source writes. */
 private setB262QaPanelFocused(on:boolean){
  const uv=this.texturedF3l;
  const stage=this.app.root.findByName('StageRoot') as Entity|null;
  const bots=(this.cpu as unknown as {bots:{id:string;entity:Entity}[]}).bots;
  const tab=this.b262QaReopenButton;
  if(typeof on!=='boolean'||!uv||!stage?.enabled||!tab||
    !b262QaFocusEligible(new URL(location.href).searchParams,{
     paused:this.paused,staging:this.matchState==='STAGING',
     stopped:!!this.stopReason,fullRound:this.b203FullRound,
     pointerLocked:document.pointerLockElement===this.canvas,
     otherStudy:this.survey.snapshot().active||this.galleryIndex>=0,
     verifiedUv:this.texturedF3lStatus==='READY'&&!!uv.root.enabled,
     inkSafe:this.b253InkSafeVisualEnabled,
     humanoid:this.canvas.dataset.t21B255ActorPresentation==='HUMANOID',
     b256Active:this.canvas.dataset.t21B256OpticalAperture==='ON',
     cameraBaseline:(this.canvas.dataset.t21B258CameraProfile??'BASELINE')==='BASELINE',
     solids:this.rawStage.solids.length,paintable:this.rawStage.paintSurfaces.length,
     links:this.rawStage.navigationLinks?.length??0,scoreable:0,
     triangles:uv.manifest.totalTriangles,textures:uv.manifest.textures.length,
     cpuCount:bots.length
    },this.canvas.dataset.t21B259RasterLayer??'BASELINE',
    this.canvas.dataset.t21B260HiddenMaterial||null))
   throw Error('B262_PAUSED_SOURCE_QA_FOCUS_UNAUTHORIZED');
  const prev=this.canvas.dataset.t21B262QaFocus==='ON';
  if(this.panel.hidden!==prev||tab.hidden!==!prev||
    this.rawStage.solids.length!==25||this.rawStage.paintSurfaces.length!==17||
    this.rawStage.navigationLinks?.length!==26||
    uv.manifest.totalTriangles!==57578)
   throw Error('B262_QA_PANEL_RESTORE_STATE_DRIFT');
  this.panel.hidden=on;tab.hidden=!on;
  this.canvas.dataset.t21B262QaFocus=on?'ON':'OFF';
  return {active:on,fullQaControlsRestored:!on,
   ...b262FocusPresentation(on)};
 }
 /** B263: inspect ACTUAL ownerGrid cells and project only samples to the
  * genuine fixed native camera. This does not paint or reveal occluded ink. */
 private auditB263NativePaintProjection(){
  const uv=this.texturedF3l;
  const bots=(this.cpu as unknown as {bots:{id:string;entity:Entity}[]}).bots;
  const stage=this.app.root.findByName('StageRoot') as Entity|null;
  const cam=this.playerCameraEntity.camera;
  if(!uv||!stage?.enabled||!cam||
   !b263ScreenWitnessGate(new URL(location.href).searchParams,{
    paused:this.paused,staging:this.matchState==='STAGING',
    stopped:!!this.stopReason,fullRound:this.b203FullRound,
    pointerLocked:document.pointerLockElement===this.canvas,
    otherStudy:this.survey.snapshot().active||this.galleryIndex>=0,
    verifiedUv:this.texturedF3lStatus==='READY'&&!!uv.root.enabled,
    inkSafe:this.b253InkSafeVisualEnabled,
    humanoid:this.canvas.dataset.t21B255ActorPresentation==='HUMANOID',
    b256Active:this.canvas.dataset.t21B256OpticalAperture==='ON',
    cameraBaseline:(this.canvas.dataset.t21B258CameraProfile??'BASELINE')==='BASELINE',
    solids:this.rawStage.solids.length,
    paintable:this.rawStage.paintSurfaces.length,
    links:this.rawStage.navigationLinks?.length??0,scoreable:0,
    triangles:uv.manifest.totalTriangles,textures:uv.manifest.textures.length,
    cpuCount:bots.length
   },this.canvas.dataset.t21B259RasterLayer??'BASELINE',
   this.canvas.dataset.t21B260HiddenMaterial||null,
   this.canvas.dataset.t21B262QaFocus==='ON')||
   this.b45SourceSurfaces.length!==17||
   this.b45SourceSurfaces.some(s=>s.isScoreable||
    this.ink.getSurface(s.id)!==s))
   throw Error('B263_NATIVE_OWNER_GRID_CAMERA_AUDIT_UNAUTHORIZED');
  const width=this.canvas.width,height=this.canvas.height;
  const proof=b263ReadNativeInkProjection(this.b45SourceSurfaces,
   world=>{
    const s=cam.worldToScreen(new Vec3(world.x,world.y,world.z));
    return {x:s.x,y:s.y,z:s.z};
   },width,height);
  return {nativeTick:this.clock.tick,
   cameraWorld:[this.playerCameraEntity.getPosition().x,
    this.playerCameraEntity.getPosition().y,
    this.playerCameraEntity.getPosition().z],
   ...proof};
 }
 /** B293 genuine paused native human-shot ink ownership sightline
  * in real camera, not fabricated painted pixels or modified render passes. */
 private auditB293ActualInkViewport(origin:readonly [number,number,number]){
  const s=this.snapshot(),uv=this.texturedF3l;
  const stage=this.app.root.findByName('StageRoot') as Entity|null;
  const cam=this.playerCameraEntity.camera;
  const render=stage?.children.filter((x):x is Entity=>
   x instanceof Entity&&x.name.startsWith('PaintSurface:'))??[];
  const realFoot=s.player.position;
  const travel=origin.length===3&&origin.every(Number.isFinite)?
   Math.hypot(realFoot[0]!-origin[0],realFoot[1]!-origin[1],
    realFoot[2]!-origin[2]):NaN;
  const same=this.b45SourceSurfaces.length===17&&
   this.b45SourceSurfaces.every(x=>!x.isScoreable&&
    this.ink.getSurface(x.id)===x);
  const gate=b293Eligible({
   url:new URL(location.href).searchParams,tick:s.tick,
   phase:this.matchState,paused:this.paused,
   locked:document.pointerLockElement===this.canvas,stopped:!!this.stopReason,
   fullRound:this.b203FullRound,shots:s.shotsFired,
   cells:s.b23HumanInkFeedback.humanChangedCells,travel,
   renderer:s.renderer,uvTriangles:uv?.manifest.totalTriangles??0,
   textures:uv?.manifest.textures.length??0,
   sourceVisible:!!uv?.root.enabled&&this.texturedF3lStatus==='READY'&&
    this.b253InkSafeVisualEnabled&&!!stage?.enabled,
   solids:this.rawStage.solids.length,paint:this.rawStage.paintSurfaces.length,
   links:this.rawStage.navigationLinks?.length??0,
   scoreable:this.b45SourceSurfaces.filter(x=>x.isScoreable).length,
   paintMeshes:render.filter(e=>!!e.render&&
    e.render.meshInstances.length===1&&e.render.meshInstances[0]!.visible).length,
   samePaintInstances:same,
   cameraUnchanged:(this.canvas.dataset.t21B258CameraProfile??'BASELINE')==='BASELINE'&&
    (this.canvas.dataset.t21B259RasterLayer??'BASELINE')==='BASELINE'&&
    !this.canvas.dataset.t21B260HiddenMaterial,
   actorRelocations:s.cpu.physicalFootRelocations
  });
  if(!gate||!cam||render.length!==17)
   throw Error('B293_REAL_NATIVE_INK_VIEWPORT_FORBIDDEN_'+JSON.stringify({
    tick:s.tick,paused:this.paused,phase:this.matchState,
    locked:document.pointerLockElement===this.canvas,shots:s.shotsFired,
    cells:s.b23HumanInkFeedback.humanChangedCells,travel,
    stage:!!stage?.enabled,uv:uv?.root.enabled,
    inkSafe:this.b253InkSafeVisualEnabled,
    textures:uv?.manifest.textures.length,
    sourceMeshCount:render.length,
    sourceMeshVisible:render.filter(x=>x.render?.meshInstances[0]?.visible).length,
    originalPaintObjects:same,originalCameraBaseline:
     (this.canvas.dataset.t21B258CameraProfile??'BASELINE')==='BASELINE',
    b259:this.canvas.dataset.t21B259RasterLayer??'BASELINE',
    b260:this.canvas.dataset.t21B260HiddenMaterial??'',
    cpuMoves:s.cpu.physicalFootRelocations,
    urlB293:new URL(location.href).searchParams.get('t21B293') }));
  const projection=b263ReadNativeInkProjection(this.b45SourceSurfaces,
   point=>{const x=cam.worldToScreen(new Vec3(point.x,point.y,point.z));
    return {x:x.x,y:x.y,z:x.z};},
   this.canvas.width,this.canvas.height,96);
  const classification=b293QuantifyInkProjections(
   projection,this.canvas.width,this.canvas.height);
  return {sourceUvOptIn:{
    f3lOriginalUvLoaded:!!uv,
    f3lOriginalUvEnabled:!!uv?.root.enabled,
    f3lInkSafeOptIn:this.b253InkSafeVisualEnabled,
    verifiedF3lUvTriangles:uv?.manifest.totalTriangles??0,
    verifiedF3lTextureCount:uv?.manifest.textures.length??0,
    notRequiredForRegisteredSourcePaint:true as const
   },nativeTick:s.tick,actualHumanShots:s.shotsFired,
   actualHumanPaintCells:s.b23HumanInkFeedback.humanChangedCells,
   nativePhase:this.matchState,cameraPosition:this.playerCameraEntity
    .getPosition().toArray(),originalStageAuthority:'25/17/26/0' as const,
   registeredSourcePaintRenderMeshes:render.length,
   visibleSourcePaintRenderMeshes:render.filter(x=>
    x.render?.meshInstances[0]?.visible).length,
   originalSourceUvTriangles:uv?.manifest.totalTriangles??0,
   ...classification, nativeWorldEdited:false as const,
   paintedSourceMeshesEdited:false as const};
 }
 /** B294 after real input: read actual 17 source paint renderer uniforms,
  * strict genuine B293 source gate, no framebuffer/atlas writes. */
 private auditB294SourceInkShaderBindings(
  origin:readonly [number,number,number]){
  const native=this.auditB293ActualInkViewport(origin);
  const root=this.app.root.findByName('StageRoot') as Entity|null;
  if(!root)throw Error('B294_TRUE_SOURCE_STAGE_MISSING');
  const matches=(a:unknown,expected:readonly number[])=>{
   if(!a||typeof a!=='object'||!('length' in a))return false;
   const actual=a as ArrayLike<number>;
   return actual.length===expected.length&&expected.every((v,i)=>
    typeof actual[i]==='number'&&Number.isFinite(actual[i])&&
    Math.abs(actual[i]-v)<.00002);
  };
  const rows=this.b45SourceSurfaces.map(surface=>{
   const e=root.findByName('PaintSurface:'+surface.id) as Entity|null;
   const mi=e?.render?.meshInstances[0];
   const m=mi?.material;
   const sourceRect=surface.atlasRect;
   const uv=sourceRect?surfaceTextureUvRect(surface,sourceRect):null;
   return {surfaceId:surface.id,
    existingSourceMesh:!!mi&&!!e?.render&&
     e.render.meshInstances.length===1,
    visible:mi?.visible===true&&e?.render?.enabled===true,
    atlasSameTexture:b294ParameterData(m?.getParameter('uInkAtlas'))===this.atlas.texture,
    atlasRectMatches:!!uv&&matches(b294ParameterData(m?.getParameter('uAtlasRect')),
     [uv.x,uv.y,uv.width,uv.height]),
    teamAUniformMatches:matches(b294ParameterData(m?.getParameter('uTeamAColor')),
     GAME_CONFIG.visual.teamA),
    teamBUniformMatches:matches(b294ParameterData(m?.getParameter('uTeamBColor')),
     GAME_CONFIG.visual.teamB),
    neutralUniformMatches:matches(b294ParameterData(m?.getParameter('uNeutralColor')),
     GAME_CONFIG.visual.neutral)
   };
  });
  const status=b294ClassifySourceAtlasBindings(
   rows,this.b45SourceSurfaces.length);
  return {nativeTick:native.nativeTick,
   realHumanChangedCells:native.actualHumanPaintCells,
   sourceUvOptIn:native.sourceUvOptIn,
   ...status,
   shaderRows:rows,
   originalSourceRegisteredOnly:true as const,
   originalPhysicalStage:'25/17/26/0' as const};
 }
 /** B298: real source paint renders only; no source/gameplay edits.
  * Requires exact B293 real human ink evidence when entering B. */
 private setB298NativePaintDrawHidden(hidden:boolean,
  origin:readonly [number,number,number]){
  const n=this.snapshot(),root=this.app.root.findByName('StageRoot');
  const entities=this.b45SourceSurfaces.map(p=>
   root?.findByName('PaintSurface:'+p.id) as Entity|null);
  const meshes=entities.map(e=>e?.render?.meshInstances[0]??null);
  const matches=entities.every((e,i)=>
   !!e&&e.render?.meshInstances.length===1&&
   this.ink.getSurface(this.b45SourceSurfaces[i]!.id)===
    this.b45SourceSurfaces[i]&&!this.b45SourceSurfaces[i]!.isScoreable);
  if(!b298PaintDrawEligible({
   enabled:new URL(location.href).searchParams.get('t21B298')==='paintDrawAba',
   paused:this.paused,locked:document.pointerLockElement===this.canvas,
   stopped:!!this.stopReason,fullRound:this.b203FullRound,
   tick:n.tick,phase:this.matchState,shots:n.shotsFired,
   cells:n.b23HumanInkFeedback.humanChangedCells,
   source:[this.rawStage.solids.length,this.b45SourceSurfaces.length,
    this.rawStage.navigationLinks?.length??0,
    this.b45SourceSurfaces.filter(p=>p.isScoreable).length],
   nativePaintMeshes:meshes.filter(Boolean).length,
   visibleMeshes:meshes.filter(m=>m?.visible===true).length,
   ownerReferencesExact:matches,
   originalActorStyle:(this.canvas.dataset.t21B289ActorVariant??
    'B248_ORIGINAL')==='B248_ORIGINAL',
   physicalActorRelocations:n.cpu.physicalFootRelocations,
   hiddenAtTick:this.b298HiddenTick,requestHide:hidden
  })||origin.length!==3||!origin.every(Number.isFinite))
   throw Error('B298_REAL_SOURCE_PAINT_RENDER_ABA_GATE_REJECTED');
  if(hidden)this.auditB293ActualInkViewport(origin);
  for(const m of meshes)m!.visible=!hidden;
  this.b298HiddenTick=hidden?n.tick:null;
  return {hidden,nativeTick:n.tick,paintRenderers:17,
   visibleRenderers:meshes.filter(m=>m!.visible).length,
   authority:'25/17/26/0' as const,
   nativeGameplayEdited:false as const,
   originalOwnerGridEdited:false as const,
   gpuInkAtlasEdited:false as const,
   artAccepted:false as const,productionAuthorized:false as const};
 }
 /** B300: original shader neutral UNIFORM ONLY; actual team colors,
  * real ink atlas, owner-grid, geometry, source/physics/nav untouched. */
 private setB300NativeNeutralTone(
  tone:B300NativeTone,origin:readonly [number,number,number]){
  const n=this.snapshot(),root=this.app.root.findByName('StageRoot');
  const entities=this.b45SourceSurfaces.map(p=>
   root?.findByName('PaintSurface:'+p.id) as Entity|null);
  const meshes=entities.map(e=>e?.render?.meshInstances[0]??null);
  const sameOwner=entities.every((e,i)=>
   !!e&&e.render?.meshInstances.length===1&&
   this.ink.getSurface(this.b45SourceSurfaces[i]!.id)===
    this.b45SourceSurfaces[i]&&!this.b45SourceSurfaces[i]!.isScoreable);
  if(!b300NativeToneEligible({
   optIn:new URL(location.href).searchParams.get('t21B300')==='nativeNeutralArt',
   paused:this.paused,pointerLocked:document.pointerLockElement===this.canvas,
   stopped:!!this.stopReason,originalFullRound:this.b203FullRound,
   phase:this.matchState,nativeTick:n.tick,actualHumanShots:n.shotsFired,
   actualOwnedPaintCells:n.b23HumanInkFeedback.humanChangedCells,
   sourceBoundary:[this.rawStage.solids.length,
    this.b45SourceSurfaces.length,this.rawStage.navigationLinks?.length??0,
    this.b45SourceSurfaces.filter(p=>p.isScoreable).length],
   meshCount:meshes.filter(Boolean).length,
   visibleMeshes:meshes.filter(m=>m?.visible===true).length,
   registeredOwnerObjectsExact:sameOwner,
   originalActorStyle:(this.canvas.dataset.t21B289ActorVariant??
    'B248_ORIGINAL')==='B248_ORIGINAL',
   relocatedActors:n.cpu.physicalFootRelocations,
   current:this.b300TrialMode,requested:tone,
   startedAtTick:this.b300TrialStartedTick
  })||origin.length!==3||!origin.every(Number.isFinite))
   throw Error('B300_GENUINE_NEUTRAL_UNIFORM_ART_TRIAL_FORBIDDEN');
  // Verify *all* real current data and reference identities before any
  // uniform is modified, avoiding partial 17-mesh mutations on failure.
  if(this.b300TrialMode==='ORIGINAL')
   this.auditB294SourceInkShaderBindings(origin);
  const refs=new Map<string,Float32Array>();
  for(let i=0;i<meshes.length;i++){
   const m=meshes[i]!.material;
   const sid=this.b45SourceSurfaces[i]!.id;
   const col=b294ParameterData(m.getParameter('uNeutralColor'));
   if(!(col instanceof Float32Array)||col.length!==3||
      b294ParameterData(m.getParameter('uInkAtlas'))!==this.atlas.texture)
    throw Error('B300_EXISTING_NATIVE_NEUTRAL_SHADER_PARAMETER_MISSING');
   const expected=B300_NATIVE_NEUTRAL_TONES[this.b300TrialMode];
   if(!expected.every((v,k)=>Math.abs(col[k]!-v)<.00002))
    throw Error('B300_UNEXPECTED_PREVIOUS_GPU_NEUTRAL_TONE');
   refs.set(sid,col);
  }
  if(tone==='SLATE'){
   this.auditB293ActualInkViewport(origin);
   this.b300OriginalParameterRefs=refs;
   this.b300TrialStartedTick=n.tick;
  }
  const chosen=B300_NATIVE_NEUTRAL_TONES[tone];
  for(let i=0;i<meshes.length;i++){
   const material=meshes[i]!.material;
   const sid=this.b45SourceSurfaces[i]!.id;
   const color=tone==='ORIGINAL'
    ?this.b300OriginalParameterRefs!.get(sid)!
    :new Float32Array(chosen);
   if(!color||color.length!==3)
    throw Error('B300_ORIGINAL_COLOR_IDENTITY_MISSING');
   material.setParameter('uNeutralColor',color);
  }
  this.b300TrialMode=tone;
  if(tone==='ORIGINAL'){
   this.b300TrialStartedTick=null;
   this.b300OriginalParameterRefs=null;
   this.auditB294SourceInkShaderBindings(origin);
  }
  this.canvas.dataset.t21B300NeutralArt=tone;
  return {tone,nativeTick:n.tick,existingOriginalMeshes:17,
   neutralUniformOnly:true as const,originalPaintAtlasUntouched:true as const,
   originalTeamColorsUntouched:true as const,
   nativeWorldUntouched:true as const,source:'25/17/26/0' as const,
   artAccepted:false as const,productionAuthorized:false as const};
 }
 /** B302: original shader team A ink UNIFORM ONLY; original Team B and neutral colors,
  * real ink atlas, owner-grid, geometry, source/physics/nav untouched. */
 private setB302NativeTeamATone(
  tone:B302NativeTeamATone,origin:readonly [number,number,number]){
  const n=this.snapshot(),root=this.app.root.findByName('StageRoot');
  const entities=this.b45SourceSurfaces.map(p=>
   root?.findByName('PaintSurface:'+p.id) as Entity|null);
  const meshes=entities.map(e=>e?.render?.meshInstances[0]??null);
  const sameOwner=entities.every((e,i)=>
   !!e&&e.render?.meshInstances.length===1&&
   this.ink.getSurface(this.b45SourceSurfaces[i]!.id)===
    this.b45SourceSurfaces[i]&&!this.b45SourceSurfaces[i]!.isScoreable);
  if(!b302NativeTeamAEligible({
   optIn:new URL(location.href).searchParams.get('t21B302')==='realInkContrast',
   paused:this.paused,pointerLocked:document.pointerLockElement===this.canvas,
   stopped:!!this.stopReason,originalFullRound:this.b203FullRound,
   phase:this.matchState,nativeTick:n.tick,actualHumanShots:n.shotsFired,
   actualOwnedPaintCells:n.b23HumanInkFeedback.humanChangedCells,
   sourceBoundary:[this.rawStage.solids.length,
    this.b45SourceSurfaces.length,this.rawStage.navigationLinks?.length??0,
    this.b45SourceSurfaces.filter(p=>p.isScoreable).length],
   meshCount:meshes.filter(Boolean).length,
   visibleMeshes:meshes.filter(m=>m?.visible===true).length,
   registeredOwnerObjectsExact:sameOwner,
   originalActorStyle:(this.canvas.dataset.t21B289ActorVariant??
    'B248_ORIGINAL')==='B248_ORIGINAL',
   relocatedActors:n.cpu.physicalFootRelocations,
   current:this.b302TrialMode,requested:tone,
   startedAtTick:this.b302TrialStartedTick
  })||origin.length!==3||!origin.every(Number.isFinite))
   throw Error('B302_GENUINE_TEAM_A_UNIFORM_ART_TRIAL_FORBIDDEN');
  // Verify *all* real current data and reference identities before any
  // uniform is modified, avoiding partial 17-mesh mutations on failure.
  if(this.b302TrialMode==='ORIGINAL')
   this.auditB294SourceInkShaderBindings(origin);
  const refs=new Map<string,Float32Array>();
  for(let i=0;i<meshes.length;i++){
   const m=meshes[i]!.material;
   const sid=this.b45SourceSurfaces[i]!.id;
   const col=b294ParameterData(m.getParameter('uTeamAColor'));
   if(!(col instanceof Float32Array)||col.length!==3||
      b294ParameterData(m.getParameter('uInkAtlas'))!==this.atlas.texture)
    throw Error('B302_EXISTING_NATIVE_TEAM_A_SHADER_PARAMETER_MISSING');
   const expected=B302_NATIVE_TEAM_A_TONES[this.b302TrialMode];
   if(!expected.every((v,k)=>Math.abs(col[k]!-v)<.00002))
    throw Error('B302_UNEXPECTED_PREVIOUS_GPU_TEAM_A_TONE');
   refs.set(sid,col);
  }
  if(tone==='DEEP'){
   this.auditB293ActualInkViewport(origin);
   this.b302OriginalParameterRefs=refs;
   this.b302TrialStartedTick=n.tick;
  }
  const chosen=B302_NATIVE_TEAM_A_TONES[tone];
  for(let i=0;i<meshes.length;i++){
   const material=meshes[i]!.material;
   const sid=this.b45SourceSurfaces[i]!.id;
   const color=tone==='ORIGINAL'
    ?this.b302OriginalParameterRefs!.get(sid)!
    :new Float32Array(chosen);
   if(!color||color.length!==3)
    throw Error('B302_ORIGINAL_COLOR_IDENTITY_MISSING');
   material.setParameter('uTeamAColor',color);
  }
  this.b302TrialMode=tone;
  if(tone==='ORIGINAL'){
   this.b302TrialStartedTick=null;
   this.b302OriginalParameterRefs=null;
   this.auditB294SourceInkShaderBindings(origin);
  }
  this.canvas.dataset.t21B302TeamAArt=tone;
  return {tone,nativeTick:n.tick,existingOriginalMeshes:17,
   teamAUniformOnly:true as const,originalPaintAtlasUntouched:true as const,
   originalTeamBColorUntouched:true as const,
   nativeWorldUntouched:true as const,source:'25/17/26/0' as const,
   artAccepted:false as const,productionAuthorized:false as const};
 }
 /** B304: paused real-play optic comparison; the Rapier-clipped
  * camera pose, aim, movement and all game state are NOT modified. */
 private setB304NativePaintedCameraFov(
  mode:B304RealFov,origin:readonly [number,number,number]){
  const n=this.snapshot(),cam=this.playerCameraEntity.camera;
  const root=this.app.root.findByName('StageRoot');
  const meshes=this.b45SourceSurfaces.map(p=>
   (root?.findByName('PaintSurface:'+p.id) as Entity|null)
    ?.render?.meshInstances[0]??null);
  if(!cam||!b304CameraEligible({
   optIn:new URL(location.href).searchParams.get('t21B304')==='nativePaintedOptics',
   paused:this.paused,pointerLocked:document.pointerLockElement===this.canvas,
   stopped:!!this.stopReason,originalFullRound:this.b203FullRound,
   phase:this.matchState,nativeTick:n.tick,shots:n.shotsFired,
   paintCells:n.b23HumanInkFeedback.humanChangedCells,
   source:[this.rawStage.solids.length,this.b45SourceSurfaces.length,
    this.rawStage.navigationLinks?.length??0,
    this.b45SourceSurfaces.filter(p=>p.isScoreable).length],
   renderMeshes:meshes.filter(Boolean).length,
   visibleMeshes:meshes.filter(m=>m?.visible===true).length,
   originalActors:(this.canvas.dataset.t21B289ActorVariant??
    'B248_ORIGINAL')==='B248_ORIGINAL',
   relocatedActors:n.cpu.physicalFootRelocations,
   current:this.b304TrialMode,requested:mode,
   startedAtTick:this.b304TrialStartedTick,currentFov:cam.fov
  })||origin.length!==3||!origin.every(Number.isFinite))
   throw Error('B304_GENUINE_SOURCE_PAINTED_FOV_STUDY_FORBIDDEN');
  if(mode==='WIDE'){
   this.auditB294SourceInkShaderBindings(origin);
   this.auditB293ActualInkViewport(origin);
   this.b304TrialStartedTick=n.tick;
   this.b304OriginalFov=cam.fov;
  }
  cam.fov=mode==='ORIGINAL'?this.b304OriginalFov!:B304_REAL_FOV[mode];
  this.b304TrialMode=mode;
  if(mode==='ORIGINAL'){
   this.b304TrialStartedTick=null;
   this.b304OriginalFov=null;
   this.auditB294SourceInkShaderBindings(origin);
  }
  this.canvas.dataset.t21B304NativePaintedCameraFov=mode;
  return {mode,nativeTick:n.tick,fovDegrees:cam.fov,
   onlyPausedOpticalFovChanged:true as const,
   cameraWorldPositionUnchanged:true as const,
   actorSourceAndPaintDataUnchanged:true as const,
   originalSource:'25/17/26/0' as const,
   official4v4Certified:false as const,artAccepted:false as const,
   productionAuthorized:false as const};
 }
 /** B305 actor-draw attribution on the real post-ink frozen source.
  * Uses installed B248 visual switches, not actor entity/collider removal. */
 private setB305RealActorDrawHidden(
  hidden:boolean,origin:readonly [number,number,number]){
  const n=this.snapshot();
  const player=this.app.root.findByName('Player') as Entity|null;
  const bots=(this.cpu as unknown as {bots:{id:string;entity:Entity}[]}).bots;
  const actors=player?[player,...bots.map(x=>x.entity)]:[];
  const visuals=actors.map(x=>b248ExistingSourceActorVisual(x));
  const originalHumanVisible=actors.filter(x=>
   x.children.find(y=>y.name==='B248:GEAR_VISUAL')?.enabled===true).length;
  if(!b305NativeActorDrawEligible({
   optIn:new URL(location.href).searchParams.get('t21B305')==='actorDrawWitness',
   paused:this.paused,pointerLocked:document.pointerLockElement===this.canvas,
   stopped:!!this.stopReason,fullRound:this.b203FullRound,
   phase:this.matchState,tick:n.tick,shots:n.shotsFired,
   paintCells:n.b23HumanInkFeedback.humanChangedCells,
   source:[this.rawStage.solids.length,this.b45SourceSurfaces.length,
    this.rawStage.navigationLinks?.length??0,
    this.b45SourceSurfaces.filter(x=>x.isScoreable).length],
   actors:actors.length,visuals:visuals.filter(Boolean).length,
   originalHumanVisible,
   originalActorStyle:(this.canvas.dataset.t21B289ActorVariant??
    'B248_ORIGINAL')==='B248_ORIGINAL',
   relocations:n.cpu.physicalFootRelocations,
   cameraFov:this.playerCameraEntity.camera?.fov??NaN,
   hiddenAtTick:this.b305ActorHiddenTick,requestHide:hidden
  })||origin.length!==3||!origin.every(Number.isFinite))
   throw Error('B305_NATIVE_SOURCE_ACTOR_DRAW_WITNESS_FORBIDDEN');
  if(hidden)this.auditB294SourceInkShaderBindings(origin);
  // B307: normal setEnabled(false) reveals the original primitive capsule.
  // This opt-in audit suppresses both render paths, not the actor Entity.
  const drawState=()=>actors.map(x=>{
   const find=(name:string)=>x.children.find(y=>y.name===name)?.enabled===true;
   return {hasRender:!!x.render,primitiveVisible:x.render?.enabled===true,
    humanVisible:find('B248:GEAR_VISUAL'),
    compactVisible:find('B268:RESEARCH_ONLY_COMPACT_SILHOUETTE'),
    identityVisible:find('B269:RESEARCH_ONLY_REAR_IDENTITY'),
    flowVisible:find('B292:RESEARCH_ONLY_ORGANIC_SILHOUETTE'),
    squidVisible:find('B248:SQUID_VISUAL')};
  });
  if(hidden&&!b307ActorDrawVisibilityProof(drawState(),false))
   throw Error('B307_EIGHT_ACTOR_BASELINE_NOT_ORIGINAL');
  for(const visual of visuals)visual!.setAuditDrawHidden(hidden);
  const complete=b307ActorDrawVisibilityProof(drawState(),hidden);
  if(!complete){
   for(const visual of visuals)visual!.setAuditDrawHidden(false);
   throw Error('B307_EIGHT_ACTOR_DRAW_SUBTREE_MISMATCH');
  }
  this.b305ActorHiddenTick=hidden?n.tick:null;
  if(!hidden)this.auditB294SourceInkShaderBindings(origin);
  this.canvas.dataset.t21B305ActorDraw=hidden?'HIDDEN':'ORIGINAL';
  return {hidden,nativeTick:n.tick,actors:8,visuals:8,
   allEightDrawSubtreesVerified:complete as true,
   fallbackPrimitiveDraws:0 as const,
   originalSourceAuthority:'25/17/26/0' as const,
   playerAndCpuPositionsUnchanged:true as const,
   originalInkAndMaterialUniformsUnchanged:true as const,
   renderOnly:true as const,sourceColliderCountAdded:0 as const,
   scoreablePromotions:0 as const,artAccepted:false as const,
   full4v4Certified:false as const,productionAuthorized:false as const};
 }
 /** B308: no proposed route may pass merely because two surfaces
  * look close. Query real native Recast without moving the actor or path. */
 private auditB308NativeOtherPaintSurfaceRoutes(
  origin:readonly [number,number,number]){
  const n=this.snapshot();
  const human=n.player.position;
  const moved=origin.length===3&&origin.every(Number.isFinite)?
   Math.hypot(...human.map((x,i)=>x-origin[i]!)):NaN;
  if(!b308NativeRouteOpportunityGate({
   requested:new URL(location.href).searchParams.get('t21B308')===
    'originalOtherSurfacePath',
   paused:this.paused,locked:document.pointerLockElement===this.canvas,
   stopped:!!this.stopReason,fullRound:this.b203FullRound,
   phase:this.matchState,tick:n.tick,shots:n.shotsFired,
   humanCells:n.b23HumanInkFeedback.humanChangedCells,
   movedMeters:moved,
   originalActors:(this.canvas.dataset.t21B289ActorVariant??
    'B248_ORIGINAL')==='B248_ORIGINAL',
   actorsRelocated:n.cpu.physicalFootRelocations,
   solids:this.rawStage.solids.length,paint:this.b45SourceSurfaces.length,
   links:this.rawStage.navigationLinks?.length??0,
   scoreable:this.b45SourceSurfaces.filter(x=>x.isScoreable).length
  })||this.b45SourceSurfaces.some(x=>this.ink.getSurface(x.id)!==x))
   throw Error('B308_GENUINE_SOURCE_17_NAV_ROUTE_AUDIT_UNAUTHORIZED');
  const owner=this.auditB293ActualInkViewport(origin);
  const player=new Vec3(...human);
  const finite=(x:number)=>Number.isFinite(x)?x:null;
  const rows=this.b45SourceSurfaces.map(surface=>{
   const f=b271NativeFootprintProbes(surface);
   const probe=f.probes[0]!;
   if(!probe||f.probes.length<1)
    throw Error('B308_NO_ACTIVE_ORIGINAL_SOURCE_SURFACE_PROBE');
   const target=new Vec3(...probe.world);
   const path=this.nav.auditPath(player,target,.6);
   const original=owner.paintSurfacesWithOwner.find(
    x=>x.surfaceId===surface.id);
   const actualOwned=original?.owned??0;
   if(actualOwned!==f.ownedCells)
    throw Error('B308_ORIGINAL_OWNER_GRID_AND_PAINT_LEDGER_DISAGREE');
   const navCandidate=b308NativePathIsOnlyCandidate({
    querySuccess:path.querySuccess,pointCount:path.pointCount,
    startSnap:path.startSnapDistanceMeters,
    endSnap:path.endSnapDistanceMeters,
    endpointError:path.endpointErrorMeters,reachedTarget:path.reachedTarget
   });
   // B310: first original native Recast path is reused; the two
   // other ORIGINAL ACTIVE footprint probes are read-only.
   const nativeProbes=f.probes.map((cell,i)=>{
    const point=new Vec3(...cell.world);
    const p=i===0?path:this.nav.auditPath(player,point,.6);
    const foot=this.physics.castCharacterFootSupport(
     new Vec3(point.x,point.y+
      PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,point.z),
     PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,'HUMAN');
    const gap=foot?Math.abs(foot.point.y-point.y):null;
    return {grid:cell.grid,world:cell.world,owner:cell.owner,
     navCandidate:b308NativePathIsOnlyCandidate({
      querySuccess:p.querySuccess,pointCount:p.pointCount,
      startSnap:p.startSnapDistanceMeters,endSnap:p.endSnapDistanceMeters,
      endpointError:p.endpointErrorMeters,reachedTarget:p.reachedTarget}),
     startSnap:finite(p.startSnapDistanceMeters),
     endSnap:finite(p.endSnapDistanceMeters),pathPointCount:p.pointCount,
     endError:finite(p.endpointErrorMeters),
     footSolidId:foot?.solidId??null,footGapMeters:gap,
     footObserved:foot!==null&&gap!==null&&gap<=.4};
   });
   return {surfaceId:surface.id,actualOwnerCells:actualOwned,
    activeFootprintCells:f.activeCells,
    sourceCellWorld:probe.world,
    playerToCellEuclideanMeters:player.distance(target),
    startSnapDistanceMeters:finite(path.startSnapDistanceMeters),
    endSnapDistanceMeters:finite(path.endSnapDistanceMeters),
    nativePathQuerySuccess:path.querySuccess,
    nativePathPointCount:path.pointCount,
    nativePathEndpointErrorMeters:finite(path.endpointErrorMeters),
    nativePathReachesSnappedTarget:path.reachedTarget,
    strictNativeNavCandidateOnly:navCandidate,
    nativeProbes
   };
  });
  return {nativeTick:n.tick,actualPlayerPosition:human,
   actualHumanShots:n.shotsFired,
   actualHumanPaintCells:n.b23HumanInkFeedback.humanChangedCells,
   genuinePlayerTravelMeters:moved,
   ...b308SummarizeNativeOriginalSurfaces(rows,owner.actualOwnerCells),
   b310NativeThreeFootProbes:b310CheckOriginalTripleRoutes(
    rows.map(r=>({surfaceId:r.surfaceId,owned:r.actualOwnerCells,
     active:r.activeFootprintCells,probes:r.nativeProbes})),
    owner.actualOwnerCells)};
 }

 /** K3-only original native ink authority: read actual Team.A cells on the
  * registered SOURCE ramp. A cyan screen pixel or a painted cell on another
  * surface cannot authorize a squid OWN recovery. No gameplay writes.
  */
 private auditK3NativeOwnRampCells(){
  const n=this.snapshot();
  const rampId='UndertowT21D:right-low-route-ramp-positive-z';
  const paintId=rampId+':paint';
  const ground=n.b112OriginalHumanGround;
  if(sourceCanonicalPlayableMode(location.href)===null||
     !this.b203FullRound||this.matchState!=='PLAYING'||
     this.paused||this.stopReason||
     document.pointerLockElement!==this.canvas||
     n.originalSourceSolids!==25||n.originalPaintSurfaces!==17||
     n.originalSourceNavigationLinks!==26||
     n.sourceScoreablePromotions!==0||n.productionAuthorized!==false||
     n.unrestricted4v4Certified!==false||
     n.cpu.cpu.length!==7||n.cpu.freeCombatEnabled!==true||
     n.cpu.physicalFootRelocations!==0||
     // The snapshot has a genuine union: enabled:false has no KCC
     // witness fields. Narrow to enabled:true before accessing them.
     ground.enabled!==true||
     ground.genuineKccGrounded!==true||
     ground.lastOriginalSourceHitId!==rampId)
    throw Error('K3_REAL_NATIVE_RAMP_OWNER_READ_FORBIDDEN');
  const surface=this.b45SourceSurfaces.find(x=>x.id===paintId);
  if(!surface||surface.isScoreable||
     this.ink.getSurface(paintId)!==surface||
     (surface.baseFlags&SurfaceFlags.Swimmable)===0)
    throw Error('K3_REAL_SOURCE_PAINT_AUTHORITY_MISSING');
  const body=this.player.getPosition(new Vec3());
  const off=PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters;
  const footSupport=this.physics.castCharacterFootSupport(
   body,off,this.player.currentMode);
  if(footSupport?.solidId!==rampId||
     Math.abs(body.y-off-footSupport.point.y)>.12)
   throw Error('K3_REAL_NATIVE_RAMP_FOOT_SUPPORT_MISSING');
  const sample=this.ink.sampleWorld(
   footSupport.point,.4,SurfaceFlags.Swimmable,SurfaceFlags.Wall,
   candidate=>candidate.id===paintId);
  type Cell={grid:[number,number];world:[number,number,number];
   distanceXZ:number};
  const near:Cell[]=[];let actualOwnedCells=0;
  for(let y=0;y<surface.heightCells;y++)
   for(let x=0;x<surface.widthCells;x++){
    if(!surface.isCellActive(x,y)||
       surface.ownerGrid[surface.index(x,y)]!==Team.A)continue;
    actualOwnedCells++;
    const p=surface.localToWorld(
     Math.min(surface.widthMeters,(x+.5)*surface.cellSize),
     Math.min(surface.heightMeters,(y+.5)*surface.cellSize));
    const d=Math.hypot(p.x-body.x,p.z-body.z);
    if(d>=.22&&d<=2.55)
     near.push({grid:[x,y],world:[p.x,p.y,p.z],
      distanceXZ:Number(d.toFixed(5))});
   }
  near.sort((a,b)=>a.distanceXZ-b.distanceXZ||
   a.grid[0]-b.grid[0]||a.grid[1]-b.grid[1]);
  const verified:Cell[]=[];
  // Independently require the SAME gameplay sample authority and a
  // true original Rapier HUMAN foot, not merely a painted atlas pixel.
  for(const c of near.slice(0,90)){
   const [x,y,z]=c.world;
   const support=this.physics.castCharacterFootSupport(
    new Vec3(x,y+off,z),off,'HUMAN');
   if(support?.solidId!==rampId||
      Math.abs(support.point.y-y)>.14)continue;
   // Match PlayerController's real support-point sampling on slopes.
   // An elevated probe can read a different row even on this same ramp.
   const actual=this.ink.sampleWorld(support.point,
    .4,SurfaceFlags.Swimmable,SurfaceFlags.Wall,
    candidate=>candidate.id===paintId);
   if(actual?.surface.id!==paintId||actual.owner!==Team.A)continue;
   if(verified.some(p=>Math.hypot(p.world[0]-x,p.world[2]-z)<.35))
    continue;
   verified.push(c);
   if(verified.length===5)break;
  }
  return {schema:'K3_READ_ONLY_REAL_PAINT_SURFACE_OWN_GRID',
   tick:n.tick,rampId,paintId,original:'25/17/26/0' as const,
   actualBody:[body.x,body.y,body.z],
   actualFootPaintSurface:sample?.surface.id??null,
   actualFootOwner:sample?.owner??null,
   actualNativeInkRelation:n.player.inkRelation,
   actualOwnedCells,nearbyEligibleCount:near.length,
   verifiedOwnedTargets:verified,actualRapierSupport:rampId,
   gameplayWrites:0 as const,actorMoves:0 as const,
   paintedCellsInjected:0 as const,scoreablePromotions:0 as const,
   sourceOnly:true as const};
 }

 /** B312 17 original source human/CPU-owner ledger while a real human
  * session is running. Never rewrites ink, physics, camera or tick. */
 private auditB312NativeHumanOwnerLedger(){
  const n=this.snapshot();
  const params=new URL(location.href).searchParams;
  // Original A1 ally guard remains intact. Extend this READ-ONLY
  // owner/foot audit only to a runtime-verified B343+B192 original
  // source shooter battle. A URL flag alone is never sufficient.
  const realShooterCombat=params.get('t21W10B192')==='humanCombat'&&
   params.get('t21W10B343')==='sourceVolleyAtomic'&&
   this.canvas.dataset.t21B192HumanCombat==='REAL_SOURCE_ONLY'&&
   this.projectiles.b343OriginalSourceVolleyBudgetSnapshot().enabled===true;
  // P1: canonical SOURCE play never carries old B312/B337 QA flags.
  // Admit this READ-ONLY audit only after native, physical seven-CPU
  // and real locked human play. Legacy study gates remain unchanged.
  const canonicalPlayerReadOnly=
   sourceCanonicalPlayableMode(location.href)!==null&&
   this.b203FullRound&&this.b203EverLockedRealPointer&&
   document.pointerLockElement===this.canvas&&
   this.matchState==='PLAYING'&&
   n.cpu.physicalRejoins.length===7&&
   n.cpu.physicalFootRelocations===0&&
   n.productionAuthorized===false&&
   n.unrestricted4v4Certified===false&&
   n.sourceScoreablePromotions===0;
  const legacyStudyReadOnly=
   params.get('t21B312')==='genuineSecondHumanPaint'&&
   (params.get('t21W10B193')==='allyCoop'||realShooterCombat);
  if((!legacyStudyReadOnly&&!canonicalPlayerReadOnly)||
   params.get('t21Play')!=='preview'||
   params.get('t21W10B203')!=='fullRound'||
   !this.b203FullRound||this.paused||this.stopReason||
   !['STAGING','PLAYING'].includes(this.matchState)||n.tick<1||
   this.rawStage.solids.length!==25||
   this.b45SourceSurfaces.length!==17||
   this.rawStage.navigationLinks?.length!==26||
   this.b45SourceSurfaces.some(x=>x.isScoreable||
    this.ink.getSurface(x.id)!==x))
   throw Error('B312_NOT_GENUINE_PLAYING_ORIGINAL_17_SOURCE');
  const body=this.player.getPosition(new Vec3());
  // B337 experimental READ-ONLY grid sampling only when explicitly
  // selected in the research runner; no change to B271 baseline probes.
  // B337 existing native source-cell samples; never author ink/geometry.
  const b337LocalCellRead=
   params.get('t21B337')==='localOriginalAim'||canonicalPlayerReadOnly;
  const b337Camera=this.playerCameraEntity.getPosition();
  const footOffset=PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters;
  const expectedFootY=body.y-footOffset;
  const originalFoot=this.physics.castCharacterFootSupport(
   body,footOffset,'HUMAN');
  const footGap=originalFoot?Math.abs(originalFoot.point.y-expectedFootY):null;
  const actualFoot=new Vec3(body.x,
   originalFoot?.point.y??expectedFootY,body.z);
  const originalRows=this.b45SourceSurfaces.map(surface=>{
   let originalOwnedA=0,originalOwnedB=0,originalNeutral=0,active=0;
   for(let y=0;y<surface.heightCells;y++)
    for(let x=0;x<surface.widthCells;x++){
     const index=y*surface.widthCells+x;
     const owner=surface.ownerGrid[index]!;
     if(!surface.isCellActive(x,y)){
      if(owner!==0)
       throw Error('B312_SOURCE_PAINT_OWNER_OUTSIDE_ACTIVE_FOOTPRINT');
      continue;
     }
     active++;
     if(owner===1)originalOwnedA++;
     else if(owner===-1)originalOwnedB++;
     else if(owner===0)originalNeutral++;
     else throw Error('B312_UNKNOWN_ORIGINAL_OWNER_GRID_VALUE');
    }
   const projection=surface.projectWorldPoint(actualFoot);
   const gx=Math.min(surface.widthCells-1,
    Math.max(0,Math.floor(projection.u/surface.cellSize)));
   const gy=Math.min(surface.heightCells-1,
    Math.max(0,Math.floor(projection.v/surface.cellSize)));
   const actualFootIsOnSourcePlane=projection.inside&&
    projection.planeDistance<=.4&&surface.isCellActive(gx,gy)&&
    originalFoot!==null&&footGap!==null&&footGap<=.4;
   const sample=b271NativeFootprintProbes(surface);
   const sampleClosest=sample.probes.slice().sort((a,b)=>
    Math.hypot(a.world[0]-body.x,a.world[2]-body.z)-
    Math.hypot(b.world[0]-body.x,b.world[2]-body.z))[0]!;
   return {surfaceId:surface.id,originalOwnedA,originalOwnedB,
    originalNeutral,activeOriginalCells:active,
    actualHumanFootOnOriginalActiveSurface:actualFootIsOnSourcePlane,
    realFootPlaneDistanceMeters:projection.planeDistance,
    humanFootGrid:[gx,gy],originalSourceActiveProbeWorld:sampleClosest.world,
    originalSourceActiveProbeCells:sample.probes.map(p=>({
     grid:p.grid,world:p.world,originalOwner:p.owner})),
    // Optical B271 global 3 probes cannot certify an aim near THIS human.
    // In B337 only, derive up to 3 truly ACTIVE local grid cells from the
    // exact existing PaintSurface, under the verified original Rapier foot.
    originalB337NearbyActiveCells:b337LocalCellRead&&
     originalFoot?.solidId+':paint'===surface.id&&
     footGap!==null&&footGap<=.4?
      b337NativeNearbyActiveSourceCells({surface,
       body:[body.x,body.y,body.z],
       camera:[b337Camera.x,b337Camera.y,b337Camera.z],
       footGrid:[gx,gy],yaw:n.cameraSourcePractice.yawDegrees,
       pitch:n.cameraSourcePractice.pitchDegrees}):[],
    originalSourceSamplePlanarDistanceMeters:Math.hypot(
     sampleClosest.world[0]-body.x,sampleClosest.world[2]-body.z)};
  });
  const event=n.b23HumanInkFeedback;
  const frame={source:'25/17/26/0' as const,tick:n.tick,
   shots:n.shotsFired,humanChangedCells:event.humanChangedCells,
   humanLastImpactTick:event.lastImpactTick,
   humanLastPaintedSurface:event.lastPaintedSurface,
   // B413 read-only native PaintCoordinator contact, not owner-change evidence.
   humanOriginalImpactPaintEvents:event.humanOriginalImpactPaintEvents,
   humanOriginalZeroChangedPaintEvents:event.humanOriginalZeroChangedPaintEvents,
   lastHumanOriginalImpactPaintSurface:event.lastHumanOriginalImpactPaintSurface,
   lastHumanOriginalImpactPaintTick:event.lastHumanOriginalImpactPaintTick,
   lastHumanOriginalImpactPaintChangedCells:event.lastHumanOriginalImpactPaintChangedCells,
   originalRows};
  b312ValidateOriginalOwnerFrame(frame);
  return {...frame,actualBodyMeters:[body.x,body.y,body.z],
   actualCameraMeters:(()=>{
    const p=this.playerCameraEntity.getPosition();
    return [p.x,p.y,p.z] as [number,number,number];
   })(),
   // B318: only four EXACT source-mesh vertices; never a collider,
   // inferred bridge, invented navigable path or renderer override.
   originalPositiveRampSourceQuad:(()=>{
    const source=UNDERTOW_RIGHT_LOW_ROUTE_RAMPS.find(x=>
     x.id==='right-low-route-ramp-positive-z');
    if(!source||source.mesh.vertices.length!==4)
     throw Error('B318_ORIGINAL_QUAD_MISSING');
    return {id:source.id,sourceObject:source.sourceObject,
     vertices:source.mesh.vertices.map(v=>[...v])};
   })(),
   genuineHumanOriginalFootSolid:originalFoot?.solidId??null,
   genuineOriginalFootGapMeters:footGap,
   realHumanOriginalFootSupported:originalFoot!==null&&
    footGap!==null&&footGap<=.4,
   scoreable:0 as const,sourceActorRelocations:n.cpu.physicalFootRelocations,
   sourceInkRewritten:false as const,
   playerPositionRewritten:false as const,
   original4v4Certified:false as const,productionAuthorized:false as const};
 }
 /** B264: 24 source-verified real owned paint cell rays maximum.
  * Ray checks compare exact original F3L optical triangles and certified
  * Rapier geometry. They do not assert that translucent GLASS blocks paint. */
 private auditB264RealInkOpticalSightlines(){
  const uv=this.texturedF3l;
  const bots=(this.cpu as unknown as {bots:{id:string;entity:Entity}[]}).bots;
  if(!uv||!b264SourceRayGate(new URL(location.href).searchParams,{
    paused:this.paused,staging:this.matchState==='STAGING',
    stopped:!!this.stopReason,fullRound:this.b203FullRound,
    pointerLocked:document.pointerLockElement===this.canvas,
    otherStudy:this.survey.snapshot().active||this.galleryIndex>=0,
    verifiedUv:this.texturedF3lStatus==='READY'&&!!uv.root.enabled,
    inkSafe:this.b253InkSafeVisualEnabled,
    humanoid:this.canvas.dataset.t21B255ActorPresentation==='HUMANOID',
    b256Active:this.canvas.dataset.t21B256OpticalAperture==='ON',
    cameraBaseline:(this.canvas.dataset.t21B258CameraProfile??'BASELINE')==='BASELINE',
    solids:this.rawStage.solids.length,
    paintable:this.rawStage.paintSurfaces.length,
    links:this.rawStage.navigationLinks?.length??0,scoreable:0,
    triangles:uv.manifest.totalTriangles,
    textures:uv.manifest.textures.length,cpuCount:bots.length
   },this.canvas.dataset.t21B259RasterLayer??'BASELINE',
   this.canvas.dataset.t21B260HiddenMaterial||null,
   this.canvas.dataset.t21B262QaFocus==='ON'))
   throw Error('B264_REAL_SOURCE_OPTICAL_RAY_AUDIT_UNAUTHORIZED');
  const ownership=this.auditB263NativePaintProjection();
  const cells=b264SelectNativeVisibleProjectionSamples(ownership.samples);
  const from=this.playerCameraEntity.getPosition();
  const checks=cells.map(cell=>{
   const to=new Vec3(...cell.world);
   const distance=to.distance(from);
   const original=uv.auditB257OriginalStaticRay(from,to);
   const certified=this.physics.castStageSegment(from,to,'camera');
   const compare=b264ClassifyNativePaintSightline(distance,
    original.nearest,certified?{
     solidId:certified.solidId,distanceMeters:certified.distance
    }:null);
   return {surfaceId:cell.surfaceId,team:cell.team,
    ownerCellGrid:cell.grid,
    trueOwnerCellWorld:cell.world,nativeScreenPx:cell.screenPx,
    originalRayTrianglesScanned:original.scannedTriangles,
    originalOpticalFirstSix:original.nearestGroups.slice(0,6),
    ...compare};
  });
  return {schema:'B264_ACTUAL_NATIVE_INK_CELL_OPTICAL_AND_RAPIER_DEPTH',
   nativeTick:this.clock.tick,source:'25/17/26/0',
   originalSourceTriangles:uv.manifest.totalTriangles,
   realPaintSurfaces:this.b45SourceSurfaces.length,
   ownerCells:ownership.ownedCells,
   projectedPaintCellSamples:ownership.samplesInsideViewport,
   sampledRays:checks.length,maximumNativeSourceRays:24,
   opticalBeforePaintCount:checks.filter(c=>c.opticalBeforePaint).length,
   certifiedRapierBeforePaintCount:
    checks.filter(c=>c.physicalBeforePaint).length,
   originalColorOpacityCertified:false as const,
   actualPaintPixelVisibilityCertified:false as const,
   originalOpticalOnlyNoCollisionAuthority:true as const,
   changedInkOwnership:0 as const,changedOriginalMeshes:0 as const,
   newCollisionSolids:0 as const,newNavigationLinks:0 as const,
   newScoreableSurfaces:0 as const,
   rays:checks,artAccepted:false as const,
   unrestricted4v4Certified:false as const,
   productionAuthorized:false as const};
 }
 /** B271 bounded read-only optical / real Rapier / all 17 original
  * active PaintSurface footprint audit. A nearby NavLink is NOT a route. */
 private auditB271OriginalMultiSurfaceRegistration(){
  const uv=this.texturedF3l;
  const bots=(this.cpu as unknown as {bots:{id:string;entity:Entity}[]}).bots;
  const p=new URL(location.href).searchParams;
  const owner=this.auditB263NativePaintProjection();
  const raster=this.canvas.dataset.t21B259RasterLayer??'BASELINE';
  const metal=this.canvas.dataset.t21B260HiddenMaterial||null;
  if(!uv||!b271RegistrationGate(p,{
    paused:this.paused,staging:this.matchState==='STAGING',
    stopped:!!this.stopReason,fullRound:this.b203FullRound,
    pointerLocked:document.pointerLockElement===this.canvas,
    otherStudy:this.survey.snapshot().active||this.galleryIndex>=0,
    verifiedUv:this.texturedF3lStatus==='READY'&&uv.root.enabled,
    inkSafe:this.b253InkSafeVisualEnabled,
    humanoid:this.canvas.dataset.t21B255ActorPresentation==='HUMANOID',
    b256Active:this.canvas.dataset.t21B256OpticalAperture==='ON',
    cameraBaseline:(this.canvas.dataset.t21B258CameraProfile??'BASELINE')==='BASELINE',
    solids:this.rawStage.solids.length,
    paintable:this.rawStage.paintSurfaces.length,
    links:this.rawStage.navigationLinks?.length??0,
    scoreable:0,triangles:uv.manifest.totalTriangles,
    textures:uv.manifest.textures.length,cpuCount:bots.length
  },raster,metal,this.canvas.dataset.t21B262QaFocus==='ON')||
     this.b45SourceSurfaces.length!==17||
     this.rawStage.solids.length!==25||
     this.rawStage.navigationLinks?.length!==26||
     this.b45SourceSurfaces.some(s=>s.isScoreable||
       this.ink.getSurface(s.id)!==s))
   throw Error('B271_GENUINE_ORIGINAL_SURFACE_REGISTRATION_UNAUTHORIZED');
  const camera=this.playerCameraEntity.camera;
  if(!camera)throw Error('B271_NO_REAL_NATIVE_CAMERA');
  const from=this.playerCameraEntity.getPosition();
  const player=this.player.getPosition(new Vec3());
  const nav=this.rawStage.navigationLinks!;
  const endpoints=nav.flatMap(link=>[link.start,link.end]);
  if(endpoints.length!==52)throw Error('B271_SOURCE_NAV_LINK_ENDPOINT_DRIFT');
  const length=(a:Vec3,b:Vec3)=>a.distance(b);
  const rows=this.b45SourceSurfaces.map(surface=>{
   const footprint=b271NativeFootprintProbes(surface);
   const rays=footprint.probes.map(probe=>{
    const to=new Vec3(...probe.world);
    const distance=length(from,to);
    const optical=uv.auditB257OriginalStaticRay(from,to);
    const physical=this.physics.castStageSegment(from,to,'camera');
    const navDistance=Math.min(...endpoints.map(q=>
      Math.hypot(to.x-q[0],to.y-q[1],to.z-q[2])));
    const screen=camera.worldToScreen(to);
    return {grid:probe.grid,owner:probe.owner,
     nativeWorldMeters:probe.world,
     screenPx:[screen.x,screen.y,screen.z],
     insideViewport:screen.z>0&&screen.x>=0&&screen.x<this.canvas.width&&
      screen.y>=0&&screen.y<this.canvas.height,
     nativePlayerDistanceMeters:length(player,to),
     rayLengthMeters:distance,
     originalOpticalTrianglesScanned:optical.scannedTriangles,
     ...b271ClassifyOpticalPhysicalRay(distance,
       optical.nearestGroups,physical?{
        solidId:physical.solidId,distanceMeters:physical.distance
       }:null,navDistance)};
   });
   const original=owner.perSurface.find(x=>x.surfaceId===surface.id);
   if(!original||original.owned!==footprint.ownedCells)
    throw Error('B271_ORIGINAL_INK_SURFACE_LEDGER_DIVERGED');
   return {surfaceId:surface.id,activeFootprintCells:footprint.activeCells,
    actualOwnerCells:footprint.ownedCells,paintedA:original.ownedA,
    paintedB:original.ownedB,originalSourceOnly:true,
    sampledActiveProbes:rays.length,rays};
  });
  const rays=rows.flatMap(x=>x.rays);
  if(rows.length!==17||rays.length>51||
     new Set(rows.map(x=>x.surfaceId)).size!==17||
     rows.reduce((n,x)=>n+x.actualOwnerCells,0)!==owner.ownedCells||
     rows.reduce((n,x)=>n+x.paintedA,0)!==owner.ownedA||
     rows.reduce((n,x)=>n+x.paintedB,0)!==owner.ownedB)
   throw Error('B271_NATIVE_SEVENTEEN_SURFACE_PROOF_DRIFT');
  return {schema:'B271_SEVENTEEN_ORIGINAL_FOOTPRINT_OPTICAL_PHYSICAL_REGISTRATION',
   nativeTick:this.clock.tick,
   cameraWorldMeters:[from.x,from.y,from.z],
   humanWorldMeters:[player.x,player.y,player.z],
   viewport:[this.canvas.width,this.canvas.height],
   nativeOriginalOwnedCells:owner.ownedCells,
   nativeOriginalOwnedA:owner.ownedA,nativeOriginalOwnedB:owner.ownedB,
   ownedSurfaces:rows.filter(x=>x.actualOwnerCells>0).length,
   unpaintedSurfaces:rows.filter(x=>x.actualOwnerCells===0).length,
   sampledActiveProbeRays:rays.length,
   opticalBeforeCount:rays.filter(x=>x.opticalHitsBeforeSourcePaint>0).length,
   physicalBeforeCount:rays.filter(x=>x.physicalBeforeSourcePaint).length,
   viewportSamples:rays.filter(x=>x.insideViewport).length,
   originalNavigationEndpoints:52,
   sourceStageSurfaceRows:rows,
   sourceRegistrationOnlyNotRouteCertification:true,
   officialOriginalConnectivityUncertified:true,
   nativePaintedFramebufferPixelsNotMeasured:true,
   ...B271_REGISTRATION_AUTHORITY};
 }
 /** B258 opt-in camera-only study: real Rapier stage camera cast retained. */
 private setB258OriginalCameraProfile(name:B258CameraProfile){
  const texture=this.texturedF3l;
  const bots=(this.cpu as unknown as {bots:{id:string;entity:Entity}[]}).bots;
  if(!texture||!b258CameraEligible(
   new URL(location.href).searchParams,{
    paused:this.paused,staging:this.matchState==='STAGING',
    stopped:!!this.stopReason,fullRound:this.b203FullRound,
    pointerLocked:document.pointerLockElement===this.canvas,
    otherStudy:this.survey.snapshot().active||this.galleryIndex>=0,
    verifiedUv:this.texturedF3lStatus==='READY'&&!!texture.root.enabled,
    inkSafe:this.b253InkSafeVisualEnabled,
    humanoid:this.canvas.dataset.t21B255ActorPresentation==='HUMANOID',
    b256Active:this.canvas.dataset.t21B256OpticalAperture==='ON',
    solids:this.rawStage.solids.length,
    paintable:this.rawStage.paintSurfaces.length,
    links:this.rawStage.navigationLinks?.length??0,scoreable:0,
    triangles:texture.manifest.totalTriangles,
    textures:texture.manifest.textures.length,cpuCount:bots.length
   }))throw Error('B258_UNAUTHORIZED_NATIVE_CAMERA_COMPOSITION_STUDY');
  this.camera.setB258ResearchCameraProfile(name);
  this.camera.update(this.player.getPosition(new Vec3()));
  this.canvas.dataset.t21B258CameraProfile=name;
  const camera=this.camera.sourcePracticeViewSnapshot();
  const pos=this.playerCameraEntity.getPosition();
  return {profile:name,
   nativeCameraWorldMeters:[pos.x,pos.y,pos.z],
   actualRapierCameraDistanceMeters:camera.cameraDistanceMeters,
   certifiedRapierCameraRayClipped:camera.geometryClipped,
   ...B258_CAMERA_AUTHORITY};
 }
 private setB253SourceUvLiveInk(on:boolean){
  if(!this.paused||this.stopReason||this.survey.snapshot().active||
     this.galleryIndex>=0||document.pointerLockElement===this.canvas||
     !this.texturedF3l||this.texturedF3lStatus!=='READY'||
     !this.texturedF3l.root.enabled||
     !b253VerifiedInkVisualOptIn(
      new URL(location.href).searchParams,
      this.texturedF3l.manifest.totalTriangles,
      this.texturedF3l.manifest.textures.length))
   throw Error('B253_SOURCE_UV_LIVE_INK_VISUAL_NOT_AUTHORIZED');
  const mode=this.texturedF3l.setReadabilityMode(
   on?'INK_SAFE_REVIEW':'ORIGINAL_UV');
  this.b253InkSafeVisualEnabled=on;
  this.canvas.dataset.t21B253InkSafe=on?'ON':'OFF';
  this.refresh();
  return {enabled:on,mode,sourceTriangles:57578,
   sourceTextures:this.texturedF3l.manifest.textures.length,
   sourceAuthority:'25/17/26/0' as const,
   actorPlacementsRecovered:false as const,
   newColliders:0 as const,newNavLinks:0 as const,
   scoredSurfacePromotions:0 as const,
   productionAuthorized:false as const};
 }
 private setB251OpticalSeparation(on:boolean){
  if(!this.b251OpticalView||!this.b203FullRound||!this.paused||
     this.clock.tick!==0||this.stopReason||
     document.pointerLockElement===this.canvas)
   throw Error('B251_ORIGINAL_OPTICS_AB_ONLY_FROZEN_READY');
  this.b251OpticalView.setEnabled(on);
  this.canvas.dataset.t21B251OpticalSeparation=on?'SEPARATED':'ORIGINAL';
  return this.b251OpticalView.snapshot();
 }
 private setB250StageReadability(on:boolean){
  if(!this.b250SourceView||!this.b203FullRound||!this.paused||
     this.clock.tick!==0||this.stopReason||
     document.pointerLockElement===this.canvas)
   throw Error('B250_REQUIRES_FROZEN_SOURCE_READY');
  this.b250SourceView.setEnabled(on);
  this.canvas.dataset.t21B250Readability=on?'READABLE':'ORIGINAL';
  return this.b250SourceView.snapshot();
 }
 private resizeSourceCanvas(){
  // Keep PlayCanvas in auto resolution so the backing buffer follows the
  // viewport. Scale the effective native ratio once, including below 1 DPR.
  this.app.graphicsDevice.maxPixelRatio=this.sourceRenderQuality==='PERFORMANCE'
   ?Math.min(this.sourceNativePixelRatioLimit,window.devicePixelRatio)*.75
   :this.sourceNativePixelRatioLimit;
  this.app.resizeCanvas();
 }
 private configureSourceRenderQuality(quality:'NATIVE'|'PERFORMANCE'){
  if(this.sourceRenderQuality===quality)return;
  this.sourceRenderQuality=quality;
  this.resizeSourceCanvas();
  this.b21QualityButton.textContent='Render quality: '+
   (quality==='NATIVE'?'NATIVE':'75% (performance)');
  this.canvas.dataset.t21SourceRenderQuality=quality;
 }
 private b21ProbeSnapshot(){
  const values=this.b21RenderSamplesMs.slice().sort((a,b)=>a-b);
  const quantile=(p:number):number|null=>values.length?
   Number(values[Math.max(0,Math.ceil(p*values.length)-1)]!.toFixed(2)):null;
  return {
   metric:'SAME_SCENE_PRERENDER_TO_POSTRENDER_CPU_WALL_MS_NOT_GPU_TIME',
   enabled:this.b21QaEnabled,active:this.b21ProbeActive,
   quality:this.sourceRenderQuality,
   canvasPixels:[this.canvas.width,this.canvas.height],
   sampleCount:values.length,
   p50Ms:quantile(.5),p95Ms:quantile(.95),
   physicsTick:this.clock.tick,
   scoreableSurfacePromotions:0,originalSourceUnchanged:true
  };
 }
 private startW10B21FrozenRenderProbe(){
  if(!this.b21QaEnabled||!this.paused||this.stopReason||
    document.pointerLockElement===this.canvas||this.clock.tick!==0||
    this.b21ProbeActive||this.galleryIndex>=0||
    this.survey.snapshot().active)
   throw Error('T21_W10B21_FROZEN_SOURCE_ONLY_RENDER_A_B_REQUIRED');
  this.b21ProbeActive=true;
  this.b21RenderSamplesMs.length=0;
  return this.b21ProbeSnapshot();
 }
 private setW10B21FrozenQuality(quality:'NATIVE'|'PERFORMANCE'){
  if(!this.b21QaEnabled||!this.b21ProbeActive||!this.paused||
   this.stopReason||document.pointerLockElement===this.canvas||
   this.clock.tick!==0||(quality!=='NATIVE'&&quality!=='PERFORMANCE'))
   throw Error('T21_W10B21_SOURCE_RENDER_QA_FORBIDDEN');
  this.configureSourceRenderQuality(quality);
  this.b21RenderSamplesMs.length=0;
  return this.b21ProbeSnapshot();
 }
 /** Native SOURCE toggles only between the registered 25-solid scene and
  * hash-verified, correctly separated F3L optics. Never the unsplit F3G
  * flat fallback, even through T or the full-source button. */
 private setNativeVerifiedOpticalScene(visible:boolean):void{
  if(this.f4WholeTrimeshInstalled)visible=true;
  if(!(this.nativeVerifiedStageVisualEligible||this.f4WholeTrimeshInstalled)||
     this.texturedF3lStatus!=='READY'||!this.texturedF3l)return;
  if(this.wholeSourceRoot)this.wholeSourceRoot.enabled=false;
  this.texturedF3l.root.enabled=visible;
  this.texturedF3lActive=visible;
  // T toggles verified F3L against the actual registered 25-solid stage.
  // A "not F3L" state is not permission to draw F3E's unregistered
  // floor/slope study or the noncolliding architectural reference group.
  this.sourceCompletion.root.enabled=false;
  this.structures.root.enabled=false;
  this.canvas.dataset.t21F3lOriginalTexture=visible?'ON':'OFF';
  this.syncNativeSourceEnvironmentVisibility();
  const uv=this.panel.querySelector('#t21-f3l-textured') as HTMLButtonElement|null;
  if(uv)uv.textContent='F3L original textures: '+(visible?'ON':'OFF')+' (T)';
  const full=this.panel.querySelector('#t21-f3g-full') as HTMLButtonElement|null;
  if(full)full.textContent='Full source OBJ: '+(visible?'ON':'OFF');
  const study=this.panel.querySelector('#t21-f3-completion') as HTMLButtonElement|null;
  if(study)study.textContent='Source terrain study: OFF';
  const structures=this.panel.querySelector('#t21-f3-structures') as HTMLButtonElement|null;
  if(structures)structures.textContent='Original source: OFF';
  this.refresh();
 }
 private toggleTexturedF3l(){
  if(this.f4WholeTrimeshInstalled)return;
  if(!this.texturedF3l||
     this.texturedF3lStatus!=='READY'||this.galleryIndex>=0)return;
  if(this.nativeVerifiedStageVisualEligible){
   this.setNativeVerifiedOpticalScene(!this.texturedF3l.root.enabled);
   return;
  }
  // The explicit F3G review still needs its flat root. Narrow this
  // *after* the native return: strict TypeScript and missing F3G both
  // fail closed without disabling the verified native T toggle.
  const flat=this.wholeSourceRoot;
  if(!flat)return;
  const visible=flat.enabled||this.texturedF3l.root.enabled;
  this.texturedF3lActive=!this.texturedF3lActive;
  flat.enabled=visible&&!this.texturedF3lActive;
  this.texturedF3l.root.enabled=visible&&this.texturedF3lActive;
  const button=this.panel.querySelector('#t21-f3l-textured') as HTMLButtonElement|null;
  if(button)button.textContent='F3L original textures: '+
   (this.texturedF3lActive?'ON':'OFF')+' (T)';
  this.canvas.dataset.t21F3lOriginalTexture=this.texturedF3lActive?'ON':'OFF';
  this.refresh();
 }
 private toggleW10B30SourceCutaway(){
  // A static source floor is NOT certified collision; this optical
  // review makes the already-existing original 25 Rapier floors visible
  // without adding a single collider, route, ink surface or actor pose.
  if(!this.b29ExplicitFullSourceReview||!this.texturedF3l||
     !this.texturedF3l.root.enabled||
     this.texturedF3lStatus!=='READY'||this.galleryIndex>=0||
     this.survey.snapshot().active)return;
  const next=this.texturedF3l.getReadabilityMode()==='ORIGINAL_UV'
   ?'SOURCE_CUTAWAY':'ORIGINAL_UV';
  this.texturedF3l.setReadabilityMode(next);
  this.canvas.dataset.t21F3lReadability=next;
  this.refresh();
 }
 private toggleW10B28SourceMassing(){
  // Same 7 source-verified optical GPU batches; no stage/gameplay writes.
  if(this.wholeSourceRoot?.enabled||this.texturedF3l?.root.enabled)return;
  const next=this.sourceCompletion.getVisualMode()==='ARCHITECTURE'
   ?'HOLOGRAM':'ARCHITECTURE';
  this.sourceCompletion.setVisualMode(next);
  this.canvas.dataset.t21F3eMassingMode=next;
  const button=this.panel.querySelector('#t21-f3-completion') as HTMLButtonElement|null;
  if(button)button.textContent='Source terrain study: '+
   (this.sourceCompletion.root.enabled?'ON':'OFF')+' ['+next+']';
  this.refresh();
 }
 private cycleSourceVisualMode(){
  if(!this.sourceSetVisualMode||this.wholeSourceStatus!=='READY')return;
  const index=F3H_SOURCE_VISUAL_MODES.indexOf(this.sourceVisualMode);
  const next=F3H_SOURCE_VISUAL_MODES[(index+1)%F3H_SOURCE_VISUAL_MODES.length]!;
  this.sourceVisualMode=this.sourceSetVisualMode(next);
  const button=this.panel.querySelector('#t21-f3h-visual-mode') as HTMLButtonElement|null;
  if(button)button.textContent='F3H view: '+next+' (H)';
  this.canvas.dataset.t21F3hVisualMode=next;
  this.refresh();
 }
 private toggleF3iEnvironment(){
  if(!this.environmentRoot||!this.environmentManifest||
     (this.wholeSourceStatus!=='READY'&&
      !(this.nativeVerifiedStageVisualEligible&&
        this.texturedF3lStatus==='READY'))||
     this.environmentManifest.backgroundTriangleCount===0)return;
  if(this.nativeVerifiedStageVisualEligible){
   // B never reveals backdrop when T is comparing real Rapier floors.
   if(!this.texturedF3l?.root.enabled)return;
   this.nativeEnvironmentPreferred=!this.nativeEnvironmentPreferred;
   this.syncNativeSourceEnvironmentVisibility();
  }else{
   this.environmentRoot.enabled=!this.environmentRoot.enabled;
   const btn=this.panel.querySelector('#t21-f3i-environment') as HTMLButtonElement|null;
   if(btn)btn.textContent='F3J source scenery: '+
    (this.environmentRoot.enabled?'ON':'OFF')+' (B)';
   this.canvas.dataset.t21F3iEnvironment=this.environmentRoot.enabled?'ON':'OFF';
  }
  this.refresh();
 }
 private cycleSourceGallery(){
  if(!this.familyGallery||this.wholeSourceStatus!=='READY'||
     this.survey.snapshot().active)return;
  const total=this.familyGallery.manifest.components.length;
  if(this.galleryIndex===total-1){
   this.familyGallery.close();
   this.galleryIndex=-1;
   this.playerCameraEntity.enabled=true;
   this.restoreNativeSourceReviewPause(this.galleryWasPaused);
  }else{
   if(this.galleryIndex===-1){
    this.galleryWasPaused=this.paused;
    this.paused=true;
    if(document.pointerLockElement===this.canvas)document.exitPointerLock();
    this.playerCameraEntity.enabled=false;
   }
   this.galleryIndex++;
   this.familyGallery.open(this.galleryIndex);
  }
  const button=this.panel.querySelector('#t21-f3k-gallery') as HTMLButtonElement|null;
  if(button)button.textContent=this.galleryIndex<0
   ?'Source parts showroom (G)'
   :'F3K ['+(this.galleryIndex+1)+'/'+total+'] '+
    this.familyGallery.manifest.components[this.galleryIndex]!.family+' (G)';
  this.canvas.dataset.t21F3kShowroom=this.galleryIndex<0?'CLOSED':'OPEN';
  this.refresh();
 }
 private restoreNativeSourceReviewPause(previouslyPaused:boolean):void{
  const pointerLocked=document.pointerLockElement===this.canvas;
  this.paused=nativeSourceReviewRestoredPaused({
   previouslyPaused,
   canonicalNativeSourceRound:this.nativeLiveSourcePrestart,
   everLockedRealPointer:this.b203EverLockedRealPointer,
   pointerLocked,matchState:this.matchState,
   stopped:!!this.stopReason
  });
  // When review ends unlocked, only reacquiring the real pointer lock
  // resumes this SAME world; no implicit native tick or actor reset.
  if(this.paused&&!previouslyPaused&&
     this.nativeLiveSourcePrestart&&this.b203EverLockedRealPointer&&
     !pointerLocked&&!this.stopReason&&
     this.matchState!=='TIME_UP')
    this.resumeAfterRealPointerLock=true;
 }
 private toggleSurvey(){
  if(this.galleryIndex>=0)return;
  const wasSurvey=this.survey.snapshot().active;
  if(!wasSurvey)this.surveyWasPaused=this.paused;
  const now=this.survey.cycle();
  if(now.active)this.paused=true;
  else this.restoreNativeSourceReviewPause(this.surveyWasPaused);
  this.panel.style.display=now.active?'none':'';
  this.surveyButton.textContent=now.active
   ?'SURVEY: '+now.view+' · next (V)'
   :'SURVEY STAGE (V) · next viewpoint';
  this.refresh();
 }
 private f4FloorRegistrationNotice():string{
  if(!this.f4ProvisionalTurfEnabled||this.f4SpecialProbe||!this.f4WholeTrimeshInstalled)return '';
  const score=this.ink.readF4ProvisionalTurf();
  if(score?.status==='HOLD')return '制限付き試合（勝敗なし） · '+f4TurfHoldDetail(score.reason);
  const count=this.canvas.dataset.t21F4ProvisionalFloors;
  return count&&/^\d+$/.test(count)&&Number(count)>0?'':'追加床の塗装準備失敗 · 制限付き試合';
 }
 // First start only; existing limited HOLD play and resume are preserved.
 private f4InitialScorePending():boolean{
  if(!this.f4ProvisionalTurfEnabled||this.f4SpecialProbe||this.b203EverLockedRealPointer||
     this.matchState!=='STAGING')return false;
  const score=this.ink.readF4ProvisionalTurf();
  return !score||score.status==='BUILDING';
 }
 private refreshF4ReadyStatus():void{
  const node=this.b202PauseOverlay.querySelector<HTMLElement>('#t21-f4-ready-status');
  if(!node)return;
  const enabled=this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&!this.stopReason&&
   this.matchState!=='TIME_UP'&&this.paused;
  const first=enabled&&!this.b203EverLockedRealPointer&&this.matchState==='STAGING';
  const score=first?this.ink.readF4ProvisionalTurf():null;
  const world=first&&this.f4LiveWorldPending();
  const state=world?'WORLD_PENDING':first?score?.status??'NOT_INITIALIZED':'INACTIVE';
  const pct=score&&Number.isFinite(score.progress)?Math.floor(Math.max(0,Math.min(1,score.progress))*100):0;
  const message=world?'ステージ・CPUの準備中…':
   first&&!score?'得点集計の初期化待ち（まだ開始できません）':
   score?.status==='BUILDING'?'床の物理支持と得点面を集計中 · '+pct+'%':
   score?.status==='LIVE'?'暫定得点の準備完了':
   score?.status==='HOLD'?'勝敗なし · '+f4TurfHoldDetail(score.reason):'';
  const text=[message,enabled?this.f4PointerLockIssue:''].filter(Boolean).join(' / ');
  if(node.textContent!==text)node.textContent=text;
  node.hidden=!text;
  if(first){
   this.canvas.dataset.t21F4ScorePreparation=state;
   this.canvas.dataset.t21F4ScoreProgress=String(pct);
  }
  if(state!==this.f4PrestartScoreUiState){
   this.f4PrestartScoreUiState=state;
   if(first)this.refresh();
  }
 }
 private f4LiveWorldPending():boolean{
  return this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&
   (!this.f4WholeTrimeshInstalled||!this.f4WholeCpuConnected);
 }
 private observeCoordinatedF4CanvasLock(request:F4PointerLockRequest,onAccepted:()=>void):void{
  if(document.pointerLockElement!==this.canvas||!this.paused)return;
  if(request.observeCanvasLock(()=>{
   // Promise and event can arrive in either order. Validate the live
   // owner, focus and phase again when the original request commits.
   if(this.acceptNativeCanvasLock()){
    this.canvas.dataset.t21F4PointerLockRequest='LOCKED';
    onAccepted();
   }else this.canvas.dataset.t21F4PointerLockRequest='IDLE';
  }))return;
  // A pre-blur or unsolicited grant is not proof of a fresh gesture.
  document.exitPointerLock();
 }
 private observeCoordinatedF4LockLoss(request:F4PointerLockRequest):void{
  if(request.observeNonCanvasLock(document.pointerLockElement!==null))
   this.canvas.dataset.t21F4PointerLockRequest='IDLE';
 }
 private acceptNativeCanvasLock():boolean{
  if(document.pointerLockElement!==this.canvas)return false;
  const firstStart=this.b203FullRound&&!this.b203EverLockedRealPointer;
  this.f4PointerLockIssue='';
  if(document.hidden||!document.hasFocus()||this.stopReason||this.matchState==='TIME_UP'){
   document.exitPointerLock();return false;
  }
  if(this.survey.snapshot().active||this.galleryIndex>=0){
   this.paused=true;
   if(this.nativeLiveSourcePrestart&&this.b203EverLockedRealPointer)
    this.resumeAfterRealPointerLock=true;
   document.exitPointerLock();return false;
  }
  if(this.f4LiveWorldPending()||this.f4InitialScorePending()){
   this.paused=true;document.exitPointerLock();return false;
  }
  this.b203EverLockedRealPointer=true;
  if(this.f4WholeTrimeshRequested&&!this.f4WholeTrimeshInstalled){this.paused=true;return false;}
  if(this.f4WholeTrimeshRequested||(firstStart||this.resumeAfterRealPointerLock)&&
     (this.matchState==='PLAYING'||this.b203FullRound)){
   if(this.paused&&this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe)
    this.input.cancelF4FocusInput();
   this.resumeAfterRealPointerLock=false;this.paused=false;
   this.refreshB25PaintRun();this.refresh();
  }
  return true;
 }
 private handleNativeRoundEscape(request:F4PointerLockRequest|null):void{
  // A real Escape can arrive before the browser reports ownership. In F4,
  // cancel the exact pending gesture instead of starting after Escape.
  if(request&&this.b203FullRound&&!this.stopReason&&this.matchState!=='TIME_UP'&&
     (document.pointerLockElement===this.canvas||request.hasPending)){
   this.handleRoundFocusLoss(request);return;
  }
  if(document.pointerLockElement===this.canvas&&
     (this.b203FullRound&&this.matchState!=='TIME_UP'||
      this.b25Run.snapshot().status==='RUNNING'&&this.matchState==='PLAYING')&&
     !this.stopReason){
   this.paused=true;this.resumeAfterRealPointerLock=true;
   this.refreshB25PaintRun();
  }
 }
 private handleRoundFocusLoss(request:F4PointerLockRequest|null):void{
  const cancelled=request?.cancel()===true, hadStarted=this.b203EverLockedRealPointer;
  if(cancelled)this.canvas.dataset.t21F4PointerLockRequest='IDLE';
  this.pauseSourceRoundOnFocusLoss();
  // READY can lose the gesture before first play. Started rounds already
  // released the pointer as part of pauseSourceRoundOnFocusLoss.
  if(cancelled&&!hadStarted&&document.pointerLockElement===this.canvas)
   document.exitPointerLock();
 }
 private pauseSourceRoundOnFocusLoss(){
  if(this.stopReason||this.matchState==='TIME_UP'||
     !(this.b203FullRound&&this.b203EverLockedRealPointer||
       this.b25Run.snapshot().status==='RUNNING'&&this.matchState==='PLAYING'))return;
  this.paused=true;this.resumeAfterRealPointerLock=true;
  if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe)this.input.cancelF4FocusInput();
  this.cpu.clearF4LeadHistory();
  this.f4CurlingHeldFrames=null;
  // Pointer lock loss must not become an implicit charged-weapon mouseup.
  // No real SOURCE projectiles, actors, ink or clock are reset.
  if(this.nativeLiveSourcePrestart||this.f4WholeTrimeshInstalled)
   this.projectiles.cancelUnreleasedNativeSourceHumanFire();
  this.player.releaseTwinCometsStance();
  if(document.pointerLockElement===this.canvas)document.exitPointerLock();
  this.refreshB25PaintRun();this.refresh();
 }
 private togglePause(){
  if(this.survey.snapshot().active||this.galleryIndex>=0)return;
  if(this.stopReason||this.matchState==='TIME_UP')return;
  if(this.b203FullRound||
     this.b25Run.snapshot().status==='RUNNING'&&this.matchState==='PLAYING'){
   if(this.b203FullRound&&!this.b203EverLockedRealPointer||
      this.resumeAfterRealPointerLock){
    this.b25RunProgress.textContent='PAUSED · CLICK STAGE TO RESUME ACTUAL SOURCE PLAY';
    return;
   }
   // Explicit pause shares real-focus-loss cancellation and freeze.
   this.pauseSourceRoundOnFocusLoss();
   return;
  }
  this.paused=!this.paused;
  if(this.paused)this.b25Run.abort('SESSION_PAUSED');
  this.refresh();
 }
 /** Read-only live PlayCanvas render-component witness, not pixel-mask proof. */
 private w10B14RenderWitness(){
  const w=this.w10b14;
  if(!w)throw Error('T21_W10B14_RENDER_WITNESS_NOT_STARTED');
  const e=w.target.entity;
  return {
   isolatedBrowserQa:true,originalEnemySpawnCertified:false,
   naturalEnemyEncounterCertified:false,realProjectileDamage:true,
   humanRepositionedForIsolatedQa:true,cpuRepositionedForIsolatedQa:true,
   sourceSolidId:w.sourceSolidId,
   nativeRespawnFoot:w.nativeRespawnFoot.toArray(),
   id:w.target.id,lifeState:w.target.lifeState,hp:w.target.hp,
   entityEnabled:e.enabled,
   entityEnabledInHierarchy:e.enabled&&e.parent?.enabled===true,
   renderComponentPresent:!!e.render,
   renderComponentEnabled:e.render?.enabled===true,
   entityPosition:e.getPosition().toArray(),cpuFoot:w.target.position.toArray(),
   playerPosition:this.player.getPosition().toArray(),
   grounded:this.stats.playerGrounded,
   qaHumanFoot:w.qaHumanFoot.toArray(),
   measuredPlayerFootError:this.player.getPosition().y-
    PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters-w.qaHumanFoot.y,
   shotsFired:this.stats.shotsFired,cpuCombatHits:this.stats.cpuCombatHits,
    humanCpuDirectHits:this.stats.humanCpuDirectHits,
    humanCpuDirectSplats:this.stats.humanCpuDirectSplats,
   cpuSplats:this.stats.cpuSplats,cpuRespawns:this.stats.cpuRespawns,
   firstSplatObserved:w.splatSeen,armed:w.armed,
   actualPointerInputRequired:w.mouseInputOnly,
   pointerLocked:document.pointerLockElement===this.canvas,
   realMouseFireHeld:this.input.fireHeld,
   enemyProjectedScreen:(()=>{
    const cam=this.playerCameraEntity.camera;
    if(!cam)return null;
    const screen=cam.worldToScreen(e.getPosition());
    return {x:screen.x,y:screen.y,z:screen.z};
   })(),
   sourceSolids:this.rawStage.solids.length,
   sourcePaint:this.rawStage.paintSurfaces.length,
   sourceLinks:this.rawStage.navigationLinks?.length,
   scoreablePromotions:0,activationReady:frozen.activationReady,
   stopReason:this.stopReason
  };
 }
 private startW10B14RenderWitness(){
  const q=new URL(location.href).searchParams;
  if(q.get('t21W10B14')!=='render'||
     q.get('t21Play')!=='preview'||q.get('t21QaDrive')!=='source'||
     q.get('t21QaInput')!=='deterministic'||
     q.get('t21KccAudit')!=='readOnly'||!this.paused||
     document.pointerLockElement===this.canvas||this.stopReason||
     this.clock.tick!==0||this.w10b14)
   throw Error('T21_W10B14_PRIVATE_PAUSED_BROWSER_QA_REQUIRED');
  const bots=(this.cpu as unknown as {bots:W10B14Actor[]}).bots;
  if(bots.length!==7)throw Error('T21_W10B14_SEVEN_NATIVE_CPU_REQUIRED');
  const target=bots.find(b=>b.id==='B1');
  if(!target||target.lifeState!=='ACTIVE'||target.hp!==100)
   throw Error('T21_W10B14_ORIGINAL_CPU_B1_NOT_READY');

  const nativeRespawnFoot=target.position.clone();
  // Reuse W10-B13's genuine original first-drop floor rather than
  // weakening a failed physical grounded check on the initial high pad.
  // Both actor placements are isolated QA, not original authored spawns.
  const drop=this.rawStage.navigationLinks?.find(
   link=>link.id==='first-drop-negative-z-3');
  const solid=this.rawStage.solids.find(
   value=>value.id==='UndertowT21D:first-drop-landing-negative-z');
  if(!drop||!solid)throw Error('T21_W10B14_B13_SOURCE_FLOOR_MISSING');
  const foot=nearestT21SourceSupportedLanding(solid,{
   x:drop.start[0],y:drop.start[1],z:drop.start[2]
  });
  const dirs: Array<[number,number]> = [
   [1,0],[-1,0],[0,1],[0,-1],
   [.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]
  ];
  const chosen=dirs.map(([dx,dz])=>{
   const dest=new Vec3(foot.x+dx*1.45,foot.y,foot.z+dz*1.45);
   const wall=this.physics.castStageSegment(
    new Vec3(foot.x,foot.y+
     PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters+.4,foot.z),
    new Vec3(dest.x,foot.y+.76,dest.z),'ink-projectile');
   const patch=this.ink.sampleWorld(
    new Vec3(dest.x,foot.y+.06,dest.z),.34,SurfaceFlags.Paintable);
   const nav=this.nav.closestPoint(dest);
   return {dest,wall,patch,nav};
  }).find(p=>p.patch&&!p.wall&&Math.hypot(
   p.nav.x-p.dest.x,p.nav.y-p.dest.y,p.nav.z-p.dest.z)<.35);
  if(!chosen)throw Error('T21_W10B14_B13_CONTACT_LANE_HOLD');
  for(const bot of bots){
   bot.agent?.resetMoveTarget();
   bot.thinkRemaining=900;bot.paintRemaining=900;
   bot.fireRemaining=900;bot.jumpCooldownSeconds=900;
  }
  if(target.agent)this.nav.removeAgent(target.agent);
  target.agent=this.nav.addAgent(chosen.dest);
  const pos=target.agent.position();
  target.position.set(pos.x,pos.y,pos.z);
  target.previousPosition.copy(target.position);
  target.entity.setPosition(pos.x,pos.y+.68,pos.z);
  this.player.teleport(new Vec3(foot.x,
   foot.y+PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters+.15,foot.z));
  this.w10b14={target,armed:false,splatSeen:false,
   qaHumanFoot:new Vec3(foot.x,foot.y,foot.z),sourceSolidId:solid.id,
   mouseInputOnly:q.get('t21W10B15')==='trustedMouse',
   nativeRespawnFoot};
  this.camera.update(this.player.getPosition(this.visual));
  this.refresh();
  return this.w10B14RenderWitness();
 }
 private armW10B14RealProjectiles(){
  if(!this.w10b14||!this.paused||this.stopReason||
     !this.stats.playerGrounded||this.w10b14.armed||
     this.w10b14.target.lifeState!=='ACTIVE')
   throw Error('T21_W10B14_SOURCE_GROUNDED_ARM_HOLD');
  const body=this.player.getPosition();
  const w=this.w10b14;
  if(Math.abs(body.y-
    PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters-w.qaHumanFoot.y)>.18||
     Math.hypot(body.x-w.qaHumanFoot.x,body.z-w.qaHumanFoot.z)>.3)
   throw Error('T21_W10B14_ACTUAL_PLAYER_KCC_NOT_AT_SOURCE_FOOT');
  w.armed=true;
  return this.w10B14RenderWitness();
 }
 /** Read-only browser witness of unassisted, original-source CPU traffic.
  * No QA enemy foot reposition, aim auto-assistance or target injection. */
 private auditW10B16NaturalEnemyAccess(){
  const q=new URL(location.href).searchParams;
  if(q.get('t21Play')!=='preview'||
     q.get('t21QaDrive')!=='source'||
     q.get('t21W10B16')!=='sourceAutonomy'||
     !this.paused||this.stopReason||
     document.pointerLockElement===this.canvas||this.w10b14||
     this.matchState!=='PLAYING')
   throw Error('T21_W10B16_NATURAL_UNASSISTED_SOURCE_QA_REQUIRED');
  const audit=this.traffic.auditW10B16NaturalEnemyAccess();
  return {...audit,tick:this.clock.tick,
   matchState:this.matchState,
   timeRemainingSeconds:this.remainingSeconds,
   sourcePatrol:this.traffic.snapshot().sourcePatrol,
   b35NativeSourceRetarget:this.cpu.b35NativeSourceRetargetSnapshot(),
   originalCpuWeaponShots:this.stats.cpuShots,
   naturalCpuSourceTurfShots:this.stats.cpuSourceTurfShots,
   nativeCpuTurfInkImpacts:this.stats.cpuProjectilePaintHits,
   inkCellsChanged:this.stats.cpuInkCellsChanged,
   cpuSourceTurfShotsByActor:this.cpu.qaTurfShotSnapshot(),
   nativeCpuSplatCount:this.stats.cpuSplats,
   nativeHumanCombatHits:this.stats.cpuCombatHits,
   sourceAuthorizedNatural4v4:false};
 }
 /** Fixed source-only camera, never an actor or collision reposition.
  * B1 stays splatted during the empty-pad screenshot; the same camera
  * observes B1 again after its native CpuAgentSystem respawn. */
 private inspectW10B15NativePad(){
  const w=this.w10b14;
  if(!w||!w.mouseInputOnly||
     new URL(location.href).searchParams.get('t21W10B15')!=='trustedMouse'||
     !this.paused||this.stopReason||document.pointerLockElement!==null||
     !w.splatSeen||this.stats.cpuSplats!==1)
   throw Error('T21_W10B15_CAMERA_ONLY_INSPECTION_FORBIDDEN');
  const target=w.nativeRespawnFoot.clone().add(new Vec3(0,.68,0));
  const view=target.clone().add(new Vec3(2.3,2.2,5));
  this.playerCameraEntity.setPosition(view);
  this.playerCameraEntity.lookAt(target);
  const screen=this.playerCameraEntity.camera?.worldToScreen(target);
  return {
   cameraOnly:true,sourceOriginalFloor:true,physicalActorsMoved:0,
   geometryModified:false,scoreablePromotions:0,productionAuthorized:false,
   viewPosition:view.toArray(),lookAt:target.toArray(),
   screen:screen?{x:screen.x,y:screen.y,z:screen.z}:null,
   cpuState:w.target.lifeState,cpuEntityEnabled:w.target.entity.enabled,
   cpuRealFoot:w.target.position.toArray(),
   originalSolids:this.rawStage.solids.length,
   originalPaint:this.rawStage.paintSurfaces.length,
   originalLinks:this.rawStage.navigationLinks?.length
  };
 }
 /** B200: one shared TRUE new-world action. No live actor/ink/tick reset. */
 private requestFreshSourceCoopReplay():boolean{
  const status=this.b25Run.snapshot().status;
  const decision=b197CoopReplayDecision({
   originalSourceCoop:sourceCoopEligible(new URLSearchParams(window.location.search)),
   practiceStatus:status,
   sessionEnded:this.matchState==='TIME_UP',nativeStopped:!!this.stopReason
  });
  if(!decision.replay||document.pointerLockElement===this.canvas||
     this.survey.snapshot().active||this.galleryIndex>=0)return false;
  let next:string|null;
  if(sourceCanonicalPlayableMode(window.location.href)==='coop'){
   const evidence=this.sourceFinishedReplayEvidence();
   const weaponId=this.projectiles.currentPlayerWeapon.id;
   next=this.matchState==='TIME_UP'?
    sourceFinishedReplayHref({...evidence,weaponId}):
    sourceCoopPracticeFreshReplayHref({
     href:window.location.href,weaponId,matchState:this.matchState,
     practiceStatus:status,stopped:!!this.stopReason,
     pointerLocked:document.pointerLockElement===this.canvas,
     originalSolids:evidence.originalSolids??-1,
     originalPaint:evidence.originalPaint??-1,
     originalLinks:evidence.originalLinks??-1,scoreable:evidence.scoreable??-1
    });
   if(!next)return false;
  }else{
   // Non-menu SOURCE research keeps its existing independent reset policy.
   next=sourceCoopNavigationUrl(window.location.href,true);
  }
  this.b25RunButton.disabled=true;
  const hud=this.b195CoopHud?.querySelector<HTMLButtonElement>('#t21-f3-b200-replay');
  if(hud)hud.disabled=true;
  this.b25RunProgress.textContent='RESTARTING ORIGINAL A1 SOURCE WORLD · NO ACTOR WARP';
  window.location.assign(next);
  return true;
 }
 /** Only the actual finished native 180s overlay can authorize replay.
  * Invalid URL, unseen end UI, live lock or source drift are HOLD. */
 /** Source-only explicit NEW WORLD after the exact proven physical fall.
  * No CPU/HP/clock reset, floor authority, death-plane or score change. */
 private sourcePhysicalFallRecoveryHref():string|null{
  if(!this.b203FullRound)return null;
  return sourceOriginalFallFreshWorldHref({
   href:window.location.href,
   weaponId:this.projectiles.currentPlayerWeapon.id,
   stopReason:this.stopReason,matchState:this.matchState,
   paused:this.paused,nativeTick:this.clock.tick,
   originalSolids:this.rawStage.solids.length,
   originalPaint:this.rawStage.paintSurfaces.length,
   originalLinks:this.rawStage.navigationLinks?.length??0,
   scoreable:this.b45SourceSurfaces.filter(s=>s.isScoreable).length,
   repeat:false,modified:false,editing:false
  });
 }
 private sourceFinishedReplayEvidence(){
  const finish=this.b58SessionBoard.finish;
  const replay=finish.querySelector<HTMLButtonElement>(
   '#t21-f3-b59-restart');
  return {
   href:window.location.href,matchState:this.matchState,
   stopped:!!this.stopReason,
   pointerLocked:document.pointerLockElement!==null,
   nativeTick:this.clock.tick,timeRemainingSeconds:this.remainingSeconds,
   localOriginalF4Round:this.f4ResearchMode&&this.f4OriginalCorridorsPresent&&
    this.f4HumanOriginalReturnGuide!==null&&!this.f4WholeTrimeshRequested,
   localOriginalF4WholeRound:this.f4WholeCpuConnected,
   originalSolids:this.rawStage.solids.length,
   originalPaint:this.rawStage.paintSurfaces.length,
   originalLinks:this.rawStage.navigationLinks?.length??0,
   scoreable:this.b45SourceSurfaces.filter(s=>s.isScoreable).length,
   finishedVisible:!finish.hidden&&finish.style.display!=='none'&&
    finish.dataset.t21B59State==='FINISHED',
   canClick:!!replay&&!replay.disabled&&!replay.hidden&&replay.style.display!=='none'&&
    !this.finishedResultNavigationPending&&!this.survey.snapshot().active&&this.galleryIndex<0
  };
 }
 private applySourceBootReplayKit(href:string):boolean{
  const url=new URL(href);
  const replayKit=this.f4WholeTrimeshRequested?sourceF4WholeBootWeapon(href):
   b389NativeBootWeapon(url.searchParams);
  const allowed=replayKit?eligibleB378SourcePracticeWeapon({
   requestedId:replayKit,fullSource180Seconds:this.b203FullRound,
   firstPointerAlreadyLocked:this.b203EverLockedRealPointer,
   realPointerLocked:document.pointerLockElement===this.canvas,
   matchState:this.matchState,stopReason:this.stopReason,
   sourceShooterBenchmark:url.searchParams.has('t21W10B343')
  }):null;
  if(!allowed)return false;
  this.projectiles.setPlayerWeapon(allowed);
  this.stats.playerSubWeaponName=subWeaponProfile(this.sourceWeaponKit(allowed).sub).displayName;
  return true;
 }

 private f4FinishedWeaponReplayHref(weaponId:string):string|null{
  if(!this.f4ProvisionalTurfEnabled||this.f4SpecialProbe||!this.f4WholeCpuConnected||
     this.matchState!=='TIME_UP'||!this.paused||document.pointerLockElement!==null)return null;
  return sourceFinishedReplayHref({...this.sourceFinishedReplayEvidence(),weaponId});
 }
 private replayF4WithAnotherWeapon(weaponId:string):boolean{
  if(weaponId===this.projectiles.currentPlayerWeapon.id)return false;
  const next=this.f4FinishedWeaponReplayHref(weaponId);
  if(!next||!this.navigateFinishedSourceResult(next))return false;
  try{sourcePlayStoreWeaponSelection(window.localStorage,weaponId);}
  catch{/* Storage is optional; the fresh world still uses its validated URL. */}
  return true;
 }
 private leaveFinishedSourceForMenu():boolean{
  const finish=this.b58SessionBoard.finish;
  if(!this.b203FullRound||this.matchState!=='TIME_UP'||this.stopReason||
     document.pointerLockElement!==null||this.survey.snapshot().active||this.galleryIndex>=0||
     finish.hidden||finish.style.display==='none'||finish.dataset.t21B59State!=='FINISHED')return false;
  const menu=sourcePlayPortalReturnUrl(window.location.href);
  return menu!==null&&this.navigateFinishedSourceResult(menu);
 }
 /** The same-kit controls, alternate-kit picker and return menu claim one
  * navigation. Neither a browser refusal nor back navigation consumes it. */
 private navigateFinishedSourceResult(next:string):boolean{
  if(this.finishedResultNavigationPending)return false;
  this.finishedResultNavigationPending=true;
  const restore=(event:PageTransitionEvent)=>{
   // The initial document's late load/pageshow is not a back navigation;
   // only a genuine BFCache restore can reopen this still-finished world.
   if(!event.persisted)return;
   window.removeEventListener('pageshow',restore);
   this.finishedResultNavigationPending=false;
  };
  window.addEventListener('pageshow',restore);
  try{
   // Rebuild the native world; don't reset old actors, ink, ticks or score.
   if(next===window.location.href)window.location.reload();
   else window.location.assign(next);
   return true;
  }catch{
   window.removeEventListener('pageshow',restore);
   this.finishedResultNavigationPending=false;
   return false;
  }
 }
 private restart(){
  // All genuine 180s SOURCE modes, including B441/B448 combat, must
  // replay in a NEW Rapier/Recast world, never by resetting the live
  // CPU/paint/clock/source actors before a page navigation.
  if(this.b203FullRound){
   const evidence=this.sourceFinishedReplayEvidence();
   const decision=sourceFinishedReplayAction(evidence);
   if(decision==='BLOCK')return;
   // Retain the user's actual current weapon, not the stale launch URL.
   // A true navigation always builds a fresh Rapier/Recast native world.
   const fresh=sourceFinishedReplayHref({
    ...evidence,weaponId:this.projectiles.currentPlayerWeapon.id
   });
   if(fresh){
    this.navigateFinishedSourceResult(fresh);
    return;
   }
   // Keep independently gated historical non-portal SOURCE research.
   if(decision==='RELOAD_NATIVE_SOURCE_WORLD'){
    window.location.reload();return;
   }
   if(b423UseRealSourceWorldReplay(
      new URLSearchParams(window.location.search),this.matchState)){
    this.requestFreshSourceCoopReplay();return;
   }
   if(this.b384Circuit){
    const url=b389NativeNewRoundHref(window.location.href,{
     paused:true,pointerLocked:document.pointerLockElement===this.canvas,
     stopReason:this.stopReason,matchState:this.matchState,
     weaponId:this.projectiles.currentPlayerWeapon.id,
     sourceBoundary:[this.rawStage.solids.length,
      this.rawStage.paintSurfaces.length,
      this.rawStage.navigationLinks?.length??0,
      this.b45SourceSurfaces.filter(s=>s.isScoreable).length]
    });
    if(url)window.location.assign(url);
   }
   // Unknown SOURCE replay mode: HOLD, no in-world reset.
   return;
  }
  // B423: the actual frontmost B59 SESSION COMPLETE restart may only
  // navigate to a NEW SOURCE world. Never reset current CPU/ink/tick.
  if(b423UseRealSourceWorldReplay(
    new URLSearchParams(window.location.search),this.matchState)){
   if(!this.requestFreshSourceCoopReplay())
    this.b25RunProgress.textContent=
     'REPLAY BLOCKED · UNLOCK MOUSE / CLOSE GALLERY OR SURVEY';
   return; // no in-place mutation even when navigation is denied
  }
  // Completed B384 sessions replay in a NEW Rapier/Recast/WebGL world.
  // Preserve only the existing user-selected human weapon, no game state.
  if(this.b384Circuit&&this.matchState==='TIME_UP'){
   const url=b389NativeNewRoundHref(window.location.href,{
    paused:true,pointerLocked:document.pointerLockElement===this.canvas,
    stopReason:this.stopReason,matchState:this.matchState,
    weaponId:this.projectiles.currentPlayerWeapon.id,
    sourceBoundary:[this.rawStage.solids.length,
     this.rawStage.paintSurfaces.length,
     this.rawStage.navigationLinks?.length??0,
      this.b45SourceSurfaces.filter(s=>s.isScoreable).length]
   });
   if(url){window.location.assign(url);return}
  }
  this.stopReason=null;this.paused=false;this.respawnFrames=0;
  this.nativeHumanSplatTick=null;
  this.resources.reset();
  this.projectiles.reset();
  this.humanSub.reset();
  this.f4Special?.reset();
  this.feedback.resetF4Presentation();
  this.sourceAudio.resetF4Mixer();
  this.player.resetF4ZipResearch();
  this.f4SpecialLife=1;
  this.f4HumanDeathTick=null;
  this.f4HumanLifePairs.length=0;
  this.f4HumanPlay=this.newF4HumanPlay();
  this.f4MatchPaint.reset();
  this.f4TurfTimeline.reset();
  this.f4FloorRasterEvidence.length=0;this.f4DeniedFloorRasterEvidence.length=0;
  this.f4WallRasterEvidence.length=0;
  this.f4SpecialSecondaryHeld=false;
  if(this.f4ProvisionalTurfEnabled){
   this.f4CurlingHeldFrames=null;
   this.f4HumanSubActionOpen=false;
  }
  this.cpuKit?.reset();
  this.cpuKitArtificialGaugeArms=0;
  this.cpuKitManualSubQa=0;
  this.cpuKitManualSpecialQa=0;
  this.coordinator.clear();
  this.b151AllyActualInk.impactEvents=0;
  this.b151AllyActualInk.changedImpactCells=0;
  this.b152ProvenAllyAimInk.impactEvents=0;
  this.b152ProvenAllyAimInk.changedImpactCells=0;
  this.b152ProvenAllyAimInk.zeroChangedInkImpacts=0;
  this.b154AcceptedCpuInk.clear();
  // The source-grounded preview uses the same seven real bots. A full
  // actor reset is a deliberate manual restart, not a mid-fall teleport.
  this.cpu.reset(Team.A);
  // The traffic director is one-shot and records true recovery. A page
  // reload rebuilds the deterministic native source routes and systems.
  window.location.reload();
 }
 /** Deliberately artificial gauge: only QA, paused, source patrol unlocked. */
 private armCpuKitsQa(){
  if(!this.cpuKitQaEnabled||!this.cpuKit||!this.paused||
     document.pointerLockElement===this.canvas||this.stopReason||
     !this.traffic.snapshot().freeCombatEnabled)
   throw Error('T21_F3_CPU_KIT_ARTIFICIAL_GAUGE_FORBIDDEN');
  const armed=this.cpu.forceKitQaReady();
  if(armed)this.cpuKitArtificialGaugeArms++;
  this.refresh();
  return {armed,artificial:true,artificialInk:true,source:'MANUAL_QA_ONLY',
   authorizedForNormalScoring:false,kitEnabled:this.cpuKitQaEnabled};
 }
 /** One explicit user/QA action from A2's real KCC-approved foot.
  * Never an autonomous engagement claim, coordinate guess or teleport.
  */
 private fireCpuKitQa(kind:'SUB'|'SPECIAL'){
  if(!this.cpuKitQaEnabled||!this.cpuKit||!this.paused||
     document.pointerLockElement===this.canvas||this.stopReason||
     this.matchState!=='PLAYING'||
     !this.traffic.snapshot().freeCombatEnabled||
     this.cpuKitArtificialGaugeArms<1||
     (kind!=='SUB'&&kind!=='SPECIAL'))
   throw Error('T21_F3_MANUAL_CPU_KIT_EFFECT_QA_FORBIDDEN');
  const requested=this.cpu.queueSourceCpuKitQaAction('A2',kind);
  let accepted=requested;
  if(requested)this.cpu.drainKitRequests(request=>{
   const queued=this.cpuKit!.queue(request);
   if(!queued)accepted=false;
   return queued;
  });
  if(accepted){
   if(kind==='SUB')this.cpuKitManualSubQa++;
   else this.cpuKitManualSpecialQa++;
  }
  this.refresh();
  return {requested,accepted,kind,actor:'A2',manualSourceQa:true,
   requiresPhysicalAdvance:true,normalEnemyEncounterVerified:false,
   sourceScoreablePromotions:0};
 }
 /**
  * Deterministic source-only QA input; actual PlayerController / Rapier KCC,
  * CPU and 60Hz physics are unchanged. No Pointer Lock or synthetic movement.
  * This method cannot work from regular gameplay, production routes, or
  * while the native real-time game loop is running.
  */
 private qaDriveTicks(x:number,y:number,count:number){
  const qa=new URL(location.href).searchParams;
  if(qa.get('t21Play')!=='preview'||qa.get('t21QaDrive')!=='source'||
     qa.get('t21QaInput')!=='deterministic'||qa.get('t21KccAudit')!=='readOnly'||
     !this.paused||document.pointerLockElement===this.canvas||
     this.stopReason||!Number.isSafeInteger(count)||count<1||count>96)
    throw Error('T21_QA_DETERMINISTIC_INPUT_FORBIDDEN');
  this.input.setQaAxis(x,y);
  try{return this.advanceQaTicks(count);}
  finally{this.input.clearQaAxis();}
 }
 private advanceQaTicks(count:number){
  if(new URL(location.href).searchParams.get('t21QaDrive')!=='source'||
     !this.paused||
     (document.pointerLockElement===this.canvas&&
      !(this.w10b14?.mouseInputOnly===true&&this.w10b14.armed)&&
      !(new URL(location.href).searchParams.get('t21W10B51')===
       'exactInputTicks'&&
       new URL(location.href).searchParams.get('t21W10B16')===
       'sourceAutonomy'))||
     this.stopReason||!Number.isSafeInteger(count)||count<1||count>96)
   throw Error('T21_F3_QA_PHYSICAL_DRIVE_FORBIDDEN');
  try{
   for(let i=0;i<count&&this.matchState!=='TIME_UP';i++)
    this.stepFixed(++this.clock.tick,STEP);
   this.player.render(1,this.visual);this.cpu.render(1);
   this.projectiles.render(1);this.humanSub.render(1);this.cpuKit?.render(1);
   this.camera.update(this.visual);
   this.coordinator.flushInkVisualFrame(GAME_CONFIG.ink.maxGpuPaintEventsPerFrame,16);
   this.refresh();
  }catch(error){
   this.stopReason=String(error);this.paused=true;
   this.refresh();throw error;
  }
  return this.snapshot();
 }
 private b20ProfileStart(){
  return this.b20ProfileEnabled?performance.now():0;
 }
 private b20ProfileStop(phase:string,started:number){
  if(!this.b20ProfileEnabled||started<=0)return;
  const duration=Math.max(0,performance.now()-started);
  const row=this.b20Profile[phase]??={calls:0,totalMs:0,peakMs:0};
  row.calls++;
  row.totalMs+=duration;
  row.peakMs=Math.max(row.peakMs,duration);
 }
 private b20ProfileSnapshot(){
  return {
   enabled:this.b20ProfileEnabled,
   metric:'CPU_JS_PHASE_WALL_TIME_NOT_GPU_EXECUTION',
   phases:Object.fromEntries(Object.entries(this.b20Profile).map(([name,row])=>
    [name,{calls:row.calls,averageMs:Number((row.totalMs/row.calls).toFixed(3)),
      peakMs:Number(row.peakMs.toFixed(3)),totalMs:Number(row.totalMs.toFixed(2))}]))
  };
 }
 private stepF4MainProjectiles(seconds:number, options:{
  inputOpen:boolean;guardTap:boolean;specialOwnsInput:boolean;natural:boolean;alive:boolean;
  contactTravel:Parameters<ProjectileSystem['fixedUpdate']>[9];primaryTap:boolean;twin:boolean;
  cpuActionsOpen:boolean;
 }):void{
  const {inputOpen,guardTap,specialOwnsInput,natural,alive,contactTravel,primaryTap,twin,cpuActionsOpen}=options;
  // A latched tap must not keep an open shield attached or make Chord
  // report another falling edge after a complete intervening click.
  // The projectile controls preserve short taps independently.
  const weapon=this.projectiles.currentPlayerWeapon;
  const needsPhysicalHeld=natural&&(weapon.canopy||weapon.id==='chord-stringer');
  const held=this.input.fireHeld||(!needsPhysicalHeld&&primaryTap);
  this.projectiles.fixedUpdate(seconds,
   inputOpen&&held&&this.player.canShoot,
   inputOpen&&(this.input.secondaryHeld||guardTap)&&this.player.canShoot,
   this.muzzle,this.aim,Team.A,this.player.getPosition(this.p),
   inputOpen,alive,
   specialOwnsInput||natural&&!alive?undefined:contactTravel,
   !specialOwnsInput&&(!natural||inputOpen)&&primaryTap,
   twin&&!specialOwnsInput&&(!natural||alive)?{aimTarget:this.target,phase:this.player.twinCometsPhase,
    rollTravel:this.player.weaponDodgeTravelActive?contactTravel:undefined}:undefined,
   cpuActionsOpen,
   !specialOwnsInput&&(!natural||inputOpen)&&this.input.moveY > 0 && this.input.moveX === 0 && !this.input.squidHeld,
   this.f4ShooterReceiptQa&&this.f4WholeTrimeshInstalled&&inputOpen&&alive&&
   document.pointerLockElement===this.canvas&&weapon.weaponClass==='SHOOTER'?{
    cameraCpuId:this.camera.sourceCombatAimSnapshot()?.id??null,
    cameraTarget:[this.target.x,this.target.y,this.target.z]
   }:undefined);
 }
 private stepFixed(frame:number,seconds:number){
  // Identical 60Hz physical path for live PlayCanvas and explicit QA clock.
  // No synthetic Crowd state, stage geometry or CPU pose is created.
    // Real keyboard/pointer inputs -> player Rapier KCC -> shared physical
    // CPU collision -> actual Recast/CpuAgentSystem -> projectiles and ink.
    let alive=this.resources.currentHp>0;
    if(this.f4WholeTrimeshInstalled){
     this.camera.getAimDirection(this.f4FeedbackDirection);
     this.feedback.setF4Listener(this.player.getPosition(this.f4FeedbackPosition),this.f4FeedbackDirection);
    }
    const playerStart=this.b20ProfileStart();
    // A genuine 180s SOURCE round starts only AFTER real 7/7 physical
    // CPU rejoin. Prevent human input from walking off an original floor
    // while the clock is still 3:00 / STAGING. This changes no floor,
    // collision, movement threshold, CPU, spawn, actor pose or native time.
    // Normal non-SOURCE and deterministic QA paths remain unchanged.
    this.input.setSourcePrestartMovementBlocked(
     this.nativeLiveSourcePrestart&&this.matchState==='STAGING'&&
     !(this.f4WholeTrimeshRequested&&this.f4WholeTrimeshInstalled));
    // B379: genuine 60Hz player inputs and B378-selected weapon runtime
    // act on the real Rapier KCC BEFORE the physical step, not a fake move.
    const profile=this.projectiles.currentPlayerWeapon;
    const twin=profile.twinComets===true;
    const prePhysicsActionOpen=nativeSourceHumanPrePhysicsActionOpen({
     guardedSourceRound:this.b203FullRound&&(this.nativeLiveSourcePrestart||this.f4ProvisionalTurfEnabled),
     matchState:this.matchState,remainingSeconds:this.remainingSeconds,
     nativeDtSeconds:seconds,stopReason:this.stopReason
    });
    // A cancelled pointer/keyboard event is not a completed charge release.
    // Consume before KCC, special input and normal weapon updates. Fresh
    // edges arriving after cancellation are still available in PlayerInput.
    if(this.f4ProvisionalTurfEnabled){
     const cancelled=this.input.consumeF4CombatCancellation();
     if(cancelled&1){
      this.projectiles.cancelF4UncommittedHumanIntent();
      this.f4SpecialSecondaryHeld=false;
     }
     if(cancelled&2)this.f4CurlingHeldFrames=null;
    }
    // Consume the genuine G edge once before normal weapon-specific mobility.
    const f4SpecialPressed=this.f4ResearchMode&&this.input.consumeSpecialPressed();
    const zipResearchKit=this.f4ZipResearchEnabled&&profile.id==='arc-blaster';
    const zipOpen=zipResearchKit&&this.f4WholeTrimeshInstalled&&alive&&
     this.matchState==='PLAYING'&&!this.stopReason&&document.pointerLockElement===this.canvas;
    if(!zipOpen&&!this.player.f4ZipNaturalActive)this.player.cancelF4ZipResearch('RESEARCH_INPUT_CLOSED');
    if(zipOpen&&f4SpecialPressed&&this.player.canShoot&&this.remainingSeconds>210/60){
     const aim=new Vec3(1,0,0);
     if(this.f4ZipResearchAimed)this.camera.getAimDirection(aim);
     const origin=this.projectiles.clipF4SpecialMuzzle(this.player.getPosition(),this.player.getMuzzlePosition(aim));
     this.player.beginF4ZipResearch(origin,aim,this.f4ZipResearchAimed?'aimed':'reviewed');
    }
    const nextSpecialTick=this.roundClock.nextTick;
    const naturalSpecial=this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe;
    this.cpu.setF4CombatRoundOpen(naturalSpecial&&this.matchState==='PLAYING'&&!this.stopReason);
    if(naturalSpecial&&this.f4Special){
     this.f4Special.setNaturalOpen(this.ink.readF4ProvisionalTurf()?.status==='LIVE'&&this.matchState==='PLAYING'&&!this.stopReason);
     this.f4Special.syncNaturalActor({actorId:'human',lifeId:String(this.f4SpecialLife),team:Team.A,weapon:profile.id},alive);
    }
    const subTap=this.input.consumeSubPressed();
    const f4SubReleased=naturalSpecial&&this.input.consumeF4SubReleased();
    const naturalZipKit=naturalSpecial&&profile.id==='arc-blaster';
    const naturalZipOpen=naturalZipKit&&this.f4WholeTrimeshInstalled&&alive&&
     this.matchState==='PLAYING'&&!this.stopReason&&document.pointerLockElement===this.canvas;
    if(this.player.f4ZipNaturalActive&&!naturalZipOpen)this.player.cancelF4ZipResearch('NATURAL_ZIP_ACTIONS_CLOSED');
    if(naturalZipOpen&&this.f4Special){
     const actor={actorId:'human',lifeId:String(this.f4SpecialLife),team:Team.A as const,weapon:profile.id};
     if(prePhysicsActionOpen&&this.player.f4ZipNaturalActive&&f4SpecialPressed)this.player.requestF4ZipNaturalReturn();
     else if(prePhysicsActionOpen&&((this.player.f4ZipNaturalCanFire&&subTap)||
       (!this.player.f4ZipNaturalActive&&f4SpecialPressed&&this.player.canShoot&&
        this.remainingSeconds>750/60&&this.f4Special.naturalZipReady(actor,nextSpecialTick)))){
      // Hook input precedes the ordinary post-KCC camera update.
      const body=this.player.getPosition();
      this.camera.update(body);
      const aim=this.camera.getAimDirection();
      const origin=this.projectiles.clipF4SpecialMuzzle(body,this.player.getMuzzlePosition(aim));
      const point=new Vec3();
      if(this.camera.getF4ZipReticleStagePoint(point)&&
         f4ZipReticleDirection(aim,origin,point)){
       if(this.player.f4ZipNaturalActive)this.player.tryF4ZipNaturalRehook(origin,aim,point);
       else{
        this.player.beginF4ZipResearch(origin,aim,'natural',point);
        if(this.player.f4ZipNaturalActive){
         if(this.f4Special.consumeNaturalZip(actor,nextSpecialTick)){
          this.resources.refillF4SpecialInk();
          this.feedback.f4SpecialEvent('zipcaster',Team.A,origin);
         }
         else this.player.cancelF4ZipResearch('GAUGE_ADMISSION_REJECTED');
        }
       }
      }
     }
    }
    const zipOwnsInput=this.player.f4ZipResearchActive;
    const zipBlocksWeapon=zipOwnsInput&&!this.player.f4ZipNaturalCanFire;
    const f4SpecialOwnsMobility=zipBlocksWeapon||Boolean((this.f4SpecialProbe||naturalSpecial)&&this.f4WholeTrimeshInstalled&&this.f4Special&&
     (this.f4Special.ownsWeaponInput('human',nextSpecialTick)||
      (prePhysicsActionOpen&&f4SpecialPressed&&(this.f4SpecialProbe||this.f4Special.naturalReady('human',nextSpecialTick))&&alive&&this.player.canShoot&&this.matchState==='PLAYING'&&
       !this.stopReason&&document.pointerLockElement===this.canvas)));
    const mist=this.f4SharedBombsEnabled?this.humanSub.sampleF4Mist('human',Team.A,
     alive?this.player.getPosition(this.p):null,this.stats.playerInk):undefined;
    const b379Mobility=applyB379NativePlayerWeaponMobility({
     input:this.input,player:this.player,weapons:this.projectiles,
     realPointerLocked:document.pointerLockElement===this.canvas,
     humanAlive:alive,sourceRoundPhase:this.matchState,
     stopped:Boolean(this.stopReason),
     canonicalSourceRound:this.nativeLiveSourcePrestart,
     weaponInputBlocked:f4SpecialOwnsMobility,prePhysicsActionOpen,
     payTwinCometsDodgeInk:twin?()=>this.resources.tryConsumeContactInk(
      // 720 mist slows ordinary movement and increases dodge ink usage.
      // 3.5x is a provisional local multiplier pending exact 720 extraction.
      mist?7*3.5:7,profile.shooter!.recoveryLockSeconds):undefined
    });
    const contactStart=alive&&!f4SpecialOwnsMobility&&this.stats.playerGrounded&&this.player.currentMode==='HUMAN'&&
     (twin||this.input.fireHeld&&profile.contactWeapon)?
     this.player.getPosition().sub(new Vec3(0,PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,0)):
     undefined;
    const observeHuman=alive&&this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&this.matchState==='PLAYING';
    if(observeHuman)this.player.getPosition(this.f4HumanMotionStart);
    if(alive)this.player.computeFixed(seconds,twin&&!f4SpecialOwnsMobility?this.input.fireHeld:undefined,
     f4SpecialOwnsMobility?undefined:this.projectiles.f4SaberLungeVelocity(),mist?.speedScale);
    this.physics.step();
    this.player.syncAfterPhysics(seconds);
    if(zipOwnsInput)this.player.observeF4ZipResearch();
    const contactTravel=contactStart&&this.stats.playerGrounded&&this.player.currentMode==='HUMAN'?
     {from:contactStart,to:this.player.getPosition().sub(
      new Vec3(0,PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,0))}:undefined;
    // Post-roll aim focus only after true native KCC dodge completion.
    if(alive&&this.player.consumeWeaponDodgeCompleted())
     this.projectiles.notifyDualieDodge();
    this.b20ProfileStop('rapierAndHumanKcc',playerStart);
    // Only actual post-step body wholly below installed geometry.
    if(alive&&this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&
       this.matchState==='PLAYING'&&f4BelowInstalledGeometry(
        this.physics.f4ResearchBottomY,
        this.player.getPosition(this.p).y+(this.player.currentMode==='SQUID'?
         PLAYER_CHARACTER_PHYSICS.squidTopOffsetFromBodyMeters:PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters),
        this.stats.playerGrounded)){
     this.resources.applyDamage(this.resources.currentHp);
     if(this.resources.currentHp===0)this.cpu.noteF4HumanDeath(String(this.f4SpecialLife),undefined,undefined,'VOID');
     alive=false;
     this.canvas.dataset.t21F4LastVoidSplatTick=String(frame);
    }
    const inkBeforeRecovery=this.stats.playerInk;
    if(alive)this.resources.fixedUpdate(
     seconds,this.player.currentMode,this.player.currentInkRelation,mist);
    if(observeHuman&&alive){
     const h=this.f4HumanPlay,body=this.player.getPosition(this.p),intent=this.player.readF4ConsumedIntent();
     const distance=Math.hypot(body.x-this.f4HumanMotionStart.x,body.z-this.f4HumanMotionStart.z);
     const moving=intent.x!==0||intent.y!==0,own=this.player.currentMode==='SQUID'&&this.player.currentInkRelation==='OWN';
     const extra=this.player.sourceNativeFloorInkWitness().provisionalF4FloorContact;
     h.ticks++;h.planarTravelM+=distance;
     if(moving){h.moveIntentTicks++;h.moveIntentTravelM+=distance;}
     if(intent.squid)h.shiftIntentTicks++;
     if(this.player.currentMode==='HUMAN'&&moving){h.humanMoveTicks++;h.humanMoveM+=distance;}
     if(own){h.ownSquidTicks++;if(moving){h.ownSquidMoveTicks++;h.ownSquidMoveM+=distance;}
      if(this.stats.playerInkRecoveryState==='SQUID_OWN')h.squidOwnInkRecovered+=Math.max(0,this.stats.playerInk-inkBeforeRecovery);}
     if(extra){h.extraFloorContactTicks++;if(own)h.extraFloorOwnSquidTicks++;}
     h.minBodyZ=h.minBodyZ===null?body.z:Math.min(h.minBodyZ,body.z);
     h.maxBodyZ=h.maxBodyZ===null?body.z:Math.max(h.maxBodyZ,body.z);
    }
    if((this.f4SpecialProbe||naturalSpecial)&&this.f4Special&&this.f4WholeTrimeshInstalled){
     this.projectiles.syncF4HumanTarget(this.player.getPosition(new Vec3()),Team.A,
      alive&&this.resources.currentHp>0,this.stats.playerGrounded,String(this.f4SpecialLife));
    }
    const cpuWorldReady=!this.f4WholeTrimeshRequested||this.f4WholeCpuConnected;
    if(!this.w10b14&&cpuWorldReady){
     const foot=this.player.getPosition(this.p);
     const actualPractice=this.b25Run.snapshot();
     // True native user-armed ALLY_SYNC only, never the B139 baseline.
     this.traffic.prepare(frame,{
      x:foot.x,y:foot.y-PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,
      z:foot.z,grounded:this.stats.playerGrounded,active:alive,
      mode:this.player.currentMode,
      allySyncPracticeRunning:
       // The separately selected B193 ALLY_SYNC never runs after CLEAR.
       (actualPractice.practiceVariant==='ALLY_SYNC'&&
        actualPractice.status==='RUNNING')||
       // B441 CLASSIC's independent 60s practice can CLEAR or TIME_UP
       // before the native 180s round ends. Keep genuine teammate C orders
       // enabled during real PLAYING only. All original Rapier/Recast
       // floor, alive-grounded, seven-CPU and C cooldown gates still apply.
       (this.canvas.dataset.t21B483RealFrontlineAlly===
        'REAL_SOURCE_A1_PLAYER_C_KEY'&&
        b483ClassicPracticeAllowsLiveA1Order(
         actualPractice.practiceVariant,actualPractice.status)&&
        this.matchState==='PLAYING'&&!this.paused&&!this.stopReason)
     });
    }
    const cpuStart=this.b20ProfileStart();
    // B280: actual native Rapier grounded state (already synchronized by
    // player.syncAfterPhysics), not a Recast projection/QA movement guess.
    // Only the eighth NONPHYSICAL passive-human Crowd steering proxy uses
    // this flag; actual seven CPUs and human Rapier collision remain intact.
    // CPU generates ink/shot costs during its update, BEFORE the engine
    // advances the 180s clock below. Predict the exact native clock
    // boundary rather than dropping already-paid CPU projectiles later.
    const cpuCanStartActions=nativeSourceCpuCanStartActionsBeforeTickEnd({
     matchState:this.matchState,remainingSeconds:this.remainingSeconds,
     nativeDtSeconds:seconds,stopReason:this.stopReason,
     // A locked human cannot fire/move during genuine 7/7 staging.
     // Do not let earlier-rejoined CPU pay for first attacks while
     // remaining CPU bodies are still completing actual F2 drops.
     nativeHumanPrestartLocked:this.nativeLiveSourcePrestart
    });
    if(cpuWorldReady){
     // Actual 180-second clock, never STAGING time or wall clock.
     this.cpu.setF4RoundRemaining(this.f4ProvisionalTurfEnabled&&
      this.matchState==='PLAYING'&&!this.stopReason?this.remainingSeconds:null);
     this.cpu.fixedUpdate(seconds,true,Team.A,
      this.player.getPosition(this.p),alive&&!this.w10b14,
      this.stats.playerGrounded,cpuCanStartActions,alive,
      this.player.currentMode);
    }
    this.b20ProfileStop('sevenCpuFixed',cpuStart);
    // Only after real native 60Hz CPU physics; use ACTUAL shared Rapier
    // A1 collider identity and ACTUAL PlayerController KCC contacts.
    if(this.b149ActualContact.enabled&&this.matchState==='PLAYING'){
     const a=this.shared.qaRegisteredRealCpuCapsule('A1');
     const body=this.player.getPosition(this.p);
     if(a){
      const d=Math.hypot(body.x-a.foot.x,body.z-a.foot.z);
      const actualFoot=body.y-
       PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters;
      if(Math.abs(actualFoot-a.foot.y)<=.30&&d<=2.4){
       const t=this.b149ActualContact;
       t.actualNearNativeFrames++;
       t.firstNearNativeTick??=frame;
       t.lastNearNativeTick=frame;
       t.minimumRealPairDistanceMeters=Math.min(
        t.minimumRealPairDistanceMeters??Infinity,d);
       const clearance=d-a.cpuRadiusMeters-a.actualHumanRadiusMeters;
       t.minimumPositiveRadialCapsuleClearanceMeters=Math.min(
        t.minimumPositiveRadialCapsuleClearanceMeters??Infinity,clearance);
       if(clearance<0)t.observedCapsuleOverlapFrames++;
       if(!a.actualSharedRapierBodyAndFootAgree)
        t.sharedActorPoseDesyncNear++;
       if(this.player.qaActualKccComputedColliderHandles().includes(
        a.actualRapierColliderHandle))t.actualNativeKccA1Contacts++;
       const floor=this.physics.castCharacterFootSupport(
        body,PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,
        this.player.currentMode);
       if(this.stats.playerGrounded&&
          floor?.solidId==='UndertowT21D:first-drop-landing-positive-z'&&
          Math.abs(actualFoot-floor.point.y)<=.22)
        t.originalGroundedNearFrames++;
       else t.originalSourceSupportFailuresNear++;
      }
     }
    }
    if(!this.w10b14&&cpuWorldReady)this.traffic.observe(frame);
    if(this.matchState==='STAGING'&&
       cpuWorldReady&&
       this.traffic.nativeSourceFreeCombatEnabled()){
     this.matchState='PLAYING';
     // CPU 7/7 truly joined on THIS native tick. Release the canonical
     // prestart key latch immediately, not on the next fixed tick: a real
     // KeyW between ticks must be accepted as normal PLAYING input.
     // Held keys from STAGING remain blocked until a physical keyup.
     if(this.nativeLiveSourcePrestart)
      this.input.setSourcePrestartMovementBlocked(false);
    }
    if(this.matchState==='PLAYING'&&this.roundClock.advancePlayingTick())
     this.matchState='TIME_UP';
    const projectileStart=this.b20ProfileStart();
    // Actual native clock from the genuine fixed-step loop, read-only.
    this.projectiles.b346SetRealSourceNativeTick(this.clock.tick);
    // B376: after the actual CPU tick and 180s native clock, the last
    // tick may resolve existing physical projectiles but cannot create
    // new post-round CPU/human attacks or use a stale human HP flag.
    const actionWindow=nativeSourceRoundActionWindow({
     matchState:this.matchState,stopReason:this.stopReason,
     actualHumanHp:this.resources.currentHp,
     // Match the existing native CPU pre-action authority: real seven-CPU
     // STAGING is never an attack phase, even when input is pointer-locked.
     nativeHumanPrestartLocked:this.nativeLiveSourcePrestart
    });
    this.cpu.drainFireRequests(req=>{
     if(actionWindow.cpuCanStartNewActions)this.projectiles.queueCpuShot(req);
    });
    // The default remains reject/rollback. Only opt-in QA uses the genuine
    // weapon execution path; 17 paintable surfaces remain UNSCORED.
    this.cpu.drainKitRequests(request=>{
     if(!actionWindow.cpuCanStartNewActions)return false;
     if(this.f4ResearchMode&&request.kind==="SPECIAL")return false;
     if(request.kind==='SUB'&&this.f4WholeTrimeshInstalled&&this.f4SharedBombsEnabled){
      const origin=request.position.clone().add(new Vec3(0,GAME_CONFIG.cpu.muzzleHeightMeters,0));
      const aim=nativeSourceSubBallisticAim(origin,request.target,subWeaponProfile(request.subId));
      return this.humanSub.tryLaunchF4CpuBomb(request.subId,request.team,origin,
       aim??request.direction,request.sourceId);
     }
     return this.cpuKit?.queue(request)??false;
    });
    this.camera.update(this.player.getPosition(this.p));
    const primaryTap=this.input.consumePrimaryPressed();
    const realPointerFire=this.input.fireHeld||primaryTap;
    const f4RoundTick=this.roundClock.tick;
    if((this.f4SpecialProbe||naturalSpecial)&&this.matchState==='PLAYING')this.f4Special?.update(f4RoundTick);
    let f4SpecialOwnsInput=f4SpecialOwnsMobility;
    const humanShotsBefore=this.stats.shotsFired;
    if(this.w10b14){
     const w=this.w10b14;
     if(w.target.lifeState==='SPLATTED')w.splatSeen=true;
     if(w.mouseInputOnly){
      // The real CDP mouse event enters PlayerInput under pointer lock.
      // The real camera aims, rather than snapping to the CPU target.
      this.camera.getAimDirection(this.aim);
      this.player.getMuzzlePosition(this.aim,this.muzzle);
      this.camera.getAimTarget(this.target);
      this.projectiles.solvePlayerLaunchDirection(
       this.muzzle,this.target,this.aim);
      this.projectiles.fixedUpdate(seconds,
       actionWindow.humanCanStartNewActions&&w.armed&&!w.splatSeen&&
        realPointerFire&&this.player.canShoot&&
        document.pointerLockElement===this.canvas,
       false,this.muzzle,this.aim,Team.A,this.player.getPosition(this.p),
       actionWindow.humanCanStartNewActions,alive);
     }else{
     this.target.copy(w.target.position).add(new Vec3(0,.68,0));
     this.aim.copy(this.target).sub(this.player.getPosition(this.p)).normalize();
     this.player.getMuzzlePosition(this.aim,this.muzzle);
     this.projectiles.solvePlayerLaunchDirection(
      this.muzzle,this.target,this.aim);
     // Real ProjectileSystem and CPU HP lifecycle. No damage injection.
     this.projectiles.fixedUpdate(seconds,
      actionWindow.humanCanStartNewActions&&w.armed&&
       !w.splatSeen&&w.target.lifeState==='ACTIVE',
      false,this.muzzle,this.aim,Team.A,this.player.getPosition(this.p),
      actionWindow.humanCanStartNewActions,alive);
     }
     if(w.target.lifeState==='SPLATTED')w.splatSeen=true;
    }else{
     this.camera.getAimDirection(this.aim);
     this.player.getMuzzlePosition(this.aim,this.muzzle);
     this.camera.getAimTarget(this.target);
     if(!zipResearchKit&&!naturalZipKit&&(this.f4SpecialProbe||naturalSpecial)&&this.f4Special&&this.f4WholeTrimeshInstalled){
      const specialOpen=actionWindow.humanCanStartNewActions&&alive&&
       this.resources.currentHp>0&&document.pointerLockElement===this.canvas;
      const secondary=resolveF4SpecialSecondary({
       open:specialOpen&&this.player.canShoot,held:this.input.secondaryHeld,
       previous:this.f4SpecialSecondaryHeld,fastTap:b379Mobility.releasedSecondaryTap,
       allowFastStampThrow:naturalSpecial&&profile.id==='ink-saber'&&
        this.f4Special.ownsWeaponInput('human',f4RoundTick)
      });
      const beforeNatural=this.f4Special.naturalActivations('human');
      const specialAcceptedOrActive=this.f4Special.actorTick(f4RoundTick,{
       actorId:'human',lifeId:String(this.f4SpecialLife),team:Team.A,weapon:profile.id
      },{
       origin:this.projectiles.clipF4SpecialMuzzle(this.player.getPosition(this.p),this.muzzle),forward:this.aim.clone(),
       foot:this.player.getPosition(new Vec3()).sub(new Vec3(0,PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,0)),
       cannon:this.player.canShoot&&subTap,
       trigger:this.player.canShoot&&realPointerFire,
       holdThrow:secondary.holdThrow,
       releaseThrow:secondary.releaseThrow,
       airborne:!this.stats.playerGrounded
      },specialOpen,this.f4SpecialProbe&&f4SpecialPressed&&this.player.canShoot,
       naturalSpecial&&f4SpecialPressed&&this.player.canShoot);
      const naturalActivated=naturalSpecial&&this.f4Special.naturalActivations('human')>beforeNatural;
      if(naturalActivated)this.resources.refillF4SpecialInk();
      // Pre-KCC ownership predicts a possible G activation to prevent a paid
      // dodge on the same tick. Actual placement/admission can still reject it.
      // A rejected natural G must not cancel a paid burst or unreleased charge.
      // The executor's return (including cooldown ownership) is authoritative.
      f4SpecialOwnsInput=naturalSpecial?
       zipBlocksWeapon||specialAcceptedOrActive||naturalActivated:
       f4SpecialOwnsInput||specialAcceptedOrActive;
      this.f4SpecialSecondaryHeld=secondary.held;
     }
     const barrelContact=this.projectiles.clipF4PlayerShooterMuzzle(this.player.getPosition(this.p),this.muzzle);
     if(!twin&&!profile.slosher)this.projectiles.solveF4PlayerMainAim(
      this.muzzle,this.target,this.aim,barrelContact);
     // Only the provisional natural round: lock loss cannot masquerade as
     // a charge release or allow a buffered shot before pause notification.
     // An admissible physical F press (or already-held curling charge)
     // takes precedence over a NEW main action, but never interrupts a
     // committed main windup/burst or an attached guard.
     const requestedSubId=this.sourceWeaponKit(profile.id).sub;
     const naturalSubOwnsInput=naturalSpecial&&!zipOwnsInput&&!f4SpecialOwnsInput&&
      this.humanSubAvailable&&actionWindow.humanCanStartNewActions&&
      this.resources.currentHp>0&&this.player.canShoot&&document.pointerLockElement===this.canvas&&
      (subTap||(requestedSubId==='curling-bomb'&&this.f4CurlingHeldFrames!==null))&&
      this.humanSub.canStartF4HumanSub(requestedSubId)&&this.projectiles.canStartF4HumanSub();
     // CPU/special updates above may have reduced real HP to zero in this
     // very native tick. The pre-KCC alive snapshot is not fire authority.
     // Keep existing projectiles and CPU processing; close only human input.
     const mainAlive=alive&&(!naturalSpecial||this.resources.currentHp>0);
     const f4MainInputOpen=actionWindow.humanCanStartNewActions&&!f4SpecialOwnsInput&&!naturalSubOwnsInput&&
      (!naturalSpecial||mainAlive&&document.pointerLockElement===this.canvas);
     this.stepF4MainProjectiles(seconds,{
      inputOpen:f4MainInputOpen,guardTap:b379Mobility.realBrellaGuardTap,
      specialOwnsInput:f4SpecialOwnsInput,natural:naturalSpecial,alive:mainAlive,
      contactTravel,primaryTap,twin,cpuActionsOpen:actionWindow.cpuCanStartNewActions
     });
    }
    if(this.stats.shotsFired>humanShotsBefore&&
       this.input.primaryPressSequence>this.lastRealFirePressMeasured){
      this.lastRealFirePressMeasured=this.input.primaryPressSequence;
      // Paused deterministic Chrome QA includes arbitrary CDP wait time,
      // and must never be treated as real-world input latency.
      if(!this.paused&&Number.isFinite(this.input.primaryPressAtMs)){
       this.realPointerToAcceptedShotMs=Math.max(0,
        performance.now()-this.input.primaryPressAtMs);
       this.realPointerToShotSamples++;
      }
    }
    // F is a real keyboard sub throw, not CPU automation, free score or
    // a projectile injected by QA. Original Rapier/paint physics resolve it.
    // Consume even when disabled or splatted: never fire stale buffered F.
    const humanSubId=this.sourceWeaponKit(profile.id).sub;
    const canUseSub=!zipOwnsInput&&!f4SpecialOwnsInput&&this.humanSubAvailable&&actionWindow.humanCanStartNewActions&&
     this.resources.currentHp>0&&this.player.canShoot&&document.pointerLockElement===this.canvas&&
     (!naturalSpecial||(this.stats.shotsFired===humanShotsBefore&&this.projectiles.canStartF4HumanSub()));
    this.f4HumanSubActionOpen=canUseSub;
    let throwSub=canUseSub&&subTap;
    let heldFrames=0;
    if(canUseSub&&humanSubId==='curling-bomb'&&naturalSpecial){
     const curl=stepF4CurlingInput(this.f4CurlingHeldFrames,this.humanSub.canStartF4HumanSub(humanSubId),
      subTap,f4SubReleased,this.input.subHeld);
     this.f4CurlingHeldFrames=curl.charge;
     throwSub=curl.release!==null;
     heldFrames=curl.release??0;
    }else if(canUseSub&&humanSubId==='curling-bomb'){
     if(subTap)this.f4CurlingHeldFrames=0;
     if(this.f4CurlingHeldFrames!==null){
      if(this.input.subHeld){
       this.f4CurlingHeldFrames=Math.min(60,this.f4CurlingHeldFrames+1);
       throwSub=false;
      }else{
       heldFrames=this.f4CurlingHeldFrames;
       this.f4CurlingHeldFrames=null;
       throwSub=true;
      }
     }
    }else this.f4CurlingHeldFrames=null;
    if(throwSub){
     // The main gun has its OWN gravity and speed: this.aim was just
     // re-solved for that main profile. Passing it unchanged to a native
     // SOURCE SUB adds a different SUB upward boost and misses the true
     // camera reticle's original floor/physical enemy contact.
     // In canonical real SOURCE only, use the already tested SUB catalog
     // 60Hz physical flight. Original Rapier and actor contact still
     // decide what is hit. Never alter the main-shot aim or spent ink.
     const f4Sub=this.f4WholeTrimeshInstalled&&this.f4SharedBombsEnabled;
     const subMuzzle=f4Sub?this.projectiles.clipF4SpecialMuzzle(this.player.getPosition(this.p),this.muzzle):this.muzzle;
     const nativeSubAim=(f4Sub||this.nativeLiveSourcePrestart&&!this.w10b14&&
       sourceCanonicalPlayableMode(location.href)!==null)?
       nativeSourceSubBallisticAim(
        subMuzzle,this.target,subWeaponProfile(humanSubId)):null;
     // F4 fallback uses the actual camera direction, not the main ballistic aim.
     const subAim=nativeSubAim??(f4Sub?this.camera.getAimDirection(new Vec3()):this.aim);
     this.humanSub.tryThrow(humanSubId,Team.A,
       subMuzzle,subAim,undefined,heldFrames);
    }
    const b41PreExplosion=this.b23InkFeedback.snapshot(frame);
    this.humanSub.fixedUpdate(seconds);
    this.cpuKit?.fixedUpdate(seconds);
    this.b20ProfileStop('aimProjectilesAndKits',projectileStart);
    const paintStart=this.b20ProfileStart();
    this.coordinator.processTick(frame);
    if(this.matchState==="TIME_UP"){
     if(this.f4ProvisionalTurfEnabled&&!this.stopReason)this.ink.finishF4ProvisionalTurf(f4RoundTick);
     this.player.cancelF4ZipResearch('ROUND_ENDED');
     this.f4Special?.finish(f4RoundTick,true);
    }
    if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&!this.stopReason&&f4RoundTick>0&&
       f4RoundTick%F4_TURF_TIMELINE_STEP===0&&(this.matchState==='PLAYING'||this.matchState==='TIME_UP'))
     this.f4TurfTimeline.observe(f4RoundTick,this.ink.readF4ProvisionalTurf());
    // Read life states after CPU and projectile updates on every native tick.
    // HUD and external QA sampling can skip a splat or respawn boundary.
    if(this.f4WholeCpuConnected){
     this.b367Timeline.observeF4CpuLife({
      nativeTick:frame,cpuSplats:this.stats.cpuSplats,
      cpuRespawns:this.stats.cpuRespawns,cpu:this.traffic.nativeCpuLifecycleFrames()
     });
    }else if(this.b367CombatNotice){
     this.b367Timeline.observe({
      enabled:true,nativeTick:frame,
      stage:[this.rawStage.solids.length,
       this.rawStage.paintSurfaces.length,
       this.rawStage.navigationLinks?.length??0,0],
      matchState:this.matchState,paused:this.paused,
      stopReason:this.stopReason,
      productionAuthorized:false,unrestricted4v4Certified:false,
      humanDirectHits:this.stats.humanCpuDirectHits,
      humanDirectSplats:this.stats.humanCpuDirectSplats,
      cpuSplats:this.stats.cpuSplats,cpuRespawns:this.stats.cpuRespawns,
      source:this.projectiles.b367RealCpuLifecycleEvidenceSnapshot(),
      cpu:this.traffic.nativeCpuLifecycleFrames()
     });
    }
    this.b23InkFeedback.observeExplosion(
     frame,this.stats.playerSubExplosions,
     b41PreExplosion.humanBombStampEvents,b41PreExplosion.humanBombChangedCells);
    this.b20ProfileStop('inkOwnershipTick',paintStart);
    if(this.resources.currentHp<=0){
     const exactRespawn=this.nativeLiveSourcePrestart||this.f4WholeTrimeshInstalled;
     if(this.respawnFrames===0&&
        (!exactRespawn||this.nativeHumanSplatTick===null)){
      // B374: never replay an attack held through real native HP zero.
      this.input.setCombatInputActive(false);
      this.f4CurlingHeldFrames=null;
      this.humanSplats++;
      if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe)this.cpu.noteF4HumanDeath(String(this.f4SpecialLife));
      this.f4Special?.cancelActor("human",f4RoundTick);
      if(naturalSpecial)this.f4Special?.syncNaturalActor({actorId:'human',lifeId:String(this.f4SpecialLife),team:Team.A,weapon:profile.id},false);
      this.player.cancelF4ZipResearch('HUMAN_SPLATTED');
      this.f4SpecialSecondaryHeld=false;
      this.player.setLifecycleActive(false);
      if(this.f4ProvisionalTurfEnabled)this.projectiles.resetF4HumanWeaponLife();
      else{
       this.projectiles.cancelHumanSlosh();
       this.projectiles.discardF4Canopy('human');
      }
      if(twin){
       this.player.resetWeaponDodge();
       this.projectiles.resetTwinCometsLife();
      }
      this.feedback.splat(Team.A,this.player.getPosition(this.p),true);
      // The lethal physics frame itself must not count as tick 1.
      if(exactRespawn)this.nativeHumanSplatTick=frame;
      if(this.f4WholeTrimeshInstalled)this.f4HumanDeathTick=frame;
     }
     this.respawnFrames=exactRespawn&&
       this.nativeHumanSplatTick!==null?
       nativeSourceHumanRespawnElapsedTicks(this.nativeHumanSplatTick,frame):
       this.respawnFrames+1;
     if(this.respawnFrames>=150){
      this.resources.reset();
      this.player.teleport(this.humanSpawn);
      // The genuine 150-native-tick SOURCE return already happened.
      // Existing pooled visual/audio feedback, never a new Actor or spawn.
      if(this.nativeLiveSourcePrestart||this.f4WholeTrimeshInstalled)
       this.feedback.respawn(Team.A,this.humanSpawn,true);
      this.b112GroundLedger.resetOnRespawn(); // retain the real pre-fall witness
      // B186: the previous human life must never satisfy a new
      // physical original descent after genuine 150-tick respawn.
      if(this.b183DropPlayEnabled){
       this.b183Drop.resetForActualNativeHumanRespawn();
       this.b186Circuit.resetForActualNativeHumanRespawn();
      }
      this.player.setLifecycleActive(true);
      // Genuine restored life needs a fresh shot/sub press.
      this.input.setCombatInputActive(true);
      this.humanRespawns++;
      if(this.f4WholeTrimeshInstalled){
       if(this.f4HumanDeathTick!==null){
        this.f4HumanLifePairs.push({deathTick:this.f4HumanDeathTick,respawnTick:frame,
         elapsedTicks:frame-this.f4HumanDeathTick,hpAfter:this.resources.currentHp});
        if(this.f4HumanLifePairs.length>32)this.f4HumanLifePairs.shift();
       }
       this.f4HumanDeathTick=null;
       this.f4SpecialLife++;
      }
      this.respawnFrames=0;
      this.nativeHumanSplatTick=null;
     }
    }else{
     this.respawnFrames=0;
     this.nativeHumanSplatTick=null;
     this.f4HumanDeathTick=null;
    }
    const actualHumanInk=this.b23InkFeedback.snapshot(frame);
    const realFoot=this.player.getPosition(this.p);
    // B183: real native Rapier player KCC, unscored first-drop activity.
    if(this.b183DropPlayEnabled){
     const before=this.b183Drop.snapshot();
     const actualSupport=this.resources.currentHp>0&&
      this.stats.playerGrounded&&
      this.player.currentMode==='HUMAN'&&
      realFoot.y>=3.2&&realFoot.y<=9.6?
       this.physics.castCharacterFootSupport(realFoot,
        PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,'HUMAN'):null;
     this.b183Drop.observe({
      tick:frame,nativePlaying:this.matchState==='PLAYING'&&
       !this.paused&&!this.stopReason,
      alive:this.resources.currentHp>0,
      mode:this.player.currentMode==='HUMAN'?'HUMAN':'SQUID',
      sourceStage:[this.rawStage.solids.length,
       this.rawStage.paintSurfaces.length,
       this.rawStage.navigationLinks?.length??0,0],
      body:[realFoot.x,realFoot.y,realFoot.z],
      nativeGrounded:this.stats.playerGrounded,
      originalRapierSupportId:actualSupport?.solidId??null,
      sourceFootGapMeters:actualSupport?
       realFoot.y-PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters-
       actualSupport.point.y:null
     });
     const drop=this.b183Drop.snapshot();
     const previousCircuit=this.b186Circuit.snapshot();
     const circuit=this.b186Circuit.observe({
      nativeTick:frame,livePlaying:this.matchState==='PLAYING'&&
       !this.paused&&!this.stopReason,
      alive:this.resources.currentHp>0,
      mode:this.player.currentMode==='HUMAN'?'HUMAN':'SQUID',
      frozenStage:[this.rawStage.solids.length,
       this.rawStage.paintSurfaces.length,
       this.rawStage.navigationLinks?.length??0,0],
      originalDropVerified:drop.originalFirstDropLocalPracticeClear,
      dropLowerColliderId:drop.actualOriginalRapierLowerLandingId,
      body:[realFoot.x,realFoot.y,realFoot.z],
      nativeKccGrounded:this.stats.playerGrounded,
      actualRapierSupportId:actualSupport?.solidId??null,
      actualFootSupportGapMeters:actualSupport?
       realFoot.y-PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters-
       actualSupport.point.y:null,
      humanSourceOriginalOnly:actualHumanInk.originalSourceOnly,
      actualHumanImpactChangedCells:actualHumanInk.humanChangedCells,
      actualHumanImpactEvents:actualHumanInk.humanChangedImpactCount,
      lastActualHumanImpactTick:actualHumanInk.lastImpactTick
     });
     // Real 60Hz B186 proof only; never changes native player or ink.
     if(this.b384Circuit)this.b387Round.observe({
      tick:frame,respawns:this.humanRespawns,
      stage:[this.rawStage.solids.length,this.rawStage.paintSurfaces.length,
       this.rawStage.navigationLinks?.length??0,0],
      playing:this.matchState==='PLAYING'&&!this.paused&&!this.stopReason,
      alive:this.resources.currentHp>0,
      weapon:this.projectiles.currentPlayerWeapon.id,
      drop:drop.originalFirstDropLocalPracticeClear,
      c:{status:circuit.status,sourceLocalPlayClear:circuit.sourceLocalPlayClear,
       actualOriginalRampTouched:circuit.actualOriginalRampTouched,
       actualOriginalRaisedFootColliderId:circuit.actualOriginalRaisedFootColliderId,
       realPostDropHumanImpactChangedCells:circuit.realPostDropHumanImpactChangedCells,
       genuineGroundedTravelMeters:circuit.genuineGroundedTravelMeters,
       naturalCrossTeamRouteProven:circuit.naturalCrossTeamRouteProven,
       sourceScoreablePromotions:circuit.sourceScoreablePromotions,
       officialWinner:circuit.officialWinner}
     });
     if(before.status!==drop.status||
        previousCircuit.status!==circuit.status||frame%6===0){
      // B185: observations of frozen *original* upper/lower polygons.
      // XZ projection does NOT prove traversability or a safe landing.
      const lowerBoundary=inspectB120OriginalFirstDropBoundary({
       nativeTick:frame,
       actualRapierBody:[realFoot.x,realFoot.y,realFoot.z],
       side:realFoot.z>=0?'positive-z':'negative-z'
      });
      const upperBoundary=actualSupport?.solidId.startsWith(
       'UndertowT21D:spawn-high-')?
       inspectB130OriginalFlatSource({
        nativeTick:frame,
        actualRapierBody:[realFoot.x,realFoot.y,realFoot.z],
        actualRapierSupportId:actualSupport.solidId
       }):null;
      const guidance=b185OriginalDropGuidance(
       drop.status,frame,lowerBoundary,upperBoundary);
      this.b185LatestOriginalDropCue=guidance;
      this.b183DropNotice.dataset.originalLandingXZ=
       guidance.lowerRegisteredFootprintXZ;
      this.b183DropNotice.dataset.safeRouteInferred='false';
      this.b183DropNotice.dataset.nativeOriginalCueTick=String(frame);
      this.b183DropNotice.dataset.nativeState=drop.status;
      this.b183DropNotice.dataset.trueNativeTick=String(frame);
      this.b183DropNotice.dataset.genuineRapierLanding=
       String(drop.originalFirstDropLocalPracticeClear);
      this.b183DropNotice.style.borderColor=
       drop.originalFirstDropLocalPracticeClear?'#83ffd4':'#59d3e0';
      this.b183DropNotice.textContent=
       drop.status==='SOURCE_LOWER_LANDED'?
        'GENUINE FIRST DROP CLEAR · Registered source Rapier lower landing at native tick '+
        drop.trueNativeLandingTick+' · NO CROSS-TEAM ROUTE OR TURF WINNER':
       drop.status==='DESCENDING'?
        'REAL SOURCE DESCENT · Airborne native human KCC · land on REGISTERED lower floor':
       drop.status==='UPPER_READY'?
        'ORIGINAL UPPER FLOOR CONFIRMED · Descend naturally to the lower original floor':
       drop.status==='WITNESS_INVALID'?
        'SOURCE DESCENT HOLD · Unverified native transition · Restart to retry':
        'SOURCE FIRST DROP · Reach genuine upper floor, then descend · PRACTICE ONLY';
      const circuitInstruction=circuit.status==='REAL_LOCAL_CIRCUIT_CLEAR'?
       'FULL SOURCE-LOCAL CIRCUIT COMPLETE · REAL DESCENT + ORIGINAL RAMP + '+
        circuit.realPostDropHumanImpactChangedCells+
        ' NEW HUMAN IMPACT CELLS · PRACTICE ONLY':
       circuit.status==='PAINT_ON_RAISED'?
        'ORIGINAL RAMP REACHED · Paint '+circuit.requiredHumanImpactChangedCells+
        ' FRESH CHANGED CELLS FROM HUMAN PROJECTILE IMPACTS · '+
        circuit.realPostDropHumanImpactChangedCells+' / '+
        circuit.requiredHumanImpactChangedCells:
       circuit.status==='MOVE_TO_ORIGINAL_RAISED'?
        'DROP COMPLETE · MOVE TO ORIGINAL UPHILL RAMP AND RAISED RIGHT-LOW FLOOR · '+
        circuit.genuineGroundedTravelMeters.toFixed(1)+' / 2.0m TRUE GROUNDED WALK':
       circuit.status==='INVALID_SOURCE_WITNESS'?
        'CIRCUIT HOLD · Source physical or paint evidence invalid · ESC and RETRY':
        'NEXT · ORIGINAL FIRST DROP, THEN WALK THE AUTHENTIC RAMP AND PAINT';
      this.b183DropNotice.dataset.b186NativeStatus=circuit.status;
      this.b183DropNotice.dataset.b186RealLocalPracticeClear=
       String(circuit.sourceLocalPlayClear);
      this.b183DropNotice.dataset.b186RealImpactChangedCells=
       String(circuit.realPostDropHumanImpactChangedCells);
      this.b183DropNotice.textContent+='\n'+
       circuitInstruction+'\n'+guidance.label;
      // B365 selected physical shooter: compact mission in true PLAYER
      // view; QA mode keeps all original source evidence lines.
      if(this.b203FullRound&&
         this.canvas.dataset.t21B192HumanCombat==='REAL_SOURCE_ONLY'&&
         (new URL(location.href).searchParams.get('t21W10B343')==='sourceVolleyAtomic'||this.b384Circuit)&&
         document.querySelector<HTMLElement>('#ui-root')?.dataset.t21B245Presentation==='PLAYER'){
       const shooterBenchmark=new URL(location.href).searchParams.get('t21W10B343')==='sourceVolleyAtomic';
       const cue=b371RealSourceMissionCue({
        originalStage:[this.rawStage.solids.length,
         this.rawStage.paintSurfaces.length,
         this.rawStage.navigationLinks?.length??0,0],
        genuineSourceShooterSelected:shooterBenchmark,
        genuineSourceOpenLoadoutSelected:this.b384Circuit,nativeTick:frame,
        status:circuit.status,
        originalSourceLocalClear:circuit.sourceLocalPlayClear,
        realGroundedTravelMeters:circuit.genuineGroundedTravelMeters,
        requiredGroundedTravelMeters:circuit.requiredNativeGroundTravelMeters,
        realFreshHumanImpactCells:circuit.realPostDropHumanImpactChangedCells,
        requiredFreshHumanImpactCells:circuit.requiredHumanImpactChangedCells,
        actualHumanImpactEvents:actualHumanInk.humanChangedImpactCount,
        sourceInkOnly:actualHumanInk.originalSourceOnly,
        realAcceptedShots:this.stats.shotsFired,
        actualInkPercent:this.stats.playerInkPercent,
        // B343-only projectile-slot evidence does not exist in selected kit mode.
        shooterResources:shooterBenchmark?{
         inkUnits:this.stats.playerInk,
         shotInkCostUnits:this.projectiles.currentPlayerWeapon.inkCost,
         freePhysicalSlots:this.projectiles.b343OriginalSourceVolleyBudgetSnapshot().actualFreeSlots,
         physicalPoolSize:this.projectiles.b343OriginalSourceVolleyBudgetSnapshot().physicalPoolSize,
         realDryFireAttempts:this.stats.inkDryFireAttempts,
         realPoolRejections:this.projectiles.b343OriginalSourceVolleyBudgetSnapshot().rejectedVolleys
        }:undefined,
        playerAlive:this.resources.currentHp>0,
        matchState:this.matchState,stopped:!!this.stopReason
       });
       // A forged source boundary must never become player mission progress.
       this.b183DropNotice.dataset.b371SourceStep=cue?.step??'HOLD';
       this.b183DropNotice.dataset.b371SourceScoreable='0';
       this.b183DropNotice.dataset.b371CrossTeamCertified='false';
       this.b183DropNotice.dataset.b371RealShots=
        String(cue?this.stats.shotsFired:-1);
       this.b183DropNotice.dataset.b372VerifiedCompletedSteps=
        String(cue?.progress??-1);
       this.b183DropNotice.dataset.b372NativeShooterResources=
        cue?.resourceState??'UNVERIFIED';
       this.b183DropNotice.dataset.b372ReadOnly='true';
       if(cue){
        this.b183DropNotice.textContent=cue.text;
        this.b183DropNotice.style.borderColor=
         cue.completed?'#83ffd4':cue.step==='HOLD'?'#ffb68c':'#59d3e0';
       }else this.b183DropNotice.textContent=
        'SOURCE CIRCUIT HOLD · UNVERIFIED PHYSICAL EVIDENCE · NO TURF WINNER';
      }
     }
     // Real local B186 completion must be visible in the 180s recap on
     // the SAME native tick. A slow WebGL render can otherwise leave its
     // last sampled PAINT and shot counts behind the genuine physics.
     // One read-only refresh on the TRUE original-source transition only.
     if(previousCircuit.status!=='REAL_LOCAL_CIRCUIT_CLEAR'&&
        circuit.status==='REAL_LOCAL_CIRCUIT_CLEAR'&&
        this.b203FullRound&&
        this.canvas.dataset.t21B192HumanCombat==='REAL_SOURCE_ONLY')
      this.refresh();
    }
    if(this.b27KineticEnabled)
     this.b27KineticView.sampleNativeFoot({
      tick:frame,x:realFoot.x,y:realFoot.y,z:realFoot.z,
      grounded:this.stats.playerGrounded,alive:this.resources.currentHp>0,
      sourceOriginalCollisionOnly:
       this.rawStage.solids.length===25&&
       this.rawStage.paintSurfaces.length===17&&
       this.rawStage.navigationLinks?.length===26
     });
    const beforeNativePractice=this.b25Run.snapshot();
    const afterNativePractice=this.b25Run.observe({
     tick:frame,paused:this.paused,stopReason:this.stopReason,
     inputLocked:document.pointerLockElement===this.canvas,
     sessionEnded:this.matchState==='TIME_UP',
     realSourceMatchPlaying:this.matchState==='PLAYING',
     allSevenSourceCpuPhysicallyRejoined:
      this.traffic.nativeSourceAllSevenLiveRejoined(),
     sourceSolids:this.rawStage.solids.length,
     paintableSurfaces:this.rawStage.paintSurfaces.length,
     originalNavLinks:this.rawStage.navigationLinks?.length??0,
     scoreableSurfaces:0,
     foot:{x:realFoot.x,y:realFoot.y,z:realFoot.z,
      grounded:this.stats.playerGrounded,alive:this.resources.currentHp>0,
      realPhysicalOriginalStage:true},
     ink:{changedHumanImpactCells:actualHumanInk.humanChangedCells,
      changedHumanImpactEvents:actualHumanInk.humanChangedImpactCount,
      sourceOnly:actualHumanInk.originalSourceOnly,
      scoreablePromotionCount:0,
      lastChangedSourceSurfaceId:actualHumanInk.lastPaintedSurface,
      lastChangedSourceImpactTick:actualHumanInk.lastImpactTick,
      lastChangedSourceSurfaceCertified:
       actualHumanInk.lastPaintedSurface!==null&&
       this.b45SourceSurfaces.some(s=>
        s.id===actualHumanInk.lastPaintedSurface&&!s.isScoreable),
      // Frozen original registered source surfaces only; real post-raster
      // cumulative Human impact ink, never bomb or CPU paint.
      originalImpactChangedCellsBySurface:
       actualHumanInk.originalImpactChangedCellsBySurface.map(row=>({
        ...row,certifiedOriginal:this.b45SourceSurfaces.some(
         s=>s.id===row.surfaceId&&!s.isScoreable)
       }))},
     // B161: exact B152 A1 real source aim -> projectile ->
     // registered original impact -> accepted changed ink.
     ally:{
      allyId:'A1',
      qaOptIn:this.canvas.dataset.t21B150AllyInk==='SOURCE_ONLY_OPT_IN'&&
       this.canvas.dataset.t21B137AllyRally===
        'ORIGINAL_GROUNDED_ALLY_EXPERIMENT',
      realOriginalSourceOnly:actualHumanInk.originalSourceOnly,
      genuineOriginalA1AimChangedImpactCells:
       this.b152ProvenAllyAimInk.changedImpactCells,
      genuineOriginalA1AimImpactEvents:
       this.b152ProvenAllyAimInk.impactEvents,
      scoreablePromotionCount:0
     }
    });
    // B415: the original A1-focused lesson remains available. All four
    // strict canonical SOURCE 180s worlds may now run the SAME genuine
    // 60Hz shoot -> OWN squid refill -> re-shoot playable lesson.
    // No extra gameplay ink/actor/collision/CPU/clock writes.
    const b415FrozenSource=[
     this.rawStage.solids.length,this.b45SourceSurfaces.length,
     this.rawStage.navigationLinks?.length??0,
     this.b45SourceSurfaces.filter(s=>s.isScoreable).length];
    if(this.b411CompactGenuineSourceRound(afterNativePractice)||
       b415CanonicalOriginalRoundEnabled({
        canonicalMode:sourceCanonicalPlayableMode(location.href),
        fullRound:this.b203FullRound,source:b415FrozenSource,
        matchState:this.matchState,paused:this.paused,
        stopped:Boolean(this.stopReason),
        officialWinner:afterNativePractice.officialWinner
       })){
     this.b415InkLoop=b415StepNativeInkLoop(this.b415InkLoop,{
      tick:frame,shots:this.stats.shotsFired,ink:this.stats.playerInk,
      mode:this.player.currentMode,relation:this.player.currentInkRelation,
      recovery:this.stats.playerInkRecoveryState,
      source:b415FrozenSource.join('/'),
      scoreable:0,officialWinner:afterNativePractice.officialWinner,
      playing:this.matchState==='PLAYING',paused:this.paused
     });
    }
    // Authoritative 60Hz progress, not stale WebGL render-frame samples.
    // 10Hz running updates, immediate genuine A1 ink and terminal CLEAR.
    if(shouldPresentB168NativePractice(
      beforeNativePractice,afterNativePractice,frame,
      this.b168LastPresentedNativeTick)){
     this.refreshB25PaintRun();
     this.b168LastPresentedNativeTick=frame;
     // B209: a TRUE mission CLEAR is terminal for B25 but never for the
     // full source match. Immediately synchronize the native round HUD
     // instead of leaving its mission flag stale until a GPU redraw.
     if(beforeNativePractice.status!=='CLEAR'&&
        afterNativePractice.status==='CLEAR')this.refresh();
    }
    const physical=this.player.getPosition(this.p);
    if(this.b112GroundEnabled&&this.resources.currentHp>0){
     const support=this.physics.castCharacterFootSupport(
      physical,PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,
      this.player.currentMode
     );
     const bodyFootY=physical.y-
      PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters;
     const centerSupport={
      sourceSolidId:support?.solidId??null,
      gapMeters:support?Number((bodyFootY-support.point.y).toFixed(6)):null
     };
     const mode=this.player.currentMode;
     // B114 perimeter rays are forensic, not Rapier KCC input. The real
     // centre ray and every 60Hz body/ground/keyboard witness remain intact.
     // At an unsafe original edge or on loss of ground, recover all five
     // native rays this very tick; explicitly selected QA is unchanged.
     const fullPerimeter=b114NeedsFullOriginalPerimeterWitness({
      tick:frame,
      canonicalLivePlaying:this.nativeLiveSourcePrestart&&
       this.nativeVerifiedStageVisualEligible&&
       this.matchState==='PLAYING'&&!this.paused&&!this.stopReason,
      realKccGrounded:this.stats.playerGrounded,
      centerSourceSolidId:centerSupport.sourceSolidId,
      centerFootGapMeters:centerSupport.gapMeters,
      knownOriginalEdgeRisk:this.p1LowerEdgeRisk!==null||
       (this.p1LiveLocalRampCue!==null&&
        this.p1LiveLocalRampCue.state!=='OFF')
     });
     const sourceFootprint=fullPerimeter?auditB114OriginalFootprint({
      tick:frame,body:[physical.x,physical.y,physical.z],mode,
      capsuleRadiusMeters:mode==='HUMAN'?
       PLAYER_CHARACTER_PHYSICS.humanRadiusMeters:
       PLAYER_CHARACTER_PHYSICS.squidRadiusMeters,
      center:centerSupport,
      originalRapierProbe:(dx,dz)=>{
       const trueOriginalBody=new Vec3(physical.x+dx,physical.y,physical.z+dz);
       const hit=this.physics.castCharacterFootSupport(
        trueOriginalBody,PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,mode
       );
       return {sourceSolidId:hit?.solidId??null,
        gapMeters:hit?Number((bodyFootY-hit.point.y).toFixed(6)):null};
      }
     }):undefined;
     this.b112GroundLedger.observe({
      tick:frame,center:[physical.x,physical.y,physical.z],
      grounded:this.stats.playerGrounded,mode,
      sourceSolidId:centerSupport.sourceSolidId,
      sourceSupportGapMeters:centerSupport.gapMeters,
      // Only genuine key axes, never deterministic QA input masquerading
      // as a user key release. UNKNOWN is undefined, never [0,0].
      movementAxes:this.b112RealHumanAxesEligible?
       [this.input.moveX,this.input.moveY]:undefined,
      footprint:sourceFootprint
     });
    }
    // B135: show genuine HP loss, HUMAN damage to CPU and real respawn
    // during the current native 60Hz KCC/weapon step, without redrawing
    // the heavy ink/radar/scoreless practice panels every frame.
    this.practiceHud.renderNativeCombat({
     tick:frame,hp:this.resources.currentHp,
     // Same real 60Hz game-clock authority, not browser render FPS.
     remainingSeconds:this.remainingSeconds,
     ink:this.stats.playerInk,inkRelation:this.player.currentInkRelation,
     respawnTicks:this.resources.currentHp<=0?
      Math.max(0,150-this.respawnFrames):null,
     nativeWeaponGuidance:this.readNativeSourceWeaponGuidance(),
     nativeKccGrounded:this.stats.playerGrounded,
     nativeHumanSub:{
      enabled:this.humanSubAvailable,
      name:subWeaponProfile(this.sourceWeaponKit(
       this.projectiles.currentPlayerWeapon.id).sub).displayName,
      throws:this.stats.playerSubThrows,
      explosions:this.stats.playerSubExplosions
     },
     nativeBombInk:this.b23InkFeedback.snapshot(frame),
     hitCount:this.stats.humanCpuDirectHits,
     splatCount:this.stats.humanCpuDirectSplats,
     matchState:this.matchState,paused:this.paused,stopReason:this.stopReason,
     originalSolids:this.rawStage.solids.length,
     originalPaint:this.rawStage.paintSurfaces.length,
     originalLinks:this.rawStage.navigationLinks?.length??0,
     scoreable:0,productionAuthorized:false,unrestricted4v4Certified:false
    });
    // B134: keep the actual player-facing warning synchronized with
    // authentic 60Hz KCC/support geometry, not every 12th GPU frame.
    // Real Chrome SwiftShader may advance 30-50 native ticks between
    // full HUD redraws: that can hide a genuine 0.14m original edge.
    // This DOM-only presentation NEVER alters physics, CPU, source data,
    // actor pose, camera or normal Turf scoring.
    const trueNativeEdge=this.originalEdgeGuidance(frame);
    this.b129EdgeCoach.render(trueNativeEdge,
     this.survey.snapshot().active||this.galleryIndex>=0);
    // B209: warn at an actual original Ramp FloorConcrete03 edge, using
    // its exact registered triangle quad + actual Rapier ground ray.
    // A polygon footprint ALONE never proves an actual safe next step.
    const rampVicinity=physical.y>=2.4&&physical.y<=6.4&&
     Math.abs(physical.z)>42&&Math.abs(physical.z)<57&&
     Math.abs(physical.x)<11;
    const rampRealRay=(this.b203FullRound||this.b183DropPlayEnabled)&&
     rampVicinity&&this.resources.currentHp>0?
     this.physics.castCharacterFootSupport(
      physical,PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,
      this.player.currentMode):null;
    // One real original Rapier ray toward the centre from the EXISTING
    // first-drop landing. An absent near-height hit is a WARNING, not
    // evidence that a whole floor is missing, and not a new collision.
    if(this.nativeLiveSourcePrestart&&frame%6===0){
     const id=rampRealRay?.solidId??null;
     const onLanding=id==='UndertowT21D:first-drop-landing-positive-z'||
      id==='UndertowT21D:first-drop-landing-negative-z';
     this.p1LowerEdgeRisk=null;
     if(onLanding&&this.matchState==='PLAYING'&&!this.paused&&
        !this.stopReason&&this.stats.playerGrounded&&
        this.player.currentMode==='HUMAN'&&
        this.rawStage.solids.length===25&&
        this.rawStage.paintSurfaces.length===17&&
        this.rawStage.navigationLinks?.length===26){
      const foot=physical.y-PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters;
      const original=inspectB120OriginalFirstDropBoundary({
       nativeTick:frame,actualRapierBody:[physical.x,physical.y,physical.z],
       side:physical.z>=0?'positive-z':'negative-z'
      });
      if(rampRealRay&&Math.abs(foot-rampRealRay.point.y)<=.22&&
         original.actualHorizontalDistanceToOriginalPolygonEdgeMeters<=1.8){
       // The previous inside-only test missed the real native tick-1355
       // KCC rim overhang; its original Rapier ray still caught the slab
       // while the foot center was 0.026m OUTSIDE the registered polygon.
       const nearInside=original.originalFootInsideXZ;
       const next=nearInside?this.physics.castCharacterFootSupport(new Vec3(
        physical.x,physical.y,physical.z+(physical.z>=0?-1.5:1.5)),
        PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,'HUMAN'):null;
       const state=b245OriginalLandingRimWarning({
        stage:[this.rawStage.solids.length,this.rawStage.paintSurfaces.length,
         this.rawStage.navigationLinks?.length??0,0],
        nativeTick:frame,phase:this.matchState,paused:this.paused,
        stopReason:this.stopReason,grounded:this.stats.playerGrounded,
        humanMode:this.player.currentMode==='HUMAN',
        humanAlive:this.resources.currentHp>0,
        actualOriginalSupportId:rampRealRay.solidId,
        actualFootGapMeters:foot-rampRealRay.point.y,
        originalBoundary:original,
        originalNextFootSupportedAtSameY:nearInside?
         !!next&&Math.abs(foot-next.point.y)<=.22:null
       });
       if(state.state!=='OFF')
        this.p1LowerEdgeRisk={
         distance:Number(state.edgeMeters!.toFixed(3)),
         solidId:id!,state:state.state
        };
      }
     }
     const risk=this.p1LowerEdgeRisk;
     this.p1LiveLocalRampCue=b245RealSourceLocalRampGuide({
      stage:[this.rawStage.solids.length,this.rawStage.paintSurfaces.length,
       this.rawStage.navigationLinks?.length??0,0],
      tick:frame,phase:this.matchState,paused:this.paused,
      stopReason:this.stopReason,
      humanAlive:this.resources.currentHp>0,
      humanMode:this.player.currentMode==='HUMAN',
      grounded:this.stats.playerGrounded,
      surveying:this.survey.snapshot().active||this.galleryIndex>=0,
      body:[physical.x,physical.y,physical.z],
      supportId:rampRealRay?.solidId??null,
      footGap:rampRealRay?
       physical.y-PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters-
       rampRealRay.point.y:null,
      yawDegrees:this.camera.sourcePracticeViewSnapshot().yawDegrees
     });
     const local=this.p1LiveLocalRampCue;
     this.canvas.dataset.t21P1LocalRampCue=local.state;
     this.canvas.dataset.t21P1LowerLandingEdge=risk?
      'REGISTERED_EDGE_NO_NEAR_HEIGHT_NEXT_RAY':'OFF';
     this.canvas.dataset.t21P1LowerLandingEdgeMeters=
      String(risk?.distance??'UNAVAILABLE');
     if(this.b113FloorWarning){
      this.b113FloorWarning.dataset.t21P1NativeLandingEdge=
       this.canvas.dataset.t21P1LowerLandingEdge;
      if(risk||local.state!=='OFF'){
       this.b113FloorWarning.textContent=risk?
        (risk.state==='ACTUAL_FOOT_OUTSIDE_REGISTERED_LANDING'?
        'DANGER · HUMAN FOOT AT OUTSIDE RIM OF REGISTERED LANDING · '+
        risk.distance+'m PAST BORDER · STOP AND CHECK FLOOR':
        'REGISTERED LOWER LANDING EDGE · '+risk.distance+
        'm TO BOUNDARY · NO VERIFIED FLOOR 1.5m CENTREWARD · STOP MOVING')+
        (local.state!=='OFF'?'\n'+local.text:''):local.text;
       this.b113FloorWarning.hidden=false;
       this.b113FloorWarning.style.display='block';
       this.b113FloorWarning.style.whiteSpace='pre-line';
       this.b113FloorWarning.style.borderColor=risk?'#ffc07f':'#69e4ce';
      }else if(!this.b112GroundEnabled){
       this.b113FloorWarning.hidden=true;
       this.b113FloorWarning.style.display='none';
      }
     }
    }
    const realRampEdge=b209OriginalRampEdge({
     nativeTick:frame,
     body:[physical.x,physical.y,physical.z],
     stage:[this.rawStage.solids.length,
      this.rawStage.paintSurfaces.length,
      this.rawStage.navigationLinks?.length??0,0],
     nativeKccGrounded:this.stats.playerGrounded,
     actualOriginalFootSupportId:rampRealRay?.solidId??null,
     matchState:this.matchState,paused:this.paused,stopReason:this.stopReason
    });
    const duplicate=b388SuppressDuplicateRampWarning({
     source12Kit:this.b384Circuit,
     playerView:document.querySelector<HTMLElement>('#ui-root')?.
      dataset.t21B245Presentation==='PLAYER',
     grounded:this.stats.playerGrounded,footId:rampRealRay?.solidId??null,
     circuitCleared:this.b186Circuit.snapshot().sourceLocalPlayClear,
     rampState:realRampEdge.state
    });
    this.b209RampEdgeCoach.render(realRampEdge,
     (this.b203FullRound||this.b183DropPlayEnabled)&&!duplicate);
    // No guessed exterior kill threshold; out-of-world motion is a
    // visible fail-closed hold until the user intentionally restarts.
    const provisionalVoidLifecycle=this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&
      this.physics.f4ResearchBottomY!==null&&
      (this.matchState==='PLAYING'||this.matchState==='TIME_UP');
    if(![physical.x,physical.y,physical.z].every(Number.isFinite)||
        (!provisionalVoidLifecycle&&physical.y< -35))
     throw Error('T21_F3_OUTSIDE_AUTHORIZED_PHYSICAL_SOURCE_RESET_REQUIRED');
    // Live 60Hz accepted source events only; never writes to match or physics.
    this.sourceAudio.observe({
     tick:frame,phase:this.matchState,
     locked:document.pointerLockElement===this.canvas,
     stopped:!!this.stopReason,
     shots:this.stats.shotsFired,dry:this.stats.inkDryFireAttempts,
     throws:this.stats.playerSubThrows,
     explosions:this.stats.playerSubExplosions,
     hits:this.stats.humanCpuDirectHits,
     cpuSplats:this.stats.humanCpuDirectSplats,
     damage:this.stats.playerDamageTaken,
     humanSplats:this.humanSplats,respawns:this.humanRespawns,
     // Native motion, resource and original ink outcomes are observed
     // after this 60Hz real physics/PaintCoordinator step, never simulated.
     paintCells:actualHumanInk.humanChangedCells,
     ink:this.stats.playerInk,inkRelation:this.player.currentInkRelation,
     mode:this.player.currentMode,grounded:this.stats.playerGrounded,
     body:[physical.x,physical.y,physical.z],
     weaponId:this.projectiles.currentPlayerWeapon.id
    },this.feedback.f4HandledSourceCues());
 }
 /** Synchronize BOTH actual READY dialog and advanced QA menu controls. */
 private b399SetEnabled(enabled:boolean):void{
  this.b399ClearSightEnabled=enabled;
  this.b399UpdateCameraAimClearance();
  const label='CAMERA AIM CLEARANCE: '+(enabled?'ON':'OFF');
  for(const id of ['t21-f3-b399-ready-toggle','t21-f3-b399-clear-aim']){
   const control=document.getElementById(id);
   if(!control)continue;
   control.dataset.t21B399Enabled=String(enabled);
   control.textContent=label+' · VISUAL ONLY · F5 ART HOLD';
  }
 }
 /** Opt-in F5, only existing real PLAYER and friendly A1/A2/A3 render.
  * Enemy visibility, hit spheres, actor bodies, camera, ink and scoring
  * are never modified. Unlocked/paused/ended source rounds restore draws. */
 private b399UpdateCameraAimClearance():void{
  const allowed=this.b399ClearSightEnabled&&this.b203FullRound&&
   (this.matchState==='STAGING'||this.matchState==='PLAYING')&&
   !this.paused&&!this.stopReason&&
   document.pointerLockElement===this.canvas;
  const eye=this.playerCameraEntity.getPosition();
  const direction=this.playerCameraEntity.forward;
  let hidden=0;
  const update=(id:string,actor:Entity|null,active:boolean)=>{
   const visual=actor?b248ExistingSourceActorVisual(actor):null;
   if(!visual){this.b399Hidden.delete(id);return;}
   const hide=allowed&&active&&b399ActorIntersectsCameraAim(
    eye,direction,actor!.getPosition(),this.b399Hidden.has(id),
    id==='PLAYER'?'PLAYER':'ALLY');
   visual.setCameraLineHidden(hide);
   if(hide){this.b399Hidden.add(id);hidden++;}
   else this.b399Hidden.delete(id);
  };
  update('PLAYER',this.app.root.findByName('Player') as Entity|null,
   this.resources.currentHp>0);
  const native=(this.cpu as unknown as {bots:Array<{
   id:string;entity:Entity;lifeState:string
  }>}).bots;
  for(const bot of native)
   if(bot.id==='A1'||bot.id==='A2'||bot.id==='A3')
    update(bot.id,bot.entity,bot.lifeState==='ACTIVE');
  this.canvas.dataset.t21B399NativeAimClearance=allowed?
   'SOURCE_RENDER_ONLY':'OFF';
  this.canvas.dataset.t21B399HiddenOwnActors=String(hidden);
  this.canvas.dataset.t21B399ProductionAuthorized=
   String(B399_CLEAR_SIGHT_AUTHORITY.productionAuthorized);
 }
 private refreshB401SourceClockFast():void{
  // Genuine low-FPS WebGL2 must not leave SOURCE ownership stale just
  // because a full QA snapshot is expensive. Keep existing 12-frame
  // snapshot cadence, while reading ONLY the real 17 owner grids and the
  // native clock every third visible frame. No CPU, physics or ink writes.
  const hud=this.b205RoundClock;
  if(!hud||!this.b203FullRound||
     !['STAGING','PLAYING'].includes(this.matchState)||
     this.clock.tick<1)return;
  const before=this.b401LiveSourceInk.get();
  const next=this.b401LiveSourceInk.observe(this.b45SourceSurfaces,[
   this.rawStage.solids.length,this.rawStage.paintSurfaces.length,
   this.rawStage.navigationLinks?.length??0,0
  ],this.clock.tick,this.matchState,true,this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe);
  if(next===before)return;
  this.sourcePracticeInkBalance.render(next,[
   this.rawStage.solids.length,this.b45SourceSurfaces.length,
   this.rawStage.navigationLinks?.length??0,
   this.b45SourceSurfaces.filter(s=>s.isScoreable).length
  ],this.matchState,!!this.stopReason);
  const old=hud.textContent??'';
  if(!old.endsWith('NO OFFICIAL WINNER'))return;
  hud.textContent=b401ReplaceSourceGridFooter(old,next);
  hud.dataset.t21B401SourceStatus=next.status;
  hud.dataset.t21B401SampleNativeTick=String(next.sampleNativeTick);
  hud.dataset.t21B401RegisteredCells=String(next.totalActiveCells);
  hud.dataset.t21B401TeamACells=String(next.teamA);
  hud.dataset.t21B401TeamBCells=String(next.teamB);
  hud.dataset.t21B401NeutralCells=String(next.neutral);
  hud.dataset.t21B401OfficialWinner='NONE';
 }
 // Existing native actor entities and real equipped IDs; visual-only.
 // WeakMap model cache is per actor, including any recreated CPU entity.
 private f4ContactShadowArt:F4ContactShadowArt|null=null;
 private f4ContactShadowFailed=false;
 private syncF4ActorArt():void{
  if(this.canvas.dataset.t21F4VisualPolish!=='ON'||
     this.canvas.dataset.t21F4ActorArt==='ERROR'||this.stopReason)return;
  try{
   const human=this.app.root.findByName('Player');
   const weapon=this.projectiles.currentPlayerWeapon.id;
   let applied=human instanceof Entity&&b248SetF4ActorArt(human,weapon,
    this.stats.playerInk,this.resources.currentHp>0?this.projectiles.readF4VisualRecoil('human',weapon):0)?1:0;
   const native=(this.cpu as unknown as {bots:readonly {
    id:string;hp:number;entity:Entity;weaponId:import('../weapons/WeaponCatalog').WeaponId
   }[]}).bots;
   for(const bot of native)if(b248SetF4ActorArt(bot.entity,bot.weaponId,undefined,
    bot.hp>0?this.projectiles.readF4VisualRecoil(bot.id,bot.weaponId):0))applied++;
   const artState=applied===native.length+1?'ON':'PARTIAL';
   if(this.canvas.dataset.t21F4ActorArt!==artState)this.canvas.dataset.t21F4ActorArt=artState;
  }catch(error){
   // Art must never stop native gameplay; failed actor restores generic B248.
   this.canvas.dataset.t21F4ActorArt='ERROR';
   console.warn('F4_ACTOR_ART_FALLBACK',error);
  }
 }
 private syncF4ContactShadows():void{
  const eligible=this.canvas.dataset.t21F4VisualPolish==='ON'&&this.f4ProvisionalTurfEnabled&&
   this.f4WholeTrimeshInstalled&&!this.f4SpecialProbe&&!this.paused&&!this.stopReason&&
   this.matchState==='PLAYING'&&document.pointerLockElement===this.canvas&&
   document.getElementById('ui-root')?.dataset.t21B245Presentation==='PLAYER'&&
   document.getElementById('ui-root')?.dataset.t21B245Inspect!=='true'&&
   this.canvas.dataset.t21B262QaFocus!=='ON'&&
   !this.survey.snapshot().active&&this.galleryIndex<0&&
   !new URLSearchParams(location.search).has('t21QaInput');
  if(!eligible||this.f4ContactShadowFailed){this.f4ContactShadowArt?.hide();return;}
  try{
   this.f4ContactShadowArt??=new F4ContactShadowArt(this.app.root,this.physics);
   const rows=this.cpu.f4ContactShadowActors();
   if(this.resources.currentHp>0&&this.stats.playerGrounded&&this.player.currentMode==='HUMAN'){
    const foot=this.player.getPosition(new Vec3());
    foot.y-=PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters;
    rows.push({id:'human',foot,grounded:true,radius:.30});
   }
   this.f4ContactShadowArt.update(rows,this.clock.tick);
  }catch(error){
   this.f4ContactShadowFailed=true;this.f4ContactShadowArt?.hide();
   console.warn('F4_CONTACT_SHADOW_FALLBACK',error);
  }
 }
 private update(dt:number){
  try{
  const scoreScanStart=this.b20ProfileStart();
  this.updateW10B22OwnerTrial();
  if(this.f4ProvisionalTurfEnabled&&this.f4WholeTrimeshInstalled&&!this.stopReason&&this.matchState!=='TIME_UP'){
   // Spend more of the pre-start frame budget completing real Rapier-backed
   // score cells. Preserve the bounded active-play scan budget.
   const staging=this.matchState==='STAGING'&&this.paused&&!this.f4SpecialProbe;
   const deadline=performance.now()+(staging?20:3);
   this.ink.scanF4ProvisionalTurf(staging?32768:1024,()=>performance.now()<deadline);
   const score=this.ink.readF4ProvisionalTurf();
   if(score&&score.status!=='BUILDING'&&this.f4ScorePreparationStartedAt>0&&
      !this.canvas.dataset.t21F4ScorePreparationMs){
    recordF4StartupTiming(this.canvas,'scorePreparationMs',this.f4ScorePreparationStartedAt);
    this.canvas.dataset.t21F4ScorePreparationMs=String(Math.round(
     (performance.now()-this.f4ScorePreparationStartedAt)*10)/10);
   }
  }
  this.b20ProfileStop('scoreScanAndOwnerTrial',scoreScanStart);
  // No player/CPU physics ticks with old colliders while F3L verifies.
  if(this.f4WholeTrimeshRequested&&!this.f4WholeTrimeshInstalled||this.f4LiveWorldPending())
   this.paused=true;
  // A generic QA/UI pause toggle cannot consume the player's ready time.
  if(this.b203FullRound&&!this.b203EverLockedRealPointer)this.paused=true;
  // Close the gap before the asynchronous blur/pointerlockchange events.
  // No fixed clock advance, implicit charge release or CPU ticks unfocused.
  if(!this.paused&&!this.stopReason&&this.matchState!=='TIME_UP'&&
     this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&
     this.b203EverLockedRealPointer&&this.input.f4LiveFocusLost){
   this.pauseSourceRoundOnFocusLoss();
  }
  if(this.paused||this.stopReason){
   // Drain only already accepted render work, including the last native
   // tick. No physics, paint raster, gauge or score advances while paused.
   if(this.f4ProvisionalTurfEnabled&&this.f4WholeTrimeshInstalled&&!this.stopReason){
    this.coordinator.flushInkVisualFrame(GAME_CONFIG.ink.maxGpuPaintEventsPerFrame,16);
   }
   this.syncF4ActorArt(); // READY kit changes and paused state, without physics.
   this.f4ContactShadowArt?.hide();
   if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe)this.refreshF4ReadyStatus();
   this.b399UpdateCameraAimClearance();
   this.refreshF4CombatReticle();
   this.lastSourceFrameAtMs=Number.NaN;
   if(this.b27KineticEnabled)this.resetW10B27KineticLens();
   return;
  }
   const now=performance.now();
   if(Number.isFinite(this.lastSourceFrameAtMs)){
    const interval=now-this.lastSourceFrameAtMs;
    // Slow genuine SwiftShader frames must NOT vanish from p95/p99.
    // Pause/resume is excluded by resetting lastSourceFrameAtMs above.
    if(interval>0&&interval<3000){
     if(this.sourceFrameIntervalsMs.length===180)
      this.sourceFrameIntervalsMs.shift();
     this.sourceFrameIntervalsMs.push(interval);
    }
   }
   this.lastSourceFrameAtMs=now;
   const cameraDt=Number.isFinite(dt)?Math.min(Math.max(dt,0),.1):0;
   // Each fixed tick already updates the real camera before real projectile
   // aiming. The final interpolated visual update also runs below; the
   // extra pre-tick raycast here was redundant every live frame.
   const simulationStart=this.b20ProfileStart();
   // B338: detect native STAGING to PLAYING / TIME_UP transition without
   // waiting up to twelve slow software-rendered WebGL frames.
   const priorNativeRoundPhase=this.matchState;
   const report=this.clock.advance(dt,(frame,seconds)=>{
    if(this.matchState==='TIME_UP')return false;
    this.stepFixed(frame,seconds);
    // A slow visible browser frame may contain 2-4 real Rapier ticks.
    // After the SAME native tick reaches TIME_UP, do not advance a
    // phantom clock tick that never processed the original SOURCE world.
    // The final actual tick and its projectile/ink/HP effects are kept.
    // Test the post-step live phases positively. TypeScript otherwise
    // incorrectly assumes the pre-step narrowing survives stepFixed(),
    // which can synchronously transition PLAYING to TIME_UP.
    return this.matchState==='PLAYING'||this.matchState==='STAGING';
   });
   this.b20ProfileStop('fixedClockCatchup',simulationStart);
   if(this.matchState==='TIME_UP'){
    // B59: native 180-second source-only end, not a Turf result.
    // The engine already stops future fixed ticks; release actual
    // pointer lock so the end-screen restart can be clicked.
    this.paused=true;
    if(document.pointerLockElement===this.canvas)document.exitPointerLock();
   }
   this.stats.simulationTicksLastFrame=report.ticks;
   this.stats.droppedSimulationSeconds=report.droppedSeconds;
   const entityRenderStart=this.b20ProfileStart();
   // Read the actual post-tick ink and loadout before this frame's pose.
   this.syncF4ActorArt();
   this.player.render(report.alpha,this.visual);
   this.cpu.render(report.alpha);
   this.syncF4ContactShadows();
   this.projectiles.render(report.alpha);
   this.humanSub.render(report.alpha);
   this.cpuKit?.render(report.alpha);
   this.feedback.update(cameraDt);
   this.camera.update(this.visual,cameraDt);
   this.b399UpdateCameraAimClearance();
   if(this.b27KineticEnabled){
    const realPlayerInput=document.pointerLockElement===this.canvas;
    const gpuTrial=this.b22Trial.snapshot().status;
    const excludeBenchmark=gpuTrial==='ARMED'||gpuTrial==='RUNNING';
    if(excludeBenchmark)this.resetW10B27KineticLens();
    const fov=this.b27KineticView.advanceVisual(
     cameraDt,realPlayerInput,
     this.paused||!!this.stopReason||excludeBenchmark);
    const camera=this.playerCameraEntity.camera;
    if(camera)camera.fov=fov;
   }
   this.b20ProfileStop('entityAndCameraPreparation',entityRenderStart);
   const atlasStart=this.b20ProfileStart();
   this.coordinator.flushInkVisualFrame(GAME_CONFIG.ink.maxGpuPaintEventsPerFrame,16);
   this.b20ProfileStop('inkAtlasMeshBuild',atlasStart);
   const hudStart=this.b20ProfileStart();
   this.refreshF4CombatReticle();
   this.refreshB23PaintFeedback();
   if(this.renderedFrames%6===0)this.refreshB25PaintRun();
   this.stats.frame(dt*1000);
   this.renderedFrames++;
   // B403: Keep the actual original-source radar fresh during slow
   // SwiftShader frames without increasing full-HUD refresh frequency.
   // This draws read-only positions/ownerGrid: no simulation or score writes.
   const fullHudDue=sourceFullHudRefreshDue(
    this.matchState,priorNativeRoundPhase,this.renderedFrames);
   if(this.radarVisible&&!fullHudDue&&this.renderedFrames%3===0){
    // Fast path must not repeatedly run the whole QA/HUD snapshot:
    // use only measured KCC position and current native CPU traffic.
    const nativeFoot=this.player.getPosition(this.p);
    this.radar.render({
     player:{position:[nativeFoot.x,nativeFoot.y,nativeFoot.z]},
     cpu:this.traffic.nativeSourceRadarView(),matchState:this.matchState,
     tick:this.clock.tick
    });
   }
   if(!fullHudDue&&this.renderedFrames%3===0)
    this.refreshB401SourceClockFast();
   if(fullHudDue)this.refresh();
   // B425: always render the SOURCE paint contest AFTER the real 17-grid
   // ownership sampler (fast or full HUD), otherwise its DOM sample tick
   // can lag one B401 cycle even though the same-frame native data moved on.
   // Never change paint owners, scoreable surfaces, or simulation ticks.
   this.refreshB414RealtimeInkHud();
   this.b20ProfileStop('liveHudAndRadar',hudStart);
  }catch(error){
   // Never hide an unsafe source collision or guess a navigation patch.
   // The visible session freezes, preserving the exact failing actor foot.
   // Empty Error.message previously set stopReason='' (falsy), allowing
   // later source pause/resume gates to think this unsafe world was live.
   if(!this.stopReason)this.stopReason=b245NativeStopReason(error);
   const pausedBeforeFailure=this.paused;
   // FAIL CLOSED FIRST. Evidence collection is best effort and MUST NOT
   // throw out of this safety handler or advance the native clock.
   this.paused=true;
   try{this.captureFirstNativeStopReceipt(error,pausedBeforeFailure);}
   catch(receiptError){
    console.error('T21_F3_FIRST_STOP_CAPTURE_FAILED',receiptError);
    if(this.b203FullRound&&!this.firstNativeStopReceipt){
     this.firstNativeStopReceipt={
      schema:'T21_FIRST_GENUINE_SOURCE_NATIVE_STOP_LOCAL_FALLBACK_V1',
      firstCausePreserved:true,stopReason:this.stopReason,tick:this.clock.tick,
      phase:this.matchState,collection:'FAILED',
      originalErrorType:typeof error,
      originalStage:{solids:this.rawStage.solids.length,
       paint:this.rawStage.paintSurfaces.length,
       navigationLinks:this.rawStage.navigationLinks?.length??0,
       scoreable:0,winner:'NONE'},
      nativeWorldRewound:false,gameplayWrites:0,automaticallyUploaded:false
     };
     try{
      const save=this.b202PauseOverlay.querySelector<HTMLButtonElement>(
       '#t21-f3-first-native-stop-save');
      if(save){save.hidden=false;save.style.display='block';}
     }catch{/* still keep original STOP and fallback receipt */}
    }
   }
   console.error('T21_F3_FAIL_CLOSED',error);
   // A fail-closed STOP cannot stay pointer-locked with no clickable exit.
   // Preserve the original reason even if the browser refuses unlock.
   try{
    if(document.pointerLockElement===this.canvas)
     void document.exitPointerLock();
   }catch{/* original STOP is retained, never resumed */}
   // A snapshot/HUD failure can itself be the reason for SAFE STOP.
   // Calling the same broken refresh unguarded would throw out of the
   // fail-closed handler and leave the player pointer-locked or trapped.
   // Keep the FIRST native error and frozen world authoritative.
   try{this.refresh();}
   catch(displayError){
    console.error('T21_F3_STOP_PRESENTATION_FAILED',displayError);
    if(this.b205RoundClock){
     this.b205RoundClock.textContent=
      'SOURCE SAFE STOP · NATIVE TICK '+this.clock.tick+'\n'+
      (this.stopReason??'UNKNOWN').slice(0,220)+
      '\nSOURCE GEOMETRY UNCHANGED · NO OFFICIAL RESULT';
     this.b205RoundClock.hidden=false;
    }
    // Use only the pre-existing dialog/menu from a genuine human
    // SOURCE round. The clicked menu action independently rechecks
    // authority and never resets CPU/physics/paint in this world.
    const clean=sourceStoppedWorldMenuHref({
     href:window.location.href,stopReason:this.stopReason,
     paused:this.paused,pointerLocked:false,
     matchState:this.matchState,originalSolids:this.rawStage.solids.length,
     originalPaint:this.rawStage.paintSurfaces.length,
     originalLinks:this.rawStage.navigationLinks?.length??0,
     scoreable:this.b45SourceSurfaces.filter(s=>s.isScoreable).length
    });
    if(clean){
     const overlay=this.b202PauseOverlay;
     overlay.hidden=false;overlay.style.display='block';
     const title=overlay.querySelector<HTMLElement>(
      '#t21-f3-b242-round-focus-title');
     if(title)title.textContent='SAFE STOP · ORIGINAL WORLD PRESERVED';
     const detail=overlay.querySelector<HTMLElement>(
      '#t21-f3-b202-remaining');
     if(detail)detail.textContent=
      'NATIVE TICK '+this.clock.tick+' · '+
      (this.stopReason??'UNKNOWN').slice(0,220)+
      ' · world frozen; only leave via SOURCE MODE MENU';
     const resume=overlay.querySelector<HTMLButtonElement>(
      '#t21-f3-b202-resume');
     if(resume){resume.disabled=true;resume.textContent='STOPPED · NO IN-PLACE RESTART';}
     const menu=overlay.querySelector<HTMLButtonElement>(
      '#t21-f3-source-mode-menu-ready');
     if(menu){menu.disabled=false;menu.textContent='LEAVE STOPPED WORLD · SOURCE MODE MENU';}
    }
   }
  }
 }
 /** On the first genuine human SOURCE failure, snapshot only existing
  * evidence. None of these read-only probes can replace the first Error.
  * Keep the report strictly browser-local until the human clicks SAVE.
  */
 private captureFirstNativeStopReceipt(error:unknown,pausedBeforeFailure:boolean){
  if(!this.b203FullRound||this.firstNativeStopReceipt)return;
  const name=error instanceof Error?error.name:'NonErrorThrow';
  const message=(error instanceof Error?error.message:String(error)).slice(0,700);
  const stack=error instanceof Error?error.stack?.slice(0,3200)??null:null;
  let body:[number,number,number]|null=null;
  let registeredFootId:string|null=null;
  let footGapMeters:number|null=null;
  let groundProbeStatus='UNAVAILABLE';
  let nativeCpu:ReturnType<UndertowF3SourceTraffic['nativeSourceRadarView']>|null=null;
  let cpuLife:ReturnType<UndertowF3SourceTraffic['nativeCpuLifecycleFrames']>|null=null;
  let actualSourceVisual:Record<string,unknown>|null=null;
  try{
   const p=this.player.getPosition(new Vec3());
   if([p.x,p.y,p.z].every(Number.isFinite))body=[p.x,p.y,p.z];
  }catch{/* never override first exception */}
  try{
   if(body){
    const support=this.physics.castCharacterFootSupport(
     new Vec3(...body),PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,'HUMAN');
    registeredFootId=support?.solidId??null;
    groundProbeStatus=registeredFootId&&this.rawStage.solids.some(
     s=>s.id===registeredFootId)?'ORIGINAL_REGISTERED':'NOT_REGISTERED_OR_MISSING';
    if(support){
     const originalFootY=body[1]-PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters;
     footGapMeters=Number((originalFootY-support.point.y).toFixed(5));
    }
   }
  }catch{groundProbeStatus='PROBE_THREW';}
  try{nativeCpu=this.traffic.nativeSourceRadarView();}
  catch{/* CPU witness unavailable is not a claim of missing CPUs */}
  try{cpuLife=this.traffic.nativeCpuLifecycleFrames();}
  catch{/* no claim of seven ACTIVE actors when lifecycle is unreadable */}
  try{
   actualSourceVisual={
    registeredFloorReadability:this.b250SourceView?.snapshot()??null,
    structuralOpticsVisible:this.structures.root.enabled,
    sourceReviewOpticsVisible:this.sourceCompletion.root.enabled,
    originalVisualMode:this.sourceCompletion.getVisualMode(),
    currentPresentation:document.querySelector<HTMLElement>('#ui-root')
     ?.dataset.t21B245Presentation??null
   };
  }catch{/* render witness unavailable; do not infer a missing floor */}
  this.firstNativeStopReceipt={
   schema:'T21_FIRST_GENUINE_SOURCE_NATIVE_STOP_LOCAL_V1',
   firstCausePreserved:true,
   error:{name,message,stack},
   browser:{sourcePage:window.location.href,
    userAgent:navigator.userAgent,
    pixelRatio:window.devicePixelRatio,
    sourceBuild:b245LocalSourceBuildProvenance(
     import.meta.env.VITE_T21_LOCAL_SOURCE_HEAD,
     import.meta.env.VITE_T21_LOCAL_TRACKED_DIRTY)},
   stopReason:this.stopReason,
   tick:this.clock.tick,
   phase:this.matchState,
   pausedAtFailure:pausedBeforeFailure,
   truePointerLockedAtFailure:document.pointerLockElement===this.canvas,
   remainingSeconds:this.remainingSeconds,
   originalStage:{
    solids:this.rawStage.solids.length,
    paint:this.rawStage.paintSurfaces.length,
    navigationLinks:this.rawStage.navigationLinks?.length??0,
    scoreable:this.b45SourceSurfaces.filter(x=>x.isScoreable).length,
    winner:'NONE',productionAuthorized:false
   },
   human:{
    body,realKccGrounded:this.stats.playerGrounded,
    originalRapierFootId:registeredFootId,
    originalRapierFootGapMeters:footGapMeters,
    originalRapierFootProbe:groundProbeStatus,
    life:this.resources.currentHp,mode:this.player.currentMode
   },
   cpu: nativeCpu?{
    actualActorCount:nativeCpu.cpu.length,
    actors:nativeCpu.cpu,
    activePatrolGoals:nativeCpu.sourcePatrol.activeTargets,
    actualLifeStates:cpuLife
   }:null,
   actualSourceRendering:actualSourceVisual,
   nativeWorldRewound:false,gameplayWrites:0,
   automaticallyUploaded:false,
   noFloorOrCpuRepairImplied:true
  };
  const save=this.b202PauseOverlay.querySelector<HTMLButtonElement>(
   '#t21-f3-first-native-stop-save');
  if(save){save.hidden=false;save.style.display='block';}
 }

 private resetW10B27KineticLens(){
  this.b27KineticView.resetVisual();
  const camera=this.playerCameraEntity.camera;
  if(camera)camera.fov=B27_SOURCE_BASE_FOV_DEGREES;
 }
 /** Presentation-only focus: never changes native source physics or
  * authoritative ink, and never hides the actionable GPU A/B trial.
  * Restores every control as soon as pointer lock is released.
  */
 private refreshB36PlayFocus(){
  this.compactF4Hud?.refreshCompactVisibility();
  if(!this.b36FocusEnabled)return;
  const gpu=this.b22Trial.snapshot().status;
  const activeGpuTrial=gpu==='ARMED'||gpu==='RUNNING';
  const presentation=this.panel.parentElement?.dataset.t21B245Presentation;
  const playerView=presentation==='PLAYER';
  const inspecting=this.panel.parentElement?.dataset.t21B245Inspect==='true';
  const focus=document.pointerLockElement===this.canvas&&!activeGpuTrial&&!inspecting;
  if(this.canvas.dataset.t21B262QaFocus!=='ON')this.panel.hidden=focus;
  this.surveyButton.hidden=focus;
  // Pointerlockchange updates focus immediately, before next physics frame.
  // Avoid a stale FULL radar when Chrome checks the newly locked HUD.
  this.radar.setPlayFocus(focus||playerView);
  // An inactive local paint challenge is not the 180s full round.
  // Retain native challenges whenever ARMED/RUNNING/CLEAR for truthful play.
  // A1 co-op uses this card as its real user-start control even at READY.
  // Hiding it would prevent B162 native co-op from being armed.
  const dedicatedCoop=this.canvas.dataset.t21B193Coop==='REAL_A1_ORIGINAL_SOURCE';
  const b475Ready=this.canvas.dataset.t21B475RealFrontlineReady===
   'ACTUAL_SOURCE_CLASSIC_PREARM'&&this.matchState==='STAGING';
  const canonicalReady=this.b203FullRound&&
   this.matchState==='STAGING'&&this.clock.tick===0&&this.paused&&
   !this.b203EverLockedRealPointer&&!this.stopReason&&
   ['combat','circuit'].includes(sourceCanonicalPlayableMode(location.href)??'');
  this.b25RunCard.hidden=(focus||playerView)&&
   this.b25Run.snapshot().status==='IDLE'&&!dedicatedCoop&&
   !b475Ready&&!canonicalReady;
  this.canvas.dataset.t21W10B36PlayFocus=focus?'ON':'OFF';
 }
 private createB195CoopHud(ui:HTMLElement){
  const root=document.createElement('section');
  root.id='t21-f3-b195-native-coop';
  root.dataset.originalSourceOnly='true';
  root.dataset.originalScoreable='0';
  root.dataset.officialWinner='NONE';
  root.dataset.certifiedOpponentRoute='false';
  root.setAttribute('aria-label','Live source cooperative progress with A1');
  root.style.cssText='position:fixed;left:50%;bottom:20px;'+
   'transform:translateX(-50%);width:min(445px,calc(100vw - 32px));'+
   'box-sizing:border-box;z-index:36;pointer-events:none;'+
   'padding:10px 14px;background:rgba(4,23,34,.90);'+
   'border:1px solid #60d9b4;border-radius:13px;color:#e0fff5;'+
   'font:700 11px/1.3 system-ui;text-align:center;'+
   'box-shadow:0 8px 27px #0019';
  const line=(id:string,css:string)=>{
   const x=document.createElement('div');x.id=id;x.style.cssText=css;
   root.appendChild(x);return x;
  };
  line('t21-f3-b195-head','font:850 12px/1.5 system-ui;color:#c2ffe7');
  line('t21-f3-b195-next','font:550 10px/1.5 system-ui;color:#bcd6d2;margin:3px 0 8px');
  const grid=document.createElement('div');
  grid.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px';
  for(const k of ['human','ground','a1']){
   const cell=document.createElement('div');
   const v=document.createElement('div');v.id='t21-f3-b195-'+k;
   v.style.cssText='font:750 10px/1.3 system-ui;color:#eafff8';
   const bar=document.createElement('div');
   bar.style.cssText='margin-top:4px;height:5px;background:#ffffff26;'+
    'overflow:hidden;border-radius:5px';
   const fill=document.createElement('div');
   fill.id='t21-f3-b195-'+k+'-bar';
   fill.style.cssText='height:100%;width:0;background:#64e3c4';
   bar.appendChild(fill);cell.appendChild(v);cell.appendChild(bar);
   grid.appendChild(cell);
  }
  root.appendChild(grid);
  // B414: actual native PlayerResources ink, not a generated turf score.
  // Compact live SOURCE play hides mission counters but still needs a readable
  // shot-consumption / squid-recovery gauge without obstructing the reticle.
  const inkGauge=document.createElement('div');
  inkGauge.id='t21-f3-b414-native-ink';
  inkGauge.hidden=true;
  inkGauge.style.cssText='display:none;margin-top:7px;text-align:left;'+
   'font:700 11px/1.4 system-ui;color:#d9fff2;';
  inkGauge.setAttribute('aria-label','Real player ink resource');
  const inkText=document.createElement('div');
  inkText.id='t21-f3-b414-ink-text';
  inkGauge.appendChild(inkText);
  const inkTrack=document.createElement('div');
  inkTrack.style.cssText='margin-top:5px;height:8px;background:#ffffff2b;'+
   'border-radius:6px;overflow:hidden;';
  const inkFill=document.createElement('div');
  inkFill.id='t21-f3-b414-ink-fill';
  inkFill.style.cssText='width:0;height:100%;background:#70eac8;';
  inkTrack.appendChild(inkFill);
  inkGauge.appendChild(inkTrack);
  // Visible practice goal in the SAME low-footprint native resource area.
  // It is not a match score or a substitute for actual PaintCoordinator hits.
  const loop=document.createElement('div');
  loop.id='t21-f3-b415-ink-loop';
  loop.style.cssText='margin-top:5px;color:#d8f8f1;'+
   'font:650 9px/1.4 system-ui;letter-spacing:.01em;';
  inkGauge.appendChild(loop);
  // F3: an actual 17-grid painted-cell contest for human play. This is
  // NOT the official Turf scoreboard: 0 source Scoreable surfaces.
  const contest=document.createElement('div');
  contest.id='t21-f3-b417-paint-contest';
  contest.hidden=true;
  contest.style.cssText='display:none;margin-top:7px;'+
   'padding-top:5px;border-top:1px solid #ffffff35;'+
   'font:600 9px/1.4 system-ui;color:#ddf5f3;';
  const contestText=document.createElement('div');
  contestText.id='t21-f3-b417-text';
  contest.appendChild(contestText);
  const contestBar=document.createElement('div');
  contestBar.style.cssText='display:flex;margin-top:4px;height:7px;'+
   'background:#ffffff24;border-radius:4px;overflow:hidden;';
  const aPart=document.createElement('div');
  aPart.id='t21-f3-b417-team-a';
  aPart.style.cssText='width:0;height:100%;background:#47d8f1;';
  const bPart=document.createElement('div');
  bPart.id='t21-f3-b417-team-b';
  bPart.style.cssText='width:0;height:100%;background:#ee76c7;';
  contestBar.appendChild(aPart);
  contestBar.appendChild(bPart);
  contest.appendChild(contestBar);
  inkGauge.appendChild(contest);
  root.appendChild(inkGauge);
  line('t21-f3-b195-time','margin-top:7px;font:600 9px system-ui;color:#9ccdc7');
  // Visible terminal game action, not a hidden left-side QA panel control.
  const replayButton=document.createElement('button');
  replayButton.id='t21-f3-b200-replay';replayButton.type='button';
  replayButton.hidden=true;replayButton.disabled=true;
  replayButton.textContent='REPLAY A1 CO-OP · NEW SOURCE WORLD';
  replayButton.style.cssText='display:none;width:100%;margin-top:9px;'+
   'padding:9px 7px;background:#18664e;color:#eafff5;'+
   'border:1px solid #91f5ce;border-radius:8px;cursor:pointer;'+
   'font:850 11px/1.35 system-ui;pointer-events:auto';
  replayButton.addEventListener('click',()=>{
   if(!this.requestFreshSourceCoopReplay())
    this.b25RunProgress.textContent='Press ESC to unlock mouse before replay.';
  });
  root.appendChild(replayButton);
  ui.appendChild(root);
  return root;
 }
 /** B411 (opt-in) F5 gameplay focus. Presentation-only: original SOURCE
  * collision, ownerGrid, 60Hz tick, health and all score authority unchanged.
  * Never compact before true source A1 CLEAR + genuine playing 180s.
  */
 private b411CompactGenuineSourceRound(
  run:ReturnType<UndertowF3SourcePaintRun['snapshot']>):boolean{
  return new URL(location.href).searchParams.get('t21B411')==='sourceRoundFocus'&&
   this.b203FullRound&&this.matchState==='PLAYING'&&
   !this.paused&&!this.stopReason&&
   this.rawStage.solids.length===25&&
   this.b45SourceSurfaces.length===17&&
   (this.rawStage.navigationLinks?.length??0)===26&&
   this.b45SourceSurfaces.every(s=>!s.isScoreable)&&
   run.status==='CLEAR'&&run.originalStageVerified===true&&
   run.gameplaySource==='REAL_HUMAN_AUTHORITATIVE_INK_AND_RAPIER_FOOT'&&
   run.sourceScoreablePromotions===0&&run.officialWinner==='NONE'&&
   run.practiceVariant==='ALLY_SYNC'&&
   run.originalA1CooperativeGoalSatisfied===true&&
   run.actualOriginalA1TaggedImpactEvents>0;
 }
 /** B416: show true player tank every rendered frame, without B25 rescans. */
 private refreshB414RealtimeInkHud():void{
  const root=this.b195CoopHud;if(!root)return;
  let nodes=this.b414HudNodes;
  if(!nodes||nodes.root!==root||nodes.gauge.isConnected===false){
   const gauge=root.querySelector<HTMLElement>('#t21-f3-b414-native-ink');
   if(!gauge)return;
   const contest=root.querySelector<HTMLElement>('#t21-f3-b417-paint-contest');
   const inkText=root.querySelector<HTMLElement>('#t21-f3-b414-ink-text');
   const fill=root.querySelector<HTMLElement>('#t21-f3-b414-ink-fill');
   const loop=root.querySelector<HTMLElement>('#t21-f3-b415-ink-loop');
   const contestText=root.querySelector<HTMLElement>('#t21-f3-b417-text');
   const teamAFill=root.querySelector<HTMLElement>('#t21-f3-b417-team-a');
   const teamBFill=root.querySelector<HTMLElement>('#t21-f3-b417-team-b');
   if(!contest||!inkText||!fill||!loop||!contestText||
      !teamAFill||!teamBFill){
    gauge.hidden=true;gauge.style.display='none';
    return;
   }
   nodes={root,gauge,contest,inkText,fill,loop,contestText,
    teamAFill,teamBFill};
   this.b414HudNodes=nodes;
   this.b417LastDrawnSampleTick=null;
   this.b417LastDrawnTotals=null;
  }
  const {gauge,contest,inkText,fill,loop,contestText,
   teamAFill,teamBFill}=nodes;
  const live=root.dataset.t21B411Active==='true'&&
   this.matchState==='PLAYING'&&!this.paused&&!this.stopReason;
  const ink=this.stats.playerInk,rec=this.stats.playerInkRecoveryState;
  const mode=this.player.currentMode;
  const show=live&&Number.isFinite(ink)&&ink>=0&&ink<=100;
  // Native values and diagnostics remain identical; avoid DOM mutations
  // when a high-FPS render has no new fixed tick or input change.
  const setHidden=(node:HTMLElement,value:boolean)=>{if(node.hidden!==value)node.hidden=value;};
  const setDisplay=(node:HTMLElement,value:string)=>{if(node.style.display!==value)node.style.display=value;};
  const setData=(node:HTMLElement,key:string,value:string)=>{if(node.dataset[key]!==value)node.dataset[key]=value;};
  const setText=(node:HTMLElement,value:string)=>{if(node.textContent!==value)node.textContent=value;};
  setHidden(gauge,!show);setDisplay(gauge,show?'block':'none');
  setData(gauge,'t21B414RealNativeSource',String(show));
  setData(gauge,'t21B414RenderTick',String(this.clock.tick));
  // DOM display errors must never modify the physical SOURCE world.
  if(!show){
   setHidden(contest,true);setDisplay(contest,'none');
   this.b417LastDrawnSampleTick=null;
   this.b417LastDrawnTotals=null;
   return;
  }
  setData(gauge,'t21B414ActualInk',String(ink));
  setData(gauge,'t21B414Recovery',String(rec));
  setData(gauge,'t21B414Mode',String(mode));
  const state=ink>=99.95?'FULL':
   rec==='SQUID_OWN'?'OWN INK · REFILLING':
   rec==='LOCKED'?'RECOVERY LOCKED':
   rec==='HUMAN'?'HUMAN RECOVERY':'NO OWN REFILL';
  setText(inkText,'LIVE INK '+Math.round(ink)+'/100 · '+String(mode)+' · '+state);
  const width=String(Number(ink.toFixed(2)))+'%';if(fill.style.width!==width)fill.style.width=width;
  // CSSOM normalizes hex colors to rgb(); compare the canonical form.
  const background=rec==='SQUID_OWN'?'rgb(114, 237, 195)':
   rec==='LOCKED'?'rgb(255, 207, 129)':'rgb(112, 220, 232)';
  if(fill.style.background!==background)fill.style.background=background;
  // B415 progression is counted on true 60Hz ticks, not in the DOM.
  const stage=this.b415InkLoop?.stage??'HOLD';
  setText(loop,b415ReadableInstruction(stage));
  setData(loop,'t21B415PracticeStage',stage);
  setData(loop,'t21B415SourceOnly','true');
  setData(loop,'t21B415OfficialTurfResult','false');
  const owned=b417RealSourcePaintedCellView(
   this.b401LiveSourceInk.get(),this.clock.tick,[
    this.rawStage.solids.length,this.b45SourceSurfaces.length,
    this.rawStage.navigationLinks?.length??0,
    this.b45SourceSurfaces.filter(s=>s.isScoreable).length
   ],live);
  setHidden(contest,owned===null);
  setDisplay(contest,owned?'block':'none');
  if(!owned){
   this.b417LastDrawnSampleTick=null;
   this.b417LastDrawnTotals=null;
  }else{
   // Source ink ownership advances at real sample ticks, not every
   // visual frame: skip redundant number formatting/contest bar writes.
   // Keep the live ink gauge and status updated on every render.
   const totals=owned.teamA+'/'+owned.teamB+'/'+owned.neutral;
   if(this.b417LastDrawnSampleTick===owned.sampleNativeTick&&
      this.b417LastDrawnTotals===totals)return;
   this.b417LastDrawnSampleTick=owned.sampleNativeTick;
   this.b417LastDrawnTotals=totals;
   contest.dataset.t21B417OriginalOnly='true';
   contest.dataset.t21B417OfficialTurfScore='false';
   contest.dataset.t21B417SampleTick=String(owned.sampleNativeTick);
   contest.dataset.t21B417TeamA=String(owned.teamA);
   contest.dataset.t21B417TeamB=String(owned.teamB);
   contest.dataset.t21B417Neutral=String(owned.neutral);
   contestText.textContent=
    'SOURCE PAINTED CELLS · A '+owned.teamA.toLocaleString('en-US')+
    ' / B '+owned.teamB.toLocaleString('en-US')+
    ' · UNSCORED';
   teamAFill.style.width=
    owned.aSharePaintedPercent.toFixed(2)+'%';
   teamBFill.style.width=
    owned.bSharePaintedPercent.toFixed(2)+'%';
  }
 }
 private refreshB195CoopHud(run:ReturnType<UndertowF3SourcePaintRun['snapshot']>){
  const root=this.b195CoopHud;if(!root)return;
  const b411Live=this.b411CompactGenuineSourceRound(run);
  root.dataset.t21B411Active=String(b411Live);
  const info=b195NativeCoopMissionView(run,
   this.matchState==='PLAYING'&&this.traffic.nativeSourceFreeCombatEnabled());
  if(info.a1Impacts>this.b195PreviousA1ImpactCount&&
     info.a1>this.b195PreviousA1ChangedCells)
   this.b195A1PulseUntilTick=this.clock.tick+90;
  this.b195PreviousA1ImpactCount=info.a1Impacts;
  this.b195PreviousA1ChangedCells=info.a1;
  root.dataset.t21B195Status=info.state;
  root.dataset.t21B195TrueA1Impacts=String(info.a1Impacts);
  root.dataset.t21B195RealSourceClear=String(info.verifiedClear);
  const pulse=run.status==='RUNNING'&&this.clock.tick<this.b195A1PulseUntilTick;
  root.querySelector<HTMLElement>('#t21-f3-b195-head')!.textContent=
   pulse?'A1 REAL SHOT IMPACT!':info.headline;
  const replay=b197CoopReplayDecision({
   originalSourceCoop:true,practiceStatus:run.status,
   sessionEnded:this.matchState==='TIME_UP',nativeStopped:!!this.stopReason
  });
  root.querySelector<HTMLElement>('#t21-f3-b195-next')!.textContent=
   this.resumeAfterRealPointerLock&&
    (this.b203FullRound||run.status==='RUNNING')?
    'REAL 180s ROUND PAUSED · RESUME TO CONTINUE':
   this.b203FullRound&&run.status==='CLEAR'&&
    this.matchState==='PLAYING'?
    'A1 CO-OP CLEAR · KEEP PLAYING THE 180s ROUND':
    replay.replay?replay.guidance:info.next;
  if(this.resumeAfterRealPointerLock&&run.status==='RUNNING')
   root.querySelector<HTMLElement>('#t21-f3-b195-head')!.textContent=
    'SOURCE PRACTICE PAUSED · RESUME REAL PLAY';
  const direct=root.querySelector<HTMLButtonElement>('#t21-f3-b200-replay')!;
  const replayReady=replay.replay&&!b411Live;
  direct.hidden=!replayReady;
  direct.style.display=replayReady?'block':'none';
  direct.disabled=!replayReady;
  root.style.pointerEvents=replayReady?'auto':'none';
  // A successful short practice is NOT the end of a genuine 180s match.
  // Keep compact SOURCE-only status out of the original 3D aiming area.
  // Restore all ordinary co-op/replay controls upon actual TIME_UP.
  root.style.left=b411Live?'12px':'50%';
  root.style.top=b411Live?'12px':'';
  root.style.bottom=b411Live?'auto':'20px';
  root.style.transform=b411Live?'none':'translateX(-50%)';
  root.style.width=b411Live?
   'min(300px,calc(100vw - 24px))':'min(445px,calc(100vw - 32px))';
  root.style.padding=b411Live?'7px 10px':'10px 14px';
  const liveBars=root.querySelector<HTMLElement>(
   '#t21-f3-b195-human')?.parentElement?.parentElement;
  if(liveBars)liveBars.style.display=b411Live?'none':'grid';
  this.refreshB414RealtimeInkHud();
  if(b411Live){
   root.querySelector<HTMLElement>('#t21-f3-b195-head')!.textContent=
    'A1 PRACTICE CLEARED · SOURCE ONLY';
   root.querySelector<HTMLElement>('#t21-f3-b195-next')!.textContent=
    '180s MATCH CONTINUES · NO OFFICIAL TURF RESULT';
  }
  const fields=[
   ['human',info.human+'/'+info.humanGoal+' INK',info.humanPct],
   ['ground',info.grounded.toFixed(1)+'/'+info.groundGoal+' m',info.groundPct],
   ['a1',info.a1+'/'+info.a1Goal+' A1',info.a1Pct]
  ] as const;
  for(const [key,label,pct] of fields){
   root.querySelector<HTMLElement>('#t21-f3-b195-'+key)!.textContent=label;
   root.querySelector<HTMLElement>('#t21-f3-b195-'+key+'-bar')!.style.width=pct+'%';
  }
  root.querySelector<HTMLElement>('#t21-f3-b195-time')!.textContent=
   (this.b203FullRound?Math.ceil(this.remainingSeconds):
    info.secondsRemaining)+'s LEFT · '+
   (this.b203FullRound?'REAL 180s ROUND':'SOURCE PRACTICE')+
   ' · NO TURF WINNER';
  root.hidden=this.survey.snapshot().active||this.galleryIndex>=0;
 }
 private refreshB25PaintRun(){
  const run=this.b25Run.snapshot();
  // B476: B475 user-selected SOURCE only, real native status only.
  // Keep the original READY button reachable, then put the compact
  // legitimate B25 paint/ground progress away from the B464 right HUD.
  const b476=b476OriginalFrontlineObjectiveLayout({
   selected:this.canvas.dataset.t21B475RealFrontlineReady===
    'ACTUAL_SOURCE_CLASSIC_PREARM',
   originalStage:[this.rawStage.solids.length,
    this.rawStage.paintSurfaces.length,
    this.rawStage.navigationLinks?.length??0,
    this.b45SourceSurfaces.filter(s=>s.isScoreable).length],
   nativeTick:this.clock.tick,matchState:this.matchState,
   paused:this.paused,
   pointerLocked:document.pointerLockElement===this.canvas,
   practiceStatus:run.status,stopReason:this.stopReason
  });
  if(b476){
   const card=this.b25RunCard;
   card.style.left='12px';card.style.right='auto';
   card.style.bottom='16px';
   card.style.width=b476.compact?
    'min(230px,calc(100vw - 24px))':
    'min(256px,calc(100vw - 24px))';
   card.style.padding=b476.compact?'7px 9px':'10px 12px';
   card.style.pointerEvents=b476.compact?'none':'auto';
   card.dataset.t21B476State=b476.phase;
   card.dataset.t21B476Compact=String(b476.compact);
   card.dataset.t21B476OriginalSource='25/17/26/0';
   card.dataset.t21B476OfficialWinner='NONE';
   // No fake progress: the existing B53 bars still use the B25
   // genuine post-PaintCoordinator cells and grounded Rapier travel.
   const record=card.querySelector<HTMLElement>('#t21-f3-b55-record');
   const mode=card.querySelector<HTMLElement>('#t21-f3-b56-variant');
   if(record)record.hidden=b476.compact;
   if(mode)mode.hidden=b476.compact;
   this.b25RunButton.hidden=b476.compact;
   this.b25RunButton.style.display=b476.compact?'none':'';
  }else if(this.b203FullRound&&
      sourceCanonicalPlayableMode(location.href)!==null&&
      this.rawStage.solids.length===25&&
      this.rawStage.paintSurfaces.length===17&&
      (this.rawStage.navigationLinks?.length??0)===26&&
      this.b45SourceSurfaces.every(surface=>!surface.isScoreable)){
   // Real 1600x900 READY and post-TIME_UP fresh-world PNGs showed the
   // actionable B25 card covering BOTH the original descent notice and
   // live SOURCE TEAM at bottom-right. Put it on the free left side,
   // above the real F8 button. B476 frontline keeps its own fixed dock.
   // This is presentation only: same challenge, inputs, CPU, ink & clock.
   const card=this.b25RunCard;
   card.style.left='14px';card.style.right='auto';
   card.style.bottom='64px';
   card.style.width='min(256px,calc(100vw - 28px))';
   card.dataset.t21SourcePracticeDock='LEFT_ABOVE_REAL_F8';
  }
  const b411Live=this.b411CompactGenuineSourceRound(run);
  this.b25RunCard.dataset.t21B411Focused=String(b411Live);
  // Hide only the finished short-practice card, never the real match.
  // Native source counters and callbacks remain in DOM for verification.
  if(b411Live)this.b25RunCard.hidden=true;
  // The native round may pause even if the optional challenge is still IDLE.
  const ready=this.b203FullRound&&!this.b203EverLockedRealPointer&&
   !this.stopReason&&this.matchState!=='TIME_UP';
  const sourceFallRecovery=this.sourcePhysicalFallRecoveryHref()!==null;
  // Non-canonical human research URLs may safely STOP on original terrain,
  // yet cannot use the strict canonical replay. Show the EXISTING pause
  // dialog with only a clean menu exit; never resume the stopped world.
  const stoppedSourceMenu=!!sourceStoppedWorldMenuHref({
   href:window.location.href,stopReason:this.stopReason,paused:this.paused,
   pointerLocked:false,matchState:this.matchState,
   originalSolids:this.rawStage.solids.length,
   originalPaint:this.rawStage.paintSurfaces.length,
   originalLinks:this.rawStage.navigationLinks?.length??0,
   scoreable:this.b45SourceSurfaces.filter(s=>s.isScoreable).length
  });
  const ordinaryPause=(ready||this.resumeAfterRealPointerLock&&
   (this.b203FullRound||run.status==='RUNNING'))&&
   this.matchState!=='TIME_UP'&&!this.stopReason;
  const actuallyPaused=(ordinaryPause||sourceFallRecovery||
   stoppedSourceMenu)&&
   !this.survey.snapshot().active&&this.galleryIndex<0;
  this.b202PauseOverlay.hidden=!actuallyPaused;
  this.b202PauseOverlay.style.display=actuallyPaused?'block':'none';
  this.f4PauseCameraOptions?.sync();
  const nativeStopSave=this.b202PauseOverlay.querySelector<HTMLButtonElement>(
   '#t21-f3-first-native-stop-save');
  if(nativeStopSave){
   const canSave=actuallyPaused&&!!this.stopReason&&
    !!this.firstNativeStopReceipt;
   nativeStopSave.hidden=!canSave;
   nativeStopSave.style.display=canSave?'block':'none';
  }
  const b389ReplayButton=this.b202PauseOverlay.querySelector<HTMLButtonElement>(
   '#t21-f3-b389-new-source-round');
  if(b389ReplayButton){
   const eligible=this.b203FullRound&&actuallyPaused&&
    sourceCanonicalPlayableMode(window.location.href)!==null&&
    this.b203EverLockedRealPointer&&this.matchState==='PLAYING'&&
    this.paused&&!this.stopReason&&
    document.pointerLockElement!==this.canvas&&
    this.rawStage.solids.length===25&&
    this.rawStage.paintSurfaces.length===17&&
    (this.rawStage.navigationLinks?.length??0)===26&&
    this.b45SourceSurfaces.every(s=>!s.isScoreable);
   b389ReplayButton.hidden=!eligible;b389ReplayButton.disabled=!eligible;
   b389ReplayButton.style.display=eligible?'block':'none';
  }
  const practiceWeapon=this.b202PauseOverlay.querySelector<HTMLSelectElement>(
   '#t21-f3-b378-weapon');
  if(practiceWeapon){
   practiceWeapon.disabled=!ready;
   const label=practiceWeapon.parentElement;
   if(label){label.hidden=!ready;label.style.display=ready?'block':'none';}
  }
  const stoppedMenuOnly=stoppedSourceMenu&&!sourceFallRecovery;
  if(this.nativeLiveSourcePrestart||this.f4WholeTrimeshRequested)
   this.b21QualityButton.disabled=!!this.stopReason||this.matchState==='TIME_UP';
  this.b202PauseOverlay.dataset.t21B202NativeState=
   actuallyPaused?(sourceFallRecovery?'FALL_STOP_NEW_WORLD_ONLY':
    stoppedMenuOnly?'STOPPED_MENU_ONLY':
    ready?'READY_TO_START':'NATIVE_PAUSED'):'INACTIVE';
  this.b202PauseOverlay.querySelector<HTMLElement>('#t21-f3-b242-round-focus-title')!
   .textContent=sourceFallRecovery?'SOURCE FALL · ORIGINAL WORLD SAFELY STOPPED':
    stoppedMenuOnly?'SAFE STOP · ORIGINAL WORLD PRESERVED':
    ready?'READY · 180s SOURCE ROUND':'PAUSED · REAL SOURCE WORLD';
  const stopResume=this.b202PauseOverlay.querySelector<HTMLButtonElement>(
   '#t21-f3-b202-resume')!;
  const f4Pending=ready&&this.f4LiveWorldPending();
  const f4ScorePending=ready&&!f4Pending&&this.f4InitialScorePending();
  stopResume.disabled=stoppedMenuOnly||f4Pending||f4ScorePending;
  const floorWarning=ready?this.f4FloorRegistrationNotice():'';
  const unscoredReady=ready&&this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&
   this.ink.readF4ProvisionalTurf()?.status==='HOLD';
  stopResume.textContent=f4Pending?
   (this.texturedF3lStatus==='ERROR'?'ステージ準備失敗 · 再読み込みしてください':'ステージ・CPU準備中…'):
   f4ScorePending?'得点集計中 · 準備完了をお待ちください':
   sourceFallRecovery?
   'RESTART SOURCE · NEW WORLD (NO IN-PLACE RESET)':
   stoppedMenuOnly?'STOPPED · RETURN VIA SOURCE MENU BELOW':
   ready?(unscoredReady?'勝敗なしの180秒試合を開始':floorWarning?'制限付き試合を開始（追加床未準備）':'START 180s ROUND'):'RESUME THIS ROUND · SAME REAL WORLD';
  if(floorWarning&&!f4Pending)stopResume.title=floorWarning;
  else stopResume.removeAttribute('title');
  if(this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&ordinaryPause&&!stopResume.disabled&&
     this.canvas.dataset.t21F4PointerLockRequest==='REJECTED'){
   stopResume.textContent='ゲーム画面を選択して再試行';
   stopResume.title='ブラウザがマウス操作の取得を拒否しました。画面を選択してもう一度クリックしてください。';
  }
  const stopMenu=this.b202PauseOverlay.querySelector<HTMLButtonElement>(
   '#t21-f3-source-mode-menu-ready');
  if(stopMenu)stopMenu.textContent=stoppedSourceMenu?
   'LEAVE STOPPED WORLD · SOURCE MODE MENU':
   'CHOOSE SOURCE GAME MODE · NEW ROUND';
  this.b202PauseOverlay.querySelector<HTMLElement>('#t21-f3-b202-remaining')!
   .textContent=sourceFallRecovery?
    'BOUNDARY STOP · TICK '+this.clock.tick+' · '+
    (this.stopReason??'UNKNOWN').slice(0,160)+
    '. Native physics remains stopped. Click only to create a NEW, unscored SOURCE world. Whether original floor collision is absent remains HOLD.':
    stoppedMenuOnly?'FAIL-CLOSED · '+this.stopReason+
     ' · tick '+this.clock.tick+
     '. No in-place reset. Choose SOURCE MODE MENU to open a clean world.':
    actuallyPaused?(ready?
    'WASD move · Mouse aim / fire · Shift squid · Space jump · Q shoulder · [ / ] aim sensitivity · '+
    b380NativeWeaponGuidance({
     profile:this.projectiles.currentPlayerWeapon,
     sourceMatchState:this.matchState,
     nativeStopped:Boolean(this.stopReason),
     hp:this.resources.currentHp,
     actualRespawnTicksRemaining:this.resources.currentHp<=0?
      Math.max(0,150-this.respawnFrames):null,
     actualDodgeCharges:this.stats.playerWeaponDodgeCharges,
     actualChargePercent:this.stats.playerWeaponChargePercent,
     currentMode:this.player.currentMode,
     canShoot:this.player.canShoot,
     actualInkRemaining:this.stats.playerInk,
     realSubEnabled:this.humanSubAvailable,
     realSubName:subWeaponProfile(this.sourceWeaponKit(
      this.projectiles.currentPlayerWeapon.id).sub).displayName,
     realSubInkCost:subWeaponProfile(this.sourceWeaponKit(
      this.projectiles.currentPlayerWeapon.id).sub).inkCost
    })+'. Click Start when ready.':
    Math.ceil(this.remainingSeconds)+'s left · CPU, ink and positions retained')+
    ' · UNSCORED / NO OFFICIAL RESULT':'';
  this.refreshB195CoopHud(run);
  const authenticClear=run.status==='CLEAR'&&
   run.originalStageVerified===true&&
   run.gameplaySource==='REAL_HUMAN_AUTHORITATIVE_INK_AND_RAPIER_FOOT'&&
   run.sourceScoreablePromotions===0&&run.officialWinner==='NONE'&&
   (run.practiceVariant!=='ALLY_SYNC'||(
    run.originalA1CooperativeGoalSatisfied===true&&
    run.actualOriginalA1TaggedImpactEvents>0));
  const clearVisible=authenticClear&&this.matchState==='PLAYING'&&
   !this.survey.snapshot().active&&this.galleryIndex<0;
  const b411Compact=this.b411CompactGenuineSourceRound(run);
  // Preserve genuine result and replay controls but never block the
  // shooting view with an opaque CLEAR toast for the remaining 180s round.
  // Lifespan is 600 genuine native ticks, freezing with the actual pause.
  if(!authenticClear)this.b168AuthenticToastFirstTick=null;
  else if(this.b168AuthenticToastFirstTick===null||
          this.clock.tick<this.b168AuthenticToastFirstTick)
   this.b168AuthenticToastFirstTick=this.clock.tick;
  const showTimedToast=clearVisible&&
   this.b168AuthenticToastFirstTick!==null&&
   this.clock.tick-this.b168AuthenticToastFirstTick<600;
  this.b168PracticeClearToast.hidden=!showTimedToast||b411Compact;
  this.b168PracticeClearToast.dataset.t21B168ToastTimed='true';
  this.b168PracticeClearToast.dataset.t21B168ToastVisible=String(
   showTimedToast&&!b411Compact);
  this.b168PracticeClearToast.dataset.t21B411Compact=String(b411Compact);
  this.b168PracticeClearToast.dataset.t21B168GenuineClear=String(authenticClear);
  this.b168PracticeClearToast.dataset.t21B168NativeTick=String(this.clock.tick);
  if(clearVisible)this.b168PracticeClearToast.textContent=
   run.practiceVariant==='ALLY_SYNC'?
    'REAL ALLY SYNC CLEAR · HUMAN '+run.humanChangedImpactCells+
    ' + A1 '+run.actualOriginalA1ChangedImpactCells+
    ' changed cells · PRACTICE ONLY, NO TURF WINNER':
    'REAL '+run.practiceVariant+' PRACTICE CLEAR · '+
    run.humanChangedImpactCells+' changed cells + '+
    run.realGroundedTravelMeters.toFixed(1)+
    'm actual grounded travel · NO TURF WINNER';
  this.b25RunCard.dataset.t21B168DisplayedNativeStatus=run.status;
  this.b25RunCard.dataset.t21B168DisplayedNativeTick=String(this.clock.tick);
  const button=this.b25RunButton;
  const best=run.bestClearElapsedTicks;
  const bestLabel=this.b25RunCard.querySelector<HTMLElement>('#t21-f3-b55-record')!;
  bestLabel.textContent=best===null?'SESSION BEST · NO CLEAR YET':
   'SESSION BEST · '+(best/60).toFixed(2)+'s · '+
   run.completedRealPracticeRuns+' genuine clears'+
   (run.status==='CLEAR'&&run.newBestOnMostRecentClear?' · NEW BEST!':'');
  this.b25RunCard.dataset.t21B55BestTicks=best===null?'NONE':String(best);
  this.b25RunCard.dataset.t21B55ClearCount=String(run.completedRealPracticeRuns);
  this.b25RunCard.dataset.t21B55RecordScope=run.practiceRecordScope;
  const modeButton=this.b25RunCard.querySelector<HTMLButtonElement>(
   '#t21-f3-b56-variant')!;
  const dedicatedCoop=this.canvas.dataset.t21B193Coop==='REAL_A1_ORIGINAL_SOURCE';
  const genuineB475=this.canvas.dataset.t21B475RealFrontlineReady===
   'ACTUAL_SOURCE_CLASSIC_PREARM';
  modeButton.disabled=dedicatedCoop||genuineB475||
   run.status==='ARMED'||run.status==='RUNNING';
  modeButton.textContent=dedicatedCoop?'ALLY SYNC · TRUE A1 IMPACT GOAL':
   genuineB475?'REAL FRONTLINE · CLASSIC SOURCE CHALLENGE':
   'NEXT RUN · '+this.b56NextVariant+
   (modeButton.disabled?' · LOCKED':' · click to switch');
  this.b25RunCard.dataset.t21B56NextVariant=this.b56NextVariant;
  this.b25RunCard.dataset.t21B56ActiveVariant=run.practiceVariant;
  const route=this.b25RunCard.querySelector<HTMLElement>('#t21-f3-b56-route')!;
  route.style.display=run.practiceVariant==='SWITCHBACK'?'':'none';
  const b161Ally=this.b25RunCard.querySelector<HTMLElement>(
   '#t21-f3-b161-ally')!;
  b161Ally.style.display=run.practiceVariant==='ALLY_SYNC'?'':'none';
  b161Ally.dataset.t21B161ActualOriginalA1ChangedInk=
   String(run.actualOriginalA1ChangedImpactCells);
  b161Ally.dataset.t21B161OfficialWinner='NONE';
  const realAlly=summarizeB165OriginalAllyPractice(run);
  b161Ally.dataset.t21B165Phase=realAlly?.phase??'OFF';
  b161Ally.dataset.t21B165GenuineClear=String(
   realAlly?.genuinePracticeClear??false);
  b161Ally.dataset.t21B165OriginalWinner='NONE';
  b161Ally.dataset.t21B165SourceScoreable='0';
  const b165=(id:string)=>b161Ally.querySelector<HTMLElement>('#'+id)!;
  b165('t21-f3-b165-heading').textContent=
   realAlly?.genuinePracticeClear?
    'REAL COOPERATIVE PRACTICE CLEAR · NO TURF WINNER':
    'ALLY SYNC · GENUINE SOURCE INK';
  b165('t21-f3-b165-status').textContent=realAlly?.guidance??'';
  b165('t21-f3-b165-ink-label').textContent=
   run.actualOriginalA1ChangedImpactCells+'/30 cells';
  b165('t21-f3-b165-ink-bar').style.width=
   (realAlly?.realA1ImpactPct??0)+'%';
  b165('t21-f3-b165-impacts').textContent=
   run.actualOriginalA1TaggedImpactEvents+
   ' real tagged A1 impacts · NO SCORE, NO WINNER';
  // B166: genuine measured actor relative-foot guidance for manual play.
  // No proposed route, inferred floor or CPU command is ever constructed.
  const b166Card=b165('t21-f3-b166-tactics');
  if(run.practiceVariant==='ALLY_SYNC'){
   const cpuActorFeet=this.traffic.nativeSourceRadarView().cpu;
   const realBody=this.player.getPosition(this.p);
   const cpuA1=cpuActorFeet.find(c=>c.id==='A1');
   const sourceCoopOptIn=
    this.canvas.dataset.t21B150AllyInk==='SOURCE_ONLY_OPT_IN'&&
    this.canvas.dataset.t21B137AllyRally===
     'ORIGINAL_GROUNDED_ALLY_EXPERIMENT';
   const guidance=getB166OriginalAllyRendezvous({
    actualNativeTick:this.clock.tick,
    sourceStage:[this.rawStage.solids.length,
     this.rawStage.paintSurfaces.length,
     this.rawStage.navigationLinks?.length??0,0],
    sourceCoopOptIn,
    matchState:this.matchState,paused:this.paused,
    stopReason:this.stopReason,
    human:{position:[realBody.x,realBody.y,realBody.z],
     grounded:this.stats.playerGrounded,
     alive:this.resources.currentHp>0},
    ally:cpuA1?{id:cpuA1.id,physicalFoot:cpuA1.physicalFoot,
     physicallyRejoined:cpuA1.rejoined}:null,
    realNewTaggedA1ImpactCells:run.actualOriginalA1ChangedImpactCells,
    realNewTaggedA1ImpactEvents:run.actualOriginalA1TaggedImpactEvents
   });
   b166Card.dataset.t21B166Status=guidance?.state??'NOT_AVAILABLE';
   b166Card.dataset.t21B166DirectIsNotPath='true';
   b166Card.dataset.t21B166OfficialWinner='NONE';
   b166Card.textContent=guidance?guidance.headline+
    ' · actual A1 planar separation '+
    (guidance.actualA1HorizontalSeparationMeters?.toFixed(2)??'N/A')+
    'm / true foot ΔY '+
    (guidance.actualA1VerticalDifferenceMeters?.toFixed(2)??'N/A')+
    'm · DIRECT DISTANCE IS NOT A SAFE ROUTE':
    'Source ally practice authority unavailable · NO ROUTE CERTIFIED';
  }else{
   b166Card.dataset.t21B166Status='OFF';
   b166Card.textContent='';
  }
  const relay=this.b25RunCard.querySelector<HTMLElement>('#t21-f3-b57-relay')!;
  relay.style.display=run.practiceVariant==='PAINT_RELAY'?'':'none';
  relay.dataset.t21B57Leg=run.relayStage;
  relay.dataset.t21B57Cells=String(run.relayStagePaintCells);
  relay.dataset.t21B57ActualTurnCells=String(run.relayTurnPaintCells);
  relay.dataset.t21B57ActualReturnCells=String(run.relayReturnPaintCells);
  const relayLeg=run.relayStage==='OUTBOUND_PAINT'?1:
   run.relayStage==='RETURN_PAINT'?2:3;
  relay.querySelector<HTMLElement>('#t21-f3-b57-phase')!.textContent=
   run.relayStage==='COMPLETE'?'THREE LEGS COMPLETE':
   'LEG '+relayLeg+' / 3 · '+
   (relayLeg===1?'PAINT + OUT':relayLeg===2?'PAINT + RETURN':'PAINT + FINISH');
  relay.querySelector<HTMLElement>('#t21-f3-b57-count')!.textContent=
   Math.min(run.relayCellsPerLeg,run.relayStagePaintCells)+' / '+
   run.relayCellsPerLeg+' NEW CELLS THIS LEG';
  relay.querySelector<HTMLElement>('#t21-f3-b57-paint-bar')!.style.width=
   Math.min(100,run.relayStagePaintCells/run.relayCellsPerLeg*100)+'%';
  route.dataset.t21B56Phase=run.routePhase;
  route.dataset.t21B56TurnReached=String(run.routeTurnReached);
  route.dataset.t21B56Returned=String(run.routeReturned);
  route.textContent=run.routePhase==='OUTBOUND'?
   'SWITCHBACK · OUT '+run.routeDistanceFromStartMeters.toFixed(1)+
   '/1.8m · then return':
   run.routePhase==='RETURN'?
   'SWITCHBACK · RETURN '+run.routeDistanceFromStartMeters.toFixed(1)+
   'm from start (target ≤0.8m)':
   run.routePhase==='COMPLETE'?
   'SWITCHBACK · GENUINE OUT + RETURN COMPLETE':
   'CLASSIC · shoot and move on original source floor';
  if(run.status==='IDLE'){
   this.b25RunProgress.textContent=this.b56NextVariant==='ALLY_SYNC'?
    'ALLY SYNC (explicit QA ally-ink only): paint 180 HUMAN real cells,'+
    ' move 12m on original floor and receive 30 FRESH actual A1'+
    ' source-impact changed cells AFTER arming. No score or winner.':
    this.b56NextVariant==='SOURCE_SWEEP'?
    'SOURCE SWEEP: paint 60 NEW genuine human projectile cells EACH on THREE registered original surfaces, plus 12m real grounded travel in 60s. No official Turf result.':
    this.b56NextVariant==='PAINT_RELAY'?
    'PAINT RELAY: paint 60 new cells per leg. Move 1.8m out, return to 0.8m, then finish at 12m original-ground travel.':
    this.b56NextVariant==='SWITCHBACK'?
    'SWITCHBACK: move 1.8m out, return within 0.8m; paint 180 cells and travel 12m on original floor.':
    'Paint 180 real cells and travel 12m on original floor in 60 sim seconds.';
   return;
  }
  // Source-authoritative progress: display two independent objectives,
  // never extrapolate a Turf score or award a winner.
  const view=sourcePracticeObjectiveView(run);
  const select=(id:string)=>this.b25RunCard.querySelector<HTMLElement>('#'+id)!;
  const objective=select('t21-f3-b53-objectives');
  objective.style.display='';
  select('t21-f3-b53-paint-bar').style.width=view.paint+'%';
  select('t21-f3-b53-ground-bar').style.width=view.ground+'%';
  select('t21-f3-b53-paint-label').textContent=
   run.humanChangedImpactCells+' / '+run.requiredHumanChangedCells;
  select('t21-f3-b53-ground-label').textContent=
   run.realGroundedTravelMeters.toFixed(1)+' / 12 m';
  select('t21-f3-b53-next').textContent=view.hint;
  this.b25RunCard.dataset.t21B53Status=view.state;
  this.b25RunCard.dataset.t21B53PaintPercent=String(view.paint);
  this.b25RunCard.dataset.t21B53GroundPercent=String(view.ground);
  this.b25RunCard.dataset.t21B53Next=view.next;
  const replay=b197CoopReplayDecision({
   originalSourceCoop:dedicatedCoop,practiceStatus:run.status,
   sessionEnded:this.matchState==='TIME_UP',nativeStopped:!!this.stopReason
  });
  this.b25RunCard.dataset.t21B197FreshWorldReplay=String(replay.replay);
  this.b25RunCard.dataset.t21B197ReplayReason=replay.reason;
  button.disabled=!replay.replay&&(run.status==='ARMED'||run.status==='RUNNING');
  button.textContent=replay.replay?replay.buttonText:
   run.status==='ARMED'&&dedicatedCoop?
    (this.clock.tick===0?
     'A1 CO-OP ARMED · START 180s':'A1 CO-OP ARMED · WAIT REAL 7/7'):
   run.status==='CLEAR'||run.status==='TIME_UP'||run.status==='ABORTED'?
   'RETRY '+run.practiceVariant:'PAINT RUN ACTIVE';
  if(replay.replay){
   this.b25RunProgress.textContent=replay.guidance+'\n'+
    'ACTUAL HUMAN '+run.humanChangedImpactCells+' / '+run.requiredHumanChangedCells+
    ' cells · REAL A1 '+run.actualOriginalA1ChangedImpactCells+' / '+
    run.requiredOriginalA1ChangedImpactCells+' cells';
   return;
  }
  if(run.status==='RUNNING'&&this.resumeAfterRealPointerLock){
   this.b25RunProgress.textContent=
    'PAUSED · REAL SOURCE WORLD RETAINED · CLICK STAGE TO RESUME';
   return;
  }
  if(run.status==='ARMED'){
   // B477: the actual stage/CPU roster, never a fabricated countdown.
   // Remains visibly ARMED at native 6/7: only physical 7/7 plus
   // real PLAYING unlocks the B25 native tick mission (B475).
   const b477=b477ActualSourceCpuJoinCue({
    selected:genuineB475,
    stage:[this.rawStage.solids.length,this.b45SourceSurfaces.length,
     this.rawStage.navigationLinks?.length??0,
     this.b45SourceSurfaces.filter(s=>s.isScoreable).length],
    nativeTick:this.clock.tick,matchState:this.matchState,
    practiceStatus:run.status,stopReason:this.stopReason,
    physicallyRejoined:this.traffic.nativeSourceLiveRejoinedIds()
   });
   if(b477){
    this.b25RunCard.dataset.t21B477RealSourceCpuJoined=String(b477.joined);
    this.b25RunCard.dataset.t21B477ActualMissingIds=b477.missing.join(',');
    this.b25RunCard.dataset.t21B477OfficialWinner='NONE';
    this.b25RunProgress.textContent=b477.label;return;
   }
   this.b25RunProgress.textContent=dedicatedCoop&&
    this.matchState==='STAGING'?
     (this.clock.tick===0?
      'A1 CO-OP ARMED · Press START 180s. The real 60s mission waits for original CPU 7/7.':
      'A1 CO-OP ARMED · Waiting for 7/7 original Rapier CPU rejoin. Mission time still 0.'):
     'ARMED · Click the stage to play.';
   return;
  }
  const qRetryInstruction=this.b203FullRound&&
   ['combat','circuit'].includes(sourceCanonicalPlayableMode(location.href)??'')&&
   ['CLASSIC','SWITCHBACK','PAINT_RELAY','SOURCE_SWEEP'].includes(run.practiceVariant)&&
   this.matchState==='PLAYING'&&this.remainingSeconds>=60&&
   ['CLEAR','TIME_UP','ABORTED'].includes(run.status)?
   '\nQ · RETRY LOCAL PRACTICE IN THIS SAME WORLD':'';
  const progress=(run.practiceVariant==='SOURCE_SWEEP'?
   'ORIGINAL PAINT SURFACES '+run.originalSweepSurfaces+'/3 · HUMAN ONLY\n':'')+
   'PAINT '+run.humanChangedImpactCells+'/'+
   run.requiredHumanChangedCells+' real cells\nGROUND '+
   run.realGroundedTravelMeters.toFixed(1)+'/'+
   run.requiredRealGroundedTravelMeters+' m';
  this.b25RunProgress.textContent=
   run.status==='CLEAR'?'PRACTICE CLEAR · NOT A MATCH WIN\n'+progress+qRetryInstruction:
   run.status==='TIME_UP'?'PRACTICE TIME UP · NO WINNER\n'+progress+qRetryInstruction:
   run.status==='ABORTED'?'INTERRUPTED · '+run.abortReason+'\n'+progress+qRetryInstruction:
   run.secondsRemaining+'s LEFT · '+progress;
 }
 private f4SpecialLocksNextWeaponInput():boolean{
  // Fixed physics checks ownership for the tick that would consume a new
  // input, not the tick already rendered. Recovery unlocks at that boundary.
  return this.f4Special?.ownsWeaponInput('human',this.roundClock.nextTick)===true;
 }
 private refreshF4CombatReticle():void{
  if(!this.f4ResearchMode||!this.b203FullRound)return;
  const liveTurf=this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe;
  const hits=this.stats.humanCpuDirectHits+(liveTurf?this.projectiles.f4HumanAreaHitCount():this.projectiles.f4SpecialSplashHitCount());
  const splats=liveTurf?this.cpu.f4HumanAttributedSplatCount():this.stats.humanCpuDirectSplats;
  const tick=this.clock.tick;
  const roundVisible=this.matchState==='PLAYING'&&!this.paused&&!this.stopReason&&
   document.pointerLockElement===this.canvas;
  const active=roundVisible&&this.resources.currentHp>0;
  // A trade or an in-flight attack can earn a splat during the respawn
  // countdown. Keep that confirmation independent of the living reticle.
  const showCombatConfirmation=active||roundVisible&&liveTurf;
  if(!showCombatConfirmation||hits<this.f4ReticleHits||splats<this.f4ReticleSplats){
   this.f4ReticleHitTick=-Infinity;
   this.f4ReticleSplatTick=-Infinity;
  }
  if(showCombatConfirmation&&hits>this.f4ReticleHits)this.f4ReticleHitTick=tick;
  if(showCombatConfirmation&&splats>this.f4ReticleSplats)this.f4ReticleSplatTick=tick;
  this.f4ReticleHits=hits;
  this.f4ReticleSplats=splats;
  const cross=this.crosshair;
  const profile=this.projectiles.currentPlayerWeapon;
  const twin=profile.twinComets===true;
  // A special such as the Crab Tank exclusively owns these input frames.
  // Keep a neutral camera marker, never predict shots for the equipped main
  // weapon until the same gameplay gate releases it.
  const specialLocksNextInput=active&&this.f4SpecialLocksNextWeaponInput();
  const twinSpecialAim=twin&&specialLocksNextInput;
  const twinLowInk=active&&liveTurf&&twin&&!specialLocksNextInput&&this.player.canShoot&&
   !this.player.f4ZipNaturalActive&&this.player.twinCometsPhase!=='ROLL_LOCK'&&
   !this.resources.canAffordShotInk(profile.inkCost);
  cross.hidden=!active||(twin&&!twinSpecialAim&&!twinLowInk);
  this.refreshTwinCometsReticles(active&&twin&&!twinSpecialAim&&!twinLowInk);
  // The rendered eye can differ from the last fixed-tick eye. Twin Comets
  // already refresh the actual ray in refreshTwinCometsReticles unless locked.
  // Refresh the same physical camera ray once and keep the exact point
  // paired with its contact metadata. Twin reticles have their own query.
  const aimPoint=active&&(!twin||twinSpecialAim)?this.camera.getAimTarget(new Vec3()):null;
  const target=active?this.camera.sourceCombatAimSnapshot(twin&&!twinSpecialAim&&
   this.player.twinCometsPhase==='ROLL_LOCK'):null;
  const confirmation=this.f4CombatConfirmation;
  // Present the latest result, not an older splat that happens to have a
  // longer TTL. Same-tick hit+splat is a single stronger confirmation.
  const newestSplat=this.f4ReticleSplatTick>=this.f4ReticleHitTick;
  const splatAge=newestSplat?tick-this.f4ReticleSplatTick:Infinity;
  const hitAge=newestSplat?Infinity:tick-this.f4ReticleHitTick;
  const text=!showCombatConfirmation?'':splatAge<54?
   (active?'SPLAT':'ENEMY SPLATTED'):hitAge<27?'HIT':'';
  if(confirmation){
   // Keep the confirmation readable while the reticle returns to aiming.
   if(confirmation.textContent!==text)confirmation.textContent=text;
   confirmation.hidden=text==='';
  }
  // F4's reticle describes the live target. A terrain-only caption under
  // that target (or after a splat) obscures the current combat state.
  const playerAimingAtCpu=target&&document.getElementById('ui-root')?.
   dataset.t21B245Presentation==='PLAYER';
  const captionVisibility=!active||text||playerAimingAtCpu||
   this.f4ProvisionalTurfEnabled?'hidden':'';
  if(this.b243AimLineNotice.style.visibility!==captionVisibility)
   this.b243AimLineNotice.style.visibility=captionVisibility;
  if(!active)this.b167CombatNotice.hidden=true;
  if(!active){
   this.refreshF4AimHint(null,tick);
   if(this.f4PredictedStageMarker)this.f4PredictedStageMarker.hidden=true;
   this.f4AimSample=null;this.f4AimLastSampleTick=-Infinity;
   this.f4ShooterCoverSample=null;this.f4ShooterCoverTick=-Infinity;
   this.f4ShooterReacquireTick=-Infinity;this.f4ShooterSawEmptyCamera=false;return;
  }
  const playableAim=!!(aimPoint&&this.f4ProvisionalTurfEnabled&&
   !this.f4SpecialProbe&&!twinSpecialAim&&this.player.canShoot&&!this.player.f4ZipNaturalActive&&
   !specialLocksNextInput);
  // Twin/shooters use the fixed shot price, not roll cost. Rail uses
  // its actually earned release, so a full charge cannot claim a
  // clear shot merely because its minimum release would be affordable.
  const lowInk=twinLowInk||playableAim&&!twin&&(
   profile.weaponClass==='SHOOTER'&&!!profile.shooter&&
    !this.resources.canAffordShotInk(profile.inkCost)||
   !!profile.charger&&!this.projectiles.canAffordF4RailRelease());
  const forward=this.camera.getAimDirection(new Vec3());
  const body=this.player.getPosition(new Vec3());
  const muzzle=this.player.getMuzzlePosition(forward,new Vec3());
  const originalMuzzle=muzzle.clone();
  const nearBarrelBlocked=playableAim&&!lowInk&&!!this.projectiles.clipF4PlayerShooterMuzzle(body,muzzle);
  const envelope=playableAim&&!lowInk?this.projectiles.f4MainAimEnvelope():null;
  // A third-person camera contact can be behind the current muzzle.
  // The live launch solver refuses to turn backwards in that case.
  const convergesOnActor=!(playableAim&&(profile.charger||profile.weaponClass==='SHOOTER'&&profile.shooter))||
   !!(aimPoint&&f4ForwardAimTarget(originalMuzzle,aimPoint,forward));
  const shooterCover=!!(target&&aimPoint&&envelope&&!nearBarrelBlocked&&convergesOnActor&&
   profile.weaponClass==='SHOOTER'&&profile.shooter&&!twin);
  if(!shooterCover){
   this.f4ShooterCoverSample=null;
   this.f4ShooterSawEmptyCamera=!target&&!!envelope&&!nearBarrelBlocked&&
    profile.weaponClass==='SHOOTER'&&!!profile.shooter&&!twin;
  }
  const trajectoryContact=shooterCover&&envelope&&aimPoint&&target
   ?this.f4ShooterCameraCover(tick,body,originalMuzzle,aimPoint,forward,envelope,target.id):null;
  const barrelBlocked=nearBarrelBlocked||trajectoryContact==='BLOCKED'||!!(envelope?.exactRange&&target&&aimPoint&&convergesOnActor&&
   this.projectiles.f4RailAimStageBlocked(muzzle,aimPoint,forward));
  const railGuarded=!barrelBlocked&&!!(envelope?.exactRange&&target&&aimPoint&&convergesOnActor&&
   this.projectiles.f4RailAimGuardedContact(muzzle,aimPoint,forward,target.id,target.guarded===true));
  const visibleForCue=!!target&&!twinSpecialAim&&convergesOnActor&&(!this.f4ProvisionalTurfEnabled||this.f4SpecialProbe||playableAim);
  const pathVerified=trajectoryContact==='TARGET'||trajectoryContact==='MOVING_TARGET'||trajectoryContact==='GUARD';
  const cue=f4AimCue({splat:splatAge<18,hit:hitAge<8,
   blocked:barrelBlocked,visible:visibleForCue,guarded:playableAim&&(shooterCover?trajectoryContact==='GUARD':envelope?.exactRange?railGuarded:target?.guarded===true),
   distance:target&&aimPoint?muzzle.distance(aimPoint):null,
   range:envelope?.range??null,exactRange:envelope?.exactRange??false,
   charging:envelope?.charging,nextChargeReach:envelope?.nextChargeReach,lowInk,coverPending:shooterCover&&(trajectoryContact===null||trajectoryContact==='UNAVAILABLE'),
   shotMiss:trajectoryContact==='NO_CONTACT',movingRisk:trajectoryContact==='MOVING_TARGET',
   shotPathVerified:pathVerified});
  this.refreshF4PredictedStageMarker(playableAim&&!lowInk&&!!aimPoint&&!target&&!barrelBlocked,
   tick,body,originalMuzzle,aimPoint,forward,envelope);
  this.refreshF4AimHint(cross.hidden?null:cue,tick);
  const visual=f4AimVisual(cue,pathVerified,this.f4ResearchMode&&this.b203FullRound&&liveTurf);
  // The same tactical cue can gain or lose verification inside one aim state.
  if(cross.dataset.combatCue===cue&&cross.dataset.pathDisplay===visual.state)return;
  cross.dataset.combatCue=cue;
  cross.dataset.pathDisplay=visual.state;
  cross.title=cue==='LOW_INK'?'インク不足':'';
  cross.textContent=visual.glyph;
  cross.style.color=visual.color;
 }
 private refreshF4AimHint(cue:string|null,tick:number):void{
  const hint=this.f4AimHint;
  if(!hint)return;
  const next=f4AimHintState(this.f4AimHintState,cue,tick);
  this.f4AimHintState=next;
  const label=next?.label??'';
  if(hint.textContent!==label)hint.textContent=label;
  hint.hidden=label==='';
 }
 private f4ShooterCameraCover(tick:number,body:Vec3,muzzle:Vec3,target:Vec3,forward:Vec3,
  envelope:ReturnType<ProjectileSystem['f4MainAimEnvelope']>,actorId:string):ReturnType<ProjectileSystem['f4ShooterAimContact']>|null{
  const pose={tick,weapon:this.projectiles.currentPlayerWeapon.id,ordinal:envelope.ordinal,
   grounded:this.stats.playerGrounded,origin:muzzle.toArray(),target:target.toArray(),
   forward:forward.toArray(),charge:envelope.charge};
  // Never apply the previous actor's trajectory to a fresh target. Permit
  // one early probe per six ticks when a fresh actor crosses the live
  // reticle, but never cast twice in one tick or recast every render frame.
  const sample=this.f4ShooterCoverSample;
  const due=f4AimSampleDue(this.f4ShooterCoverTick,tick);
  const freshActor=sample?sample.actorId!==actorId:this.f4ShooterSawEmptyCamera;
  const early=!due&&tick>this.f4ShooterCoverTick&&freshActor&&
   f4AimSampleDue(this.f4ShooterReacquireTick,tick);
  if(due||early){
   if(early)this.f4ShooterReacquireTick=tick;
   this.f4ShooterSawEmptyCamera=false;
   this.f4ShooterCoverTick=tick;
   this.f4ShooterCoverSample={pose,actorId,
    contact:this.projectiles.f4ShooterAimContact(body,muzzle,target,forward,actorId)};
  }
  const seen=this.f4ShooterCoverSample;
  // An invalidated sample proves neither a covered nor an open shot.
  // Let the reticle stay neutral until the bounded next sample.
  return seen&&seen.actorId===actorId&&f4AimSampleUsable(seen.pose,pose)?seen.contact:null;
 }
 private refreshF4PredictedStageMarker(enabled:boolean,tick:number,body:Vec3,muzzle:Vec3,
  aim:Vec3|null,forward:Vec3,envelope:ReturnType<ProjectileSystem['f4MainAimEnvelope']>|null):void{
  const marker=this.f4PredictedStageMarker,camera=this.playerCameraEntity.camera;
  if(!marker)return;
  marker.hidden=true;
  const profile=this.projectiles.currentPlayerWeapon;
  if(!enabled||!camera||!aim||!envelope||
     !(profile.weaponClass==='SHOOTER'&&profile.shooter||profile.charger)){
   this.f4AimSample=null;return;
  }
  const pose={tick,weapon:profile.id,ordinal:envelope.ordinal,grounded:this.stats.playerGrounded,
   origin:muzzle.toArray(),target:aim.toArray(),forward:forward.toArray(),charge:envelope.charge};
  if(f4AimSampleDue(this.f4AimLastSampleTick,tick)){
   this.f4AimLastSampleTick=tick;
   // Do not execute the longer ballistic simulation while tracking an
   // actively changing view. The bounded old sample is hidden immediately.
   const prior=this.f4AimSample?.pose;
   const quiet=prior&&f4AimSampleUsable({...prior,tick,ordinal:pose.ordinal,charge:pose.charge},pose);
   let point:Vec3|null=null;
   if(quiet){
    if(profile.charger){
     const probe=this.projectiles.previewF4RailStageContact(body,muzzle,aim,forward);
     const p=probe?.chargeReady?probe.current.point:null;
     if(p)point=new Vec3(p[0],p[1],p[2]);
    }else{
     const probe=this.projectiles.previewF4ShooterStageContact(body,muzzle,aim,forward);
     if(probe?.status==='STAGE_CONTACT')point=new Vec3(probe.end[0],probe.end[1],probe.end[2]);
    }
   }
   this.f4AimSample={pose,point};
  }
  const sample=this.f4AimSample;
  if(!sample?.point||!f4AimSampleUsable(sample.pose,pose))return;
  const bounds=this.canvas.getBoundingClientRect(),screen=camera.worldToScreen(sample.point);
  if(!f4AimMarkerVisible(screen,camera.viewMatrix.transformPoint(sample.point).z,bounds.width,bounds.height))return;
  marker.hidden=false;marker.style.left=bounds.left+screen.x+'px';marker.style.top=bounds.top+screen.y+'px';
 }
 private refreshTwinCometsReticles(active:boolean):void{
  const phase=this.player.twinCometsPhase;
  const camera=this.playerCameraEntity.camera;
  if(!active||phase==='ROLL_LOCK'||!camera){
   for(const reticle of this.twinCometsReticles)reticle.hidden=true;
   return;
  }
  const forward=this.camera.getAimDirection();
  const focused=phase==='FOCUSED';
  const contacts=this.projectiles.previewTwinCometsAim({
   muzzle:this.player.getMuzzlePosition(forward),forward,
   target:this.camera.getAimTarget(),body:this.player.getPosition(),
   grounded:this.stats.playerGrounded,focused
  });
  const bounds=this.canvas.getBoundingClientRect();
  for(const [i,reticle] of this.twinCometsReticles.entries()){
   const contact=contacts[i];
   if(!contact){
    reticle.hidden=true;
    continue;
   }
   const screen=camera.worldToScreen(contact.point);
   if(!f4AimMarkerVisible(screen,camera.viewMatrix.transformPoint(contact.point).z,bounds.width,bounds.height)){
    reticle.hidden=true;
    continue;
   }
   reticle.hidden=false;
   reticle.style.left=bounds.left+screen.x+'px';
   reticle.style.top=bounds.top+screen.y+'px';
   reticle.dataset.barrel=focused?'CENTER':i===0?'LEFT':'RIGHT';
   if(reticle.dataset.path!==contact.path){
    const blocked=contact.path==='MUZZLE_BLOCKED';
    reticle.dataset.path=contact.path;
    reticle.textContent=blocked?'×':'';
    reticle.style.color=reticle.style.borderColor=blocked?'#ffce63':'#e9fdff';
    reticle.style.borderStyle=contact.path==='TERRAIN_CONTACT'?'dotted':'solid';
   }
  }
 }
 private refreshB23PaintFeedback(){
  const event=this.b23InkFeedback.snapshot(this.clock.tick);
  const bombFirst=event.showBombOutcome&&
   (!event.showPaintConfirmation||
    (event.lastBombOutcomeTick??-1)>=(event.lastImpactTick??-1));
  const visible=bombFirst||event.showPaintConfirmation;
  const marker=this.b23PaintMarker;
  const outcome=bombFirst?(event.lastBombOutcome??'UNKNOWN'):'NONE';
  if(marker.dataset.t21BombOutcome!==outcome)marker.dataset.t21BombOutcome=outcome;
  const hidden=!visible||this.survey.snapshot().active||this.galleryIndex>=0||
   this.paused||!!this.stopReason;
  if(marker.hidden!==hidden)marker.hidden=hidden;
  if(hidden)return;
  // Same native evidence and text, without replacing a text node each rAF.
  const text=bombFirst?
   event.lastBombOutcome==='NEW_CELLS'?
    'BOMB INK · +'+event.lastBombOutcomeChangedCells+' real cells':
   event.lastBombOutcome==='STAMP_ZERO_CHANGE'?
    'BOMB STAMP · 0 new cells':
   event.lastBombOutcome==='NO_CERTIFIED_STAMP'?
    'BOMB · no certified ink stamp':
    'BOMB · multiple blasts, ink unresolved':
   'INK CONTACT · +'+event.lastImpactChangedCells+' cells';
  if(marker.textContent!==text)marker.textContent=text;
  const age=bombFirst?(event.bombOutcomeElapsedTicks??0):(event.elapsedTicks??0);
  const opacity=String(Math.max(.2,1-age/36));
  if(marker.style.opacity!==opacity)marker.style.opacity=opacity;
 }
 private sourceFrameQualitySnapshot(){
  const values=this.sourceFrameIntervalsMs.slice().sort((a,b)=>a-b);
  const quantile=(p:number):number|null=>values.length?
   Number(values[Math.min(values.length-1,Math.ceil(p*values.length)-1)]!.toFixed(2)):null;
  return {
   metric:'LIVE_PLAYCANVAS_FRAME_CALLBACK_INTERVAL_NOT_GPU_TIME',
   sampleCount:values.length,liveUpdateFrames:this.renderedFrames,p50Ms:quantile(.50),
   p95Ms:quantile(.95),p99Ms:quantile(.99),
   simulationTicksLastFrame:this.stats.simulationTicksLastFrame,
   accumulatedDroppedSimulationSeconds:this.stats.droppedSimulationSeconds,
   actualStageCameraRaycasts:this.camera.sourcePracticeViewSnapshot().cameraRaycasts,
   nativePointerToFirstAcceptedShotMs:this.realPointerToAcceptedShotMs,
   nativePointerShotSamples:this.realPointerToShotSamples,
   excludedPausedQaInputLatency:true,
   verifiedUserRtxFps:false
  };
 }
 /** W10-B45: read-only source-local ray survey, NOT a real bomb throw.
  * All casts are the SAME native Rapier and PaintSurface queries already used
  * by SubWeaponSystem. No teleport, artificial projectiles, paint or score.
  */
 private auditB45OriginalColliderRays(){
  const q=new URL(location.href).searchParams;
  if(q.get('t21QaDrive')!=='source'||q.get('t21W10B38')!=='humanSub'||
     !this.paused||this.stopReason||this.rawStage.solids.length!==25||
     this.rawStage.paintSurfaces.length!==17||
     this.rawStage.navigationLinks?.length!==26||
     this.b45SourceSurfaces.length!==17)
   throw Error('W10_B45_SOURCE_ONLY_READ_ONLY_GUARD');
  const foot=this.player.getPosition();
  const reference=this.camera.sourcePracticeViewSnapshot();
  const backing=new Set(this.rawStage.paintSurfaces.map(p=>p.backingSolidId));
  const noPaintSolidIds=this.rawStage.solids.filter(x=>!backing.has(x.id))
   .map(x=>x.id);
  const surveys: Array<{
   yaw:number;pitch:number;sourceSolidId:string;solidDistance:number;
   paintSurfaceId:string|null;paintDistance:number|null;
   solidHasRegisteredPaintBacking:boolean;launchPoint:[number,number,number]
  }>=[];
  const ids=new Set(this.rawStage.solids.map(x=>x.id));
  const eps=GAME_CONFIG.worldInteraction.paintSurfacePriorityEpsilonMeters;
  const rayLength=30;
  let tested=0,solidHits=0,paintHits=0,bothHits=0,paintWins=0,rapierWins=0;
  const dir=new Vec3(),start=new Vec3(),far=new Vec3();
  for(let yaw=-180;yaw<180;yaw+=5){
   const y=yaw*Math.PI/180;
   for(let pitch=-50;pitch<=30;pitch+=10){
    const p=pitch*Math.PI/180;
    dir.set(Math.sin(y)*Math.cos(p),Math.sin(p),
     -Math.cos(y)*Math.cos(p));
    this.player.getMuzzlePosition(dir,start);
    far.copy(start).add(dir.clone().mulScalar(rayLength));
    const solid=this.physics.castStageSegment(start,far,'thrown-sub');
    let paint: ReturnType<PaintSurface['intersectSegment']>=null;
    for(const surface of this.b45SourceSurfaces){
     const hit=surface.intersectSegment(start,far);
     if(hit&&(!paint||hit.distance<paint.distance))paint=hit;
    }
    tested++;if(solid)solidHits++;if(paint)paintHits++;
    if(solid&&paint)bothHits++;
    if(paint&&(!solid||paint.distance<=solid.distance+eps)){
     paintWins++;continue;
    }
    if(!solid)continue;
    if(!ids.has(solid.solidId))
     throw Error('W10_B45_UNIDENTIFIED_RAPIER_SOLID');
    rapierWins++;
    surveys.push({
     yaw,pitch,sourceSolidId:solid.solidId,
     solidDistance:solid.distance,
     paintSurfaceId:paint?.surface.id??null,
     paintDistance:paint?.distance??null,
     solidHasRegisteredPaintBacking:backing.has(solid.solidId),
     launchPoint:[start.x,start.y,start.z]
    });
   }
  }
  // B46 additional fine rays are genuine existing source-collider queries,
  // not proof that a gravity-affected real sub bomb will hit the same face.
  const fine=[];
  let fineQueries=0,fineRapierFirst=0,bottomFaceHits=0;
  for(let yaw=-85;yaw<=20;yaw+=5){
   const y=yaw*Math.PI/180;
   for(const pitch of [8,12,16,20,24,28]){
    const p=pitch*Math.PI/180;
    dir.set(Math.sin(y)*Math.cos(p),Math.sin(p),
     -Math.cos(y)*Math.cos(p));
    this.player.getMuzzlePosition(dir,start);
    far.copy(start).add(dir.clone().mulScalar(rayLength));
    const solid=this.physics.castStageSegment(start,far,'thrown-sub');
    let paint:ReturnType<PaintSurface['intersectSegment']>=null;
    for(const surface of this.b45SourceSurfaces){
     const hit=surface.intersectSegment(start,far);
     if(hit&&(!paint||hit.distance<paint.distance))paint=hit;
    }
    fineQueries++;
    if(!solid||!solid.solidId.endsWith('spawn-high-negative-z')||
       (paint&&paint.distance<=solid.distance+eps))continue;
    fineRapierFirst++;
    const original=this.rawStage.solids.find(v=>v.id===solid.solidId);
    if(!original)throw Error('B46_UNKNOWN_SOURCE_COLLIDER');
    const bottomY=original.center[1]-original.size[1]/2;
    const bottomFace=Boolean(!original.triangleMesh&&
      Math.abs(solid.point.y-bottomY)<.015);
    if(bottomFace)bottomFaceHits++;
    fine.push({yaw,pitch,sourceSolidId:solid.solidId,
     solidDistance:solid.distance,
     collisionPoint:[solid.point.x,solid.point.y,solid.point.z],
     boxBottomY:bottomY,bottomFaceError:solid.point.y-bottomY,
     boxBottomFaceCandidate:bottomFace,
     paintId:paint?.surface.id??null,
     paintDistance:paint?.distance??null});
   }
  }
  fine.sort((a,b)=>Number(b.boxBottomFaceCandidate)-
    Number(a.boxBottomFaceCandidate)||a.solidDistance-b.solidDistance);
  // Candidates are straight-line queries, not predictions that a
  // gravity-affected bomb will strike this source at this angle.
  surveys.sort((a,b)=>a.solidDistance-b.solidDistance||
    Math.abs(a.pitch)-Math.abs(b.pitch));
  return {
   status:'B45_READ_ONLY_NATIVE_SOURCE_SOLID_ONLY_RAY_SURVEY',
   playerFoot:[foot.x,foot.y,foot.z],
   referenceCamera:{yaw:reference.yawDegrees,pitch:reference.pitchDegrees},
   rayLengthMeters:rayLength,angularGridDegrees:{yaw:5,pitch:10},
   tested,solidHits,paintHits,bothHits,paintWins,rapierWins,
   distinctRapierWinnerIds:[...new Set(surveys.map(v=>v.sourceSolidId))],
   totalOriginalSolids:25,totalOriginalPaintable:17,totalOriginalNavLinks:26,
   scoreableSurfaces:0,nonPaintBackedSolidIds:noPaintSolidIds,
   nearestRayCandidates:surveys.slice(0,16),
   b46HighSpawn:{
    status:'SOURCE_CAMERA_CLAMPED_HIGH_SPAWN_RAP_TIME',
    tested:fineQueries,rapierFirst:fineRapierFirst,
    boxBottomFaceHits:bottomFaceHits,candidates:fine.slice(0,12),
    actualBombCollisionCertified:false,geometryUnchanged:true
   },
   authenticBombCollisionCertified:false,
   originalGameCollisionCertified:false,productionAuthorized:false,
   stageGeometryModified:false,scoreablePromotions:0
  };
 }
 /** B47 QA-only replay: same real original static Rapier/PaintSurface casts.
  * Never calls SubWeaponSystem.tryThrow or modifies live physics/ink. */
 private auditB47NativeBallisticReplay(){
  const q=new URL(location.href).searchParams;
  if(q.get('t21QaDrive')!=='source'||
     q.get('t21W10B38')!=='humanSub'||!this.paused||this.stopReason||
     this.rawStage.solids.length!==25||
     this.b45SourceSurfaces.length!==17||
     this.rawStage.navigationLinks?.length!==26)
   throw Error('B47_REAL_SOURCE_PAUSED_GUARD');
  const profile=subWeaponProfile('pulse-bomb');
  const dt=1/60;
  const eps=GAME_CONFIG.worldInteraction.paintSurfacePriorityEpsilonMeters;
  const xyz=(v:Vec3):[number,number,number]=>[v.x,v.y,v.z];
  const results=[];
  for(const w of this.b43BombWitnesses){
   if(w.initialNativeVelocity?.length!==3||
      !w.initialNativeVelocity.every(Number.isFinite))
    throw Error('B47_NO_ACTUAL_LAUNCH_VELOCITY');
   const current=new Vec3(...w.launchPoint);
   const velocity=new Vec3(...w.initialNativeVelocity);
   let ttl=profile.maxFlightSeconds;
   let flightTicks=0,paintCount=0,solidCount=0,bothCount=0;
   let kind:'NONE'|'RAPIER_STAGE_SOLID'|'PAINT_SURFACE_SEGMENT'='NONE';
   let id:string|null=null;
   let point:Vec3|null=null;
   for(let frame=0;frame<184;frame++){
    ttl-=dt;
    if(ttl<=0)break;
    velocity.y-=profile.gravityMetersPerSecond2*dt;
    const next=current.clone().add(velocity.clone().mulScalar(dt));
    let paint:ReturnType<PaintSurface['intersectSegment']>=null;
    for(const surface of this.b45SourceSurfaces){
     const hit=surface.intersectSegment(current,next);
     if(hit&&(!paint||hit.distance<paint.distance))paint=hit;
    }
    const solid=this.physics.castStageSegment(current,next,'thrown-sub');
    flightTicks++;
    if(paint)paintCount++;
    if(solid)solidCount++;
    if(paint&&solid)bothCount++;
    if(paint&&(!solid||paint.distance<=solid.distance+eps)){
     kind='PAINT_SURFACE_SEGMENT';id=paint.surface.id;
     point=paint.worldPoint.clone();break;
    }
    if(solid){
     kind='RAPIER_STAGE_SOLID';id=solid.solidId;
     point=solid.point.clone();break;
    }
    current.copy(next);
   }
   const error=point&&w.contactPoint?
    Math.hypot(point.x-w.contactPoint[0],
     point.y-w.contactPoint[1],point.z-w.contactPoint[2]):null;
   const match=kind===w.contactKind&&id===w.contactSourceId&&
    flightTicks===w.flightQueryTicks&&
    paintCount===w.paintCandidateTicks&&
    solidCount===w.rapierCandidateTicks&&
    bothCount===w.dualCandidateTicks&&
    (kind==='NONE'?w.contactPoint===null:error!==null&&error<1e-4);
   results.push({launchId:w.launchId,initialNativeVelocity:w.initialNativeVelocity,
    replayKind:kind,replaySource:id,replayFlightTicks:flightTicks,
    replayPaintCandidateTicks:paintCount,replayRapierCandidateTicks:solidCount,
    replayDualCandidateTicks:bothCount,
    realKind:w.contactKind,realSource:w.contactSourceId,
    nativeFlightTicks:w.flightQueryTicks,
    collisionPositionErrorMeters:error,nativeReplayExact:match});
  }
  return {
   status:'B47_READONLY_ACTUAL_LAUNCH_NATIVE_PHYSICS_REPLAY',
   actualNativeThrows:results.length,
   exactMatches:results.filter(x=>x.nativeReplayExact).length,
   nativeThrowSpeed:profile.throwSpeedMetersPerSecond,
   nativeUpwardBoost:profile.upwardBoostMetersPerSecond,
   nativeGravity:profile.gravityMetersPerSecond2,
   nativeStepSeconds:dt,
   samples:results,sourceSolids:25,paintable:17,links:26,scoreable:0,
   physicsAndPaintUnmodified:true,productionAuthorized:false,
   originalNintendoGameCertified:false
  };
 }
 /** B48: strictly read-only original-body ballistic preflight from
  * TWO actually observed human muzzle origins. Hypothetical directions
  * do NOT assert camera reachability nor native player launch acceptance.
  */
 private auditB48NativeSourceBallisticCandidates(){
  const q=new URL(location.href).searchParams;
  if(q.get('t21QaDrive')!=='source'||
     q.get('t21W10B38')!=='humanSub'||!this.paused||
     this.stopReason||this.rawStage.solids.length!==25||
     this.b45SourceSurfaces.length!==17||
     this.rawStage.navigationLinks?.length!==26)
   throw Error('W10_B48_PAUSED_ORIGINAL_QA_ONLY');
  const anchors=this.b43BombWitnesses.filter(w=>
   w.launchId===12||w.launchId===14);
  if(anchors.length!==2)throw Error('W10_B48_REQUIRE_TWO_ACTUAL_MUZZLES');
  const known=new Set(this.rawStage.solids.map(s=>s.id));
  const profile=subWeaponProfile('pulse-bomb');
  const deltaSeconds=1/60;
  const epsilon=GAME_CONFIG.worldInteraction.paintSurfacePriorityEpsilonMeters;
  const rad=Math.PI/180,results=[];
  const stats={tested:0,nativeRapierFirst:0,nativePaintFirst:0,
   noContactWithinTtl:0,highSpawnRapierFirst:0,unknownSolidId:0};
  for(const anchor of anchors){
   const origin=anchor.launchPoint;
   for(let yaw=-140;yaw<=20;yaw+=10){
    const yr=yaw*rad;
    for(let pitch=-40;pitch<=40;pitch+=5){
     const pr=pitch*rad;
     const outgoing=new Vec3(Math.sin(yr)*Math.cos(pr),
      Math.sin(pr),-Math.cos(yr)*Math.cos(pr));
     const vel=outgoing.clone().mulScalar(profile.throwSpeedMetersPerSecond);
     vel.y+=profile.upwardBoostMetersPerSecond;
     const position=new Vec3(origin[0],origin[1],origin[2]);
     let ttl=profile.maxFlightSeconds,contact:null|{
      kind:'RAPIER_STAGE_SOLID'|'PAINT_SURFACE_SEGMENT';
      sourceId:string;point:[number,number,number];flightTick:number
     }=null;
     for(let tick=1;tick<=183;tick++){
      ttl-=deltaSeconds;
      if(ttl<=0)break;
      vel.y-=profile.gravityMetersPerSecond2*deltaSeconds;
      const next=position.clone().add(vel.clone().mulScalar(deltaSeconds));
      let paint:ReturnType<PaintSurface['intersectSegment']>=null;
      for(const surface of this.b45SourceSurfaces){
       const hit=surface.intersectSegment(position,next);
       if(hit&&(!paint||hit.distance<paint.distance))paint=hit;
      }
      const solid=this.physics.castStageSegment(position,next,'thrown-sub');
      if(paint&&(!solid||paint.distance<=solid.distance+epsilon)){
       contact={kind:'PAINT_SURFACE_SEGMENT',sourceId:paint.surface.id,
        point:[paint.worldPoint.x,paint.worldPoint.y,paint.worldPoint.z],
        flightTick:tick};
       break;
      }
      if(solid){
       if(!known.has(solid.solidId)){
        stats.unknownSolidId++;
        throw Error('W10_B48_UNREGISTERED_SOURCE_COLLIDER');
       }
       contact={kind:'RAPIER_STAGE_SOLID',sourceId:solid.solidId,
        point:[solid.point.x,solid.point.y,solid.point.z],
        flightTick:tick};
       break;
      }
      position.copy(next);
     }
     stats.tested++;
     if(!contact){stats.noContactWithinTtl++;continue;}
     if(contact.kind==='PAINT_SURFACE_SEGMENT'){
      stats.nativePaintFirst++;continue;
     }
     stats.nativeRapierFirst++;
     if(contact.sourceId.endsWith('spawn-high-negative-z'))
      stats.highSpawnRapierFirst++;
     results.push({
      actualSourceLaunchId:anchor.launchId,
      nativeMuzzleOrigin:origin,
      hypotheticalLaunchYawDegrees:yaw,
      hypotheticalLaunchPitchDegrees:pitch,
      hypotheticalInitialVelocity:[
       profile.throwSpeedMetersPerSecond*Math.sin(yr)*Math.cos(pr),
       profile.throwSpeedMetersPerSecond*Math.sin(pr)+
        profile.upwardBoostMetersPerSecond,
       -profile.throwSpeedMetersPerSecond*Math.cos(yr)*Math.cos(pr)
      ],
      predictedContact:contact,
      timeSeconds:contact.flightTick*deltaSeconds,
      humanCameraAngleCertified:false,actualKeyFContactCertified:false
     });
    }
   }
  }
  results.sort((a,b)=>
   Number(b.predictedContact.sourceId.endsWith('spawn-high-negative-z'))-
    Number(a.predictedContact.sourceId.endsWith('spawn-high-negative-z'))||
   a.predictedContact.flightTick-b.predictedContact.flightTick);
  return {
   status:'B48_TIME_PARAMETRIZED_SOURCE_MUZZLE_SEARCH',
   originalMuzzleLaunchIds:[12,14],
   testedNativeTimeSteppedDirections:stats.tested,
   yawSampling:{min:-140,max:20,step:10},
   pitchSampling:{min:-40,max:40,step:5},
   nativeFixedDeltaSeconds:deltaSeconds,
   nativeThrowSpeed:profile.throwSpeedMetersPerSecond,
   nativeUpwardBoost:profile.upwardBoostMetersPerSecond,
   nativeGravity:profile.gravityMetersPerSecond2,
   counts:stats,distinctRapierWinnerSourceIds:[
    ...new Set(results.map(x=>x.predictedContact.sourceId))],
   nearestSourceBallisticRapierCandidates:results.slice(0,20),
   selectedNearSourceCandidate:results.find(x=>
    x.predictedContact.flightTick<=120)??null,
   candidateFound:results.length>0,
   actualHumanThrowsAddedBySearch:0,
   allOriginalSolids:25,allPaintable:17,navLinks:26,scoreable:0,
   thisIsHypotheticalVelocityNotCameraAim:true,
   truePlayerAimAndCollisionMustBeVerified:false,
   actualGamePhysicsModified:false,originalNintendoCertified:false
  };
 }
 private originalEdgeGuidance(nativeTick:number){
  const pos=this.player.getPosition(this.p);
  // B129 is a read-only rendered warning; genuine KCC grounding and
  // a registered original Rapier foot support ID are BOTH required.
  // Avoid extra raycasts away from the known raised Y4.5 original layer.
  const b130Possible=this.stats.playerGrounded&&this.resources.currentHp>0&&
   this.player.currentMode==='HUMAN'&&this.matchState==='PLAYING'&&
   !this.paused&&!this.stopReason;
  const b129Hit=b130Possible?this.physics.castCharacterFootSupport(
   pos,PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,'HUMAN'):null;
  const b130Foot=b129Hit?.solidId?inspectB130OriginalFlatSource({
   nativeTick,actualRapierBody:[pos.x,pos.y,pos.z],
   actualRapierSupportId:b129Hit.solidId
  }):null;
  const b129Foot=b129Hit?.solidId==='UndertowT21D:right-low-team-a'?
   inspectB124ActualRaisedSourceBoundary({
    nativeTick,actualRapierBody:[pos.x,pos.y,pos.z]
   }):null;
  return originalRaisedSourceEdgeStatus({
   nativeTick,nativeKccGrounded:this.stats.playerGrounded,
   realOriginalFootSolidId:b129Hit?.solidId??null,
   actualRaisedFootprint:b129Foot,
   actualOriginalFlatFootprint:b130Foot,
   stageAuthority:[this.rawStage.solids.length,
    this.rawStage.paintSurfaces.length,
    this.rawStage.navigationLinks?.length??0,0],
   matchState:this.matchState,paused:this.paused,stopReason:this.stopReason,
   activeHuman:this.resources.currentHp>0
  });
 }
 /** Windowed F4 human return cue. Reads only the existing real KCC foot,
  * original Rapier floor and Recast/Rapier waypoint audit. Never sends
  * WASD, resets motion, changes path topology or claims a Turf result.
  * Unavailable/unverified native support is a visible HOLD, not a hint
  * that the player can walk through a wall or across a floor gap. */
 private refreshF4ReturnCoach():void{
  const coach=this.f4ReturnCoach;
  const positive=this.f4HumanOriginalReturnGuide;
  const negative=this.f4HumanNegativeReturnCandidate;
  if(!coach||!positive||!this.f4ResearchMode||
     (this.matchState!=='PLAYING'&&!this.f4WholeTrimeshInstalled)||
     this.paused||this.stopReason||
     this.resources.currentHp<=0||
     document.pointerLockElement!==this.canvas){
   if(coach)coach.hidden=true;
   return;
  }
  const body=this.player.getPosition(new Vec3());
  const offset=PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters;
  const footY=body.y-offset;
  const near=(p:readonly number[])=>
   Math.hypot(body.x-p[0]!,body.z-p[2]!);
  const hit=this.physics.castCharacterFootSupport(body,offset,'HUMAN');
  const supported=this.player.currentMode==='HUMAN'&&
   this.stats.playerGrounded&&hit!==null&&
   Math.abs(footY-hit.point.y)<=.12;
  let guide=this.f4ReturnCoachRoute==='negative-candidate'?negative:positive;
  if(this.f4ReturnCoachActive&&
     (!guide||guide.every(p=>near(p)>12))){
   this.f4ReturnCoachActive=false;
   this.f4ReturnCoachIndex=0;
  }
  if(!this.f4ReturnCoachActive){
   const positiveDistance=near(positive[0]!);
   const negativeDistance=negative?near(negative[0]!):Infinity;
   // No guessed negative floor: a real grounded Rapier foot is required
   // before even offering the mirrored route as an experiment.
   if(!supported||Math.min(positiveDistance,negativeDistance)>2){
    coach.hidden=true;
    return;
   }
   this.f4ReturnCoachRoute=negativeDistance<positiveDistance?
    'negative-candidate':'return';
   this.f4ReturnCoachIndex=0;
   this.f4ReturnCoachActive=true;
  }
  guide=this.f4ReturnCoachRoute==='negative-candidate'?negative:positive;
  if(!guide){coach.hidden=true;return;}
  coach.hidden=false;
  const negativeSide=this.f4ReturnCoachRoute==='negative-candidate';
  const heading=negativeSide?
   'F4 -Z ORIGINAL RETURN · UNVERIFIED CANDIDATE':
   'F4 +Z ORIGINAL RETURN · RESEARCH ONLY';
  coach.dataset.t21F4ReturnRoute=this.f4ReturnCoachRoute;
  coach.dataset.t21F4Certified='false';
  if(!supported){
   coach.textContent=heading+'\nREAL FOOT SUPPORT HOLD · DO NOT ASSUME PASS';
   coach.dataset.t21F4ReturnState='FOOT_HOLD';
   return;
  }
  while(this.f4ReturnCoachIndex<guide.length){
   const goal=guide[this.f4ReturnCoachIndex]!;
   if(near(goal)>.55||Math.abs(footY-goal[1])>.28)break;
   this.f4ReturnCoachIndex++;
  }
  if(this.f4ReturnCoachIndex>=guide.length){
   coach.textContent=heading+
    '\nCANDIDATE WAYPOINTS REACHED · MANUAL ACCEPTANCE STILL REQUIRED';
   coach.dataset.t21F4ReturnState='WAYPOINTS_REACHED_UNCERTIFIED';
   return;
  }
  const audit=this.auditF4HumanResearchPath(
   this.f4ReturnCoachIndex,this.f4ReturnCoachRoute);
  const step=guide[this.f4ReturnCoachIndex]!;
  const label=(this.f4ReturnCoachIndex+1)+'/'+guide.length;
  if(!audit.admitted){
   coach.textContent=heading+'\n'+label+' · HOLD '+audit.reason+
    '\nReal foot / Recast / Rapier did not authorize this hint';
   coach.dataset.t21F4ReturnState='NATIVE_HOLD';
   return;
  }
  const keys='suggestedKeys' in audit&&
   Array.isArray(audit.suggestedKeys)?
   audit.suggestedKeys.join(' + '):'';
  coach.textContent=heading+'\n'+label+' · '+near(step).toFixed(1)+
   'm to native-checked waypoint\nWASD suggestion: '+(keys||'ALIGN CAMERA')+
   '\nManual movement only · NO ROUTE CERTIFICATION';
  coach.dataset.t21F4ReturnState='NATIVE_GUIDE';
  coach.dataset.t21F4ReturnWaypoint=String(this.f4ReturnCoachIndex);
 }
 /** Local player-only breadcrumb toward the existing front. No terrain,
  * agent input, HP, aim acceptance, score, or route certification writes. */
 private refreshF4FrontApproach():void{
  const coach=this.f4ReturnCoach, guide=this.f4HumanOriginalReturnGuide;
  if(!coach)return;
  const hide=()=>{coach.hidden=true;delete coach.dataset.f4FrontStatus;};
  if(!guide||!this.f4WholeTrimeshInstalled||this.matchState!=='PLAYING'||this.paused||
     this.stopReason||this.f4SpecialProbe||document.pointerLockElement!==this.canvas||
     this.resources.currentHp<=0||this.player.currentMode!=='HUMAN'||
     !this.stats.playerGrounded||this.camera.sourceCombatAimSnapshot(false)){
   this.f4FrontStep=null;hide();return;
  }
  const body=this.player.getPosition(new Vec3());
  const foot:FrontFoot=[body.x,body.y-PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,body.z];
  const tick=this.clock.tick;
  if(foot[2]<27||foot[2]>76){this.f4FrontStep=null;hide();return;}
  const last=this.f4FrontStep, age=tick-this.f4FrontLastAudit;
  const needsNextStep=last&&(!f4FrontSampleCurrent(tick,last.at,foot,last.origin)||
   !f4FrontStepAhead(foot,last.target,last.origin));
  // Advance when the player passes a known step; cap additional route
  // queries rather than doing a full Rapier/Recast audit every render.
  if(age<0||age>=24||(age>=12&&needsNextStep)){
   this.f4FrontLastAudit=tick;this.f4FrontStep=null;
   for(const index of f4FrontTargets(foot,guide)){
    const result=this.auditF4HumanResearchPath(index,'return');
    if(!result.admitted||!result.shortGoal)continue;
    const [x,y,z]=result.shortGoal;
    if(x===undefined||y===undefined||z===undefined)continue;
    this.f4FrontStep={at:tick,origin:foot,target:[x,y,z]};
    break;
   }
  }
  const sample=this.f4FrontStep;
  const arrow=sample&&f4FrontSampleCurrent(tick,sample.at,foot,sample.origin)&&
   f4FrontStepAhead(foot,sample.target,sample.origin)?
   f4FrontArrow(foot,sample.target,this.camera.getFlatForward(new Vec3()),
    coach.dataset.f4FrontStatus==='PHYSICAL_STEP'?coach.textContent?.[0]:null):null;
  if(!arrow){hide();return;}
  const hint=arrow+' \u524d\u7dda\u3078\u306e\u9053';
  if(coach.textContent!==hint)coach.textContent=hint;
  coach.hidden=false;
  coach.dataset.f4FrontStatus='PHYSICAL_STEP';
  delete coach.dataset.t21F4ReturnState;
  delete coach.dataset.t21F4ReturnRoute;
  delete coach.dataset.t21F4ReturnWaypoint;
 }
 /** F4-only passive original Recast/Rapier proof for genuine human WASD.
  * Neither this method nor its caller can write Actor, nav, paint or physics. */
 public auditF4HumanResearchPath(index:number,route?:'return'|'negative-candidate'){
  const guide=route==='return'?this.f4HumanOriginalReturnGuide:
   route==='negative-candidate'?this.f4HumanNegativeReturnCandidate:
   this.f4HumanResearchGuide;
  if(!this.f4ResearchMode||!guide||!Number.isInteger(index)||
     index<0||index>=guide.length)
   return {admitted:false,reason:'F4_WAYPOINT_UNAVAILABLE'};
  const body=this.player.getPosition(new Vec3());
  const off=PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters;
  const foot=new Vec3(body.x,body.y-off,body.z);
  const waypoint=new Vec3(...guide[index]!);
  const wholeStudy=this.f4WholeStudyNav!==null;
  const endSnapLimit=wholeStudy?.20:.30;
  const startSnapLimit=wholeStudy?.20:.45;
  const nav=this.f4WholeStudyNav??this.nav;
  const projected=nav.auditNavMeshProjection(waypoint);
  const end=projected.nearestPoint;
  if(!projected.success||!end||projected.distanceMeters===null||
     projected.distanceMeters>endSnapLimit)
   return {admitted:false,reason:this.f4OriginalCorridorsPresent?'F4_GOAL_OFF_NAV':'PHOTO_GOAL_OFF_NAV',
    index,projectionMeters:projected.distanceMeters};
  const goal=new Vec3(end.x,end.y,end.z);
  const native=nav.auditPath(foot,wholeStudy?waypoint:goal,endSnapLimit);
  const bodySupport=this.physics.castCharacterFootSupport(body,off,'HUMAN');
  const goalSupport=this.physics.castCharacterFootSupport(
   new Vec3(goal.x,goal.y+off,goal.z),off,'HUMAN');
  const goalGap=goalSupport?Math.abs(goalSupport.point.y-goal.y):null;
  // A downward ray can see a floor 0.9m below an airborne/stuck foot.
  // A hit alone does NOT certify that the capsule is standing on it.
  // In particular, the measured F4 seam near project Z=15.7 must not
  // steer from a higher layer straight into the lower concrete02 lip.
  const bodyGap=bodySupport?foot.y-bodySupport.point.y:null;
  if(!this.stats.playerGrounded||!bodySupport||!goalSupport||
     bodyGap===null||Math.abs(bodyGap)>.25||
     goalGap===null||goalGap>.25||!native.reachedTarget||
     native.startSnapDistanceMeters>startSnapLimit||
     native.endSnapDistanceMeters>endSnapLimit||native.pointCount<2)
   return {admitted:false,reason:'REAL_FOOT_NAV_OR_RAPIER_GOAL_UNSUPPORTED',
    index,grounded:this.stats.playerGrounded,
    realFoot:[foot.x,foot.y,foot.z],
    realFootSupport:bodySupport?.solidId??null,bodyGap,
    goalSupport:goalSupport?.solidId??null,goalGap,
    goalFoot:[goal.x,goal.y,goal.z],
    navReached:native.reachedTarget,
    startSnap:native.startSnapDistanceMeters,
    endSnap:native.endSnapDistanceMeters,pathPoints:native.pointCount};
  // The native path begins at a Recast-projected foot. Interpolating
  // directly from the UNSNAPPED capsule to a later corner can cut
  // across another floor or a physical wall. Follow its first leg,
  // while Rapier remains the sole authority for actual movement.
  const path=native.nativePathPoints;
  if(wholeStudy){
   // Audit the entire physical route from the real capsule foot.
   const points=[foot,...path,waypoint];
   const sampleBody=new Vec3();
   for(let leg=1;leg<points.length;leg++){
    const a=points[leg-1]!,b=points[leg]!;
    const steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)/.30));
    for(let i=1;i<=steps;i++){
     const t=i/steps,y=a.y+(b.y-a.y)*t;
     sampleBody.set(a.x+(b.x-a.x)*t,y+off,a.z+(b.z-a.z)*t);
     const hit=this.physics.castCharacterFootSupport(sampleBody,off,'HUMAN');
     if(!hit||Math.abs(hit.point.y-y)>.25)
      return {admitted:false,reason:'F4_RECAST_ROUTE_LACKS_RAPIER_SUPPORT',
       index,unsupportedFoot:[sampleBody.x,y,sampleBody.z]};
    }
   }
  }
  const start=path[0]!;
  const next=path.slice(1).find(p=>
   Math.hypot(p.x-start.x,p.z-start.z)>(wholeStudy?1e-4:.30));
  if(!next)return {admitted:false,reason:'NATIVE_PATH_NO_FORWARD_CORNER',index};
  const distance=Math.hypot(next.x-start.x,next.z-start.z);
  const t=Math.min(1,1.25/distance);
  const lookahead=new Vec3(
   start.x+(next.x-start.x)*t,
   start.y+(next.y-start.y)*t,
   start.z+(next.z-start.z)*t);
  const projectedStep=nav.auditNavMeshProjection(lookahead);
  const step=projectedStep.nearestPoint;
  const supported=step?this.physics.castCharacterFootSupport(
   new Vec3(step.x,step.y+off,step.z),off,'HUMAN'):null;
  const stepGap=step&&supported?
   Math.abs(supported.point.y-step.y):null;
  if(!projectedStep.success||!step||
     projectedStep.distanceMeters===null||
     projectedStep.distanceMeters>.30||!supported||
     stepGap===null||stepGap>.25)
   return {admitted:false,reason:'NATIVE_LOOKAHEAD_LACKS_REAL_FLOOR',
    index,stepSnap:projectedStep.distanceMeters,
    stepGap,stepSolid:supported?.solidId??null};
  // Actual human controls are camera-relative. Report the two real
  // WASD axes against the *current* camera yaw; a held KeyA by itself
  // is not evidence of attempted movement toward a world-X goal.
  // This is a diagnostic hint only: no synthetic input or KCC write.
  const forward=this.camera.getFlatForward(new Vec3());
  const dx=step.x-foot.x,dz=step.z-foot.z;
  const planarLength=Math.hypot(dx,dz);
  const moveForward=planarLength>1e-6?
   (dx*forward.x+dz*forward.z)/planarLength:0;
  const moveRight=planarLength>1e-6?
   (-dx*forward.z+dz*forward.x)/planarLength:0;
  const suggestedKeys=[
   ...(moveForward>.38?['KeyW']:moveForward<-.38?['KeyS']:[]),
   ...(moveRight>.38?['KeyD']:moveRight<-.38?['KeyA']:[])
  ];
  return {admitted:true,reason:'REAL_RECAST_RAPIER_READ_ONLY_GUIDE',
   index,realFoot:[foot.x,foot.y,foot.z],
   realFootSupport:bodySupport.solidId,bodyGap,
   navStart:[start.x,start.y,start.z],
   nativeNextCorner:[next.x,next.y,next.z],
   shortGoal:[step.x,step.y,step.z],
   fullPhotoGoal:[goal.x,goal.y,goal.z],
   suggestedKeys,cameraRelativeAxes:[moveRight,moveForward],
   pathPoints:native.pointCount,stepSolid:supported.solidId,
   stepGap,goalGap};
 }
 public snapshot(){
  // The external QA API still returns a complete, eagerly materialized plain object.
  return {...this.readPresentationSnapshot()};
 }
 private readPresentationSnapshot(){
  const app=this;
  const pos=this.player.getPosition(this.p);
  const b129Edge=this.originalEdgeGuidance(this.clock.tick);
  const progress=this.traffic.snapshot();
  // B146: read real grounded original KCC foot against the frozen B130
  // footprint. Observation only: not actor or navigation authority.
  const b146Foot=this.b112GroundEnabled?
   this.b112GroundLedger.snapshot():null;
  const b146Flat=b146Foot?.genuineKccGrounded===true&&
   typeof b146Foot.lastOriginalSourceHitId==='string'&&
   typeof b146Foot.lastOriginalSourceGapMeters==='number'&&
   Math.abs(b146Foot.lastOriginalSourceGapMeters)<=.22?
   inspectB130OriginalFlatSource({
    nativeTick:this.clock.tick,
    actualRapierBody:[pos.x,pos.y,pos.z],
    actualRapierSupportId:b146Foot.lastOriginalSourceHitId
   }):null;
  // F4-only real Rapier KCC dynamic ownership: identify which registered
  // physical CPU capsule actually contacted the human this native tick.
  // A null static solidId alone is not evidence of a particular teammate.
  // No collision masks, actor positions or Crowd goals are changed.
  const f4Kcc=this.f4ResearchMode?this.player.qaF4LastKccMotion():null;
  const f4PhysicalCpuHits=this.f4ResearchMode&&f4Kcc?
   (['A1','A2','A3','B1','B2','B3','B4'] as const).flatMap(id=>{
    const actor=this.shared.qaRegisteredRealCpuCapsule(id);
    if(!actor)return [];
    const hit=f4Kcc.contacts.find(
     c=>c.colliderHandle===actor.actualRapierColliderHandle);
    return hit?[{id,colliderHandle:actor.actualRapierColliderHandle,
     foot:[actor.foot.x,actor.foot.y,actor.foot.z],
     normal:hit.normal}]:[];
   }):[];
  const nativeCamera=this.camera.sourcePracticeViewSnapshot();
  // Read-only SOURCE witness; actual native held axes and current real yaw.
  const nativeInput=this.nativeLiveSourcePrestart?
   sourceNativeInputProjection({
    nativeTick:this.clock.tick,
    axes:[this.input.moveX,this.input.moveY],
    yawDegrees:nativeCamera.yawDegrees,
    pointerLocked:document.pointerLockElement===this.canvas
   }):null;
  return {
   phase:'F3',renderer:'webgl2',stageId:this.rawStage.metadata.id,
   playableSandbox:true,actualPlayerInput:true,
   cameraSourcePractice:nativeCamera,
   f4HumanResearchGuide:this.f4HumanResearchGuide,
   f4HumanOriginalReturnGuide:this.f4HumanOriginalReturnGuide,
   f4HumanNegativeReturnCandidate:this.f4HumanNegativeReturnCandidate,
   f4HumanReturnGuideCertified:false,
   // Snapshot player.position is Rapier capsule CENTER, not a foot.
   // The real human review must use the native capsule's lowest point
   // when comparing it to photo/Recast/Rapier floor elevation.
   f4HumanPhysicalFoot:this.f4ResearchMode?
    [pos.x,pos.y-PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,pos.z]:null,
   f4HumanKccMotion:f4Kcc,
   f4HumanKccCollisionActors:f4PhysicalCpuHits,
   // Actual center ray intersects a CPU only when the existing camera
   // / original-cover query detects its live physical combat hit volume.
   // The QA driver may OBSERVE this; it cannot award HP or aim bullets.
   f4ActualShooterReceipts:this.f4ShooterReceiptQa&&this.f4WholeTrimeshInstalled?
    this.projectiles.f4ActualShooterReceipts():null,
   f4HumanRealCpuCrosshair:this.f4ResearchMode?
    this.camera.sourceCombatAimSnapshot():null,
   // Only actual ProjectileSystem -> CpuAgentSystem HP decreases increment
   // this statistic. An exact camera crosshair or fired shot does NOT.
   f4CpuFlightLeadAccepted:this.cpu.f4FlightLeadCount(),
   f4HumanConfirmedCpuHits:this.f4ResearchMode?
    this.stats.humanCpuDirectHits:null,
   f4RealPhysicalHitFeedback:this.f4ResearchMode?
    this.projectiles.f4RealPhysicalHitFeedbackSnapshot():null,
   f4HumanGuideAuthority:this.f4OriginalCorridorsPresent?'LOCAL_ORIGINAL_CORRIDOR_WAYPOINTS':
    this.f4HumanResearchGuide?'PHOTO_STEERING_ONLY_NOT_HUMAN_COLLISION_PROOF':null,
   sourceNativeHumanInputProjection:nativeInput,
   p1RealLocalRampPlayerCue:this.p1LiveLocalRampCue,
   sourceFrameQuality:this.sourceFrameQualitySnapshot(),
   b21RenderProbe:this.b21ProbeSnapshot(),
   b22OwnerGpuTrial:this.b22Trial.snapshot(performance.now()),
   b23HumanInkFeedback:this.b23InkFeedback.snapshot(this.clock.tick),
   b39HumanBombInk:this.b23InkFeedback.snapshot(this.clock.tick),
   b43NativeBombWitnesses:[...this.b43BombWitnesses],
   b25SourcePaintRun:this.b25Run.snapshot(),
   b27KineticSourceView:{
    enabled:this.b27KineticEnabled,
    ...this.b27KineticView.snapshot()
   },
   b20CpuPhaseProfile:this.b20ProfileSnapshot(),
   sourceGpuAtlasStatus:this.atlas.sourceIdleCameraStatus(),
   radarVisible:this.radarVisible,
   b402NativeOriginalInkRadar:this.radar.sourceInkSnapshot(),
   get b234RealCpuGapReadiness(){return app.cpu.b234OriginalGapReadinessSnapshot();},
   originalSourceSolids:this.rawStage.solids.length,
   originalPaintSurfaces:this.rawStage.paintSurfaces.length,
   originalSourceNavigationLinks:this.rawStage.navigationLinks?.length,
   originalSourceOpticalStructures:this.structures.manifest.originalSourceVisualStructures,
   originalSourceOpticalTriangles:this.structures.manifest.originalSourceTriangles,
   originalSourceStudy:this.sourceCompletion.manifest,
   b28OriginalSourceMassing:{
    mode:this.sourceCompletion.getVisualMode(),
    visible:this.sourceCompletion.root.enabled,
    ...this.sourceCompletion.renderAuthority
   },
   originalSourceStudyVisible:this.sourceCompletion.root.enabled,
   sourceOpticalStructuresVisible:this.structures.root.enabled,
   sourceSurvey:this.survey.snapshot(),
   fullSource:{status:this.wholeSourceStatus,
    sourceOriginalTriangles:this.wholeSourceTriangles,
    sourceMaterialGroups:this.wholeSourceGroups,
    visualMode:this.sourceVisualMode,coverage:this.sourceCoverage??null,
    enabled:this.wholeSourceRoot?.enabled??false,
    sourceOnly:true,realPhysicsAdded:0,realNavigationLinksAdded:0,
    sourceError:this.wholeSourceError,
    productionAuthorized:false},
   environmentF3i:{
    status:this.environmentManifest?'READY':this.environmentError?'ERROR':'UNAVAILABLE',
    candidateTriangles:this.environmentManifest?.backgroundTriangleCount??0,
    unplacedActorObjects:this.environmentManifest?.actorObjectCount??0,
    unplacedActorFaces:this.environmentManifest?.actorFaceCount??0,
    sourceAssetFamilies:this.environmentManifest?.macroFamilyCount??0,
    topSourceAssetFamilies:this.environmentManifest?.macroAssetFamilies?.slice(0,8)??[],
    stageCoordinatesVerified:false,actorPlacementsVerified:false,
    visible:this.environmentRoot?.enabled??false,
    stageSolidsAdded:0,sourceOnly:true,productionAuthorized:false,
    error:this.environmentError},
   sourceGalleryF3k:{
    status:this.familyGallery?'READY':this.galleryError?'ERROR':'UNAVAILABLE',
    selection:this.galleryIndex,
    totalFamilies:this.familyGallery?.manifest.components.length??0,
    selectedFamily:this.galleryIndex>=0
     ?this.familyGallery?.manifest.components[this.galleryIndex]?.family??null:null,
    sourceOnly:true,instanceMatricesRecovered:false,
    originalActorPlacements:0,realPhysicsAdded:0,
    realNavigationLinksAdded:0,scoreableSurfacesAdded:0,
    productionAuthorized:false,error:this.galleryError},
   b29VerifiedSourcePresentation:{
    selected:this.texturedF3l?.root.enabled?'F3L_ORIGINAL_UV':
     this.wholeSourceRoot?.enabled?'F3G_FLAT':'F3E_REFERENCE',
    verifiedTexturePreference:this.b29PreferFlat?'FLAT_MANUAL':'UV_WHEN_VERIFIED',
    explicitlyRequestedReview:this.b29ExplicitFullSourceReview,
    fallbackAvailable:this.wholeSourceStatus==='READY',
    ...B29_SOURCE_VISUAL_AUTHORITY
   },
   b259RasterLayerAudit:{
    requested:new URL(location.href).searchParams.get('t21B259')==='layerAudit',
    mask:this.canvas.dataset.t21B259RasterLayer??'BASELINE',
    renderOnly:true,sourceAuthority:'25/17/26/0',
    artCertified:false,productionAuthorized:false
   },
   b260OriginalSourceMaterialAudit:{
    requested:new URL(location.href).searchParams.get('t21B260')==='materialAudit',
    hiddenMaterial:this.canvas.dataset.t21B260HiddenMaterial||null,
    renderOnly:true,sourceAuthority:'25/17/26/0',
    artCertified:false,productionAuthorized:false
   },
   b261OriginalSourceDrawOrderAudit:{
    requested:new URL(location.href).searchParams.get('t21B261')==='sortAudit',
    renderOnly:true,sourceAuthority:'25/17/26/0',
    materialOverrides:0,layerOverrides:0,artCertified:false,
    productionAuthorized:false
   },
   b262SourceQaFocusAudit:{
    requested:new URL(location.href).searchParams.get('t21B262')==='qaFocusAudit',
    active:this.canvas.dataset.t21B262QaFocus==='ON',
    qaPanelHidden:this.panel.hidden,
    reopenTabVisible:!!this.b262QaReopenButton&&!this.b262QaReopenButton.hidden,
    source:'25/17/26/0',noGameRenderChanges:true,artCertified:false,
    productionAuthorized:false
   },
   b263RealInkProjectionAudit:{
    requested:new URL(location.href).searchParams.get('t21B263')==='paintProjection',
    nativeReadOnly:true,source:'25/17/26/0',
    occlusionCertified:false,artCertified:false,productionAuthorized:false
   },
   b264RealInkRayAudit:{
    requested:new URL(location.href).searchParams.get('t21B264')==='inkOpticalRays',
    source:'25/17/26/0',maxSourceRays:24,
    collisionAltered:false,inkAltered:false,
    original4v4Certified:false,artCertified:false,
    productionAuthorized:false
   },
   b258NativeCameraComposition:{
    requested:new URL(location.href).searchParams.get('t21B258')==='cameraStudy',
    profile:this.canvas.dataset.t21B258CameraProfile??'BASELINE',
    physicalRapierClippingRetained:true,productionAuthorized:false
   },
   b257SourceDepthAudit:{
    requested:new URL(location.href).searchParams.get('t21B257')==='depthAudit',
    readOnly:true,productionAuthorized:false
   },
   b256OpticalAperture:{
    requested:new URL(location.href).searchParams.get('t21B256')==='opticalAperture',
    enabled:this.canvas.dataset.t21B256OpticalAperture==='ON',
    renderOnly:true,sourceAuthority:'25/17/26/0',
    productionAuthorized:false
   },
   b268SourceActorComposition:{
    requested:new URL(location.href).searchParams.get('t21B268')==='actorComposition',
    variant:this.canvas.dataset.t21B268ActorComposition??'B248_ORIGINAL',
    existingActorsOnly:8,originalSource:'25/17/26/0',
    productionAuthorized:false,artAccepted:false
   },
   b255SourceActorStudy:{
    requested:new URL(location.href).searchParams.get('t21B255')==='actorStudy',
    presentation:this.canvas.dataset.t21B255ActorPresentation??'CAPSULE',
    researchOnly:true,sourceAuthority:'25/17/26/0',
    productionAuthorized:false
   },
   b253SourceUvLiveInk:{
    requested:new URL(location.href).searchParams.get('t21B253')==='liveInk',
    enabled:this.b253InkSafeVisualEnabled,
    registeredGameSolids:this.rawStage.solids.length,
    originalPaintSurfaces:this.rawStage.paintSurfaces.length,
    originalNavLinks:this.rawStage.navigationLinks?.length??0,
    textureReadabilityOnly:true,
    actorPlacementsRecovered:false,
    official4v4Certified:false,productionAuthorized:false
   },
   b30SourcePhysicalReadability:{
    mode:this.texturedF3l?.getReadabilityMode()??'UNAVAILABLE',
    active:!!this.texturedF3l?.root.enabled,
    originalSourceOnly:true,
    ...this.texturedF3l?.b30NonGameplayAuthority,
    originalPhysicsSolids:this.rawStage.solids.length,
    originalPaintSurfaces:this.rawStage.paintSurfaces.length,
    originalNavLinks:this.rawStage.navigationLinks?.length??0,
    certifiedOriginalScoreableSurfaces:0,
    physicalSourceRouteAuthorityUnchanged:true
   },
   texturedSourceF3l:{status:this.texturedF3lStatus,
    enabled:this.texturedF3l?.root.enabled??false,
    materialGroups:this.texturedF3l?.manifest.materials.length??0,
    verifiedTextures:this.texturedF3l?.gate.verifiedTextures??0,
    totalOriginalTriangles:this.texturedF3l?.manifest.totalTriangles??0,
    sourceUVOnly:true,physicsSolidsAdded:0,scoreableSurfacesAdded:0,
    instanceMatricesRecovered:false,productionAuthorized:false,
    sourceError:this.texturedF3lError},
   b400RegisteredSourceGrid:this.b400FinalOriginalGrid,
   b401NativeLiveSourceInk:this.b401LiveSourceInk.get(),
   b399NativeCameraClearance:{
    // Genuine renderer/actor spatial witness, not a simulated hit/splat.
    cameraOpticalWitness:(()=>{
     const actor=this.app.root.findByName('Player') as Entity|null;
     const eye=this.playerCameraEntity.getPosition();
     const face=this.playerCameraEntity.forward;
     const native=actor?.getPosition();
     if(!native)return {actorFound:false,actualNativePose:null};
     const dx=native.x-eye.x,dy=native.y-eye.y,dz=native.z-eye.z;
     const size=Math.hypot(face.x,face.y,face.z);
     const along=size>1e-6?
      (dx*face.x+dy*face.y+dz*face.z)/size:null;
     const lateral=along!==null?
      Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-along*along)):null;
     return {
      actorFound:true,realB248VisualInstalled:
       !!b248ExistingSourceActorVisual(actor!),
      actualNativePose:[native.x,native.y,native.z],
      realCameraEye:[eye.x,eye.y,eye.z],
      realCameraForward:[face.x,face.y,face.z],
      opticalAlongMeters:along,
      opticalLateralMeters:lateral,
      actualCpuPhase:this.matchState,
      realPointerLocked:document.pointerLockElement===this.canvas,
      actualOpticalDecision:b399ActorIntersectsCameraAim(
       eye,face,native,this.b399Hidden.has('PLAYER'),'PLAYER')
     };
    })(),
    optedIn:this.b399ClearSightEnabled,
    active:this.canvas.dataset.t21B399NativeAimClearance==='SOURCE_RENDER_ONLY',
    hiddenActors:[...this.b399Hidden].sort(),
    sourceOnly:true as const,renderOnly:true as const,
    playerNativePrimitiveDrawEnabled:
     (this.app.root.findByName('Player') as Entity|null)?.render?.enabled??null,
    playerNativeOutfitDrawEnabled:
     ((this.app.root.findByName('Player') as Entity|null)
      ?.findByName('B248:GEAR_VISUAL') as Entity|null)?.enabled??null,
    newActors:0 as const,newScoreable:0 as const,
    stage:'25/17/26/0' as const,productionAuthorized:false as const
   },
   sourceScoreablePromotions:0,sourceGeometryChanged:false,
   productionAuthorized:false,visualFreezeApproved:false,
   unrestricted4v4Certified:false,
   player:{position:[pos.x,pos.y,pos.z],mode:this.player.currentMode,
    hp:this.resources.currentHp,ink:this.stats.playerInk,
     inkRelation:this.player.currentInkRelation},
   sourceNativeFloorInkWitness:this.player.sourceNativeFloorInkWitness(),
   // B82: native 150-tick recovery counter, never a fabricated respawn event.
   humanRespawnTicksRemaining:this.resources.currentHp<=0?
    Math.max(0,150-this.respawnFrames):null,
   // B76: read-only native shot/refill witness for the human player HUD.
   // This is not an ink award, official Turf score or gameplay mutation.
   playerInkRecoveryState:this.stats.playerInkRecoveryState,
   inkDryFireAttempts:this.stats.inkDryFireAttempts,
   cpu:progress,humanCrowd:this.humanCrowd.snapshot,
   b129OriginalRaisedEdgeGuidance:b129Edge,
   b124OriginalRaisedRightLowFootprint:this.b112GroundEnabled?
    inspectB124ActualRaisedSourceBoundary({
     nativeTick:this.clock.tick,
     actualRapierBody:[pos.x,pos.y,pos.z]
    }):null,
   b120OriginalSourceBoundary:this.b112GroundEnabled?
    inspectB120OriginalFirstDropBoundary({
     nativeTick:this.clock.tick,
     actualRapierBody:[pos.x,pos.y,pos.z],
     side:pos.z>=0?'positive-z':'negative-z'
    }):null,
   b146OriginalLowerFootprint:b146Flat,
   b149ActualNativeHumanA1Contact:{...this.b149ActualContact},
   b112OriginalHumanGround:b146Foot?
    {...b146Foot,
     // B145: real character body-to-foot conversion, source-only QA.
     canonicalHumanFootOffsetMeters:
      PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters}:{
     enabled:false as const,reason:'OPT_IN_SOURCE_QA_ONLY' as const,
     sourceFloorHoleCertified:false as const,
     originalStageGeometryModified:false as const
    },
   b102OriginalA3Kcc:{
    ...this.b102OriginalA3Kcc,
    originalKccUnchanged:true,actorTeleportPerformed:false,
    productionAuthorized:false
   },
   b38HumanSub:{
    enabled:this.humanSubAvailable,
    input:'REAL_POINTER_LOCKED_KEY_F',
    weapon:subWeaponProfile(this.sourceWeaponKit(this.projectiles.currentPlayerWeapon.id).sub).displayName,
    throws:this.stats.playerSubThrows,
    explosions:this.stats.playerSubExplosions,
    activeOriginalPaintableSurfaces:this.rawStage.paintSurfaces.length,
    originalScoreableSurfaces:0,
    nativeSourcePhysicsOnly:true,officialTurfWinner:false,
    productionAuthorized:false
   },
   cpuKitQa:{enabled:this.cpuKitQaEnabled,artificialGaugeArms:this.cpuKitArtificialGaugeArms,
    artificialInkRefills:this.cpuKitArtificialGaugeArms,
    cpuSubUses:this.stats.cpuSubUses,cpuSpecialActivations:this.stats.cpuSpecialActivations,
    activeSubEffects:this.stats.cpuActiveSubs,
    activeSpecialEffects:this.stats.cpuActiveSpecialEffects,
    subProjectilesLaunched:this.stats.cpuSubProjectilesLaunched,
    subExplosions:this.stats.cpuSubExplosions,
    specialEffectsExecuted:this.stats.cpuSpecialEffectsExecuted,
    specialPaintRequestsEnqueued:this.stats.cpuSpecialPaintRequestsEnqueued,
    manualSubRequests:this.cpuKitManualSubQa,
    manualSpecialRequests:this.cpuKitManualSpecialQa,
    autonomousEncounterVerified:false,
    sourceOnly:true,scoreablePromotions:0,normalPlaySpecialsCertified:false},
   cpuContinuity:this.cpu.qaContinuitySnapshot(),
   get blockedSourceActionEvidence(){return app.cpu.blockedSourceActionSnapshot();},
   // Real 60Hz Recast proposals versus Rapier KCC decisions, read-only.
   get cpuSourceNativeGroundMotion(){return app.cpu.sourceGroundStepEvidenceSnapshot();},
   cpuPaintRequests:this.stats.cpuPaintRequests,
   cpuCombatHits:this.stats.cpuCombatHits,
   humanCpuDirectHits:this.stats.humanCpuDirectHits,
   humanCpuDirectSplats:this.stats.humanCpuDirectSplats,
   cpuSplats:this.stats.cpuSplats,
   cpuRespawns:this.stats.cpuRespawns,
   paintEventsPerSecond:this.stats.paintEventsPerSecond,
   cpuShots:this.stats.cpuShots,
   cpuSourceTurfShots:this.stats.cpuSourceTurfShots,
   cpuSourceTurfShotsByActor:this.cpu.qaTurfShotSnapshot(),
   b151AllyRealInkImpactEvidence:{
    ...this.b151AllyActualInk,
    source:'REAL_PAINT_COORDINATOR_A1_PROJECTILE_ONLY',
    originalScoreablePromotions:0,
    allActualImpactChangesNotNecessarilyFromB151NewAim:true
   },
   b152ExactAllyAimPaintProvenance:{
    qaOptIn:this.canvas.dataset.t21B150AllyInk==='SOURCE_ONLY_OPT_IN',
    acceptedSourceAimShotRequests:this.cpu.qaOriginalAllyInkShotRequests(),
    ...this.projectiles.qaOriginalAllyInkProjectilesSnapshot(),
    ...this.b152ProvenAllyAimInk,
    source:'A1_SOURCE_AIM_TO_PHYSICAL_PROJECTILE_TO_PAINT_EVENT',
    sourceTagDoesNotGrantInkOrMovementAuthority:true,
    scoreablePromotions:0,full4v4Certified:false
   },
   nativeWeaponGuidance:this.readNativeSourceWeaponGuidance(),
   nativeKccGrounded:this.stats.playerGrounded,
   b361NativePlayerWeapon:{
    id:this.projectiles.currentPlayerWeapon.id,
    displayName:this.projectiles.currentPlayerWeapon.displayName
   },
   // B381 read-only true player Rapier/weapon state, never a QA control.
   b381RealNativeDodge:{
    realWeapon:this.projectiles.currentPlayerWeapon.id,
    genuineDodgeStarts:this.stats.playerWeaponDodges,
    genuineRemainingCharges:this.stats.playerWeaponDodgeCharges,
    realLocomotion:this.stats.playerLocomotionState,
    realHorizontalSpeed:this.stats.playerSpeedMetersPerSecond,
    trueKccBody:[pos.x,pos.y,pos.z],
    artificialActorMoves:0 as const,
    officialScoreablePromotions:0 as const
   },
   b343OriginalSourceVolleyBudget:
     this.projectiles.b343OriginalSourceVolleyBudgetSnapshot(),
   // The shared real CPU/HUMAN projectile budget is not the B343-only
   // research benchmark. Pass explicit URL provenance to the recap.
   b343ExplicitShooterBenchmarkSelected:
     new URL(location.href).searchParams.get('t21W10B343')==='sourceVolleyAtomic',
    b384OpenLoadoutCircuit:this.b384Circuit&&this.b183DropPlayEnabled&&
      this.b203FullRound&&
      this.canvas.dataset.t21B192HumanCombat==='REAL_SOURCE_ONLY',
   b345SourceShooterOpening:this.projectiles.b345SourceShooterOpeningSnapshot(),
   get b346NativeShooterWitness(){return app.projectiles.b346NativeShooterWitnessSnapshot();},
   b348SourceShooterAccuracy:this.projectiles.b348SourceShooterAccuracySnapshot(),
   b351ActualHitCue:this.projectiles.b351ActualHitCueSnapshot(),
   get b367RealCpuLifecycleEvidence(){return {
    ...app.projectiles.b367RealCpuLifecycleEvidenceSnapshot(),
    ...(!app.f4ResearchMode&&!app.w10b14&&app.nativeLiveSourcePrestart?{
     roundOrigin:performance.timeOrigin,
     lifeTransitions:app.b367Timeline.nativeLifeTransitions()
    }:{}),
    ...(app.f4WholeCpuConnected?{
     f4LifeTransitions:app.b367Timeline.nativeF4LifeTransitions()
    }:{})
   };},
   // B474: actual native Crowd submit/suppress counts, never an AI route
   // permit or a replacement for the original Rapier physical foot.
   b474NativeSteeringEvidence:this.canvas.dataset.t21B474NativeSteering===
    'BOUNDED_REAL_SOURCE_GOAL_REISSUE'?
    this.cpu.b35NativeSourceRetargetSnapshot():null,
   b349ActualKccGrounded:this.stats.playerGrounded,
    b64SourceInkSweep:this.cpu.b64NativeSourceInkSweepSnapshot(),
   get b178SourceInkRecovery(){return app.cpu.b178SourceInkResourceSnapshot();},
   b180OriginalPatchAim:this.cpu.b180OriginalPatchAimSnapshot(),
   get b215RealBattleAimPacing(){return app.cpu.b215RealSourceBattlePaintPacingSnapshot();},
   get b216RealNativePaintBackfill(){return app.cpu.b216OriginalSourceBackfillSnapshot();},
   b217ActualLivePaintTempo:this.b217NativePaintTempo.snapshot(),
   b214SustainedBattleInk:{
    enabled:this.canvas.dataset.t21B214NativeBattleInk===
     'REAL_SOURCE_INK_ECONOMY',originalSourceOnly:true as const,
    syntheticAmmoAdded:0 as const,syntheticShotsAdded:0 as const,
    originalScoreable:0 as const,productionAuthorized:false as const},
   b181OriginalCombatSight:this.cpu.b181OriginalSourceCombatSightSnapshot(),
   b212RealMovingEnemyAim:this.cpu.b212OriginalPhysicalEnemyAimSnapshot(),
   b213ActualSourceCounterfire:this.cpu.b213SourceCounterfireSnapshot(),
   b183OriginalHumanDescent:{
    ...this.b183Drop.snapshot(),enabled:this.b183DropPlayEnabled,
    realNativeSourceOnly:true as const
   },
   b185RealOriginalLandingFootprintCue:this.b185LatestOriginalDropCue,
   b387RealRoundMilestones:this.b384Circuit?this.b387Round.snapshot():null,
   b186RealOriginalHumanCircuit:{
    ...this.b186Circuit.snapshot(),enabled:this.b183DropPlayEnabled,
    originalSourceOnly:true as const
   },
   b155OriginalSourceConnectivityReview:this.b155SourceConnectivityReview,
   b156OriginalUnderpassGapTriage:
    triageB156OriginalGaps(this.b155SourceConnectivityReview),
   b157OriginalBidirectionalSourceAudit:
    this.b157OriginalBidirectionalSourceAudit,
   b158OriginalSourceFaceRecastMatch:
    this.b158OriginalSourceFaceRecastMatch,
   b159OriginalFaceNavMeshProjection:
    this.b159OriginalFaceNavMeshProjection,
   b218OriginalFaceChainSeams:this.b218OriginalRouteFaceSeams,
   b219OriginalUnderpassBlockerTriage:this.b219OriginalSourceBlockerTriage,
   b220ActualNativeSourceSeamProbes:this.b220NativeSourceSeamProbes,
   b154NativeSevenCpuInk:{
    coordinatedMode:this.canvas.dataset.t21B154TeamCoverage===
     'SOURCE_ONLY_EXPERIMENT',
    byActor:Object.fromEntries(['A1','A2','A3','B1','B2','B3','B4'].map(id=>[
     id,{...(this.b154AcceptedCpuInk.get(id)??{
      stampEvents:0,changedCells:0,
      impactEvents:0,impactChangedCells:0,footChangedCells:0,
      originalImpactChangedEvents:0,originalImpactAlreadyOwnedEvents:0,
      originalImpactNoEligibleEvents:0,originalImpactOtherZeroEvents:0,
      originalImpactEligibleCells:0,originalImpactAlreadyOwnedCells:0
     })}
    ])),
    source:'REAL_PAINT_COORDINATOR_GAMEPLAY_INK_ACCEPTED_CHANGES',
    excludesUnexecutedCpuShotRequests:true,
    actualAcceptedSourceTurfShotRequests:
     this.cpu.qaTurfShotSnapshot(),
    teamAChangedCells:['A1','A2','A3'].reduce(
     (sum,id)=>sum+(this.b154AcceptedCpuInk.get(id)?.changedCells??0),0),
    teamBChangedCells:['B1','B2','B3','B4'].reduce(
     (sum,id)=>sum+(this.b154AcceptedCpuInk.get(id)?.changedCells??0),0),
    sourceOnly:true,originalScoreablePromotions:0,
    normalPreviewDefaultChanged:false,productionAuthorized:false
   },
   cpuProjectilePaintHits:this.stats.cpuProjectilePaintHits,
   cpuInkCellsChanged:this.stats.cpuInkCellsChanged,
   cpuImpactInkCellsChanged:this.stats.cpuImpactInkCellsChanged,
   shotsFired:this.stats.shotsFired,
   tick:this.clock.tick,paused:this.paused,
   matchState:this.matchState,timeRemainingSeconds:this.remainingSeconds,
   humanSplats:this.humanSplats,humanRespawns:this.humanRespawns,
   turfResult:'UNAVAILABLE_SOURCE_SCORE_MASK_NOT_AUTHORIZED' as const,
   stopReason:this.stopReason
  };
 }
 private readNativeSourceWeaponGuidance():string{
  return b380NativeWeaponGuidance({
   profile:this.projectiles.currentPlayerWeapon,
   sourceMatchState:this.matchState,nativeStopped:Boolean(this.stopReason),
   hp:this.resources.currentHp,
   actualRespawnTicksRemaining:this.resources.currentHp<=0?
    Math.max(0,150-this.respawnFrames):null,
   actualDodgeCharges:this.stats.playerWeaponDodgeCharges,
   actualChargePercent:this.stats.playerWeaponChargePercent,
   currentMode:this.player.currentMode,canShoot:this.player.canShoot,
   actualInkRemaining:this.stats.playerInk,
   actualInkRelation:this.player.currentInkRelation,
   actualInkRecoveryState:this.stats.playerInkRecoveryState,
   realSubEnabled:this.humanSubAvailable,
   realSubName:subWeaponProfile(this.sourceWeaponKit(
    this.projectiles.currentPlayerWeapon.id).sub).displayName,
   realSubInkCost:subWeaponProfile(this.sourceWeaponKit(
    this.projectiles.currentPlayerWeapon.id).sub).inkCost
  });
 }
 private refresh(){
  this.refreshB36PlayFocus();
  // A paused, unlocked or failed source session still updates the practice
  // card immediately instead of leaving stale RUNNING text on screen.
  this.refreshB25PaintRun();
  const livePlayerPresentation=this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe&&
   this.matchState==='PLAYING'&&!this.paused&&!this.stopReason&&
   document.pointerLockElement===this.canvas&&
   this.panel.parentElement?.dataset.t21B245Presentation==='PLAYER'&&
   this.panel.parentElement?.dataset.t21B245Inspect!=='true'&&
   this.canvas.dataset.t21B262QaFocus!=='ON';
  // Lazy diagnostic fields are read only if a synchronous presentation consumer needs them.
  // Never retain this internal view or return it through the public snapshot API.
  const state=livePlayerPresentation?this.readPresentationSnapshot():this.snapshot();
  // The legacy research guide runs real path/ray audits; keep it available
  // in Inspect, not over the provisional player's regular battle HUD.
  const f4PlayerView=this.f4ProvisionalTurfEnabled&&
   this.panel.parentElement?.dataset.t21B245Presentation==='PLAYER'&&
   this.panel.parentElement?.dataset.t21B245Inspect!=='true'&&
   this.canvas.dataset.t21B262QaFocus!=='ON';
  if(this.f4ReturnCoach&&f4PlayerView){
   try{this.refreshF4FrontApproach();}
   catch{this.f4ReturnCoach.hidden=true;delete this.f4ReturnCoach.dataset.f4FrontStatus;}
  }else if(this.f4ReturnCoach){
   delete this.f4ReturnCoach.dataset.f4FrontStatus;
   // A read-only route hint is never allowed to SAFE STOP a real game.
   try{this.refreshF4ReturnCoach();}
   catch{
    this.f4ReturnCoach.hidden=this.matchState!=='PLAYING'||this.paused||!!this.stopReason;
    this.f4ReturnCoach.textContent=
     'F4 ORIGINAL RETURN · GUIDE UNAVAILABLE\nManual physics unchanged';
    this.f4ReturnCoach.dataset.t21F4ReturnState='AUDIT_UNAVAILABLE';
   }
  }
  // During real play the research panel is hidden; keep its diagnostics
  // available on the next visible refresh, without repeated hidden DOM writes.
  const updateResearchPanel=!livePlayerPresentation||!this.panel.hidden;
  const b157Map=updateResearchPanel?this.panel.querySelector<HTMLElement>(
   '#t21-f3-b157-original-map'):null;
  if(b157Map&&b157Map.dataset.nativeReadOnlyMapReady!=='true'){
   b157Map.innerHTML=renderB157OriginalUnderpassPointMap(
    this.b155SourceConnectivityReview,
    this.b157OriginalBidirectionalSourceAudit);
   b157Map.dataset.nativeReadOnlyMapReady='true';
  }
  const b155Panel=updateResearchPanel?this.panel.querySelector<HTMLElement>(
   '#t21-f3-b155-source-routes'):null;
  if(b155Panel){
   const audit=state.b155OriginalSourceConnectivityReview;
   const triage=state.b156OriginalUnderpassGapTriage;
   b155Panel.textContent=
    'F4 ORIGINAL · Recast '+audit.mustReachRecastPaths+
    '/6 normal paths · underpass ±Z: '+
    (triage.bothSidesNativeRecastStoppedShort?
     'both forward paths STOP ~32m short':'forward paths HELD')+
    ' · reverse '+state.b157OriginalBidirectionalSourceAudit.sides.map(
     x=>(x.side==='POSITIVE_Z'?'+Z':'-Z')+':'+
     (x.reverseRecastEndpointReached?'RECAST REACHED':'NOT REACHED')
    ).join('/')+
    ' · exact original face nearest '+
    state.b158OriginalSourceFaceRecastMatch.comparisons
     .filter(x=>x.terminal==='FORWARD')
     .map(x=>x.side+':'+x.originalTriangleSpatialDistanceMeters.toFixed(1)+'m')
     .join(' / ')+
    ' · B159 source centroid near Recast '+state.b159OriginalFaceNavMeshProjection
     .components.reduce((n,x)=>n+x.nearNavMeshSamples035m,0)+
    '/42, real registered rays '+
    state.b159OriginalFaceNavMeshProjection.components
     .reduce((n,x)=>n+x.rayHitRegisteredOriginalSolidCount,0)+
    '/42 (not source membership) · B218 largest original face seams '+
    state.b218OriginalFaceChainSeams.widestBySide.map(x=>
     x.side+':'+x.meters.toFixed(2)+'m').join('/')+
    ' (not physical) · B219 first investigate '+
    (state.b219OriginalUnderpassBlockerTriage.firstCandidateToInspect?.from??'NONE')+
    ' → '+
    (state.b219OriginalUnderpassBlockerTriage.firstCandidateToInspect?.to??'NONE')+
    ' / '+
    (state.b219OriginalUnderpassBlockerTriage.firstCandidateToInspect?.diagnosis??'UNRESOLVED')+
    ' · B220 original centroids native '+
    (state.b220ActualNativeSourceSeamProbes.firstPrioritySeam?.nativeRecast.credibleOriginalSourceEndpoints?'REACHED':'BLOCKED')+
    ' / Rapier '+
    (state.b220ActualNativeSourceSeamProbes.firstPrioritySeam?.bothOriginalEndpointsRapierSupported?'BOTH':'MISSING')+
    ' · CI #691 failed · 4v4 HOLD';
   b155Panel.dataset.t21B155StageAuthority=audit.stage;
   b155Panel.dataset.t21B155UnderpassAuthorized='false';
   b155Panel.dataset.t21B155RealKccRouteCertified='false';
  }
  if(state.b112OriginalHumanGround.enabled){
   const ground=state.b112OriginalHumanGround;
   const line=updateResearchPanel?this.panel.querySelector<HTMLElement>('#t21-f3-b113-floor-state'):null;
   if(line){
    line.textContent='KCC grounded '+ground.genuineKccGrounded+
     ' · original solid '+(ground.lastOriginalSourceHitId??'NONE')+
     ' · suspect descents '+ground.suspicionCount+
     ' · native tick '+(ground.lastNativeTick??'N/A');
    line.dataset.realSuspicionCount=String(ground.suspicionCount);
   }
   if(this.b113FloorWarning){
    const isPlayer=document.querySelector<HTMLElement>('#ui-root')?.
     dataset.t21B245Presentation==='PLAYER';
    const p1Warning=!!this.p1LowerEdgeRisk&&
     state.matchState==='PLAYING'&&!state.paused&&!state.stopReason;
    const localCue=this.p1LiveLocalRampCue;
    const localVisible=!!localCue&&localCue.state!=='OFF'&&
     state.matchState==='PLAYING'&&!state.paused&&!state.stopReason;
    const visible=p1Warning||localVisible||b388VisibleNativeDescentWarning({
     source12Kit:this.b384Circuit,playerView:isPlayer,
     playing:state.matchState==='PLAYING',paused:state.paused,
     tick:state.tick,kccGrounded:ground.genuineKccGrounded,
     originalSupport:ground.lastOriginalSourceHitId,
     unsupportedTicks:ground.currentUnsupportedNativeTicks,
     recordedSuspicions:ground.suspicionCount,
     lastDetectionTick:ground.suspicions.at(-1)?.detectedNativeTick??null
    })&&!this.survey.snapshot().active&&this.galleryIndex<0;
    this.b113FloorWarning.textContent=p1Warning?
     'REGISTERED LOWER LANDING EDGE · '+
      this.p1LowerEdgeRisk!.distance+
      'm TO BOUNDARY · NO VERIFIED FLOOR 1.5m AHEAD · STOP W'+
      (localVisible?'\n'+localCue!.text:''):
     localVisible?localCue!.text:
     isPlayer&&this.b384Circuit?
     'UNVERIFIED NATIVE DESCENT · ORIGINAL FLOOR HOLE NOT CERTIFIED':
     'POSSIBLE UNSUPPORTED DESCENT · Esc → SAVE FLOOR TRACE (QA)';
    this.b113FloorWarning.hidden=!visible;
    this.b113FloorWarning.style.display=visible?'block':'none';
    this.b113FloorWarning.style.whiteSpace='pre-line';
    this.b113FloorWarning.style.borderColor=p1Warning?'#ffc07f':
     localVisible?'#69e4ce':'#ffc07f';
    this.b113FloorWarning.dataset.t21P1RealLocalRampCue=localCue?.state??'OFF';
    this.b113FloorWarning.dataset.originalFloorHoleCertified='false';
   }
  }
  // Only genuine already-advanced Rapier/Crowd/GameInk state is sampled.
  // Observe BEFORE the real TIME_UP end panel is made clickable.
  this.b62NativeEvidence.observe(state);
  const completedSourceEvidence=this.b62NativeEvidence.report();
  this.b58SessionBoard.finish.dataset.t21B62NativeEvidenceReady=
   completedSourceEvidence?'REAL_180S_READY':'NOT_READY';
  const p=state.cpu;
  if(this.b141RealAllyIndicator){
   const info=describeB141RealOriginalAlly(state,
    PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters);
   const visible=info.code!=='OFF'&&state.matchState!=='TIME_UP'&&
    !this.survey.snapshot().active&&this.galleryIndex<0;
   this.b141RealAllyIndicator.hidden=!visible;
   this.b141RealAllyIndicator.style.display=visible?'block':'none';
   const order=this.traffic.b471ReadOnlyAllyCoverageOrder();
   const cEnabled=this.canvas.dataset.t21B471RealPlayerAllyOrder===
    'SOURCE_COOP_C_KEY';
   const b484=this.canvas.dataset.t21B483RealFrontlineAlly===
    'REAL_SOURCE_A1_PLAYER_C_KEY'?
    this.traffic.b484RealOriginalA1OrderProgress():null;
   const realFeedback=this.canvas.dataset.t21B483RealFrontlineAlly===
    'REAL_SOURCE_A1_PLAYER_C_KEY'?
    b483OriginalAllyCommandFeedback({
     status:order.status,sourceDecision:order.sourceDecision,
     repeatReady:order.b485RepeatReady,nativeTick:state.tick,
     lastRealKeyTick:order.b485LastRealB441KeyTick,
     genuineKeyRequests:order.genuineKeyRequests
    }):null;
   const realCommand=b484?
    '\nA1 C ORDER '+b484.currentOrderKeyRequest+' · '+
    b484.finalCommandStatus+
    (b484.currentOrderClosestPhysicalGoalDistanceXZ===null?
     ' · original goal pending / HOLD':
     ' · this order closest '+
      b484.currentOrderClosestPhysicalGoalDistanceXZ.toFixed(2)+'m')+
    ' · verified arrivals total '+b484.originalB471VerifiedArrivals+
    ' · route not certified':'';
   const practiceTimedOutWithLiveMatch=
    this.canvas.dataset.t21B483RealFrontlineAlly===
     'REAL_SOURCE_A1_PLAYER_C_KEY'&&
    this.b25Run.snapshot().practiceVariant==='CLASSIC'&&
    this.b25Run.snapshot().status==='TIME_UP'&&
    state.matchState==='PLAYING';
   const isHumanPlayerView=document.querySelector<HTMLElement>('#ui-root')?.
    dataset.t21B245Presentation==='PLAYER';
   const fullAllyQaText=info.text+
    (cEnabled?'\nC：A1に原作未塗装床を移動指示 · '+order.status+
     (order.b485RepeatReady?' · Cで安全な再指示':
      order.status==='MOVING'?' · 移動中の上書き禁止':''):'')+
    realCommand+
    (realFeedback?'\n'+realFeedback.line:'')+
    (order.approvedOriginalNeighborhoodInkGoals>0?
     '\nA1 VERIFIED ORIGINAL NEARBY INK GOALS '+
      order.approvedOriginalNeighborhoodInkGoals+
      ' · ROUTE APPROVAL ONLY · UNSCORED':'')+
    (practiceTimedOutWithLiveMatch?
     '\n60s PRACTICE TIME UP · 180s SOURCE MATCH CONTINUES · C WHEN SAFE':'');
   this.b141RealAllyIndicator.textContent=isHumanPlayerView?
    b141PlayerAllyHudLine(info,cEnabled,order.status,
     realFeedback?.canRepeatNow??false):fullAllyQaText;
   this.b141RealAllyIndicator.style.whiteSpace='pre-line';
   this.b141RealAllyIndicator.dataset.t21B471RealPlayerOrder=
    order.status;
   this.b141RealAllyIndicator.dataset.t21B471NativeDecision=
    order.sourceDecision;
   this.b141RealAllyIndicator.dataset.t21B471RepeatEnabled=
    String(realFeedback?.canRepeatNow??false);
   this.b141RealAllyIndicator.dataset.t21B471OriginalNeighborhoodApprovals=
    String(order.approvedOriginalNeighborhoodInkGoals);
   this.b141RealAllyIndicator.dataset.t21B471RealNativeGoalRequests=
    String(order.actualNativeGoalRequests);
   this.b141RealAllyIndicator.dataset.t21B471ActualOriginalArrivals=
    String(order.actualOriginalArrivals);
   this.b141RealAllyIndicator.dataset.t21B141State=info.code;
   this.b141RealAllyIndicator.dataset.t21B141CertifiedRoute='false';
  }
  // B167 native physical enemy feet + actual registered stage-ray cover.
  // Camera look is observation only: no retargeting or auto-aim.
  this.camera.getAimDirection(this.aim);
  const playerSightMode=document.querySelector<HTMLElement>('#ui-root')?.
   dataset.t21B245Presentation==='PLAYER';
  const sightCamera=playerSightMode?this.playerCameraEntity.camera:null;
  const playerView=sightCamera?(()=>{
   const origin=this.playerCameraEntity.getPosition();
   const bounds=this.canvas.getBoundingClientRect();
   return {
    origin:[origin.x,origin.y,origin.z] as const,
    onScreen:(point:readonly [number,number,number])=>{
     const target=new Vec3(...point);
     return f4AimMarkerVisible(sightCamera.worldToScreen(target),
      sightCamera.viewMatrix.transformPoint(target).z,bounds.width,bounds.height);
    }
   };
  })():undefined;
  const cue=sourceB167EnemyCombatCue({
   playerForwardSight:playerSightMode,playerView,
   f4OriginalTerrainResearch:this.f4ResearchMode&&this.f4OriginalCorridorsPresent,
   nativeTick:state.tick,sourceStage:[state.originalSourceSolids,
    state.originalPaintSurfaces,state.originalSourceNavigationLinks??-1,0],
   matchState:state.matchState,paused:state.paused,stopReason:state.stopReason,
   human:{body:state.player.position,grounded:this.stats.playerGrounded,
    alive:state.player.hp>0},
   aim:[this.aim.x,this.aim.y,this.aim.z],cpu:state.cpu.cpu,
   stageRayBlocked:(from,to)=>!!this.physics.castStageSegment(
    new Vec3(...from),new Vec3(...to),'ink-projectile')
  });
  // PLAYER gets genuine forward stage sight only, never omniscient CPU HP.
  // QA keeps original F8 physical actor identity and cover diagnostics.
  const presentedCue=playerSightMode?b167PlayerVisibleEnemyCue(cue):cue;
  this.b167CombatNotice.hidden=!presentedCue||
   this.survey.snapshot().active||this.galleryIndex>=0;
  if(presentedCue&&cue){
   this.b167CombatNotice.textContent=presentedCue.label;
   this.b167CombatNotice.dataset.t21B167ContactState=cue.state;
   this.b167CombatNotice.dataset.t21B167Actor=
    playerSightMode?'REDACTED':cue.actorId;
   this.b167CombatNotice.dataset.t21B167NativeTick=String(cue.nativeTick);
   this.b167CombatNotice.dataset.t21B167PhysicalRayOnly='true';
   this.b167CombatNotice.dataset.t21B167CertifiedShot='false';
   this.b167CombatNotice.style.borderColor=cue.state==='STAGE_RAY_CLEAR'?
    'rgba(103,235,212,.68)':'rgba(255,159,195,.56)';
  }else{
   this.b167CombatNotice.dataset.t21B167ContactState='OFF';
   this.b167CombatNotice.dataset.t21B167Actor='NONE';
   this.b167CombatNotice.textContent='';
  }
  if(this.b368EnemyFrontierHud){
   const frontier=b368RealNativeEnemyFrontier({
    enabled:this.canvas.dataset.t21B192HumanCombat==='REAL_SOURCE_ONLY',
    stage:[state.originalSourceSolids,state.originalPaintSurfaces,
     state.originalSourceNavigationLinks??-1,state.sourceScoreablePromotions],
    nativeTick:state.tick,matchState:state.matchState,
    paused:state.paused,stopReason:state.stopReason,
    productionAuthorized:state.productionAuthorized,
    unrestricted4v4Certified:state.unrestricted4v4Certified,
    humanBody:state.player.position,humanHp:state.player.hp,
    humanGrounded:this.stats.playerGrounded,
    humanOriginalSupportId:
     'lastOriginalSourceHitId' in state.b112OriginalHumanGround?
      state.b112OriginalHumanGround.lastOriginalSourceHitId:null,
    cpu:state.cpu.cpu,
    stageRayBlocked:(from,to)=>!!this.physics.castStageSegment(
     new Vec3(...from),new Vec3(...to),'ink-projectile')
   });
   const n=this.b368EnemyFrontierHud;
   const qaMode=document.querySelector<HTMLElement>('#ui-root')?.
    dataset.t21B245Presentation==='QA';
   // The unrevealed B-team feet are QA evidence, not PLAYER radar data.
   n.hidden=!frontier||!qaMode||
    this.survey.snapshot().active||this.galleryIndex>=0;
   n.dataset.nativeTick=String(qaMode?(frontier?.nativeTick??-1):-1);
   n.dataset.nearestCpuId=qaMode?(frontier?.nearestId??'NONE'):'REDACTED';
   n.dataset.nativeHorizontalMeters=String(
    qaMode?(frontier?.horizontalMeters??-1):-1);
   n.dataset.nativeOriginalFootId=qaMode?
    (frontier?.sourceHumanSupportId??'NONE'):'REDACTED';
   n.dataset.nativeStageRayBlocked=String(qaMode?
    (frontier?.originalStageRayBlocked??'UNVERIFIED'):'UNVERIFIED');
   n.dataset.cpuPhysicalCount=String(
    qaMode?(frontier?.measuredEnemies.length??0):0);
   if(qaMode&&frontier){
    if(n.textContent!==frontier.label)n.textContent=frontier.label;
   }else if(n.textContent)n.textContent='';
  }
  // Actual view target and original Rapier/paintable line from the HUMAN
  // muzzle. No target correction, autolock, gameplay write or hit claim.
  const aimActive=this.b203FullRound&&
   state.originalSourceSolids===25&&state.originalPaintSurfaces===17&&
   state.originalSourceNavigationLinks===26&&
   state.sourceScoreablePromotions===0&&
   state.matchState==='PLAYING'&&!state.paused&&!state.stopReason&&
   state.player.hp>0&&document.pointerLockElement===this.canvas&&
   !this.survey.snapshot().active&&this.galleryIndex<0;
  this.b243AimLineNotice.hidden=true;
  if(aimActive){
   const lineDir=this.camera.getAimDirection(new Vec3());
   const muzzle=this.player.getMuzzlePosition(lineDir,new Vec3());
   const cameraTarget=this.camera.getAimTarget(new Vec3());
   const f4Contact=this.physics.hasF4WholeResearchTrimesh;
   // Include the coincident target face in the muzzle segment despite the
   // two Rapier ray casts rounding their endpoints independently.
   if(f4Contact)
    cameraTarget.add(cameraTarget.clone().sub(muzzle).normalize().mulScalar(.005));
   let paintHit:ReturnType<PaintSurface['intersectSegment']>=null;
   const registeredSolid=this.physics.castStageSegment(
    muzzle,cameraTarget,'ink-projectile');
   if(f4Contact){
    paintHit=this.physics.f4PaintAtStageHit(registeredSolid,this.f4PhysicalPaintSurfaces);
   }else{
    for(const surface of this.b45SourceSurfaces){
     const hit=surface.intersectSegment(muzzle,cameraTarget);
     if(hit&&sourceRegisteredPaintHitActive(surface,hit)&&
        (!paintHit||hit.distance<paintHit.distance))paintHit=hit;
    }
   }
   const paintFirst=!!paintHit&&(!registeredSolid||
    paintHit.distance<=registeredSolid.distance+
     GAME_CONFIG.worldInteraction.paintSurfacePriorityEpsilonMeters);
   const kind:'SOURCE_PAINT'|'SOURCE_SOLID'|'NO_REGISTERED_HIT'=
    paintFirst?'SOURCE_PAINT':registeredSolid?
    'SOURCE_SOLID':'NO_REGISTERED_HIT';
   const distance=paintFirst?paintHit!.distance:
    registeredSolid?.distance??null;
   const line=sourceF3RealAimLineCue({
    stage:[state.originalSourceSolids,state.originalPaintSurfaces,
     state.originalSourceNavigationLinks??-1,state.sourceScoreablePromotions],
    nativeTick:state.tick,matchState:state.matchState,paused:state.paused,
    stopReason:state.stopReason,pointerLocked:true,
    hitKind:kind,rayDistanceMeters:distance
   });
   // B481: actual owner of the EXISTING 17-floor raster under this
   // exact physical muzzle line. No AI targeting, ink event or score.
   const actualOwner=paintFirst&&paintHit?
    this.ink.sampleWorld(paintHit.worldPoint,.20,SurfaceFlags.Paintable,
     SurfaceFlags.Scoreable):null;
   const surface=actualOwner?.surface;
   const cellX=surface&&actualOwner?
    Math.min(surface.widthCells-1,Math.max(0,
     Math.floor(actualOwner.u/surface.cellSize))):-1;
   const cellY=surface&&actualOwner?
    Math.min(surface.heightCells-1,Math.max(0,
     Math.floor(actualOwner.v/surface.cellSize))):-1;
   const b481=b481ActualSourcePaintOpportunity({
    selected:this.canvas.dataset.t21B475RealFrontlineReady===
     'ACTUAL_SOURCE_CLASSIC_PREARM',
    playerView:document.querySelector<HTMLElement>('#ui-root')?.
     dataset.t21B245Presentation==='PLAYER',
    stage:[state.originalSourceSolids,state.originalPaintSurfaces,
     state.originalSourceNavigationLinks??-1,state.sourceScoreablePromotions],
    nativeTick:state.tick,matchState:state.matchState,paused:state.paused,
    pointerLocked:document.pointerLockElement===this.canvas,
    stopReason:state.stopReason,playerHp:state.player.hp,
    paintRayFirst:paintFirst,raySurfaceId:paintHit?.surface.id??null,
    ownerSurfaceId:surface?.id??null,surfaceScoreable:surface?.isScoreable??false,
    surfaceFlags:actualOwner?.flags??0,
    cellActive:surface&&cellX>=0&&cellY>=0?
     surface.isCellActive(cellX,cellY):false,
    observedOwner:actualOwner?.owner??null
   });
   this.b243AimLineNotice.dataset.t21B481OriginalOwner=b481?.owner??'OFF';
   this.b243AimLineNotice.dataset.t21B481NativeTick=
    String(b481?.nativeTick??-1);
   this.b243AimLineNotice.dataset.t21B481AimingNotImpact='true';
   this.b243AimLineNotice.dataset.t21B481OfficialWinner='NONE';
   const centerCpu=b364RealSourceCrosshair({
    stage:[state.originalSourceSolids,state.originalPaintSurfaces,
     state.originalSourceNavigationLinks??-1,state.sourceScoreablePromotions],
    nativeTick:state.tick,matchState:state.matchState,
    paused:state.paused,stopReason:state.stopReason,
    playerView:document.querySelector<HTMLElement>('#ui-root')?.dataset.t21B245Presentation==='PLAYER',
    pointerLocked:document.pointerLockElement===this.canvas,
    playerHp:state.player.hp,weaponId:this.projectiles.currentPlayerWeapon.id,
    sourceCombatSelected:this.canvas.dataset.t21B192HumanCombat==='REAL_SOURCE_ONLY',
    productionAuthorized:state.productionAuthorized,
    unrestricted4v4Certified:state.unrestricted4v4Certified,
    actual:this.camera.sourceCombatAimSnapshot(),
    cpu:state.cpu.cpu
   });
   this.b243AimLineNotice.dataset.t21B364Mode=
    centerCpu?.state??'NO_EXACT_CPU_AIM';
   this.b243AimLineNotice.dataset.t21B364CpuId=centerCpu?.id??'NONE';
   this.b243AimLineNotice.dataset.t21B364RealHp=
    String(centerCpu?.realHp??-1);
   this.b243AimLineNotice.dataset.t21B364GameplayWrites='0';
   this.b243AimLineNotice.dataset.t21B364ShotHitCertified='false';
   if(line){
    this.b243AimLineNotice.hidden=false;
    this.b243AimLineNotice.dataset.t21B243AimLineKind=line.kind;
    this.b243AimLineNotice.dataset.t21B243ActualTick=String(state.tick);
    const tint=centerCpu?
     (centerCpu.guarded?'#ffd48c':'#99ffe0'):(b481?.tint??line.tint);
    this.b243AimLineNotice.style.color=tint;
    const caption=this.b243AimLineNotice.querySelector<HTMLElement>(
     '#t21-f3-b243-source-aim-caption')!;
    caption.textContent=centerCpu?centerCpu.text:
     b481?b481.label:line.label+' · NO HIT CLAIM';
    caption.style.borderColor=tint;
   }
  }else{
   this.b243AimLineNotice.dataset.t21B481OriginalOwner='OFF';
   this.b243AimLineNotice.dataset.t21B481NativeTick='-1';
   this.b243AimLineNotice.dataset.t21B481AimingNotImpact='true';
   this.b243AimLineNotice.dataset.t21B481OfficialWinner='NONE';
   this.b243AimLineNotice.dataset.t21B243AimLineKind='OFF';
   this.b243AimLineNotice.dataset.t21B364Mode='NO_EXACT_CPU_AIM';
   this.b243AimLineNotice.dataset.t21B364CpuId='NONE';
   this.b243AimLineNotice.dataset.t21B364RealHp='-1';
   this.b243AimLineNotice.dataset.t21B364GameplayWrites='0';
   this.b243AimLineNotice.dataset.t21B364ShotHitCertified='false';
  }
  // B211 reads only actual 60Hz CPU/HUMAN life state, never source authority.
  const nativeB211Roster=b211RealNativeRoster({
   selected:this.canvas.dataset.t21B192HumanCombat==='REAL_SOURCE_ONLY',
   tick:state.tick,stage:[state.originalSourceSolids,
    state.originalPaintSurfaces,state.originalSourceNavigationLinks??-1,
    state.sourceScoreablePromotions],
   matchState:state.matchState,paused:state.paused,stopReason:state.stopReason,
   humanHp:state.player.hp,humanDirectHits:state.humanCpuDirectHits,
   humanDirectSplats:state.humanCpuDirectSplats,
   cpuSplats:state.cpuSplats,cpuRespawns:this.stats.cpuRespawns,
   cpu:state.cpu.cpu
  });
  const sourceOverlayHidden=this.survey.snapshot().active||this.galleryIndex>=0;
  this.b211Roster?.render(nativeB211Roster,sourceOverlayHidden);
  this.b286CompactTeam?.render(nativeB211Roster,sourceOverlayHidden);
  if(this.b367CombatNotice){
   // DISPLAY ONLY: life transitions were already captured on actual 60Hz.
   const event=this.b367Timeline.currentNotice(
    state.tick,state.matchState==='PLAYING',
    state.paused||!!state.stopReason);
   const visible=!!event&&!sourceOverlayHidden&&
    document.querySelector<HTMLElement>('#ui-root')?.dataset.t21B245Presentation==='PLAYER';
   this.b367CombatNotice.hidden=!visible;
   this.b367CombatNotice.dataset.t21B367State=event?.state??'NO_REAL_CPU_HIT';
   this.b367CombatNotice.dataset.t21B367Actor=event?.actorId??'NONE';
   this.b367CombatNotice.dataset.t21B367NativeTick=
    String(event?.actualNativeTick??-1);
   this.b367CombatNotice.dataset.t21B367GameWrites='0';
   if(event){
    if(this.b367CombatNotice.textContent!==event.description)
     this.b367CombatNotice.textContent=event.description;
    this.b367CombatNotice.style.borderColor=
     event.state==='ACTUAL_CPU_SPLAT'?'#78f5b0':'#5a9b9b';
   }
  }
  if(this.radarVisible)this.radar.render(state);
  this.practiceHud.render(state);
  // Existing small practice line, no new floating HUD. Live B415 stages
  // only from real native shots, original OWN ink and true tank recovery.
  const b415Status=this.practiceHud.root.querySelector<HTMLElement>(
   '#t21-f3-hud-practice');
  if(b415Status){
   const show=b415CanonicalOriginalRoundEnabled({
    canonicalMode:sourceCanonicalPlayableMode(location.href),
    fullRound:this.b203FullRound,
    source:[state.originalSourceSolids,state.originalPaintSurfaces,
     state.originalSourceNavigationLinks??-1,state.sourceScoreablePromotions],
    matchState:state.matchState,paused:state.paused,
    stopped:Boolean(state.stopReason),
    officialWinner:state.b25SourcePaintRun.officialWinner
   })&&this.b415InkLoop!==null&&this.b415InkLoop.stage!=='HOLD'&&
    this.b415InkLoop.last.tick<=state.tick;
   const stage=show?this.b415InkLoop!.stage:null;
   b415Status.dataset.t21B415CanonicalNativeStage=stage??'OFF';
   b415Status.dataset.t21B415NativeTick=show?
    String(this.b415InkLoop!.last.tick):'-1';
   b415Status.dataset.t21B415SourceScoreable='0';
   b415Status.dataset.t21B415OfficialTurfScore='false';
   if(stage)b415Status.textContent=
    b415ReadableInstruction(stage)+' · UNSCORED · NO OFFICIAL RESULT';
  }
  this.b129EdgeCoach.render(state.b129OriginalRaisedEdgeGuidance,
   this.survey.snapshot().active||this.galleryIndex>=0);
  this.b58SessionBoard.render(state);
  const f4UiRoot=document.querySelector<HTMLElement>('#ui-root');
  if(this.f4ProvisionalTurfEnabled&&f4UiRoot&&this.compactF4Hud){
   const kitSummary=(profile:ReturnType<typeof weaponProfile>)=>{
    const sub=subWeaponProfile(this.sourceWeaponKit(profile.id).sub);
    return {weapon:profile.displayName,classLabel:profile.classLabel,
     sub:sub.displayName,subCost:sub.inkCost,special:f4SpecialName(profile.id)};
   };
   this.f4PlayerPresentation??=installF4PlayerPresentation(
    this.practiceHud.root,this.b58SessionBoard.finish,f4UiRoot,()=>{
     if(!this.f4ProvisionalTurfEnabled||this.f4SpecialProbe||!this.f4WholeCpuConnected||
        !(this.matchState==='TIME_UP'||this.matchState==='PLAYING'&&this.paused))return null;
     return {nativeTick:this.clock.tick,matchState:this.matchState,remainingSeconds:this.remainingSeconds,
      mode:'F4_PROVISIONAL_TURF',roundTick:this.roundClock.tick,stopped:!!this.stopReason,
      stopReason:this.stopReason,weapon:this.projectiles.currentPlayerWeapon.id,
      human:{body:this.player.getPosition().toArray(),hp:this.resources.currentHp,grounded:this.stats.playerGrounded,
       directHits:this.stats.humanCpuDirectHits,directSplats:this.stats.humanCpuDirectSplats,
       attributedSplats:this.cpu.f4HumanSplatSummary(),
       deathCount:this.humanSplats,respawnCount:this.humanRespawns,
       lifePairs:this.f4HumanLifePairs.map(p=>({...p})),pendingDeathTick:this.f4HumanDeathTick},
      traffic:this.traffic.f4WholeMotionEvidence(),
      cpuLifecycle:{actors:this.traffic.nativeCpuLifecycleFrames(),
       splats:this.stats.cpuSplats,respawns:this.stats.cpuRespawns,
       transitions:this.b367Timeline.nativeF4LifeTransitions()},
      combatRoster:this.cpu.f4CombatSummary(this.projectiles.currentPlayerWeapon.id),
      projectedPaintM2ByActor:this.f4MatchPaint.read(),
      closingLeadGainM2ByActor:this.f4MatchPaint.readClosingLead(),
      combatTotals:{cpuShots:this.stats.cpuShots,cpuCombatHits:this.stats.cpuCombatHits,
       humanShots:this.stats.shotsFired},
      projectile:this.projectiles.f4ActualEnemyProjectileEvidence(),aim:this.cpu.f4AimEvidenceSnapshot(),
      floorRegistration:this.canvas.dataset.t21F4ProvisionalFloors??'NOT_REGISTERED',
      floorPaint:f4FloorPaintEvidence(this.f4PhysicalPaintSurfaces),
      floorContact:this.player.sourceNativeFloorInkWitness(),
      humanPlay:this.readF4HumanPlay(),
      score:this.ink.readF4ProvisionalTurf(),turfTimeline:this.f4TurfTimeline.read()};
    },id=>this.replayF4WithAnotherWeapon(id),id=>{
     const allowed=WEAPON_ORDER.find(weapon=>weapon===id);
     return allowed?kitSummary(weaponProfile(allowed,true)):null;
    });
   const f4Weapon=this.projectiles.currentPlayerWeapon;
   this.f4PlayerPresentation.render({
    roster:nativeB211Roster,
    teamColors:{a:GAME_CONFIG.visual.teamA,b:GAME_CONFIG.visual.teamB},
    kit:kitSummary(f4Weapon),
    score:this.ink.readF4ProvisionalTurf(),matchState:state.matchState,
    paused:state.paused,stopped:!!state.stopReason,remainingSeconds:state.timeRemainingSeconds,
    pointerLockState:this.canvas.dataset.t21F4PointerLockRequest??null,
    replayWeaponId:this.f4FinishedWeaponReplayHref(f4Weapon.id)?f4Weapon.id:undefined,
    matchSummary:state.matchState==='TIME_UP'?{
     directHits:state.humanCpuDirectHits,directSplats:state.humanCpuDirectSplats,
     attributedSplats:this.cpu.f4HumanSplatSummary(),
     combatRoster:this.cpu.f4CombatSummary(f4Weapon.id),
     projectedPaintM2ByActor:this.f4MatchPaint.read(),
     closingLeadGainM2ByActor:this.f4MatchPaint.readClosingLead(),
     turfTimeline:this.f4TurfTimeline.read(),
     deaths:state.humanSplats,respawns:state.humanRespawns,
     changedCells:state.b23HumanInkFeedback.humanChangedCells
    }:null,
    playerView:f4UiRoot.dataset.t21B245Presentation==='PLAYER'&&
     f4UiRoot.dataset.t21B245Inspect!=='true'&&this.canvas.dataset.t21B262QaFocus!=='ON'&&
     !this.survey.snapshot().active&&this.galleryIndex<0&&
     !new URLSearchParams(location.search).has('t21QaInput')
   });
  }else if(this.f4PlayerPresentation){
   this.f4PlayerPresentation.dispose();this.f4PlayerPresentation=null;
  }
  if(this.b205RoundClock){
   // Read at most every 180 REAL native ticks, no synthetic match clock.
   const b401=this.b401LiveSourceInk.observe(
    this.b45SourceSurfaces,[
     state.originalSourceSolids,state.originalPaintSurfaces,
     state.originalSourceNavigationLinks??-1,state.sourceScoreablePromotions
    ],state.tick,state.matchState,this.b203FullRound,this.f4ProvisionalTurfEnabled&&!this.f4SpecialProbe);
   this.b205RoundClock.dataset.t21B401SourceStatus=b401.status;
   this.b205RoundClock.dataset.t21B401SampleNativeTick=String(b401.sampleNativeTick);
   this.b205RoundClock.dataset.t21B401RegisteredCells=String(b401.totalActiveCells);
   this.b205RoundClock.dataset.t21B401TeamACells=String(b401.teamA);
   this.b205RoundClock.dataset.t21B401TeamBCells=String(b401.teamB);
   this.b205RoundClock.dataset.t21B401NeutralCells=String(b401.neutral);
   this.b205RoundClock.dataset.t21B401OfficialWinner='NONE';
   this.sourcePracticeInkBalance.render(b401,[
    state.originalSourceSolids,state.originalPaintSurfaces,
    state.originalSourceNavigationLinks??-1,state.sourceScoreablePromotions
   ],state.matchState,!!state.stopReason);
   // B217 only observes B207 player's existing native counters. No
   // fake increment, paint-to-shot attribution or official Turf scoring.
   // Only measure actual PLAYING native simulation. The original
   // STAGING countdown is not a five-second player activity window.
   if(this.b211Roster&&state.matchState==='STAGING')
    this.b217NativePaintTempo.reset();
   const b217=this.b211Roster&&state.matchState==='PLAYING'&&
    !state.paused&&!state.stopReason?
    this.b217NativePaintTempo.observe({
      tick:state.tick,cpuSourceShots:state.cpuSourceTurfShots,
      cpuImpactPaintChanges:state.cpuImpactInkCellsChanged,
      humanShots:state.shotsFired,
      sourceScoreable:state.sourceScoreablePromotions
    }):this.b217NativePaintTempo.snapshot();
   const remaining=Math.ceil(state.timeRemainingSeconds);
   const clock=String(Math.floor(remaining/60)).padStart(2,'0')+':'+
    String(remaining%60).padStart(2,'0');
   const phase=state.stopReason?'SAFE_STOP':
    state.matchState==='TIME_UP'?'COMPLETE':
    state.paused?'PAUSED':state.matchState;
   const cleared=state.b25SourcePaintRun.status==='CLEAR';
   // Reuse the existing full-round readout. A genuine fail-closed
   // exception must show its ACTUAL native reason and tick to the human,
   // not merely "SAFE STOP" with an unchanged 3:00 clock. No new HUD,
   // position/physics rescue, synthetic evidence or normal-play overhead.
   const actualStop=state.stopReason?
    'NATIVE STOP · TICK '+state.tick+' · '+
    state.stopReason.slice(0,160)+'\n':'';
   const provisionalLabel=this.f4ProvisionalTurfEnabled?
    f4ProvisionalTurfLabel(this.ink.readF4ProvisionalTurf())||'暫定得点準備':'';
   this.b205RoundClock.textContent=(provisionalLabel?'F4 RESEARCH · '+provisionalLabel+'\n':
    'FULL SOURCE ROUND · UNSCORED\n')+
    clock+' · '+phase+'\n'+actualStop+
    (cleared&&phase==='PLAYING'?'A1 CLEAR · KEEP PLAYING\n':'')+
    'HP '+Math.round(state.player.hp)+' · INK '+Math.round(state.player.ink)+
    ' · CPU ACTIVE '+state.cpu.cpu.filter(b=>b.lifeState==='ACTIVE').length+'/7'+
    ' · LOWER REJOIN '+state.cpu.physicalRejoins.length+'/7'+
    ' · SPLATTED '+state.cpu.cpu.filter(b=>b.lifeState==='SPLATTED').length+
    ' · RETURN PENDING '+state.cpu.sourcePatrol.respawnPendingCpuIds.length+'\n'+
    b380NativeWeaponGuidance({
     profile:this.projectiles.currentPlayerWeapon,
     sourceMatchState:this.matchState,
     nativeStopped:Boolean(state.stopReason),
     hp:state.player.hp,
     actualRespawnTicksRemaining:state.humanRespawnTicksRemaining,
     actualDodgeCharges:this.stats.playerWeaponDodgeCharges,
     actualChargePercent:this.stats.playerWeaponChargePercent,
     currentMode:this.player.currentMode,
     canShoot:this.player.canShoot,
     actualInkRemaining:this.stats.playerInk,
     realSubEnabled:this.humanSubAvailable,
     realSubName:subWeaponProfile(this.sourceWeaponKit(
      this.projectiles.currentPlayerWeapon.id).sub).displayName,
     realSubInkCost:subWeaponProfile(this.sourceWeaponKit(
      this.projectiles.currentPlayerWeapon.id).sub).inkCost
    })+'\n'+
    'AIM SENS '+this.camera.sourcePracticeViewSnapshot().
     sourceAimSensitivityMultiplier.toFixed(2)+'x · [ / ] TO ADJUST\n'+
    'HUMAN INK '+state.b23HumanInkFeedback.humanChangedCells+
    ' · CPU INK '+state.cpuImpactInkCellsChanged+'\n'+
    'SPLATS '+state.humanSplats+' / '+state.cpuSplats+
    ' · RESPAWNS '+state.humanRespawns+'\n'+
    (this.b211Roster?
      'SOURCE CPU SHOTS '+state.cpuSourceTurfShots+'\n'+
      (b217?'CPU ACTIVITY · LAST '+(b217.nativeTicks/60).toFixed(1)+
       's: '+b217.genuineCpuSourceShots+' SHOTS / '+
       b217.actualCpuChangedPaintCells+' REAL INK CELLS\n':
       'CPU ACTIVITY · WAITING FOR 5s REAL NATIVE SAMPLE\n')+
      'ENEMY SIGHT '+state.b181OriginalCombatSight.visibleEnemySelections+
      ' · DIRECT HITS '+state.humanCpuDirectHits+'\n':'')+
    b401SourceHudLine(b401)+
    'NO OFFICIAL WINNER';
   this.b205RoundClock.style.whiteSpace='pre-line';
   this.b205RoundClock.dataset.t21B205NativePhase=phase;
   if(this.b211Roster){
    this.b205RoundClock.dataset.t21B217RealSourceOnly='true';
    this.b205RoundClock.dataset.t21B217SourceCpuShots=
     String(state.cpuSourceTurfShots);
    this.b205RoundClock.dataset.t21B217CpuRealPaintCells=
     String(state.cpuImpactInkCellsChanged);
    this.b205RoundClock.dataset.t21B217LatestWindowTick=
     String(b217?.toTick??-1);
    this.b205RoundClock.dataset.t21B217OfficialWinner='NONE';
   }
   this.b205RoundClock.dataset.t21B205RealClock=clock;
   this.b205RoundClock.dataset.t21B205MissionClear=String(cleared);
   this.b205RoundClock.dataset.t21B205HumanInk=
    String(state.b23HumanInkFeedback.humanChangedCells);
  }
  this.b160CpuInkActivityView.render(
   state.b154NativeSevenCpuInk,state.matchState,Boolean(state.stopReason));
  this.b160CpuInkActivityView.live.hidden=
   this.survey.snapshot().active||this.galleryIndex>=0;
  if(state.matchState==='TIME_UP')
   this.b70OwnerComparison?.render();
  if(state.matchState==='TIME_UP'){
   // Once per ACTUAL stopped 180s round. Read original ownerGrid,
   // not official Turf score or inferred area, without affecting simulation.
   if(!this.b400FinalOriginalGrid){
    this.b400FinalOriginalGrid=b400RealOriginalSourceGridRecap(
     this.b45SourceSurfaces,b400Real180SourceEndGate({
      fullRound:this.b203FullRound,matchState:state.matchState,
      timeRemainingSeconds:state.timeRemainingSeconds,
      nativeTick:state.tick,stopReason:state.stopReason
     }),[
      this.rawStage.solids.length,this.rawStage.paintSurfaces.length,
      this.rawStage.navigationLinks?.length??0,0
     ]);
    this.b58SessionBoard.setSourceGridRecap(this.b400FinalOriginalGrid);
   }
   const completed=this.b62NativeEvidence.report();
   if(completed)this.b58SessionBoard.setPaintTempo(
    sourceCpuInkTempo(completed.timeline));
  }
  this.b58SessionBoard.root.hidden=
   this.survey.snapshot().active||this.galleryIndex>=0;
  this.obstructionNotice.hidden=!(
   state.cameraSourcePractice.geometryClipped&&
   state.cameraSourcePractice.cameraDistanceMeters<2);
  this.obstructionNotice.style.display=
   this.survey.snapshot().active||this.galleryIndex>=0?'none':'';
  this.practiceHud.root.style.display=
   this.survey.snapshot().active||this.galleryIndex>=0?'none':'';
  if(updateResearchPanel)this.status.textContent=[
   'HUMAN · '+state.player.mode+
    '  HP '+Math.round(state.player.hp)+
    '  INK '+Math.round(state.player.ink),
   'SESSION · '+state.matchState+' · '+Math.ceil(state.timeRemainingSeconds)+'s'+
    ' · NO TURF WINNER',
   'HUMAN SPLATS '+state.humanSplats+' / RESPAWNS '+state.humanRespawns,
   'CPU · '+p.physicalRejoins.length+'/7 source drop + recovery',
   'ACTUAL CPU FOOT · '+state.cpuContinuity.suspectedStallCount+
    ' suspected stalls (>5s, goal >1.5m) / peak '+
    state.cpuContinuity.longestStallSeconds.toFixed(1)+'s · QA ONLY',
   state.cpuContinuity.suspectedStallCount>0
    ?'STALLED CPU · '+state.cpuContinuity.actors
      .filter(a=>a.suspectedNavigationStall)
      .map(a=>a.id+':'+a.stationarySeconds.toFixed(1)+'s/'+
        a.actualTravelMeters.toFixed(1)+'m actual').join(' · ')
    :'',
   'Traffic · '+(p.freeCombatEnabled?'SOURCE-LOCAL PATROL':'SAFE STAGED DESCENT'),
   'F4 SOURCE CONNECTIVITY · Recast '+
    state.b155OriginalSourceConnectivityReview.mustReachRecastPaths+
    '/6 endpoints · underpass ±Z '+
    state.b156OriginalUnderpassGapTriage.sides.map(x=>
     x.side+':'+x.recastClassification+
     ' '+(x.remainingNativeEndpointErrorMeters?.toFixed(1)??'N/A')+
     'm').join(' · ')+
    ' · B157 reverse '+state.b157OriginalBidirectionalSourceAudit.sides.map(
     x=>x.side+':'+x.routeDiagnosis).join(' · ')+
    ' · B158 nearest CI688 source faces '+
     state.b158OriginalSourceFaceRecastMatch.comparisons.map(x=>
      x.id+':'+x.originalRouteComponentId+' '+
      x.originalTriangleSpatialDistanceMeters.toFixed(2)+'m').join(' · ')+
    ' · B159 original 42-source-face 3D Recast projections '+
     state.b159OriginalFaceNavMeshProjection.components.map(x=>
      x.id+':'+x.nearNavMeshSamples035m+'/'+x.originalFaceCount+
      ' near').join(' · ')+
    ' · CI691 failed: 4v4 HOLD',
   'B27 SOURCE MOTION · '+(state.b27KineticSourceView.enabled?'ON':'QA BASELINE')+
    ' / real foot '+state.b27KineticSourceView.nativeGroundSpeedMetersPerSecond+
    'm/s / visual FOV '+state.b27KineticSourceView.fieldOfViewDegrees+
    '° · NO MOVEMENT CHANGE',
   'B25 SOURCE PAINT RUN · '+state.b25SourcePaintRun.status+
    ' / '+state.b25SourcePaintRun.humanChangedImpactCells+
    ' human cells / '+state.b25SourcePaintRun.realGroundedTravelMeters+
    'm genuine grounded · NOT TURF',
   'B23 HUMAN INK · '+state.b23HumanInkFeedback.humanChangedImpactCount+
    ' real changed contacts / '+state.b23HumanInkFeedback.humanChangedCells+
    ' changed cells · UNSCORED',
   'B39 BOMB INK · '+state.b39HumanBombInk.humanBombStampEvents+
    ' original-surface stamps / '+state.b39HumanBombInk.humanBombChangedEvents+
    ' real changed events / '+state.b39HumanBombInk.humanBombChangedCells+
    ' changed cells · UNSCORED',
   'F3 INK ATLAS · '+(state.sourceGpuAtlasStatus.cameraEnabled?'ACTIVE':'IDLE')+
    ' / brush frames '+state.sourceGpuAtlasStatus.brushRenderFrames+
    ' / idle frames '+state.sourceGpuAtlasStatus.idlePostRenderFrames+
    ' / persistent RT; source-only optimization',
   state.b20CpuPhaseProfile.enabled?
    'B20 CPU PROFILE · '+Object.entries(state.b20CpuPhaseProfile.phases)
     .map(([name,p])=>name+' '+p.averageMs.toFixed(1)+'ms').join(' · '):'',
   'REAL FRAME CALLBACK · p50/p95/p99 '+
    [state.sourceFrameQuality.p50Ms,state.sourceFrameQuality.p95Ms,
     state.sourceFrameQuality.p99Ms].map(v=>v===null?'N/A':v.toFixed(1)).join('/')+
    ' ms / '+state.sourceFrameQuality.sampleCount+' frames · NOT GPU TIME',
   '60Hz CLOCK · ticks/frame '+state.sourceFrameQuality.simulationTicksLastFrame+
    ' / dropped '+state.sourceFrameQuality.accumulatedDroppedSimulationSeconds.toFixed(3)+'s',
   'INPUT→SHOT · '+(state.sourceFrameQuality.nativePointerToFirstAcceptedShotMs===null
     ?'not sampled':state.sourceFrameQuality.nativePointerToFirstAcceptedShotMs.toFixed(1)+'ms')+
    ' · event to accepted simulation shot (not display latency)',
   'CAMERA · Q shoulder '+state.cameraSourcePractice.shoulderSide+
    ' / distance '+state.cameraSourcePractice.cameraDistanceMeters.toFixed(1)+
    'm / source-only obstruction guard'+
    ' · RADAR '+(state.radarVisible?'ON':'OFF')+' (M)',
   state.cpuKitQa.enabled
    ?'CPU KITS QA · real effects ON / artificial gauge arms '+
      state.cpuKitQa.artificialGaugeArms+
      ' / subs '+state.cpuKitQa.cpuSubUses+
      ' / specials '+state.cpuKitQa.cpuSpecialActivations+
      ' / effects '+state.cpuKitQa.specialEffectsExecuted+
      ' / manual '+(state.cpuKitQa.manualSubRequests+state.cpuKitQa.manualSpecialRequests)+
      ' · 0 scoreable surfaces':'',
   'SOURCE PATROL · '+p.sourcePatrol.realGoalRequests+' goals / '+
    p.sourcePatrol.travelMeters.toFixed(1)+'m · '+p.sourcePatrol.auditedTargets+' audited',
   'F3G WHOLE SOURCE · '+this.wholeSourceStatus+
    (this.wholeSourceStatus==='READY'?' / '+
     this.wholeSourceTriangles+' original triangles':'')+
    ' · NO WALK / INK / NAV',
   'B30 SOURCE CUTAWAY · '+state.b30SourcePhysicalReadability.mode+
    ' / Y: original UV ↔ see-through optical source · NO NEW FOOTPATH',
   'B29 ORIGINAL STATIC STAGE · '+state.b29VerifiedSourcePresentation.selected+
    ' · pinned UV only / no original actor placements',
   'B28 ORIGINAL ARCHITECTURE · '+state.b28OriginalSourceMassing.mode+
    ' / '+(state.b28OriginalSourceMassing.visible?'VISIBLE':'OFF')+
    ' · Shift+H: source massing / hologram · UNSCORED',
   'F3H SOURCE VIEW · '+this.sourceVisualMode+
    ' / whole-scene optical-only (H to compare)',
   this.sourceCoverage?'F3H SOURCE COVERAGE · '+
    this.sourceCoverage.staticObjectCount+' static objects | '+
    'Z+/center/Z- '+Object.values(this.sourceCoverage.regionTriangles).join('/')+
    ' triangles | unplaced actor faces '+this.sourceCoverage.unplacedFldObjFaceCount+
    ' · NO ACTOR PLACEMENT':'',
   this.environmentManifest?'F3I SOURCE BACKDROP · '+
    this.environmentManifest.backgroundTriangleCount+' source triangles ('+
    (this.environmentRoot?.enabled?'VISIBLE':'OFF')+') · OBJ SPACE / NOT REGISTERED':'' ,
   this.environmentManifest?'F3J UNPLACED SOURCE ASSETS · '+
    this.environmentManifest.actorObjectCount+' source objects in '+
    (this.environmentManifest.macroFamilyCount??'?')+
    ' families · NO PLACEMENT MATRICES':'' ,
   this.environmentManifest?.macroAssetFamilies?.length?
    'F3J PRIORITY ORIGINAL FAMILIES · '+
    this.environmentManifest.macroAssetFamilies.slice(0,4)
     .map(x=>x.family+'('+x.sourceMeshVariants+' meshes)').join(' · '):'',
   this.environmentError?'F3I SOURCE ERROR · '+this.environmentError:'',
   this.galleryIndex>=0&&this.familyGallery?'F3K ORIGINAL MESH ['+
    (this.galleryIndex+1)+'/'+this.familyGallery.manifest.components.length+'] · '+
    this.familyGallery.manifest.components[this.galleryIndex]!.family+
    ' · NORMALIZED DISPLAY / NOT WORLD POSITION':'',
   this.galleryError?'F3K SOURCE ERROR · '+this.galleryError:'',
   this.texturedF3lStatus!=='OFF'?'F3L UV ALBEDO · '+
    this.texturedF3lStatus+' / '+(this.texturedF3lActive?'TEXTURED':'FLAT')+
    ' (T) · optical-only / NO collision':'',
   'F3F SOURCE ONLY · 8 original underpass pieces (NOT walkable)'+
    ' · unresolved gap '+state.originalSourceStudy.unresolvedUnderpassOriginalGapMeters.toFixed(2)+'m',
   'F3F SOURCE SHAPE · '+state.originalSourceStudy.sourceComponents+
    ' components / '+state.originalSourceStudy.originalTriangles+
    ' real triangles · NO GAME COLLISION',
   'Original optical structures · '+state.originalSourceOpticalStructures+
    ' (non-colliding) | triangles '+state.originalSourceOpticalTriangles,
   'Real drops · '+p.physicalFirstDrops.length+
    ' | original links '+p.originalSourceLinksUsed,
   'CPU paint '+state.cpuPaintRequests+' · CPU hits '+state.cpuCombatHits+
    ' · CPU splats '+state.cpuSplats,
   'REAL CPU TURF FIRE · '+state.cpuSourceTurfShots+
    ' source-floor shots / '+state.cpuProjectilePaintHits+
    ' physical paint impacts (QA only)',
   'REAL CPU INK · '+state.cpuImpactInkCellsChanged+
    ' impact-recolored cells / '+state.cpuInkCellsChanged+
    ' all CPU-recolored cells · 0 scoreable',
   'B154 ACTUAL CPU PAINT · '+Object.entries(state.b154NativeSevenCpuInk.byActor)
    .map(([id,v])=>id+':'+v.changedCells+' cells').join(' · ')+
    ' / TEAM A '+state.b154NativeSevenCpuInk.teamAChangedCells+
    ' vs B '+state.b154NativeSevenCpuInk.teamBChangedCells+
    ' · UNSCORED',
   'TURF SHOTS BY ACTOR · '+Object.entries(state.cpuSourceTurfShotsByActor)
    .map(([id,shots])=>id+':'+shots).join(' · '),
   'Shots '+state.shotsFired+' | CPU shots '+state.cpuShots+
    ' | paint/s '+state.paintEventsPerSecond.toFixed(1),
   state.b112OriginalHumanGround.enabled?
    'B112 REAL SOURCE RAP FOOT · grounded '+
     state.b112OriginalHumanGround.genuineKccGrounded+
     ' / source hit '+(state.b112OriginalHumanGround.lastOriginalSourceHitId??'NONE')+
     ' / suspected unsupported descents '+
     state.b112OriginalHumanGround.suspicionCount+
     ' · NOT PROVEN FLOOR HOLES':'',
   'HUMAN avoidance · '+(state.humanCrowd.active?'NATIVE 8TH CROWD':'AIRBORNE / UNVERIFIED')+
    ' · anchors '+state.humanCrowd.attaches,
   'CPU state · '+p.cpu.map(b=>b.id+':'+
    (b.rejoined?'LOWER':b.mobilityState==='GROUND'?'UPPER':b.mobilityState)).join(' '),
   'Tick '+state.tick+' · '+(state.paused?'PAUSED':'RUNNING'),
   state.stopReason?'SAFE STOP: '+state.stopReason:''
  ].filter(Boolean).join('\n');
  const button=this.panel.querySelector('#t21-f3-pause') as HTMLButtonElement;
  const buttonText=this.paused?'Resume (P)':'Pause (P)';
  if(button.textContent!==buttonText)button.textContent=buttonText;
 }
}
