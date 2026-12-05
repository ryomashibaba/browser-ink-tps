import {b384SourceCircuitHref} from './B384SourceCircuit';
import {b207CombatRoundUrl} from './B207SourceCombatRound';
import {sourceCoopNavigationUrl,sourceCoopEligible} from './B193SourceCoopMode';
import {WEAPON_ORDER,DEFAULT_WEAPON_ID,type WeaponId}
 from '../weapons/WeaponCatalog';
import {b389NativeBootWeapon} from './B389NativeSourceRoundReplay';

/** Shared SOURCE-only human weapon preference. Never stores game state. */
export const SOURCE_PLAY_WEAPON_STORAGE_KEY='t21-source-weapon-selection-v1';
/** Preserve the current valid selection if a restored page cannot re-read storage. */
export function sourcePlayReadWeaponSelection(storage:Pick<Storage,'getItem'>|null,fallback:WeaponId=DEFAULT_WEAPON_ID):WeaponId{
 if(!storage)return fallback;
 try{
  const stored=storage.getItem(SOURCE_PLAY_WEAPON_STORAGE_KEY);
  return stored&&WEAPON_ORDER.includes(stored as WeaponId)?stored as WeaponId:fallback;
 }catch{return fallback;}
}
export function sourcePlayStoreWeaponSelection(
 storage:Pick<Storage,'setItem'>|null,weaponId:string
):boolean{
 if(!storage||!WEAPON_ORDER.includes(weaponId as WeaponId))return false;
 try{storage.setItem(SOURCE_PLAY_WEAPON_STORAGE_KEY,weaponId);return true;}
 catch{return false;}
}

/** One-click T21 launcher. Keep original T20 index/game untouched.
 * Both modes boot a FRESH native SOURCE-only world. Never grant scoring,
 * actor teleport, geometry, production, or unaudited 4v4 authority. */
export function sourcePlayPortalDestinations(portalUrl:string){
 const portal=new URL(portalUrl);
 if(!['http:','https:'].includes(portal.protocol)||
  !portal.pathname.endsWith('/play-source.html'))
  throw Error('T21_SOURCE_PORTAL_INVALID_ORIGIN');
 // Resolve the project-relative INDEX directory (including Pages-style
 // subpaths). Never carry through arbitrary QA flags or URL fragments.
 const root=new URL('./',portal);
 const eligible=new URL(root.href);
 eligible.searchParams.set('t21Play','preview');
 const circuit=b384SourceCircuitHref(eligible.href,true);
 if(!circuit)throw Error('T21_SOURCE_PORTAL_CIRCUIT_DENIED');
 const combat=b207CombatRoundUrl(root.href);
 const selectedCoop=new URL(root.href);
 selectedCoop.searchParams.set('t21W10B203','fullRound');
 const coop=sourceCoopNavigationUrl(selectedCoop.href,true);
 if(!sourceCoopEligible(new URL(coop).searchParams))
  throw Error('T21_SOURCE_PORTAL_COOP_DENIED');
 for(const destination of [circuit,combat,coop]){
  const u=new URL(destination);
  if(u.origin!==portal.origin||u.pathname!==root.pathname||
    u.searchParams.get('t21Play')!=='preview'||
    u.searchParams.get('t21QaDrive')!=='source'||
    u.searchParams.get('t21W10B203')!=='fullRound'||
    (destination===coop?
     (u.searchParams.get('t21W10B193')!=='allyCoop'||
      u.searchParams.has('t21W10B192')):
     (u.searchParams.get('t21W10B192')!=='humanCombat'||
      u.searchParams.has('t21W10B193')))||
    u.searchParams.has('t21QaInput')||u.hash)
    throw Error('T21_SOURCE_PORTAL_UNSAFE_DESTINATION');
 }
 return {circuit,combat,coop};
}

