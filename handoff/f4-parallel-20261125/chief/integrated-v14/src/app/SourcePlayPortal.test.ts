import {describe,it,expect} from 'vitest';
// @ts-ignore Node-only HTML source contract for the existing SOURCE menu.
import {readFileSync} from 'node:fs';
import {sourcePlayPortalDestinations,sourcePlayWeaponModeDestinations,
 sourcePlayPortalReturnUrl,
 sourcePlayFrontlineResearchUrl,sourceReplayHotkeyAction,
 sourceFinishedReplayAction,sourceFinishedReplayHref,
 f4OriginalLocalFinishedReplayEligible,
 f4OriginalLocalReplayHotkeyEligible,
 sourcePlayReadWeaponSelection,sourcePlayStoreWeaponSelection,SOURCE_PLAY_WEAPON_STORAGE_KEY,
 sourceCanonicalPlayableMode,sourceHumanFullRoundPrestartGuard,
 sourceFreshSelectedModeHref,
 sourceCoopPracticeFreshReplayHref,sourcePausedFreshRoundHref,
 sourceOriginalFallFreshWorldHref,SOURCE_ORIGINAL_FALL_STOP,
 sourceNativeReplayOwnsKeyR,
 sourceStoppedWorldMenuHref}
 from './SourcePlayPortal';
import {sourceCoopEligible} from './B193SourceCoopMode';
import {b384SourceCircuitHref,b384SourceCircuitSelected}
 from './B384SourceCircuit';
import {b389NativeBootWeapon} from './B389NativeSourceRoundReplay';
import {WEAPON_ORDER,DEFAULT_WEAPON_ID} from '../weapons/WeaponCatalog';
describe('fail-closed human SOURCE world can exit only to a clean mode menu',()=>{
 const root='https://example.org/browser-ink-tps/play-source.html';
 const urls=sourcePlayWeaponModeDestinations(root,'ink-saber');
 const valid=(href:string)=>({
  href,stopReason:'T21_F3_OUTSIDE_AUTHORIZED_PHYSICAL_SOURCE_RESET_REQUIRED',
  paused:true,pointerLocked:false,matchState:'PLAYING',
  originalSolids:25,originalPaint:17,originalLinks:26,scoreable:0
 });
 it('offers a fresh mode menu on canonical and view-flag human STOPs',()=>{
  for(const href of Object.values(urls)){
   const extra=new URL(href);extra.searchParams.set('t21W10B26','smartVisibility');
   expect(sourceCanonicalPlayableMode(extra.href)).toBeNull();
   expect(sourceStoppedWorldMenuHref(valid(extra.href))).toBe(root);
   expect(sourceStoppedWorldMenuHref({...valid(extra.href),
    stopReason:'T21_F3_UNEXPECTED_RUNTIME_FAIL_CLOSED'})).toBe(root);
  }
 });
 it('keeps live, QA, malformed and original-boundary-invalid worlds blocked',()=>{
  const x=valid(urls.combat);
  for(const changed of [
   {stopReason:null},{paused:false},{pointerLocked:true},
   {matchState:'TIME_UP'},{originalSolids:24},{originalPaint:16},
   {originalLinks:25},{scoreable:1}
  ])expect(sourceStoppedWorldMenuHref({...x,...changed})).toBeNull();
  for(const [key,value] of [
   ['production','true'],['scoreable','true'],
   ['t21QaInput','deterministic'],['t21W10B192','invalid'],
   ['t21W10B203','notFull']
  ] as const){
   const unsafe=new URL(urls.combat);unsafe.searchParams.set(key,value);
   expect(sourceStoppedWorldMenuHref(valid(unsafe.href))).toBeNull();
  }
 });
});

describe('SOURCE prestart guard for live human research-flag URLs',()=>{
 const menu='https://example.org/browser-ink-tps/play-source.html';
 const options=sourcePlayWeaponModeDestinations(menu,'ink-saber');
 it('keeps original 7/7 staging interlock for all four live modes with view flags',()=>{
  for(const href of Object.values(options)){
   expect(sourceHumanFullRoundPrestartGuard(href)).toBe(true);
   const extra=new URL(href);
   extra.searchParams.set('t21W10B26','smartVisibility');
   expect(sourceCanonicalPlayableMode(extra.href)).toBeNull();
   expect(sourceHumanFullRoundPrestartGuard(extra.href)).toBe(true);
  }
 });
 it('excludes deterministic QA, unsafe modes, missing authority and duplicates',()=>{
  for(const [key,val] of [
   ['t21QaInput','deterministic'],['production','1'],['scoreable','1'],
   ['t21W10B193','allyCoop'],['t21W10B192','invalid'],
   ['t21W10B203','notFull']
  ] as const){
   const u=new URL(options.combat);u.searchParams.set(key,val);
   expect(sourceHumanFullRoundPrestartGuard(u.href)).toBe(false);
  }
  const duplicate=new URL(options.combat);
  duplicate.searchParams.append('t21QaDrive','source');
  expect(sourceHumanFullRoundPrestartGuard(duplicate.href)).toBe(false);
  expect(sourceHumanFullRoundPrestartGuard('/invalid')).toBe(false);
 });
});

describe('T21 V28 repeated live SOURCE mode lookups stay strict',()=>{
 const menu='https://example.org/browser-ink-tps/play-source.html';
 const selected=sourcePlayWeaponModeDestinations(menu,'ink-saber');
 it('returns the same authentic mode across repeated gameplay/HUD reads',()=>{
  for(const [name,url] of Object.entries(selected))
   for(let tick=0;tick<120;tick++)
    expect(sourceCanonicalPlayableMode(url)).toBe(name);
 });
 it('revalidates changed query, path, mode and selected weapon URL',()=>{
  expect(sourceCanonicalPlayableMode(selected.combat)).toBe('combat');
  const injected=new URL(selected.combat);
  injected.searchParams.append('t21QaInput','deterministic');
  for(let tick=0;tick<10;tick++)
   expect(sourceCanonicalPlayableMode(injected.href)).toBeNull();
  expect(sourceCanonicalPlayableMode(selected.combat)).toBe('combat');
  expect(sourceCanonicalPlayableMode(selected.frontline)).toBe('frontline');
  expect(sourceCanonicalPlayableMode(selected.coop)).toBe('coop');
  const duplicate=new URL(selected.coop);
  duplicate.searchParams.append('t21W10B389','ink-saber');
  expect(sourceCanonicalPlayableMode(duplicate.href)).toBeNull();
  expect(sourceCanonicalPlayableMode(selected.coop)).toBe('coop');
  const otherPath=new URL(selected.combat);
  otherPath.pathname='/browser-ink-tps/other.html';
  expect(sourceCanonicalPlayableMode(otherPath.href)).toBeNull();
  expect(sourceCanonicalPlayableMode(selected.combat)).toBe('combat');
 });
});

