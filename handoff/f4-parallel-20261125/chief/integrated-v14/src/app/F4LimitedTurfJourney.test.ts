import {expect,it,vi} from 'vitest';
import {F4ProvisionalTurf} from '../ink/F4ProvisionalTurf.mjs';
import type {PaintSurface} from '../ink/PaintSurface';
import {f4TurfPresentation} from './F4PlayerPresentation.mjs';
import {UndertowF3PlayablePreviewApp} from './UndertowF3PlayablePreviewApp';
import {NativeSourceRoundClock} from './NativeSourceRoundClock';

it('offers a clearly unscored round when registered extra floors have no physical support, never a false winner',()=>{
 const base={id:'source-floor',baseFlags:17,normal:{y:1},widthCells:1,heightCells:1,
  widthMeters:1,heightMeters:1,cellSize:1,ownerGrid:Int8Array.of(1),flagsGrid:Uint8Array.of(17)};
 const extra={...base,id:'F4ProvisionalFloor:unsupported',ownerGrid:Int8Array.of(0)};
 const tally=new F4ProvisionalTurf([base,extra] as unknown as PaintSurface[],s=>s.id===base.id,true);
 const canvas={dataset:{t21F4ProvisionalFloors:'1'}};
 const node={hidden:true,textContent:''};
 const roundClock=new NativeSourceRoundClock();
 const app=Object.assign(Object.create(UndertowF3PlayablePreviewApp.prototype),{
  f4ProvisionalTurfRequested:true,f4SpecialProbe:false,f4WholeTrimeshInstalled:true,
  f4WholeCpuConnected:true,paused:true,matchState:'STAGING',stopReason:null,
  f4PointerLockIssue:'',b203EverLockedRealPointer:false,b203FullRound:true,
  f4WholeTrimeshRequested:true,survey:{snapshot:()=>({active:false})},galleryIndex:-1,
  ink:{readF4ProvisionalTurf:()=>tally.read()},canvas,roundClock,
  b202PauseOverlay:{querySelector:()=>node},refresh:vi.fn(),refreshB25PaintRun:vi.fn(),input:{cancelF4FocusInput:vi.fn()}
 }) as {
  f4InitialScorePending():boolean; refreshF4ReadyStatus():void;
  f4FloorRegistrationNotice():string; acceptNativeCanvasLock():boolean; paused:boolean;
 };
 vi.stubGlobal('document',{pointerLockElement:canvas,hidden:false,hasFocus:()=>true,exitPointerLock:vi.fn()});
 try{
  tally.scan(1);
  expect(app.f4InitialScorePending()).toBe(true);
  expect(app.acceptNativeCanvasLock()).toBe(false);
  tally.scan(1);
  expect(tally.read()).toMatchObject({status:'HOLD',reason:'NO_BACKED_ADDITIONAL_FLOOR',extraFloor:{registeredTiles:1}});
  expect(app.f4InitialScorePending()).toBe(false);
  expect(app.f4FloorRegistrationNotice()).toContain('勝敗なし');
  app.refreshF4ReadyStatus();
  expect(node.textContent).toContain('物理支持');
  expect(app.acceptNativeCanvasLock()).toBe(true);
  expect(app.paused).toBe(false);
  for(let i=0;i<10800;i++)roundClock.advancePlayingTick();
  const final=tally.finish(roundClock.tick);
  expect(final).toMatchObject({status:'HOLD',winner:'NONE',reason:'NO_BACKED_ADDITIONAL_FLOOR'});
  expect(f4TurfPresentation(final,'TIME_UP')).toMatchObject({kind:'HOLD',a:null,b:null});
  expect(f4TurfPresentation(final,'TIME_UP').detail).toContain('物理支持');
 }finally{vi.unstubAllGlobals();}
});