/** B472: same deliberately selected original human kit in all four actual
 * playable SOURCE entry modes. Defaults leave the old native URLs intact.
 * The only addition is the EXISTING B389 pre-STAGING weapon ID.
 * This is NOT permission for new CPU combat, paths or Turf scoring.
 */
export function sourcePlayWeaponModeDestinations(
 portalUrl:string,requestedWeaponId:string
):Readonly<{circuit:string;combat:string;coop:string;frontline:string}>{
 if(!WEAPON_ORDER.includes(requestedWeaponId as WeaponId))
  throw Error('T21_SOURCE_UNKNOWN_NATIVE_WEAPON');
 const id=requestedWeaponId as WeaponId;
 const base=sourcePlayPortalDestinations(portalUrl);
 const frontend=new URL(portalUrl),root=new URL('./',frontend);
 const safe=(href:string):string=>{
  const u=new URL(href);
  if(u.origin!==frontend.origin||u.pathname!==root.pathname||
     u.searchParams.has('production')||
     u.searchParams.has('scoreable')||
     u.searchParams.has('t21QaInput')||u.hash)
   throw Error('T21_SOURCE_LOADOUT_UNSAFE_TARGET');
  if(id!==DEFAULT_WEAPON_ID){
   u.searchParams.set('t21W10B389',id);
   if(b389NativeBootWeapon(u.searchParams)!==id)
    throw Error('T21_SOURCE_LOADOUT_NATIVE_AUTHORITY_REJECTED');
  }
  return u.href;
 };
 return {circuit:safe(base.circuit),combat:safe(base.combat),
  coop:safe(base.coop),
  frontline:safe(sourcePlayFrontlineResearchUrl(portalUrl))};
}

/** Existing true SOURCE 180s round -> a new mode selection, never
 * an in-world reset/actor relocation or fake official result. */
export function sourcePlayPortalReturnUrl(href:string):string|null{
 try{
  const u=new URL(href),q=u.searchParams;
  if(!['http:','https:'].includes(u.protocol)||
   !(u.pathname.endsWith('/')||u.pathname.endsWith('/index.html'))||
   q.get('t21Play')!=='preview'||q.get('t21QaDrive')!=='source'||
   q.get('t21W10B203')!=='fullRound')return null;
  const menu=new URL('./play-source.html',u);
  return menu.origin===u.origin?menu.href:null;
 }catch{return null;}
}

/** Optional user-initiated REAL B441/B448 original-source CPU study.
 * Default SOURCE game modes and original FIXED CPU patrol remain unchanged. */
export function sourcePlayFrontlineResearchUrl(portalUrl:string):string{
 const normal=sourcePlayPortalDestinations(portalUrl);
 const mode=new URL(normal.combat);
 if(mode.searchParams.get('t21W10B203')!=='fullRound'||
    mode.searchParams.get('t21W10B192')!=='humanCombat'||
    mode.searchParams.get('t21QaDrive')!=='source'||
    mode.searchParams.has('t21W10B193'))
  throw Error('T21_FRONTLINE_RESEARCH_REQUIRES_REAL_SOURCE_COMBAT');
 mode.searchParams.set('t21W10B441','sourceFrontline');
 mode.searchParams.set('t21W10B448','realA3Front');
 if(mode.origin!==new URL(portalUrl).origin||
    mode.pathname!==new URL('./',portalUrl).pathname||
    mode.searchParams.has('t21QaInput')||
    mode.searchParams.has('production')||
    mode.searchParams.has('scoreable')||mode.hash)
  throw Error('T21_FRONTLINE_RESEARCH_UNSAFE_URL');
 return mode.href;
}


/** Only a user-visible, genuinely finished SOURCE session can replay.
 * The existing B384 / A1 routes already create a fresh physical world.
 * SOURCE combat (incl. opt-in original frontline) must reload the page,
 * never call the legacy in-world CPU/paint reset before navigation. */
export type SourceFinishedReplayAction='BLOCK'|
 'CLICK_REAL_REPLAY'|'RELOAD_NATIVE_SOURCE_WORLD';
