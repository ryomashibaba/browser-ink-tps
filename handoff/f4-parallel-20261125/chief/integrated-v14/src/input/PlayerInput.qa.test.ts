import {afterEach,expect,test,vi} from 'vitest';
import {PlayerInput} from './PlayerInput';
import {stepF4CurlingInput} from '../subweapon/F4SubRules';
import {Entity,Vec3} from 'playcanvas';
import {SubWeaponSystem} from '../subweapon/SubWeaponSystem';
import {PlayerResources} from '../combat/PlayerResources';
import type {PerformanceStats} from '../core/PerformanceStats';
import {Team} from '../ink/types';
import {applyB379NativePlayerWeaponMobility,resolveF4SpecialSecondary}
 from '../app/B379NativePlayerWeaponMobility';
import {PhysicalSpecialPort720} from '../special/f4/shared-special-score720-20261125/physical-special-port720.mjs';

/** Native player behaviour remains unchanged; QA mode requires explicit ctor gate. */
function createInput(qa=false){
  const handlers=new Map<string,((event:any)=>void)[]>();
  const target={addEventListener:(name:string,callback:(event:any)=>void)=>{
    handlers.set(name,[...(handlers.get(name)??[]),callback]);
  }};
  vi.stubGlobal('window',target);
  vi.stubGlobal('document',{...target,pointerLockElement:null,hidden:false});
  const canvasHandlers=new Map<string,((event:any)=>void)[]>();
  const canvas={addEventListener:(name:string,callback:(event:any)=>void)=>{
    canvasHandlers.set(name,[...(canvasHandlers.get(name)??[]),callback]);
  }} as unknown as HTMLCanvasElement;
  return {input:new PlayerInput(canvas,qa),canvas,handlers,canvasHandlers};
}
afterEach(()=>vi.unstubAllGlobals());

test('normal player cannot inject QA axes',()=>{
  const {input}=createInput(false);
  expect(()=>input.setQaAxis(0,1)).toThrow('T21_QA_AXIS_NOT_AUTHORIZED');
  expect(input.moveX).toBe(0);
  expect(input.moveY).toBe(0);
});
test('QA axes are finite, bounded and reversible',()=>{
  const {input}=createInput(true);
  expect(()=>input.setQaAxis(Number.NaN,0)).toThrow();
  expect(()=>input.setQaAxis(0,Infinity)).toThrow();
  expect(()=>input.setQaAxis(1.01,0)).toThrow();
  expect(()=>input.setQaAxis(0,-1.1)).toThrow();
  input.setQaAxis(-0.4,1);
  expect(input.moveX).toBe(-0.4);
  expect(input.moveY).toBe(1);
  input.clearQaAxis();
  expect(input.moveX).toBe(0);
  expect(input.moveY).toBe(0);
});
test('QA axis does not persist after explicit cleanup',()=>{
  const {input}=createInput(true);
  input.setQaAxis(1,-1);
  input.clearQaAxis();
  input.clearQaAxis();
  expect([input.moveX,input.moveY]).toEqual([0,0]);
});
test('QA axis has no shooting, squid, or jump effects',()=>{
  const {input}=createInput(true);
  input.setQaAxis(0,1);
  expect(input.fireHeld).toBe(false);
  expect(input.secondaryHeld).toBe(false);
  expect(input.squidHeld).toBe(false);
  expect(input.consumeJump()).toBe(false);
});
test('native Pointer Lock input remains the baseline when QA is inactive',()=>{
  const {input,canvas,handlers}=createInput(false);
  (globalThis as unknown as {document:{pointerLockElement:any}}).document.pointerLockElement=canvas;
  const cb=handlers.get('keydown')![0]!;
  cb({code:'KeyW',repeat:false,preventDefault:()=>{}});
  expect(input.moveY).toBe(1);
  cb({code:'KeyD',repeat:false,preventDefault:()=>{}});
  expect(input.moveX).toBe(1);
});

/** Event delivery is simulated here; genuine browser input is checked separately. */
function lockedInput(){
  const state=createInput();
  Object.defineProperty(document,'pointerLockElement',{value:state.canvas,writable:true});
  const emit=(target:'window'|'canvas',name:string,event:any={})=>{
    const callbacks=(target==='canvas'?state.canvasHandlers:state.handlers).get(name)??[];
    for(const callback of callbacks)callback({preventDefault:()=>{},...event});
  };
  return {...state,emit};
}

test('cancelled pointer clears both held buttons and unconsumed taps without stopping keyboard movement',()=>{
  const {input,emit}=lockedInput();
  emit('window','keydown',{code:'KeyW'});
  emit('window','keydown',{code:'ShiftLeft'});
  emit('canvas','pointerdown',{button:0});
  emit('canvas','pointerdown',{button:2});
  expect([input.fireHeld,input.secondaryHeld]).toEqual([true,true]);
  emit('canvas','pointercancel');
  expect([input.fireHeld,input.secondaryHeld]).toEqual([false,false]);
  expect([input.consumePrimaryPressed(),input.consumeSecondaryPressed()]).toEqual([false,false]);
  expect([input.moveY,input.squidHeld]).toEqual([1,true]);
});

test('completed short left and right taps survive until consumed exactly once',()=>{
  const {input,emit}=lockedInput();
  for(const button of [0,2]){
    emit('canvas','pointerdown',{button});
    emit('canvas','pointerup',{button});
  }
  expect([input.fireHeld,input.secondaryHeld]).toEqual([false,false]);
  expect([input.consumePrimaryPressed(),input.consumeSecondaryPressed()]).toEqual([true,true]);
  expect([input.consumePrimaryPressed(),input.consumeSecondaryPressed()]).toEqual([false,false]);
});

test('fresh pointer presses work immediately after cancellation and repeated cancellation is harmless',()=>{
  const {input,emit}=lockedInput();
  emit('canvas','pointerdown',{button:0});
  emit('canvas','pointerdown',{button:2});
  emit('canvas','pointercancel');
  emit('canvas','pointercancel');
  emit('canvas','pointerdown',{button:0});
  emit('canvas','pointerdown',{button:2});
  expect(input.primaryPressSequence).toBe(2);
  expect([input.fireHeld,input.secondaryHeld]).toEqual([true,true]);
  expect([input.consumePrimaryPressed(),input.consumeSecondaryPressed()]).toEqual([true,true]);
});

