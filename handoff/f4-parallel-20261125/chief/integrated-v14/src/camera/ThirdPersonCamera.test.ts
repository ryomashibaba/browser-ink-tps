import {afterEach,beforeAll,describe,expect,it,vi} from 'vitest';
import {ThirdPersonCamera,sourceCameraPhysicalClearanceMeters,
 sourceRegisteredPaintHitActive} from './ThirdPersonCamera';
import {SurfaceFlags} from '../ink/types';
import RAPIER from '@dimforge/rapier3d-compat';
import {Vec3,type Entity} from 'playcanvas';
import type {PaintSurface} from '../ink/PaintSurface';
import {RapierStagePhysics,initializeRapier}
 from '../physics/RapierStagePhysics';
import {PLAYER_CHARACTER_PHYSICS,createConfiguredPlayerCharacterController}
 from '../player/PlayerCharacterPhysics';
import {undertowT21dConnectivityQaStage}
 from '../stage/undertow/UndertowSpillwayConnectivityQa';

/** Only the real T21 SOURCE player camera opts in. No simulated actor writes. */
type EventListener=(event:Record<string,unknown>)=>void;
function harness(storage?:{
  getItem:(key:string)=>string|null;setItem:(key:string,value:string)=>void
 }){
 const windowListeners=new Map<string,EventListener[]>();
 const documentListeners=new Map<string,EventListener[]>();
 const elements:{id:string;hidden:boolean;textContent:string}[]=[];
 const add=(map:Map<string,EventListener[]>)=>
  (name:string,callback:EventListener)=>{
   map.set(name,[...(map.get(name)??[]),callback]);
  };
 const canvasListeners=new Map<string,EventListener[]>();
 const canvas={
  addEventListener:add(canvasListeners),
 } as unknown as HTMLCanvasElement;
 const documentStub={
  pointerLockElement:canvas as HTMLCanvasElement|null,
  addEventListener:add(documentListeners),
  createElement:(_tag:string)=>{
   const elem={
    id:'',hidden:false,textContent:'',dataset:{} as Record<string,string>,
    style:{cssText:''},setAttribute:()=>{}
   };
   elements.push(elem);return elem;
  },
  body:{appendChild:()=>{}}
 };
 vi.stubGlobal('window',{addEventListener:add(windowListeners),
  location:{search:''},localStorage:storage});
 vi.stubGlobal('document',documentStub);
 const camera=new ThirdPersonCamera(canvas,
  {setPosition:()=>{},lookAt:()=>{}} as unknown as Entity,[],
  {castStageSegment:()=>null} as unknown as RapierStagePhysics);
 const key=(code:string)=>{
  const prevented={called:false};
  for(const handler of windowListeners.get('keydown')??[])
   handler({code,repeat:false,altKey:false,ctrlKey:false,metaKey:false,
    preventDefault:()=>{prevented.called=true;}});
  return prevented.called;
 };
 const mouseMove=(movementX:number,movementY:number)=>{
  for(const handler of documentListeners.get('mousemove')??[])
   handler({movementX,movementY});
 };
 const mouse=(movementY:number)=>mouseMove(0,movementY);
 const pointerLock=()=>{
  for(const handler of documentListeners.get('pointerlockchange')??[])
   handler({});
 };
 const pointerLockError=()=>{
  for(const handler of documentListeners.get('pointerlockerror')??[])
   handler({});
 };
 const frame=()=>camera.update(new Vec3(),1/60);
 const wheel=(deltaY:number,deltaMode=0,mods:Partial<Pick<WheelEvent,'ctrlKey'|'metaKey'|'altKey'>>={})=>{
  let prevented=false;
  for(const handler of canvasListeners.get('wheel')??[])
   handler({deltaY,deltaMode,...mods,preventDefault:()=>{prevented=true;}});
  return prevented;
 };
 const pointerDown=(button:number,options:Record<string,boolean>={})=>{
  for(const handler of canvasListeners.get('pointerdown')??[])
   handler({button,altKey:false,clientX:0,clientY:0,...options,
    preventDefault:()=>{}});
 };
 return {camera,key,mouse,mouseMove,pointerLock,pointerLockError,
  pointerDown,frame,documentStub,elements,canvas,wheel};
}
afterEach(()=>vi.unstubAllGlobals());