export interface SourceFinishedReplayEvidence {
 href:string;matchState?:string;stopped:boolean;pointerLocked:boolean;
 originalSolids?:number;originalPaint?:number;originalLinks?:number;
 scoreable?:number;finishedVisible:boolean;canClick:boolean;
 nativeTick?:number;timeRemainingSeconds?:number;
 localOriginalF4Round?:boolean;
 localOriginalF4WholeRound?:boolean;
}

function localF4RoundLaunch(url:URL,whole:boolean):boolean{
 if(url.protocol!=='http:'||url.port!=='4176'||
    (whole?url.pathname!=='/':!['/','/index.html'].includes(url.pathname))||
    url.hash!==''||!['localhost','127.0.0.1','[::1]'].includes(url.hostname))return false;
 const q=url.searchParams;
 const launch={
  t21Play:'preview',t21QaDrive:'source',t21W10B183:'firstDropPlay',
  t21W10B192:'humanCombat',t21W10B203:'fullRound',
  t21W10B441:'sourceFrontline',t21W10B448:'realA3Front',
  t21F4Central:'research',t21F4Terrain:'original',
  ...(whole?{t21F4Trimesh:'full'}:{})
 };
 const kit=whole?q.get('t21W10B389'):null;
 return q.size===Object.keys(launch).length+Number(kit!==null)&&
  Object.entries(launch).every(([key,value])=>q.getAll(key).length===1&&q.get(key)===value)&&
  (kit===null||q.getAll('t21W10B389').length===1&&WEAPON_ORDER.includes(kit as WeaponId));
}

export function sourceF4WholeBootWeapon(href:string):WeaponId|null{
 try{
  const url=new URL(href);
  return localF4RoundLaunch(url,true)?
   url.searchParams.get('t21W10B389') as WeaponId|null:null;
 }catch{return null;}
}
/** A completed, windowed F4 PRIVATE-local round may reload its SAME
 * checked loopback research URL. This does NOT authorize a SOURCE replay,
 * persist actor/paint state, promote scoring or permit arbitrary QA flags.
 * The next page boot still verifies the local pinned original-terrain seed.
 */
export function f4OriginalLocalFinishedReplayEligible(
 input:SourceFinishedReplayEvidence
):boolean{
 if(input.matchState!=='TIME_UP'||input.stopped||input.pointerLocked||
    !Number.isSafeInteger(input.nativeTick)||input.nativeTick!<10800||
    !Number.isFinite(input.timeRemainingSeconds)||
    input.timeRemainingSeconds!<0||input.timeRemainingSeconds!>=.001||
    input.originalSolids!==25||input.originalPaint!==17||
    input.originalLinks!==26||input.scoreable!==0||
    !input.finishedVisible||!input.canClick)return false;
 let u:URL;
 try{u=new URL(input.href)}catch{return false}
 if(u.protocol!=='http:'||u.port!=='4176'||
    !['localhost','127.0.0.1','[::1]'].includes(u.hostname)||
    u.hash!==''||
    !(u.pathname==='/'||u.pathname==='/index.html'))
    return false;
 // Exact PLAY_F4_ORIGINAL_RETURN_WINDOWS.cmd research flags: no copied
 // production, scoreable, deterministic, arbitrary kit or remote asset URL.
 const required:Readonly<Record<string,string>>={
  t21Play:'preview',t21QaDrive:'source',
  t21W10B183:'firstDropPlay',t21W10B192:'humanCombat',
  t21W10B203:'fullRound',t21W10B441:'sourceFrontline',
  t21W10B448:'realA3Front',t21F4Central:'research',
  t21F4Terrain:'original'
 };
 const rows=[...u.searchParams.entries()];
 return rows.length===Object.keys(required).length&&
   new Set(rows.map(([key])=>key)).size===rows.length&&
   rows.every(([key,value])=>Object.hasOwn(required,key)&&
     required[key]===value);
}
/** F4 original PRIVATE local R-key replay uses the SAME completed-round
 * evidence as the actual B59 button. It does not reset CPU/ink/physics in
 * place. The live handler calls the existing guarded restart() page reload.
 */