describe('T21 real playable SOURCE game entry',()=>{
 it('launches authentic existing 12-weapon 180s SOURCE circuit',()=>{
  const d=sourcePlayPortalDestinations('https://example.org/browser-ink-tps/play-source.html');
  const u=new URL(d.circuit);
  expect(u.pathname).toBe('/browser-ink-tps/');
  expect(b384SourceCircuitSelected(u.searchParams)).toBe(true);
  expect(u.searchParams.get('t21W10B203')).toBe('fullRound');
  expect(u.searchParams.get('t21W10B384')).toBe('loadoutCircuit');
 });
 it('also exposes the existing native real-opponent research selection',()=>{
  const d=sourcePlayPortalDestinations('https://example.org/browser-ink-tps/play-source.html');
  const combat=new URL(d.combat);
  expect(combat.searchParams.get('t21W10B192')).toBe('humanCombat');
  expect(combat.searchParams.get('t21W10B183')).toBe('firstDropPlay');
  expect(combat.searchParams.has('t21W10B384')).toBe(false);
 });
 it('includes the existing actual 180s A1 cooperative SOURCE mission',()=>{
  const d=sourcePlayPortalDestinations('https://example.org/browser-ink-tps/play-source.html');
  const coop=new URL(d.coop);
  expect(sourceCoopEligible(coop.searchParams)).toBe(true);
  expect(coop.searchParams.get('t21W10B183')).toBe('firstDropPlay');
  expect(coop.searchParams.get('t21W10B203')).toBe('fullRound');
  expect(coop.searchParams.has('t21W10B192')).toBe(false);
 });
 it('lets authentic SOURCE players leave for menu without inherited QA',()=>{
  const d=sourcePlayPortalDestinations('https://example.org/browser-ink-tps/play-source.html');
  for(const u of Object.values(d))
   expect(sourcePlayPortalReturnUrl(u+'&production=1#inject'))
    .toBe('https://example.org/browser-ink-tps/play-source.html');
  expect(sourcePlayPortalReturnUrl('https://example.org/browser-ink-tps/'))
   .toBe(null);
  expect(sourcePlayPortalReturnUrl('javascript:alert(1)')).toBe(null);
 });
 it('discards injected QA shortcuts and never enables official turf',()=>{
  const d=sourcePlayPortalDestinations(
   'https://example.org/browser-ink-tps/play-source.html?'+
   't21QaInput=deterministic&cpuWarp=1&production=1#fake');
  for(const value of Object.values(d)){
   const u=new URL(value);
   expect(u.origin).toBe('https://example.org');
   expect(u.hash).toBe('');
   expect(u.pathname).toBe('/browser-ink-tps/');
   for(const key of ['t21QaInput','cpuWarp','production',
    'scoreable','t21W10B441','t21W10B448'])
    expect(u.searchParams.has(key)).toBe(false);
  }
 });
 it('refuses invalid or cross-page launch origins',()=>{
  expect(()=>sourcePlayPortalDestinations('javascript:alert(1)'))
   .toThrow('T21_SOURCE_PORTAL_INVALID_ORIGIN');
  expect(()=>sourcePlayPortalDestinations('https://example.org/index.html'))
   .toThrow('T21_SOURCE_PORTAL_INVALID_ORIGIN');
 });
});

describe('user-selected native SOURCE circuit entry preserves the existing weapon',()=>{
 it('carries the chosen weapon from genuine preview into a new 180s physical circuit',()=>{
  const old='https://example.org/browser-ink-tps/?t21Play=preview&'+
   't21QaDrive=source&cpuWarp=1&production=1#discard';
  for(const id of WEAPON_ORDER){
   const href=b384SourceCircuitHref(old,true,id);
   expect(href).not.toBeNull();
   const u=new URL(href!);
   expect(b384SourceCircuitSelected(u.searchParams)).toBe(true);
   expect(u.hash).toBe('');
   expect(u.searchParams.has('cpuWarp')).toBe(false);
   expect(u.searchParams.has('production')).toBe(false);
   expect(u.searchParams.get('t21W10B389'))
    .toBe(id===DEFAULT_WEAPON_ID?null:id);
   expect(b389NativeBootWeapon(u.searchParams))
    .toBe(id===DEFAULT_WEAPON_ID?null:id);
   const off=b384SourceCircuitHref(href!,false,id);
   expect(new URL(off!).searchParams.has('t21W10B389')).toBe(false);
   expect(new URL(off!).searchParams.has('t21W10B384')).toBe(false);
  }
 });
 it('denies an unknown weapon rather than constructing a forged world',()=>{
  expect(b384SourceCircuitHref('https://example.org/?t21Play=preview',
   true,'nonexistent')).toBeNull();
 });
});

