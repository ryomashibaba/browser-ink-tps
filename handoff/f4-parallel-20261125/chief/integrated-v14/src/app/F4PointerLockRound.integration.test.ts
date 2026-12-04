import {afterEach,expect,it,vi} from 'vitest';
import {UndertowF3PlayablePreviewApp} from './UndertowF3PlayablePreviewApp';
import {F4PointerLockRequest} from './F4PointerLockRequest';
import {NativeSourceRoundClock} from './NativeSourceRoundClock';
import {PlayerInput} from '../input/PlayerInput';

const setup=(started=true)=>{
 const canvas={dataset:{} as Record<string,string>}, exit=vi.fn();
 let focused=true;
 const doc={pointerLockElement:null as typeof canvas|null,hidden:false,hasFocus:()=>focused,exitPointerLock:exit};
 vi.stubGlobal('document',doc);
 const request=new F4PointerLockRequest(), accepted=vi.fn(), rejected=vi.fn();
 const score={a:21,b:18}, scene={level:'Undertow'};
 const roundClock=new NativeSourceRoundClock();
 if(started)for(let i=0;i<900;i++)roundClock.advancePlayingTick();
 const app=Object.assign(Object.create(UndertowF3PlayablePreviewApp.prototype),{
  canvas, matchState:started?'PLAYING':'STAGING', stopReason:null, b203FullRound:true,
  b203EverLockedRealPointer:started, nativeLiveSourcePrestart:true, f4WholeTrimeshRequested:true,
  f4WholeTrimeshInstalled:true, survey:{snapshot:()=>({active:false})},galleryIndex:-1,
  paused:!started,resumeAfterRealPointerLock:false,b25Run:{snapshot:()=>({status:'IDLE'})},
  roundClock,score,scene,refresh:vi.fn(),refreshB25PaintRun:vi.fn(),
  f4LiveWorldPending:()=>false,f4InitialScorePending:()=>false,
  cpu:{clearF4LeadHistory:vi.fn()},projectiles:{cancelUnreleasedNativeSourceHumanFire:vi.fn()},
  player:{releaseTwinCometsStance:vi.fn()},
 }) as {
  handleRoundFocusLoss(request:F4PointerLockRequest):void;
  observeCoordinatedF4CanvasLock(request:F4PointerLockRequest,accepted:()=>void):void;
  b203EverLockedRealPointer:boolean; matchState:string; paused:boolean;
  remainingSeconds:number; score:typeof score; scene:typeof scene;
  f4LiveWorldPending:()=>boolean;
 };
 const blur=()=>{focused=false;app.handleRoundFocusLoss(request);};
 const grant=()=>{doc.pointerLockElement=canvas;app.observeCoordinatedF4CanvasLock(request,accepted);};
 const ok=()=>{let resolve!:()=>void;
  const pending=new Promise<void>(r=>{resolve=r;});
  expect(request.begin(focused,()=>pending,()=>{canvas.dataset.t21F4PointerLockRequest='REQUESTED';},rejected)).toBe(true);
  return resolve;
 };
 return {app,canvas,doc,exit,blur,grant,ok,request,focus:()=>{focused=true;},
  accepted,rejected,score,scene};
};
afterEach(()=>vi.unstubAllGlobals());

it('rejects a lock delivered after blur and focus, then resumes the same paused match on a fresh click',async()=>{
 const h=setup();h.blur();h.focus();
 const old=h.ok();h.blur();h.focus();old();await Promise.resolve();h.grant();
 expect(h.app.paused).toBe(true);
 expect(h.exit).toHaveBeenCalledOnce();
 expect(h.accepted).not.toHaveBeenCalled();
 expect(h.canvas.dataset.t21F4PointerLockRequest).not.toBe('LOCKED');
 h.doc.pointerLockElement=null;
 const next=h.ok();h.grant(); // Browser event can precede Promise.
 expect(h.app.paused).toBe(true);
 next();await Promise.resolve();
 expect(h.app.paused).toBe(false);
 expect(h.accepted).toHaveBeenCalledOnce();
 expect(h.app.remainingSeconds).toBe(165);
 expect(h.app.score).toBe(h.score);
 expect(h.app.scene).toBe(h.scene);
});

it('does not issue two unlocks while blur cancels a browser-reported lock that has not yet resolved',async()=>{
 const h=setup();h.blur();h.focus();const resolve=h.ok();
 h.grant();expect(h.app.paused).toBe(true);
 h.blur(); // Model a document that unlocks asynchronously.
 expect(h.exit).toHaveBeenCalledOnce();
 resolve();await Promise.resolve();
 expect(h.accepted).not.toHaveBeenCalled();
 expect(h.canvas.dataset.t21F4PointerLockRequest).toBe('IDLE');
});