export function f4OriginalLocalReplayHotkeyEligible(input:
 SourceFinishedReplayEvidence&Readonly<{
  code:string;repeat:boolean;modified:boolean;editing:boolean;
 }>):boolean{
 return input.code==='KeyR'&&!input.repeat&&!input.modified&&
  !input.editing&&f4OriginalLocalFinishedReplayEligible(input);
}
export function sourceFinishedReplayAction(
 input:SourceFinishedReplayEvidence
):SourceFinishedReplayAction{
 if(sourcePlayPortalReturnUrl(input.href)===null||
    input.matchState!=='TIME_UP'||input.stopped||input.pointerLocked||
    input.originalSolids!==25||input.originalPaint!==17||
    input.originalLinks!==26||input.scoreable!==0||
    !input.finishedVisible||!input.canClick)return 'BLOCK';
 const url=new URL(input.href);
 const q=url.searchParams;
 // The existing Windows F4 return launcher uses the local original seed
 // and a full round. Its exact URL can reload only after actual TIME_UP.
 if(input.localOriginalF4WholeRound||input.localOriginalF4Round){
  // Preserve the original local-only completed-round safety contract.
  if(!Number.isSafeInteger(input.nativeTick)||input.nativeTick!<10800||
     !Number.isFinite(input.timeRemainingSeconds)||input.timeRemainingSeconds!<0||
     input.timeRemainingSeconds!>=.001)return 'BLOCK';
  return ((input.localOriginalF4WholeRound&&localF4RoundLaunch(url,true))||
          (input.localOriginalF4Round&&localF4RoundLaunch(url,false)))
    ? 'RELOAD_NATIVE_SOURCE_WORLD':'BLOCK';
 }
 if(q.has('production')||q.has('scoreable')||q.has('t21QaInput')||
    q.get('t21W10B183')!=='firstDropPlay')return 'BLOCK';
 // P1: replay a completed SOURCE-only round only from a canonical
 // user-selected playable mode. Unknown URL flags must never be carried
 // to the next physical world by a fallback same-URL reload.
 const mode=sourceCanonicalPlayableMode(input.href);
 if(mode==='coop'||mode==='circuit')return 'CLICK_REAL_REPLAY';
 return mode==='combat'||mode==='frontline'?
  'RELOAD_NATIVE_SOURCE_WORLD':'BLOCK';
}
/**
 * Sprint A: the real TIME_UP button starts a new physical SOURCE world in
 * the SAME existing game mode with the player's actual READY-selected kit.
 * Recognize only the four canonical portal modes. Never copy QA, world
 * state, actor positions, score authority or arbitrary URL flags.
 */
export function sourceFinishedReplayHref(
 input:SourceFinishedReplayEvidence&{weaponId:string}
):string|null{
 if(sourceFinishedReplayAction(input)==='BLOCK'||
    !WEAPON_ORDER.includes(input.weaponId as WeaponId))return null;
 const menu=sourcePlayPortalReturnUrl(input.href);
 if(!menu)return null;
 try{
  const current=new URL(input.href);
  if(input.localOriginalF4WholeRound&&localF4RoundLaunch(current,true)){
   if(input.weaponId===DEFAULT_WEAPON_ID)current.searchParams.delete('t21W10B389');
   else current.searchParams.set('t21W10B389',input.weaponId);
   return current.href;
  }
  const bootKit=current.searchParams.get('t21W10B389');
  if(bootKit!==null&&
     b389NativeBootWeapon(current.searchParams)!==bootKit)return null;
  const initial=sourcePlayWeaponModeDestinations(
   menu,bootKit??DEFAULT_WEAPON_ID);
  const sameNativeUrl=(a:string,b:string):boolean=>{
   const x=new URL(a),y=new URL(b);
   if(x.origin!==y.origin||x.pathname!==y.pathname||
      x.hash!==''||y.hash!=='')return false;
   const pairs=(u:URL)=>[...u.searchParams.entries()]
    .map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).sort();
   const one=pairs(x),two=pairs(y);
   return one.length===two.length&&one.every((v,i)=>v===two[i]);
  };
  const mode=(Object.keys(initial) as Array<keyof typeof initial>)
   .find(key=>sameNativeUrl(current.href,initial[key]));
  if(!mode)return null;
  return sourcePlayWeaponModeDestinations(menu,input.weaponId)[mode];
 }catch{return null;}
}