describe('optional CPU B441/B448 original front game selection',()=>{
 it('adds only strict real existing CPU research flags to original combat URL',()=>{
  const page='https://example.org/browser-ink-tps/play-source.html';
  const mode=new URL(sourcePlayFrontlineResearchUrl(page));
  const normal=new URL(sourcePlayPortalDestinations(page).combat);
  expect(mode.origin).toBe(normal.origin);
  expect(mode.pathname).toBe(normal.pathname);
  for(const [key,value] of normal.searchParams)
   expect(mode.searchParams.get(key)).toBe(value);
  expect(mode.searchParams.get('t21W10B441')).toBe('sourceFrontline');
  expect(mode.searchParams.get('t21W10B448')).toBe('realA3Front');
  for(const name of ['production','scoreable','t21QaInput','t21W10B193'])
   expect(mode.searchParams.has(name)).toBe(false);
  expect(sourcePlayPortalReturnUrl(mode.href)).toBe(page);
 });
 it('default 3 game modes are untouched, user-injected params discarded',()=>{
  const page='http://127.0.0.1:4173/browser-ink-tps/play-source.html';
  const original=sourcePlayPortalDestinations(page);
  expect(Object.keys(original).sort()).toEqual(['circuit','combat','coop']);
  for(const u of Object.values(original)){
   expect(new URL(u).searchParams.has('t21W10B441')).toBe(false);
   expect(new URL(u).searchParams.has('t21W10B448')).toBe(false);
  }
  const opt=sourcePlayFrontlineResearchUrl(page+'?cpuWarp=1&scoreable=7#inject');
  expect(opt).not.toContain('cpuWarp');
  expect(opt).not.toContain('scoreable');
  expect(opt).not.toContain('#inject');
 });
 it('rejects unsafe origin and an unrelated page',()=>{
  expect(()=>sourcePlayFrontlineResearchUrl('javascript:alert(1)')).toThrow();
  expect(()=>sourcePlayFrontlineResearchUrl('https://example.org/index.html')).toThrow();
 });
});


describe('genuine SOURCE 180s R-key replay never resets the live native world',()=>{
 const d=sourcePlayPortalDestinations(
  'https://example.org/browser-ink-tps/play-source.html');
 const valid=(href:string)=>({
  href,code:'KeyR',repeat:false,modified:false,editing:false,
  matchState:'TIME_UP',stopped:false,pointerLocked:false,
  originalSolids:25,originalPaint:17,originalLinks:26,scoreable:0,
  finishedVisible:true,canClick:true
 });
 it('uses existing genuine B384/A1 replay, combat gets only a new-world reload',()=>{
  expect(sourceReplayHotkeyAction(valid(d.circuit))).toBe('CLICK_REAL_REPLAY');
  expect(sourceReplayHotkeyAction(valid(d.coop))).toBe('CLICK_REAL_REPLAY');
  expect(sourceReplayHotkeyAction(valid(d.combat))).toBe('RELOAD_NATIVE_SOURCE_WORLD');
  expect(sourceReplayHotkeyAction(valid(
   sourcePlayFrontlineResearchUrl(
    'https://example.org/browser-ink-tps/play-source.html'))))
   .toBe('RELOAD_NATIVE_SOURCE_WORLD');
 });
 it('never accepts R during STAGING, PLAYING, paused/review or stopped states',()=>{
  for(const href of Object.values(d)){
   for(const state of ['STAGING','PLAYING','INVALID']){
    expect(sourceReplayHotkeyAction({...valid(href),matchState:state}))
     .toBe('BLOCK');
   }
   for(const key of ['stopped','pointerLocked','editing','repeat',
    'modified'] as const)
    expect(sourceReplayHotkeyAction({...valid(href),[key]:true}))
     .toBe('BLOCK');
   expect(sourceReplayHotkeyAction({...valid(href),canClick:false}))
    .toBe('BLOCK');
   expect(sourceReplayHotkeyAction({...valid(href),finishedVisible:false}))
    .toBe('BLOCK');
  }
 });

 it('allows only a real unlocked cooperative CLEAR to use fresh-world R; NEVER STAGING or active practice',()=>{
  const q=valid(d.coop);
  const eligible={...q,matchState:'PLAYING',finishedVisible:false,
   canClick:false,practiceStatus:'CLEAR',coOpReplayVisible:true};
  expect(sourceReplayHotkeyAction(eligible)).toBe('NAVIGATE_FRESH_COOP_CLEAR');
  for(const altered of [
   {practiceStatus:'RUNNING'},{practiceStatus:'ARMED'},
   {practiceStatus:'IDLE'},{matchState:'STAGING'},
   {coOpReplayVisible:false},{pointerLocked:true},{stopped:true},
   {originalSolids:24},{originalPaint:16},{originalLinks:25},
   {scoreable:1},{repeat:true},{modified:true},{editing:true}
  ])expect(sourceReplayHotkeyAction({...eligible,...altered})).toBe('BLOCK');
  for(const suffix of ['&production=1','&t21QaInput=1',
   '&t21W10B389=unapproved','&t21W10B389=ink-saber&t21W10B389=ink-saber',
   '&t21W10B441=sourceFrontline'])
   expect(sourceReplayHotkeyAction({...eligible,href:q.href+suffix})).toBe('BLOCK');
  const selected=sourcePlayWeaponModeDestinations(
   'https://example.org/browser-ink-tps/play-source.html','ink-saber');
  expect(sourceReplayHotkeyAction({...eligible,href:selected.coop}))
   .toBe('NAVIGATE_FRESH_COOP_CLEAR');
  expect(sourceReplayHotkeyAction({...eligible,href:d.combat})).toBe('BLOCK');
  expect(sourceReplayHotkeyAction({...eligible,href:d.circuit})).toBe('BLOCK');
 });
 it('never treats missing/forged SOURCE geometry or score authority as replay',()=>{
  const q=valid(d.circuit);
  expect(sourceReplayHotkeyAction({...q,originalSolids:24})).toBe('BLOCK');
  expect(sourceReplayHotkeyAction({...q,originalPaint:18})).toBe('BLOCK');
  expect(sourceReplayHotkeyAction({...q,originalLinks:25})).toBe('BLOCK');
  expect(sourceReplayHotkeyAction({...q,scoreable:1})).toBe('BLOCK');
  expect(sourceReplayHotkeyAction({...q,originalSolids:undefined}))
   .toBe('BLOCK');
  expect(sourceReplayHotkeyAction({...q,href:q.href+'&production=1'}))
   .toBe('BLOCK');
  expect(sourceReplayHotkeyAction({...q,href:q.href+'&t21QaInput=warp'}))
   .toBe('BLOCK');
  expect(sourceReplayHotkeyAction({...q,href:'https://example.org/'}))
   .toBe('UNRELATED');
  expect(sourceReplayHotkeyAction({...q,code:'KeyW'})).toBe('UNRELATED');
 });
});


