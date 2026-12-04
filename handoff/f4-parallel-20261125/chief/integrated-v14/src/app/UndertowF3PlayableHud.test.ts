import {b356NativeSourceImpactCueEnabled} from './B356RealSourceReticle';
import {describe,expect,it} from 'vitest';
import {nativeSourceRoundActionWindow,nativeSourceCpuCanStartActionsBeforeTickEnd} from './NativeSourceRoundActionWindow';
import {eligibleB378SourcePracticeWeapon} from './B378SourcePracticeWeaponSelection';
import {applyB379NativePlayerWeaponMobility} from './B379NativePlayerWeaponMobility';
import {b380NativeWeaponGuidance} from './B380NativePlayerWeaponGuide';
import {b382NativeSourceUserSubEnabled} from './B382NativeSourceUserSubGate';
import {b384SourceCircuitHref,b384SourceCircuitSelected} from './B384SourceCircuit';
import {b389NativeNewRoundHref,b389NativeBootWeapon} from './B389NativeSourceRoundReplay';
import {sourceSessionSummary,type SourceSessionMetrics} from './UndertowF3SourceSessionBoard';
import {weaponKit,subWeaponProfile} from '../weapons/WeaponKitCatalog';
import {weaponProfile} from '../weapons/WeaponCatalog';
import {WEAPON_ORDER} from '../weapons/WeaponCatalog';
import {b371RealSourceMissionCue,type B371SourceMissionFrame} from './B371RealSourceMissionCue';
import {b361GenuineShooterLine,formatF3PlayableHud,b290SourcePlayerHudPhase,b338SourceRoundGuide,b465SourceRoundKeyHelp,genuineF3DirectHitVisible,sourceF3RealAimLineCue,sourceFullHudRefreshDue,sourceNativeLiveClockLabel,type F3PlayableHudState}
 from './UndertowF3PlayableHud';

describe('real SOURCE TIME_UP full-HUD work budget',()=>{
 it('refreshes immediately on genuine round phase changes, including TIME_UP',()=>{
  expect(sourceFullHudRefreshDue('PLAYING','STAGING',5)).toBe(true);
  expect(sourceFullHudRefreshDue('TIME_UP','PLAYING',5)).toBe(true);
  expect(sourceFullHudRefreshDue('STAGING','TIME_UP',5)).toBe(true);
 });
 it('does not rebuild the whole frozen 180s result every render frame',()=>{
  const everyFrame=Array.from({length:720},(_,i)=>
   sourceFullHudRefreshDue('TIME_UP','TIME_UP',i));
  expect(everyFrame.filter(Boolean).length).toBe(60);
  expect(everyFrame[0]).toBe(true);
  expect(everyFrame[11]).toBe(false);
  expect(everyFrame[12]).toBe(true);
  expect(everyFrame[719]).toBe(false);
 });
 it('keeps the same active/source staging cadence and no score authority',()=>{
  for(const phase of ['STAGING','PLAYING']){
   expect(Array.from({length:24},(_,i)=>
    sourceFullHudRefreshDue(phase,phase,i)).filter(Boolean).length)
     .toBe(2);
  }
 });
});

describe('SOURCE genuine native 60Hz on-screen countdown',()=>{
 const actual={nativeTick:1350,remainingSeconds:157.1,phase:'PLAYING',
  paused:false,stopReason:null} as const;
 it('matches the genuine 180s clock without any frame-rate extrapolation',()=>{
  expect(sourceNativeLiveClockLabel(actual)).toBe('2:38');
  expect(sourceNativeLiveClockLabel({...actual,remainingSeconds:180})).toBe('3:00');
  expect(sourceNativeLiveClockLabel({...actual,remainingSeconds:60})).toBe('1:00');
  expect(sourceNativeLiveClockLabel({...actual,remainingSeconds:59.999})).toBe('1:00');
  expect(sourceNativeLiveClockLabel({...actual,remainingSeconds:.001})).toBe('0:01');
 });
 it('suppresses bogus clock advances outside certified live SOURCE play',()=>{
  for(const changes of [
   {phase:'STAGING'},{phase:'TIME_UP'},{paused:true},
   {stopReason:'ORIGINAL_FLOOR_HOLD'},{nativeTick:0},{nativeTick:1.5},
   {remainingSeconds:0},{remainingSeconds:-1},{remainingSeconds:181},
   {remainingSeconds:NaN},{remainingSeconds:Infinity},{remainingSeconds:undefined}
  ])expect(sourceNativeLiveClockLabel({...actual,...changes})).toBeNull();
 });
});

