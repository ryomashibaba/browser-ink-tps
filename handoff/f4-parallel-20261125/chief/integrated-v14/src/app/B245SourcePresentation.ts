/** B245: display-only reversible SOURCE round / diagnostic HUD. */
import {b384SourceCircuitSelected} from './B384SourceCircuit';
import {b475RealFrontlineReadyMode} from './B475RealFrontlineReadyChallenge';
import type {B120OriginalBoundaryWitness} from './W10B120OriginalSourceBoundary';
export type B245View='PLAYER'|'QA';
export function b245InitialSourceView(search:string):B245View {
 const q=new URLSearchParams(search);
 return q.get('t21W10B203')!=='fullRound'||
  q.get('t21QaInput')==='deterministic'||
  q.get('t21Presentation')==='qa'?'QA':'PLAYER';
}
/** Only genuinely opted-in SOURCE 180s PLAYER (B207/B384/B193)
 * may enter the existing A1 co-op new original world. No QA shortcut. */
export function b245SourceFullRoundA1Choice(params:Pick<URLSearchParams,'get'>):boolean{
 return params.get('t21Play')==='preview'&&
  params.get('t21QaDrive')==='source'&&
  params.get('t21W10B203')==='fullRound'&&
  params.get('t21QaInput')!=='deterministic';
}
/** Physical original-circuit goal is shown in normal PLAYER view only
 * for either the historical B343 real shooter or B384 selectable kit. */
export function b245ShouldShowSourceCircuitGoal(search:string):boolean{
 const q=new URLSearchParams(search);
 return q.get('t21QaDrive')==='source'&&
  q.get('t21W10B183')==='firstDropPlay'&&
  q.get('t21W10B192')==='humanCombat'&&
  ((q.get('t21W10B343')==='sourceVolleyAtomic'&&
    q.get('t21W10B384')===null)||
   b384SourceCircuitSelected(q));
}
/** Presentation-only radar policy; undefined B245 data keeps legacy behavior. */
export function b247ShouldCompactSourceRadar(
 pointerLocked:boolean,playerView:boolean,inspectingQa:boolean
):boolean {
 return !inspectingQa&&(pointerLocked||playerView);
}
/** Normal PLAYER may see its original A1/A2/A3 teammate feet, never the
 * unobserved enemy team's exact Rapier coordinates or navigation goals.
 * F8 QA retains complete diagnostic witnesses. No enemy discovery is
 * inferred from ownerGrid paint or a map projection. */
export function b245VisibleNativeSourceRadarCpu(
 actorId:string,playerView:boolean,inspectingQa:boolean
):boolean {
 return !playerView||inspectingQa||
  actorId==='A1'||actorId==='A2'||actorId==='A3';
}
/** F4 PLAYER adds only real, currently Wave Breaker-marked enemy lives. */
export function b245VisibleF4RadarActor(
 actorId:string,playerView:boolean,inspectingQa:boolean,
 f4HumanMatch:boolean,markedEnemyIds:ReadonlySet<string>
):boolean{
 return b245VisibleNativeSourceRadarCpu(actorId,playerView,inspectingQa)||
  f4HumanMatch&&playerView&&!inspectingQa&&markedEnemyIds.has(actorId);
}
/** B480: undo B338's global PLAYER "display:none!important" ONLY
 * for actual B441 SOURCE focused B476 player practice.
 * No QA/ordinary B207/B384/A1/production change; this is CSS only.
 * The B476 compact dataset is authored from genuine native B25 state.
 */
export function b480FocusedSourcePracticeCss(search:string):string{
 if(!b475RealFrontlineReadyMode(new URLSearchParams(search)))return '';
 return [
  '#ui-root[data-t21-b245-presentation="PLAYER"][data-t21-b338-phase="PLAYING"]',
  '#t21-f3-b25-paint-run[data-t21-b476-compact="true"]',
  '{display:block!important;}',
  // Issue #11: B476 places the REAL SOURCE READY B25 start card at
  // bottom-left (left:12px,bottom:16px,z-index:39), while F8's default
  // left:14px,bottom:14px,z-index:72 can physically intercept its button.
  // Move only this real B475 PLAYER F8 toggle off that corner THROUGHOUT
  // STAGING/READY as well as PLAYING/PAUSE. Do not change button handlers,
  // pointer events, physics, QA mode or the original 25/17/26/0 stage.
  '#ui-root[data-t21-b245-presentation="PLAYER"]',
  '#t21-f3-b245-view-toggle',
  '{left:auto!important;right:14px!important;bottom:200px!important;}',
  // Real B475 QA preserves the same actionable B25 card at
  // left:12px,bottom:16px,width:256px. Historical QA F8 moved to
  // left:225px,bottom:14px,z-index:72 while B25 is z-index:39:
  // the overlapping x225..268 bottom strip can intercept the REAL
  // native B25 button. Keep F8 on the proven right-side dock on BOTH
  // sides of a PLAYER<->QA toggle; do not disable clicks on either.
  '#ui-root[data-t21-b245-presentation="QA"]',
  '#t21-f3-b245-view-toggle',
  '{left:auto!important;right:14px!important;bottom:200px!important;}'
 ].join(' ');
}
/** F3/F5 original-SOURCE PLAYER sightline, never an ART/source authority.
 * The existing F8 QA mode and native snapshot still expose complete data.
 * Only visual CSS, no event, clock, Actor, projectile, HP, ink or path writes.
 */