describe('SOURCE real TIME_UP replay buttons never call legacy in-world reset',()=>{
 const portal='https://example.org/browser-ink-tps/play-source.html';
 const d=sourcePlayPortalDestinations(portal);
 const genuine=(href:string)=>({
  href,matchState:'TIME_UP',stopped:false,pointerLocked:false,
  originalSolids:25,originalPaint:17,originalLinks:26,
  scoreable:0,finishedVisible:true,canClick:true
 });
 it('keeps original genuine A1/weapon replay and reloads genuine enemy mode',()=>{
  expect(sourceFinishedReplayAction(genuine(d.coop)))
   .toBe('CLICK_REAL_REPLAY');
  expect(sourceFinishedReplayAction(genuine(d.circuit)))
   .toBe('CLICK_REAL_REPLAY');
  expect(sourceFinishedReplayAction(genuine(d.combat)))
   .toBe('RELOAD_NATIVE_SOURCE_WORLD');
  expect(sourceFinishedReplayAction(genuine(
   sourcePlayFrontlineResearchUrl(portal))))
   .toBe('RELOAD_NATIVE_SOURCE_WORLD');
 });
 it('fails closed on live or invalid game evidence, never resets CPU/paint',()=>{
  for(const url of Object.values(d)){
   const v=genuine(url);
   for(const state of ['STAGING','PLAYING']){
    expect(sourceFinishedReplayAction({...v,matchState:state}))
     .toBe('BLOCK');
   }
   expect(sourceFinishedReplayAction({...v,stopped:true})).toBe('BLOCK');
   expect(sourceFinishedReplayAction({...v,pointerLocked:true})).toBe('BLOCK');
   expect(sourceFinishedReplayAction({...v,scoreable:1})).toBe('BLOCK');
   expect(sourceFinishedReplayAction({...v,originalLinks:25}))
    .toBe('BLOCK');
   expect(sourceFinishedReplayAction({...v,finishedVisible:false}))
    .toBe('BLOCK');
   expect(sourceFinishedReplayAction({...v,canClick:false}))
    .toBe('BLOCK');
   expect(sourceFinishedReplayAction({...v,href:v.href+'&t21QaInput=1'}))
    .toBe('BLOCK');
   expect(sourceFinishedReplayAction({...v,href:v.href+'&production=1'}))
    .toBe('BLOCK');
  }
 });
 it('does not permit unrelated preview or malformed enemy modes',()=>{
  const v=genuine(d.combat);
  expect(sourceFinishedReplayAction({...v,href:'https://example.org/'}))
   .toBe('BLOCK');
  expect(sourceFinishedReplayAction({...v,href:v.href.replace(
   't21W10B183=firstDropPlay','t21W10B183=unknown')}))
   .toBe('BLOCK');
  expect(sourceFinishedReplayAction({...v,href:v.href+'&t21W10B384=unknown'}))
   .toBe('BLOCK');
  expect(sourceFinishedReplayAction({...v,href:v.href+'&t21W10B193=allyCoop'}))
   .toBe('BLOCK');
 });
});

describe('B472 genuine SOURCE-mode-wide initial human weapon, not new gameplay authority',()=>{
 const page='https://example.org/browser-ink-tps/play-source.html';
 it('every one of 12 real kits can enter every one of four SOURCE modes',()=>{
  for(const id of WEAPON_ORDER){
   const all=sourcePlayWeaponModeDestinations(page,id);
   expect(Object.keys(all).sort()).toEqual(
    ['circuit','combat','coop','frontline']);
   for(const [mode,href] of Object.entries(all)){
    const u=new URL(href);
    expect(u.origin).toBe('https://example.org');
    expect(u.pathname).toBe('/browser-ink-tps/');
    expect(u.searchParams.get('t21W10B203')).toBe('fullRound');
    expect(u.searchParams.has('production')).toBe(false);
    expect(u.searchParams.has('scoreable')).toBe(false);
    expect(u.searchParams.has('t21QaInput')).toBe(false);
    expect(u.searchParams.get('t21W10B389')).toBe(
     id==='pulse-sprayer'?null:id);
    expect(b389NativeBootWeapon(u.searchParams)).toBe(
     id==='pulse-sprayer'?null:id);
    expect(u.searchParams.has('t21W10B441')).toBe(mode==='frontline');
    expect(u.searchParams.has('t21W10B448')).toBe(mode==='frontline');
   }
  }
 });
 it('default mode URL is unchanged when no player changes kit',()=>{
  const native=sourcePlayPortalDestinations(page);
  const all=sourcePlayWeaponModeDestinations(page,'pulse-sprayer');
  expect(all.circuit).toBe(native.circuit);
  expect(all.combat).toBe(native.combat);
  expect(all.coop).toBe(native.coop);
  expect(all.frontline).toBe(sourcePlayFrontlineResearchUrl(page));
  expect(()=>sourcePlayWeaponModeDestinations(page,'fake-unapproved-kit'))
   .toThrow('T21_SOURCE_UNKNOWN_NATIVE_WEAPON');
 });
 it('rejects fake QA, conflicting modes, duplicates and mixed frontline flags',()=>{
  const all=sourcePlayWeaponModeDestinations(page,'ink-saber');
  const bad:Array<(p:URLSearchParams)=>void>=[
   p=>p.append('t21W10B389','ink-saber'),
   p=>p.set('t21QaInput','deterministic'),
   p=>p.set('production','true'),
   p=>p.set('scoreable','true'),
   p=>p.set('cpuWarp','1'),
   p=>p.set('t21W10B193','invalid-mixed-mode'),
   p=>p.set('t21W10B192','fake'),
   p=>p.delete('t21W10B183'),
   p=>p.set('t21W10B203','notFull'),
   p=>p.set('t21W10B389','made-up'),
   p=>p.set('t21W10B441','untrusted-source-front'),
  ];
  for(const mode of ['combat','coop','frontline'] as const){
   for(const corrupt of bad){
    const p=new URL(all[mode]).searchParams;corrupt(p);
    expect(b389NativeBootWeapon(p)).toBe(null);
   }
  }
 });
 it('circuit replay semantics remain B384, never start a fake new world',()=>{
  const url=new URL(sourcePlayWeaponModeDestinations(page,'ink-saber').circuit);
  expect(b384SourceCircuitSelected(url.searchParams)).toBe(true);
  expect(b389NativeBootWeapon(url.searchParams)).toBe('ink-saber');
  expect(sourceFinishedReplayAction({
   href:url.href,matchState:'PLAYING',stopped:false,
   pointerLocked:true,originalSolids:25,originalPaint:17,
   originalLinks:26,scoreable:0,finishedVisible:true,canClick:true
  })).toBe('BLOCK');
 });
});