function state():F3PlayableHudState{
 return {
  player:{hp:100,ink:100},
  matchState:'STAGING',timeRemainingSeconds:180,
  cpu:{physicalRejoins:[],freeCombatEnabled:false},
  shotsFired:0,cpuSourceTurfShots:0,cpuSplats:0,humanSplats:0,
  sourceScoreablePromotions:0,productionAuthorized:false,
  paused:false,stopReason:null
 };
}
describe('W10-B17 non-scoring source practice HUD',()=>{
 it('shows 3-minute staging but cannot invent a Turf result',()=>{
  const a=formatF3PlayableHud(state());
  expect(a).toMatchObject({clock:'3:00',hp:100,ink:100,
   sessionState:'SOURCE STAGING',cpuRecovered:0,
   scoring:'UNSCORED / NO OFFICIAL RESULT',
   productionAuthorized:false,originalCrossTeamContactCertified:false});
 });
 it('exposes genuine source-local patrol and measured HP/ink',()=>{
  const s=state();
  s.player.hp=23.6;s.player.ink=63.4;
  s.cpu.physicalRejoins=['A1','A2','A3','B1','B2','B3','B4'];
  s.cpu.freeCombatEnabled=true;
  s.matchState='PLAYING';s.timeRemainingSeconds=153.3;
  s.shotsFired=12;s.cpuSourceTurfShots=87;
  const a=formatF3PlayableHud(s);
  expect(a).toMatchObject({clock:'2:34',hp:24,ink:63,
   cpuRecovered:7,sourceState:'SOURCE-LOCAL PATROL',
   sessionState:'SOURCE PRACTICE',humanShots:12,cpuTurfShots:87});
 });
 it('B82 reports real 60Hz splat time without claiming official combat',()=>{
  const s=state();s.matchState='PLAYING';s.player.hp=0;
  s.humanRespawnTicksRemaining=149;
  expect(formatF3PlayableHud(s)).toMatchObject({
   lifeState:'SPLATTED',respawnSeconds:2.5,
   scoring:'UNSCORED / NO OFFICIAL RESULT',
   originalCrossTeamContactCertified:false});
  s.humanRespawnTicksRemaining=6;
  expect(formatF3PlayableHud(s).respawnSeconds).toBe(.1);
  s.humanRespawnTicksRemaining=151;
  expect(formatF3PlayableHud(s).respawnSeconds).toBeNull();
  s.player.hp=100;s.humanRespawnTicksRemaining=30;
  expect(formatF3PlayableHud(s)).toMatchObject({
   lifeState:'ACTIVE',respawnSeconds:null});
 });
 it('B84 uses only native original ink relation and actual HP danger',()=>{
  const s=state();
  s.matchState='PLAYING';s.player.hp=95;
  s.player.inkRelation='ENEMY';
  s.originalSourceSolids=25;s.originalPaintSurfaces=17;
  s.originalSourceNavigationLinks=26;s.unrestricted4v4Certified=false;
  expect(formatF3PlayableHud(s).hazard).toBe('ENEMY_INK');
  s.player.hp=34.2;
  expect(formatF3PlayableHud(s).hazard).toBe('CRITICAL_ENEMY_INK');
  s.player.inkRelation='OWN';
  expect(formatF3PlayableHud(s).hazard).toBe('LOW_HP');
  s.player.hp=60;
  expect(formatF3PlayableHud(s).hazard).toBe('NONE');
  s.player.inkRelation='ENEMY';s.originalPaintSurfaces=18;
  expect(formatF3PlayableHud(s).hazard).toBe('NONE');
  s.originalPaintSurfaces=17;s.unrestricted4v4Certified=true;
  expect(formatF3PlayableHud(s).hazard).toBe('NONE');
  s.unrestricted4v4Certified=false;s.paused=true;
  expect(formatF3PlayableHud(s).hazard).toBe('NONE');
  s.paused=false;s.player.hp=0;
  expect(formatF3PlayableHud(s).hazard).toBe('NONE');
 });
 it('B87 verifies human direct CPU hit counters only on original source',()=>{
  const s=state();
  s.originalSourceSolids=25;s.originalPaintSurfaces=17;
  s.originalSourceNavigationLinks=26;s.unrestricted4v4Certified=false;
  s.humanCpuDirectHits=3;
  expect(formatF3PlayableHud(s).realHumanCpuDirectHits).toBe(3);
  s.humanCpuDirectHits=-1;
  expect(formatF3PlayableHud(s).realHumanCpuDirectHits).toBeNull();
  s.humanCpuDirectHits=4;s.originalSourceNavigationLinks=25;
  expect(formatF3PlayableHud(s).realHumanCpuDirectHits).toBeNull();
  s.originalSourceNavigationLinks=26;s.unrestricted4v4Certified=true;
  expect(formatF3PlayableHud(s).realHumanCpuDirectHits).toBeNull();
 });
 it('B88 requires authentic direct damage and original source for CPU splat',()=>{
  const s=state();s.originalSourceSolids=25;s.originalPaintSurfaces=17;
  s.originalSourceNavigationLinks=26;s.unrestricted4v4Certified=false;
  s.humanCpuDirectHits=3;s.humanCpuDirectSplats=1;
  expect(formatF3PlayableHud(s).realHumanCpuDirectSplats).toBe(1);
  s.humanCpuDirectSplats=4;
  expect(formatF3PlayableHud(s).realHumanCpuDirectSplats).toBeNull();
  s.humanCpuDirectSplats=1;s.originalSourceSolids=24;
  expect(formatF3PlayableHud(s).realHumanCpuDirectSplats).toBeNull();
 });
 it('time-up never claims a 4v4 result; safe stop is explicit',()=>{
  const s=state();
  s.matchState='TIME_UP';s.timeRemainingSeconds=0;
  expect(formatF3PlayableHud(s)).toMatchObject({
   clock:'0:00',sessionState:'TIME COMPLETE — NO WINNER'});
  s.stopReason='SOURCE_COLLISION_HOLD';
  expect(formatF3PlayableHud(s).sessionState).toBe('SAFE STOP');
 });
 it('clamps invalid vitals; rejects scoring and production promotion',()=>{
  const s=state();
  s.player.hp=-50;s.player.ink=Infinity;
  expect(formatF3PlayableHud(s)).toMatchObject({hp:0,ink:0});
  s.sourceScoreablePromotions=1;
  expect(()=>formatF3PlayableHud(s)).toThrow('T21_W10B17_HUD_MUST_NEVER_CERTIFY_TURF_SCORE');
  s.sourceScoreablePromotions=0;s.productionAuthorized=true;
  expect(()=>formatF3PlayableHud(s)).toThrow('T21_W10B17_HUD_MUST_NEVER_CERTIFY_TURF_SCORE');
 });
});

describe('W10-B136 genuine native direct hit and splat marker timing',()=>{
 const base={sourceTrusted:true,nativeTick:190,
  realHitCount:1,nativeMarkerUntil:238,
  matchState:'STAGING' as 'STAGING'|'PLAYING'|'TIME_UP',
  paused:false,stopReason:null as string|null};
 it('restores real B15 staging QA hit/splat without manufacturing hits',()=>{
  expect(genuineF3DirectHitVisible(base)).toBe(true);
  expect(genuineF3DirectHitVisible({...base,matchState:'PLAYING'})).toBe(true);
  expect(genuineF3DirectHitVisible({...base,realHitCount:0,
   nativeMarkerUntil:-1})).toBe(false);
  expect(genuineF3DirectHitVisible({...base,realHitCount:null})).toBe(false);
  expect(genuineF3DirectHitVisible({...base,sourceTrusted:false})).toBe(false);
 });
 it('rejects stale markers, unsound native ticks and ended sessions',()=>{
  expect(genuineF3DirectHitVisible({...base,nativeTick:239})).toBe(false);
  expect(genuineF3DirectHitVisible({...base,nativeTick:-1})).toBe(false);
  expect(genuineF3DirectHitVisible({...base,nativeTick:0.5})).toBe(false);
  expect(genuineF3DirectHitVisible({...base,matchState:'TIME_UP'})).toBe(false);
  // The actual B15 isolated QA is paused while it advances native
  // Rapier ticks with real pointer input. Authentic damage still displays.
  expect(genuineF3DirectHitVisible({...base,paused:true})).toBe(true);
  expect(genuineF3DirectHitVisible({...base,paused:true,
   realHitCount:null})).toBe(false);
  expect(genuineF3DirectHitVisible({...base,stopReason:'SOURCE_HOLD'})).toBe(false);
 });
});

describe('B243 real source muzzle-to-camera aim-line feedback',()=>{
 const base={
  stage:[25,17,26,0],nativeTick:1200,
  matchState:'PLAYING' as const,paused:false,
  stopReason:null as string|null,pointerLocked:true,
  hitKind:'SOURCE_PAINT' as const,rayDistanceMeters:8.25
 };
 it('distinguishes real source paint, registered cover, and empty rays',()=>{
  expect(sourceF3RealAimLineCue(base)).toMatchObject({
   kind:'SOURCE_PAINT',physicalAimLineOnly:true,
   projectileHitCertified:false,enemyContactCertified:false,
   gameplayWrites:0,sourceScoreablePromotions:0
  });
  expect(sourceF3RealAimLineCue({
   ...base,hitKind:'SOURCE_SOLID',rayDistanceMeters:2.5
  })?.label).toContain('REGISTERED COVER LINE');
  expect(sourceF3RealAimLineCue({
   ...base,hitKind:'NO_REGISTERED_HIT',rayDistanceMeters:null
  })?.label).toContain('NO REGISTERED SURFACE');
 });
 it('fails closed outside real source play without invented hit results',()=>{
  expect(sourceF3RealAimLineCue({...base,stage:[25,17,26,1]})).toBeNull();
  expect(sourceF3RealAimLineCue({...base,paused:true})).toBeNull();
  expect(sourceF3RealAimLineCue({...base,pointerLocked:false})).toBeNull();
  expect(sourceF3RealAimLineCue({...base,stopReason:'SOURCE_HOLD'})).toBeNull();
  expect(sourceF3RealAimLineCue({...base,nativeTick:2.5})).toBeNull();
  expect(sourceF3RealAimLineCue({...base,matchState:'TIME_UP'})).toBeNull();
  expect(sourceF3RealAimLineCue({...base,rayDistanceMeters:NaN})).toBeNull();
 });
});

