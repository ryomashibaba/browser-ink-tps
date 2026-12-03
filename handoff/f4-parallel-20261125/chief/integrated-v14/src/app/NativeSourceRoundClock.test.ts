import {Vec3} from 'playcanvas';
import {describe,expect,it} from 'vitest';
import {FixedStepClock} from '../core/FixedStepClock';
import {GameplayInkSystem} from '../ink/GameplayInkSystem';
import {PaintSurface} from '../ink/PaintSurface';
import {PaintEventType,PaintSource,SurfaceFlags,Team} from '../ink/types';
import {f4TurfPresentation} from './F4PlayerPresentation.mjs';
import {applyB379NativePlayerWeaponMobility} from './B379NativePlayerWeaponMobility';
import {sourceF4WholeBootWeapon,sourceFinishedReplayHref} from './SourcePlayPortal';
import {NativeSourceRoundClock,NATIVE_SOURCE_TICK_RATE} from './NativeSourceRoundClock';
import {nativeSourceCpuCanStartActionsBeforeTickEnd,nativeSourceHumanPrePhysicsActionOpen,nativeSourceRoundActionWindow}
 from './NativeSourceRoundActionWindow';

describe('native SOURCE round and provisional Turf terminal boundary',()=>{
 it('reports exact integer seconds at every 60th playing tick',()=>{
  const round=new NativeSourceRoundClock();
  expect(round.remainingSeconds).toBe(180);
  for(let tick=1;tick<=10800;tick++){
   expect(round.nextTick).toBe(tick);
   const final=round.advancePlayingTick();
   if(tick%60===0)expect(round.remainingSeconds).toBe(180-tick/60);
   expect(final).toBe(tick===10800);
  }
  expect(round.advancePlayingTick()).toBe(false);
  expect(round.tick).toBe(10800);
  expect(round.nextTick).toBe(10800);
  expect(round.remainingSeconds).toBe(0);
 });

 it('keeps staging and pause outside the clock, and finalizes after the last actual paint mutation',()=>{
  // Offline subsystem integration, not a real 4v4 or a PRIVATE stage.
  const clock=new FixedStepClock(NATIVE_SOURCE_TICK_RATE,8,.25);
  const round=new NativeSourceRoundClock();
  const ink=new GameplayInkSystem();
  const floor=new PaintSurface('F4ProvisionalFloor:round-fixture',new Vec3(),
   new Vec3(1,0,0),new Vec3(0,0,-1),.25,.125,.125,SurfaceFlags.Paintable|SurfaceFlags.Floor,4);
  ink.setPhysicalPaintBacking(()=>true);
  ink.registerSurface(floor);
  expect(ink.enableF4ProvisionalTurf(true)).toBe(true);
  ink.scanF4ProvisionalTurf(2,()=>true);
  expect(ink.readF4ProvisionalTurf()).toMatchObject({status:'LIVE',winner:'NONE'});
  const paint=(tick:number,centerU:number,team:Team.A|Team.B)=>ink.apply({
   tick,team,surfaceId:floor.id,source:PaintSource.Human,type:PaintEventType.Impact,
   centerU,centerV:.0625,radiusU:.04,radiusV:.04,strength:1,angle:0
  });

  clock.advance(clock.stepSeconds*3,()=>{});
  expect(clock.tick).toBe(3);
  expect(round.tick).toBe(0);
  let phase:'PLAYING'|'TIME_UP'='PLAYING'; // after real rejoin in the app
  let issuedEdges=0,paidDodges=0;
  const humanMobility=(matchState:string,remainingSeconds:number,dt:number)=>{
   const prePhysicsActionOpen=nativeSourceHumanPrePhysicsActionOpen({
    guardedSourceRound:true,matchState,remainingSeconds,nativeDtSeconds:dt,stopReason:null
   });
   return applyB379NativePlayerWeaponMobility({
    input:{fireHeld:false,secondaryHeld:false,consumeSecondaryPressed:()=>{issuedEdges++;return true;}},
    player:{setWeaponMoveMultiplier(){},requestWeaponDodge:pay=>pay?.()??false},
    weapons:{currentPlayerWeapon:{weaponClass:'DUALIES'},getMovementMultiplier:()=>1},
    humanAlive:true,realPointerLocked:true,stopped:false,canonicalSourceRound:true,
    sourceRoundPhase:matchState,prePhysicsActionOpen,payTwinCometsDodgeInk:()=>{paidDodges++;return true;}
   });
  };
  expect(humanMobility('STAGING',180,clock.stepSeconds).realDodgeAccepted).toBe(false);
  const step=(nativeTick:number,dt:number)=>{
   if(round.tick>=10798){
    const accepted=humanMobility(phase,round.remainingSeconds,dt).realDodgeAccepted;
    expect(accepted).toBe(round.tick===10798);
   }
   const cpuMayStart=nativeSourceCpuCanStartActionsBeforeTickEnd({
    matchState:phase,remainingSeconds:round.remainingSeconds,nativeDtSeconds:dt,stopReason:null
   });
   if(round.advancePlayingTick())phase='TIME_UP';
   if(round.tick===1)expect(paint(nativeTick,.0625,Team.A).changedCells).toBe(1);
   if(phase==='TIME_UP'){
    expect(cpuMayStart).toBe(false);
    expect(nativeSourceRoundActionWindow({
     matchState:phase,actualHumanHp:100,stopReason:null
    })).toEqual({cpuCanStartNewActions:false,humanCanStartNewActions:false});
    // An already in-flight Team B projectile may still mutate paint on this tick.
    expect(paint(nativeTick,.1875,Team.B).changedCells).toBe(1);
    expect(ink.finishF4ProvisionalTurf(round.tick)).toMatchObject({
     status:'FINAL',winner:'DRAW',percentA:50,percentB:50
    });
    return false;
   }
   return true;
  };
  for(let tick=1;tick<10800;tick++)clock.advance(clock.stepSeconds,step);
  expect(round.tick).toBe(10799);
  expect(round.remainingSeconds).toBe(1/60);
  expect(ink.finishF4ProvisionalTurf(round.tick)).toMatchObject({
   status:'HOLD',winner:'NONE',reason:'ROUND_NOT_FINAL'
  });
  // Paused real render frames do not call the clock.
  expect(clock.tick).toBe(10802);
  expect(round.tick).toBe(10799);
  expect(ink.readF4ProvisionalTurf()).toMatchObject({status:'LIVE',winner:'NONE'});
  const finalCatchup=clock.advance(clock.stepSeconds*4,step);
  expect(finalCatchup).toEqual({ticks:1,alpha:1,droppedSeconds:0});
  expect(clock.tick).toBe(10803);
  expect(round.tick).toBe(10800);
  expect(floor.isScoreable).toBe(false);
  expect(ink.snapshot()).toMatchObject({areaA:0,areaB:0,percentA:0,percentB:0});
  expect(f4TurfPresentation(ink.readF4ProvisionalTurf(),phase)).toMatchObject({
   kind:'FINAL',title:'引き分け',detail:'暫定研究得点による結果 · 正式原作勝敗は未認証'
  });

  expect(issuedEdges).toBe(3);
  expect(paidDodges).toBe(1);
  // Production fresh-world route: post-tick clock/finish witness and a
  // different kit, no restoration of prior HP, paint or timed actions.
  const href='http://127.0.0.1:4176/?t21Play=preview&t21QaDrive=source&t21W10B183=firstDropPlay&'+
   't21W10B192=humanCombat&t21W10B203=fullRound&t21W10B441=sourceFrontline&t21W10B448=realA3Front&'+
   't21F4Central=research&t21F4Terrain=original&t21F4Trimesh=full';
  const replay=sourceFinishedReplayHref({
   href,matchState:phase,stopped:false,pointerLocked:false,nativeTick:clock.tick,
   timeRemainingSeconds:round.remainingSeconds,localOriginalF4WholeRound:true,
   originalSolids:25,originalPaint:17,originalLinks:26,scoreable:0,
   finishedVisible:true,canClick:true,weaponId:'ink-saber'
  });
  expect(replay).not.toBeNull();
  expect(sourceF4WholeBootWeapon(replay!)).toBe('ink-saber');
  expect(new NativeSourceRoundClock().remainingSeconds).toBe(180);
  expect(round.remainingSeconds).toBe(0);
 });
});
