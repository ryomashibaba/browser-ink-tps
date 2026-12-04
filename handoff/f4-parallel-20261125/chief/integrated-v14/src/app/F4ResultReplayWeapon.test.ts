import f4EntryHtml from '../../play-f4.html?raw';
import {afterEach,describe,expect,it,vi} from 'vitest';
import {f4CanChooseReplayWeapon} from './F4MatchFlowExtras.mjs';
import {UndertowF3PlayablePreviewApp} from './UndertowF3PlayablePreviewApp';
import {sourceF4WholeBootWeapon,sourcePlayPortalReturnUrl,SOURCE_PLAY_WEAPON_STORAGE_KEY} from './SourcePlayPortal';
import {DEFAULT_WEAPON_ID,WEAPON_ORDER} from '../weapons/WeaponCatalog';
import {NativeSourceRoundClock} from './NativeSourceRoundClock';
import {subWeaponProfile,weaponKit} from '../weapons/WeaponKitCatalog';

const f4='http://127.0.0.1:4176/?t21Play=preview&t21QaDrive=source&t21W10B183=firstDropPlay&'+
 't21W10B192=humanCombat&t21W10B203=fullRound&t21W10B441=sourceFrontline&t21W10B448=realA3Front&'+
 't21F4Central=research&t21F4Terrain=original&t21F4Trimesh=full';
const priorWeapon='ink-saber';
const pageRestored=(persisted:boolean)=>Object.assign(new Event('pageshow'),{persisted});

const make=()=>{
 const replay={hidden:false,disabled:false,style:{display:''}};
 const finish={hidden:false,style:{display:''},dataset:{t21B59State:'FINISHED'},
  querySelector:()=>replay};
 const doc={pointerLockElement:null as object|null};
 const location={href:f4+'&t21W10B389='+priorWeapon,assign:vi.fn<(href:string)=>void>(),reload:vi.fn()};
 const page=new EventTarget(),storage={setItem:vi.fn()};
 vi.stubGlobal('document',doc);vi.stubGlobal('window',Object.assign(page,{location,localStorage:storage}));
 const app=Object.assign(Object.create(UndertowF3PlayablePreviewApp.prototype) as {
  replayF4WithAnotherWeapon(weapon:string):boolean;
  restart():void;
  leaveFinishedSourceForMenu():boolean;
 }, {
  b203FullRound:true,f4ProvisionalTurfRequested:true,f4SpecialProbe:false,f4WholeCpuConnected:true,
  paused:true,matchState:'TIME_UP',stopReason:null as string|null,
  canvas:{},clock:{tick:10831},roundClock:{remainingSeconds:0},f4ResearchMode:true,
  b58SessionBoard:{finish},projectiles:{currentPlayerWeapon:{id:priorWeapon}},
  rawStage:{solids:Array(25),paintSurfaces:Array(17),navigationLinks:Array(26)},
  b45SourceSurfaces:[{isScoreable:false}],survey:{snapshot:()=>({active:false})},galleryIndex:-1
 });
 // An own property permits the same test on the legacy base and with the round-clock patch.
 Object.defineProperty(app,'remainingSeconds',{value:0});
 return {app,doc,finish,replay,location,page,storage};
};
afterEach(()=>vi.unstubAllGlobals());