/** Genuine SOURCE human full-round staging movement guard.
 * Extra display/research flags must not disable the physical 7/7 CPU latch
 * just because the stricter canonical replay URL check rejects them.
 * This does NOT grant a game mode, replay, stage or scoring authority. */
export function sourceHumanFullRoundPrestartGuard(href:string):boolean{
 try{
  const u=new URL(href),q=u.searchParams;
  if(!['http:','https:'].includes(u.protocol)||
     !(u.pathname.endsWith('/')||u.pathname.endsWith('/index.html'))||
     u.hash!==''||q.has('production')||q.has('scoreable')||
     q.has('t21QaInput')||q.get('t21Play')!=='preview'||
     q.get('t21QaDrive')!=='source'||
     q.get('t21W10B183')!=='firstDropPlay'||
     q.get('t21W10B203')!=='fullRound')return false;
  for(const k of ['t21Play','t21QaDrive','t21W10B183',
     't21W10B203','t21W10B192','t21W10B193'])
   if(q.getAll(k).length>1)return false;
  return (q.get('t21W10B192')==='humanCombat'&&!q.has('t21W10B193'))||
   (q.get('t21W10B193')==='allyCoop'&&!q.has('t21W10B192'));
 }catch{return false;}
}

/** Explicit escape from a stopped human SOURCE session to the existing menu.
 * This never resumes/reset actors, geometry, score, physics or clock in place.
 * Extra research/view flags are NOT carried into the fresh mode launcher. */
export function sourceStoppedWorldMenuHref(x:{
 href:string;stopReason:string|null;paused:boolean;pointerLocked:boolean;
 matchState:string;originalSolids:number;originalPaint:number;
 originalLinks:number;scoreable:number;
}):string|null{
 if(!x.stopReason||!x.paused||x.pointerLocked||
    !['STAGING','PLAYING'].includes(x.matchState)||
    x.originalSolids!==25||x.originalPaint!==17||
    x.originalLinks!==26||x.scoreable!==0||
    !sourceHumanFullRoundPrestartGuard(x.href))return null;
 return sourcePlayPortalReturnUrl(x.href);
}

export type SourcePlayableMode='circuit'|'combat'|'coop'|'frontline';
/** Only one of the four actual SOURCE launcher URLs can switch modes.
 * Rejects injected parameters, duplicate keys and mixed research flags.
 */
/** A genuine SOURCE mode is derived from the immutable exact URL.
 * Repeated gameplay/HUD checks must not rebuild four canonical launcher
 * URLs every native tick. Changing pathname, query, kit or mode recomputes
 * the entire existing authority gate. The one-entry cache is bounded and
 * stores invalid/null verdicts too; it never grants source authority.
 */
let lastCanonicalSourceMode:
 {href:string;mode:SourcePlayableMode|null}|null=null;