describe('P1 finished SOURCE replay rejects noncanonical round URLs',()=>{
 const portal='https://example.org/browser-ink-tps/play-source.html';
 const selected=sourcePlayWeaponModeDestinations(portal,'twin-comets');
 const evidence=(href:string)=>({
  href,matchState:'TIME_UP',stopped:false,pointerLocked:false,
  originalSolids:25,originalPaint:17,originalLinks:26,scoreable:0,
  finishedVisible:true,canClick:true
 });
 it('keeps the four canonical player-selected game replay paths',()=>{
  expect(sourceFinishedReplayAction(evidence(selected.circuit)))
   .toBe('CLICK_REAL_REPLAY');
  expect(sourceFinishedReplayAction(evidence(selected.coop)))
   .toBe('CLICK_REAL_REPLAY');
  for(const href of [selected.combat,selected.frontline])
   expect(sourceFinishedReplayAction(evidence(href)))
    .toBe('RELOAD_NATIVE_SOURCE_WORLD');
 });
 it('fails closed instead of reloading untrusted game URL flags',()=>{
  for(const href of Object.values(selected)){
   for(const tail of ['&cpuWarp=1','&t21W10B38=humanSub',
    '&t21W10B389=twin-comets','&t21W10B448=realA3Front','#unsafe']){
    expect(sourceFinishedReplayAction(evidence(href+tail))).toBe('BLOCK');
    expect(sourceFinishedReplayHref({...evidence(href+tail),
     weaponId:'twin-comets'})).toBe(null);
   }
  }
 });
});

describe('Sprint A genuine four-mode 180s same-kit new-world replay',()=>{
 const portal='https://example.org/browser-ink-tps/play-source.html';
 const finished=(href:string,weaponId:string)=>({
  href,weaponId,matchState:'TIME_UP',stopped:false,
  pointerLocked:false,originalSolids:25,originalPaint:17,
  originalLinks:26,scoreable:0,finishedVisible:true,canClick:true
 });
 it('uses the ACTUAL READY weapon for all 12 kits and 4 original SOURCE modes',()=>{
  for(const initial of WEAPON_ORDER){
   const all=sourcePlayWeaponModeDestinations(portal,initial);
   for(const current of WEAPON_ORDER){
    const next=sourcePlayWeaponModeDestinations(portal,current);
    for(const mode of Object.keys(all) as Array<keyof typeof all>){
     const newWorld=sourceFinishedReplayHref(finished(all[mode],current));
     expect(newWorld).toBe(next[mode]);
     const params=new URL(newWorld!).searchParams;
     expect(params.get('t21W10B203')).toBe('fullRound');
     expect(params.has('scoreable')).toBe(false);
     expect(params.has('production')).toBe(false);
    }
   }
  }
 });
 it('cannot replay while live, stopped, locked or SOURCE authority differs',()=>{
  const all=sourcePlayWeaponModeDestinations(portal,'ink-saber');
  for(const url of Object.values(all)){
   const good=finished(url,'pulse-sprayer');
   for(const altered of [
    {matchState:'PLAYING'},{stopped:true},{pointerLocked:true},
    {originalSolids:24},{originalPaint:16},{originalLinks:25},
    {scoreable:1},{finishedVisible:false},{canClick:false},
    {weaponId:'unapproved-weapon'}
   ])expect(sourceFinishedReplayHref({...good,...altered})).toBe(null);
   for(const tail of ['&production=1','&scoreable=1',
    '&t21QaInput=deterministic','&cpuWarp=1',
    '&t21W10B389=ink-saber','#unsafe']){
    expect(sourceFinishedReplayHref(
     finished(url+tail,'ink-saber'))).toBe(null);
   }
  }
 });
 it('never promotes incomplete B441/B448 frontline or combined game flags',()=>{
  const original=sourcePlayWeaponModeDestinations(portal,'ink-saber').frontline;
  const played=sourceFinishedReplayHref(finished(original,'pulse-sprayer'));
  const q=new URL(played!).searchParams;
  expect(q.get('t21W10B441')).toBe('sourceFrontline');
  expect(q.get('t21W10B448')).toBe('realA3Front');
  expect(q.has('t21W10B389')).toBe(false);
  expect(sourceFinishedReplayHref(finished(
   original.replace('&t21W10B448=realA3Front',''),'ink-saber'))).toBe(null);
  expect(sourceFinishedReplayHref(finished(
   original+'&t21W10B193=allyCoop','ink-saber'))).toBe(null);
 });
});

describe('Sprint A SOURCE selected READY kit returns through the same portal',()=>{
 it('remembers only the existing twelve physical player kits',()=>{
  const writes:string[][]=[];
  const storage={setItem:(key:string,value:string)=>{writes.push([key,value]);}};
  for(const id of WEAPON_ORDER)
   expect(sourcePlayStoreWeaponSelection(storage,id)).toBe(true);
  expect(writes).toHaveLength(WEAPON_ORDER.length);
  expect(writes.map(([key])=>key)).toEqual(
   Array(WEAPON_ORDER.length).fill(SOURCE_PLAY_WEAPON_STORAGE_KEY));
  expect(writes.map(([,value])=>value)).toEqual(WEAPON_ORDER);
  expect(sourcePlayStoreWeaponSelection(storage,'unapproved')).toBe(false);
  expect(sourcePlayStoreWeaponSelection(null,'ink-saber')).toBe(false);
  expect(writes).toHaveLength(WEAPON_ORDER.length);
 });
 it('leaves the running game usable when storage access is forbidden',()=>{
  const blocked={setItem:()=>{throw Error('private storage');}};
  expect(sourcePlayStoreWeaponSelection(blocked,'ink-saber')).toBe(false);
 });
});