export function b245PlayerSightlineCss(search:string):string{
 const q=new URLSearchParams(search);
 if(q.get('t21Play')!=='preview'||q.get('t21QaDrive')!=='source'||
    q.get('t21W10B203')!=='fullRound'||
    q.get('t21QaInput')==='deterministic'||
    q.has('production')||q.has('scoreable'))return '';
 const on='#ui-root[data-t21-b245-presentation="PLAYER"]'+
  '[data-t21-b338-phase="PLAYING"] ';
 return [
  // Real timer, HP/ink bars, native CPU count, no-score warning and
  // critical native danger/splat remain visible throughout actual play.
  on+'#t21-f3-practice-hud',
  '{width:min(306px,calc(100vw - 24px))!important;'+
  'padding:7px 10px 6px!important;box-shadow:0 5px 18px #00162475!important;}',
  on+'#t21-f3-hud-clock','{font-size:20px!important;}',
  // B338 already gives the actual selected weapon controls during play.
  // Old extra keyboard line duplicates these and names unsupported R.
  on+'#t21-f3-player-key-help','{display:none!important;}',
  // Actual native 1600x900 screenshot: 1.45em MAX-HEIGHT clipped
  // B338's padded first line and concealed genuine weapon controls.
  // Let this SAME authoritative guide wrap inside its compact HUD.
  // No QA, physics, Actor, ownerGrid or score changes.
  on+'#t21-f3-b338-source-guide',
  '{max-height:none!important;overflow:visible!important;'+
  'white-space:normal!important;overflow-wrap:break-word!important;'+
  'font-size:clamp(11px,0.9vw,13px)!important;line-height:1.4!important;}',
  // The native ink gauge remains fully live; detailed B355 in F8 QA.
  on+'#t21-f3-b355-source-ink-readout','{display:none!important;}',
  // B464 still renders every real value/dataset. Keep an unobtrusive
  // one-line LIVE badge in PLAYER; F8 restores the complete four lines.
  on+'#t21-f3-b464-real-cpu-frontline',
  '{width:min(196px,calc(100vw - 24px))!important;'+
  'height:27px!important;max-height:27px!important;'+
  'padding:5px 9px!important;overflow:hidden!important;'+
  'white-space:nowrap!important;text-overflow:ellipsis!important;'+
  'font-size:10px!important;line-height:1.4!important;}',
  // Compact actual A1 ally bearings only in normal PLAYER. The full
  // original physical/Crowd provenance text remains in F8 QA.
  on+'#t21-f3-b141-real-ally',
  '{max-width:min(270px,calc(100vw - 28px))!important;'+
  'padding:6px 9px!important;line-height:1.35!important;'+
  'font-size:10px!important;white-space:pre-line!important;}',
  // Keep the genuine B25 progress visible and interactive in source play.
  on+'#t21-f3-b25-paint-run[data-t21-b476-compact="true"]',
  '{width:min(222px,calc(100vw - 24px))!important;'+
  'padding:7px 9px!important;}',
  // A3: real 1600x900 co-op image shows redundant "180s continues"
  // and "90s LEFT" around the native clock. ONLY after a genuine
  // original A1 CLEAR, collapse those two text lines in PLAYER.
  // Native B414 ink/OWN gauge, B415 practice outcome and B417 original
  // painted-cell grid remain live and visible; F8 QA stays complete.
  on+'#t21-f3-b195-native-coop[data-t21-b411-active="true"]'+
   '[data-t21-b195-real-source-clear="true"]',
  '{width:min(258px,calc(100vw - 24px))!important;'+
   'padding:6px 9px!important;}',
  on+'#t21-f3-b195-native-coop[data-t21-b411-active="true"]'+
   '[data-t21-b195-real-source-clear="true"] #t21-f3-b195-next,',
  on+'#t21-f3-b195-native-coop[data-t21-b411-active="true"]'+
   '[data-t21-b195-real-source-clear="true"] #t21-f3-b195-time',
  '{display:none!important;}',
  on+'#t21-f3-b195-native-coop[data-t21-b411-active="true"]'+
   '[data-t21-b195-real-source-clear="true"] #t21-f3-b414-native-ink',
  '{margin-top:4px!important;}',
  on+'#t21-f3-b195-native-coop[data-t21-b411-active="true"]'+
   '[data-t21-b195-real-source-clear="true"] #t21-f3-b417-paint-contest',
  '{margin-top:5px!important;}',
  // The same real B243 camera-centre/shot-to-original-surface caption
  // exists in ALL native full-round SOURCE player kits, not just B475.
  // Earlier B475-only layout left the original "white-space:nowrap"
  // label over the player's back in other playable modes. Wrap that
  // ACTUAL native paint/cover/CPU aim text beneath the player, keeping
  // the original centre '+' and all native ray/hit authority unchanged.
  // B475's later and more specific side-caption styles still win.
  on+'#t21-f3-b243-source-aim-caption',
  '{top:clamp(110px,18vh,168px)!important;'+
   'width:max-content!important;'+
   'max-width:min(340px,calc(100vw - 32px))!important;'+
   'white-space:normal!important;overflow-wrap:anywhere!important;'+
   'text-align:center!important;line-height:1.5!important;}',
  // Real 1600x900 B385 PLAYING capture: the native HP/ink/weapon card
  // covered the upper-middle camera sightline. Dock it at top-left on
  // all ordinary SOURCE rounds, not only the separately opted-in B475
  // research path. STAGING/READY, pause and F8 QA keep their layout.
  // Existing later B475 live dock remains the more specific override for
  // its native ally-at-top-left arrangement; no game state is touched.
  '@media(min-width:1100px) and (min-height:700px){',
  on+'#t21-f3-practice-hud',
  '{left:14px!important;top:14px!important;right:auto!important;'+
   'transform:none!important;}',
  '}',
  // Actual 1600x900 native screenshot: two true floor-boundary warnings
  // overlay the right-side tactical radar. During ordinary live PLAYER
  // play, dock both BELOW the radar, while preserving both messages,
  // precise measured edge distances, severity, native datasets and F8 QA.
  // This does not merge unrelated original-floor and ramp risks.
  '@media(min-width:1100px) and (min-height:780px){',
  on+'#t21-f3-b129-original-edge-coach',
  '{right:14px!important;top:clamp(310px,35vh,342px)!important;'+
   'max-width:248px!important;}',
  on+'#t21-f3-b209-original-ramp-edge',
  '{right:14px!important;top:clamp(402px,46vh,450px)!important;'+
   'max-width:248px!important;}',
  '}',
  // Append after normal font size: a narrow native PLAYER viewport should
  // never clip or shrink the selected weapon's real B338 control guide.
  '@media(max-width:720px){',
  on+'#t21-f3-b338-source-guide',
  '{font-size:12px!important;line-height:1.45!important;}',
  '}'
 ].join('');
}