describe('F3 real SOURCE-only player camera controls',()=>{
 it('applies the paused F4 control settings on real subsequent mouse input and preserves storage',()=>{
  const data=new Map<string,string>();
  const h=harness({getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)});
  const pref={version:1,sensitivity:.75,invertY:true,shoulder:'LEFT'} as const;
  expect(h.camera.applyF4PausedViewOptions(pref)).toBe(false);
  h.camera.enableSourcePracticeControls();
  expect(h.camera.applyF4PausedViewOptions(pref)).toBe(false);
  h.camera.enableF4StableAim();
  Object.assign(h.documentStub,{hidden:false,hasFocus:()=>true});
  expect(h.camera.applyF4PausedViewOptions(pref)).toBe(false);
  h.documentStub.pointerLockElement=null;
  expect(h.camera.applyF4PausedViewOptions({...pref,sensitivity:999})).toBe(false);
  expect(h.camera.applyF4PausedViewOptions(pref)).toBe(true);
  expect(h.camera.f4PauseViewOptions()).toEqual(pref);
  expect(data.size).toBe(1);
  expect(JSON.parse([...data.values()][0]!)).toEqual(pref);
  h.documentStub.pointerLockElement=h.canvas;
  h.mouseMove(10,10);
  expect(h.camera.sourcePracticeViewSnapshot()).toMatchObject({
   pitchDegrees:-10.65,sourceAimSensitivityMultiplier:.75
  });
  expect(h.camera.sourcePracticeViewSnapshot().yawDegrees).toBeCloseTo(1.65,8);
 });
 it('rejects new keys and vertical inversion on unchanged T20/default camera',()=>{
  const h=harness();
  expect(h.key('KeyI')).toBe(false);
  expect(h.key('Backslash')).toBe(false);
  h.mouse(10);
  expect(h.camera.sourcePracticeViewSnapshot()).toMatchObject({
   sourcePracticeOnly:false,sourceAimInvertVertical:false,
   sourceAimSensitivityMultiplier:1,pitchDegrees:-13.8
  });
  expect(h.elements).toHaveLength(0);
 });
 it('real source option changes vertical direction but never world authority',()=>{
  const h=harness();h.camera.enableSourcePracticeControls();
  expect(h.key('BracketRight')).toBe(true);
  expect(h.camera.sourcePracticeViewSnapshot().sourceAimSensitivityMultiplier)
   .toBe(1.25);
  expect(h.key('KeyI')).toBe(true);
  expect(h.camera.sourcePracticeViewSnapshot().sourceAimInvertVertical).toBe(true);
  h.mouse(10);
  expect(h.camera.sourcePracticeViewSnapshot().pitchDegrees).toBe(-9.75);
  expect(h.key('Backslash')).toBe(true);
  const reset=h.camera.sourcePracticeViewSnapshot();
  expect(reset).toMatchObject({sourceAimSensitivityMultiplier:1,
   sourceAimInvertVertical:false,sourceCameraSettingsLocalOnly:true,
   sourcePhysicsModified:false,sourceNavigationModified:false});
  h.mouse(10);
  expect(h.camera.sourcePracticeViewSnapshot().pitchDegrees).toBe(-11.55);
 });
 it('source settings are gated by real pointer lock and feedback is temporary',()=>{
  const h=harness();h.camera.enableSourcePracticeControls();
  h.documentStub.pointerLockElement=null;
  expect(h.key('KeyI')).toBe(false);
  expect(h.camera.sourcePracticeViewSnapshot().sourceAimInvertVertical).toBe(false);
  h.documentStub.pointerLockElement={} as HTMLCanvasElement;
  h.mouse(10);
  expect(h.camera.sourcePracticeViewSnapshot().pitchDegrees).toBe(-12);
  h.pointerLock();
  expect(h.elements).toHaveLength(0);
 });
 it('real source camera Q remains view-only with accessible status feedback',()=>{
  const h=harness();h.camera.enableSourcePracticeControls();
  h.pointerLock();
  expect(h.elements).toHaveLength(1);
  expect(h.elements[0]?.id).toBe('t21-f3-source-camera-controls');
  expect(h.elements[0]?.textContent).toContain('I INVERT Y');
  expect(h.key('KeyQ')).toBe(true);
  expect(h.camera.sourcePracticeViewSnapshot().shoulderSide).toBe('LEFT');
  expect(h.elements[0]?.textContent).toContain('SHOULDER · LEFT');
  expect(h.key('KeyI')).toBe(true);
  expect(h.elements[0]?.textContent).toContain('VERTICAL LOOK · INVERTED');
  h.documentStub.pointerLockElement=null;
  h.pointerLock();
  expect(h.elements[0]?.hidden).toBe(true);
 });
});