describe('Sprint A real 4-mode transitions and genuine A1 mission replay',()=>{
 const menu='https://example.org/browser-ink-tps/play-source.html';
 it('carries the CURRENT READY kit across all existing game modes',()=>{
  for(const first of WEAPON_ORDER){
   const from=sourcePlayWeaponModeDestinations(menu,first);
   for(const current of WEAPON_ORDER){
    const to=sourcePlayWeaponModeDestinations(menu,current);
    for(const source of Object.keys(from) as Array<keyof typeof from>){
     expect(sourceCanonicalPlayableMode(from[source])).toBe(source);
     for(const target of Object.keys(to) as Array<keyof typeof to>)
      expect(sourceFreshSelectedModeHref(from[source],current,target))
       .toBe(to[target]);
    }
   }
  }
 });
 it('only replays real co-op mission terminal on original SOURCE 25/17/26/0',()=>{
  for(const initial of WEAPON_ORDER){
   const href=sourcePlayWeaponModeDestinations(menu,initial).coop;
   const proof={href,weaponId:'ink-saber',matchState:'PLAYING',
    practiceStatus:'CLEAR',stopped:false,pointerLocked:false,
    originalSolids:25,originalPaint:17,originalLinks:26,scoreable:0};
   for(const status of ['CLEAR','TIME_UP','ABORTED'])
    expect(sourceCoopPracticeFreshReplayHref({...proof,practiceStatus:status}))
     .toBe(sourcePlayWeaponModeDestinations(menu,'ink-saber').coop);
   for(const bad of [{matchState:'STAGING'},{matchState:'TIME_UP'},
    {practiceStatus:'ARMED'},{practiceStatus:'RUNNING'},{stopped:true},
    {pointerLocked:true},{originalSolids:24},{originalPaint:16},
    {originalLinks:25},{scoreable:1},{weaponId:'fake'}])
    expect(sourceCoopPracticeFreshReplayHref({...proof,...bad})).toBe(null);
   for(const suffix of ['&production=1','&t21QaInput=warp',
    '&scoreable=1','&cpuWarp=1',
    '&t21W10B441=sourceFrontline','#injected'])
    expect(sourceCoopPracticeFreshReplayHref({...proof,href:href+suffix}))
     .toBe(null);
   expect(sourceCoopPracticeFreshReplayHref({...proof,
    href:sourcePlayWeaponModeDestinations(menu,initial).combat})).toBe(null);
  }
 });
});

describe('user mid-round restart: four real SOURCE game modes',()=>{
 const portal='https://example.org/browser-ink-tps/play-source.html';
 const before=sourcePlayWeaponModeDestinations(portal,'rail-charger');
 const after=sourcePlayWeaponModeDestinations(portal,'twin-comets');
 const valid=(href:string)=>({
  href,weaponId:'twin-comets',matchState:'PLAYING',paused:true,
  everLockedRealPointer:true,pointerLocked:false,stopped:false,
  originalSolids:25,originalPaint:17,originalLinks:26,scoreable:0
 });
 it('makes a fresh same-mode world with the real currently selected kit',()=>{
  for(const mode of ['circuit','combat','coop','frontline'] as const){
   const next=sourcePausedFreshRoundHref(valid(before[mode]));
   expect(next).toBe(after[mode]);
   expect(b389NativeBootWeapon(new URL(next!).searchParams)).toBe('twin-comets');
  }
 });
 it('blocks live play, unstarted rounds, modified source and unauthorized flags',()=>{
  const e=valid(before.combat);
  for(const diff of [
   {paused:false},{matchState:'TIME_UP'},{matchState:'STAGING'},
   {everLockedRealPointer:false},{pointerLocked:true},{stopped:true},
   {originalSolids:24},{originalPaint:16},{originalLinks:25},{scoreable:1},
   {weaponId:'invalid'},{href:before.combat+'&cpuWarp=1'},
   {href:before.combat+'&t21QaInput=deterministic'},
   {href:before.combat+'&t21W10B389=rail-charger'}
  ])expect(sourcePausedFreshRoundHref({...e,...diff})).toBe(null);
 });
});

describe('genuine SOURCE original fall R recovery',()=>{
 const urls=sourcePlayWeaponModeDestinations(
  'http://127.0.0.1:4173/browser-ink-tps/play-source.html','pulse-sprayer');
 const valid=(href:string)=>({
  href,weaponId:'pulse-sprayer',stopReason:SOURCE_ORIGINAL_FALL_STOP,
  matchState:'STAGING',paused:true,nativeTick:389,
  originalSolids:25,originalPaint:17,originalLinks:26,scoreable:0,
  repeat:false,modified:false,editing:false
 });
 it('keeps every existing canonical SOURCE selection in a fresh world',()=>{
  for(const href of Object.values(urls)){
   expect(sourceOriginalFallFreshWorldHref(valid(href))).toBe(href);
   const next=sourceOriginalFallFreshWorldHref({
    ...valid(href),weaponId:'rail-charger'});
   expect(new URL(next!).searchParams.get('t21W10B389')).toBe('rail-charger');
  }
 });
 it('rejects arbitrary STOP and unaudited or untrusted session flags',()=>{
  const x=valid(urls.circuit);
  for(const y of [
   {stopReason:'UNKNOWN'},{stopReason:null},{matchState:'TIME_UP'},
   {paused:false},{nativeTick:0},{originalSolids:26},
   {originalPaint:18},{originalLinks:27},{scoreable:1},
   {repeat:true},{modified:true},{editing:true},
   {weaponId:'not-an-original-weapon'},
   {href:urls.circuit+'&t21QaInput=deterministic'},
   {href:urls.circuit+'&production=1'},
   {href:urls.circuit+'&cpuWarp=1'}
  ])expect(sourceOriginalFallFreshWorldHref({...x,...y})).toBeNull();
 });
});