/** Compact research-only chrome for the real local F4 match. The map canvas
 * remains live; verbose route telemetry stays available through F8 QA. */
export function b245F4PlayerChromeCss(search:string):string{
 const q=new URLSearchParams(search);
 if(q.get('t21Play')!=='preview'||q.get('t21QaDrive')!=='source'||
    q.get('t21W10B203')!=='fullRound'||q.get('t21QaInput')==='deterministic'||
    q.get('t21F4Central')!=='research'||q.get('t21F4Terrain')!=='original'||
    q.get('t21F4Trimesh')!=='full'||q.has('production')||q.has('scoreable'))
  return '';
 const live='#ui-root[data-t21-b245-presentation="PLAYER"]'+
  '[data-t21-b338-phase="PLAYING"] ';
 return [
  // F8 remains the keyboard route to QA; its button reappears in QA view.
  live+'#t21-f3-b245-view-toggle','{display:none!important;}',
  // Keep the genuine ally map, remove labels that expose research counters.
  live+'#t21-f3-source-radar #t21-f3-radar-key,',
  live+'#t21-f3-source-radar #t21-f3-radar-elevation',
   '{display:none!important;}',
  // The actual frontline request/arrival audit remains in F8 QA.
  live+'#t21-f3-b464-real-cpu-frontline','{display:none!important;}'
 ].join('');
}
/**
 * Issue #17: the genuine B475 Chromium 1600x900 PLAYING capture placed the
 * 306px-wide native clock/HP/ink/weapon HUD at x≈648..952,y≈14..273,
 * obscuring the stage's upper central sightline. Keep every native value
 * and danger/HP notice: dock the SAME read-only card on an unused left
 * sightline only when the existing B476 physical match is truly compact.
 *
 * B476's compact state is already derived from genuine PLAYING + pointer
 * lock + ARMED/RUNNING/CLEAR, never inferred here. :has() observes it
 * without a new game-loop write, physics change, camera adjustment, UI
 * clone, or readiness shortcut. READY/PAUSE, F8 QA, small viewports and
 * other SOURCE modes keep their existing layouts.
 */
