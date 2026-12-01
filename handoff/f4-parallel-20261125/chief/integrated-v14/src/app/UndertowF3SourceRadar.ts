/**
 * Read-only F3C tactical SOURCE scanner. Renders measured frozen original
 * physics-solid bounds and navigation-link ENDPOINTS for orientation. No
 * paths are inferred from map strokes, no nav, paint or score authority.
 */
import type {StageDefinition} from '../stage/StageDefinition';
import type {PaintSurface} from '../ink/PaintSurface';
import {f4FloorRadarSamples,type F4FloorRadarDot} from './F4FloorRadarSamples.mjs';
import {b402OriginalSourceInkRadarSamples,b402NativeRadarProofIsFresh,
 type B402RadarProof} from './B402NativeSourceInkRadarSamples';
import {b247ShouldCompactSourceRadar,
 b245VisibleF4RadarActor} from './B245SourcePresentation';
import {sourceRadarHeightBand,sourceRadarOffscreenFootMarker}
 from './UndertowF3RadarElevation';

type Actor={id:string;physicalFoot:[number,number,number];mobilityState:string;rejoined:boolean};
type View={player:{position:number[]};cpu:{cpu:readonly Actor[];
 sourcePatrol:{activeTargets:readonly {id:string;position:readonly number[]}[]}};matchState:string;tick:number};