describe('SOURCE key R: native game gets only authentic CLEAR / fall STOP',()=>{
 const modes=sourcePlayWeaponModeDestinations(
  'https://example.org/browser-ink-tps/play-source.html','ink-saber');
 const valid=(href:string)=>({
  href,matchState:'PLAYING',stopReason:null as string|null,
  practiceStatus:'CLEAR',pointerLocked:false,
  originalSolids:25,originalPaint:17,originalLinks:26,scoreable:0
 });
 it('lets real A1 co-op CLEAR reach the existing native new-world button',()=>{
  expect(sourceNativeReplayOwnsKeyR(valid(modes.coop))).toBe(true);
  for(const href of [modes.circuit,modes.combat,modes.frontline])
   expect(sourceNativeReplayOwnsKeyR(valid(href))).toBe(false);
 });
 it('hands back exact original fall STOP to native R recovery only',()=>{
  for(const href of Object.values(modes))
   expect(sourceNativeReplayOwnsKeyR({...valid(href),
    stopReason:SOURCE_ORIGINAL_FALL_STOP,matchState:'STAGING'})).toBe(true);
 });
 it('never passes active, untrusted, locked, foreign or drifting game state',()=>{
  const v=valid(modes.coop);
  for(const change of [
   {practiceStatus:'RUNNING'},{practiceStatus:'ABORTED'},
   {matchState:'TIME_UP'},{stopReason:'OTHER_STOP'},
   {stopReason:undefined},{pointerLocked:true},
   {originalSolids:26},{originalPaint:16},
   {originalLinks:25},{scoreable:1},
   {href:modes.coop+'&t21QaInput=deterministic'},
   {href:modes.coop+'&cpuWarp=1'}
  ])expect(sourceNativeReplayOwnsKeyR({...v,...change})).toBe(false);
 });
});


describe('genuine SOURCE launch menu remains readable without platform Japanese glyphs',()=>{
 it('shows English-first bilingual play modes, camera controls and truth-in-scoring without CDN assets',()=>{
  const html=readFileSync(new URL('../../play-source.html',import.meta.url),'utf8');
  for(const literal of [
   '180s SOURCE GAME / 原作SOURCEで180秒プレイ',
   'A1 CO-OP / A1と協力してSOURCEを塗る',
   'CPU COMBAT RESEARCH / 実CPU戦闘研究モード',
   'Camera settings / プレイ前のカメラ設定',
   'Mouse sensitivity / マウス感度',
   'Invert Y / 上下反転',
   'Verified scope / 現在の認証範囲',
   'Opposing routes 0/16',
   'Fan research practice, not an official game.',
   'no external API, additional payment or data upload needed'
  ])expect(html).toContain(literal);
  expect(html).toContain('"Noto Sans CJK JP"');
  expect(html).toContain('font-family:var(--source-ui-font)');
  // All four real PC mode actions remain in view despite bilingual copy.
  // A genuine 1600x900 Chromium layout gate still verifies exact boxes.
  expect(html).toContain('@media(min-width:741px) and (max-height:950px)');
  expect(html).toContain('.mode{padding:12px 15px;gap:5px}');
  expect(html).toContain('.mode p{font-size:11.5px;line-height:1.3}');
  // No unexpected external requests or external font/license dependency.
  expect(html).not.toContain('fonts.googleapis.com');
  expect(html).not.toContain('fonts.gstatic.com');
  expect(html).not.toContain('.woff');
  for(const id of [
   'play-circuit','play-coop','play-combat','play-combat-frontline',
   'source-weapon-preselect','source-camera-sensitivity',
   'source-camera-invert','source-camera-shoulder','source-camera-reset'
  ])expect(html).toContain('id="'+id+'"');
  expect(html).toContain('data-scoreable="0"');
  expect(html).toContain('src="/src/source-play-main.ts"');
 });
});