export function b245RealFrontlineLiveHudDockCss(search:string):string{
 const q=new URLSearchParams(search);
 if(!b475RealFrontlineReadyMode(q)||q.has('production')||
    q.has('scoreable')||q.get('t21Presentation')==='qa')return '';
 const live='#ui-root[data-t21-b245-presentation="PLAYER"]'+
  '[data-t21-b338-phase="PLAYING"]'+
  ':has(#t21-f3-b25-paint-run[data-t21-b476-compact="true"])';
 return [
  '@media(min-width:1200px) and (min-height:780px){',
  live+' #t21-f3-practice-hud',
  '{left:14px!important;top:clamp(184px,22vh,220px)!important;'+
   'transform:none!important;width:min(306px,calc(100vw - 28px))!important;}',
  '}'
 ].join('');
}
/**
 * Issue #17 next lot: genuine Chrome SOURCE PLAYING evidence shows the small
 * centre '+' over a bright original floor and the lengthy B243 caption
 * crossing the player's silhouette. The genuine native B87 direct-HP
 * receipt and B286 squad counts are equally easy to confuse with neutral
 * paint/aim hints. These are strictly presentation changes to existing
 * native DOM nodes; NEVER fabricate aim, damage, CPU contacts or walkability.
 *
 * The earlier B475 B476 live compact gate is reused verbatim: no styling
 * before the real match, during F8 QA, while paused/unlocked or in another
 * source/production mode. F4/25-17-26-0 authorities remain unchanged.
 */
export function b245RealFrontlineCombatReadabilityCss(search:string):string{
 const q=new URLSearchParams(search);
 if(!b475RealFrontlineReadyMode(q)||q.has('production')||
    q.has('scoreable')||q.get('t21Presentation')==='qa')return '';
 const live='#ui-root[data-t21-b245-presentation="PLAYER"]'+
  '[data-t21-b338-phase="PLAYING"]'+
  ':has(#t21-f3-b25-paint-run[data-t21-b476-compact="true"])';
 return [
  // Aiming: visible over both the pale physically registered spawn floor
  // and dark original stage void. Do not turn a ray into a hit reticle.
  live+' #t21-f3-b243-source-aim-line > span:first-child',
  '{font-size:27px!important;line-height:26px!important;'+
   'text-shadow:-1px -1px 0 #08212e,1px -1px 0 #08212e,'+
   '-1px 1px 0 #08212e,1px 1px 0 #08212e,'+
   '0 0 7px #031620!important;}',
  // Genuine centre-ray CPU (not a shot hit) is guarded amber vs body cyan.
  // These data values come only from B364's actual original Rapier ray.
  live+' #t21-f3-b243-source-aim-line'+
   '[data-t21-b364-mode="REAL_CPU_BODY_CENTER_RAY"] > span:first-child',
  '{filter:drop-shadow(0 0 4px rgba(89,255,215,.86))!important;}',
  live+' #t21-f3-b243-source-aim-line'+
   '[data-t21-b364-mode="REAL_CPU_GUARD_CENTER_RAY"] > span:first-child',
  '{filter:drop-shadow(0 0 4px rgba(255,191,96,.92))!important;}',
  // Move the ACTUAL B243 paint/CPU centre-ray caption beneath the real
  // player silhouette instead of across its torso. Keep "NO HIT" text.
  live+' #t21-f3-b243-source-aim-caption',
  '{top:168px!important;max-width:min(360px,calc(100vw - 36px))!important;'+
   'width:max-content!important;white-space:normal!important;'+
   'overflow-wrap:break-word!important;line-height:1.5!important;'+
   'text-align:center!important;box-shadow:0 3px 11px #001c!important;}',
  // B87 is the independent genuine HUMAN-origin CPU HP ledger, not B364
  // aim or B481 ownerGrid paint. Make its conditional hit receipt distinct.
  live+' #t21-f3-b87-hit-confirmation',
  '{border:2px solid #a8ffbb!important;color:#e4ffed!important;'+
   'background:rgba(7,58,42,.94)!important;'+
   'box-shadow:0 0 10px rgba(75,255,154,.26)!important;}',
  // Native low HP / enemy-ink warning remains visible and legible, never
  // suppress its actual data or alter its trigger.
  live+' #t21-f3-b84-danger',
  '{border-left:4px solid #ff9b7e!important;'+
   'font-size:12px!important;line-height:1.45!important;}',
  // Physical-source descent caution: retain its existing truth gate.
  // It must remain conspicuous if B113 itself shows a support-warning,
  // but NEVER infer or paint an extra safe floor under the player.
  live+' #t21-f3-b113-ground-warning',
  '{border:2px solid #ffcb83!important;'+
   'background:rgba(65,31,16,.96)!important;'+
   'font-size:12px!important;line-height:1.4!important;}',
  // Top-left B286 counts describe ACTUAL 3 allies / 4 opponents, not
  // cross-team detection or path reachability. B141 ally text is separate.
  live+' #t21-f3-b286-source-team',
  '{border-left:4px solid #56e1ec!important;}',
  live+' #t21-f3-b286-team-counts',
  '{font-size:13px!important;letter-spacing:.15px!important;}',
  live+' #t21-f3-b141-real-ally',
  '{border-left:3px solid #7ddbd4!important;}',
  // Avoid large reticle-caption overlays in narrow windows without
  // moving HUD controls or B25/F8 buttons. Data stays unchanged.
  '@media(max-height:760px){',
  live+' #t21-f3-b243-source-aim-caption',
  '{top:116px!important;max-width:min(290px,calc(100vw - 36px))!important;}',
  '}'
 ].join('');
}
/**
 * VISUAL #17 / SOURCE lot 3: real 1600x900 B243 original caption is
 * wider than the player silhouette; moving it only downward (old lot)
 * still obstructs the exact source floor immediately under the actor.
 * Put the SAME authoritative text to the right of the aiming corridor.
 * No center ray or weapon hit changed, no new marker/enemy detection.
 *
 * SOURCE B286's real B211 rejoin status gets a visible amber text only
 * when that native value is positive. ACTIVE does NOT mean moving:
 * genuine B2/B4 showed 8-10s near-still while grounded in QA RAW.
 * CSS must not transform the active count into a verified path or hit.
 */