describe('B290 no fictitious READY after real native source movement',()=>{
 const v={matchState:'STAGING',paused:true,tick:0,
  stopReason:null as string|null,playerView:true,formattedState:'PAUSED'};
 it('shows genuine native tick0 READY and post-input tick85 as paused rejoin',()=>{
  expect(b290SourcePlayerHudPhase(v)).toBe('READY · SOURCE ROUND');
  expect(b290SourcePlayerHudPhase({...v,tick:85})).toBe('PAUSED · SOURCE REJOIN');
  expect(b290SourcePlayerHudPhase({...v,tick:1})).toBe('PAUSED · SOURCE REJOIN');
 });
 it('never calls invalid, unknown or negative ticks READY',()=>{
  for(const tick of [undefined,NaN,-1,2.5]){
   expect(b290SourcePlayerHudPhase({...v,tick})).toBe('PAUSED');
  }
 });
 it('preserves QA, running STAGING, real PLAYING, stop and time-up',()=>{
  expect(b290SourcePlayerHudPhase({...v,playerView:false})).toBe('PAUSED');
  expect(b290SourcePlayerHudPhase({...v,paused:false,
   formattedState:'SOURCE STAGING'})).toBe('SOURCE STAGING');
  expect(b290SourcePlayerHudPhase({...v,matchState:'PLAYING'})).toBe('PAUSED');
  expect(b290SourcePlayerHudPhase({...v,stopReason:'SOURCE_HOLD',
   formattedState:'SAFE STOP'})).toBe('SAFE STOP');
  expect(b290SourcePlayerHudPhase({...v,matchState:'TIME_UP',
   formattedState:'TIME COMPLETE — NO WINNER'})).toBe('TIME COMPLETE — NO WINNER');
 });
});

describe('B338 actual native KCC ground/air feedback in player-only guide',()=>{
 const original=(nativeKccGrounded:boolean|null,hp=100,phase='PLAYING',
  playerView=true)=>{
  const guidance=b380NativeWeaponGuidance({
   profile:weaponProfile('twin-comets'),hp,
   actualDodgeCharges:2,actualChargePercent:0,currentMode:'HUMAN',
   canShoot:true,realSubEnabled:true,realSubName:'Snap Bomb',
   actualRespawnTicksRemaining:hp===0?120:null,
   sourceMatchState:'PLAYING'
  });
  return b338SourceRoundGuide({playerView,matchState:phase,
   paused:false,tick:1115,stopReason:null,
   nativeWeaponGuidance:guidance,nativeKccGrounded});
 };
 it('shows true 60Hz KCC stance without claiming original jump certification',()=>{
  expect(original(true).text).toContain('SPACE JUMP');
  expect(original(true).text).toContain('KCC GROUNDED');
  expect(original(false).text).toContain('KCC AIRBORNE');
  expect(original(false).text).not.toContain('KCC GROUNDED');
  expect(original(null).text).not.toContain('KCC AIRBORNE');
  expect(original(null).text).not.toContain('KCC GROUNDED');
 });
 it('does not suggest jumping, movement or shooting while splatted or finished',()=>{
  const dead=original(false,0).text;
  expect(dead).toContain('SPLATTED');
  expect(dead).not.toContain('SPACE JUMP');
  expect(dead).not.toContain('KCC AIRBORNE');
  expect(original(false,100,'TIME_UP').text).toContain('NO WINNER');
  expect(original(false,100,'STAGING').text).not.toContain('KCC AIRBORNE');
  expect(original(false,100,'PLAYING',false).text).toBe('');
 });
});
describe('B338 live weapon-aware source PLAYER HUD guidance',()=>{
 const actual=(id:Parameters<typeof weaponProfile>[0],extra:Record<string,unknown>={})=>
  b380NativeWeaponGuidance({profile:weaponProfile(id),hp:100,
   actualDodgeCharges:2,actualChargePercent:35,currentMode:'HUMAN',
   canShoot:true,realSubEnabled:true,realSubName:'Snap Bomb',
   sourceMatchState:'PLAYING',...extra});
 const display=(nativeWeaponGuidance:string,phase='PLAYING',paused=false,
  playerView=true,stopReason:string|null=null)=>
  b338SourceRoundGuide({playerView,matchState:phase,paused,tick:1800,
   stopReason,nativeWeaponGuidance});
 it('displays true selected weapon, real dodge/sub and charging, not generic fire',()=>{
  const dual=display(actual('twin-comets')).text;
  expect(dual).toContain('Twin Comets');
  expect(dual).toContain('RMB DODGE 2/2');
  expect(dual).toContain('F SUB Snap Bomb');
  const charger=display(actual('rail-charger')).text;
  expect(charger).toContain('CHARGE 35%');
  expect(charger).not.toContain('LEFT CLICK FIRE');
 });
 it('never prompts fire/dodge/sub/move while splatted or squid',()=>{
  for(const extra of [{hp:0,actualRespawnTicksRemaining:60},
                       {currentMode:'SQUID'}]){
   const text=display(actual('twin-comets',extra)).text;
   expect(text).not.toContain('WASD MOVE');
   expect(text).not.toContain('RMB DODGE');
   expect(text).not.toContain('F SUB');
  }
  expect(display(actual('twin-comets',{hp:0,actualRespawnTicksRemaining:60})).text)
   .toContain('60 NATIVE TICKS (1.0s)');
 });
 it('preserves pause, staging, TIME_UP, QA and SAFE_STOP precedence',()=>{
  const d=actual('twin-comets');
  expect(display(d,'STAGING').text).not.toContain('RMB DODGE');
  expect(display(d,'PLAYING',true).text).not.toContain('RMB DODGE');
  expect(display(d,'TIME_UP').text).toContain('NO WINNER');
  expect(display(d,'PLAYING',false,false).text).toBe('');
  expect(display(d,'PLAYING',false,true,'STOP').phase).toBe('STOP');
 });
});
describe('B338 actual native phase explanation, no fabricated result',()=>{
 const g=(matchState:'STAGING'|'PLAYING'|'TIME_UP',paused:boolean,
  tick:number,stopReason:string|null=null,playerView=true)=>
  b338SourceRoundGuide({matchState,paused,tick,stopReason,playerView});
 it('distinguishes tick0 READY, staging, paused rejoin and pause',()=>{
  expect(g('STAGING',true,0).phase).toBe('READY');
  expect(g('STAGING',false,0).phase).toBe('STAGING');
  expect(g('STAGING',true,6).phase).toBe('PAUSED');
  expect(g('PLAYING',true,100).phase).toBe('PAUSED');
 });
 it('shows actual controls only in PLAYING and no winner at TIME_UP',()=>{
  expect(g('PLAYING',false,101).phase).toBe('PLAYING');
  expect(g('PLAYING',false,101).text).toContain('WASD MOVE');
  expect(g('PLAYING',false,101).text).toContain('WEAPON CONTROLS UNVERIFIED');
  expect(g('PLAYING',false,101).text).not.toContain('LEFT CLICK FIRE');
  expect(g('TIME_UP',true,10800).text).toContain('NO WINNER');
 });
 it('preserves invisible QA and explicit safety stop',()=>{
  expect(g('PLAYING',false,101,null,false)).toEqual({phase:'QA',text:''});
  expect(g('PLAYING',false,101,'FAILED').phase).toBe('STOP');
 });
});