it('does not start a new round if initialization or the round phase changed during the gesture',async()=>{
 const h=setup(false);
 const pending=h.ok();pending();await Promise.resolve();
 h.app.f4LiveWorldPending=()=>true;h.grant();
 expect(h.app.b203EverLockedRealPointer).toBe(false);
 expect(h.exit).toHaveBeenCalledOnce();
 expect(h.accepted).not.toHaveBeenCalled();
 h.doc.pointerLockElement=null;h.app.f4LiveWorldPending=()=>false;
 const late=h.ok();h.app.matchState='TIME_UP';late();await Promise.resolve();h.grant();
 expect(h.app.paused).toBe(true);
 expect(h.exit).toHaveBeenCalledTimes(2);
 expect(h.accepted).not.toHaveBeenCalled();
});

it.each(['pagehide','manual-pause','grant-gap'] as const)('clears pre-resume physical actions for %s and preserves fresh inputs',async operation=>{
 const h=setup();
 const target=()=>{const handlers=new Map<string,((ev:object)=>void)[]>();return {
  addEventListener:(key:string,fn:(ev:object)=>void)=>handlers.set(key,[...(handlers.get(key)??[]),fn]),
  emit:(key:string,ev:object)=>{for(const fn of handlers.get(key)??[])fn({preventDefault(){},...ev});}
 };};
 const win=target(),pointer=target();
 vi.stubGlobal('window',win);Object.assign(h.doc,target());Object.assign(h.canvas,pointer);
 const input=new PlayerInput(h.canvas as unknown as HTMLCanvasElement,false,true);
 input.enableF4ProvisionalControls();
 Object.assign(h.app,{input,f4ProvisionalTurfRequested:true,f4SpecialProbe:false});
 const tap=()=>{win.emit('keydown',{code:'KeyW'});win.emit('keydown',{code:'KeyF'});
  pointer.emit('pointerdown',{button:0});pointer.emit('pointerup',{button:0});};
 const pending=()=>[input.moveY,input.consumeSubPressed(),input.consumePrimaryPressed()];
 if(operation==='grant-gap'){
  h.app.paused=true;
  const granted=h.ok();h.grant();tap();granted();await Promise.resolve();
 }else{
  h.doc.pointerLockElement=h.canvas;tap();
  if(operation==='manual-pause')(h.app as unknown as {togglePause():void}).togglePause();
  else h.app.handleRoundFocusLoss(new F4PointerLockRequest());
  // The fake document intentionally has not dispatched pointerlockchange yet.
  expect(h.app.paused).toBe(true);expect(pending()).toEqual([0,false,false]);
  h.doc.pointerLockElement=null;
  const granted=h.ok();h.grant();granted();await Promise.resolve();
 }
 expect(h.app.paused).toBe(false);expect(pending()).toEqual([0,false,false]);
 tap();expect(pending()).toEqual([1,true,true]);
 expect(h.app.remainingSeconds).toBe(165);expect(h.app.score).toBe(h.score);
});

it('Escape can cancel the first click before browser lock and requires a new physical gesture',async()=>{
 const h=setup(false);
 const stale=h.ok();
 const handle=(h.app as unknown as {handleNativeRoundEscape(r:F4PointerLockRequest):void});
 handle.handleNativeRoundEscape(h.request);
 stale();await Promise.resolve();h.grant();
 expect(h.accepted).not.toHaveBeenCalled();
 expect(h.exit).toHaveBeenCalledOnce();
 expect(h.app.b203EverLockedRealPointer).toBe(false);
 expect(h.app.remainingSeconds).toBe(180);
 h.doc.pointerLockElement=null;
 const fresh=h.ok();fresh();await Promise.resolve();h.grant();
 expect(h.accepted).toHaveBeenCalledOnce();
 expect(h.app.b203EverLockedRealPointer).toBe(true);
});

it('cancels an observed grant that unlocks before its Promise, but ignores ungranted null',async()=>{
 const h=setup(false);
 const old=h.ok();
 const notify=(h.app as unknown as {
  observeCoordinatedF4LockLoss(r:F4PointerLockRequest):void;
 });
 notify.observeCoordinatedF4LockLoss(h.request);
 expect(h.request.hasPending).toBe(true);
 h.grant();
 expect(h.app.paused).toBe(true);
 h.doc.pointerLockElement=null;
 notify.observeCoordinatedF4LockLoss(h.request);
 expect(h.request.hasPending).toBe(false);
 expect(h.canvas.dataset.t21F4PointerLockRequest).toBe('IDLE');
 const fresh=h.ok();
 h.grant();
 old();await Promise.resolve();
 expect(h.app.paused).toBe(true);
 expect(h.accepted).not.toHaveBeenCalled();
 fresh();await Promise.resolve();
 expect(h.app.paused).toBe(false);
 expect(h.accepted).toHaveBeenCalledOnce();
 expect(h.app.remainingSeconds).toBe(180);
});