export function b245RealFrontlineAimAndRejoinCss(search:string):string{
 const q=new URLSearchParams(search);
 if(!b475RealFrontlineReadyMode(q)||q.has('production')||
    q.has('scoreable')||q.get('t21Presentation')==='qa')return '';
 const live='#ui-root[data-t21-b245-presentation="PLAYER"]'+
  '[data-t21-b338-phase="PLAYING"]'+
  ':has(#t21-f3-b25-paint-run[data-t21-b476-compact="true"])';
 return [
  // Parent is exactly the original center reticle. Move only its existing
  // text caption right; the tiny '+' remains centered on the native ray.
  '@media(min-width:821px){',
  live+' #t21-f3-b243-source-aim-caption',
  '{left:calc(50% + 96px)!important;top:45px!important;'+
   'transform:none!important;max-width:270px!important;'+
   'box-sizing:border-box!important;}',
  '}',
  // On narrow viewports the old centered, wrapped, lower caption is
  // safer than running off the right edge.
  '@media(max-width:820px){',
  live+' #t21-f3-b243-source-aim-caption',
  '{left:50%!important;top:116px!important;'+
   'transform:translateX(-50%)!important;'+
   'max-width:min(290px,calc(100vw - 36px))!important;}',
  '}',
  // Rejoin only when observed in the existing native B211/B286 roster.
  // No invented movement, CPU target, contact, splat or respawn event.
  live+' #t21-f3-b286-source-team[data-rejoining]:not([data-rejoining="0"])'+
   ' #t21-f3-b286-team-detail',
  '{color:#ffd39a!important;font-weight:800!important;}'
 ].join('');
}
/**
 * VISUAL #17 lot 4: native B464 already knows each real B441 requested
 * source goal, actual arrival and rejected/unsafe hold. The former global
 * PLAYER one-line 27px clipping made those values invisible during live
 * 1600x900 gameplay and could imply 7/7 alive CPUs were navigating.
 *
 * Show the first three existing source-only lines (live status, requests
 * versus arrivals, held/unreachable) at lower-right on a roomy viewport.
 * The F8 diagnostic original full five-line readout remains untouched.
 * NO new sampler, CPU motion, path certification, hit, splash or score.
 */