describe('B361 genuine source practice player-facing shooter telemetry',()=>{
 const valid=()=>{
  const s=state();
  s.matchState='PLAYING';
  s.originalSourceSolids=25;s.originalPaintSurfaces=17;
  s.originalSourceNavigationLinks=26;s.unrestricted4v4Certified=false;
  s.b343OriginalSourceVolleyBudget={enabled:true,rejectedVolleys:0,
   physicalPoolSize:128,actualFreeSlots:120};
  s.b361NativePlayerWeapon={id:'pulse-sprayer',displayName:'Pulse Sprayer'};
  s.b23HumanInkFeedback={originalSourceOnly:true,scoreablePromotionCount:0,
   humanChangedImpactCount:3,humanChangedCells:91,
   lastImpactTick:140,lastImpactChangedCells:12};
  s.shotsFired=9;
  return s;
 };
 it('displays only the actual chosen weapon and native shot/paint change counts',()=>{
  const s=valid();
  expect(b361GenuineShooterLine(s)).toBe(
   'Pulse Sprayer · 9 REAL SHOTS · 91 SOURCE INK CHANGES');
  s.b361NativePlayerWeapon!.displayName='Different Real Weapon';
  expect(b361GenuineShooterLine(s)).toContain('Different Real Weapon');
 });
 it('refuses forged scoring, staging outside original source, or fake paint',()=>{
  for(const change of [
   (s:F3PlayableHudState)=>{s.b343OriginalSourceVolleyBudget!.enabled=false;},
   (s:F3PlayableHudState)=>{s.originalSourceSolids=26;},
   (s:F3PlayableHudState)=>{s.sourceScoreablePromotions=1;},
   (s:F3PlayableHudState)=>{s.productionAuthorized=true;},
   (s:F3PlayableHudState)=>{s.b23HumanInkFeedback!.originalSourceOnly=false;},
   (s:F3PlayableHudState)=>{s.b23HumanInkFeedback!.humanChangedCells=-1;},
   (s:F3PlayableHudState)=>{s.shotsFired=1.5;},
  ]){const s=valid();change(s);expect(b361GenuineShooterLine(s)).toBeNull();}
 });
});

describe('B371 real SOURCE practice: three verified local goals and native shooter/ink',()=>{
 const frame=():B371SourceMissionFrame=>({
  originalStage:[25,17,26,0],genuineSourceShooterSelected:true,
  nativeTick:100,status:'WAIT_FIRST_DROP',
  originalSourceLocalClear:false,
  realGroundedTravelMeters:0,requiredGroundedTravelMeters:2,
  realFreshHumanImpactCells:0,requiredFreshHumanImpactCells:60,
  actualHumanImpactEvents:0,sourceInkOnly:true,
  realAcceptedShots:0,actualInkPercent:100,
  playerAlive:true,matchState:'PLAYING',stopped:false
 });
 it('shows genuine original first drop and no winner, never fake combat',()=>{
  const x=b371RealSourceMissionCue(frame())!;
  expect(x).toMatchObject({step:'DROP',progress:0,
   scoreablePromotions:0,crossTeamRouteCertified:false,
   officialWinner:'NONE',physicalEnemyHitCertified:false,gameplayWrites:0});
  expect(x.text).toContain('ORIGINAL FIRST DROP');
  expect(x.text).toContain('NO TURF WINNER');
 });
 it('only advances by REAL circuit state, with native movement and actual ink',()=>{
  const f=frame();f.status='MOVE_TO_ORIGINAL_RAISED';
  f.realGroundedTravelMeters=1.386;
  expect(b371RealSourceMissionCue(f)?.text).toContain('1.4 / 2.0m');
  f.status='PAINT_ON_RAISED';f.realFreshHumanImpactCells=37;
  f.actualHumanImpactEvents=3;f.realAcceptedShots=9;
  f.actualInkPercent=66.7;
  const y=b371RealSourceMissionCue(f)!;
  expect(y).toMatchObject({step:'PAINT',progress:2,completed:false});
  expect(y.text).toContain('37 / 60');
  expect(y.text).toContain('9 REAL SHOTS');
  expect(y.text).toContain('67% INK');
  f.status='REAL_LOCAL_CIRCUIT_CLEAR';
  f.originalSourceLocalClear=true;f.realFreshHumanImpactCells=60;
  expect(b371RealSourceMissionCue(f)).toMatchObject({step:'CLEAR',completed:true});
 });
 it('holds at source error and does not turn official scoring on',()=>{
  const f=frame();f.status='INVALID_SOURCE_WITNESS';
  expect(b371RealSourceMissionCue(f)).toMatchObject({step:'HOLD',completed:false});
  f.status='WAIT_FIRST_DROP';f.stopped=true;
  expect(b371RealSourceMissionCue(f)?.step).toBe('HOLD');
  f.stopped=false;f.playerAlive=false;
  expect(b371RealSourceMissionCue(f)?.text).toContain('PLAYER SPLATTED');
  f.playerAlive=true;f.matchState='TIME_UP';
  expect(b371RealSourceMissionCue(f)?.text).toContain('TIME UP');
 });
 it('fails closed when geometry, physical-source proof or resource stats drift',()=>{
  for(const edit of [
   (f:B371SourceMissionFrame)=>{f.originalStage=[25,17,26,1];},
   (f:B371SourceMissionFrame)=>{f.originalStage=[26,17,26,0];},
   (f:B371SourceMissionFrame)=>{f.sourceInkOnly=false;},
   (f:B371SourceMissionFrame)=>{f.genuineSourceShooterSelected=false;},
   (f:B371SourceMissionFrame)=>{f.realAcceptedShots=-1;},
   (f:B371SourceMissionFrame)=>{f.actualInkPercent=Infinity;},
   (f:B371SourceMissionFrame)=>{f.realFreshHumanImpactCells=NaN;},
   (f:B371SourceMissionFrame)=>{f.requiredFreshHumanImpactCells=0;},
   (f:B371SourceMissionFrame)=>{f.originalSourceLocalClear=true;}
  ]){const x=frame();edit(x);expect(b371RealSourceMissionCue(x)).toBeNull();}
 });
});