describe('F4 end-of-match choose a new weapon',()=>{
 it('shows the chooser only with the existing real replay controls and unlocked finished overlay',()=>{
  const frame={matchState:'TIME_UP',playerView:true,stopped:false,paused:true};
  const gate={finishedVisible:true,nativeReplayAvailable:true,pointerLocked:false};
  expect(f4CanChooseReplayWeapon(frame,gate)).toBe(true);
  for(const invalid of [{matchState:'PLAYING'},{playerView:false},{paused:false},{stopped:true}])
   expect(f4CanChooseReplayWeapon({...frame,...invalid},gate)).toBe(false);
  for(const invalid of [{finishedVisible:false},{nativeReplayAvailable:false},{pointerLocked:true}])
   expect(f4CanChooseReplayWeapon(frame,{...gate,...invalid})).toBe(false);
 });

 it('navigates each alternate real kit without changing the finished world',()=>{
  for(const next of WEAPON_ORDER.filter(id=>id!==priorWeapon)){
   const {app,location,storage}=make();
   expect(app.replayF4WithAnotherWeapon(next)).toBe(true);
   expect(location.assign).toHaveBeenCalledTimes(1);
   expect(storage.setItem).toHaveBeenCalledExactlyOnceWith(SOURCE_PLAY_WEAPON_STORAGE_KEY,next);
   expect(location.reload).not.toHaveBeenCalled();
   const url=location.assign.mock.calls[0]![0];
   expect(sourceF4WholeBootWeapon(url)).toBe(next===DEFAULT_WEAPON_ID?null:next);
   const destination=new URL(url);
   destination.searchParams.delete('t21W10B389');
   expect(destination.href).toBe(f4);
   expect(app.projectiles.currentPlayerWeapon.id).toBe(priorWeapon);
   expect(app.clock.tick).toBe(10831);
   expect(app.matchState).toBe('TIME_UP');
  }
 });

 it('commits only the first explicit new-world intent across the result button and alternate picker',()=>{
  for(const alternateFirst of [false,true]){
   const {app,location,page,storage}=make();
   if(alternateFirst)expect(app.replayF4WithAnotherWeapon(DEFAULT_WEAPON_ID)).toBe(true);
   else app.restart();
   app.restart();
   expect(app.replayF4WithAnotherWeapon('needle-smg')).toBe(false);
   expect(location.reload).toHaveBeenCalledTimes(alternateFirst?0:1);
   expect(location.assign).toHaveBeenCalledTimes(alternateFirst?1:0);
   expect(storage.setItem).toHaveBeenCalledTimes(alternateFirst?1:0);
   expect(app.projectiles.currentPlayerWeapon.id).toBe(priorWeapon);
   expect(app.matchState).toBe('TIME_UP');
   page.dispatchEvent(pageRestored(false));
   expect(app.replayF4WithAnotherWeapon('needle-smg')).toBe(false);
   page.dispatchEvent(pageRestored(true));
   expect(app.replayF4WithAnotherWeapon('needle-smg')).toBe(true);
  }
 });

 it('leaving for the canonical mode menu cannot race a rematch or strand the restored result',()=>{
  const {app,location,page,finish}=make();
  const menu=sourcePlayPortalReturnUrl(location.href);
  expect(menu).not.toBeNull();
  finish.hidden=true;
  expect(app.leaveFinishedSourceForMenu()).toBe(false);
  finish.hidden=false;
  expect(app.leaveFinishedSourceForMenu()).toBe(true);
  expect(app.replayF4WithAnotherWeapon(DEFAULT_WEAPON_ID)).toBe(false);
  app.restart();
  expect(location.assign.mock.calls).toEqual([[menu]]);
  expect(location.reload).not.toHaveBeenCalled();
  page.dispatchEvent(pageRestored(true));
  expect(app.replayF4WithAnotherWeapon(DEFAULT_WEAPON_ID)).toBe(true);
  expect(app.leaveFinishedSourceForMenu()).toBe(false);
  expect(app.matchState).toBe('TIME_UP');
 });

 it('leaving and both replay actions reject foreign pointer lock',()=>{
  const {app,doc,location}=make();
  doc.pointerLockElement={};
  app.restart();
  expect(app.leaveFinishedSourceForMenu()).toBe(false);
  expect(app.replayF4WithAnotherWeapon(DEFAULT_WEAPON_ID)).toBe(false);
  expect(location.assign).not.toHaveBeenCalled();
  expect(location.reload).not.toHaveBeenCalled();
 });

 it('allows a new choice after browser navigation is refused and never clears old results',()=>{
  const {app,location,storage}=make();
  location.assign.mockImplementationOnce(()=>{throw Error('navigation denied');});
  expect(app.replayF4WithAnotherWeapon(DEFAULT_WEAPON_ID)).toBe(false);
  expect(storage.setItem).not.toHaveBeenCalled();
  expect(app.replayF4WithAnotherWeapon('needle-smg')).toBe(true);
  expect(storage.setItem).toHaveBeenCalledExactlyOnceWith(SOURCE_PLAY_WEAPON_STORAGE_KEY,'needle-smg');
  expect(app.clock.tick).toBe(10831);
  expect(app.matchState).toBe('TIME_UP');
 });

 it('can boot the selected kit even when browser storage cannot be reached',()=>{
  const {app,location,page}=make();
  Object.defineProperty(page,'localStorage',{get:()=>{throw Error('storage disabled');}});
  expect(app.replayF4WithAnotherWeapon('needle-smg')).toBe(true);
  const url=location.assign.mock.calls[0]![0];
  expect(sourceF4WholeBootWeapon(url)).toBe('needle-smg');
 });

 it('does not navigate for forged, same-kit, unsafe, live, locked or stopped requests',()=>{
  for(const invalid of ['not-an-installed-kit',priorWeapon]){
   const {app,location}=make();
   expect(app.replayF4WithAnotherWeapon(invalid)).toBe(false);
   expect(location.assign).not.toHaveBeenCalled();
  }
  for(const block of [
   (s:ReturnType<typeof make>)=>{s.location.href+='&scoreable=1';},
   (s:ReturnType<typeof make>)=>{s.location.href=s.location.href.replace('127.0.0.1','example.com');},
   (s:ReturnType<typeof make>)=>{s.app.matchState='PLAYING';},
   (s:ReturnType<typeof make>)=>{s.app.stopReason='F4_STOP';},
   (s:ReturnType<typeof make>)=>{s.app.clock.tick=10799;},
   (s:ReturnType<typeof make>)=>{s.app.b45SourceSurfaces[0]!.isScoreable=true;},
   (s:ReturnType<typeof make>)=>{s.app.f4WholeCpuConnected=false;},
   (s:ReturnType<typeof make>)=>{s.doc.pointerLockElement={};},
   (s:ReturnType<typeof make>)=>{s.finish.hidden=true;},
   (s:ReturnType<typeof make>)=>{s.replay.disabled=true;}
  ]){
   const context=make();block(context);
   expect(context.app.replayF4WithAnotherWeapon(DEFAULT_WEAPON_ID)).toBe(false);
   expect(context.location.assign).not.toHaveBeenCalled();
   expect(context.location.reload).not.toHaveBeenCalled();
  }
 });
 it('hands an accepted F4 result kit to fresh STAGING, not the finished match',()=>{
  const old=make();
  const entry=f4EntryHtml
   .match(/<script type="module">([\s\S]*?)<\/script>/)?.[1];
  if(!entry)throw Error('missing F4 entry module');
  const entryLocation=Object.assign(new URL('http://127.0.0.1:4176/play-f4.html'),
   {replace:(href:string)=>{old.location.href=href;}});
  const map=new Map([['t21F4SpecialProbe','physical']]);
  const entryPoint=new Function('URL','window','document','dev',
   entry.replace('import.meta.env?.DEV===true','dev'));
  const tab={location:entryLocation,sessionStorage:{setItem:(k:string,v:string)=>map.set(k,v),
   getItem:(k:string)=>map.get(k)??null,removeItem:(k:string)=>map.delete(k)}};
  const entryDom={getElementById:()=>({textContent:''})};
  entryPoint(URL,tab,entryDom,false);
  expect(map.has('t21F4ProvisionalTurf')).toBe(false);
  entryPoint(URL,tab,entryDom,true);
  expect(old.location.href).toBe(f4);
  expect(map.get('t21F4ProvisionalTurf')).toBe('on');
  expect(map.has('t21F4SpecialProbe')).toBe(false);
  const kit='canopy-guard';
  const finishedClock=new NativeSourceRoundClock();
  for(let i=0;i<10_800;i++)finishedClock.advancePlayingTick();
  Object.assign(old.app,{roundClock:finishedClock});
  expect(old.app.replayF4WithAnotherWeapon(kit)).toBe(true);
  const next=old.location.assign.mock.calls[0]![0];
  expect(old.app.clock.tick).toBe(10831);
  expect(finishedClock.tick).toBe(10_800);
  expect(old.app.projectiles.currentPlayerWeapon.id).toBe(priorWeapon);
  const staging=Object.create(UndertowF3PlayablePreviewApp.prototype) as {
   applySourceBootReplayKit(href:string):boolean; acceptNativeCanvasLock():boolean;
   f4WholeCpuConnected:boolean; f4WholeTrimeshInstalled:boolean;
   b203EverLockedRealPointer:boolean; paused:boolean; matchState:string; remainingSeconds:number;
  };
  const choose=vi.fn();
  const canvas={dataset:{}};
  const freshClock=new NativeSourceRoundClock();
  const stats={playerSubWeaponName:'initial kit'};
  Object.assign(staging,{clock:{tick:0},roundClock:freshClock,matchState:'STAGING',
   stopReason:null,paused:true,b203FullRound:true,b203EverLockedRealPointer:false,
   f4WholeTrimeshRequested:true,f4WholeTrimeshInstalled:false,f4WholeCpuConnected:false,
   f4ProvisionalTurfRequested:true,f4SpecialProbe:false,f4SharedBombsEnabled:true,
   canvas,stats,projectiles:{setPlayerWeapon:choose},survey:{snapshot:()=>({active:false})},
   galleryIndex:-1,ink:{readF4ProvisionalTurf:()=>({status:'LIVE'})},refresh:vi.fn(),
   refreshB25PaintRun:vi.fn(),input:{cancelF4FocusInput:vi.fn()}});
  const doc={pointerLockElement:null as typeof canvas|null,hidden:false,
   hasFocus:()=>true,exitPointerLock:vi.fn()};
  vi.stubGlobal('document',doc);
  expect(staging.applySourceBootReplayKit(next+'&scoreable=1')).toBe(false);
  expect(choose).not.toHaveBeenCalled();
  expect(staging.applySourceBootReplayKit(next)).toBe(true);
  expect(choose).toHaveBeenCalledExactlyOnceWith(kit);
  expect(stats.playerSubWeaponName).toBe(subWeaponProfile(weaponKit(kit,true).sub).displayName);
  expect(staging.remainingSeconds).toBe(180);
  expect(freshClock.tick).toBe(0);
  doc.pointerLockElement=canvas;
  expect(staging.acceptNativeCanvasLock()).toBe(false);
  expect(doc.exitPointerLock).toHaveBeenCalledOnce();
  expect(staging.b203EverLockedRealPointer).toBe(false);
  staging.f4WholeTrimeshInstalled=true;
  staging.f4WholeCpuConnected=true;
  expect(staging.acceptNativeCanvasLock()).toBe(true);
  expect(staging.paused).toBe(false);
  expect(staging.matchState).toBe('STAGING');
  expect(freshClock.tick).toBe(0);
  expect(staging.applySourceBootReplayKit(next)).toBe(false);
  expect(choose).toHaveBeenCalledTimes(1);
 });

});
