// Optional F4 UI extension. Reuses existing select and player presentation, no gameplay authority.
import {f4ClosingPaintReconciliation,f4FinalTurfTimelineView} from './F4TurfTimeline.mjs';
import {f4KitPreview,installF4PlayerPresentation} from './F4PlayerPresentation.mjs';
export function f4PickerOptions(options) {
 const rows=Array.from(options??[]);
 if(rows.length!==12||rows.some(o=>!o)||new Set(rows.map(o=>o.value)).size!==12)return null;
 if(rows.some(o=>!o||typeof o.value!=='string'||!o.value.trim()||typeof o.textContent!=='string'||!o.textContent.trim()||o.disabled))return null;
 return rows.map(o=>{
  const text=o.textContent.trim(),sep=text.indexOf(' · ');
  return {id:o.value,category:sep<0?'':text.slice(0,sep),name:sep<0?text:text.slice(sep+3)};
 });
}
// The native start/resume layout wraps the select in its own scroll shell.
// Keep the icon grid next to the native label at any supported nesting depth.
export function f4MountWeaponPicker(pauseBody,label,grid){
 if(!label||!pauseBody.contains(label))return false;
 label.after(grid);
 return true;
}
export function f4CanPick(frame,gate){
 return frame?.playerView===true&&frame.matchState==='STAGING'&&frame.paused===true&&frame.stopped===false&&
  gate?.menuState==='READY_TO_START'&&gate.menuVisible===true&&gate.selectEnabled===true&&gate.pointerLocked===false;
}
export function f4CanChooseReplayWeapon(frame,gate){
 return frame?.playerView===true&&frame.matchState==='TIME_UP'&&frame.paused===true&&frame.stopped===false&&
  gate?.finishedVisible===true&&gate.nativeReplayAvailable===true&&gate.pointerLocked===false;
}
export function f4MatchStats(summary){
 if(!summary)return [];
 const valid=n=>Number.isSafeInteger(n)&&n>=0;
 const rows=[];
 const {directHits,directSplats,deaths,respawns,changedCells,attributedSplats}=summary;
  if(attributedSplats){
    const {total,main,sub,special}=attributedSplats;
    if([total,main,sub,special].every(valid)&&total===main+sub+special){
      rows.push({label:'攻撃元確認済み撃破',value:total});
      rows.push({label:'メイン撃破',value:main},{label:'サブ撃破',value:sub},{label:'スペシャル撃破',value:special});
    }
  }
 const combatValid=valid(directHits)&&valid(directSplats)&&directSplats<=directHits;
 if(combatValid){rows.push({label:'直撃による撃破',value:directSplats});rows.push({label:'実HP減少の直撃',value:directHits})}
 if(valid(deaths)&&valid(respawns)&&respawns<=deaths){rows.push({label:'自分の被撃破',value:deaths});rows.push({label:'復活',value:respawns})}
 if(valid(changedCells))rows.push({label:'自分の実塗装変更セル',value:changedCells});
 return rows;
}
export function f4CombatRosterRows(rows){
 const valid=n=>Number.isSafeInteger(n)&&n>=0;
 if(!Array.isArray(rows)||rows.length!==8||new Set(rows.map(r=>r?.id)).size!==8||
    rows.filter(r=>r?.id==='human').length!==1||rows.filter(r=>r?.team==='A').length!==4||rows.filter(r=>r?.team==='B').length!==4)return [];
 if(rows.some(r=>!r||typeof r.id!=='string'||!r.id||typeof r.weapon!=='string'||!r.weapon||
    ![r.kills,r.deaths,r.main,r.sub,r.special,r.voidDeaths,r.unknownDeaths].every(valid)||
    r.kills!==r.main+r.sub+r.special||r.voidDeaths+r.unknownDeaths>r.deaths))return [];
 const kills=rows.reduce((s,r)=>s+r.kills,0),deaths=rows.reduce((s,r)=>s+r.deaths,0),other=rows.reduce((s,r)=>s+r.voidDeaths+r.unknownDeaths,0);
 return kills+other===deaths?rows.map(r=>({...r})):[];
}
export function f4PersonalCombatRecap(player, directHits){
 // Display only validated ledger fields; unknown physical hits are not zero.
 if(!player||player.id!=='human'||!['A','B'].includes(player.team))return null;
 const valid=n=>Number.isSafeInteger(n)&&n>=0;
 if(![player.kills,player.deaths].every(valid))return null;
 return {team:player.team,kills:player.kills,deaths:player.deaths,directHits:valid(directHits)?directHits:null};
}
export function f4ProjectedPaintColumn(rows,byActor){
 if(!byActor||!rows.length||!rows.every(({id})=>Object.hasOwn(byActor,id)&&
    Number.isFinite(byActor[id])&&byActor[id]>=0))return null;
 return rows.map(({id})=>{
  const area=byActor[id];
  return area===0?'0':area<.1?'<0.1':area.toFixed(1);
 });
}
const F4_MATCH_FLOW_CSS="\n.f4-flow-picker[hidden],.f4-flow-stats[hidden],.f4-flow-tile[hidden]{display:none!important}\n.f4-flow-picker{pointer-events:auto;margin:8px 0 14px;text-align:left}\n.f4-flow-heading{font:750 11px/1.4 system-ui;color:#d8e6ed;margin:0 0 6px}\n.f4-flow-choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}\n.f4-flow-weapon{pointer-events:auto;min-width:0;min-height:48px;box-sizing:border-box;padding:5px 6px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:2px;border:1px solid #7298aa66;border-radius:7px;background:#102c3b;color:#f3f9fc;text-align:left;cursor:pointer;font:650 11px/1.2 system-ui;overflow-wrap:anywhere}\n.f4-flow-class{color:#b6ceda;font-size:9px}\n.f4-flow-weapon[aria-pressed=\"true\"]{border-color:#9df3ff;background:#215468;box-shadow:inset 0 0 0 1px #9df3ff}\n.f4-flow-weapon[aria-pressed=\"true\"] .f4-flow-class{color:#d7ffff}\n.f4-flow-weapon:focus-visible{outline:3px solid #ffd269;outline-offset:1px}\n.f4-flow-weapon:disabled{cursor:default;opacity:.6}\n.f4-flow-stats{margin:14px 0 8px;padding:14px;border:1px solid #79a5b755;border-radius:10px;background:#102635;color:#eaf4f9;font:650 12px/1.4 system-ui}\n.f4-flow-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:9px}\n.f4-flow-tile{display:flex;flex-direction:column;gap:5px;padding:9px;border-radius:6px;background:#071c29}\n.f4-flow-tile strong{font-size:24px;font-weight:850;font-variant-numeric:tabular-nums}\n.f4-flow-tile span,.f4-flow-note{color:#bed0da;font-size:11px}\n.f4-flow-note{margin-top:9px}\n@media(max-width:380px){.f4-flow-choices{grid-template-columns:repeat(2,minmax(0,1fr))}}\n\n.f4-flow-weapon[hidden],.f4-flow-note[hidden],.f4-flow-controls[hidden]{display:none!important}\n.f4-flow-icon{display:block;width:100%;height:28px;color:#a8dbe6;flex:none}\n.f4-flow-weapon[aria-pressed=\"true\"] .f4-flow-icon{color:#e3fbff}\n.f4-flow-controls{margin:8px 0;padding:9px 10px;border:1px solid #779cac55;border-radius:8px;color:#e4f1f6;background:#0b2330;font:600 11px/1.55 system-ui}\n.f4-flow-controls strong{display:block;font-size:12px;margin-bottom:3px}\n.f4-flow-controls span{display:block}\n.f4-flow-export{width:100%;margin:8px 0;align-items:center;text-align:center;min-height:40px}\n";
// Player-controlled export; never advances or certifies a match.
// Compact authored silhouettes: weapon identity only, never range or damage.
const WEAPON_ICON=Object.freeze({
 'pulse-sprayer':'M4 7H30V10H46V16H30V19H17L12 26H7L10 18H4Z',
 'needle-smg':'M5 8H30V11H50V14H30V17H23L20 27H13L15 17H5Z',
 'twin-comets':'M3 3H23V6H33V10H20L16 16H11L13 10H3Z M19 16H39V19H49V23H36L32 29H27L29 23H19Z',
 'rail-charger':'M2 12H15V9H35V12H54V16H26L20 24H15L16 17H2Z M20 5H29V9H20Z',
 'arc-blaster':'M4 6H28L34 9H49V18H34L28 21H19L15 28H9L11 20H4Z',
 'metro-roller':'M6 4H18V25H6Z M18 12H32V9H37V13H52V18H37V22H32V16H18Z',
 'dash-brush':'M3 7H14L21 12V18L14 25H3Z M21 13H52V17H21Z',
 'wave-slosher':'M9 9H36L32 27H13Z M6 5H39V9H6Z M37 10H48V20H36V16H44V14H37Z',
 'rotor-splatling':'M3 9H24V6H34V8H52V12H34V14H52V18H34V20H52V24H24V21H15L10 27H5L7 20H3Z',
 'canopy-guard':'M2 15L15 3H24L34 12V18L24 28H15Z M34 13H48V17H34Z M48 13H53V23H45V20H49Z',
 'chord-stringer':'M10 2H17L31 10V22L17 30H10L24 21V11Z M10 2H13V30H10Z M17 14H52V17H17Z',
 'ink-saber':'M2 12H14V7H18V12H49L55 15L49 19H18V24H14V19H2Z'
});
function weaponIcon(doc,id){
 if(!Object.hasOwn(WEAPON_ICON,id))return null;
 const ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg'),p=doc.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 56 32');svg.setAttribute('class','f4-flow-icon');
 svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
 p.setAttribute('d',WEAPON_ICON[id]);p.setAttribute('fill','currentColor');
 svg.append(p);return svg;
}
export function f4EvidenceAllowed(frame){
 return frame?.playerView===true&&(frame.matchState==='TIME_UP'||frame.matchState==='PLAYING'&&frame.paused===true);
}
export function f4EvidenceJson(frame,read){
 if(!f4EvidenceAllowed(frame)||typeof read!=='function')return null;
 const data=read();
 if(!data||!Number.isSafeInteger(data.nativeTick)||data.nativeTick<0||
    !Number.isFinite(data.remainingSeconds)||data.remainingSeconds<0||data.remainingSeconds>180||
    data.matchState!==frame.matchState)return null;
 return JSON.stringify({schema:'F4_PROVISIONAL_MATCH_V1',officialCertification:false,data},null,2);
}
// The finished result visually overlays the match HUD. Keep keyboard
// exploration inside the actual result until it closes, without handling R.
export function installF4ResultKeyboard(finish){
 const doc=finish.ownerDocument;
 const selector='button,input,select,textarea,a[href],summary,[tabindex]';
 const visible=node=>node.getClientRects().length>0&&
  (doc.defaultView?.getComputedStyle(node).visibility??'visible')==='visible';
 const targets=()=>Array.from(finish.querySelectorAll(selector)).filter(node=>
  node.tabIndex>=0&&!node.matches(':disabled')&&!node.closest('[hidden],[inert]')&&visible(node));
 let active=false,prior=null;
 const usable=()=>!doc.pointerLockElement&&!finish.hidden&&
  finish.style.display!=='none'&&finish.dataset.t21B59State==='FINISHED';
 const key=event=>{
  if(!active||!usable()||event.key!=='Tab'||event.defaultPrevented||
     event.altKey||event.ctrlKey||event.metaKey)return;
  const order=targets();
  if(!order.length)return;
  const index=order.indexOf(doc.activeElement);
  if(index!==-1&&(event.shiftKey?index>0:index<order.length-1))return;
  event.preventDefault();
  (event.shiftKey?order[order.length-1]:order[0]).focus();
 };
 const close=()=>{
  if(!active)return;
  active=false;
  doc.removeEventListener('keydown',key,true);
  if((!doc.activeElement||doc.activeElement===doc.body||finish.contains(doc.activeElement))&&
     prior?.isConnected&&!prior.closest('[hidden],[inert]')&&!prior.matches(':disabled')&&visible(prior))
   prior.focus({preventScroll:true});
  prior=null;
 };
 return {
  render(frame){
   if(!(frame?.playerView===true&&frame.matchState==='TIME_UP'&&
      frame.paused===true&&frame.stopped===false&&usable())){close();return;}
   if(active)return;
   const start=finish.querySelector('#t21-f3-b59-scroll-stats');
   if(!start||!visible(start))return;
   active=true;
   doc.addEventListener('keydown',key,true);
   if(!finish.contains(doc.activeElement)){
    prior=doc.activeElement!==doc.body?doc.activeElement:null;
    start.focus({preventScroll:true});
   }
  },
  dispose:close
 };
}