// B372 native-physics shooter resource readout is a projection of
// PlayerResources/B343 live state, never a fake reload or projectile.
describe('B372 real native SOURCE shooter resource feedback',()=>{
 const make=():B371SourceMissionFrame=>({
  originalStage:[25,17,26,0] as [number,number,number,number],
  genuineSourceShooterSelected:true,nativeTick:1100,
  status:'PAINT_ON_RAISED' as const,originalSourceLocalClear:false,
  realGroundedTravelMeters:3.2,requiredGroundedTravelMeters:2,
  realFreshHumanImpactCells:45,requiredFreshHumanImpactCells:60,
  actualHumanImpactEvents:7,sourceInkOnly:true,realAcceptedShots:10,
  actualInkPercent:18,playerAlive:true,
  matchState:'PLAYING' as const,stopped:false,
  shooterResources:{inkUnits:18,shotInkCostUnits:8.5,
   freePhysicalSlots:126,physicalPoolSize:128,
   realDryFireAttempts:0,realPoolRejections:0}
 });
 it('counts only physically complete steps while showing authentic shot resources',()=>{
  const x=b371RealSourceMissionCue(make())!;
  expect(x).toMatchObject({step:'PAINT',progress:2,completed:false,
   resourceState:'INK_AND_SLOT_AVAILABLE',actualFreePhysicalSlots:126,
   observedDryFireAttempts:0,observedPoolRejections:0});
  expect(x.text).toContain('SOURCE CIRCUIT 2/3');
  expect(x.text).toContain('10 REAL SHOTS');
  expect(x.text).toContain('INK + PHYSICAL SHOT SLOT AVAILABLE');
  expect(x.physicalEnemyHitCertified).toBe(false);
  expect(x.gameplayWrites).toBe(0);
 });
 it('distinguishes actual insufficient ink, physical pool saturation, verified clear',()=>{
  const f=make();f.shooterResources!.inkUnits=7;
  expect(b371RealSourceMissionCue(f)?.resourceState).toBe('LOW_INK');
  f.shooterResources!.inkUnits=40;f.shooterResources!.freePhysicalSlots=0;
  expect(b371RealSourceMissionCue(f)?.resourceState).toBe('PHYSICAL_POOL_FULL');
  f.shooterResources!.realPoolRejections=3;
  expect(b371RealSourceMissionCue(f)?.observedPoolRejections).toBe(3);
  f.shooterResources!.freePhysicalSlots=128;
  f.status='REAL_LOCAL_CIRCUIT_CLEAR' as typeof f.status;
  f.originalSourceLocalClear=true;
  // Literal status transition is tested with correctly typed model frame.
  expect(b371RealSourceMissionCue(f)).toMatchObject({progress:3,completed:true});
 });
 it('rejects altered pool counts, fake consumption stats and negative resources',()=>{
  for(const alter of [
   (f:B371SourceMissionFrame)=>{f.shooterResources!.freePhysicalSlots=129;},
   (f:B371SourceMissionFrame)=>{f.shooterResources!.physicalPoolSize=0;},
   (f:B371SourceMissionFrame)=>{f.shooterResources!.inkUnits=-1;},
   (f:B371SourceMissionFrame)=>{f.shooterResources!.shotInkCostUnits=Infinity;},
   (f:B371SourceMissionFrame)=>{f.shooterResources!.realPoolRejections=-1;},
   (f:B371SourceMissionFrame)=>{f.shooterResources!.realDryFireAttempts=1.5;}
  ]){const f=make();alter(f);expect(b371RealSourceMissionCue(f)).toBeNull();}
 });
});

describe('B376 real 180-second end and genuine HP attack cutoff',()=>{
 it('allows live source actors in staging or playing',()=>{
  for(const matchState of ['STAGING','PLAYING'])
   expect(nativeSourceRoundActionWindow({
    matchState,actualHumanHp:100,stopReason:null})).toEqual({
     humanCanStartNewActions:true,cpuCanStartNewActions:true});
 });
 it('blocks both teams from starting fresh shots/kits at actual time up',()=>{
  expect(nativeSourceRoundActionWindow({
   matchState:'TIME_UP',actualHumanHp:100,stopReason:null})).toEqual({
    humanCanStartNewActions:false,cpuCanStartNewActions:false});
 });
 it('disallows new human actions at true lethal HP without turning CPU off',()=>{
  for(const actualHumanHp of [0,-1,NaN])
   expect(nativeSourceRoundActionWindow({
    matchState:'PLAYING',actualHumanHp,stopReason:null})).toEqual({
     humanCanStartNewActions:false,cpuCanStartNewActions:true});
 });
 it('SAFE STOP and unrecognized phases fail closed',()=>{
  for(const matchState of ['STAGING','PLAYING','TIME_UP','INVALID'])
   expect(nativeSourceRoundActionWindow({
    matchState,actualHumanHp:100,stopReason:'SOURCE_PHYSICAL_STOP'})).toEqual({
     humanCanStartNewActions:false,cpuCanStartNewActions:false});
  expect(nativeSourceRoundActionWindow({
   matchState:'UNKNOWN',actualHumanHp:100,stopReason:null})).toEqual({
    humanCanStartNewActions:false,cpuCanStartNewActions:false});
 });
});

// B377: CPU used to spend real ink and increment source shots BEFORE
// B376 discarded the queued projectile at 0:00. This is a true runtime
// combat-decision gate, not an after-the-fact HUD or metric adjustment.
describe('B377 CPU real 180s clock/ink/shot consistency',()=>{
 const gate=(state:string,remaining:number,dt=1/60,stop:string|null=null)=>
  nativeSourceCpuCanStartActionsBeforeTickEnd({
   matchState:state,remainingSeconds:remaining,
   nativeDtSeconds:dt,stopReason:stop});
 it('keeps normal staging and any source playing tick strictly before 0:00',()=>{
  expect(gate('STAGING',180)).toBe(true);
  expect(gate('PLAYING',180)).toBe(true);
  expect(gate('PLAYING',.5)).toBe(true);
  expect(gate('PLAYING',2/60)).toBe(true);
 });
 it('prevents a charge or projectile at the final native physics tick',()=>{
  expect(gate('PLAYING',1/60)).toBe(false);
  expect(gate('PLAYING',.01)).toBe(false);
  expect(gate('PLAYING',0)).toBe(false);
  expect(gate('TIME_UP',0)).toBe(false);
  expect(gate('UNKNOWN',180)).toBe(false);
 });
 it('invalid clock, stopped match and non-positive dt fail closed',()=>{
  expect(gate('PLAYING',NaN)).toBe(false);
  expect(gate('PLAYING',Infinity)).toBe(false);
  expect(gate('PLAYING',180,0)).toBe(false);
  expect(gate('PLAYING',180,NaN)).toBe(false);
  expect(gate('PLAYING',180,1/60,'SOURCE_STOP')).toBe(false);
 });
});