export function sourceCanonicalPlayableMode(href:string):SourcePlayableMode|null{
 if(lastCanonicalSourceMode?.href===href)
  return lastCanonicalSourceMode.mode;
 const mode=computeCanonicalPlayableSourceMode(href);
 lastCanonicalSourceMode={href,mode};
 return mode;
}
function computeCanonicalPlayableSourceMode(href:string):SourcePlayableMode|null{
 const menu=sourcePlayPortalReturnUrl(href);
 if(!menu)return null;
 try{
  const u=new URL(href),initial=u.searchParams.get('t21W10B389');
  if(initial!==null&&b389NativeBootWeapon(u.searchParams)!==initial)
   return null;
  const options=sourcePlayWeaponModeDestinations(menu,initial??DEFAULT_WEAPON_ID);
  const same=(a:string,b:string):boolean=>{
   const x=new URL(a),y=new URL(b);
   if(x.origin!==y.origin||x.pathname!==y.pathname||x.hash||y.hash)
    return false;
   const pairs=(z:URL)=>[...z.searchParams.entries()]
    .map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).sort();
   const left=pairs(x),right=pairs(y);
   return left.length===right.length&&left.every((v,i)=>v===right[i]);
  };
  return (Object.keys(options) as SourcePlayableMode[])
   .find(mode=>same(u.href,options[mode]))??null;
 }catch{return null;}
}
/** A clean NEW SOURCE world retaining only the current human weapon and
 * the explicitly selected one of the four existing modes, not game state.
 */
export function sourceFreshSelectedModeHref(
 href:string,weaponId:string,target:SourcePlayableMode
):string|null{
 if(sourceCanonicalPlayableMode(href)===null||
    !WEAPON_ORDER.includes(weaponId as WeaponId))return null;
 const menu=sourcePlayPortalReturnUrl(href);
 if(!menu)return null;
 try{return sourcePlayWeaponModeDestinations(menu,weaponId)[target]??null}
 catch{return null;}
}
/** User-selected mid-round restart: only an already played, genuinely paused
 * and pointer-unlocked SOURCE-only world. Nothing is reset in place.
 */
export function sourcePausedFreshRoundHref(input:{
 href:string;weaponId:string;matchState:string;paused:boolean;
 everLockedRealPointer:boolean;pointerLocked:boolean;stopped:boolean;
 originalSolids:number;originalPaint:number;originalLinks:number;scoreable:number;
}):string|null{
 if(input.matchState!=='PLAYING'||!input.paused||!input.everLockedRealPointer||
    input.pointerLocked||input.stopped||input.originalSolids!==25||
    input.originalPaint!==17||input.originalLinks!==26||input.scoreable!==0)
  return null;
 const mode=sourceCanonicalPlayableMode(input.href);
 return mode===null?null:sourceFreshSelectedModeHref(input.href,input.weaponId,mode);
}

/** A genuine A1 mission can CLEAR before the 180s world reaches TIME_UP.
 * Exact original physical SOURCE, true paused/unlocked user replay required.
 */
export function sourceCoopPracticeFreshReplayHref(input:{
 href:string;weaponId:string;matchState:string;practiceStatus:string;
 stopped:boolean;pointerLocked:boolean;originalSolids:number;
 originalPaint:number;originalLinks:number;scoreable:number;
}):string|null{
 if(sourceCanonicalPlayableMode(input.href)!=='coop'||
    input.matchState!=='PLAYING'||input.stopped||input.pointerLocked||
    !['CLEAR','TIME_UP','ABORTED'].includes(input.practiceStatus)||
    input.originalSolids!==25||input.originalPaint!==17||
    input.originalLinks!==26||input.scoreable!==0)return null;
 return sourceFreshSelectedModeHref(input.href,input.weaponId,'coop');
}

/** Real keyboard R shares the same finished-session gate as clicking the
 * real replay button. Never propagate R to legacy in-world reset(). */
export type SourceReplayHotkeyAction='UNRELATED'|SourceFinishedReplayAction|
 'NAVIGATE_FRESH_COOP_CLEAR';
