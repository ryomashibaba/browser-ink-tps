#!/usr/bin/env node
// F4 isolated real-browser trial. Node 22+. Existing local server only.
// No fake pointer lock, clock stepping, actor moves, resource or ink injection.
import {spawn} from 'node:child_process';
import {existsSync,mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {setTimeout as sleep} from 'node:timers/promises';

const argv=process.argv.slice(2);
const full=argv.includes('--full');
const duration=full?180:25;
const chrome=process.env.T21_CHROME_PATH||[
 process.env.PROGRAMFILES&&join(process.env.PROGRAMFILES,'Google','Chrome','Application','chrome.exe'),
 process.env['PROGRAMFILES(X86)']&&join(process.env['PROGRAMFILES(X86)'],'Google','Chrome','Application','chrome.exe'),
 process.env.LOCALAPPDATA&&join(process.env.LOCALAPPDATA,'Google','Chrome','Application','chrome.exe'),
 '/usr/bin/google-chrome','/usr/bin/chromium'
].filter(Boolean).find(existsSync);
const entry='http://127.0.0.1:4176/play-f4.html';
const dir=mkdtempSync(join(tmpdir(),'f4-real-trial-'));
const output=resolve(process.env.T21_F4_TRIAL_OUTPUT||join(process.cwd(),'work','f4-real-trials'),dir.split(/[\\/]/).at(-1));
mkdirSync(output,{recursive:true});
const evidence={schema:'F4_ISOLATED_REAL_CDP_V1',entry,duration,officialCertification:false,
 status:'HOLD',phase:'BOOT',samples:[],errors:[],actions:[],
 pointerLockObserved:false,fullRoundVerified:false,replayVerified:false,replayStarted:false,
 frameSamples:[],wallObservations:[]};
let browser,socket,seq=0;
const pending=new Map();
const save=()=>writeFileSync(join(output,'trial.json'),JSON.stringify(evidence,null,2)+'\n');
const fail=reason=>{throw Error(reason);};
const wait=async(fn,ms,label)=>{
 const end=Date.now()+ms;
 while(Date.now()<end){const value=await fn();if(value)return value;await sleep(200);}
 fail(label);
};
function send(method,params={}){
 if(!socket||socket.readyState!==WebSocket.OPEN)return Promise.reject(Error('CDP_NOT_CONNECTED'));
 return new Promise((ok,no)=>{
  const id=++seq,timer=setTimeout(()=>{pending.delete(id);no(Error('CDP_TIMEOUT_'+method));},10000);
  pending.set(id,{ok:v=>{clearTimeout(timer);ok(v)},no:e=>{clearTimeout(timer);no(e)}});
  socket.send(JSON.stringify({id,method,params}));
 });
}
async function read(expression){
 const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
 if(r.exceptionDetails)fail('PAGE_EXCEPTION_'+JSON.stringify(r.exceptionDetails));
 return r.result?.value;
}
const snap=()=>read('(()=>{const a=window.__t21F3;if(!a)return null;const s=a.snapshot(),m=a.f4ActualMotionEvidence(),c=a.f4ActualCombatEvidence();return {tick:s.tick,matchState:s.matchState,paused:s.paused,stopReason:s.stopReason,remaining:s.timeRemainingSeconds,authority:[s.originalSourceSolids,s.originalPaintSurfaces,s.originalSourceNavigationLinks,s.sourceScoreablePromotions],cpuCount:s.cpu?.cpu?.length,shots:s.shotsFired,cpuShots:s.cpuShots,cpuHits:s.cpuCombatHits,cpuSplats:s.cpuSplats,cpuRespawns:s.cpuRespawns,cpuPaint:s.cpuInkCellsChanged,motion:m,combat:c,score:a.f4ProvisionalTurf(),locked:document.pointerLockElement===document.querySelector("#app-canvas"),focused:document.hasFocus(),visible:!document.hidden}})()');
function verify(s){
 if(!s||JSON.stringify(s.authority)!=='[25,17,26,0]'||s.cpuCount!==7||s.stopReason)fail('SOURCE_BOUNDARY_OR_STOP');
 if(!s.score||!['LIVE','FINAL'].includes(s.score.status))fail('PROVISIONAL_SCORE_NOT_READY');
 return s;
}
async function click(selector){
 const xy=await read('(()=>{const e=document.querySelector('+JSON.stringify(selector)+');if(!e||e.disabled||e.hidden)return null;const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;return r.width>=4&&r.height>=4&&x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&e.contains(document.elementFromPoint(x,y))?{x,y}:null})()');
 if(!xy)fail('VISIBLE_BUTTON_UNAVAILABLE_'+selector);
 await send('Input.dispatchMouseEvent',{type:'mouseMoved',...xy,button:'none'});
 await send('Input.dispatchMouseEvent',{type:'mousePressed',...xy,button:'left',buttons:1,clickCount:1});
 await send('Input.dispatchMouseEvent',{type:'mouseReleased',...xy,button:'left',buttons:0,clickCount:1});
}
async function key(code,down){
 const key=code==='KeyR'?'r':code==='KeyP'?'p':'w';
 await send('Input.dispatchKeyEvent',{type:down?'rawKeyDown':'keyUp',code,key,windowsVirtualKeyCode:key.toUpperCase().charCodeAt(0)});
}
async function screenshot(name){
 const r=await send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:false});
 if(r.data)writeFileSync(join(output,name+'.png'),Buffer.from(r.data,'base64'));
}
async function sample(){
 const s=verify(await snap());
 evidence.samples.push({at:new Date().toISOString(),...s});save();
 // Keep a bounded rolling witness before the in-game 64-event ring expires.
 const d=await read('window.__t21F3.f4FloorDiagnosis()');
 if(d){
  evidence.diagnosis=d;
  for(const row of d.wallRaster??[]){
   const key=JSON.stringify(row);
   if(!evidence.wallObservations.some(r=>JSON.stringify(r)===key)){
    if(evidence.wallObservations.length>=512){evidence.wallObservationTruncated=true;break;}
    evidence.wallObservations.push(row);
   }
  }
 }
 save();return s;
}
function installF4FrameObserver(host,doc){
 const intervals=[],cap=120000,canvas=doc.querySelector('#app-canvas');
 let previous=null,handle=0,running=true,excludedCallbacks=0,segments=0,overflow=0,interruptions=0;
 const reset=()=>{previous=null;interruptions++;};
 doc.addEventListener('visibilitychange',reset);doc.addEventListener('pointerlockchange',reset);host.addEventListener('blur',reset);
 function frame(t){
  if(!running)return;
  if(!canvas||doc.hidden||!doc.hasFocus()||doc.pointerLockElement!==canvas){
   previous=null;excludedCallbacks++;
  }else if(previous===null){previous=t;segments++;}
  else{
   const dt=t-previous;previous=t;
   if(Number.isFinite(dt)&&dt>0){if(intervals.length<cap)intervals.push(dt);else overflow++;}
  }
  handle=host.requestAnimationFrame(frame);
 }
 handle=host.requestAnimationFrame(frame);
 return {stop(){
  running=false;host.cancelAnimationFrame(handle);
  doc.removeEventListener('visibilitychange',reset);doc.removeEventListener('pointerlockchange',reset);host.removeEventListener('blur',reset);
  const sorted=intervals.slice().sort((a,b)=>a-b),n=sorted.length;
  const elapsedMs=intervals.reduce((s,x)=>s+x,0);
  const percentile=p=>n?sorted[Math.ceil(p*n)-1]:null;
  return {scope:'Visible focused pointer-locked rAF intervals until observed trial end; not GPU timing or exact simulation-tick coverage.',
   intervals:n,elapsedMs,fps:elapsedMs>0?n*1000/elapsedMs:null,p50Ms:percentile(.5),p95Ms:percentile(.95),p99Ms:percentile(.99),
   maxMs:n?sorted[n-1]:null,over16_7ms:intervals.filter(x=>x>16.7).length,over33_3ms:intervals.filter(x=>x>33.3).length,
   over50ms:intervals.filter(x=>x>50).length,segments,excludedCallbacks,interruptions,overflow,truncated:overflow>0};
 }};
}
async function startFrameObservation(){
 await read('(()=>{window.__f4TrialFrameObserver=('+installF4FrameObserver.toString()+')(window,document);return true})()');
}
async function stopFrameObservation(){
 evidence.continuousFrameQuality=await read('(()=>{const o=window.__f4TrialFrameObserver;if(!o)return null;const result=o.stop();delete window.__f4TrialFrameObserver;return result})()');
 save();
}
async function main(){
 if(!chrome||!existsSync(chrome)||typeof WebSocket!=='function')fail('CHROME_OR_NODE22_REQUIRED');
 const response=await fetch(entry,{redirect:'follow',signal:AbortSignal.timeout(8000)});
 if(!response.ok||new URL(response.url).origin!==new URL(entry).origin)fail('LOCAL_ENTRY_NOT_READY');
 browser=spawn(chrome,['--headless=new','--no-first-run','--no-default-browser-check',
  '--disable-extensions','--window-size=1600,900','--remote-debugging-port=0',
  '--user-data-dir='+join(dir,'profile'),'about:blank'],{stdio:'ignore',windowsHide:true});
 let spawnError=null;browser.on('error',e=>{spawnError=e.message;});
 const port=await wait(()=>{
  if(spawnError||browser.exitCode!==null)fail('OWNED_CHROME_EXITED');
  try{const n=Number(readFileSync(join(dir,'profile','DevToolsActivePort'),'utf8').split(/\r?\n/)[0]);return Number.isInteger(n)&&n>0&&n<65536?n:null;}catch{return null;}
 },20000,'OWNED_CDP_PORT_NOT_READY');
 const tab=await wait(async()=>{
  try{const list=await (await fetch('http://127.0.0.1:'+port+'/json/list',{signal:AbortSignal.timeout(1500)})).json();
  return list.find(t=>t.type==='page'&&t.url==='about:blank'&&t.webSocketDebuggerUrl);}catch{return null;}
 },12000,'OWNED_PAGE_MISSING');
 const wsurl=new URL(tab.webSocketDebuggerUrl);
 if(wsurl.hostname!=='127.0.0.1'&&wsurl.hostname!=='localhost')fail('NONLOCAL_CDP');
 if(Number(wsurl.port)!==port)fail('CDP_PORT_MISMATCH');
 socket=new WebSocket(tab.webSocketDebuggerUrl);
 await Promise.race([new Promise((ok,no)=>{socket.addEventListener('open',ok,{once:true});socket.addEventListener('error',no,{once:true});}),sleep(10000).then(()=>fail('CDP_CONNECT_TIMEOUT'))]);
 socket.addEventListener('message',e=>{const r=JSON.parse(String(e.data)),q=pending.get(r.id);if(q){pending.delete(r.id);r.error?q.no(Error(JSON.stringify(r.error))):q.ok(r.result);}});
 socket.addEventListener('close',()=>{for(const q of pending.values())q.no(Error('CDP_CLOSED'));pending.clear();});
 await send('Page.enable');await send('Runtime.enable');
 // Select the existing provisional mode in this newly owned session only.
 await send('Page.addScriptToEvaluateOnNewDocument',{source:'if(location.origin==="http://127.0.0.1:4176")sessionStorage.setItem("t21F4ProvisionalTurf","on");'});
 await send('Page.navigate',{url:entry});
 evidence.phase='READY';save();
 const ready=await wait(async()=>{try{const s=await snap();return s?.score?.status==='LIVE'&&s.matchState==='STAGING'&&s.tick===0&&s.motion?s:null;}catch{return null;}},90000,'F4_READY_TIMEOUT');
 verify(ready);evidence.before=ready;
 const audit=await read('window.__t21F3.f4AuditWallContactsOnStage?.()??null');
 evidence.wallReadOnly=audit;save();
 await screenshot('staging');
 evidence.phase='REAL_LOCK';
 await click('#t21-f3-b202-resume');
 await wait(()=>read('document.pointerLockElement===document.querySelector("#app-canvas")&&document.hasFocus()&&!document.hidden'),12000,'REAL_POINTER_LOCK_REJECTED');
 evidence.pointerLockObserved=true;save();
 const active=await wait(async()=>{const s=verify(await snap());return s.locked&&s.matchState==='PLAYING'&&s.tick>0?s:null;},15000,'REAL_MATCH_DID_NOT_START');
 evidence.phase='PLAYING';evidence.start=active;save();
 const start=Date.now();
 await startFrameObservation();
 // A real trusted CDP click/hold; no direct calls to projectile or paint APIs.
 const center=await read('(()=>{const r=document.querySelector("#app-canvas").getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()');
 if(!center)fail('NO_CANVAS');
 try{
  await key('KeyW',true);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',...center,button:'left',buttons:1,clickCount:1});
  evidence.actions.push({type:'W_AND_FIRE',at:Date.now()});save();
  await sleep(1500);
 }finally{
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',...center,button:'left',buttons:0,clickCount:1}).catch(()=>{});
  await key('KeyW',false).catch(()=>{});
 }
 const end=Date.now()+(full?300000:45000);
 let s=await sample();
 while(Date.now()<end){
  if(s.matchState==='TIME_UP')break;
  if(!s.locked||s.paused||s.matchState!=='PLAYING')fail('LIVE_INPUT_OR_MATCH_LOST');
  if(!full&&active.remaining-s.remaining>=duration)break;
  await sleep(2000);s=await sample();
 }
 evidence.phase='OBSERVATIONS';save();
 try{await stopFrameObservation();}catch(e){evidence.errors.push('FRAME_OBSERVER_'+String(e.message??e));save();}
 evidence.after=await sample();
 await screenshot('after');
 if(full){
  if(evidence.after.matchState!=='TIME_UP'||evidence.after.remaining!==0||evidence.after.tick<10800||evidence.after.score.status!=='FINAL')fail('FULL_ROUND_NOT_VERIFIED');
  evidence.fullRoundVerified=true;
  await key('KeyR',true);await key('KeyR',false);
  const replay=await wait(async()=>{try{const r=await snap();return r?.matchState==='STAGING'&&r.tick===0&&r.score?.status==='LIVE'?r:null;}catch{return null;}},90000,'REPLAY_NOT_READY');
  verify(replay);evidence.replayVerified=true;evidence.replay=replay;save();
  await click('#t21-f3-b202-resume');
  const replayActive=await wait(async()=>{const n=verify(await snap());return n.locked&&n.matchState==='PLAYING'&&n.tick>0?n:null;},15000,'REPLAY_REAL_START_NOT_VERIFIED');
  evidence.replayStarted=true;evidence.replayActive=replayActive;save();
  await key('KeyP',true);await key('KeyP',false);
 }else{
  if(active.remaining-evidence.after.remaining<duration)fail('SHORT_ROUND_DURATION_NOT_REACHED');
  await key('KeyP',true);await key('KeyP',false);
 }
 // Explicitly do not equate input or score area with confirmed wall paint.
 evidence.humanShotObserved=Number(evidence.after.shots)>Number(active.shots);
 evidence.cpuShotObserved=Number(evidence.after.cpuShots)>Number(active.cpuShots);
 evidence.wallObservedChangedCells=evidence.wallObservations.reduce((sum,r)=>sum+(Number(r.changed)||0),0);
 evidence.wallObservationNote='Deduplicated bounded human wall-raster rows; lower-bound witness, not complete ownership or GPU pixels.';
 evidence.wallGpuPixelsVerified=false;
 evidence.elapsedWallMs=Date.now()-start;
 evidence.status=evidence.humanShotObserved&&evidence.cpuShotObserved?'TRIAL_OBSERVED':'HOLD';
 evidence.phase='COMPLETE';save();
}
save();
try{await main();}catch(e){evidence.errors.push(String(e.message??e));evidence.status='HOLD';save();process.exitCode=1;}
finally{
 if(socket?.readyState===WebSocket.OPEN)await send('Browser.close').catch(()=>{});
 socket?.close();
 if(browser&&browser.exitCode===null)browser.kill();
 console.log(JSON.stringify({status:evidence.status,phase:evidence.phase,output,errors:evidence.errors}));
}