describe('Issue #19 real SOURCE camera recapture input quality',()=>{
  it('ignores invalid pointer-lock deltas instead of poisoning pitch/yaw',()=>{
    const h=harness();
    h.camera.enableSourcePracticeControls();
    const before=h.camera.sourcePracticeViewSnapshot();
    h.mouse(Number.NaN);
    h.mouse(Number.POSITIVE_INFINITY);
    expect(h.camera.sourcePracticeViewSnapshot()).toMatchObject({
      yawDegrees:before.yawDegrees,pitchDegrees:before.pitchDegrees
    });
    h.mouse(-10000);
    expect(h.camera.sourcePracticeViewSnapshot().pitchDegrees).toBe(28);
    h.mouse(Number.NaN);
    expect(Number.isFinite(h.camera.sourcePracticeViewSnapshot().pitchDegrees))
      .toBe(true);
  });
  it('clamps a single SOURCE wheel spike without changing unheld wheel behavior',()=>{
    const h=harness();
    h.camera.enableSourcePracticeControls();
    const first=h.camera.sourcePracticeViewSnapshot().zoomMeters;
    expect(h.wheel(Number.NaN)).toBe(false);
    expect(h.camera.sourcePracticeViewSnapshot().zoomMeters).toBe(first);
    expect(h.wheel(10000)).toBe(true);
    expect(h.camera.sourcePracticeViewSnapshot().zoomMeters)
      .toBeCloseTo(first*Math.exp(.24),6);
    h.documentStub.pointerLockElement=null;
    expect(h.wheel(-10000)).toBe(false);
    expect(h.camera.sourcePracticeViewSnapshot().zoomMeters)
      .toBeCloseTo(first*Math.exp(.24),6);
  });
});

describe('Issue #19 lot2 SOURCE pointer-lock browser compatibility',()=>{
 it('uses one registered F4 click route without a second camera request',()=>{
  const h=harness();h.camera.enableSourcePracticeControls();
  h.documentStub.pointerLockElement=null;
  const direct=vi.fn(()=>undefined), shared=vi.fn();
  Object.defineProperty(h.canvas,'requestPointerLock',{value:direct});
  h.camera.useSourcePointerLockGesture(shared);
  h.pointerDown(2);
  h.pointerDown(0,{ctrlKey:true});
  h.pointerDown(0,{metaKey:true});
  expect(shared).not.toHaveBeenCalled();
  h.pointerDown(0);
  expect(shared).toHaveBeenCalledOnce();
  expect(direct).not.toHaveBeenCalled();
 });
 it('reacquires camera lock even if the browser returns void instead of Promise',()=>{
  const h=harness();h.camera.enableSourcePracticeControls();
  h.documentStub.pointerLockElement=null;
  const request=vi.fn(()=>undefined);
  Object.defineProperty(h.canvas,'requestPointerLock',{value:request});
  expect(()=>h.pointerDown(0)).not.toThrow();
  expect(request).toHaveBeenCalledOnce();
  h.pointerDown(2);
  expect(request).toHaveBeenCalledOnce(); // right button never captures
 });
 it('rejected native lock explains why mouse-look is unavailable',async()=>{
  const h=harness();h.camera.enableSourcePracticeControls();
  h.documentStub.pointerLockElement=null;
  const request=vi.fn(()=>Promise.reject(new Error('lock denied')));
  Object.defineProperty(h.canvas,'requestPointerLock',{value:request});
  h.pointerDown(0);
  await Promise.resolve();
  expect(request).toHaveBeenCalledOnce();
  expect(h.elements.at(-1)?.textContent).toContain('MOUSE LOCK NOT GRANTED');
  expect(h.elements.at(-1)?.hidden).toBe(false);
 });
 it('camera reacquires after a policy denial without resetting sensitivity',async()=>{
  const h=harness();h.camera.enableSourcePracticeControls();
  expect(h.key('BracketRight')).toBe(true);
  h.documentStub.pointerLockElement=null;
  const request=vi.fn()
   .mockRejectedValueOnce(new Error('denied'))
   .mockResolvedValueOnce(undefined);
  Object.defineProperty(h.canvas,'requestPointerLock',{value:request});
  h.pointerDown(0);
  await Promise.resolve();
  h.pointerDown(0);
  await Promise.resolve();
  h.documentStub.pointerLockElement=h.canvas;
  h.pointerLock();
  expect(request).toHaveBeenCalledTimes(2);
  expect(h.camera.sourcePracticeViewSnapshot()).toMatchObject({
   sourceAimSensitivityMultiplier:1.25,sourcePhysicsModified:false,
   sourceNavigationModified:false
  });
 });
});