describe('B378 pregame physical loadout selection, source 180s only',()=>{
 const ready=(requestedId:string)=>({
  requestedId,fullSource180Seconds:true,firstPointerAlreadyLocked:false,
  realPointerLocked:false,matchState:'STAGING',stopReason:null,
  sourceShooterBenchmark:false
 });
 it('permits all already implemented weapon profiles only before first pointer lock',()=>{
  for(const id of WEAPON_ORDER)
   expect(eligibleB378SourcePracticeWeapon(ready(id))).toBe(id);
 });
 it('cannot replace the genuine B343 benchmark or switch an ongoing or stopped match',()=>{
  for(const changed of [
   {sourceShooterBenchmark:true},{firstPointerAlreadyLocked:true},
   {realPointerLocked:true},{matchState:'PLAYING'},
   {matchState:'TIME_UP'},{fullSource180Seconds:false},
   {stopReason:'SAFE_STOP'}
  ])expect(eligibleB378SourcePracticeWeapon({
   ...ready('needle-smg'),...changed})).toBeNull();
 });
 it('rejects unknown and forged weapon names',()=>{
  for(const id of ['','unknown','__proto__','constructor','pulse-sprayer2'])
   expect(eligibleB378SourcePracticeWeapon(ready(id))).toBeNull();
 });
});

describe('B379 real weapon movement and dualie right-click',()=>{
 const rig=(klass:string='DUALIES')=>{
  let tap=false,held=false,secondary=false,accepted=true,count=0;
  const movements:number[]=[];
  const input={get fireHeld(){return held;},get secondaryHeld(){return secondary;},
   consumeSecondaryPressed(){const t=tap;tap=false;return t;}};
  const player={setWeaponMoveMultiplier(v:number){movements.push(v);},
   requestWeaponDodge(){count++;return accepted;}};
  const weapons={currentPlayerWeapon:{weaponClass:klass},
   getMovementMultiplier:(f:boolean,s:boolean)=>f?
    (klass==='CHARGER'?.66:klass==='BRUSH'?1.15:1):
    s&&klass==='BRELLA'?.74:1};
  const apply=(overrides:Partial<{humanAlive:boolean;realPointerLocked:boolean;sourceRoundPhase:string;stopped:boolean}>={})=>
   applyB379NativePlayerWeaponMobility({
    input,player,weapons,humanAlive:true,realPointerLocked:true,
    sourceRoundPhase:'PLAYING',stopped:false,...overrides});
  return {apply,movements,fire(){held=true;},guard(){secondary=true;},
   right(){tap=true;},reject(){accepted=false;},dodgeCount(){return count;}};
 };
 it('wires existing real weapon movement rate into KCC before its physical tick',()=>{
  const c=rig('CHARGER');c.fire();c.apply();expect(c.movements).toEqual([.66]);
  const b=rig('BRUSH');b.fire();b.apply();expect(b.movements).toEqual([1.15]);
  const g=rig('BRELLA');g.guard();g.apply();expect(g.movements).toEqual([.74]);
  const s=rig('SHOOTER');s.fire();s.apply();expect(s.movements).toEqual([1]);
 });
 it('one true secondary pointer press asks native dualie KCC for one dodge',()=>{
  const d=rig();d.right();
  expect(d.apply()).toMatchObject({realDodgeAccepted:true});
  expect(d.apply().realDodgeAccepted).toBe(false);
  expect(d.dodgeCount()).toBe(1);
  d.right();d.reject();expect(d.apply().realDodgeAccepted).toBe(false);
  expect(d.dodgeCount()).toBe(2);
  const other=rig('SHOOTER');other.right();
  expect(other.apply().realDodgeAccepted).toBe(false);
  expect(other.dodgeCount()).toBe(0);
 });
 it('dead, unlocked, timed-out and safe-stopped human cannot dodge or inherit attack movement',()=>{
  for(const invalid of [{humanAlive:false},{realPointerLocked:false},
    {sourceRoundPhase:'TIME_UP'},{sourceRoundPhase:'UNKNOWN'},{stopped:true}]){
   const d=rig('CHARGER');d.fire();d.right();
   expect(d.apply(invalid)).toEqual({movementMultiplier:1,realDodgeAccepted:false,
     realBrellaGuardTap:false,releasedSecondaryTap:true});
   expect(d.dodgeCount()).toBe(0);
   expect(d.movements).toEqual([1]);
  }
 });
});

describe('B380 real 180s weapon guidance never invents an action or a score',()=>{
 const view=(id:Parameters<typeof weaponProfile>[0],overrides:Record<string,unknown>={})=>
  b380NativeWeaponGuidance({
   profile:weaponProfile(id),hp:100,actualDodgeCharges:2,
   actualChargePercent:0,currentMode:'HUMAN',canShoot:true,
   realSubEnabled:false,...overrides
  });
 it('names the selected real physical weapon, not always a default shooter',()=>{
  expect(view('pulse-sprayer')).toContain('Pulse Sprayer');
  expect(view('needle-smg')).toContain('Needle SMG');
  expect(view('pulse-sprayer')).not.toContain('RMB DODGE');
 });
 it('dualies show only actual KCC charges, mode and physical right-click',()=>{
  const ready=view('twin-comets',{actualDodgeCharges:2});
  expect(ready).toContain('RMB DODGE 2/2');
  expect(view('twin-comets',{actualDodgeCharges:0})).toContain('RMB DODGE 0/2');
  expect(view('twin-comets',{currentMode:'SQUID'})).toContain('SQUID FORM · RELEASE SHIFT TO FIRE');
  expect(view('twin-comets',{hp:0})).toContain('SPLATTED');
  expect(view('twin-comets',{canShoot:false})).toContain('RECOVERING');
 });
 it('uses existing guard and charge weapon classes without granting ability',()=>{
  expect(view('canopy-guard')).toContain('RMB GUARD');
  expect(view('rail-charger',{actualChargePercent:38.6}))
   .toContain('CHARGE 39%');
  expect(view('chord-stringer',{actualChargePercent:70}))
   .toContain('CHARGE 70%');
  expect(view('rotor-splatling',{actualChargePercent:0}))
   .toContain('CHARGE 0%');
  expect(view('metro-roller')).toContain('LMB');
  expect(view('pulse-sprayer',{realSubEnabled:false})).not.toContain('F SUB');
  expect(view('pulse-sprayer',{realSubEnabled:true})).toContain('F SUB');
 });
 it('clamps invalid visual numbers without corrupting game resources',()=>{
  expect(view('twin-comets',{actualDodgeCharges:-5}))
   .toContain('RMB DODGE 0/2');
  expect(view('twin-comets',{actualDodgeCharges:Infinity}))
   .toContain('RMB DODGE 0/2');
  expect(view('rail-charger',{actualChargePercent:Infinity}))
   .toContain('CHARGE 0%');
  expect(view('rail-charger',{actualChargePercent:190}))
   .toContain('CHARGE 100%');
 });
});