// The result can have several screens of statistics. Keep an explicit path
// to the next loadout even after scrolling down to the match export.
export function jumpToF4ReplayKit(section, select){
 if(section.hidden||select.disabled||!select.isConnected)return false;
 select.focus({preventScroll:true});
 // A compact results pane can be shorter than the full replay form.
 select.scrollIntoView({block:'center',inline:'nearest'});
 return true;
}

// This preview never changes the just-finished loadout or starts another round.
export function renderF4ReplayLoadout(status,visible,available,currentId,selectedId,readKit){
 const kit=visible&&available.has(currentId)&&available.has(selectedId)&&typeof readKit==='function'
  ?f4KitPreview(readKit(selectedId)):null;
 const message=kit?(currentId===selectedId?'今回と同じブキ：':'次のブキ：')+
  kit.category+' · '+kit.name+'。'+kit.sub+'。'+kit.special:'';
 if(status.hidden!==!kit)status.hidden=!kit;
 if(status.textContent!==message)status.textContent=message;
}

export function installF4MatchFlowExtras(root,finish,ui,readEvidence,replayWithWeapon,readReplayKit){
 const prior=installF4PlayerPresentation(root,finish,ui);
 const resultKeyboard=installF4ResultKeyboard(finish);
 const doc=root.ownerDocument,style=doc.createElement('style');
 style.textContent=F4_MATCH_FLOW_CSS+`
  .f4-flow-pause-body,.f4-flow-pause-actions{display:contents}
  [data-f4-ui-skin="true"] #t21-f3-b202-real-pause:not([hidden]){
   display:grid!important;grid-template-rows:minmax(0,1fr) auto;
   overflow:hidden;pointer-events:auto!important;padding:clamp(8px,2dvh,20px)!important;
  }
  [data-f4-ui-skin="true"] .f4-flow-pause-body{
   display:block;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable;
   padding:2px 4px;
  }
  [data-f4-ui-skin="true"] .f4-flow-pause-actions{
   display:block;border-top:1px solid #82ebd655;padding-top:8px;
  }
  .f4-flow-personal[hidden]{display:none!important}
  .f4-flow-personal{margin-top:12px;padding-top:10px;border-top:1px solid #a6c3d45c;
    display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;color:#f3f9fc}
  .f4-flow-personal-title{font-weight:850}
  .f4-flow-personal-values{font-variant-numeric:tabular-nums}
  .f4-flow-personal-jump{min-height:34px;margin-left:auto;background:#123448;color:#edf6ff;
    border:1px solid #83aebc88;border-radius:7px;padding:0 8px;cursor:pointer}
  .f4-flow-roster tr[data-local-player="true"]{background:#21616a55;color:#f3feff}
  .f4-flow-roster tr[data-local-player="true"]:focus{outline:2px solid #ffd269;outline-offset:-2px}
  .f4-flow-roster tbody th{font-weight:inherit;text-align:left}
  .f4-flow-timeline{margin:9px 0;color:#eaf4f9}
  .f4-flow-timeline[hidden]{display:none!important}
  .f4-flow-timeline svg{width:100%;height:90px;display:block;margin:6px 0;overflow:visible}
  .f4-flow-timeline table{width:100%;text-align:center;font-variant-numeric:tabular-nums}
  .f4-flow-replay-kit[hidden],.f4-flow-replay-shortcut[hidden]{display:none!important}
  .f4-flow-replay-shortcut{width:100%;min-height:38px;margin:5px 0 0;
    background:#123448;color:#edf6ff;border:1px solid #83aebc88;border-radius:7px;
    font:750 12px system-ui;cursor:pointer}
  .f4-flow-replay-kit{margin:10px 0;padding:11px;background:#102c3b;border:1px solid #7298aa66;border-radius:8px}
  .f4-flow-replay-kit label{display:block;font-size:12px;font-weight:750}
  .f4-flow-replay-form{display:flex;gap:7px;flex-wrap:wrap;align-items:stretch;margin-top:5px}
  .f4-flow-replay-form select{min-width:0;flex:1 1 145px;min-height:44px;padding:4px 8px;color:#f3f9fc;background:#071c29;border:1px solid #7298aa99;border-radius:6px;font:inherit}
  .f4-flow-replay-form button{min-height:44px;justify-content:center}
  .f4-flow-replay-loadout{margin:7px 0 0;padding:7px 9px;border-left:2px solid #a5e4ec;
    color:#d7eef3;background:#0b2330;font:650 12px/1.5 system-ui;overflow-wrap:anywhere}
  .f4-flow-replay-loadout[hidden]{display:none!important}
  .f4-flow-replay-form :focus-visible{outline:3px solid #ffd269;outline-offset:2px}
  @media (min-width:760px) and (max-height:690px){
   [data-f4-compact-active="true"][data-f4-ui-live="true"]{
    left:12px!important;transform:none!important;
   }
  }
 `;doc.head.append(style);
 const make=(tag,cls)=>{const n=doc.createElement(tag);n.className=cls;return n};
 const pause=ui.querySelector('#t21-f3-b202-real-pause'),select=pause?.querySelector('#t21-f3-b378-weapon'),label=select?.parentElement;
 const pauseBody=make('div','f4-flow-pause-body'),pauseActions=make('div','f4-flow-pause-actions');
 const actionSlots=[];
 if(pause){
  for(const node of [...pause.childNodes])pauseBody.append(node);
  for(const id of ['t21-f4-ready-status','t21-f3-b202-resume']){
   const node=pauseBody.querySelector('#'+id);if(!node)continue;
   const slot=doc.createComment(id);node.before(slot);actionSlots.push({node,slot});pauseActions.append(node);
  }
  pause.append(pauseBody,pauseActions);
 }
 const grid=make('section','f4-flow-picker');grid.hidden=true;grid.setAttribute('aria-label','使用ブキの直接選択');
 const heading=make('div','f4-flow-heading');heading.textContent='ブキ一覧 · クリックで選択';
 const buttons=make('div','f4-flow-choices');grid.append(heading,buttons);
 const rows=f4PickerOptions(select?.options);
 const controls=make('section','f4-flow-controls');controls.hidden=true;
 const controlsTitle=make('strong','');controlsTitle.textContent='操作ガイド';
 controls.append(controlsTitle);
 for(const line of ['WASD 移動 ／ マウス 照準','左クリック メイン ／ F サブ ／ G スペシャル','Shift イカ ／ Space ジャンプ ／ Q 肩切替','Esc / P 一時停止 ／ M レーダー']){
  const row=make('span','');row.textContent=line;controls.append(row);
 }
 if(pause)pauseBody.append(controls);
 const stats=make('section','f4-flow-stats');stats.hidden=true;stats.setAttribute('aria-label','自分の実戦績');
 const statTitle=make('strong','');statTitle.textContent='今回の実戦績';
 const statNote=make('div','f4-flow-note');statNote.textContent='実HPが0になった攻撃元確認済みの撃破内訳と既存直撃・塗装診断。未帰属の撃破や正式個人得点は含みません。';
 const tiles=make('div','f4-flow-tiles');
 const roster=make('section','f4-flow-roster');roster.hidden=true;
 roster.setAttribute('aria-label','全8人の実戦績');stats.append(statTitle,tiles,statNote,roster);
 const scroll=finish.querySelector('#t21-f3-b59-scroll-stats');
 if(scroll)scroll.insertBefore(stats,scroll.querySelector('#t21-f3-b59-final-stats'));
 const personal=make('section','f4-flow-personal');personal.hidden=true;
 personal.setAttribute('aria-label','\u81ea\u5206\u306e\u6226\u7e3e');
 const personalTitle=make('strong','f4-flow-personal-title');
 const personalValues=make('span','f4-flow-personal-values');
 const jump=make('button','f4-flow-personal-jump');jump.type='button';
 jump.textContent='\u6226\u7e3e\u8868\u306e\u81ea\u5206\u3078';
 roster.id='t21-f4-final-roster';jump.setAttribute('aria-controls',roster.id);
 personal.append(personalTitle,personalValues,jump);
 scroll?.querySelector('.f4-ui-result')?.append(personal);
 jump.addEventListener('click',()=>{
  const row=roster.querySelector('tr[data-local-player="true"]');
  if(personal.hidden||roster.hidden||!row?.getClientRects().length||doc.pointerLockElement)return;
  row.focus({preventScroll:true});row.scrollIntoView({block:'center',inline:'nearest'});
 });
 let current=null,disposed=false;
 // Select only the next world's boot kit. Never mutate the finished
 // world, its loadout selector, or the existing same-kit replay button.
 const nativeReplay=finish.querySelector('#t21-f3-b59-restart');
 const replayKit=make('section','f4-flow-replay-kit');
 replayKit.id='t21-f4-result-replay-kit';
 const replayShortcut=make('button','f4-flow-replay-shortcut');
 replayShortcut.type='button';
 replayShortcut.textContent='\u5225\u306e\u30d6\u30ad\u3092\u9078\u3076';
 replayShortcut.setAttribute('aria-controls',replayKit.id);
 replayShortcut.hidden=true;
 const replayLabel=make('label',''),replaySelect=make('select','');
 const replaySubmit=make('button','f4-flow-weapon'),replayStatus=make('p','f4-flow-note');
 replayKit.hidden=true;
 replayLabel.textContent='ブキを変えて再戦';
 replaySelect.setAttribute('aria-label','次の試合で使うブキ');
 replayLabel.htmlFor=replaySelect.id='t21-f4-result-replay-weapon';
 replaySubmit.type='button';replaySubmit.textContent='選んだブキで再戦';replaySubmit.disabled=true;
 replayStatus.hidden=true;replayStatus.setAttribute('role','status');
 const replayForm=make('div','f4-flow-replay-form');replayForm.append(replaySelect,replaySubmit);
 const replayLoadout=make('p','f4-flow-replay-loadout');replayLoadout.hidden=true;
 replayLoadout.id='t21-f4-result-replay-loadout';
 replayLoadout.setAttribute('aria-live','polite');replayLoadout.setAttribute('aria-atomic','true');
 replaySelect.setAttribute('aria-describedby',replayLoadout.id);
 replayKit.append(replayLabel,replayForm,replayLoadout,replayStatus);
 const replayKitIds=new Set(rows?.map(row=>row.id));
 let replayPending=false,replayCurrentId=null,replayPreviewKey=null;
 const replayGate=()=>({
  finishedVisible:!finish.hidden&&finish.style.display!=='none'&&finish.dataset.t21B59State==='FINISHED',
  nativeReplayAvailable:!!nativeReplay&&!nativeReplay.hidden&&!nativeReplay.disabled&&nativeReplay.style.display!=='none',
  pointerLocked:!!doc.pointerLockElement
 });
 const syncReplayPreview=visible=>{
  const key=visible?replayCurrentId+':'+replaySelect.value:'';
  if(key===replayPreviewKey)return;
  replayPreviewKey=key;
  renderF4ReplayLoadout(replayLoadout,visible,replayKitIds,replayCurrentId,replaySelect.value,readReplayKit);
 };
 const syncReplayAction=()=>{
  const id=replaySelect.value;
  replaySubmit.disabled=replayPending||id===replayCurrentId||!replayKitIds.has(id);
  syncReplayPreview(!replayKit.hidden);
 };
 const restoreReplayAction=event=>{
  if(!event.persisted)return;
  replayPending=false;replaySelect.disabled=false;syncReplayAction();
 };
 if(scroll&&rows&&nativeReplay&&typeof replayWithWeapon==='function'){
  nativeReplay.after(replayShortcut);
  replayShortcut.addEventListener('click',()=>{
   if(!disposed&&f4CanChooseReplayWeapon(current,replayGate()))
    jumpToF4ReplayKit(replayKit,replaySelect);
  });
  doc.defaultView?.addEventListener('pageshow',restoreReplayAction);
  for(const row of rows){
   const option=make('option','');option.value=row.id;option.textContent=row.name;replaySelect.append(option);
  }
  scroll.insertBefore(replayKit,stats);
  replaySelect.addEventListener('change',()=>{
   replayStatus.hidden=true;syncReplayAction();
  });
  replaySubmit.addEventListener('click',event=>{
   if(disposed||replayKit.hidden||replaySubmit.disabled||!f4CanChooseReplayWeapon(current,replayGate()))return;
   const id=replaySelect.value;
   if(id===replayCurrentId||!rows.some(row=>row.id===id))return;
   event.preventDefault();event.stopPropagation();
   replayPending=true;replaySelect.disabled=true;syncReplayAction();
   try{
    if(replayWithWeapon(id)===true)return;
   }catch{/* navigation refused; leave the existing result untouched */}
   replayPending=false;replaySelect.disabled=false;syncReplayAction();
   replayStatus.textContent='再戦を開始できませんでした。結果はそのままです。';
   replayStatus.hidden=false;
  });
 }
 const renderReplay=frame=>{
  const id=frame.replayWeaponId;
  const show=!!replayKit.parentElement&&replayKitIds.has(id)&&f4CanChooseReplayWeapon(frame,replayGate());
  replayShortcut.hidden=!show;
  if(!show){
   replayKit.hidden=true;
   syncReplayPreview(false);
   return;
  }
  if(id!==replayCurrentId){
   replayCurrentId=id;replaySelect.value=id;
   replayStatus.hidden=true;
  }
  replayKit.hidden=false;syncReplayAction();
 };

 const evidenceButtons=[];
 const addEvidenceButton=(host,phase)=>{
  if(!host||typeof readEvidence!=='function')return;
  const button=make('button','f4-flow-weapon f4-flow-export');button.type='button';button.hidden=true;
  button.textContent='暫定ナワバリ実戦記録（HP・得点・移動）を保存';
  const status=make('section','f4-flow-note');status.hidden=true;status.setAttribute('role','status');
  host.append(button,status);
  button.addEventListener('click',event=>{
   event.preventDefault();event.stopPropagation();
   if(disposed||!f4EvidenceAllowed(current)||current.matchState!==phase||button.hidden||doc.pointerLockElement)return;
   let url=null,link=null;
   try{
    const json=f4EvidenceJson(current,readEvidence);
    if(!json)throw Error('NO_CURRENT_MATCH_DATA');
    const win=doc.defaultView;
    if(!win||!win.URL?.createObjectURL)throw Error('DOWNLOAD_UNAVAILABLE');
    url=win.URL.createObjectURL(new win.Blob([json],{type:'application/json'}));
    link=doc.createElement('a');link.href=url;
    link.download='f4-provisional-match-'+(phase==='TIME_UP'?'final':'paused')+'.json';
    doc.body.append(link);link.click();
    status.textContent='記録のダウンロードを開始しました。';
   }catch{status.textContent='記録を保存できませんでした。';}
   finally{
    link?.remove();
    if(url){const saved=url;doc.defaultView.setTimeout(()=>doc.defaultView.URL.revokeObjectURL(saved),1000);}
    status.hidden=false;
   }
  });
  evidenceButtons.push({button,status,phase});
 };
 addEvidenceButton(pause?pauseBody:null,'PLAYING');
 addEvidenceButton(scroll,'TIME_UP');
 const entries=[],statNodes=new Map();
 const set=(n,s)=>{if(n.textContent!==s)n.textContent=s};
 const hide=(n,h)=>{if(n.hidden!==h)n.hidden=h};
 const gate=()=>({menuState:pause?.dataset.t21B202NativeState,
  menuVisible:!!pause&&!pause.hidden&&pause.style.display!=='none'&&!!label&&!label.hidden&&label.style.display!=='none',
  selectEnabled:!!select&&!select.disabled&&!select.hidden,
  pointerLocked:!!doc.pointerLockElement});
 const sync=()=>{
  const can=!!rows&&f4CanPick(current,gate());
  hide(grid,!can);
  hide(controls,!(current?.playerView===true&&current.paused===true&&!current.stopped&&
   (gate().menuState==='READY_TO_START'||gate().menuState==='NATIVE_PAUSED')&&!doc.pointerLockElement));
  for(const {id,button} of entries){
   if(button.disabled===can)button.disabled=!can;
   const pressed=String(select.value===id);
   if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
  }
 };
 if(rows&&f4MountWeaponPicker(pauseBody,label,grid)){
  for(const row of rows){
   const button=make('button','f4-flow-weapon');button.type='button';button.disabled=true;
   button.setAttribute('aria-pressed','false');
   const category=make('span','f4-flow-class');category.textContent=row.category;
   const name=make('strong','');name.textContent=row.name;
   const icon=weaponIcon(doc,row.id);if(icon)button.append(icon);
   button.append(category,name);
   button.addEventListener('click',event=>{
    if(disposed||!f4CanPick(current,gate())||button.disabled||!Array.from(select.options).some(o=>o.value===row.id&&!o.disabled))return;
    event.preventDefault();event.stopPropagation();
    if(select.value!==row.id){
     select.value=row.id;
     // Existing native select listener is the sole authority, may reject/revert.
     select.dispatchEvent(new doc.defaultView.Event('change',{bubbles:true}));
    }
    sync();
   });
   entries.push({id:row.id,button});buttons.append(button);
  }
  select.addEventListener('change',sync);
 }
 const timeline=make('details','f4-flow-timeline');
 timeline.hidden=true;
 if(scroll)scroll.insertBefore(timeline,stats);
 let lastTimeline='';
 const renderTimeline=(rows,score)=>{
  if(!scroll)return;
  const data=f4FinalTurfTimelineView(rows,score),key=JSON.stringify(data);
  hide(timeline,!data);if(key===lastTimeline)return;lastTimeline=key;
  timeline.replaceChildren();if(!data){timeline.open=false;return;}
  const title=make('summary','');title.textContent='塗りの推移を見る（15秒ごと）';
  const legend=make('p','f4-flow-note');legend.textContent='実線: 自チーム ／ 破線: 相手チーム。縦軸 0〜100%。表は30秒ごと。';
  const ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 240 80');svg.setAttribute('preserveAspectRatio','none');
  svg.setAttribute('aria-hidden','true');
  for(const y of [0,40,80]){
   const axis=doc.createElementNS(ns,'path');axis.setAttribute('d','M0 '+y+'H240');
   axis.setAttribute('stroke','#a6c3d45c');axis.setAttribute('fill','none');svg.append(axis);
  }
  for(const [team,points] of [['a',data.a],['b',data.b]]){
   const path=doc.createElementNS(ns,'polyline');
   path.setAttribute('points',points);path.setAttribute('fill','none');
   path.setAttribute('stroke','var(--f4-ui-team-'+team+', '+(team==='a'?'#85e6ec':'#ffc28a')+')');
   path.setAttribute('stroke-width','2');path.setAttribute('vector-effect','non-scaling-stroke');
   if(team==='b')path.setAttribute('stroke-dasharray','4 3');svg.append(path);
  }
  const table=doc.createElement('table'),header=table.createTHead().insertRow();
  for(const label of ['経過','自チーム','相手チーム']){
   const th=doc.createElement('th');th.scope='col';th.textContent=label;header.append(th);
  }
  const body=table.createTBody();
  for(const {seconds,a,b} of data.checkpoints){
   const row=body.insertRow();
   for(const value of [seconds+'秒',(Math.round(a*10)/10).toFixed(1)+'%',(Math.round(b*10)/10).toFixed(1)+'%'])row.insertCell().textContent=value;
  }
  const closing=make('p','f4-flow-note');
  const delta=data.closingChange;
  closing.textContent='最後の30秒：'+(!delta?'両チームの差は表示上変わりませんでした。':
   (delta>0?'自チーム':'相手チーム')+'側へ '+Math.abs(delta).toFixed(1)+' ポイント動きました。')+
   (data.closingReversal?(data.closingReversal==='A'?'自チーム':'相手チーム')+'が150秒時点の劣勢から逆転。':'');
  timeline.append(title,closing,legend,svg,table);
 };
 let lastRoster='';
 const renderRoster=(rows,byActor,closingByActor,reconciliation)=>{
  const data=f4CombatRosterRows(rows).sort((a,b)=>a.team.localeCompare(b.team));
  const paint=f4ProjectedPaintColumn(data,byActor),closing=f4ProjectedPaintColumn(data,closingByActor);
  const key=JSON.stringify([data,paint,closing,reconciliation]);
  const player=data.find(r=>r.id==='human');
  hide(roster,!data.length);if(key===lastRoster)return player;lastRoster=key;
  roster.replaceChildren();if(!data.length)return;
  const title=make('h3','f4-flow-heading');title.textContent='全8人の実戦績 · 撃破 / デス';roster.append(title);
  const table=doc.createElement('table');table.style.cssText='width:100%;border-collapse:collapse;text-align:left;font:600 11px/1.6 system-ui';
  const header=table.createTHead().insertRow();for(const label of ['選手','ブキ','撃破','デス','落下','不明',...(paint?['塗り m²']:[]),...(closing?['終盤の差 m²']:[])]){const th=doc.createElement('th');th.scope='col';th.textContent=label;header.append(th);}
  const body=table.createTBody();for(const [i,r] of data.entries()){
   const row=body.insertRow();row.style.borderTop='1px solid #79a5b744';
   const own=r.id==='human';
   const name=doc.createElement('th');name.scope='row';
   name.textContent=r.team+' \u00b7 '+(own?'\u81ea\u5206':r.id);row.append(name);
   if(own){row.dataset.localPlayer='true';row.tabIndex=-1;name.style.fontWeight='850';}
   for(const value of [r.weapon,r.kills,r.deaths,r.voidDeaths,r.unknownDeaths,...(paint?[paint[i]]:[]),...(closing?[closing[i]]:[])])row.insertCell().textContent=String(value);
  }roster.append(table);
  if(paint){
   const note=make('p','f4-flow-note');
   note.textContent='塗りは床・坂で取得した面積の累計（塗り返し含む）。終了時のナワバリ得点とは異なります。';
   roster.append(note);
  }
  if(closing&&reconciliation){
   const note=make('p','f4-flow-note');
   note.textContent='終盤の差は、最後の30秒に塗り手を確認できた塗りが自チーム側に動かした差。中立床の取得は1倍、相手からの塗り返しは2倍。個人得点や最終順位ではありません。';
   const signed=n=>n===0?'0':(n>0?'+':'−')+(Math.abs(n)<0.1?'<0.1':Math.abs(n).toFixed(1));
   const proof=make('p','f4-flow-note');
   proof.textContent='最後の30秒（自チーム−相手チーム）：実測 '+signed(reconciliation.observed)+
    ' m² ／ 選手の記録 '+signed(reconciliation.tracked)+' m² ／ 未照合の差 '+signed(reconciliation.residual)+' m²';
   roster.append(note,proof);
  }
  return player;
 };
 const renderStats=frame=>{
  const visible=frame.playerView===true&&frame.matchState==='TIME_UP'&&!frame.stopped&&!finish.hidden&&
   finish.dataset.t21B59State==='FINISHED'&&!!scroll;
  const data=visible?f4MatchStats(frame.matchSummary):[];
  renderTimeline(visible?frame.matchSummary?.turfTimeline:null,frame.score);
  const closingByActor=frame.matchSummary?.closingLeadGainM2ByActor;
  const reconciliation=visible?f4ClosingPaintReconciliation(frame.matchSummary?.turfTimeline,frame.score,closingByActor):null;
  const player=renderRoster(visible?frame.matchSummary?.combatRoster:null,frame.matchSummary?.projectedPaintM2ByActor,
   reconciliation?closingByActor:null,reconciliation);
  const recap=f4PersonalCombatRecap(player,frame.matchSummary?.directHits);
  hide(personal,!recap);
  if(recap){
   set(personalTitle,'\u81ea\u5206 \u00b7 '+recap.team+' \u30c1\u30fc\u30e0');
   set(personalValues,'\u6483\u7834 '+recap.kills+' / \u30c7\u30b9 '+recap.deaths+
    (recap.directHits===null?'':' / \u76f4\u6483 '+recap.directHits));
  }
  hide(stats,!data.length&&!player);hide(tiles,!data.length);
  if(!data.length)return;
  for(const {label,value} of data){
   let tile=statNodes.get(label);
   if(!tile){const box=make('div','f4-flow-tile'),name=make('span',''),num=make('strong','');
    name.textContent=label;box.append(name,num);tiles.append(box);tile={box,num};statNodes.set(label,tile)}
   hide(tile.box,false);set(tile.num,String(value));
  }
  for(const [key,tile] of statNodes)if(!data.some(x=>x.label===key))hide(tile.box,true);
 };
 // The wrapper owns the validated result tiles; suppress the duplicate.
 return {render(frame){if(disposed)return;current=frame;prior.render({...frame,matchSummary:null});sync();renderStats(frame);renderReplay(frame);
   for(const {button,status,phase} of evidenceButtons){
    const show=f4EvidenceAllowed(frame)&&frame.matchState===phase&&!doc.pointerLockElement;
    hide(button,!show);if(!show)hide(status,true);
   }
   resultKeyboard.render(frame);
  },
  dispose(){if(disposed)return;disposed=true;current=null;resultKeyboard.dispose();select?.removeEventListener('change',sync);
   for(const {button,status} of evidenceButtons){button.remove();status.remove();}
   grid.remove();controls.remove();stats.remove();replayKit.remove();replayShortcut.remove();timeline.remove();personal.remove();
   doc.defaultView?.removeEventListener('pageshow',restoreReplayAction);
   for(const {node,slot} of actionSlots)slot.replaceWith(node);
   pauseBody.replaceWith(...pauseBody.childNodes);pauseActions.remove();
   style.remove();prior.dispose()}};
}