export function b245RealFrontlineSourceProgressCss(search:string):string{
 const q=new URLSearchParams(search);
 if(!b475RealFrontlineReadyMode(q)||q.has('production')||
    q.has('scoreable')||q.get('t21Presentation')==='qa')return '';
 const live='#ui-root[data-t21-b245-presentation="PLAYER"]'+
  '[data-t21-b338-phase="PLAYING"]'+
  ':has(#t21-f3-b25-paint-run[data-t21-b476-compact="true"])';
 return [
  '@media(min-width:1100px) and (min-height:680px){',
  live+' #t21-f3-b464-real-cpu-frontline',
  '{width:min(340px,calc(100vw - 24px))!important;'+
   'height:auto!important;max-height:82px!important;'+
   'padding:7px 9px!important;overflow:hidden!important;'+
   'white-space:pre-line!important;text-overflow:clip!important;'+
   'font-size:10px!important;line-height:1.35!important;}',
  '}'
 ].join('');
}
export function installB245SourcePresentation(
 ui:HTMLElement,onViewChange:()=>void
):void {
 const q=new URLSearchParams(window.location.search);
 // B75 and other pinned deterministic native QA are unchanged.
 if(q.get('t21W10B203')!=='fullRound'||
    q.get('t21QaInput')==='deterministic')return;
 const style=document.createElement('style');
 style.id='t21-f3-b245-layer-style';
 style.textContent=[
  '#ui-root[data-t21-b245-presentation="PLAYER"] #t21-f3-play-panel,',
  '#ui-root[data-t21-b245-presentation="PLAYER"] #t21-f3-source-survey,',
  '#ui-root[data-t21-b245-presentation="PLAYER"] #t21-f3-b58-source-session,',
  '#ui-root[data-t21-b245-presentation="PLAYER"] #t21-f3-b183-real-first-drop,',
  '#ui-root[data-t21-b245-presentation="PLAYER"] #t21-f3-b205-real-round,',
  // B338: play without a floating practice card; F8 QA or PAUSE restores it.
  '#ui-root[data-t21-b245-presentation="PLAYER"][data-t21-b338-phase="PLAYING"] #t21-f3-b25-paint-run',
  '{display:none!important;}',
  // B338: F8 hides player-only hints synchronously, not after 12 WebGL frames.
  '#ui-root[data-t21-b245-presentation="QA"] #t21-f3-b338-source-guide,',
  '#ui-root[data-t21-b245-presentation="QA"] #t21-f3-b286-source-team',
  '{display:none!important;}',
  '#ui-root[data-t21-b245-presentation="PLAYER"] #t21-f3-b211-real-battle-roster,',
  '#ui-root[data-t21-b245-presentation="PLAYER"] #t21-f3-b75-source-ink-live,',
  '#ui-root[data-t21-b245-presentation="PLAYER"] #t21-f3-b76-human-ink-coach',
  '{display:none!important;}',
  '#ui-root[data-t21-b245-presentation="PLAYER"] #t21-f3-practice-hud',
  '{width:min(354px,calc(100vw - 28px));padding:12px 16px;',
  'background:linear-gradient(135deg,rgba(4,21,35,.90),rgba(12,44,58,.87));',
  'border-color:rgba(111,242,233,.63);}',
  '#ui-root[data-t21-b245-presentation="PLAYER"] #t21-f3-b245-view-toggle',
  '{left:14px;}',
  // Keyboard focus must be visible without obscuring original floor cues.
  '#ui-root #t21-f3-b245-view-toggle:focus-visible',
  '{outline:3px solid #fff0a5;outline-offset:3px;}',
  '#ui-root[data-t21-b245-presentation="QA"] #t21-f3-b245-view-toggle',
  '{left:225px;}',
  '@media(max-width:620px){',
  '#ui-root[data-t21-b245-presentation="QA"] #t21-f3-b245-view-toggle',
  '{left:auto;right:14px;}',
  '#ui-root[data-t21-b245-presentation="PLAYER"] #t21-f3-practice-hud',
  '{top:8px;width:min(320px,calc(100vw - 24px));}',
  '}'
 ].join('');
 // B365: unlike the full QA panel, the REAL original-circuit objective
 // must be visible in normal PLAYER view. Source/CPU/gameplay untouched.
 if(b245ShouldShowSourceCircuitGoal(window.location.search)){
  style.textContent+=
   '#ui-root[data-t21-b245-presentation="PLAYER"] #t21-f3-b183-real-first-drop'+
   '{display:block!important;max-width:min(300px,calc(100vw - 28px));'+
   'padding:7px 10px;font:750 10px/1.45 system-ui;'+
   'bottom:86px;right:14px;white-space:normal;}';
 }
 // B480: authored after B338's historical hide rule, more specific,
 // and only for a verified B475 B441 research URL.
 style.textContent+=b480FocusedSourcePracticeCss(window.location.search);
 // Last source-only style: PLAYER sightline while PLAYING, F8 QA unaltered.
 style.textContent+=b245PlayerSightlineCss(window.location.search);
 // #17: authentic B475 live compact HUD shifts off center at roomy
 // viewports; READY START, F8 QA, collision and native values untouched.
 style.textContent+=b245RealFrontlineLiveHudDockCss(window.location.search);
 // #17 next lot: original-source aim, true damage and squad clarity only.
 style.textContent+=b245RealFrontlineCombatReadabilityCss(window.location.search);
 // #17 lot 3: safe side-caption and truthful native CPU rejoin highlight.
 style.textContent+=b245RealFrontlineAimAndRejoinCss(window.location.search);
 // #17 lot 4: in the native B475 live SOURCE viewport, show verified
 // B464 request/arrival/held evidence instead of cropping at one line.
 style.textContent+=b245RealFrontlineSourceProgressCss(window.location.search);
 style.textContent+=b245F4PlayerChromeCss(window.location.search);
 ui.appendChild(style);
 const button=document.createElement('button');
 button.id='t21-f3-b245-view-toggle';
 button.type='button';
 button.setAttribute('aria-label','Toggle source QA evidence view (F8)');
 button.style.cssText='position:fixed;bottom:14px;z-index:72;pointer-events:auto;'+
  'padding:11px 14px;border:1px solid #6cdad9;border-radius:10px;'+
  'background:rgba(4,25,39,.92);color:#dffcff;box-shadow:0 7px 26px #0019;'+
  'font:750 12px/1.3 system-ui;cursor:pointer';
 const apply=(view:B245View,manual:boolean)=>{
  ui.dataset.t21B245Presentation=view;
  ui.dataset.t21B245Inspect=String(manual&&view==='QA');
  button.textContent=view==='PLAYER'?'F8 · QA DETAILS':'F8 · PLAYER VIEW';
  button.setAttribute('aria-pressed',String(view==='QA'));
  button.dataset.nativePhysicsWrites='0';
  onViewChange();
 };
 const toggle=()=>apply(ui.dataset.t21B245Presentation==='QA'?'PLAYER':'QA',true);
 button.addEventListener('click',toggle);
 ui.appendChild(button);
 apply(b245InitialSourceView(window.location.search),false);
 window.addEventListener('keydown',ev=>{
  if(ev.code!=='F8'||ev.repeat||ev.altKey||ev.ctrlKey||ev.metaKey)return;
  ev.preventDefault();toggle();
 });
}