test.each(['blur','visibilitychange','pointerlockchange'])('%s still clears all physical gameplay state',(eventName)=>{
  const {input,emit}=lockedInput();
  for(const code of ['KeyW','ShiftLeft','Space','KeyF','KeyG'])
    emit('window','keydown',{code,repeat:false});
  emit('canvas','pointerdown',{button:0});
  emit('canvas','pointerdown',{button:2});
  if(eventName==='visibilitychange')Object.defineProperty(document,'hidden',{value:true});
  if(eventName==='pointerlockchange')Object.defineProperty(document,'pointerLockElement',{value:null,writable:true});
  emit('window',eventName);
  expect([input.moveX,input.moveY]).toEqual([0,0]);
  expect([input.squidHeld,input.jumpHeld,input.fireHeld,input.secondaryHeld]).toEqual([false,false,false,false]);
  expect([input.consumePrimaryPressed(),input.consumeSecondaryPressed(),
    input.consumeJump(),input.consumeSubPressed(),input.consumeSpecialPressed()]).toEqual([false,false,false,false,false]);
});

test('B374 actual splat clears held shots, kit taps and blocks rearming until genuine respawn',()=>{
  const {input,emit}=lockedInput();
  emit('window','keydown',{code:'KeyW',repeat:false});
  emit('window','keydown',{code:'ShiftLeft',repeat:false});
  emit('window','keydown',{code:'KeyF',repeat:false});
  emit('window','keydown',{code:'KeyG',repeat:false});
  emit('canvas','pointerdown',{button:0});
  emit('canvas','pointerdown',{button:2});
  expect([input.fireHeld,input.secondaryHeld]).toEqual([true,true]);
  const sequence=input.primaryPressSequence;
  input.setCombatInputActive(false);
  input.setCombatInputActive(false);
  expect([input.fireHeld,input.secondaryHeld,input.consumePrimaryPressed(),
    input.consumeSecondaryPressed(),input.consumeSubPressed(),
    input.consumeSpecialPressed()]).toEqual([false,false,false,false,false,false]);
  expect([input.moveY,input.squidHeld]).toEqual([1,true]);
  emit('canvas','pointerdown',{button:0});
  emit('canvas','pointerdown',{button:2});
  emit('window','keydown',{code:'KeyF',repeat:false});
  emit('window','keydown',{code:'KeyG',repeat:false});
  expect(input.primaryPressSequence).toBe(sequence);
  input.setCombatInputActive(true);
  expect([input.fireHeld,input.secondaryHeld,input.consumePrimaryPressed(),
    input.consumeSecondaryPressed(),input.consumeSubPressed(),
    input.consumeSpecialPressed()]).toEqual([false,false,false,false,false,false]);
  emit('canvas','pointerup',{button:0});
  emit('canvas','pointerup',{button:2});
  emit('canvas','pointerdown',{button:0});
  emit('canvas','pointerdown',{button:2});
  emit('window','keydown',{code:'KeyF',repeat:false});
  emit('window','keydown',{code:'KeyG',repeat:false});
  expect(input.primaryPressSequence).toBe(sequence+1);
  expect([input.fireHeld,input.secondaryHeld,input.consumePrimaryPressed(),
    input.consumeSecondaryPressed(),input.consumeSubPressed(),
    input.consumeSpecialPressed()]).toEqual([true,true,true,true,true,true]);
});

test('B374 native splat discards delayed jump and prevents held Space surge after the true respawn',()=>{
  const {input,emit}=lockedInput();
  emit('window','keydown',{code:'KeyW',repeat:false});
  emit('window','keydown',{code:'Space',repeat:false});
  expect(input.consumeJump()).toBe(true);
  emit('window','keydown',{code:'Space',repeat:false});
  input.setCombatInputActive(false); // actual native death before jump consumption
  expect(input.consumeJump()).toBe(false);
  expect(input.jumpHeld).toBe(false);
  expect(input.moveY).toBe(1); // native WASD remains available
  emit('window','keydown',{code:'Space',repeat:true}); // dead held key repeat
  emit('window','keydown',{code:'Space',repeat:false}); // dead fresh action
  expect([input.jumpHeld,input.consumeJump()]).toEqual([false,false]);
  input.setCombatInputActive(true); // genuine native 150-tick respawn
  emit('window','keydown',{code:'Space',repeat:true}); // held before death
  emit('window','keydown',{code:'Space',repeat:false}); // still no keyup
  expect([input.jumpHeld,input.consumeJump()]).toEqual([false,false]);
  emit('window','keyup',{code:'Space'}); // actually released
  emit('window','keydown',{code:'Space',repeat:false});
  expect([input.jumpHeld,input.consumeJump(),input.consumeJump()]).toEqual([true,true,false]);
  emit('window','keyup',{code:'Space'});
  expect(input.jumpHeld).toBe(false);
});

test('unlocked and alt-modified left clicks never queue primary fire',()=>{
  const {input,emit}=lockedInput();
  emit('canvas','pointerdown',{button:0,altKey:true});
  Object.defineProperty(document,'pointerLockElement',{value:null,writable:true});
  emit('canvas','pointerdown',{button:0});
  emit('canvas','pointerdown',{button:2});
  expect([input.fireHeld,input.secondaryHeld]).toEqual([false,false]);
  expect([input.consumePrimaryPressed(),input.consumeSecondaryPressed()]).toEqual([false,false]);
});