// B382: only an ordinary, genuine user-selected SOURCE 180s combat round
// gains the already-implemented REAL F-key SubWeaponSystem. Scripted B343,
// deterministic research, normal previews and frozen production stay intact.
describe('B382 genuine SOURCE human 180s weapon kit sub selection',()=>{
 const q=(extras:Record<string,string>={})=>{
  const p=new URLSearchParams({
   t21Play:'preview',t21QaDrive:'source',
   t21W10B203:'fullRound',t21W10B192:'humanCombat',...extras});
  return b382NativeSourceUserSubEnabled(p);
 };
 it('enables the real sub for a true non-deterministic human 180s combat',()=>{
  expect(q()).toBe(true);
 });
 it('refuses all fake and benchmark source contexts',()=>{
  const invalidModes:Record<string,string>[]=[
   {t21Play:'normal'},{t21QaDrive:'normal'},
   {t21W10B203:'off'},{t21W10B192:'off'},
   {t21QaInput:'deterministic'},
   {t21W10B343:'sourceVolleyAtomic'}
  ];
  for(const overrides of invalidModes)expect(q(overrides)).toBe(false);
  // Missing user opt-in must fail closed too, not only explicit "off".
  const missingCombat=new URLSearchParams({
   t21Play:'preview',t21QaDrive:'source',t21W10B203:'fullRound'
  });
  expect(b382NativeSourceUserSubEnabled(missingCombat)).toBe(false);
 });
 it('guides the selected weapon physical kit, never the default pulse bomb',()=>{
  for(const id of WEAPON_ORDER){
   const profile=weaponProfile(id);
   const sub=subWeaponProfile(weaponKit(id).sub);
   const label=b380NativeWeaponGuidance({
    profile,hp:100,actualDodgeCharges:2,actualChargePercent:0,
    currentMode:'HUMAN',canShoot:true,realSubEnabled:true,
    realSubName:sub.displayName
   });
   expect(label).toContain('F SUB '+sub.displayName);
  }
 });
 it('does not advertise a physically disabled source sub',()=>{
  expect(b380NativeWeaponGuidance({
   profile:weaponProfile('twin-comets'),hp:100,
   actualDodgeCharges:2,actualChargePercent:0,
   currentMode:'HUMAN',canShoot:true,realSubEnabled:false,
   realSubName:'Snap Bomb'
  })).not.toContain('F SUB');
 });
});

describe('B384 selected original-source 12-weapon physical circuit',()=>{
 const root='https://example.test/?t21Play=preview&t21QaDrive=source';
 it('uses a clean, real, source-only 180s world without B343 benchmark',()=>{
  const url=b384SourceCircuitHref(root,true)!;const p=new URL(url).searchParams;
  expect(b384SourceCircuitSelected(p)).toBe(true);
  expect(p.get('t21W10B183')).toBe('firstDropPlay');
  expect(p.get('t21W10B192')).toBe('humanCombat');
  expect(p.get('t21W10B203')).toBe('fullRound');
  expect(p.has('t21W10B343')).toBe(false);
  expect(b384SourceCircuitHref(url,true)).toBe(url);
  expect(b384SourceCircuitSelected(new URL(b384SourceCircuitHref(url,false)!).searchParams)).toBe(false);
 });
 it('offers the true original source world from ordinary preview',()=>{
  const url=b384SourceCircuitHref('https://example.test/browser-ink-tps/?t21Play=preview',true)!;
  const p=new URL(url).searchParams;
  expect(b384SourceCircuitSelected(p)).toBe(true);
  expect(p.get('t21QaDrive')).toBe('source');
  expect(p.has('t21W10B343')).toBe(false);
  expect(p.has('t21W10B368')).toBe(false);
  expect(b384SourceCircuitHref('https://example.test/?t21Play=preview&t21QaInput=deterministic',true)).toBeNull();
  expect(b384SourceCircuitHref('https://example.test/?t21Play=preview&t21QaDrive=other',true)).toBeNull();
  expect(b384SourceCircuitHref('file:///tmp/?t21Play=preview',true)).toBeNull();
 });
 it('rejects bogus original source, deterministic or benchmark flags',()=>{
  expect(b384SourceCircuitHref('https://example.test/',true)).toBeNull();
  const url=b384SourceCircuitHref(root,true)!;
  for(const [k,v] of [['t21QaDrive','other'],['t21W10B112','off'],
   ['t21W10B183','off'],['t21W10B192','off'],['t21W10B203','off'],
   ['t21W10B384','off'],['t21QaInput','deterministic'],
   ['t21W10B343','sourceVolleyAtomic']] as const){
   const p=new URL(url).searchParams;p.set(k,v);
   expect(b384SourceCircuitSelected(p)).toBe(false);
  }
 });
 it('shows current-life B186 physical 3/3 in each original 12-weapon profile',()=>{
  for(const id of WEAPON_ORDER){
   expect(weaponProfile(id)).toBeTruthy();
   const f:B371SourceMissionFrame={originalStage:[25,17,26,0],
    genuineSourceShooterSelected:false,genuineSourceOpenLoadoutSelected:true,
    nativeTick:960,status:'REAL_LOCAL_CIRCUIT_CLEAR',originalSourceLocalClear:true,
    realGroundedTravelMeters:3.2,requiredGroundedTravelMeters:2,
    realFreshHumanImpactCells:61,requiredFreshHumanImpactCells:60,
    actualHumanImpactEvents:5,sourceInkOnly:true,realAcceptedShots:12,
    actualInkPercent:70,playerAlive:true,matchState:'PLAYING',stopped:false};
   expect(b371RealSourceMissionCue(f)).toMatchObject({step:'CLEAR',
    progress:3,completed:true,officialWinner:'NONE',scoreablePromotions:0,
    resourceState:'NOT_MEASURED',physicalEnemyHitCertified:false});
   f.genuineSourceShooterSelected=true;
   expect(b371RealSourceMissionCue(f)).toBeNull();
   f.genuineSourceShooterSelected=false;f.originalStage=[25,17,26,1];
   expect(b371RealSourceMissionCue(f)).toBeNull();
  }
 });
 it('recaps native 180s actual local circuit, not a fake Turf win or CPU hits',()=>{
  const s:SourceSessionMetrics={
   matchState:'TIME_UP',timeRemainingSeconds:0,tick:10800,
   originalSourceSolids:25,originalPaintSurfaces:17,originalSourceNavigationLinks:26,
   sourceScoreablePromotions:0,productionAuthorized:false,unrestricted4v4Certified:false,
   cpu:{physicalRejoins:['A1','B1']},
   b23HumanInkFeedback:{humanChangedCells:61,humanChangedImpactCount:5},
   shotsFired:12,cpuSourceTurfShots:23,cpuImpactInkCellsChanged:94,
   cpuSplats:0,humanSplats:0,humanRespawns:0,stopReason:null,
   b384OpenLoadoutCircuit:true,b343OriginalSourceVolleyBudget:{enabled:false},
   humanCpuDirectHits:0,humanCpuDirectSplats:0,
   b186RealOriginalHumanCircuit:{enabled:true,
    status:'REAL_LOCAL_CIRCUIT_CLEAR',sourceLocalPlayClear:true,
    actualOriginalRampTouched:true,realPostDropHumanImpactChangedCells:61,
    genuineGroundedTravelMeters:3.2,naturalCrossTeamRouteProven:false,
    sourceScoreablePromotions:0,officialWinner:'NONE'}
  };
  expect(sourceSessionSummary(s)).toMatchObject({finished:true,officialWinner:'NONE',
   sourceShooter:{currentLifeLocalClear:true,trueHumanImpactCells:61,
    actualHumanCpuDirectHits:0,certifiedNaturalOpponentRoute:false}});
  s.b186RealOriginalHumanCircuit!.naturalCrossTeamRouteProven=true;
  expect(()=>sourceSessionSummary(s)).toThrow('B373_UNTRUSTED');
  s.b186RealOriginalHumanCircuit!.naturalCrossTeamRouteProven=false;
  s.b343OriginalSourceVolleyBudget={enabled:true};
  expect(()=>sourceSessionSummary(s)).toThrow('B384_BENCHMARK');
 });
});