describe('real native SOURCE B389 replay uses live registered surface scoreability',()=>{
 it('both actual F3 replay paths forward measured scoreable surfaces',()=>{
  const source=readFileSync(
   new URL('./UndertowF3PlayablePreviewApp.ts',import.meta.url),'utf8');
  const starts=[...source.matchAll(
   /b389NativeNewRoundHref\(window\.location\.href,\{/g
  )].map(m=>m.index!);
  expect(starts).toHaveLength(2);
  for(const start of starts){
   const end=source.indexOf('});',start);
   expect(end).toBeGreaterThan(start);
   const call=source.slice(start,end);
   expect(call).toContain('sourceBoundary:[');
   expect(call).toContain(
    'this.b45SourceSurfaces.filter(s=>s.isScoreable).length');
   expect(call).not.toMatch(/navigationLinks\?\.length\?\?0,\s*0\]/);
  }
 });
});

describe('F4 PRIVATE original terrain native TIME_UP replay',()=>{
 const href='http://127.0.0.1:4176/?t21Play=preview&'+
  't21QaDrive=source&t21W10B183=firstDropPlay&'+
  't21W10B192=humanCombat&t21W10B203=fullRound&'+
  't21W10B441=sourceFrontline&t21W10B448=realA3Front&'+
  't21F4Central=research&t21F4Terrain=original';
 const ready={href,matchState:'TIME_UP',stopped:false,
  nativeTick:10800,timeRemainingSeconds:0,
  pointerLocked:false,originalSolids:25,originalPaint:17,
  originalLinks:26,scoreable:0,finishedVisible:true,canClick:true};
 it('reloads only the real finished local F4 world; keeps formal SOURCE HOLD',()=>{
  expect(f4OriginalLocalFinishedReplayEligible(ready)).toBe(true);
  expect(sourceFinishedReplayAction(ready)).toBe('BLOCK');
  expect(sourceCanonicalPlayableMode(href)).toBeNull();
  expect(f4OriginalLocalFinishedReplayEligible({
   ...ready,href:href.replace('127.0.0.1','localhost')})).toBe(true);
 });
 it('rejects premature, interrupted, hidden or nonlocal finished actions',()=>{
  for(const changed of [
   {matchState:'PLAYING'},{stopped:true},{pointerLocked:true},
   {finishedVisible:false},{canClick:false},{nativeTick:10799},
   {nativeTick:NaN},{timeRemainingSeconds:0.5},
   {timeRemainingSeconds:-1},{originalSolids:51},
   {originalPaint:16},{originalLinks:25},{scoreable:1}
  ])expect(f4OriginalLocalFinishedReplayEligible({...ready,...changed}))
   .toBe(false);
  for(const url of [
   href.replace('127.0.0.1','example.org'),
   href.replace('4176','4177'),
   href.replace('4176/','4176/nested/'),
   href.replace('http:','https:'),
   href+'#forged',href+'&production=1',href+'&scoreable=1',
   href+'&t21QaInput=deterministic',
   href+'&t21QaDrive=source',
   href.replace('t21F4Terrain=original','t21F4Terrain=photo'),
   href.replace('t21F4Central=research','t21F4Central=release')
  ])expect(f4OriginalLocalFinishedReplayEligible({...ready,href:url}))
   .toBe(false);
 });
});

describe('F4 PRIVATE local R key matches the real finished replay button',()=>{
 const href='http://127.0.0.1:4176/?t21Play=preview&'+
  't21QaDrive=source&t21W10B183=firstDropPlay&'+
  't21W10B192=humanCombat&t21W10B203=fullRound&'+
  't21W10B441=sourceFrontline&t21W10B448=realA3Front&'+
  't21F4Central=research&t21F4Terrain=original';
 const valid={href,matchState:'TIME_UP',stopped:false,
  nativeTick:10800,timeRemainingSeconds:0,
  pointerLocked:false,originalSolids:25,originalPaint:17,
  originalLinks:26,scoreable:0,finishedVisible:true,canClick:true,
  code:'KeyR',repeat:false,modified:false,editing:false};
 it('uses the same checked F4 original-only 180-second TIME_UP authority',()=>{
  expect(f4OriginalLocalReplayHotkeyEligible(valid)).toBe(true);
  expect(f4OriginalLocalFinishedReplayEligible(valid)).toBe(true);
  expect(sourceFinishedReplayAction(valid)).toBe('BLOCK');
 });
 it('refuses premature, stopped, locked, focus-held and modified replays',()=>{
  for(const change of [
   {matchState:'PLAYING'},{matchState:'STAGING'},
   {stopped:true},{pointerLocked:true},{finishedVisible:false},
   {canClick:false},{repeat:true},{modified:true},{editing:true},
   {code:'KeyP'},{scoreable:1},{originalSolids:26},
   {href:href+'&production=1'},
   {href:href.replace('127.0.0.1','example.org')}
  ])expect(f4OriginalLocalReplayHotkeyEligible({...valid,...change}))
   .toBe(false);
 });
});


describe('F4 original native capture does not swallow a genuine local replay',()=>{
 it('connects native R and B59 only via the checked local finished gate',()=>{
  const main=readFileSync(new URL('../main.ts',import.meta.url),'utf8');
  expect(main).toContain('sourceReplayHotkeyAction({');
  expect(main).toContain('nativeTick:native?.nativeTick');
  expect(main).toContain('timeRemainingSeconds:native?.timeRemainingSeconds');
  expect(main).toContain('localOriginalF4Round:native?.localOriginalF4Round');
  expect(main).toContain('localOriginalF4WholeRound:native?.localOriginalF4WholeRound');
  expect(main).toContain('sourceNativeReplayOwnsKeyR({');
  expect(main).toContain('sourceFinishedReplayAction(evidence)');
  expect(main).toContain("if(action==='BLOCK')return;");
  expect(main).toContain("if(action==='RELOAD_NATIVE_SOURCE_WORLD')");
  expect(main).toContain('game?.restart();');
 });
});

describe('live F4 original and whole-mesh replay authority',()=>{
 const href='http://127.0.0.1:4176/?t21Play=preview&t21QaDrive=source&t21W10B183=firstDropPlay&t21W10B192=humanCombat&t21W10B203=fullRound&t21W10B441=sourceFrontline&t21W10B448=realA3Front&t21F4Central=research&t21F4Terrain=original';
 const ready={href,matchState:'TIME_UP',stopped:false,pointerLocked:false,
  nativeTick:10800,timeRemainingSeconds:0,originalSolids:25,originalPaint:17,
  originalLinks:26,scoreable:0,finishedVisible:true,canClick:true,
  code:'KeyR',repeat:false,modified:false,editing:false};
 for(const evidence of [
  {...ready,localOriginalF4Round:true},
  {...ready,href:href+'&t21F4Trimesh=full',localOriginalF4WholeRound:true}
 ]){
  it('R and B59 share the real terminal and exact local launch gate',()=>{
   expect(sourceFinishedReplayAction(evidence)).toBe('RELOAD_NATIVE_SOURCE_WORLD');
   expect(sourceReplayHotkeyAction(evidence)).toBe('RELOAD_NATIVE_SOURCE_WORLD');
   for(const change of [
    {nativeTick:10799},{nativeTick:undefined},{timeRemainingSeconds:.5},
    {timeRemainingSeconds:undefined},{matchState:'PLAYING'},{stopped:true},
    {pointerLocked:true},{canClick:false},{finishedVisible:false},{scoreable:1},
    {href:evidence.href.replace('4176','4177')},
    {href:evidence.href.replace('http:','https:')},
    {href:evidence.href.replace('127.0.0.1','example.org')},
    {href:evidence.href+'&production=1'}
   ]){
    expect(sourceFinishedReplayAction({...evidence,...change})).toBe('BLOCK');
    expect(sourceReplayHotkeyAction({...evidence,...change})).toBe('BLOCK');
   }
   for(const change of [{repeat:true},{modified:true},{editing:true}])
    expect(sourceReplayHotkeyAction({...evidence,...change})).toBe('BLOCK');
  });
 }
});

describe('SOURCE portal weapon selection after browser back restoration',()=>{
 it('rebuilds every actual route from the newly stored replay weapon',()=>{
  const map=new Map<string,string>();
  const stored={getItem:(key:string)=>map.get(key)??null,
    setItem:(key:string,value:string)=>{map.set(key,value);}};
  expect(sourcePlayReadWeaponSelection(stored,'needle-smg')).toBe('needle-smg');
  expect(sourcePlayStoreWeaponSelection(stored,'canopy-guard')).toBe(true);
  const next=sourcePlayReadWeaponSelection(stored,'needle-smg');
  expect(next).toBe('canopy-guard');
  const routes=sourcePlayWeaponModeDestinations('https://example.org/browser-ink-tps/play-source.html',next);
  for(const href of Object.values(routes))expect(b389NativeBootWeapon(new URL(href).searchParams)).toBe('canopy-guard');
  map.set(SOURCE_PLAY_WEAPON_STORAGE_KEY,'not-a-real-weapon');
  expect(sourcePlayReadWeaponSelection(stored,'needle-smg')).toBe('needle-smg');
  expect(sourcePlayReadWeaponSelection({getItem:()=>{throw Error('blocked');}},'needle-smg')).toBe('needle-smg');
 });
});