describe('Issue #19 SOURCE browser-consistent wheel response',()=>{
 it('handles Firefox line-unit wheel without apparent loss of zoom',()=>{
  const h=harness();h.camera.enableSourcePracticeControls();
  const before=h.camera.sourcePracticeViewSnapshot().zoomMeters;
  expect(h.wheel(3,1)).toBe(true);
  expect(h.camera.sourcePracticeViewSnapshot().zoomMeters)
   .toBeCloseTo(before*Math.exp(.048),6);
  expect(h.wheel(-3,1)).toBe(true);
  expect(h.camera.sourcePracticeViewSnapshot().zoomMeters)
   .toBeCloseTo(before,6);
 });
 it('caps a page-unit spike while preserving frozen default wheel math',()=>{
  const h=harness();h.camera.enableSourcePracticeControls();
  const before=h.camera.sourcePracticeViewSnapshot().zoomMeters;
  expect(h.wheel(10,2)).toBe(true);
  expect(h.camera.sourcePracticeViewSnapshot().zoomMeters)
   .toBeCloseTo(before*Math.exp(.24),6);
  h.documentStub.pointerLockElement=null;
  expect(h.wheel(-5,2)).toBe(false);
  expect(h.camera.sourcePracticeViewSnapshot().zoomMeters)
   .toBeCloseTo(before*Math.exp(.24),6);
  const t20=harness();const original=t20.camera.sourcePracticeViewSnapshot().zoomMeters;
  expect(t20.wheel(3,1)).toBe(true);
  expect(t20.camera.sourcePracticeViewSnapshot().zoomMeters)
   .toBeCloseTo(original*Math.exp(.003),6);
 });
});

describe('Issue #19 lot4: visible real SOURCE mouse-lock recovery',()=>{
 it('keeps failed Promise rejection advice visible during unlocked frames',async()=>{
  const h=harness();h.camera.enableSourcePracticeControls();
  h.documentStub.pointerLockElement=null;
  Object.defineProperty(h.canvas,'requestPointerLock',{
   value:()=>Promise.reject(new Error('denied')),configurable:true});
  h.pointerDown(0);
  await Promise.resolve();
  h.frame();
  expect(h.elements.at(-1)?.textContent).toContain('MOUSE LOCK NOT GRANTED');
  expect(h.elements.at(-1)?.hidden).toBe(false);
  // Successful later click should restore ordinary SOURCE camera hints.
  Object.defineProperty(h.canvas,'requestPointerLock',{
   value:()=>Promise.resolve()});
  h.pointerDown(0);
  h.documentStub.pointerLockElement=h.canvas;
  h.pointerLock();
  h.frame();
  expect(h.elements.at(-1)?.textContent).toContain('CAMERA');
  expect(h.elements.at(-1)?.hidden).toBe(false);
  await Promise.resolve();
 });
 it('shows an actionable warning for legacy void API pointerlockerror',()=>{
  const h=harness();h.camera.enableSourcePracticeControls();
  h.documentStub.pointerLockElement=null;
  const request=vi.fn(()=>undefined);
  Object.defineProperty(h.canvas,'requestPointerLock',{value:request});
  h.pointerDown(0);
  h.pointerLockError();
  h.frame();
  expect(request).toHaveBeenCalledOnce();
  expect(h.elements.at(-1)?.textContent).toContain('CLICK THE GAME VIEW AGAIN');
  expect(h.elements.at(-1)?.hidden).toBe(false);
  h.pointerDown(0);
  expect(request).toHaveBeenCalledTimes(2);
 });
 it('does not display an unrelated lock error without a SOURCE request',()=>{
  const h=harness();h.camera.enableSourcePracticeControls();
  h.documentStub.pointerLockElement=null;
  h.pointerLockError();
  h.frame();
  expect(h.elements).toHaveLength(0);
 });
});