/** B388: stored B112 floor suspicion does not mean current player danger. */
export function b388VisibleNativeDescentWarning(f:{
 source12Kit:boolean;playerView:boolean;playing:boolean;paused:boolean;
 tick:number;kccGrounded:boolean|null;originalSupport:string|null;
 unsupportedTicks:number;recordedSuspicions:number;lastDetectionTick:number|null;
}):boolean {
 if(!f.source12Kit||!f.playerView)return f.recordedSuspicions>0;
 if(!f.playing||f.paused||f.kccGrounded!==false||
  f.originalSupport!==null||f.unsupportedTicks<8||
  f.recordedSuspicions<1||!Number.isSafeInteger(f.tick)||
  !Number.isSafeInteger(f.lastDetectionTick))return false;
 const age=f.tick-f.lastDetectionTick!;
 return age>=0&&age<=90;
}
/** Hides a false "floor unverified" warning only when the player's
 * real Rapier body is supported on registered original raised floor.
 * Never hides a true critical or near original edge. */
export function b388SuppressDuplicateRampWarning(f:{
 source12Kit:boolean;playerView:boolean;grounded:boolean;
 footId:string|null;circuitCleared:boolean;rampState:string;
}):boolean{
 return f.source12Kit&&f.playerView&&f.grounded&&
  f.footId==='UndertowT21D:right-low-team-a'&&f.circuitCleared&&
  f.rampState==='ADJACENT_TO_ORIGINAL_RAMP';
}

/** Narrow single-trajectory ORIGINAL SOURCE player guidance (positive Z only).
 * Real 7 CPU native HUMAN: supported landing Z47.68 -> S to Z49.325
 * -> D to right-low FloorConcrete03 X2.052/Z49.810. This is a cue,
 * not full-source navigation, a new floor, altered collision or a winner. */
/**
 * P1 landing-rim PLAYER warning from the actual Windows first floor TRACE.
 * Native tick 1355: the real grounded HUMAN at (-0.9098, 3.8951, 46.9892)
 * had original landing Rapier ray support despite the FOOT CENTER being
 * ~0.026m OUTSIDE that exact registered source slab. The prior in-polygon
 * check hid the important warning just before a genuine unrecovered fall.
 *
 * Only observe the true KCC grounded state, actual near-height Rapier ray
 * and the immutable B120 source polygon. A ray near an edge is NOT proof
 * of a safe next step, a missing floor, or corridor completion.
 */
export function b245OriginalLandingRimWarning(input:{
 stage:readonly number[];nativeTick:number;
 phase:string;paused:boolean;stopReason:string|null;
 grounded:boolean;humanMode:boolean;humanAlive:boolean;
 actualOriginalSupportId:string|null;actualFootGapMeters:number|null;
 originalBoundary:B120OriginalBoundaryWitness|null;
 originalNextFootSupportedAtSameY:boolean|null;
}){
 const none={state:'OFF' as const,edgeMeters:null,
  sourceFloorHoleCertified:false as const,sourceRouteCertified:false as const,
  actualKccMoved:false as const,originalSourceGeometryModified:false as const,
  originalSevenCpuModified:false as const};
 const w=input.originalBoundary;
 if(input.stage.join(',')!=='25,17,26,0'||input.phase!=='PLAYING'||
    input.paused||!!input.stopReason||input.grounded!==true||
    !input.humanAlive||!input.humanMode||
    !Number.isSafeInteger(input.nativeTick)||input.nativeTick<0||
    input.actualFootGapMeters===null||
    !Number.isFinite(input.actualFootGapMeters)||
    Math.abs(input.actualFootGapMeters)>.22||!w||
    w.nativeTick!==input.nativeTick||w.originalStageGeometryModified!==false||
    w.originalHumanKccMovedByObservation!==false||
    w.originalSourceAuthority.join(',')!=='25,17,26,0'||
    w.originalSourceSolidId!==input.actualOriginalSupportId||
    !['UndertowT21D:first-drop-landing-positive-z',
      'UndertowT21D:first-drop-landing-negative-z'].includes(
      w.originalSourceSolidId)||
    !Number.isFinite(w.actualHorizontalDistanceToOriginalPolygonEdgeMeters)||
    w.actualHorizontalDistanceToOriginalPolygonEdgeMeters<0)
  return none;
 const d=w.actualHorizontalDistanceToOriginalPolygonEdgeMeters;
 // Genuine short capsule overhang beyond THIS actual source polygon:
 // warn even while its real near-height Rapier ray still catches the rim.
 // Never claim there is no OTHER source solid in the surrounding world.
 if(!w.originalFootInsideXZ&&d<=.32)
  return {...none,state:'ACTUAL_FOOT_OUTSIDE_REGISTERED_LANDING' as const,
   edgeMeters:d};
 // Still inside the original landing: warn only if a separate REAL
 // Rapier look-ahead ray failed to find SAME-HEIGHT original support.
 if(w.originalFootInsideXZ&&d<=1.8&&
    input.originalNextFootSupportedAtSameY===false)
  return {...none,state:'NO_VERIFIED_SAME_HEIGHT_SUPPORT_1_5M_CENTREWARD' as const,
   edgeMeters:d};
 return none;
}

