import {afterEach,expect,it,vi} from 'vitest';
import {UndertowF3PlayablePreviewApp} from './UndertowF3PlayablePreviewApp';
import {F4PointerLockRequest} from './F4PointerLockRequest';
import {NativeSourceRoundClock} from './NativeSourceRoundClock';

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
 return {app,canvas,doc,exit,blur,grant,ok,focus:()=>{focused=true;},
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