export function sourceReplayHotkeyAction(
 input:SourceFinishedReplayEvidence&{
  code:string;repeat:boolean;modified:boolean;editing:boolean;
  practiceStatus?:string;coOpReplayVisible?:boolean;
 }
):SourceReplayHotkeyAction{
 if(input.code!=='KeyR'||sourcePlayPortalReturnUrl(input.href)===null)
  return 'UNRELATED';
 if(input.repeat||input.modified||input.editing)return 'BLOCK';
 const terminal=sourceFinishedReplayAction(input);
 if(terminal!=='BLOCK')return terminal;
 // User-visible co-op CLEAR may happen long before the true 180s TIME_UP.
 // The existing A1 replay BUTTON already creates a fresh world at CLEAR;
 // give R exactly that action, never reset a live native world in-place.
 // Require every original SOURCE key to match the genuine launcher schema.
 const q=new URL(input.href).searchParams;
 const required=['t21Play','t21QaDrive','t21W10B183',
  't21W10B193','t21W10B203'];
 const allowed=new Set([...required,'t21W10B389']);
 const count=required.length+(q.has('t21W10B389')?1:0);
 if(input.matchState!=='PLAYING'||input.practiceStatus!=='CLEAR'||
    input.coOpReplayVisible!==true||input.stopped||input.pointerLocked||
    input.originalSolids!==25||input.originalPaint!==17||
    input.originalLinks!==26||input.scoreable!==0||
    !sourceCoopEligible(q)||q.get('t21W10B183')!=='firstDropPlay'||
    q.get('t21W10B203')!=='fullRound'||
    [...q.keys()].length!==count||
    required.some(key=>!q.has(key))||
    [...q.keys()].some(key=>!allowed.has(key))||
    (q.has('t21W10B389')&&!b389NativeBootWeapon(q)))return 'BLOCK';
 return 'NAVIGATE_FRESH_COOP_CLEAR';
}


/** Real out-of-original-source-fall STOP remains frozen. Only explicit R may
 * open a wholly new canonical SOURCE world; NEVER a collision/death grant. */
export const SOURCE_ORIGINAL_FALL_STOP=
 'T21_F3_OUTSIDE_AUTHORIZED_PHYSICAL_SOURCE_RESET_REQUIRED';
/** SOURCE R dispatch owns two real escape actions already implemented
 * in UndertowF3PlayablePreviewApp. The top-level capture listener must let
 * that native handler validate the exact physical fall / A1 CLEAR button.
 * This is NOT a replay grant: native R independently checks live state,
 * keyboard modifiers, available UI, source mode and new-world URL. */
export function sourceNativeReplayOwnsKeyR(x:{
 href:string;matchState?:string;stopReason?:string|null;
 practiceStatus?:string;pointerLocked:boolean;
 originalSolids?:number;originalPaint?:number;
 originalLinks?:number;scoreable?:number;
}):boolean{
 if(x.pointerLocked||x.originalSolids!==25||x.originalPaint!==17||
    x.originalLinks!==26||x.scoreable!==0)return false;
 const mode=sourceCanonicalPlayableMode(x.href);
 if(mode===null)return false;
 if(x.stopReason===SOURCE_ORIGINAL_FALL_STOP)
  return x.matchState==='STAGING'||x.matchState==='PLAYING';
 return mode==='coop'&&x.stopReason===null&&
  x.matchState==='PLAYING'&&x.practiceStatus==='CLEAR';
}

export function sourceOriginalFallFreshWorldHref(x:{
 href:string;weaponId:string;stopReason:string|null;
 matchState:string;paused:boolean;nativeTick:number;
 originalSolids:number;originalPaint:number;originalLinks:number;scoreable:number;
 repeat:boolean;modified:boolean;editing:boolean;
}):string|null{
 if(x.stopReason!==SOURCE_ORIGINAL_FALL_STOP||
    !['STAGING','PLAYING'].includes(x.matchState)||!x.paused||
    !Number.isSafeInteger(x.nativeTick)||x.nativeTick<1||
    x.originalSolids!==25||x.originalPaint!==17||
    x.originalLinks!==26||x.scoreable!==0||
    x.repeat||x.modified||x.editing)return null;
 const mode=sourceCanonicalPlayableMode(x.href);
 return mode?sourceFreshSelectedModeHref(x.href,x.weaponId,mode):null;
}