describe('Issue #19 SOURCE live camera-to-WASD and mouse-recapture quality',()=>{
 it('steers on the latest yaw even before the next camera render',()=>{
  const source=harness();source.camera.enableSourcePracticeControls();
  const before=new Vec3();source.camera.getFlatForward(before);
  expect([before.x,before.z]).toEqual([0,-1]);
  source.mouseMove(100,0); // 22 degrees since last camera frame
  const live=new Vec3();source.camera.getFlatForward(live);
  const angle=22*Math.PI/180;
  expect(live.x).toBeCloseTo(Math.sin(angle),6);
  expect(live.z).toBeCloseTo(-Math.cos(angle),6);
  source.frame(); // the next render must resolve to the exact same bearing
  const rendered=new Vec3();source.camera.getFlatForward(rendered);
  expect(rendered.x).toBeCloseTo(live.x,6);
  expect(rendered.z).toBeCloseTo(live.z,6);
  const frozen=harness();
  frozen.mouseMove(100,0);
  const baseline=new Vec3();frozen.camera.getFlatForward(baseline);
  expect([baseline.x,baseline.z]).toEqual([0,-1]);
 });
 it('bounds only the initial pointer recapture spikes, not normal fast flicks',()=>{
  const source=harness();source.camera.enableSourcePracticeControls();
  source.pointerLock();
  source.mouseMove(10000,0); // first: 180px cap, not 600px
  expect(source.camera.sourcePracticeViewSnapshot().yawDegrees)
   .toBeCloseTo(39.6,6);
  source.mouseMove(-10000,0); // second event
  expect(source.camera.sourcePracticeViewSnapshot().yawDegrees)
   .toBeCloseTo(0,6);
  source.mouseMove(10000,0); // steady state returns to previous 600px cap
  expect(source.camera.sourcePracticeViewSnapshot().yawDegrees)
   .toBeCloseTo(132,6);
  source.documentStub.pointerLockElement=null;
  source.pointerLock();
  source.documentStub.pointerLockElement=source.canvas;
  source.pointerLock();
  source.mouseMove(10000,0); // next recapture starts new guard window
  expect(source.camera.sourcePracticeViewSnapshot().yawDegrees)
   .toBeCloseTo(171.6,6);
 });
 it('ignores a superseded Promise rejection during a newer lock attempt',async()=>{
  const h=harness();h.camera.enableSourcePracticeControls();
  h.documentStub.pointerLockElement=null;
  let rejectFirst:(reason?:unknown)=>void=()=>{};
  const first=new Promise<void>((_,reject)=>{rejectFirst=reject;});
  const request=vi.fn().mockReturnValueOnce(first)
   .mockResolvedValueOnce(undefined);
  Object.defineProperty(h.canvas,'requestPointerLock',{value:request});
  h.pointerDown(0);
  h.pointerDown(0); // newer user click supersedes the first pending request
  rejectFirst(new Error('stale denied'));
  await Promise.resolve();
  expect(request).toHaveBeenCalledTimes(2);
  expect(h.elements).toHaveLength(0); // old result cannot show false failure
  h.documentStub.pointerLockElement=h.canvas;
  h.pointerLock();
  h.frame();
  expect(h.elements.at(-1)?.textContent).toContain('CAMERA');
  expect(h.elements.at(-1)?.textContent).not.toContain('NOT GRANTED');
 });
});

describe('SOURCE gameplay wheel focus recovery',()=>{
 it('does not turn browser zoom gestures and modifier shortcuts into in-game camera moves',()=>{
  const h=harness();h.camera.enableSourcePracticeControls();
  const before=h.camera.sourcePracticeViewSnapshot().zoomMeters;
  // Chromium and other browsers can report trackpad pinch as Ctrl+wheel.
  for(const mods of [{ctrlKey:true},{metaKey:true},{altKey:true}]){
   expect(h.wheel(-96,0,mods)).toBe(false);
   expect(h.camera.sourcePracticeViewSnapshot().zoomMeters).toBe(before);
  }
  expect(h.wheel(-96)).toBe(true);
  expect(h.camera.sourcePracticeViewSnapshot().zoomMeters).toBeLessThan(before);
  // Frozen T20 paths intentionally do not opt into SOURCE behavior.
  const frozen=harness();
  expect(frozen.wheel(-96,0,{ctrlKey:true})).toBe(true);
 });
 it('does not change SOURCE zoom or swallow scrolling when unlocked, while locked wheel and frozen T20 still work',()=>{
  const source=harness();source.camera.enableSourcePracticeControls();
  const before=source.camera.sourcePracticeViewSnapshot().zoomMeters;
  source.documentStub.pointerLockElement=null;
  expect(source.wheel(-300)).toBe(false);
  expect(source.camera.sourcePracticeViewSnapshot().zoomMeters).toBe(before);
  source.documentStub.pointerLockElement=source.canvas;
  expect(source.wheel(-300)).toBe(true);
  const locked=source.camera.sourcePracticeViewSnapshot().zoomMeters;
  expect(locked).toBeLessThan(before);
  source.documentStub.pointerLockElement=null;
  expect(source.wheel(300)).toBe(false);
  expect(source.camera.sourcePracticeViewSnapshot().zoomMeters).toBe(locked);
  expect(source.camera.sourcePracticeViewSnapshot()).toMatchObject({
   sourcePhysicsModified:false,sourceNavigationModified:false
  });
  const frozen=harness();
  const original=frozen.camera.sourcePracticeViewSnapshot().zoomMeters;
  frozen.documentStub.pointerLockElement=null;
  expect(frozen.wheel(-300)).toBe(true);
  expect(frozen.camera.sourcePracticeViewSnapshot().zoomMeters).toBeLessThan(original);
 });
});