test('normal SOURCE STAGING blocks early real WASD/squid/jump/fire without a fake floor',()=>{
 const {input,emit}=lockedInput();
 emit('window','keydown',{code:'KeyW',repeat:false});
 expect(input.moveY).toBe(1);
 input.setSourcePrestartMovementBlocked(true);
 for(const code of ['KeyW','KeyD','Space','ShiftLeft','KeyF','KeyG'])
  emit('window','keydown',{code,repeat:false});
 emit('canvas','pointerdown',{button:0});
 emit('canvas','pointerdown',{button:2});
 expect([input.moveX,input.moveY,input.squidHeld,input.jumpHeld,
  input.fireHeld,input.secondaryHeld,input.consumeJump(),
  input.consumePrimaryPressed(),input.consumeSecondaryPressed(),
  input.consumeSubPressed(),input.consumeSpecialPressed()])
  .toEqual([0,0,false,false,false,false,false,false,false,false,false]);
 input.setSourcePrestartMovementBlocked(false);
 // A physical key held through 7/7 cannot suddenly move the human.
 emit('window','keydown',{code:'KeyW',repeat:true});
 expect(input.moveY).toBe(0);
 emit('window','keyup',{code:'KeyW'});
 emit('window','keydown',{code:'KeyW',repeat:false});
 expect(input.moveY).toBe(1);
 emit('window','keyup',{code:'KeyW'});
 expect(input.moveY).toBe(0);
 // Fresh live controls after real CPU7/7 are unaffected.
 emit('window','keyup',{code:'Space'});
 emit('window','keydown',{code:'Space',repeat:false});
 expect(input.consumeJump()).toBe(true);
 emit('canvas','pointerdown',{button:0});
 expect(input.consumePrimaryPressed()).toBe(true);
});