describe('B389 real-source 12-kit next-round user navigation and fresh READY',()=>{
 const root='https://example.test/browser-ink-tps/?t21Play=preview';
 const current=b384SourceCircuitHref(root,true)!;
 const action=()=>({paused:true,pointerLocked:false,stopReason:null,
  matchState:'PLAYING',weaponId:'twin-comets',
  sourceBoundary:[25,17,26,0]});
 it('paused real source session creates same-origin, fresh B384 and only one kit field',()=>{
  const url=b389NativeNewRoundHref(current,action())!;
  const u=new URL(url);
  expect(u.origin).toBe('https://example.test');
  expect(b384SourceCircuitSelected(u.searchParams)).toBe(true);
  expect(b389NativeBootWeapon(u.searchParams)).toBe('twin-comets');
  expect(u.searchParams.get('t21W10B389')).toBe('twin-comets');
  expect(u.searchParams.has('t21QaInput')).toBe(false);
  expect(u.searchParams.has('t21W10B343')).toBe(false);
  expect(WEAPON_ORDER.includes(b389NativeBootWeapon(u.searchParams)!)).toBe(true);
 });
 it('genuine TIME_UP permits explicit same-kit fresh-world replay',()=>{
  const href=b389NativeNewRoundHref(current,{
   ...action(),paused:false,matchState:'TIME_UP'});
  expect(href).not.toBeNull();
  expect(b389NativeBootWeapon(new URL(href!).searchParams)).toBe('twin-comets');
 });
 it('rejects active/unlocked race, incorrect world, benchmark, forged kit and STOP',()=>{
  for(const p of [
   {...action(),paused:false},
   {...action(),pointerLocked:true},
   {...action(),sourceBoundary:[25,17,26,1]},
   {...action(),sourceBoundary:[25,17,25,0]},
   {...action(),weaponId:'fake-gold-weapon'},
   {...action(),stopReason:'SOURCE_PHYSICAL_STOP'},
   {...action(),matchState:'STAGING'}
  ])expect(b389NativeNewRoundHref(current,p)).toBeNull();
  expect(b389NativeNewRoundHref(root,action())).toBeNull();
  expect(b389NativeNewRoundHref(current+'&t21QaInput=deterministic',action())).toBeNull();
  expect(b389NativeNewRoundHref('file:///tmp/?t21Play=preview',action())).toBeNull();
 });
 it('URL alone never becomes fake progress or stage authority',()=>{
  const p=new URL(current).searchParams;
  p.set('t21W10B389','twin-comets');
  expect(b389NativeBootWeapon(p)).toBe('twin-comets');
  p.set('t21W10B389','unknown-id');
  expect(b389NativeBootWeapon(p)).toBeNull();
  p.set('t21W10B389','twin-comets');
  p.set('t21W10B384','off');
  expect(b389NativeBootWeapon(p)).toBeNull();
  p.set('t21W10B384','loadoutCircuit');
  p.set('t21QaInput','deterministic');
  expect(b389NativeBootWeapon(p)).toBeNull();
 });
});


describe('B465 genuine SOURCE replay key labels match safe native controls',()=>{
 const state={sourceFullRound:true,matchState:'PLAYING',
  stopped:false,paused:false};
 it('a genuine 180s match never invites in-world R reset',()=>{
  const live=b465SourceRoundKeyHelp(state);
  expect(live).toContain('R AFTER TIME UP');
  expect(live).not.toContain('R RESTART');
  const cleared=b465SourceRoundKeyHelp({...state,coOpClearReplayReady:true});
  expect(cleared).toContain('A1 CLEAR: ESC THEN REPLAY BUTTON');
  expect(cleared).not.toContain('R REPLAY');
  expect(b465SourceRoundKeyHelp({...state,matchState:'STAGING',
   coOpClearReplayReady:true})).toContain('R AFTER TIME UP');
  expect(b465SourceRoundKeyHelp({...state,matchState:'STAGING'}))
   .toContain('R AFTER TIME UP');
  const done=b465SourceRoundKeyHelp({...state,matchState:'TIME_UP'});
  expect(done).toContain('R REPLAY NEW SOURCE WORLD');
  expect(done).toContain('NO OFFICIAL WINNER');
 });
 it('failure and old non-full-round QA retain their actual input semantics',()=>{
  expect(b465SourceRoundKeyHelp({...state,stopped:true}))
   .toContain('R DISABLED');
  expect(b465SourceRoundKeyHelp({...state,matchState:'UNKNOWN'}))
   .toContain('R DISABLED');
  expect(b465SourceRoundKeyHelp({...state,sourceFullRound:false}))
   .toContain('R RESTART');
 });
});

describe('REAL 180s original SOURCE shot vs actually changed ink feedback',()=>{
 const native='?t21Play=preview&t21QaDrive=source&'+
  't21W10B183=firstDropPlay&t21W10B203=fullRound';
 it('activates the actual human 4 SOURCE games without experimental URL flags',()=>{
  for(const suffix of [
   '&t21W10B384=loadoutCircuit',
   '&t21W10B193=allyCoop',
   '&t21W10B192=humanCombat',
   '&t21W10B192=humanCombat&t21W10B441=sourceFrontline'
  ])expect(b356NativeSourceImpactCueEnabled(native+suffix)).toBe(true);
 });
 it('rejects deterministic, invalid or production game worlds',()=>{
  for(const [name,value] of [
   ['t21Play','production'],['t21QaDrive','other'],
   ['t21W10B183','other'],['t21W10B203','off'],
   ['t21QaInput','deterministic']
  ] as const){
   const params=new URLSearchParams(native);params.set(name,value);
   expect(b356NativeSourceImpactCueEnabled('?'+params.toString())).toBe(false);
  }
  for(const k of ['production','scoreable']){
   const params=new URLSearchParams(native);params.set(k,'true');
   expect(b356NativeSourceImpactCueEnabled('?'+params.toString())).toBe(false);
  }
  expect(b356NativeSourceImpactCueEnabled('?t21Play=preview')).toBe(false);
 });
});

describe('original source FAIL CLOSED recovery text',()=>{
 it('keeps unrelated STOP disabled and announces only new-world R',()=>{
  const x={sourceFullRound:true,matchState:'STAGING',
   stopped:true,paused:true};
  expect(b465SourceRoundKeyHelp(x)).toContain('R DISABLED');
  expect(b465SourceRoundKeyHelp({...x,fallRecoveryAvailable:true}))
   .toContain('ESC THEN CLICK RESTART SOURCE (NEW WORLD ONLY)');
 });
});