describe('SOURCE-only visual settings survive real 180-second replay',()=>{
 it('persists user choices but never reads them into unchanged T20 default',()=>{
  const saved=new Map<string,string>();
  const storage={getItem:(k:string)=>saved.get(k)??null,
   setItem:(k:string,v:string)=>{saved.set(k,v);}};
  const first=harness(storage);first.camera.enableSourcePracticeControls();
  expect(first.key('BracketRight')).toBe(true);
  expect(first.key('KeyI')).toBe(true);
  expect(first.key('KeyQ')).toBe(true);
  const newRound=harness(storage);
  expect(newRound.camera.sourcePracticeViewSnapshot()).toMatchObject({
   sourcePracticeOnly:false,sourceAimSensitivityMultiplier:1,
   sourceAimInvertVertical:false,shoulderSide:'RIGHT'});
  newRound.camera.enableSourcePracticeControls();
  expect(newRound.camera.sourcePracticeViewSnapshot()).toMatchObject({
   sourcePracticeOnly:true,sourceAimSensitivityMultiplier:1.25,
   sourceAimInvertVertical:true,shoulderSide:'LEFT'});
  expect(newRound.key('Backslash')).toBe(true);
  const replay=harness(storage);replay.camera.enableSourcePracticeControls();
  expect(replay.camera.sourcePracticeViewSnapshot()).toMatchObject({
   sourceAimSensitivityMultiplier:1,sourceAimInvertVertical:false,
   shoulderSide:'LEFT'});
 });
});

describe('real SOURCE player camera against already registered Rapier blockers',()=>{
 it('never crosses a blocker closer than the old cosmetic camera minimum',()=>{
  expect(sourceCameraPhysicalClearanceMeters(6.4,null)).toBe(6.4);
  expect(sourceCameraPhysicalClearanceMeters(6.4,1.1)).toBeCloseTo(.92,6);
  expect(sourceCameraPhysicalClearanceMeters(6.4,.22)).toBeCloseTo(.04,6);
  expect(sourceCameraPhysicalClearanceMeters(6.4,.08)).toBe(0);
  expect(sourceCameraPhysicalClearanceMeters(6.4,Number.NaN)).toBe(0);
  expect(()=>sourceCameraPhysicalClearanceMeters(-1,null))
   .toThrow('T21_SOURCE_BAD_CAMERA_DISTANCE');
 });
 it('clips actual SOURCE camera on the same real ray; untouched T20 keeps its old profile',()=>{
  vi.stubGlobal('window',{addEventListener:vi.fn(),location:{search:''}});
  vi.stubGlobal('document',{addEventListener:vi.fn(),pointerLockElement:null});
  const canvas={addEventListener:vi.fn()} as unknown as HTMLCanvasElement;
  const eye=new Vec3();
  const entity={
   setPosition:(x:number,y:number,z:number)=>{eye.set(x,y,z);},
   lookAt:vi.fn()
  } as unknown as Entity;
  // Stubbed near-wall Rapier result: an existing SOURCE collider, not
  // claimed native Chromium/KCC or authority to register new geometry.
  const castStageSegment=vi.fn((_from:Vec3,_to:Vec3,kind:string)=>{
   expect(kind).toBe('camera');
   return {distance:.08,point:new Vec3(),
    solidId:'UndertowT21D:spawn-high-positive-z'};
  });
  const physics={castStageSegment} as unknown as RapierStagePhysics;
  const camera=new ThirdPersonCamera(canvas,entity,[],physics);
  const body=new Vec3(0,7,50),target=new Vec3(0,7.55,50);
  camera.update(body,1/60);
  expect(eye.distance(target)).toBeCloseTo(.12,6);
  camera.enableSourcePracticeControls();
  camera.update(body,1/60);
  expect(eye.distance(target)).toBeCloseTo(0,6);
  expect(camera.sourcePracticeViewSnapshot()).toMatchObject({
   sourcePracticeOnly:true,geometryClipped:true,
   cameraDistanceMeters:0,sourcePhysicsModified:false,
   sourceNavigationModified:false
  });
  expect(castStageSegment).toHaveBeenCalledTimes(2);
 });
});

/** SOURCE-only ray length is shared by visual floor aim and registered
 * Rapier cover. These mock the camera projection and paint intersections;
 * they do NOT certify native Chrome, original Phive, or player shots. */