const WIDTH=300,HEIGHT=310,HALF=32,GRID=8;
export function createF3SourceRadar(ui:HTMLElement,stage:StageDefinition,
 actualPaintGrids:readonly PaintSurface[]=[],f4AffineRadar:()=>boolean=()=>false,
 provisionalFloors:()=>readonly PaintSurface[]=()=>[],
 markedEnemies:()=>readonly string[]=()=>[]){
 if(stage.metadata.id!=='undertow-t21d-partial-connectivity-qa'||
    stage.solids.length!==25||stage.navigationLinks?.length!==26||
    stage.paintSurfaces.length!==17)
  throw Error('T21_F3C_RADAR_ONLY_FROZEN_SOURCE');
 const shell=document.createElement('aside');
 shell.id='t21-f3-source-radar';
 shell.style.cssText='position:fixed;right:16px;top:15px;z-index:35;'+
  'width:300px;pointer-events:none;color:#d9f8ff;'+
  'background:linear-gradient(145deg,rgba(7,31,51,.94),rgba(3,11,25,.9));'+
  'border:1px solid rgba(76,225,243,.53);border-radius:16px;'+
  'box-shadow:0 16px 50px #0008, inset 0 0 22px #13b9d011;'+
  'padding:11px 12px;font:11px/1.4 ui-monospace,monospace';
 shell.innerHTML='<div style="display:flex;justify-content:space-between;'+
  'align-items:baseline"><strong style="font:800 13px system-ui;'+
  'letter-spacing:1.3px">SOURCE / TACTICAL</strong>'+
  '<span style="color:#70d4e9">LIVE PHYSICS</span></div>'+
  '<canvas width="300" height="310" id="t21-f3-radar-canvas"'+
  ' style="width:100%;height:310px;display:block"'+
  ' aria-label="Real actor positions and original source bounds"></canvas>'+
  '<div id="t21-f3-radar-key" style="color:#a2bacb;font-size:10px;'+
  'letter-spacing:.2px">'+
  '25 original solids · ● real feet / ◌ audited goals · no cross-gap route</div>';
 ui.appendChild(shell);
 const route=new URLSearchParams(location.search);
 const f4HumanMatch=route.get('t21Play')==='preview'&&
  route.get('t21QaDrive')==='source'&&route.get('t21W10B203')==='fullRound'&&
  route.get('t21F4Central')==='research'&&route.get('t21F4Terrain')==='original'&&
  route.get('t21F4Trimesh')==='full'&&route.get('t21QaInput')!=='deterministic';
 if(f4HumanMatch){
  shell.querySelector('strong')!.textContent='BATTLE MAP';
  shell.querySelector('span')!.textContent='TEAM';
 }
 shell.dataset.t21B52RadarMode='FULL';
 shell.dataset.t21B52HeightAuthority='REAL_RAPIER_FOOT_Y_ONLY';
 const heightStatus=document.createElement('div');
 heightStatus.id='t21-f3-radar-elevation';
 heightStatus.style.cssText='color:#bcecf6;font:700 10px/1.4 ui-monospace,monospace;margin:4px 0';
 heightStatus.textContent='REAL FOOT Y · pending';
 shell.appendChild(heightStatus);
 const radarKey=shell.querySelector<HTMLElement>('#t21-f3-radar-key')!;
 const canvas=shell.querySelector('canvas')!;
 canvas.dataset.originalSourceSolids='25';
 canvas.dataset.originalSourceNavigationLinks='26';
 canvas.dataset.productionAuthority='NONE';
 const ctx=canvas.getContext('2d')!;
 if(!ctx)throw Error('T21_F3C_RADAR_2D_CONTEXT_REQUIRED');
 const linkStarts=stage.navigationLinks!.filter(l=>l.id.startsWith('first-drop-'));
 const solids=stage.solids.map(s=>({
  x:s.center[0],z:s.center[2],
  hx:s.size[0]/2,hz:s.size[2]/2,rot:(s.rotationEulerDegrees?.[1]??0)*Math.PI/180,
  y:s.center[1]
 }));
 const font='11px ui-monospace,monospace';
 let ink:B402RadarProof|null=null;
 let floorInk:{tick:number;position:number[];dots:F4FloorRadarDot[]}|null=null;
 let lastNativePhase:string|null=null;
 let frame=0;
 let compact=false;
 function setPlayFocus(locked:boolean){
  if(locked===compact)return;
  compact=locked;
  shell.dataset.t21B52RadarMode=compact?'COMPACT':'FULL';
  shell.style.width=compact?'184px':'300px';
  shell.style.right=compact?'10px':'16px';
  shell.style.top=compact?'10px':'15px';
  shell.style.padding=compact?'7px 8px':'11px 12px';
  canvas.style.height=compact?'190px':'310px';
 }
 function render(view:View){
  // The same visible radar can outlive a native phase transition. A new
  // STAGING phase must never inherit previous TIME_UP ownerGrid dots, even
  // if a caller has not yet advanced (or rewound) the native clock.
  if((view.matchState==='STAGING'&&lastNativePhase!==null&&
      lastNativePhase!=='STAGING')||
     !['STAGING','PLAYING','TIME_UP'].includes(view.matchState)){ink=null;floorInk=null;}
  lastNativePhase=view.matchState;
  // B247: native frame renders must respect PLAYER/QA inspection selection.
  // Earlier pointer-lock-only refresh overwrote B245's compact ready radar.
  const pointerLocked=document.pointerLockElement===document.querySelector('#app-canvas');
  const playerView=ui.dataset.t21B245Presentation==='PLAYER';
  const inspectingQa=ui.dataset.t21B245Inspect==='true';
  const markedIds=new Set(f4HumanMatch?markedEnemies():[]);
  setPlayFocus(b247ShouldCompactSourceRadar(pointerLocked,
   playerView,inspectingQa));
  const showActor=(id:string)=>b245VisibleF4RadarActor(
   id,playerView,inspectingQa,f4HumanMatch,markedIds);
  radarKey.textContent=playerView&&!inspectingQa?
   '● REAL ALLY FEET · ▶ OFF-MAP DIRECT BEARING, NOT A PATH · NO SCORE':
   '25 original solids · ● real feet / ◌ audited goals · no cross-gap route';
  canvas.setAttribute('aria-label',f4HumanMatch?
   'Live F4 battle map showing actual teammate positions':playerView&&!inspectingQa?
   'Real original source teammate positions and original floor bounds':
   'Real original source actor positions and original floor bounds');
  frame++;
  const x=view.player.position[0]??0,z=view.player.position[2]??0;
  if(![x,z].every(Number.isFinite))return;
  const scale=(HEIGHT-46)/(2*HALF);
  const px=(worldX:number)=>WIDTH/2+(worldX-x)*scale;
  const pz=(worldZ:number)=>HEIGHT/2-(worldZ-z)*scale;
  ctx.clearRect(0,0,WIDTH,HEIGHT);
  const grd=ctx.createLinearGradient(0,0,WIDTH,HEIGHT);
  grd.addColorStop(0,'#071a2d');grd.addColorStop(1,'#102238');
  ctx.fillStyle=grd;ctx.fillRect(0,0,WIDTH,HEIGHT);
  ctx.save();ctx.beginPath();ctx.rect(10,9,WIDTH-20,HEIGHT-28);ctx.clip();
  ctx.lineWidth=.8;ctx.strokeStyle='rgba(92,151,181,.13)';
  for(let gx=Math.floor((x-HALF)/GRID)*GRID;gx<x+HALF;gx+=GRID){
   ctx.beginPath();ctx.moveTo(px(gx),0);ctx.lineTo(px(gx),HEIGHT);ctx.stroke();
  }
  for(let gz=Math.floor((z-HALF)/GRID)*GRID;gz<z+HALF;gz+=GRID){
   ctx.beginPath();ctx.moveTo(0,pz(gz));ctx.lineTo(WIDTH,pz(gz));ctx.stroke();
  }
  // Flat oriented bounds of the AUTHENTIC 25 solids are cartographic
  // context ONLY; they are not a reconstructed footprint or passability.
  for(const s of solids){
   const cx=px(s.x),cy=pz(s.z);
   const hw=s.hx*scale,hh=s.hz*scale;
   if(cx+hw<0||cx-hw>WIDTH||cy+hh<0||cy-hh>HEIGHT)continue;
   ctx.save();ctx.translate(cx,cy);ctx.rotate(-s.rot);
   ctx.fillStyle='rgba(86,150,187,.13)';
   ctx.strokeStyle='rgba(92,181,222,.24)';
   ctx.lineWidth=.75;ctx.beginPath();
   ctx.rect(-hw,-hh,2*hw,2*hh);ctx.fill();ctx.stroke();ctx.restore();
  }
  // B403: refresh genuine original ownerGrid samples every 120 native
  // 60Hz ticks (2s), not every slow full-HUD pass. The 3-frame radar draw
  // schedule keeps actual read-only paint dots current in SwiftShader.
  // No polygon fill, inferred ownership, navigation or score authority.
  // We do not fill polygons or infer unverified source area/connectivity.
  // Never display the previous native round's real ink after a reset.
  // Also clear any sample that is over 180 authentic ticks old.
  if(ink&&!b402NativeRadarProofIsFresh(ink,view.tick))ink=null;
  // TIME_UP may need one final genuinely owned-grid sample for the
  // results view; it must not reuse or extrapolate earlier paint.
  if(actualPaintGrids.length===17&&view.tick>=1&&
     ['STAGING','PLAYING','TIME_UP'].includes(view.matchState)&&
     (!ink||view.tick-ink.nativeTick>=120)){
   ink=b402OriginalSourceInkRadarSamples(actualPaintGrids,
    [stage.solids.length,stage.paintSurfaces.length,
     stage.navigationLinks?.length??0,0],
    view.tick,[view.player.position[0]??0,
     view.player.position[1]??0,view.player.position[2]??0],HALF,f4AffineRadar());
  }
  if(ink?.status==='SOURCE_PAINT_SAMPLES'){
   for(const dot of ink.dots){
    ctx.fillStyle=dot.owner===1?'rgba(64,230,223,.72)':
     'rgba(251,93,154,.72)';
    ctx.fillRect(px(dot.x)-1.2,pz(dot.z)-1.2,2.4,2.4);
   }
  }
  // Keep the frozen original SOURCE proof separate. Only actual accepted
  // owner-grid cells on extra F4 floors may appear in the player radar.
  if(f4AffineRadar()&&view.tick>=1&&['STAGING','PLAYING','TIME_UP'].includes(view.matchState)){
   const pos=view.player.position;
   if(floorInk&&(view.tick<floorInk.tick||view.tick-floorInk.tick>180))floorInk=null;
   if(!floorInk||view.tick-floorInk.tick>=90||Math.hypot((pos[0]??0)-(floorInk.position[0]??0),(pos[2]??0)-(floorInk.position[2]??0))>8||Math.abs((pos[1]??0)-(floorInk.position[1]??0))>2){
    floorInk={tick:view.tick,position:[...pos],dots:f4FloorRadarSamples(provisionalFloors(),pos,HALF)};
   }
   for(const dot of floorInk.dots){
    if(Math.abs(dot.y-(pos[1]??0))>4)continue;
    ctx.fillStyle=dot.owner===1?'rgba(64,230,223,.78)':'rgba(251,93,154,.78)';
    ctx.fillRect(px(dot.x)-1.2,pz(dot.z)-1.2,2.4,2.4);
   }
   if(playerView&&!inspectingQa)radarKey.textContent='● 味方位置 / 実インクの点表示（暫定）';
  }else floorInk=null;
  if(f4HumanMatch&&playerView&&!inspectingQa&&markedIds.size>0)
   radarKey.textContent='● 味方位置 / 実インク · WAVE BREAKER 敵マーク';
  canvas.dataset.t21F4ProvisionalFloorDots=String(floorInk?.dots.length??0);
  canvas.dataset.t21B402SourceInk=ink?.status??'OFF';
  canvas.dataset.t21B402NativeTick=String(ink?.nativeTick??-1);
  canvas.dataset.t21B402RealADots=String(ink?.realTeamADots??0);
  canvas.dataset.t21B402RealBDots=String(ink?.realTeamBDots??0);
  canvas.dataset.t21B402NotTurfScore='true';
  for(const link of linkStarts){
   const xx=px(link.start[0]),zz=pz(link.start[2]);
   ctx.fillStyle='rgba(255,195,101,.75)';
   ctx.beginPath();ctx.moveTo(xx,zz-3);ctx.lineTo(xx+3,zz+2);
   ctx.lineTo(xx-3,zz+2);ctx.closePath();ctx.fill();
  }
  // These hollow source-goal rings are actual audited Recast destinations,
  // never a straight-line route or an asserted connection across the gap.
  for(const goal of view.cpu.sourcePatrol.activeTargets){
   if(!showActor(goal.id))continue;
   const gx=px(goal.position[0]!),gz=pz(goal.position[2]!);
   ctx.strokeStyle=goal.id.startsWith('A')?'rgba(41,238,243,.72)':
     'rgba(255,68,141,.72)';
   ctx.lineWidth=1.6;ctx.setLineDash([3,3]);
   ctx.beginPath();ctx.arc(gx,gz,9,0,Math.PI*2);ctx.stroke();
   ctx.setLineDash([]);
  }
  const hy=view.player.position[1]??0;
  const bands={ABOVE:0,LEVEL:0,BELOW:0};
  let visibleCpu=0,offscreenLiveAllies=0;
  for(const a of view.cpu.cpu){
   if(!showActor(a.id))continue;
   visibleCpu++;
   const band=sourceRadarHeightBand(hy,a.physicalFoot[1]);
   bands[band]++;
   // In normal PLAYER view a genuinely live A1/A2/A3 beyond ±32m
   // previously vanished from the radar, despite still existing.
   // Mark only its real bearing on the radar BORDER; never invent a
   // movement route, enemy location, extra actor or floor connection.
   const outside=playerView&&!inspectingQa&&a.rejoined&&
    (a.id==='A1'||a.id==='A2'||a.id==='A3')?
    sourceRadarOffscreenFootMarker(x,z,a.physicalFoot[0],a.physicalFoot[2]):
    null;
   if(outside){
    offscreenLiveAllies++;
    ctx.save();ctx.translate(outside.x,outside.y);
    ctx.rotate(outside.angle);
    ctx.fillStyle='#38e4f3';
    ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(-5,-5);
    ctx.lineTo(-5,5);ctx.closePath();ctx.fill();
    ctx.restore();
    ctx.font='bold 9px ui-monospace,monospace';
    ctx.fillStyle='#c4ffff';
    ctx.fillText(a.id,outside.x-7,
     outside.y<32?outside.y+16:outside.y-9);
    continue;
   }
   const xx=px(a.physicalFoot[0]),zz=pz(a.physicalFoot[2]);
   const marked=f4HumanMatch&&playerView&&!inspectingQa&&markedIds.has(a.id);
   const color=a.id.startsWith('A')?'#38e4f3':'#ff448d';
   ctx.shadowColor=color;ctx.shadowBlur=a.rejoined?13:5;
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(xx,zz,a.rejoined?4.1:3.2,0,Math.PI*2);ctx.fill();
   ctx.shadowBlur=0;
   if(marked){
    const pulse=.8+.2*Math.sin(frame*.32);
    ctx.strokeStyle=`rgba(255,239,151,${pulse})`;ctx.lineWidth=2.2;
    ctx.beginPath();ctx.arc(xx,zz,9,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#fff1a2';ctx.font='bold 8px ui-monospace,monospace';
    ctx.fillText('!',xx-2.5,zz-10);
   }
   if(band!=='LEVEL'){
    ctx.strokeStyle=band==='ABOVE'?'#ffe7a2':'#9cbbff';
    ctx.lineWidth=1.6;ctx.setLineDash(band==='BELOW'?[2,3]:[]);
    ctx.beginPath();ctx.arc(xx,zz,7,0,Math.PI*2);ctx.stroke();
    ctx.setLineDash([]);
    ctx.font='bold 10px ui-monospace,monospace';
    ctx.fillStyle=band==='ABOVE'?'#ffe7a2':'#9cbbff';
    ctx.fillText(band==='ABOVE'?'↑':'↓',xx-3,zz-10);
   }
   ctx.font=font;ctx.fillStyle=color;
   ctx.fillText(a.id,xx+6,zz-5);
  }
  ctx.strokeStyle='#fff';ctx.lineWidth=2.6;
  ctx.beginPath();ctx.arc(px(x),pz(z),7,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#53f2ff';ctx.beginPath();ctx.arc(px(x),pz(z),3,0,Math.PI*2);ctx.fill();
  ctx.restore();
  ctx.font='10px ui-monospace,monospace';
  ctx.fillStyle='#8dc4d5';ctx.fillText('LOCAL ±32m',13,HEIGHT-10);
  ctx.textAlign='right';ctx.fillText('X '+x.toFixed(1)+' · Z '+z.toFixed(1)+
   ' · Y '+hy.toFixed(1),WIDTH-12,HEIGHT-10);ctx.textAlign='left';
  heightStatus.textContent=(playerView&&!inspectingQa?
   'ALLY FOOT Y · ':'REAL FOOT Y · ')+'↑'+bands.ABOVE+' ABOVE / '+
   bands.LEVEL+' LEVEL / ↓'+bands.BELOW+' BELOW · ±2m';
  canvas.dataset.t21F3VisibleActorFootCount=String(visibleCpu);
  canvas.dataset.t21F3ActualOffscreenLiveAllies=String(offscreenLiveAllies);
  canvas.dataset.t21F3OffscreenMarkerIsNotRoute='true';
  canvas.dataset.t21F3EnemyFootPositionsHidden=String(
   playerView&&!inspectingQa);
  canvas.dataset.t21B52Above=String(bands.ABOVE);
  canvas.dataset.t21B52Level=String(bands.LEVEL);
  canvas.dataset.t21B52Below=String(bands.BELOW);
  canvas.dataset.nativeActorCount=String(view.cpu.cpu.length+1);
  canvas.dataset.sourceFrame=String(frame);
 }
 return {render,canvas,setPlayFocus,
  sourceInkSnapshot:()=>ink?{
   status:ink.status,nativeTick:ink.nativeTick,
   measuredOriginalSurfaces:ink.sampledOriginalSurfaces,
   realTeamADots:ink.realTeamADots,realTeamBDots:ink.realTeamBDots,
   fullCoverageInferred:false as const,officialWinner:'NONE' as const,
   sourceScoreable:0 as const,paintWrites:0 as const,
   productionAuthorized:false as const
  }:null,
  sourceGeometryAdded:false as const};
}