test('native SOURCE focus recovery rejects stale OS key repeats until a fresh press',()=>{
 const {input,canvas,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 emit('window','keydown',{code:'KeyW',repeat:false});
 emit('window','keydown',{code:'Space',repeat:false});
 Object.defineProperty(document,'pointerLockElement',{value:null,writable:true});
 emit('window','pointerlockchange');
 input.setSourcePrestartMovementBlocked(false);
 Object.defineProperty(document,'pointerLockElement',{value:canvas,writable:true});
 emit('window','pointerlockchange');
 for(const code of ['KeyW','Space','KeyF','KeyG','ShiftLeft'])
  emit('window','keydown',{code,repeat:true});
 expect([input.moveY,input.jumpHeld,input.squidHeld,input.consumeJump(),
  input.consumeSubPressed(),input.consumeSpecialPressed()])
  .toEqual([0,false,false,false,false,false]);
 emit('window','keydown',{code:'KeyW',repeat:false});
 emit('window','keydown',{code:'KeyW',repeat:true});
 expect(input.moveY).toBe(1);
 emit('window','keyup',{code:'KeyW'});
 expect(input.moveY).toBe(0);
 emit('window','keydown',{code:'Space',repeat:false});
 expect(input.consumeJump()).toBe(true);
 emit('window','keydown',{code:'KeyD',repeat:false});
 Object.defineProperty(document,'pointerLockElement',{value:null,writable:true});
 emit('window','pointerlockchange');
 Object.defineProperty(document,'pointerLockElement',{value:canvas,writable:true});
 emit('window','pointerlockchange');
 emit('window','keydown',{code:'KeyD',repeat:true});
 expect(input.moveX).toBe(0);
 emit('window','keydown',{code:'KeyD',repeat:false});
 expect(input.moveX).toBe(1);
});

test('SOURCE quick Shift press and release between fixed ticks enters squid for exactly one tick',()=>{
 const {input,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 emit('window','keydown',{code:'ShiftLeft',repeat:false});
 emit('window','keyup',{code:'ShiftLeft'});
 expect(input.squidHeld).toBe(false);
 expect(input.consumeSquidHeldForPlayerTick()).toBe(true);
 expect(input.consumeSquidHeldForPlayerTick()).toBe(false);
 // A normal held key must remain active for every real fixed step.
 emit('window','keydown',{code:'ShiftRight',repeat:false});
 expect(input.consumeSquidHeldForPlayerTick()).toBe(true);
 expect(input.consumeSquidHeldForPlayerTick()).toBe(true);
 emit('window','keyup',{code:'ShiftRight'});
 expect(input.consumeSquidHeldForPlayerTick()).toBe(false);
});

test('SOURCE STAGING, lock loss and real death cannot leak a queued squid tap',()=>{
 const {input,canvas,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 emit('window','keydown',{code:'ShiftLeft',repeat:false});
 emit('window','keyup',{code:'ShiftLeft'});
 expect(input.consumeSquidHeldForPlayerTick()).toBe(false);
 input.setSourcePrestartMovementBlocked(false);
 emit('window','keydown',{code:'ShiftLeft',repeat:false});
 emit('window','keyup',{code:'ShiftLeft'});
 Object.defineProperty(document,'pointerLockElement',{value:null,writable:true});
 emit('window','pointerlockchange');
 Object.defineProperty(document,'pointerLockElement',{value:canvas,writable:true});
 expect(input.consumeSquidHeldForPlayerTick()).toBe(false);
 emit('window','keydown',{code:'ShiftRight',repeat:true});
 expect(input.consumeSquidHeldForPlayerTick()).toBe(false);
 emit('window','keydown',{code:'ShiftRight',repeat:false});
 emit('window','keyup',{code:'ShiftRight'});
 input.setCombatInputActive(false);
 input.setCombatInputActive(true);
 expect(input.consumeSquidHeldForPlayerTick()).toBe(false);
 // Pressing again after physical release is immediately responsive.
 emit('window','keydown',{code:'ShiftRight',repeat:false});
 expect(input.consumeSquidHeldForPlayerTick()).toBe(true);
});

test('SOURCE repeated nonrepeat Space keydown cannot create a second jump without keyup',()=>{
 const {input,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 emit('window','keydown',{code:'Space',repeat:false});
 expect(input.consumeJump()).toBe(true);
 emit('window','keydown',{code:'Space',repeat:false});
 expect(input.consumeJump()).toBe(false);
 emit('window','keyup',{code:'Space'});
 emit('window','keydown',{code:'Space',repeat:false});
 expect(input.consumeJump()).toBe(true);
});

test('QA-only deterministic source input keeps its existing authoritative axis',()=>{
 const {input}=createInput(true);
 input.setSourcePrestartMovementBlocked(true);
 input.setQaAxis(-.4,1);
 expect([input.moveX,input.moveY]).toEqual([-.4,1]);
 input.clearQaAxis();
});

test('SOURCE rejects stale WASD, squid, jump and buttons before pointerlockchange arrives',()=>{
 const {input,canvas,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 emit('window','keydown',{code:'KeyW',repeat:false});
 emit('window','keydown',{code:'ShiftLeft',repeat:false});
 emit('window','keydown',{code:'Space',repeat:false});
 emit('window','keydown',{code:'KeyF',repeat:false});
 emit('window','keydown',{code:'KeyG',repeat:false});
 emit('canvas','pointerdown',{button:0});
 emit('canvas','pointerdown',{button:2});
 expect(input.sourceLiveInputAvailable).toBe(true);
 expect([input.moveY,input.squidHeld,input.jumpHeld,input.fireHeld])
  .toEqual([1,true,true,true]);
 // Pointer Lock may be revoked before the browser dispatches its event.
 Object.defineProperty(document,'pointerLockElement',{value:null,writable:true});
 expect(input.sourceLiveInputAvailable).toBe(false);
 expect([input.moveX,input.moveY,input.squidHeld,input.jumpHeld,
  input.fireHeld,input.secondaryHeld,input.consumeJump(),
  input.consumeSquidHeldForPlayerTick(),input.consumePrimaryPressed(),
  input.consumeSecondaryPressed(),input.consumeSubPressed(),
  input.consumeSpecialPressed()])
  .toEqual([0,0,false,false,false,false,false,false,false,false,false,false]);
 emit('window','pointerlockchange');
 Object.defineProperty(document,'pointerLockElement',{value:canvas,writable:true});
 expect([input.moveY,input.squidHeld,input.jumpHeld]).toEqual([0,false,false]);
 emit('window','keydown',{code:'KeyW',repeat:false});
 expect(input.moveY).toBe(1);
});


test('SOURCE Ctrl/Alt/Meta cancel already-held movement and paid input before next 60Hz step',()=>{
 for(const modifier of [
  {code:'ControlLeft',ctrlKey:true},
  {code:'AltLeft',altKey:true},
  {code:'MetaLeft',metaKey:true}
 ]){
  const {input,emit}=lockedInput();
  input.setSourcePrestartMovementBlocked(true);
  input.setSourcePrestartMovementBlocked(false);
  for(const code of ['KeyW','ShiftLeft','Space','KeyF','KeyG'])
   emit('window','keydown',{code,repeat:false});
  emit('canvas','pointerdown',{button:0});
  emit('canvas','pointerdown',{button:2});
  emit('window','keydown',{...modifier,repeat:false});
  expect([input.moveY,input.jumpHeld,input.squidHeld,
   input.fireHeld,input.secondaryHeld,input.consumeMoveAxesForPlayerTick().y,
   input.consumeSquidHeldForPlayerTick(),input.consumeJump(),
   input.consumePrimaryPressed(),input.consumeSecondaryPressed(),
   input.consumeSubPressed(),input.consumeSpecialPressed()])
   .toEqual([0,false,false,false,false,0,false,false,false,false,false,false]);
  emit('window','keyup',{code:modifier.code});
  // Repeats and duplicated non-repeat keydown cannot revive the physical
  // keys which were already held before the browser modifier shortcut.
  for(const code of ['KeyW','ShiftLeft','Space','KeyF','KeyG'])
   emit('window','keydown',{code,repeat:true});
  emit('window','keydown',{code:'KeyW',repeat:false});
  expect([input.moveY,input.consumeMoveAxesForPlayerTick().y,
   input.consumeSubPressed(),input.consumeSpecialPressed()])
   .toEqual([0,0,false,false]);
  for(const code of ['KeyW','ShiftLeft','Space','KeyF','KeyG'])
   emit('window','keyup',{code});
  emit('window','keydown',{code:'KeyW',repeat:false});
  emit('window','keydown',{code:'KeyF',repeat:false});
  expect([input.moveY,input.consumeSubPressed()]).toEqual([1,true]);
 }
});

test('SOURCE late modified mouse event cancels pending fast shots and key taps',()=>{
 const {input,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 emit('window','keydown',{code:'KeyD',repeat:false});
 emit('window','keyup',{code:'KeyD'});
 emit('window','keydown',{code:'KeyG',repeat:false});
 emit('window','keyup',{code:'KeyG'});
 emit('canvas','pointerdown',{button:0});
 emit('canvas','pointerup',{button:0});
 emit('canvas','pointerdown',{button:2});
 emit('canvas','pointerup',{button:2});
 emit('canvas','pointerdown',{button:0,ctrlKey:true});
 expect([input.consumeMoveAxesForPlayerTick().x,input.consumeSpecialPressed(),
  input.consumePrimaryPressed(),input.consumeSecondaryPressed()])
  .toEqual([0,false,false,false]);
 // Actual new physical intent is accepted without a page refresh.
 emit('window','keydown',{code:'KeyD',repeat:false});
 emit('canvas','pointerdown',{button:0});
 expect([input.consumeMoveAxesForPlayerTick().x,input.consumePrimaryPressed()])
  .toEqual([1,true]);
});

test('unchanged T20 does not inherit opt-in SOURCE shortcut latching',()=>{
 const {input,emit}=lockedInput();
 emit('window','keydown',{code:'KeyW',repeat:false});
 emit('window','keydown',{code:'ControlLeft',ctrlKey:true,repeat:false});
 expect(input.moveY).toBe(1);
 emit('window','keyup',{code:'ControlLeft'});
 expect(input.moveY).toBe(1);
 emit('window','keyup',{code:'KeyW'});
 expect(input.moveY).toBe(0);
});

test('SOURCE ignores shortcut-modified motion but keeps ordinary fresh controls',()=>{
 const {input,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 emit('window','keydown',{code:'KeyW',repeat:false,ctrlKey:true});
 emit('window','keydown',{code:'ShiftLeft',repeat:false,altKey:true});
 emit('window','keydown',{code:'Space',repeat:false,metaKey:true});
 expect([input.moveY,input.squidHeld,input.consumeJump()]).toEqual([0,false,false]);
 // A native browser cannot issue a new physical down for those held keys
 // without their keyup. Release the shortcut chords before fresh gameplay.
 for(const code of ['KeyW','ShiftLeft','Space'])
  emit('window','keyup',{code});
 emit('window','keydown',{code:'KeyW',repeat:false});
 emit('window','keydown',{code:'ShiftLeft',repeat:false});
 emit('window','keydown',{code:'Space',repeat:false});
 expect([input.moveY,input.squidHeld,input.consumeJump()]).toEqual([1,true,true]);
});

test('SOURCE very short real WASD taps register exactly one native KCC step',()=>{
 const {input,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 emit('window','keydown',{code:'KeyW',repeat:false});
 emit('window','keyup',{code:'KeyW'});
 expect(input.moveY).toBe(0); // legacy per-frame held state loses the tap
 expect(input.consumeMoveAxesForPlayerTick().y).toBe(1);
 expect(input.consumeMoveAxesForPlayerTick().y).toBe(0);
 emit('window','keydown',{code:'KeyA',repeat:false});
 emit('window','keyup',{code:'KeyA'});
 expect(input.consumeMoveAxesForPlayerTick().x).toBe(-1);
 expect(input.consumeMoveAxesForPlayerTick().x).toBe(0);
});

test('SOURCE rapid 60Hz WASD reversal follows the latest physically pressed direction',()=>{
 const {input,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 // W was actually released before S went down in this SAME native tick.
 emit('window','keydown',{code:'KeyW',repeat:false});
 emit('window','keyup',{code:'KeyW'});
 emit('window','keydown',{code:'KeyS',repeat:false});
 expect(input.consumeMoveAxesForPlayerTick().y).toBe(-1);
 expect(input.consumeMoveAxesForPlayerTick().y).toBe(-1);
 emit('window','keyup',{code:'KeyS'});
 expect(input.consumeMoveAxesForPlayerTick().y).toBe(0);
 // A fast three-reversal tap sequence cannot neutralize the final D.
 for(const code of ['KeyD','KeyA','KeyD']){
  emit('window','keydown',{code,repeat:false});
  emit('window','keyup',{code});
 }
 expect(input.consumeMoveAxesForPlayerTick().x).toBe(1);
 expect(input.consumeMoveAxesForPlayerTick().x).toBe(0);
 // Reverse without any held key: the last genuine S tap wins.
 for(const code of ['KeyS','KeyW','KeyS']){
  emit('window','keydown',{code,repeat:false});
  emit('window','keyup',{code});
 }
 expect(input.consumeMoveAxesForPlayerTick().y).toBe(-1);
 expect(input.consumeMoveAxesForPlayerTick().y).toBe(0);
});

test('SOURCE held movement persists but same-tick opposite taps cancel',()=>{
 const {input,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 emit('window','keydown',{code:'KeyW',repeat:false});
 expect(input.consumeMoveAxesForPlayerTick().y).toBe(1);
 expect(input.consumeMoveAxesForPlayerTick().y).toBe(1);
 emit('window','keydown',{code:'KeyS',repeat:false});
 emit('window','keyup',{code:'KeyS'});
 expect(input.consumeMoveAxesForPlayerTick().y).toBe(0);
 expect(input.consumeMoveAxesForPlayerTick().y).toBe(1);
 emit('window','keyup',{code:'KeyW'});
 expect(input.consumeMoveAxesForPlayerTick().y).toBe(0);
});

test('SOURCE does not replay tap axes after lock loss, STAGING or life transition',()=>{
 const {input,canvas,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 emit('window','keydown',{code:'KeyW',repeat:false});
 emit('window','keyup',{code:'KeyW'});
 expect(input.consumeMoveAxesForPlayerTick().y).toBe(0);
 input.setSourcePrestartMovementBlocked(false);
 emit('window','keydown',{code:'KeyD',repeat:false});
 emit('window','keyup',{code:'KeyD'});
 input.setCombatInputActive(false);
 input.setCombatInputActive(true);
 expect(input.consumeMoveAxesForPlayerTick().x).toBe(0);
 emit('window','keydown',{code:'KeyD',repeat:false});
 emit('window','keyup',{code:'KeyD'});
 Object.defineProperty(document,'pointerLockElement',{value:null,writable:true});
 expect(input.consumeMoveAxesForPlayerTick().x).toBe(0);
 emit('window','pointerlockchange');
 Object.defineProperty(document,'pointerLockElement',{value:canvas,writable:true});
 expect(input.consumeMoveAxesForPlayerTick().x).toBe(0);
 emit('window','keydown',{code:'KeyD',repeat:false});
 expect(input.consumeMoveAxesForPlayerTick().x).toBe(1);
});

test('SOURCE movement taps reject OS repeat and shortcut-modified keys; QA unaffected',()=>{
 const {input,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 emit('window','keydown',{code:'KeyW',repeat:true});
 emit('window','keydown',{code:'KeyA',repeat:false,ctrlKey:true});
 expect(input.consumeMoveAxesForPlayerTick().x).toBe(0);
 expect(input.consumeMoveAxesForPlayerTick().y).toBe(0);
 const deterministic=createInput(true);
 deterministic.input.setQaAxis(-.4,.8);
 expect(deterministic.input.consumeMoveAxesForPlayerTick())
  .toMatchObject({x:-.4,y:.8});
 deterministic.input.clearQaAxis();
});

test('SOURCE 60Hz fast BRELLA right-click gives exactly one true shield tick with real movement penalty',()=>{
 const {input,emit}=lockedInput();
 emit('canvas','pointerdown',{button:2});
 emit('canvas','pointerup',{button:2});
 expect(input.secondaryHeld).toBe(false);
 const player={setWeaponMoveMultiplier:vi.fn(),requestWeaponDodge:vi.fn(()=>true)};
 const weapons={
  currentPlayerWeapon:{weaponClass:'BRELLA'},
  getMovementMultiplier:vi.fn((_fire:boolean,secondary:boolean)=>secondary?.74:1)
 };
 const step=()=>applyB379NativePlayerWeaponMobility({
  input,player,weapons,humanAlive:true,realPointerLocked:true,
  sourceRoundPhase:'PLAYING',stopped:false,canonicalSourceRound:true
 });
 const a=step();
 expect(a).toEqual({movementMultiplier:.74,
  realDodgeAccepted:false,realBrellaGuardTap:true,releasedSecondaryTap:true});
 expect(weapons.getMovementMultiplier).toHaveBeenCalledWith(false,true);
 expect(player.setWeaponMoveMultiplier).toHaveBeenCalledWith(.74);
 expect(player.requestWeaponDodge).not.toHaveBeenCalled();
 const b=step();
 expect(b).toEqual({movementMultiplier:1,
  realDodgeAccepted:false,realBrellaGuardTap:false,releasedSecondaryTap:false});
 expect(weapons.getMovementMultiplier).toHaveBeenLastCalledWith(false,false);
});

test('SOURCE held BRELLA stays held, and quick right-click never arms a noncanonical guard',()=>{
 const {input,emit}=lockedInput();
 const player={setWeaponMoveMultiplier:vi.fn(),requestWeaponDodge:vi.fn(()=>true)};
 const weapons={currentPlayerWeapon:{weaponClass:'BRELLA'},
  getMovementMultiplier:vi.fn((_fire:boolean,secondary:boolean)=>secondary?.74:1)};
 const step=(canonical:boolean)=>applyB379NativePlayerWeaponMobility({
  input,player,weapons,humanAlive:true,realPointerLocked:true,
  sourceRoundPhase:'PLAYING',stopped:false,canonicalSourceRound:canonical
 });
 emit('canvas','pointerdown',{button:2});
 expect(step(true).realBrellaGuardTap).toBe(false);
 expect(weapons.getMovementMultiplier).toHaveBeenLastCalledWith(false,true);
 emit('canvas','pointerup',{button:2});
 expect(step(true).realBrellaGuardTap).toBe(false);
 emit('canvas','pointerdown',{button:2});
 emit('canvas','pointerup',{button:2});
 expect(step(false).realBrellaGuardTap).toBe(false);
 expect(weapons.getMovementMultiplier).toHaveBeenLastCalledWith(false,false);
});

test('SOURCE short right-click keeps real DUALIES dodge but cannot become BRELLA shield or stale paused action',()=>{
 const {input,emit}=lockedInput();
 const player={setWeaponMoveMultiplier:vi.fn(),requestWeaponDodge:vi.fn(()=>true)};
 const weapons={currentPlayerWeapon:{weaponClass:'DUALIES'},
  getMovementMultiplier:vi.fn(()=>1)};
 const step=(alive=true,locked=true,stopped=false)=>applyB379NativePlayerWeaponMobility({
  input,player,weapons,humanAlive:alive,realPointerLocked:locked,
  sourceRoundPhase:'PLAYING',stopped,canonicalSourceRound:true
 });
 emit('canvas','pointerdown',{button:2});
 emit('canvas','pointerup',{button:2});
 expect(step()).toEqual({movementMultiplier:1,
  realDodgeAccepted:true,realBrellaGuardTap:false,releasedSecondaryTap:true});
 expect(player.requestWeaponDodge).toHaveBeenCalledOnce();
 emit('canvas','pointerdown',{button:2});
 emit('canvas','pointerup',{button:2});
 expect(step(false)).toEqual({movementMultiplier:1,
  realDodgeAccepted:false,realBrellaGuardTap:false,releasedSecondaryTap:true});
 // The input edge is consumed even if a nonplaying/unsafe state rejected it.
 expect(step()).toEqual({movementMultiplier:1,
  realDodgeAccepted:false,realBrellaGuardTap:false,releasedSecondaryTap:false});
 emit('canvas','pointerdown',{button:2});
 emit('canvas','pointerup',{button:2});
 expect(step(true,false,true).realDodgeAccepted).toBe(false);
 expect(step().realDodgeAccepted).toBe(false);
});

test('selected SOURCE F/G accept one actual press edge each, not duplicate non-repeat keydown or OS repeat',()=>{
 const {input,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 for(const [code,read] of [
  ['KeyF',()=>input.consumeSubPressed()],
  ['KeyG',()=>input.consumeSpecialPressed()]
 ] as const){
  emit('window','keydown',{code,repeat:false});
  expect(read()).toBe(true);
  expect(read()).toBe(false);
  emit('window','keydown',{code,repeat:false}); // duplicated down, no up
  expect(read()).toBe(false);
  emit('window','keydown',{code,repeat:true}); // native OS repeat
  expect(read()).toBe(false);
  emit('window','keyup',{code});
  emit('window','keydown',{code,repeat:false}); // actual new press
  expect(read()).toBe(true);
  emit('window','keyup',{code});
 }
});
test('selected SOURCE F/G release previous-life key state without late kit intent',()=>{
 const {input,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 for(const code of ['KeyF','KeyG'])
  emit('window','keydown',{code,repeat:false});
 input.setCombatInputActive(false); // real HP-zero life transition
 expect([input.consumeSubPressed(),input.consumeSpecialPressed()])
  .toEqual([false,false]);
 for(const code of ['KeyF','KeyG'])
  emit('window','keydown',{code,repeat:false}); // dead: no intent
 input.setCombatInputActive(true); // real 150-native-tick new life
 expect([input.consumeSubPressed(),input.consumeSpecialPressed()])
  .toEqual([false,false]);
 for(const code of ['KeyF','KeyG'])
  emit('window','keydown',{code,repeat:true}); // stale physical repeat
 expect([input.consumeSubPressed(),input.consumeSpecialPressed()])
  .toEqual([false,false]);
 for(const code of ['KeyF','KeyG'])
  emit('window','keydown',{code,repeat:false}); // genuine new press
 expect([input.consumeSubPressed(),input.consumeSpecialPressed()])
  .toEqual([true,true]);
});
test('genuine SOURCE shortcut-modified mouse clicks never fire or arm a right-click action',()=>{
 const {input,emit}=lockedInput();
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 const initialPrimarySequence=input.primaryPressSequence;
 for(const modifier of [{altKey:true},{ctrlKey:true},{metaKey:true}]){
  emit('canvas','pointerdown',{button:0,...modifier});
  emit('canvas','pointerup',{button:0});
  emit('canvas','pointerdown',{button:2,...modifier});
  emit('canvas','pointerup',{button:2});
  expect([input.fireHeld,input.secondaryHeld,input.consumePrimaryPressed(),
   input.consumeSecondaryPressed()]).toEqual([false,false,false,false]);
 }
 expect(input.primaryPressSequence).toBe(initialPrimarySequence);
 // A later genuine unmodified click still reaches the same native KCC,
 // real projectile and BRELLA/DUALIES action paths exactly once.
 emit('canvas','pointerdown',{button:0});
 emit('canvas','pointerup',{button:0});
 emit('canvas','pointerdown',{button:2});
 emit('canvas','pointerup',{button:2});
 expect([input.consumePrimaryPressed(),input.consumeSecondaryPressed()])
  .toEqual([true,true]);
 expect([input.consumePrimaryPressed(),input.consumeSecondaryPressed()])
  .toEqual([false,false]);
 expect(input.primaryPressSequence).toBe(initialPrimarySequence+1);
});

test('native F4 curling spends the earlier charge once across same-tick release and repress',()=>{
  const {input,emit}=lockedInput();
  Object.defineProperty(document,'hasFocus',{value:()=>true});
  input.enableF4ProvisionalControls();
  const down=()=>emit('window','keydown',{code:'KeyF'});
  const up=()=>emit('window','keyup',{code:'KeyF'});
  let charge:number|null=null;
  const tick=(available=true)=>{
    const r=stepF4CurlingInput(charge,available,input.consumeSubPressed(),input.consumeF4SubReleased(),input.subHeld);
    charge=r.charge;
    return r;
  };
  down();
  for(let i=1;i<=28;i++)expect(tick()).toEqual({charge:i,release:null});
  up();down();
  expect(tick()).toEqual({charge:null,release:28});
  expect(tick(false).release).toBeNull();
  expect(tick()).toEqual({charge:null,release:null});
  up();
  expect(tick().release).toBeNull();
  down();up();
  expect(tick()).toEqual({charge:null,release:0});
  expect(tick().release).toBeNull();
});

test('F4 curling release requires a physical key and does not survive focus or life change',()=>{
  const {input,emit}=lockedInput();
  Object.defineProperty(document,'hasFocus',{value:()=>true});
  input.enableF4ProvisionalControls();
  const key=(n:string)=>emit('window',n,{code:'KeyF'});
  key('keyup');
  expect(input.consumeF4SubReleased()).toBe(false);
  key('keydown');key('keyup');emit('window','blur');
  expect([input.consumeSubPressed(),input.consumeF4SubReleased()]).toEqual([false,false]);
  key('keydown');key('keyup');input.setCombatInputActive(false);input.setCombatInputActive(true);
  expect([input.consumeSubPressed(),input.consumeF4SubReleased()]).toEqual([false,false]);
});

test('recovered Curling edge reaches one real paid launch with its original charge',()=>{
  const {input,emit}=lockedInput();
  Object.defineProperty(document,'hasFocus',{value:()=>true});
  input.enableF4ProvisionalControls();
  const stats={playerSubThrows:0} as PerformanceStats;
  const entity=new Entity();
  const slot={active:false,launchPoint:new Vec3(),position:new Vec3(),previousPosition:new Vec3(),
    velocity:new Vec3(),entity,curling:undefined as {plan:{fuse:number}}|undefined};
  // Real throw, kit and resource logic; a fixture slot deliberately does no
  // post-launch movement/raycasting. Those belong to physics/native tests.
  const sub=Object.assign(Object.create(SubWeaponSystem.prototype),{
    stats,resources:new PlayerResources(stats),f4Runtime:{},physics:{hasF4WholeResearchTrimesh:true},
    bombs:[slot],f4HumanRepeat:0,nextLaunchId:0,feedback:{subThrow:()=>{}}
  }) as SubWeaponSystem;
  let charge:number|null=null;
  function sample(){
    const r=stepF4CurlingInput(charge,sub.canStartF4HumanSub('curling-bomb'),
      input.consumeSubPressed(),input.consumeF4SubReleased(),input.subHeld);
    charge=r.charge;return r.release;
  }
  const key=(name:string)=>emit('window',name,{code:'KeyF'});
  try{
    expect(stats.playerInk).toBe(100);
    key('keydown');
    for(let frame=0;frame<28;frame++)expect(sample()).toBeNull();
    key('keyup');key('keydown');
    const released=sample();
    expect(released).toBe(28);
    expect(sub.tryThrow('curling-bomb',Team.A,new Vec3(1,2,3),new Vec3(4,1,0),undefined,released??0)).toBe(true);
    expect(stats.playerInk).toBe(35);
    expect(stats.playerSubThrows).toBe(1);
    expect(slot.curling?.plan.fuse).toBe(154);
    expect([slot.velocity.x,slot.velocity.y,slot.velocity.z]).toEqual([8,-2,0]);
    expect(sample()).toBeNull();
    expect(sub.tryThrow('curling-bomb',Team.A,new Vec3(),new Vec3(1,0,0),undefined,0)).toBe(false);
    expect(stats.playerInk).toBe(35);
    expect(stats.playerSubThrows).toBe(1);
  }finally{entity.destroy();}
});

test.each(['tap','hold','cancel','not-active','input-closed'] as const)(
 'Stamp uses exactly one real paid throw for completed right-click intent (%s)',mode=>{
  const {input,emit}=lockedInput();
  vi.stubGlobal('document',{...document,pointerLockElement:document.pointerLockElement,hasFocus:()=>true});
  input.enableF4ProvisionalControls();
  const canvas=document.pointerLockElement;
  const player={setWeaponMoveMultiplier:vi.fn(),requestWeaponDodge:vi.fn(()=>true)};
  const weapons={currentPlayerWeapon:{weaponClass:'SPLATANA'},getMovementMultiplier:()=>1};
  const launchThrow=vi.fn(()=>true),swing=vi.fn(()=>true),finish=vi.fn(),commit=vi.fn(()=>true);
  const port=new PhysicalSpecialPort720({roundId:'test-round',host:{prepare:()=>({
    config:{firstSwingF:0,repeatF:10,throwDelayF:3},ops:{launchThrow,swing},commit,finish,abort:()=>{}
  })}});
  const key={roundId:'test-round',actorId:'human',lifeId:'test-life'};
  expect(port.begin({...key,tick:10,team:Team.A,special:'ultraStamp',input:{weapon:'ink-saber'}})).toBe(true);
  let past=false;
  const step=(tick:number)=>{
   if(input.consumeF4CombatCancellation()&1)past=false;
   const mobility=applyB379NativePlayerWeaponMobility({
    input,player,weapons,humanAlive:true,realPointerLocked:document.pointerLockElement===canvas,
    sourceRoundPhase:'PLAYING',stopped:false,canonicalSourceRound:true,weaponInputBlocked:true
   });
   const state=resolveF4SpecialSecondary({
    open:mode!=='input-closed',held:input.secondaryHeld,previous:past,
    fastTap:mobility.releasedSecondaryTap,allowFastStampThrow:mode!=='not-active'
   });
   past=state.held;
   return port.step({...key,tick,input:{holdThrow:state.holdThrow,releaseThrow:state.releaseThrow}});
  };
  emit('canvas','pointerdown',{button:2,pointerType:'mouse',buttons:2});
  if(mode==='hold'||mode==='cancel')step(11);
  if(mode==='cancel')emit('canvas','pointercancel');
  else emit('canvas','pointerup',{button:2,pointerType:'mouse',buttons:0});
  step(12);
  expect(launchThrow).not.toHaveBeenCalled();
  step(13);step(14);step(15);step(16);
  if(mode==='tap'||mode==='hold'){
   expect(launchThrow).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({tick:15}));
   expect(finish).toHaveBeenCalledWith('thrown',15,null);
  }else expect(launchThrow).not.toHaveBeenCalled();
  expect(commit).toHaveBeenCalledTimes(1);expect(swing).not.toHaveBeenCalled();
  expect(player.requestWeaponDodge).not.toHaveBeenCalled();
 });

test.each(['pointermove','pointerup'])('native F4 cancels combat on modified %s even after a missed modifier keydown',(kind)=>{
 const {input,emit}=lockedInput();
 Object.defineProperty(document,'hasFocus',{value:()=>true});
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 input.enableF4ProvisionalControls();
 emit('window','keydown',{code:'KeyW'});
 emit('canvas','pointerdown',{button:0,buttons:1,pointerType:'mouse'});
 emit('canvas','pointermove',{button:2,buttons:3,pointerType:'mouse'});
 expect([input.fireHeld,input.secondaryHeld]).toEqual([true,true]);
 emit(kind==='pointerup'?'window':'canvas',kind,
  {button:kind==='pointerup'?2:-1,buttons:kind==='pointerup'?1:3,pointerType:'mouse',ctrlKey:true});
 expect(input.consumeF4CombatCancellation()).toBe(3);
 expect([input.fireHeld,input.secondaryHeld,input.consumePrimaryPressed(),
  input.consumeSecondaryPressed(),input.consumeMoveAxesForPlayerTick().y])
  .toEqual([false,false,false,false,0]);
 // An unmodified move with held buttons cannot invent fresh presses.
 emit('canvas','pointermove',{button:-1,buttons:3,pointerType:'mouse'});
 expect([input.fireHeld,input.secondaryHeld]).toEqual([false,false]);
 emit('canvas','pointerdown',{button:0,buttons:1,pointerType:'mouse'});
 expect(input.consumePrimaryPressed()).toBe(true);
});

test('native F4 does not turn a shortcut-modified F release into a charged throw',()=>{
 const {input,emit}=lockedInput();
 Object.defineProperty(document,'hasFocus',{value:()=>true});
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 input.enableF4ProvisionalControls();
 emit('window','keydown',{code:'KeyF'});
 expect(input.consumeSubPressed()).toBe(true);
 emit('window','keyup',{code:'KeyF',altKey:true});
 expect([input.consumeF4CombatCancellation(),input.consumeF4SubReleased(),input.subHeld])
  .toEqual([3,false,false]);
 emit('window','keydown',{code:'KeyF'});
 emit('window','keyup',{code:'KeyF'});
 expect([input.consumeSubPressed(),input.consumeF4SubReleased()]).toEqual([true,true]);
});

test.each([
 ['KeyD','KeyA','KeyW',{x:-1,y:1}],['KeyW','KeyS','KeyD',{x:1,y:-1}],
] as const)('F4 keeps the newly held direction when %s rolls over to %s before the next movement tick',(old,next,orthogonal,expected)=>{
 const {input,emit}=lockedInput();
 Object.defineProperty(document,'hasFocus',{value:()=>true});
 input.enableF4ProvisionalControls();
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 for(const code of [old,next,orthogonal])emit('window','keydown',{code,repeat:false});
 emit('window','keyup',{code:old});
 expect({x:input.moveX,y:input.moveY}).toEqual(expected);
 expect({...input.consumeMoveAxesForPlayerTick()}).toEqual(expected);
 expect({...input.consumeMoveAxesForPlayerTick()}).toEqual(expected);
});


test('F4 preserves neutral while opposed keys are actually held and for a short counter-tap',()=>{
 const {input,emit}=lockedInput();
 Object.defineProperty(document,'hasFocus',{value:()=>true});
 input.enableF4ProvisionalControls();
 input.setSourcePrestartMovementBlocked(true);
 input.setSourcePrestartMovementBlocked(false);
 const press=(code:string)=>emit('window','keydown',{code,repeat:false});
 const release=(code:string)=>emit('window','keyup',{code});
 press('KeyD');press('KeyA');
 expect(input.consumeMoveAxesForPlayerTick().x).toBe(0);
 release('KeyA');
 expect(input.consumeMoveAxesForPlayerTick().x).toBe(1);
 release('KeyD');
 press('KeyD');press('KeyA');release('KeyA');
 expect(input.consumeMoveAxesForPlayerTick().x).toBe(0);
 expect(input.consumeMoveAxesForPlayerTick().x).toBe(1);
});