describe('SOURCE third-person center crosshair finite original ray',()=>{
 const makeAim=(distance:number,blockerDistance:number|null=null)=>{
  vi.stubGlobal('window',{addEventListener:vi.fn(),
    location:{search:''}});
  vi.stubGlobal('document',{addEventListener:vi.fn(),
    pointerLockElement:null});
  const canvas={addEventListener:vi.fn(),
    getBoundingClientRect:()=>({width:960,height:540})
   } as unknown as HTMLCanvasElement;
  const eye={camera:{
    nearClip:.1,farClip:200,
    screenToWorld:(_x:number,_y:number,z:number)=>new Vec3(0,0,z)
   },getPosition:()=>new Vec3()} as unknown as Entity;
  const paint={
    // SOURCE requires registered-plane authority as well as raster flags.
    // Match a real PaintSurface: isolated camera mocks must not bypass ink.
    widthMeters:2,heightMeters:2,
    widthCells:1,heightCells:1,cellSize:2,
    baseFlags:SurfaceFlags.Paintable|SurfaceFlags.Floor,
    flagsGrid:new Uint16Array([SurfaceFlags.Paintable]),
    isCellActive:()=>true,index:()=>0,
    intersectRay:(_from:Vec3,_dir:Vec3)=>({
      surface:paint as PaintSurface,distance,
      worldPoint:new Vec3(0,0,.1+distance),u:0,v:0})
  } as unknown as PaintSurface;
  const physics={castStageSegment:vi.fn((_from:Vec3,_to:Vec3)=>{
   return blockerDistance===null?null:{
    distance:blockerDistance,point:new Vec3(0,0,.1+blockerDistance)};
  })} as unknown as RapierStagePhysics;
  return {camera:new ThirdPersonCamera(canvas,eye,[paint],physics),
    physics,paint};
 };
 it('rejects beyond-endpoint SOURCE paint but preserves frozen T20 original target',()=>{
  const source=makeAim(120);
  source.camera.enableSourcePracticeControls();
  const limited=source.camera.getAimTarget(new Vec3(),80);
  expect(limited.z).toBeCloseTo(80.1,5);
  expect(source.physics.castStageSegment).toHaveBeenCalledOnce();
  const frozen=makeAim(120);
  expect(frozen.camera.getAimTarget(new Vec3(),80).z)
    .toBeCloseTo(120.1,5);
 });
 it('rejects nonpaintable and inactive original SOURCE raster holes without altering T20',()=>{
  const inactive=makeAim(35);
  inactive.camera.enableSourcePracticeControls();
  inactive.paint.flagsGrid[0]=0;
  expect(inactive.camera.getAimTarget(new Vec3(),80).z)
   .toBeCloseTo(80.1,5);
  const masked=makeAim(35);
  masked.camera.enableSourcePracticeControls();
  vi.spyOn(masked.paint,'isCellActive').mockReturnValue(false);
  expect(masked.camera.getAimTarget(new Vec3(),80).z)
   .toBeCloseTo(80.1,5);
  const original=makeAim(35);
  original.paint.flagsGrid[0]=0;
  expect(original.camera.getAimTarget(new Vec3(),80).z)
   .toBeCloseTo(35.1,5);
 });
 it('shares the same SOURCE cell proof with the live muzzle-line readout',()=>{
  const h=makeAim(35);
  const hit=h.paint.intersectRay(new Vec3(),new Vec3(0,0,1))!;
  expect(sourceRegisteredPaintHitActive(h.paint,hit)).toBe(true);
  h.paint.flagsGrid[0]=0;
  expect(sourceRegisteredPaintHitActive(h.paint,hit)).toBe(false);
  expect(sourceRegisteredPaintHitActive(h.paint,{...hit,u:Number.NaN}))
   .toBe(false);
 });
 it('uses registered paint inside the native ray and prefers closer Rapier obstruction',()=>{
  const clear=makeAim(35);
  clear.camera.enableSourcePracticeControls();
  expect(clear.camera.getAimTarget(new Vec3(),80).z).toBeCloseTo(35.1,5);
  const blocked=makeAim(35,18);
  blocked.camera.enableSourcePracticeControls();
  expect(blocked.camera.getAimTarget(new Vec3(),80).z)
   .toBeCloseTo(18.1,5);
 });
});

/** Actual Rapier original stage + configured project KCC, but a UNIT
 * reconstruction of a prior native supported foot, never a new native
 * Chromium, 180s route, collision-version or player-control proof. */