export function b245RealSourceLocalRampGuide(f:{
 stage:readonly number[];tick:number;phase:string;paused:boolean;
 stopReason:string|null;humanAlive:boolean;humanMode:boolean;
 grounded:boolean;surveying:boolean;body:readonly [number,number,number];
 supportId:string|null;footGap:number|null;yawDegrees:number;
}){
 const off={state:'OFF',text:'',originalSourceOnly:true as const,
  fullStageTraversalCertified:false as const,geometryOrActorWrites:0 as const};
 if(f.stage.join(',')!=='25,17,26,0'||f.phase!=='PLAYING'||
    f.paused||!!f.stopReason||!f.humanAlive||!f.humanMode||
    !f.grounded||f.surveying||!Number.isSafeInteger(f.tick)||f.tick<0||
    !f.body.every(Number.isFinite)||!Number.isFinite(f.yawDegrees)||
    f.footGap===null||!Number.isFinite(f.footGap)||
    Math.abs(f.footGap)>.22)return off;
 const [x,,z]=f.body;
 const lower='UndertowT21D:first-drop-landing-positive-z';
 const ramp='UndertowT21D:right-low-route-ramp-positive-z';
 if(f.supportId===ramp&&x>=1.7&&x<=4&&z>=45&&z<=54)
  return {...off,state:'REGISTERED_RAMP_CONTACT',
   text:'ORIGINAL RAMP FOOT REGISTERED · local contact only · onward route NOT CERTIFIED'};
  // The genuine #42468824473 SOURCE run released W on the already-
 // grounded landing at Z50.557 and reached the registered ramp through
 // X2.043 while still on that same registered landing. Prior bounds
 // hid the PLAYER guidance on those physically witnessed steps.
 // This changes only read-only cue visibility: it does not certify a
 // rectangle as walkable; the real original Rapier foot is still required.
if(f.supportId!==lower||x<-.5||x>2.1||z<47||z>50.8)return off;
 const yaw=((f.yawDegrees+180)%360+360)%360-180;
 if(Math.abs(yaw)>8)return {...off,state:'ALIGN_CAMERA',
  text:'SOURCE LANDING · camera not aligned: face centre (-Z) before tested S → D · avoid unsupported edge'};
 if(z<49.3&&x<=.6)return {...off,state:'BACKSTEP_S',
  text:'SOURCE LANDING · STOP W · S back toward Z≈49.3m · then D toward original ramp'};
 if(z>=49.3)return {...off,state:'STRAFE_D',
  text:'SOURCE LANDING · D toward registered FloorConcrete03 ramp · STOP if physical support is lost'};
 return off;
}

/** Stop is a boolean authority throughout the real game. An empty
 * JS Error.message must NEVER become falsy stopReason and allow a paused
 * unsafe world to resume. Exact nonempty first reason stays unchanged. */
export function b245NativeStopReason(error:unknown):string{
 if(error===null||error===undefined)return 'UNKNOWN_NATIVE_SOURCE_EXCEPTION';
 try{
  const raw=error instanceof Error?error.message:String(error);
  return typeof raw==='string'&&raw.trim().length>0?
   raw:'UNKNOWN_NATIVE_SOURCE_EXCEPTION';
 }catch{
  // Non-Error throws can have hostile/throwing toString getters.
  return 'UNKNOWN_NATIVE_SOURCE_EXCEPTION';
 }
}

/** Only one-click Windows SOURCE build provenance; not source authority.
 * Exact 40-hex checkout HEAD and tracked diff are separate observations.
 * Untracked build inputs remain UNKNOWN: do not call this a clean build hash. */
export function b245LocalSourceBuildProvenance(
 rawHead:unknown,rawDirty:unknown
):Readonly<{localCheckoutHead:string|null;
 trackedChangesPresent:boolean|null;untrackedInputsChecked:false;
 claim:'LOCAL_CHECKOUT_METADATA_NOT_EXACT_BUILT_CONTENT_SHA'}>{
 const localCheckoutHead=typeof rawHead==='string'&&
  /^[a-f0-9]{40}$/i.test(rawHead)?rawHead.toLowerCase():null;
 const trackedChangesPresent=rawDirty==='TRUE'?true:
  rawDirty==='FALSE'?false:null;
 return {localCheckoutHead,trackedChangesPresent,
  untrackedInputsChecked:false,
  claim:'LOCAL_CHECKOUT_METADATA_NOT_EXACT_BUILT_CONTENT_SHA'};
}