describe('registered SOURCE player floor + real KCC camera line of sight',()=>{
 beforeAll(async()=>{await initializeRapier();});
 it('keeps the eye before the existing high-spawn floor while native-profile KCC is grounded',()=>{
  const stage=undertowT21dConnectivityQaStage();
  const unchanged=[stage.solids,stage.paintSurfaces,stage.navigationLinks];
  expect([stage.solids.length,stage.paintSurfaces.length,
   stage.navigationLinks?.length]).toEqual([25,17,26]);
  const physics=new RapierStagePhysics(1/60,stage);
  // Rapier must update its query pipeline before a SOURCE floor ray.
  physics.step();
  const originalFoot=new Vec3(-4.770392417907715,
   7.525381927490234,52.723026275634766);
  const center=originalFoot.clone();
  center.y+=PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters;
  const support=physics.castCharacterFootSupport(
   center,PLAYER_CHARACTER_PHYSICS.humanFootOffsetMeters,'HUMAN');
  expect(support?.solidId).toBe('UndertowT21D:spawn-high-positive-z');
  const body=physics.world.createRigidBody(
   RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(
    center.x,center.y,center.z));
  const collider=physics.world.createCollider(
   RAPIER.ColliderDesc.capsule(
    PLAYER_CHARACTER_PHYSICS.humanHalfHeightMeters,
    PLAYER_CHARACTER_PHYSICS.humanRadiusMeters),body);
  const kcc=createConfiguredPlayerCharacterController(physics.world);
  physics.step();
  kcc.computeColliderMovement(collider,{x:0,y:-.06,z:0},
   undefined,undefined,(c)=>physics.shouldCharacterCollide(c,'HUMAN'));
  const motion=kcc.computedMovement();
  expect([motion.x,motion.y,motion.z].every(Number.isFinite)).toBe(true);
  expect(kcc.computedGrounded()).toBe(true);
  const supportedBody=center.clone().add(new Vec3(
   motion.x,motion.y,motion.z));
  const canvas={addEventListener:()=>{}} as unknown as HTMLCanvasElement;
  const movementHandlers:EventListener[]=[];
  vi.stubGlobal('window',{addEventListener:()=>{},
   location:{search:'?t21QaInput=deterministic'}});
  vi.stubGlobal('document',{pointerLockElement:canvas,
   addEventListener:(name:string,handler:EventListener)=>{
    if(name==='mousemove')movementHandlers.push(handler);
   }});
  const eye=new Vec3();
  const entity={setPosition:(x:number,y:number,z:number)=>eye.set(x,y,z),
   lookAt:()=>{}} as unknown as Entity;
  const view=new ThirdPersonCamera(canvas,entity,[],physics);
  view.enableSourcePracticeControls();
  for(const move of movementHandlers)
   move({movementX:0,movementY:-300});
  expect(view.sourcePracticeViewSnapshot().pitchDegrees).toBe(28);
  const target=supportedBody.clone().add(new Vec3(0,.55,0));
  const radians=28*Math.PI/180;
  const desired=new Vec3(target.x+.72,
   target.y-Math.sin(radians)*6.4,
   target.z+Math.cos(radians)*6.4);
  const hit=physics.castStageSegment(target,desired,'camera');
  expect(hit?.solidId).toBe('UndertowT21D:spawn-high-positive-z');
  view.update(supportedBody,1/60);
  const expected=sourceCameraPhysicalClearanceMeters(
   target.distance(desired),hit!.distance);
  expect(eye.distance(target)).toBeCloseTo(expected,5);
  expect(view.sourcePracticeViewSnapshot()).toMatchObject({
   geometryClipped:true,sourcePhysicsModified:false,
   sourceNavigationModified:false});
  expect(unchanged).toEqual([stage.solids,stage.paintSurfaces,
   stage.navigationLinks]);
  kcc.free();
 });
});

it('does not change the F4 view after browser lock until round input is admitted',()=>{
 const h=harness();
 h.camera.enableSourcePracticeControls();
 let ready=false;
 h.camera.useSourcePointerLockGesture(vi.fn(),()=>ready);
 const before=h.camera.sourcePracticeViewSnapshot();
 h.mouse(12);
 expect(h.key('KeyQ')).toBe(false);
 expect(h.wheel(40)).toBe(false);
 expect(h.camera.sourcePracticeViewSnapshot()).toEqual(before);
 ready=true;
 h.mouse(12);
 expect(h.key('KeyQ')).toBe(true);
 expect(h.wheel(40)).toBe(true);
 expect(h.camera.sourcePracticeViewSnapshot()).not.toEqual(before);
});
